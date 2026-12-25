// Two players on two computers. Each has the whole game, and they tell each other what they did.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'

const table = (more) => ({ id: 'table', width: 1, height: 1, fine: 60, dirt: () => 1, ...more })
const rug = (more) => ({ id: 'rug', width: 1, height: 1, fine: 60, mess: 'crumbs', dirt: () => 1, ...more })
const bounds = { minX: -3, maxX: 3, minZ: -3, maxZ: 3, height: 3 }
const basket = { x: 2, z: 2, radius: 0.3, rim: 0.5 }
const bed = { minX: -2, maxX: -1, minZ: -2, maxZ: 0, top: 0.5 }
const room = { bounds, solids: [], basket, bed }
const things = [{ id: 'sock', goes: 'basket', at: [0, 0, 0] }, { id: 'hat', goes: 'basket', at: [1, 0, 0] }, { id: 'pillow', goes: 'bed', at: [0, 0, 1] }]
const setup = (more) => ({ surfaces: [table(), rug()], things, room, practice: 99, ...more })

// Ellie is at one computer and Sam at the other. tell() brings whatever either of them did to the other one.
function two(more, his = {}) {
  const ellie = createSession(setup({ ...more, pockets: { practice: 99 } }))
  const sam = createSession(setup({ ...more, pockets: { practice: 99, ...his } }))
  ellie.join('sam')
  sam.join('ellie')
  ellie.share()
  sam.share()
  const tell = () => {
    const [hers, theirs] = [ellie.takeDeeds(), sam.takeDeeds()]
    for (const deed of JSON.parse(JSON.stringify(hers))) sam.happened('ellie', deed, { final: true })
    for (const deed of JSON.parse(JSON.stringify(theirs))) ellie.happened('sam', deed)
  }
  return { ellie, sam, tell }
}
function rub(who, { surface = 'table', tool = 'rag', y = 0.5, seconds = 1 } = {}) {
  for (let i = 0; i < seconds * 10; i++) {
    const [from, to] = i % 2 ? [0.95, 0.05] : [0.05, 0.95]
    who.stroke({ surface, tool, from: [from, y], to: [to, y], dt: 0.1 })
  }
}
const scrub = (who, about) => { for (let i = 0; i < 30 && who.cleanliness(about?.surface ?? 'table') < 1; i++) for (let y = 0.05; y < 1; y += 0.1) (rub(who, { ...about, y, seconds: 0.4 }), who.washRag(), who.takeRag(), who.empty('vacuum')) }
const types = (events) => events.map(({ type }) => type)
const same = (a, b, surface = 'table') => assert.ok(Math.abs(a.cleanliness(surface) - b.cleanliness(surface)) < 1e-3, `${a.cleanliness(surface)} and ${b.cleanliness(surface)}`)

test('what one of them wipes off is gone at the other one\'s too, however strong or tired they are', () => {
  const { ellie, sam, tell } = two({}, { practice: 0 })
  rub(ellie, { y: 0.2 })
  rub(sam, { y: 0.8 })
  assert.equal(sam.dirtAt('table', 0.5, 0.2), 1, 'nobody told him yet')
  tell()
  same(ellie, sam)
  assert.ok(ellie.cleanliness('table') > 0.1)
  assert.equal(sam.dirtAt('table', 0.5, 0.2), 0)
  assert.equal(ellie.dirtAt('table', 0.5, 0.8), sam.dirtAt('table', 0.5, 0.8), 'a beginner is only a beginner')
  assert.deepEqual(sam.scrubbed(), ['table'], 'so he knows what to draw again')
  assert.deepEqual(ellie.takeDeeds(), [], 'and nobody tells what they were told')
})

