// Mr. Slasher's yard: a rock with a note, a lot of tomato, and a power washer nobody talks about.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { JOBS } from '../src/jobs.js'
import { createSession } from '../src/session.js'
import { letsIn, letterFor, nextStop, thrownBy } from '../src/homes.js'
import { createLife } from '../src/life.js'
import { createPaths } from '../src/paths.js'
import { randomFrom } from '../src/messes.js'
import { LID, PATIO, SECRET, SLASHER_HABITS, SLASHER_SIZE, WALL, YARD } from '../src/slasheryard.js'
import { SAYS } from '../src/tomatoes.js'

const NOBODY = { germaphobe: 'done', floorunder: 'done', septic: 'accepted' }
const HALL_DONE = { germaphobe: 'done', floorunder: 'done', septic: 'done' }
const start = (jobs, more = {}) => createSession({ surfaces: [], things: [], pockets: { jobs, ...more } })

// --- The rock ---

test('nobody throws anything until the temple hall is paid for', () => {
  assert.equal(thrownBy({}), null)
  assert.equal(thrownBy({ germaphobe: 'done', floorunder: 'done' }), null)
  assert.equal(thrownBy(NOBODY), null)
  assert.equal(thrownBy(HALL_DONE), 'slasher')
})

test('once he has read the rock, nobody throws another one', () => {
  assert.equal(thrownBy({ ...HALL_DONE, slasher: 'accepted' }), null)
  assert.equal(thrownBy({ ...HALL_DONE, slasher: 'done' }), null)
})

test('he never phones and he never writes. Reading the rock is what opens the gate', () => {
  assert.equal(JOBS.slasher.after, Infinity)
  assert.equal(letterFor(HALL_DONE), null)
  const game = start(HALL_DONE)
  assert.equal(letsIn('slasher', game.jobs()), false)
  assert.equal(game.accept(thrownBy(game.jobs())), true)
  assert.equal(letsIn('slasher', game.jobs()), true)
  assert.equal(nextStop(game, { ready: () => true }), 'slasher')
})

// --- The yard ---

const READ = { ...HALL_DONE, slasher: 'accepted' }
const yard = (pockets = {}, seed = 1) => {
  const { mess, grown, ...setup } = JOBS.slasher.open(seed)
  return createSession({ ...setup, practice: 20, pockets: { jobs: READ, kept: ['spray', 'vacuum'], bought: ['power washer'], ...pockets } })
}
const clean = (game, id, tool, { width, height }) => {
  if (tool === 'rag') for (let i = 0; i < 4; i++) for (let y = 0.05; y < height; y += 0.12) game.stroke({ surface: id, tool: 'spray', from: [0, y], to: [width, y], dt: 0.5 })
  let strokes = 0
  for (let i = 0; i < 12 && game.cleanliness(id) < 1; i++) {
    if (tool === 'rag' && game.fullness(tool) > 0.5) game.washRag(), game.takeRag()
    for (let y = 0.05; y < height && game.cleanliness(id) < 1; y += 0.09, strokes++) game.stroke({ surface: id, tool, from: [0, y], to: [width, y], dt: 0.5 })
    game.pass(0.1)
  }
  return strokes
}
const tidy = (game) => {
  const { x, z } = YARD.basket
  for (const { id } of game.things()) {
    game.grab(id)
    game.toss({ from: [x + 1, 1.2, z], to: [x, 0.6, z] })
    for (let i = 0; i < 200; i++) game.pass(1 / 60)
  }
}

test('the whole yard done pays $80, with nothing but his own tools', () => {
  const game = yard()
  const before = game.money()
  clean(game, 'slabs', 'washer', PATIO)
  clean(game, 'shed', 'washer', WALL)
  clean(game, 'lid', 'rag', LID)
  assert.equal(game.jobs().slasher, 'accepted')
  tidy(game)
  assert.deepEqual(['slabs', 'shed', 'lid', 'laundry'].map((id) => game.cleanliness(id)), [1, 1, 1, 1])
  assert.equal(game.jobs().slasher, 'done')
  assert.equal(game.money() - before, 80)
})

test('it is a different mess every time, and the same one twice for the same visit', () => {
  const [one, again, other] = [1, 1, 2].map((seed) => JOBS.slasher.open(seed))
  assert.deepEqual(one.things, again.things)
  assert.notDeepEqual(one.things, other.things)
  const some = ({ mess }) => Array.from({ length: 40 }, (_, i) => mess.slabs.dirt((i * 0.37) % PATIO.width, (i * 0.61) % PATIO.height))
  assert.deepEqual(some(one), some(again))
  assert.notDeepEqual(some(one), some(other))
})

