// The steps that make sense: rags go in the wash, and full bins go out to the curb.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSession as openSession } from '../src/session.js'

const createSession = (options) => openSession({ practice: 99, ...options })
const table = { id: 'table', width: 2, height: 1, dirt: () => 1 }
const wipe = (game, x) => game.stroke({ surface: 'table', tool: 'rag', from: [x, 0.5], to: [x, 0.5], dt: 1 })

test('a dirty rag goes in the wash, and a clean one comes off the pile', () => {
  const game = createSession({ surfaces: [table] })
  wipe(game, 0.4)
  assert.ok(game.fullness('rag') > 0)

  assert.equal(game.washRag(), true)
  assert.equal(game.bare(), true)
  assert.equal(wipe(game, 1).problem, 'no rag')
  assert.equal(game.dirtAt('table', 1, 0.5), 1, 'a bare hand cleans nothing')
  assert.equal(game.washRag(), false, 'there is nothing left to wash')

  assert.equal(game.takeRag(), true)
  assert.equal(game.bare(), false)
  assert.equal(game.fullness('rag'), 0)
  assert.equal(game.takeRag(), false, 'one rag is plenty')
  assert.equal(wipe(game, 1).problem, null)
  assert.equal(game.dirtAt('table', 1, 0.5), 0)
})

test('his other tools still work while the rag is in the wash', () => {
  const game = createSession({ surfaces: [table, { id: 'rug', width: 1, height: 1, mess: 'crumbs', dirt: () => 1 }] })
  game.washRag()
  game.stroke({ surface: 'rug', tool: 'vacuum', from: [0.5, 0.5], to: [0.5, 0.5], dt: 1 })
  assert.equal(game.dirtAt('rug', 0.5, 0.5), 0)
})

test('nobody loses a rag: whoever leaves with bare hands has a clean one again', () => {
  const surfaces = [table]
  const game = createSession({ surfaces })
  wipe(game, 0.4)
  game.washRag()
  for (const later of [createSession({ surfaces, saved: game.save() }), createSession({ surfaces, pockets: game.pockets() })]) {
    assert.equal(later.bare(), false)
    assert.equal(later.fullness('rag'), 0)
  }
})

// --- The bin ---

const rug = { id: 'rug', width: 2, height: 2, mess: 'crumbs', dirt: () => 1 }
const web = { id: 'web', width: 2, height: 2, mess: 'cobwebs', dirt: () => 1 }
function fill(game, tool, surface, share = 1) {
  for (let y = 0.1; y < 2; y += 0.1) {
    if (game.fullness(tool) >= share) return
    game.stroke({ surface, tool, from: [0, y], to: [2, y], dt: 0.5 })
  }
}
const binEvents = (game) => game.takeEvents().filter(({ type }) => type.startsWith('bin'))

test('the vacuum and the duster are emptied into the bin, and he says so once when he is full', () => {
  const game = createSession({ surfaces: [rug, web] })
  assert.equal(game.binFullness(), 0)
  fill(game, 'vacuum', 'rug', 0.4)
  const load = game.fullness('vacuum')
  assert.equal(game.empty('vacuum'), true)
  assert.equal(game.fullness('vacuum'), 0)
  assert.ok(Math.abs(game.binFullness() - load) < 1e-9)
  assert.deepEqual(binEvents(game), [])

  fill(game, 'duster', 'web')
  assert.equal(game.empty('duster'), true, 'there is always room for one more')
  assert.equal(game.binFullness(), 1)
  assert.deepEqual(binEvents(game), [{ type: 'bin full' }])
})

test('nothing more goes into a full bin, and the tool keeps what it has', () => {
  const game = createSession({ surfaces: [rug, web] })
  fill(game, 'vacuum', 'rug')
  game.empty('vacuum')
  fill(game, 'duster', 'web', 0.3)
  const load = game.fullness('duster')
  assert.equal(game.empty('duster'), false)
  assert.equal(game.fullness('duster'), load)
})

test('only a full bin goes out, and he is empty again after the curb', () => {
  const game = createSession({ surfaces: [rug] })
  fill(game, 'vacuum', 'rug', 0.4)
  game.empty('vacuum')
  assert.equal(game.liftBin(), false, 'not full yet')
  fill(game, 'vacuum', 'rug')
  game.empty('vacuum')

  assert.equal(game.emptyBin(), false, 'he has to be carried there first')
  assert.equal(game.liftBin(), true)
  assert.equal(game.carryingBin(), true)
  assert.equal(game.liftBin(), false, 'he is already up')
  assert.equal(game.emptyBin(), true)
  assert.equal(game.carryingBin(), false)
  assert.equal(game.binFullness(), 0)
})

test('put him down before the curb and he is still full', () => {
  const game = createSession({ surfaces: [rug] })
  fill(game, 'vacuum', 'rug')
  game.empty('vacuum')
  game.liftBin()
  assert.equal(game.putBinBack(), true)
  assert.equal(game.carryingBin(), false)
  assert.equal(game.binFullness(), 1)
  assert.equal(game.putBinBack(), false)
  assert.equal(game.liftBin(), true)
})

test('with the bin in his arms he cannot clean or empty anything', () => {
  const game = createSession({ surfaces: [table, rug] })
  fill(game, 'vacuum', 'rug')
  game.empty('vacuum')
  game.liftBin()
  assert.equal(wipe(game, 1).problem, 'hands full')
  assert.equal(game.dirtAt('table', 1, 0.5), 1)
  assert.equal(game.empty('vacuum'), false)
  assert.equal(game.washRag(), false)
})

// --- Tissues and the list ---