test('the soap from a sneeze is at the other one\'s too, and it still picks nothing', () => {
  const { ellie, sam, tell } = two({ surfaces: [table({ sticky: () => true }), rug()] })
  for (const [who, other, x] of [[ellie, sam, 0.2], [sam, ellie, 0.8]]) {
    assert.equal(who.sneeze('table', [x, 0.5], 0.15), true)
    assert.equal(other.foamAt('table', x, 0.5), 0, 'nobody told them yet')
    tell()
    assert.equal(other.foamAt('table', x, 0.5), who.foamAt('table', x, 0.5))
    assert.ok(other.foamAt('table', x, 0.5) >= 0.3, 'enough to get something sticky off')
    assert.deepEqual(other.scrubbed(), ['table'], 'so they know what to draw again')
    assert.equal(other.chosen(), null)
  }
  assert.equal(ellie.foamAt('table', 0.5, 0.05), 0, 'only where it landed')
  assert.equal(ellie.cleanliness('table'), 0, 'soap alone cleans nothing')
})

const job = { id: 'aunt', pays: 45, lends: [], tasks: ['table', 'laundry'] }
const problems = [{ id: 'attic', house: 'aunt', pays: 25, tasks: ['rug'] }]
const houses = { aunt: { bonus: 50, treasure: 'pearl', snack: 'popcorn' } }
const atAunts = (more) => two({ job, problems, houses, surfaces: [table(), rug({ problem: 'attic' })], ...more })
const inBasket = { from: [1.9, 1.2, 1.9], to: [2, 0.5, 2] }
const throwIt = (who, thing, aim = inBasket) => (who.grab(thing), who.toss(aim))
const wait = (seconds, ...all) => { for (let t = 0; t < seconds; t += 0.05) for (const who of all) who.pass(0.05) }

test('they finish a job together, and each of them gets all of the pay', () => {
  const { ellie, sam, tell } = atAunts()
  ellie.accept('aunt')
  tell()
  assert.deepEqual(sam.jobs(), { aunt: 'accepted' })
  for (const y of [0.05, 0.15, 0.25, 0.35, 0.45]) for (let i = 0; i < 6; i++) (rub(ellie, { y, seconds: 0.3 }), ellie.washRag(), ellie.takeRag())
  for (const y of [0.55, 0.65, 0.75, 0.85, 0.95]) for (let i = 0; i < 6; i++) (rub(sam, { y, seconds: 0.3 }), sam.washRag(), sam.takeRag())
  assert.ok(ellie.cleanliness('table') < 0.6 && sam.cleanliness('table') < 0.6, 'half of it each')
  tell()
  tell()
  assert.deepEqual([ellie.cleanliness('table'), sam.cleanliness('table')], [1, 1])
  throwIt(ellie, 'sock')
  throwIt(sam, 'hat')
  tell()
  wait(2, ellie, sam)
  tell()
  wait(0.1, ellie, sam)
  assert.deepEqual([ellie.money(), sam.money()], [45, 45])
  assert.deepEqual([ellie.jobs(), sam.jobs()], [{ aunt: 'done' }, { aunt: 'done' }])
  for (const who of [ellie, sam]) {
    const heard = who.takeEvents()
    assert.equal(types(heard).filter((type) => type === 'paid').length, 1)
    assert.equal(heard.filter(({ type, surface }) => type === 'finished' && surface === 'table').length, 1)
    assert.equal(who.practice(), 101, 'both learned something')
    assert.deepEqual(who.pocket(), { popcorn: 1 })
  }
  tell()
  tell()
  assert.deepEqual([ellie.money(), sam.money()], [45, 45], 'once')
})

test('what one of them throws lands at the other one\'s too, and nobody can hold what somebody else has', () => {
  const { ellie, sam, tell } = two()
  ellie.grab('sock')
  assert.equal(sam.grab('sock'), true, 'he cannot know that yet')
  tell()
  assert.deepEqual([ellie.held(), sam.held()], ['sock', null], 'the one who has the last word keeps it')
  assert.equal(sam.things().find(({ id }) => id === 'sock').by, 'ellie')
  assert.equal(sam.grab('hat'), true, 'and his hands are free again')
  tell()
  assert.equal(ellie.things().find(({ id }) => id === 'hat').by, 'sam')

  ellie.toss({ from: [0, 1.4, 0], to: [1, 0, 1] })
  tell()
  wait(3, ellie, sam)
  const spots = [ellie, sam].map((who) => who.things().find(({ id }) => id === 'sock'))
  assert.equal(spots[0].state, 'resting')
  assert.ok(Math.hypot(spots[0].x - spots[1].x, spots[0].z - spots[1].z) < 0.05)

  // Sam's computer is slow, and he throws while she throws.
  sam.toss(inBasket)
  tell()
  for (let i = 0; i < 40; i++) ellie.pass(0.05)
  tell()
  assert.equal(sam.things().find(({ id }) => id === 'hat').state, 'away', 'it landed at hers, so it landed')
  sam.pass(0.05)
  assert.equal(types(sam.takeEvents()).filter((type) => type === 'landed').length, 1)
})

