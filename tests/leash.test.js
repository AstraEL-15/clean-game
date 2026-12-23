// Something long and stretchy, pulled through a house: around corners, and never through a wall.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createLeash } from '../src/leash.js'
import { SOCK_LENGTH } from '../src/flood.js'
import { HER_HOUSE, LAUNDRY, OUTSIDE } from '../src/herhouse.js'

const STEP = 0.05
// Walks from corner to corner, a bit at a time.
function walk(leash, ...corners) {
  let [x, z, y = 0] = leash.at ?? corners[0]
  let longest = leash.length()
  for (const [toX, toZ, toY = 0] of corners) {
    const far = Math.hypot(toX - x, toZ - z)
    const steps = Math.max(1, Math.ceil(far / STEP))
    const from = [x, z, y]
    for (let i = 1; i <= steps; i++) {
      x = from[0] + ((toX - from[0]) * i) / steps
      z = from[1] + ((toZ - from[1]) * i) / steps
      y = from[2] + ((toY - from[2]) * i) / steps
      leash.pull({ x, y, z })
      longest = Math.max(longest, leash.length())
    }
  }
  leash.at = [x, z, y]
  return longest
}
const open = () => createLeash({ x: 0, y: 0, z: 0 }, () => [])
const { x, z } = LAUNDRY.drain
const drain = () => createLeash({ x, y: 0, z }, HER_HOUSE.blocks)
const DORIAN = [-2.05, 5.2]
const near = (a, b, by = 0.15) => assert.ok(Math.abs(a - b) < by, `${a} is not about ${b}`)

test('it gets as long as he is far away, and shorter again when he comes back', () => {
  const leash = open()
  walk(leash, [0, 0.2], [0, 4])
  near(leash.length(), 4, 0.01)
  walk(leash, [0, 1])
  near(leash.length(), 1, 0.01)
})

test('walking in circles does not make it any longer', () => {
  const leash = open()
  const around = Array.from({ length: 40 }, (_, i) => [Math.cos(i * 0.6) * 1.5, Math.sin(i * 0.6) * 1.5])
  assert.ok(walk(leash, ...around) < 1.7)
})

test('it goes around a wall, not through it, and lets go of the corner on the way back', () => {
  const wall = { minX: -5, maxX: 1, minZ: 2, maxZ: 2.2 }
  const leash = createLeash({ x: 0, y: 0, z: 0 }, () => [wall])
  walk(leash, [0, 1], [2, 2.1], [0, 4])
  near(leash.length(), Math.hypot(1, 2.1) + Math.hypot(1, 1.9), 0.3)
  assert.ok(leash.points().length >= 3)
  for (const { x, z } of leash.points()) assert.ok(!(x > wall.minX && x < wall.maxX && z > wall.minZ && z < wall.maxZ))
  walk(leash, [2, 2.1], [0, 1])
  near(leash.length(), 1, 0.01)
  assert.equal(leash.points().length, 2)
})

test('the sock is too long for the laundry room, but the garden path is long enough', () => {
  const inside = drain()
  assert.ok(walk(inside, [-2.3, 6.2], [-3.6, 5.7], [-3.7, 7.4], [-1.8, 7.2], [-1.6, 5.6], [-3.6, 5.6], [-1.8, 7]) < 3)
  const { x: gate, z: path } = OUTSIDE.gate
  assert.ok(walk(drain(), DORIAN, [-1.9, 4.3], [3, 4], [3.6, 4]) < SOCK_LENGTH, 'he sees some of the garden first')
  assert.ok(walk(drain(), DORIAN, [-1.9, 4.3], [3, 4], [gate - 3, path]) > SOCK_LENGTH, 'and never has to go as far as the gate')
})

test('up the stairs, it stays on the stairs', () => {
  const leash = drain()
  const { roomAt, ground } = HER_HOUSE
  let y = 0
  const spots = [[-2.05, 5.2], [-2.3, 4.4], [-3.2, 3.46], [-5.9, 3.46], [-5.9, 4.5], [-3.4, 4.57], [-2, 4.4]]
  let at = spots[0]
  for (const [toX, toZ] of spots) {
    const far = Math.hypot(toX - at[0], toZ - at[1])
    for (let i = 0; i <= far / STEP; i++) {
      const [px, pz] = [at[0] + ((toX - at[0]) * i * STEP) / (far || 1), at[1] + ((toZ - at[1]) * i * STEP) / (far || 1)]
      y = ground(px, pz, y)
      leash.pull({ x: px, y, z: pz })
    }
    at = [toX, toZ]
  }
  assert.equal(roomAt(at[0], at[1], y), 'landing')
  assert.ok(leash.length() > 8)
  const points = leash.points()
  points.forEach((point, i) => i && assert.ok(Math.abs(point.y - points[i - 1].y) < 0.9, 'no part of it hangs in the air'))
})

test('it can be drawn as a row of spots, evenly spread from one end to the other', () => {
  const leash = createLeash({ x: 0, y: 0, z: 0 }, () => [])
  walk(leash, [0, 3])
  const spots = leash.spread(7)
  assert.equal(spots.length, 7)
  spots.forEach(({ z }, i) => near(z, i * 0.5, 0.01))
})