test('on the shed you can only read HELP, until somebody washes the rest of it', () => {
  const { shed } = JOBS.slasher.open(3).mess
  const average = (from, to) => {
    let [sum, count] = [0, 0]
    for (let x = 0.6; x < WALL.width - 0.6; x += 0.05) for (let y = from; y < to; y += 0.05) [sum, count] = [sum + shed.dirt(x, y), count + 1]
    return sum / count
  }
  assert.ok(average(0.2, SAYS.top - 0.1) < 0.25, 'HELP')
  assert.ok(average(SAYS.top + 0.1, WALL.height - 0.1) > 0.7, 'YOURSELF')
})

test('everything in the yard can be walked to, and he fits past all of it himself', () => {
  const him = createPaths(YARD, { from: { x: 0, z: 5.2, y: 0 }, wide: 0.5, least: 0.28 })
  const spots = [[LID.x, LID.z + 0.9], [WALL.x + 1.3, WALL.z], [SECRET.x, SECRET.z + 0.55], [YARD.basket.x - 0.8, YARD.basket.z], ...[1, 2, 3, 4, 5].flatMap((seed) => JOBS.slasher.open(seed).things.map(({ at: [x, , z] }) => [x, z]))]
  for (const [x, z] of spots) {
    let at = { x: 0, z: 5.2, y: 0 }
    for (let i = 0; i < 400 && Math.hypot(at.x - x, at.z - z) > 0.3; i++) at = him.ahead(at, { x, z, y: 0 })
    assert.ok(Math.hypot(at.x - x, at.z - z) <= 0.45, `${x.toFixed(1)}, ${z.toFixed(1)}`)
  }
  const seen = new Set()
  const life = createLife(YARD, { habits: SLASHER_HABITS, random: randomFrom(4), paths: createPaths(YARD, SLASHER_SIZE) })
  for (let i = 0; i < 900 * 20; i++) life.update(1 / 20, { visitor: { x: 0, z: 40, y: 0 } }), life.arrived && seen.add(life.doing)
  assert.deepEqual([...seen].sort(), SLASHER_HABITS.map(({ id }) => id).sort())
})

// --- Bloody Merry ---

test('she washes everything his own washer does, only wider and quicker, and it is no work at all', () => {
  const [normal, bloody] = [yard({ practice: 0 }), yard({ practice: 0 })]
  assert.equal(bloody.uncover('bloody washer'), true)
  assert.equal(bloody.uncover('bloody washer'), false, 'there is only one of her')
  const once = (game) => {
    game.stroke({ surface: 'slabs', tool: 'washer', from: [0, 1.9], to: [PATIO.width, 1.9], dt: 0.5 })
    return game.cleanliness('slabs')
  }
  const [slow, fast] = [normal, bloody].map(once)
  assert.ok(fast > slow * 1.5, `${fast} in one go against ${slow}`)
  for (const id of ['slabs', 'shed']) clean(bloody, id, 'washer', id === 'shed' ? WALL : PATIO)
  assert.deepEqual([bloody.cleanliness('slabs'), bloody.cleanliness('shed')], [1, 1])
  clean(normal, 'slabs', 'washer', PATIO)
  assert.ok(normal.soap().left < 1)
  assert.equal(bloody.soap().left, bloody.soap().most)
})

test('people can see which one he holds, and he can always put her away', () => {
  const game = yard()
  assert.equal(game.kind('washer'), 'plain')
  game.uncover('bloody washer')
  assert.equal(game.kind('washer'), 'evil', 'straight into his hands')
  assert.equal(game.swap('washer'), 'plain')
  assert.equal(yard(JSON.parse(JSON.stringify(game.pockets()))).kind('washer'), 'plain')
  assert.equal(game.swap('washer'), 'evil')
})

test('she and the blessed duster do not get in each other\'s way', () => {
  const game = yard()
  game.uncover('blessed duster')
  game.uncover('bloody washer')
  assert.deepEqual([game.kind('duster'), game.kind('washer')], ['blessed', 'evil'])
  game.swap('washer')
  assert.deepEqual([game.kind('duster'), game.kind('washer')], ['blessed', 'plain'])
})