test('they make one bed, fill one bin, and eat from one fridge', () => {
  const popcorn = { id: 'popcorn 1', kind: 'popcorn', food: 0.3, pep: 0.2 }
  const { ellie, sam, tell } = two({ snacks: [popcorn, { ...popcorn, id: 'popcorn 2' }], tools: ['vacuum'], pockets: {} })
  assert.equal(ellie.tug(), 'sheet')
  tell()
  assert.equal(sam.covers().sheet, 0.5)
  assert.equal(sam.tug(), 'sheet')
  tell()
  ellie.tug()
  tell()
  sam.tug()
  throwIt(sam, 'pillow', { from: [-1.5, 1.4, -1], to: [-1.5, 0.5, -1] })
  tell()
  wait(1.5, ellie, sam)
  tell()
  assert.deepEqual([ellie.cleanliness('bed'), sam.cleanliness('bed')], [1, 1])

  rub(ellie, { surface: 'rug', tool: 'vacuum', seconds: 6 })
  assert.ok(ellie.fullness('vacuum') > 0)
  ellie.empty('vacuum')
  tell()
  assert.ok(sam.binFullness() > 0)
  assert.equal(sam.binFullness().toFixed(3), ellie.binFullness().toFixed(3))

  assert.equal(ellie.pack('popcorn 1'), true)
  tell()
  assert.deepEqual(sam.snacks(), ['popcorn 2'])
  assert.deepEqual(sam.pocket(), {}, 'it is in her pocket, not in his')
})

test('a full bin is in one pair of arms, and empty for everybody', () => {
  const { ellie, sam, tell } = two({ saved: { bin: { full: 1 } } })
  assert.equal(sam.liftBin(), true)
  assert.equal(ellie.liftBin(), true, 'at the same moment')
  tell()
  assert.deepEqual([ellie.carryingBin(), sam.carryingBin()], [true, false])
  assert.equal(sam.liftBin(), false)
  assert.equal(ellie.emptyBin(), true)
  tell()
  assert.deepEqual([ellie.binFullness(), sam.binFullness()], [0, 0])
})

const FIRE = { task: 'fire', starts: 0.3, grows: 10 }
const troubles = [{ id: 'fire', house: 'aunt', pays: 30, tasks: ['fire', 'soot'], emergency: FIRE }]
const burning = (more) => two({ job: { ...job, tasks: ['table'] }, problems: troubles, houses, surfaces: [table(), rug({ id: 'soot', problem: 'fire', after: 'fire' })], saved: { jobs: { aunt: 'done' } }, ...more })

test('something is on fire, and they put it out together', () => {
  const { ellie, sam, tell } = burning()
  sam.follows({ place: true }) // she was here first, so her computer says how big it is
  assert.equal(ellie.begin('fire'), true)
  tell()
  assert.equal(sam.emergency('fire').underway, true)
  wait(4, ellie, sam)
  assert.ok(ellie.emergency('fire').size > 0.5)
  assert.equal(sam.emergency('fire').size, 0.3, 'it does not grow twice')
  sam.soothe(0.2)
  tell()
  assert.ok(ellie.emergency('fire').size < 0.4)
  ellie.soothe(1)
  tell()
  for (const who of [ellie, sam]) {
    assert.equal(who.emergency('fire').over, true)
    assert.equal(who.has('soot'), true, 'and there is the mess it left')
    assert.equal(who.takeEvents().filter(({ surface }) => surface === 'fire').length, 1)
  }
  scrub(ellie, { surface: 'soot', tool: 'vacuum' })
  tell()
  wait(0.1, ellie, sam)
  tell()
  assert.deepEqual([ellie.money(), sam.money()], [30, 30])
  assert.equal(sam.perfect('aunt'), true)

  // One party, whoever starts it, and both get the bonus.
  assert.equal(sam.celebrate('aunt'), 50)
  tell()
  assert.deepEqual([ellie.money(), sam.money()], [80, 80])
  assert.equal(ellie.celebrated('aunt'), true)
  assert.equal(ellie.celebrate('aunt'), 0)
  assert.equal(ellie.claim('aunt'), 'pearl')
  assert.equal(sam.claim('aunt'), 'pearl', 'and one treasure each')
})

