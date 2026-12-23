// Getting about under water, and across a floor on your belly.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHouse } from '../src/house.js'
import { SLIDE, createSlide } from '../src/slide.js'
import { BODY, createWater } from '../src/swim.js'

// Two rooms. The way through is a hole high up in the wall.
const TANK = createHouse({
  height: 3,
  rooms: { left: { minX: -4, maxX: 0, minZ: -2, maxZ: 2 }, right: { minX: 0.2, maxX: 4, minZ: -2, maxZ: 2 } },
  doors: [{ id: 'hole', between: ['left', 'right'], at: 0, width: 1.3, height: 1.3, sill: 1.2, arch: true }],
  solids: [{ minX: -3, maxX: -1.8, minZ: -0.8, maxZ: 0.8, top: 1 }, { minX: 2, maxX: 3, minZ: -1, maxZ: 1, bottom: 2, top: 2.6 }],
})
const still = { x: 0, z: 0, up: 0, run: false }
const ahead = { ...still, z: -1 }
const swimmer = (x, y, z) => ({ x, y, z, vx: 0, vy: 0, vz: 0 })
const go = (water, him, walk, look, seconds) => { for (let i = 0; i < seconds * 60; i++) water.step(him, { walk, look }, 1 / 60) }
const EAST = -Math.PI / 2

test('he swims wherever he looks, up and down too', () => {
  const water = createWater(TANK)
  const him = swimmer(-1, 1.5, 1.5)
  go(water, him, ahead, { yaw: 0, pitch: 0 }, 0.5)
  assert.ok(him.z < 1 && Math.abs(him.y - 1.5) < 0.01)
  const { y } = him
  go(water, him, ahead, { yaw: 0, pitch: 1 }, 0.5)
  assert.ok(him.y > y + 0.4)
  go(water, him, ahead, { yaw: 0, pitch: -1 }, 1)
  assert.ok(him.y < y + 0.2)
})

test('straight up works without looking there', () => {
  const water = createWater(TANK)
  const him = swimmer(-1, 1, 1.5)
  go(water, him, { ...still, up: 1 }, { yaw: 2, pitch: -0.4 }, 0.6)
  assert.ok(him.y > 1.4 && Math.abs(him.x + 1) < 0.01)
})

test('water keeps you moving for a bit, and then you float where you are', () => {
  const water = createWater(TANK)
  const him = swimmer(-3.4, 1.5, 1.6)
  go(water, him, ahead, { yaw: EAST, pitch: 0 }, 0.6)
  const { x } = him
  go(water, him, still, { yaw: 0, pitch: 0 }, 3)
  assert.ok(him.x > x + 0.15 && him.x < x + 1.6, `drifted ${him.x - x}`)
  const { x: there, y } = him
  go(water, him, still, { yaw: 0, pitch: 0 }, 5)
  assert.ok(Math.hypot(him.x - there, him.y - y) < 0.03, 'nobody sinks')
})

test('a kick is quicker, and dragging something is slower', () => {
  const far = (walk) => {
    const him = swimmer(-3.5, 1.6, 1.6)
    go(createWater(TANK), him, { ...ahead, ...walk }, { yaw: EAST, pitch: 0 }, 1)
    return him.x + 3.5
  }
  assert.ok(far({ run: true }) > far({}) * 1.3)
  assert.ok(far({ drag: 0.5 }) < far({}) * 0.7)
})

test('he stays between the floor and the ceiling, over the furniture and under the lamp', () => {
  const water = createWater(TANK)
  const him = swimmer(-1, 1.5, 1.5)
  go(water, him, { ...still, up: 1 }, { yaw: 0, pitch: 0 }, 3)
  assert.ok(Math.abs(him.y + BODY.above - 3) < 0.02)
  go(water, him, ahead, { yaw: 0, pitch: -1.3 }, 3)
  assert.ok(him.y - BODY.below > -0.01)
  const over = swimmer(-2.4, 2.4, 0)
  go(water, over, ahead, { yaw: 0, pitch: -1.35 }, 0.5)
  assert.ok(over.y - BODY.below > 0.98, 'he lands on the table instead of in it')
  const under = swimmer(2.5, 1, 0)
  go(water, under, { ...still, up: 1 }, { yaw: 0, pitch: 0 }, 3)
  assert.ok(under.y + BODY.above < 2.02)
})

