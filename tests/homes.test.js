// Where Clean lives, what leads where, and when his parents fizz.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HUG, createHugs, homeOf, leadsTo, wakesUpAt } from '../src/homes.js'

const NONE = {}
const HIRED = { germaphobe: 'accepted' }
const PAID = { germaphobe: 'done' }

test('he lives behind the laundromat until his first job is paid, and with his parents from then on', () => {
  assert.equal(homeOf(NONE), 'room')
  assert.equal(homeOf(HIRED), 'room')
  assert.equal(homeOf(PAID), 'family')
})

test('the purple door leads to whoever called, and home once he has been paid', () => {
  assert.equal(leadsTo('room', NONE), null)
  assert.equal(leadsTo('room', HIRED), 'germaphobe')
  assert.equal(leadsTo('room', PAID), 'family')
})

test("a customer's gate always leads home, wherever that is now", () => {
  assert.equal(leadsTo('germaphobe', HIRED), 'room')
  assert.equal(leadsTo('germaphobe', PAID), 'family')
})

test('from home he can go to the last one who called, or to the laundromat', () => {
  assert.equal(leadsTo('family', PAID), 'germaphobe')
  assert.equal(leadsTo('family', { ...PAID, floorunder: 'accepted' }), 'floorunder')
  assert.equal(leadsTo('family', PAID, 'side'), 'room')
})

test('he wakes up where he left off, but never somewhere he could not have been', () => {
  const places = ['room', 'germaphobe', 'family']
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