test('one of them sleeps for both, one computer turns the sky, and both have the same tomorrow', () => {
  const { ellie, sam, tell } = burning({ saved: { jobs: { aunt: 'done' }, clock: { at: 1435, rolls: false } }, room: { ...room, bed: { ...bed, made: true } } })
  sam.follows({ town: true })
  wait(6, sam)
  assert.equal(sam.day(), 1, 'the sun comes up when it comes up at hers')
  wait(6, ellie)
  tell()
  assert.deepEqual([ellie.day(), sam.day()], [2, 2])
  assert.equal(sam.clock().phase, 'morning')
  assert.ok(types(sam.takeEvents()).includes('dawn'))
  assert.equal(sam.sleep(), true)
  tell()
  assert.deepEqual([ellie.day(), sam.day()], [3, 3])
  assert.ok(types(ellie.takeEvents()).includes('new day'))
})

test('little things count for both: cash, notes, blessings, chance meetings and whoever is woken up', () => {
  const folks = { aunt: { side: 'kind', chats: { small: [], paid: [] }, words: [], power: { name: 'shine', blesses: true } } }
  const { ellie, sam, tell } = burning({ folks, cash: [{ id: 'jar', amount: 7 }], saved: { jobs: { aunt: 'done' }, solved: ['fire'], parties: ['aunt'], day: 9, clock: { at: 900 }, again: { aunt: { day: 2 } } } })
  assert.equal(sam.find('jar'), 7)
  tell()
  assert.deepEqual([ellie.money(), sam.money(), ellie.hidden()], [7, 7, []])
  assert.equal(ellie.asleep('aunt'), true)
  assert.equal(sam.wake('aunt'), true)
  assert.equal(sam.takeNote('aunt'), 'fire')
  tell()
  assert.equal(ellie.asleep('aunt'), false)
  assert.deepEqual(ellie.trouble('aunt'), { problem: 'fire', round: 1 })
  assert.equal(ellie.emergency('fire').over, false, 'it starts all over')

  const place = () => ({ x: 1, z: 2, turn: 0 })
  const came = ellie.outing({ from: 'aunt', goal: 'town', jobs: ellie.jobs(), place })
  assert.ok(came)
  tell()
  assert.deepEqual(sam.meeting(), came)
  const got = sam.meet()
  tell()
  assert.ok(got)
  assert.equal(ellie.meeting().had, true)
  assert.equal(ellie.money(), sam.money())
})

