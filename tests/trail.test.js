// Walking along a line of spots, and jumping whatever is in between.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { backwards, createTrail } from '../src/trail.js'

const spot = () => ({ x: 0, y: 0, z: 0, set(x, y, z) { Object.assign(this, { x, y, z }) } })
const near = (is, [x, y, z]) => assert.ok(Math.hypot(is.x - x, is.y - y, is.z - z) < 0.01, `${[is.x, is.y, is.z]} is not ${[x, y, z]}`)
// Over a fence, then around a corner. The lengths don't add up nicely, like in a real yard.
const YARD = [[0, 0, 7.15], [0, 0, 5.65, 1], [-1.45, 0, 4.9], [-2.65, 0, 3.1], [-3.25, 0, 0.9]]

test('whoever walks all the way ends up at the last spot, and stays there', () => {
  const trail = createTrail(YARD)
  for (const far of [trail.long, trail.long + 5]) {
    const at = spot()
    trail.at(far, at)
    near(at, [-3.25, 0, 0.9])
  }
})

test('they start at the first spot, and are in the air halfway over the fence', () => {
  const trail = createTrail(YARD)
  const at = spot()
  assert.equal(trail.at(0, at).flying, false)
  near(at, [0, 0, 7.15])
  assert.equal(trail.at(0.75, at).flying, true)
  near(at, [0, 1, 6.4])
})

test('the way back goes over the same fence, and ends where it began', () => {
  const trail = createTrail(backwards(YARD))
  const at = spot()
  trail.at(0, at)
  near(at, [-3.25, 0, 0.9])
  assert.equal(trail.at(trail.long - 0.75, at).flying, true)
  near(at, [0, 1, 6.4])
  trail.at(trail.long, at)
  near(at, [0, 0, 7.15])
})
