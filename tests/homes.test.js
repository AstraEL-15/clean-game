// Where Clean lives, what leads where, and when his parents fizz.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HUG, createHugs, homeOf, leadsTo, letsIn, nextStop, wakesUpAt, wantedBy, worksFor } from '../src/homes.js'
import { createSession } from '../src/session.js'

const NONE = {}
const HIRED = { germaphobe: 'accepted' }
const PAID = { germaphobe: 'done' }

test('he lives behind the laundromat until his first job is paid, and with his parents from then on', () => {
  assert.equal(homeOf(NONE), 'room')
  assert.equal(homeOf(HIRED), 'room')
  assert.equal(homeOf(PAID), 'family')
})

test('the purple door stays shut until somebody calls, and leads into town from then on', () => {
  assert.equal(leadsTo('room', NONE), null)
  assert.equal(leadsTo('room', HIRED), 'town')
  assert.equal(leadsTo('room', PAID), 'town')
})

test('every other gate leads into town too, except the back way to the laundromat', () => {
  assert.equal(leadsTo('germaphobe', HIRED), 'town')
  assert.equal(leadsTo('family', PAID), 'town')
  assert.equal(leadsTo('family', PAID, 'side'), 'room')
})

test('in town he can go home, to the laundromat and to everybody who ever called, and to nobody else', () => {
  assert.equal(letsIn('room', HIRED), true)
  assert.equal(letsIn('family', HIRED), false)
  assert.equal(letsIn('family', PAID), true)
  assert.equal(letsIn('germaphobe', HIRED), true)
  assert.equal(letsIn('germaphobe', NONE), false)
  assert.equal(letsIn('slasher', PAID), false)
})

test('Mr. Floorunder never calls anybody, but his gate is open once Clean has had his first job', () => {
  assert.equal(letsIn('floorunder', NONE), false)
  assert.equal(letsIn('floorunder', HIRED), false)
  assert.equal(letsIn('floorunder', PAID), true)
})

// Two houses in town, with two problems each.
const town = (jobs, more = {}) => createSession({
  surfaces: [], things: [], pockets: { jobs, ...more },
  problems: [['attic', 'germaphobe'], ['cellar', 'germaphobe'], ['filter', 'floorunder'], ['castle', 'floorunder']].map(([id, house]) => ({ id, house, pays: 25, tasks: [id] })),
  houses: { germaphobe: { bonus: 50, treasure: 'soap' }, floorunder: { bonus: 50, treasure: 'pearl' } },
})
const PERFECT = { solved: ['attic', 'cellar'], parties: ['germaphobe'], treasures: ['soap'] } // her house, party and all

test('the next stop is whoever needs him, however much he has done already', () => {
  assert.equal(nextStop(town(HIRED)), 'germaphobe')
  assert.equal(nextStop(town({ ...PAID, floorunder: 'accepted' })), 'floorunder')
  assert.equal(nextStop(town(PAID, { today: { done: 7 } })), 'germaphobe')
  assert.equal(nextStop(town(PAID), { awaited: true }), 'family', 'but the first time, his parents are waiting')
  assert.equal(nextStop(town(PAID, { ...PERFECT, day: 5, again: { germaphobe: { day: 5 } } })), null)
})

test('with several houses, he works where the problem is that he picked', () => {
  const both = { germaphobe: 'done', floorunder: 'done' }
  assert.equal(worksFor(town(both)), 'floorunder', 'the newest, if he did not pick anything')
  assert.equal(worksFor(town(both, { today: { problem: 'cellar' } })), 'germaphobe')
  assert.equal(worksFor(town(both, { today: { problem: 'castle' } })), 'floorunder')
  assert.equal(worksFor(town(both, { solved: ['filter', 'castle'], parties: ['floorunder'], treasures: ['pearl'] })), 'germaphobe', 'whoever still has something')
  assert.equal(worksFor(town(both, { solved: ['filter', 'castle'] })), 'floorunder', 'a party counts')
  assert.equal(worksFor(town(PAID, PERFECT)), null)
  assert.equal(worksFor(town(NONE)), null)
})

test('a job he has no tool for yet waits, and he goes and buys the tool as soon as he can', () => {
  const ready = (id) => id !== 'floorunder'
  const jobs = { ...PAID, floorunder: 'accepted' }
  assert.equal(nextStop(town(jobs), { ready }), 'germaphobe', 'first he earns it')
  assert.equal(nextStop(town(jobs), { ready, shopping: true }), 'shop')
  assert.equal(nextStop(town(jobs, { today: { problem: 'cellar' } }), { ready, shopping: true }), 'germaphobe', 'one thing at a time')
  assert.equal(nextStop(town(jobs, { ...PERFECT, day: 5, again: { germaphobe: { day: 5 } } }), { ready }), null)
})