test('whatever got lost on the way is noticed, and put right', () => {
  const { ellie, sam, tell } = atAunts({ snacks: [{ id: 'popcorn 1', kind: 'popcorn', food: 0.3, pep: 0.2 }], cash: [{ id: 'jar', amount: 7 }] })
  assert.deepEqual(sam.astray(ellie.checkup()), [], 'nothing happened yet')
  ellie.accept('aunt')
  rub(ellie, { y: 0.3, seconds: 2 })
  ellie.find('jar')
  ellie.pack('popcorn 1')
  ellie.tug()
  throwIt(ellie, 'hat')
  ellie.grab('sock')
  ellie.toss({ from: [0, 1, 0], to: [-1, 0, 2] })
  wait(4, ellie)
  ellie.grab('pillow')
  ellie.takeDeeds() // and nobody ever hears about any of that

  const about = JSON.parse(JSON.stringify(ellie.checkup('ellie')))
  assert.deepEqual(sam.astray(about), ['table'])
  sam.adopt(about, 'sam')
  assert.equal(sam.things().find(({ id }) => id === 'pillow').by, 'ellie')
  sam.replace('table', JSON.parse(JSON.stringify(ellie.surface('table'))))
  assert.deepEqual(sam.astray(ellie.checkup()), [])
  assert.ok(Math.abs(sam.cleanliness('table') - ellie.cleanliness('table')) < 0.01)
  assert.deepEqual(sam.scrubbed(), ['table'])
  assert.deepEqual(sam.jobs(), { aunt: 'accepted' })
  assert.deepEqual(sam.hidden(), [])
  assert.deepEqual(sam.snacks(), [])
  assert.deepEqual(sam.covers(), ellie.covers())
  const [hers, his] = [ellie, sam].map((who) => who.things().filter(({ id }) => id !== 'pillow').map(({ id, state, x, z }) => [id, state, ...(state === 'away' ? [] : [x.toFixed(1), z.toFixed(1)])]))
  assert.deepEqual(his, hers)
  assert.equal(sam.money(), 0, 'his pockets are his own business')

  scrub(ellie)
  ellie.takeDeeds()
  sam.adopt(JSON.parse(JSON.stringify(ellie.checkup())))
  assert.equal(sam.cleanliness('table'), 1, 'finished is finished')
})

test('somebody who comes in later finds everything the way it is by now', () => {
  const ellie = createSession(setup({ job, problems, houses, surfaces: [table(), rug({ problem: 'attic' })], pockets: { practice: 99, money: 500 } }))
  ellie.accept('aunt')
  rub(ellie, { y: 0.3, seconds: 2 })
  ellie.tug()
  const { room: saved, town } = JSON.parse(JSON.stringify({ room: ellie.save(), town: ellie.town() }))
  const own = createSession(setup({ job, problems, houses, pockets: { practice: 5, money: 12, day: 40, jobs: { aunt: 'done' } } }))
  const sam = createSession(setup({ job, problems, houses, surfaces: [table(), rug({ problem: 'attic' })], saved, pockets: { ...own.theirs(), ...town } }))
  assert.deepEqual([sam.money(), sam.practice(), sam.day()], [12, 5, 1])
  assert.deepEqual(sam.jobs(), { aunt: 'accepted' })
  assert.deepEqual(sam.astray(ellie.checkup()), [])
})

test('somebody who misses the start of a fire or a fight is told how it goes, and the town book never puts out a fire here', () => {
  const { ellie, sam } = burning()
  ellie.begin('fire')
  wait(3, ellie)
  sam.adopt({ town: JSON.parse(JSON.stringify(ellie.checkup('ellie'))).town }, 'sam')
  assert.equal(sam.emergency('fire').underway, false, 'that only says what is going on in town')
  sam.adopt(JSON.parse(JSON.stringify(ellie.checkup('ellie'))), 'sam')
  assert.equal(sam.emergency('fire').underway, true)
  assert.equal(sam.emergency('fire').size, ellie.emergency('fire').size)

  const [one, two] = [ellie, sam].map(() => createSession(setup({ pockets: { practice: 99, jobs: { slasher: 'done' } } })))
  one.fight()
  two.adopt(JSON.parse(JSON.stringify(one.checkup('one'))), 'two')
  assert.equal(two.boss().state, 'frenzy')
})

// --- A sofa for two ---
const lies = { a: [-2, 0], b: [-0.1, 0] }
const sofa = { lies, pays: 20, goals: { pool: { x: 2, z: 0, radius: 1.3, lies: { a: [1.05, 0], b: [2.95, 0] } }, home: { x: -1.05, z: 0, radius: 1.3, lies } } }
const withSofa = (more) => atAunts({ sofa, saved: { jobs: { aunt: 'done' } }, ...more })
// Both of them walk with it, and each computer knows where both of them are.
function carry({ ellie, sam, tell }, from, to, seconds = 2) {
  for (let t = 0; t <= seconds; t += 0.05) {
    const spot = (who) => from[who].map((value, i) => value + (to[who][i] - value) * Math.min(1, t / seconds))
    ellie.pass(0.05, { at: spot('ellie'), others: { sam: spot('sam') } })
    sam.pass(0.05, { at: spot('sam'), others: { ellie: spot('ellie') } })
    tell()
  }
}
const near = (p, q, far = 0.15) => assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) < far, `${p} and ${q}`)

