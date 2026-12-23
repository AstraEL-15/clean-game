// Where Clean lives, what leads where, and when his parents fizz.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HUG, createHugs, homeOf, leadsTo, letsIn, nextStop, wakesUpAt, wantedBy } from '../src/homes.js'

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

test('the next stop is whoever needs him, or his own bed once the day is done', () => {
  assert.equal(nextStop(HIRED, { tired: false, wanted: true }), 'germaphobe')
  assert.equal(nextStop({ ...PAID, floorunder: 'accepted' }, { tired: false, wanted: true }), 'floorunder')
  assert.equal(nextStop(PAID, { tired: true, wanted: true }), 'family')
  assert.equal(nextStop(HIRED, { tired: true, wanted: false }), 'room')
  assert.equal(nextStop(PAID, { tired: false, wanted: false }), null)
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