test('a hole in the wall pulls him in a little, so nobody has to thread a needle', () => {
  const water = createWater(TANK)
  for (const [y, z] of [[1.85, 0], [1.4, 0.2], [2.55, -0.3], [1.9, 0.55]]) {
    const him = swimmer(-1, y, z)
    go(water, him, ahead, { yaw: EAST, pitch: 0 }, 2)
    assert.ok(him.x > 0.5, `stuck at ${him.x.toFixed(2)}, ${him.y.toFixed(2)} from ${y}, ${z}`)
  }
  const low = swimmer(-1, 0.6, 0)
  go(water, low, ahead, { yaw: EAST, pitch: 0 }, 2)
  assert.ok(low.x < 0, 'but a wall is still a wall')
})

test('however wildly he swims, he never ends up inside anything', () => {
  const water = createWater(TANK)
  for (let seed = 1; seed < 9; seed++) {
    let s = seed * 9301
    const random = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648)
    const him = swimmer(-1, 1.5, 1.5)
    for (let turn = 0; turn < 120; turn++) {
      const walk = { x: Math.round(random() * 2 - 1), z: random() < 0.8 ? -1 : 1, up: Math.round(random()), run: random() < 0.5 }
      const look = { yaw: random() * 6.28, pitch: random() * 2.4 - 1.2 }
      for (let i = 0; i < 45; i++) {
        water.step(him, { walk, look }, 1 / 30)
        const { x, y, z } = him
        assert.ok([x, y, z].every(Number.isFinite))
        assert.ok(TANK.roomAt(x, z, y), `out at ${[x, y, z]}`)
        for (const it of [...TANK.solids]) {
          const deep = Math.min(x - it.minX, it.maxX - x, z - it.minZ, it.maxZ - z, y - (it.bottom ?? 0), it.top - y)
          assert.ok(deep < 0.02, `${deep} into something at ${[x, y, z].map((n) => n.toFixed(2))}`)
        }
      }
    }
  }
})

test('something can shove him, and he slows down again', () => {
  const water = createWater(TANK)
  const him = swimmer(-3.5, 1.7, 1.6)
  water.push(him, 3, 0, 0)
  assert.equal(him.vx, 3)
  go(water, him, still, { yaw: 0, pitch: 0 }, 4)
  assert.ok(Math.abs(him.vx) < 0.05 && him.x > -2.8)
})

// --- On his belly ---

const slideAll = (slide) => {
  let far = 0
  let seconds = 0
  while (slide.on && seconds < 9) {
    far += slide.update(1 / 60) / 60
    seconds += 1 / 60
  }
  return { far, seconds }
}

test('a run turns into a slide of a few meters, which always ends', () => {
  const slide = createSlide()
  assert.equal(slide.start(4.5), true)
  const { far, seconds } = slideAll(slide)
  assert.ok(far > 3.8 && far < 6, `${far} m`)
  assert.ok(seconds > 0.8 && seconds < 2)
  assert.equal(slide.update(1 / 60), 0)
})

test('nobody slides from a standstill, or again right away', () => {
  const slide = createSlide()
  assert.equal(slide.start(0), false)
  assert.equal(slide.start(SLIDE.needs - 0.1), false)
  slide.start(4.5)
  assert.equal(slide.start(4.5), false, 'he already is')
  slideAll(slide)
  assert.equal(slide.start(4.5), false, 'first he has to get up')
  for (let i = 0; i < 60; i++) slide.update(1 / 60)
  assert.equal(slide.start(4.5), true)
})

test('he goes down and comes back up smoothly, and a wall ends it', () => {
  const slide = createSlide()
  assert.equal(slide.low, 0)
  slide.start(4.5)
  let last = 0
  let lowest = 0
  for (let i = 0; i < 240; i++) {
    slide.update(1 / 60)
    assert.ok(Math.abs(slide.low - last) < 0.2, 'no jumps')
    last = slide.low
    lowest = Math.max(lowest, last)
  }
  assert.ok(lowest > 0.95)
  assert.equal(slide.low, 0)
  slide.start(4.5)
  for (let i = 0; i < 20; i++) slide.update(1 / 60)
  slide.bump()
  assert.equal(slide.on, false)
})