test('they take an end each, and the sofa is in the same spot at both computers', () => {
  const both = withSofa()
  const { ellie, sam, tell } = both
  sam.follows({ place: true })
  assert.equal(ellie.takeEnd(0), true)
  tell()
  assert.equal(sam.takeEnd(0), false, 'she has that one')
  assert.equal(sam.takeEnd(1), true)
  tell()
  assert.deepEqual([ellie.end(), sam.end()], [0, 1])
  assert.deepEqual([ellie.sofa().by, sam.sofa().by], [['me', 'sam'], ['ellie', 'me']])
  carry(both, { ellie: [-2.85, 0], sam: [0.75, 0] }, { ellie: [-2.85, 2], sam: [0.75, 2] })
  near(ellie.sofa().a, sam.sofa().a)
  near(ellie.sofa().b, [-0.1, 2], 0.3)
})

test('two of them grab the same end at once, and only one of them has it', () => {
  const { ellie, sam, tell } = withSofa()
  ellie.takeEnd(1)
  sam.takeEnd(1)
  tell()
  assert.deepEqual([ellie.end(), sam.end()], [1, null])
})

test('it pays both of them when she gets there, once a day, and the next day she wants to go back', () => {
  const both = withSofa()
  const { ellie, sam, tell } = both
  sam.follows({ place: true, town: true })
  assert.equal(ellie.sofa().wants, 'pool')
  const had = [ellie.money(), sam.money()]
  ellie.takeEnd(0)
  sam.takeEnd(1)
  tell()
  carry(both, { ellie: [-2.85, 0], sam: [0.75, 0] }, { ellie: [0.4, 0], sam: [3.5, 0] })
  assert.deepEqual([ellie.money() - had[0], sam.money() - had[1]], [20, 20])
  assert.ok(types(sam.takeEvents()).includes('delivered') && types(ellie.takeEvents()).includes('delivered'))
  assert.deepEqual([ellie.end(), sam.end(), ellie.sofa().wants, sam.sofa().wants], [null, null, null, null])
  near(sam.sofa().a, [1.05, 0], 0.01)
  const reloaded = createSession(setup({ job, problems, houses, sofa, saved: JSON.parse(JSON.stringify(ellie.save())) }))
  assert.equal(reloaded.sofa().wants, null, 'closing the game is no way to get paid twice')
  for (const who of [ellie, sam]) who.happened('kim', ['slept', 2, null])
  assert.deepEqual([ellie.sofa().wants, sam.sofa().wants], ['home', 'home'])
})

test('one of them goes home in the middle of it, and the other one still has their end', () => {
  const both = withSofa()
  const { ellie, sam, tell } = both
  ellie.takeEnd(0)
  sam.takeEnd(1)
  tell()
  ellie.leave('sam')
  assert.deepEqual([ellie.end(), ellie.sofa().by], [0, ['me', null]])
})

test('whoever comes in later finds the sofa where it is, and who has it', () => {
  const { ellie, sam } = withSofa()
  ellie.takeEnd(0)
  for (let i = 0; i < 40; i++) ellie.pass(0.05, { at: [-2.6 - i * 0.05, 1] })
  sam.adopt(JSON.parse(JSON.stringify(ellie.checkup('ellie'))), 'sam')
  near(sam.sofa().a, ellie.sofa().a, 0.02)
  assert.deepEqual(sam.sofa().by, ['ellie', null])
})

