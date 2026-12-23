// Ms. Germaphobe's own house: can you get everywhere, and can everything you throw be found again?
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HER_HOUSE } from '../src/herhouse.js'
import { JOBS } from '../src/jobs.js'
import { checkHouse } from './explore.js'

const { roomAt } = HER_HOUSE
const { wander, near } = checkHouse('her house', HER_HOUSE, { from: [11.8, 4], levels: { stairwell: [3] }, cash: JOBS.germaphobe.cash, setup: () => JOBS.germaphobe.open(1) })

test('you can walk all the way around the outside of the house', () => {
  // A line across the front garden he may not cross, so the only way to the other side is around the back.
  const line = (x, z) => roomAt(x, z) === 'outside' && !(x > 3 && Math.abs(z - 1) < 0.3)
  const { has } = wander([8, 2], line)
  assert.ok(has('outside', ...near(8, 0), 0))
})

test('there is new treasure outside her living room', () => {
  const elsewhere = Object.values(HER_HOUSE.nooks).filter(([x, y, z]) => roomAt(x, z, y) !== 'living')
  assert.ok(elsewhere.length >= 1)
})