test('with a new tool in his hands, he meets whoever needs it before he goes back to anybody he knows', () => {
  assert.equal(nextStop(town(PAID), { stranger: 'floorunder' }), 'floorunder')
  assert.equal(nextStop(town(PAID, { today: { problem: 'attic' } }), { stranger: 'floorunder' }), 'germaphobe')
  assert.equal(nextStop(town(PAID), { stranger: 'floorunder', awaited: true }), 'family')
})

test('the board on the square is for when nobody else needs him, and a note he took goes first again', () => {
  const both = { germaphobe: 'done', floorunder: 'done', septic: 'done' } // whose letter came long ago
  assert.equal(nextStop(town(PAID, PERFECT)), 'board')
  assert.equal(nextStop(town(both, PERFECT)), 'floorunder')
  assert.equal(nextStop(town(PAID, PERFECT), { stranger: 'floorunder' }), 'floorunder')
  assert.equal(nextStop(town(PAID, PERFECT), { shopping: true }), 'shop')
  const game = town(both, PERFECT)
  game.takeNote('germaphobe')
  assert.equal(nextStop(game), 'germaphobe')
})

test('somebody still wants him for a job, a problem, a party or a present, and not after that', () => {
  const at = ({ job = 'done', solved = [true, true], perfect = false, celebrated = false, treasure = null }) => wantedBy({
    jobs: () => ({ germaphobe: job }), problems: () => solved.map((each) => ({ solved: each })),
    perfect: () => perfect, celebrated: () => celebrated, treasure: () => treasure,
  }, 'germaphobe')
  assert.equal(at({ job: 'accepted' }), true)
  assert.equal(at({ solved: [true, false] }), true)
  assert.equal(at({ perfect: true }), true)
  assert.equal(at({ perfect: true, celebrated: true, treasure: 'open' }), true)
  assert.equal(at({ perfect: true, celebrated: true, treasure: 'taken' }), false)
})

test('he wakes up where he left off, but never somewhere he could not have been', () => {
  const places = ['room', 'germaphobe', 'family', 'town']
  assert.equal(wakesUpAt('town', HIRED, places), 'town')
  assert.equal(wakesUpAt('town', NONE, places), 'room')
  assert.equal(wakesUpAt('germaphobe', HIRED, places), 'germaphobe')
  assert.equal(wakesUpAt('germaphobe', NONE, places), 'room')
  assert.equal(wakesUpAt('family', PAID, places), 'family')
  assert.equal(wakesUpAt('family', HIRED, places), 'room')
  assert.equal(wakesUpAt('the moon', PAID, places), 'room')
  assert.equal(wakesUpAt(undefined, NONE, places), 'room')
})

const together = { apart: 1, free: true, seen: true }
const run = (hugs, seconds, how) => {
  const events = []
  for (let i = 0; i < seconds * 20; i++) events.push(hugs.update(0.05, how))
  return events.filter(Boolean)
}

test('two people in reach of each other hug, and then have enough of it for a while', () => {
  const hugs = createHugs()
  assert.deepEqual(run(hugs, HUG.first + 0.2, together), ['starts'])
  assert.deepEqual(run(hugs, HUG.lasts, together), ['ends'])
  assert.deepEqual(run(hugs, HUG.again - 1, together), [])
  assert.deepEqual(run(hugs, 2, together), ['starts'])
})

test('nobody hugs from across the room, in the middle of something, or when nobody is looking', () => {
  for (const no of [{ apart: 3 }, { free: false }, { seen: false }]) assert.deepEqual(run(createHugs(), 200, { ...together, ...no }), [])
})

test('after a while they go looking for each other, but only if there is somebody to see it, and not forever', () => {
  const hugs = createHugs()
  const apart = { ...together, apart: 4 }
  run(hugs, HUG.first + HUG.misses - 1, apart)
  assert.equal(hugs.looking, false)
  run(hugs, 2, apart)
  assert.equal(hugs.looking, true)
  run(hugs, HUG.looks, apart)
  assert.equal(hugs.looking, false)
  const alone = createHugs()
  run(alone, 300, { ...apart, seen: false })
  assert.equal(alone.looking, false)
})

test('a hug can also be asked for, right now', () => {
  const hugs = createHugs()
  hugs.now()
  assert.equal(hugs.on, true)
  assert.deepEqual(run(hugs, HUG.lasts + 0.1, { ...together, apart: 5, seen: false }), ['ends'])
})