test('she stays there in a save, an older save knows nothing about her, and before the first job is done she sits still', () => {
  const { ellie } = withSofa()
  ellie.takeEnd(1)
  for (let i = 0; i < 40; i++) ellie.pass(0.05, { at: [0.5, i * 0.05] })
  const again = createSession(setup({ job, problems, houses, sofa, saved: JSON.parse(JSON.stringify(ellie.save())) }))
  near(again.sofa().b, ellie.sofa().b, 0.02)
  assert.equal(again.end(), null)
  const old = createSession(setup({ job, problems, houses, sofa, saved: { jobs: { aunt: 'done' }, day: 4 } }))
  assert.deepEqual([old.sofa().a, old.sofa().wants], [[-2, 0], 'pool'])
  const early = createSession(setup({ job, problems, houses, sofa }))
  assert.deepEqual([early.takeEnd(0), early.sofa().wants], [false, null])
  assert.equal(createSession(setup({ job })).sofa(), null, 'and most places have no such sofa')
})

// --- Smidge ---
test('with somebody small to help, one player does the job for two, and gets paid once', () => {
  const ellie = createSession(setup({ job, problems, houses, sofa, saved: { jobs: { aunt: 'done' } } }))
  const smidge = ellie.helper('smidge')
  const had = ellie.money()
  assert.equal(ellie.takeEnd(1) && smidge.takeEnd(0), true)
  assert.ok(ellie.sofa().load < 0.4)
  for (let t = 0; t < 4; t += 0.05) ellie.pass(0.05, { at: [0.75 + t, 0] })
  assert.equal(ellie.money() - had, 20)
  assert.deepEqual([ellie.end(), smidge.end()], [null, null])
})

test('he isn\'t one of the crew: nobody saves him breakfast, and he can go home in the middle of anything', () => {
  const ellie = createSession(setup({ job, problems, houses, sofa, saved: { jobs: { aunt: 'done' } } }))
  const smidge = ellie.helper('smidge')
  assert.deepEqual(ellie.crew(), ['first'])
  smidge.takeEnd(0)
  ellie.dismiss('smidge')
  assert.deepEqual(ellie.sofa().by, [null, null])
  ellie.dismiss('smidge')
})

test('what he eats off a rug is gone, and what he brings is a thing like any other', () => {
  const ellie = createSession(setup())
  const smidge = ellie.helper('smidge')
  let ate = 0
  // Crumbs or dust, he isn't picky.
  for (const surface of ['rug', 'table']) for (let i = 0; i < 900; i++) ate += smidge.eat({ surface, at: [(i * 0.137) % 1, (i * 0.071) % 1], dt: 0.1 })
  for (const surface of ['rug', 'table']) assert.ok(ellie.cleanliness(surface) > 0.6 && ellie.cleanliness(surface) < 0.95, `${surface}: ${ellie.cleanliness(surface)}, and the last of it isn't his`)
  assert.ok(ate > 0)
  assert.equal(smidge.grab('sock') !== false && smidge.held(), 'sock')
  assert.equal(ellie.held(), null)
  ellie.dismiss('smidge')
  assert.ok(ellie.things().find(({ id }) => id === 'sock').state !== 'held', 'he drops it on his way out')
})

// --- Somebody who has never played -------------------------------------------

test('friends share their everyday tools for as long as they work side by side, and nothing sticks to anybody\'s pockets', () => {
  const ellie = createSession(setup({ tools: [], pockets: { practice: 99, kept: ['vacuum', 'washer'] } }))
  const sam = createSession(setup({ tools: [], pockets: { practice: 0 } }))
  assert.deepEqual(sam.tools(), ['rag'])
  ellie.join('sam', sam.theirs())
  sam.join('ellie', ellie.theirs())
  assert.deepEqual(sam.tools(), ['rag', 'vacuum'], 'there is only one of the knight')
  assert.deepEqual(ellie.tools(), ['rag', 'vacuum', 'washer'])
  ellie.share()
  sam.share()
  rub(sam, { surface: 'rug', tool: 'vacuum' })
  assert.ok(sam.cleanliness('rug') > 0)
  for (const deed of sam.takeDeeds()) ellie.happened('sam', JSON.parse(JSON.stringify(deed)))
  same(ellie, sam, 'rug')
  assert.deepEqual(sam.theirs().kept, [])
  sam.leave('ellie')
  assert.deepEqual(sam.tools(), ['rag'])
  assert.deepEqual([sam.lacks('rug'), sam.lacks('table')], ['vacuum', null], 'and it says what is missing')
})