// A bin like Ms. Germaphobe's, which swallows what lands in it.
const hers = { bounds: { minX: -3, maxX: 3, minZ: -3, maxZ: 3, height: 3 }, basket: { x: 2, z: 0, radius: 0.26, rim: 0.6, swallows: true } }
const tissues = Array.from({ length: 5 }, (_, i) => ({ id: `tissue ${i + 1}`, goes: 'basket', at: [0, 0, 1] }))
const job = { id: 'germaphobe', pays: 45, lends: [], tasks: ['laundry', 'curb'] }
const atHers = (more) => createSession({ surfaces: [], room: hers, things: tissues, job, ...more })
const toss = (game, id, seconds = 2) => {
  game.grab(id)
  game.toss({ from: [0.5, 1.2, 0], to: [2, 0.6, 0] })
  for (let t = 0; t < seconds; t += 1 / 60) game.pass(1 / 60)
}
const finished = (game) => game.takeEvents().filter(({ type }) => type === 'finished' || type === 'paid').map(({ type, surface }) => surface ?? type)

test('five tissues fill her bin to the brim', () => {
  const game = atHers()
  tissues.slice(0, 4).forEach(({ id }) => toss(game, id))
  assert.ok(game.binFullness() > 0.7 && game.binFullness() < 1)
  toss(game, 'tissue 5')
  assert.equal(game.binFullness(), 1)
})

test('a full bin never turns a tissue away', () => {
  const game = atHers({ surfaces: [rug] })
  fill(game, 'vacuum', 'rug')
  game.empty('vacuum')
  tissues.forEach(({ id }) => toss(game, id))
  assert.equal(game.cleanliness('laundry'), 1)
  assert.equal(game.binFullness(), 1)
})

test('laundry in a basket is not trash', () => {
  const game = atHers({ room: { ...hers, basket: { ...hers.basket, swallows: false } }, job: undefined })
  tissues.forEach(({ id }) => toss(game, id))
  assert.equal(game.cleanliness('laundry'), 1)
  assert.equal(game.binFullness(), 0)
})

test('taking the bin out can be a job, and it is done when he is emptied at the curb', () => {
  const game = atHers()
  tissues.forEach(({ id }) => toss(game, id))
  assert.equal(game.cleanliness('curb'), 0)
  assert.deepEqual(finished(game), ['laundry'])
  game.liftBin()
  assert.equal(game.cleanliness('curb'), 0)
  const before = game.practice()
  game.emptyBin()
  game.pass(1 / 60)
  assert.equal(game.cleanliness('curb'), 1)
  assert.equal(game.practice(), before + 1)
  assert.deepEqual(finished(game), ['curb', 'paid'])
})

test('where it is nobody\'s job, taking the bin out is just polite', () => {
  const game = createSession({ surfaces: [rug] })
  fill(game, 'vacuum', 'rug')
  game.empty('vacuum')
  game.takeEvents()
  const before = game.practice()
  game.liftBin()
  game.emptyBin()
  assert.equal(game.practice(), before)
  assert.deepEqual(finished(game), [])
})

test('hands hold one thing: no bin with a tissue in hand or on its way, and no tissue with the bin', () => {
  const game = atHers({ surfaces: [rug] })
  fill(game, 'vacuum', 'rug')
  game.empty('vacuum')
  game.grab('tissue 1')
  assert.equal(game.liftBin(), false)
  game.toss({ from: [0.5, 1.2, 0], to: [2, 0.6, 0] })
  assert.equal(game.liftBin(), false, 'he would miss it')
  for (let t = 0; t < 2; t += 1 / 60) game.pass(1 / 60)
  assert.equal(game.liftBin(), true)
  assert.equal(game.grab('tissue 2'), false)
  assert.equal(game.things().find(({ id }) => id === 'tissue 2').state, 'resting')
})

// --- Closing the game ---

test('a full bin is still full next time, and one who went to the curb still went', () => {
  const game = atHers()
  tissues.forEach(({ id }) => toss(game, id))
  game.liftBin()
  const carried = atHers({ saved: game.save() })
  assert.equal(carried.carryingBin(), false, 'he waits at his place')
  assert.equal(carried.binFullness(), 1)
  assert.equal(carried.cleanliness('curb'), 0)

  game.emptyBin()
  const after = atHers({ saved: game.save() })
  assert.equal(after.binFullness(), 0)
  assert.equal(after.cleanliness('curb'), 1)
  assert.deepEqual(finished(after), [])
})

test('a save from before bins went out has the tissues in him, so the job can still be finished', () => {
  const game = atHers()
  tissues.forEach(({ id }) => toss(game, id))
  const { bin, ...old } = game.save()
  const later = atHers({ saved: old })
  assert.equal(later.binFullness(), 1)
  later.liftBin()
  later.emptyBin()
  later.pass(1 / 60)
  assert.equal(later.jobs().germaphobe, 'done')
})

test('a damaged bin never stops the game', () => {
  const game = atHers()
  toss(game, 'tissue 1')
  const good = game.save()
  for (const bin of [null, 7, 'full', [], { full: 'very', out: 'yes' }, { full: NaN }, { full: 12 }, { full: -3 }]) {
    const later = atHers({ saved: { ...good, bin } })
    assert.ok(later.binFullness() >= 0 && later.binFullness() <= 1)
    assert.equal(later.cleanliness('curb'), 0)
    tissues.forEach(({ id }) => toss(later, id))
    assert.equal(later.binFullness(), 1, `with ${JSON.stringify(bin)}`)
  }
})

test('a job that was paid before the curb was on the list stays paid', () => {
  const game = atHers({ pockets: { jobs: { germaphobe: 'done' }, money: 45 } })
  tissues.forEach(({ id }) => toss(game, id))
  game.liftBin()
  game.emptyBin()
  game.pass(1 / 60)
  assert.equal(game.money(), 45)
})
