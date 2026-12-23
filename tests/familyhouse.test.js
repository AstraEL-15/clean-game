// Clean's family house: can everybody get everywhere, and does it get nicer?
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BEDROOM, DRAWING, FAMILY_CASH, FAMILY_HOUSE, HER_WAY, HIS_WAY, LEMOM_HABITS, LIVING, SODA_HABITS, fixed } from '../src/familyhouse.js'
import { checkHouse, explore } from './explore.js'

const { ground, roomAt } = FAMILY_HOUSE
const { has, near, wander } = checkHouse('family house', FAMILY_HOUSE, {
  from: [1.3, 7.8], levels: { living: [0, 3] }, cash: FAMILY_CASH,
  residents: { Lemom: { habits: LEMOM_HABITS, size: HER_WAY }, 'Soda Pop': { habits: SODA_HABITS, size: HIS_WAY } },
  setup: () => ({ surfaces: [], things: [{ id: 'sock 1', goes: 'basket', at: [1, 0.2, 1] }], room: FAMILY_HOUSE }),
})

test('the stairs go up to the balcony, and there is room to walk underneath it', () => {
  assert.equal(ground(-2.25, -1.6, 2.9), 2.9)
  assert.equal(ground(1, -1.6, 0), 0)
  assert.ok(has('living', ...near(1, -1.6), 0))
  assert.ok(has('living', ...near(1, -1.6), 2.9))
})

test('nobody gets into the den before the drawing is out of the way', () => {
  const { x, z } = LIVING.den
  assert.ok(has('living', ...near(x, z), 0), 'the den has no way in at all')
  const shut = explore(FAMILY_HOUSE, [DRAWING])
  assert.equal(shut.wander([1.3, 7.8]).has('living', ...shut.near(x, z), 0), false)
})

test('you can walk all the way around the house', () => {
  const line = (x, z) => roomAt(x, z) === 'outside' && !(z > 2.6 && Math.abs(x + 1) < 0.3)
  assert.ok(wander([1.3, 7.8], line).has('outside', ...near(-3, 6), 0))
})

test('there is room to see all of yourself in the mirror', () => {
  const { x, z } = BEDROOM.mirror
  assert.ok(has('bedroom', ...near(x - 1.2, z), 2.9))
})

test('the house gets one thing nicer for every job and every problem', () => {
  assert.deepEqual(fixed({}), [])
  assert.deepEqual(fixed({ jobs: { germaphobe: 'accepted' } }), [])
  assert.deepEqual(fixed({ jobs: { germaphobe: 'done' } }), ['lights'])
  assert.deepEqual(fixed({ jobs: { germaphobe: 'done' }, solved: ['her pool'] }), ['lights', 'roof'])
  assert.equal(fixed({ jobs: { germaphobe: 'done' }, solved: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] }).length, 6)
})
