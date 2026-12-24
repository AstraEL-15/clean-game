// The town: how far it is, whether the arrow is right, and whether you can get out.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { COCONUTS, FILLERS, PLACES, POND, STREET, TUB, bounded, createGuide, doorstep, ground, inset, onStreet, standsAt, toSolids } from '../src/townmap.js'
import { pushOut } from '../src/bump.js'

const WALK = 2.7 // meters a second, like Clean
const RADIUS = 0.26
const solids = toSolids()
const names = Object.keys(PLACES)

// Somebody who does exactly what the arrow says, and bumps into things like Clean does.
// way: 'next' is the spot to walk to, 'ahead' is where the arrow points. each(body): wherever he comes.
function follow(id, from, patience, { way = 'next', each = () => {} } = {}) {
  const guide = createGuide(id)
  const goal = doorstep(id)
  const body = { ...from }
  for (let t = 0; t < patience; t += 0.1) {
    if (Math.hypot(goal.x - body.x, goal.z - body.z) < 0.8) return t
    const next = guide[way](body.x, body.z)
    const away = Math.hypot(next.x - body.x, next.z - body.z) || 1
    const step = Math.min(away, WALK * 0.1)
    body.x += ((next.x - body.x) / away) * step
    body.z += ((next.z - body.z) / away) * step
    pushOut(body, solids, RADIUS)
    bounded(body)
    each(body)
  }
  return null
}
const spots = []
for (let x = -TUB.x; x <= TUB.x; x += 9.3) for (let z = -TUB.z; z <= TUB.z; z += 8.7) if (standsAt({ x, z })) spots.push({ x, z })

test('nobody who follows the arrow walks into the coconuts at the market', () => {
  const near = []
  for (let x = 4; x <= 8; x += 0.2) for (let z = 4; z <= 15; z += 0.2) if (standsAt({ x, z }) && !COCONUTS.some((box) => x > box.minX - RADIUS && x < box.maxX + RADIUS && z > box.minZ - RADIUS && z < box.maxZ + RADIUS)) near.push({ x, z })
  const through = near.filter((from) => {
    let bumped = false
    follow('market', from, 20, { way: 'ahead', each: ({ x, z }) => (bumped ||= COCONUTS.some((box) => x > box.minX && x < box.maxX && z > box.minZ && z < box.maxZ)) })
    return bumped
  })
  assert.equal(COCONUTS.length, 2)
  assert.deepEqual(through, [])
})

test('the whole town is about two minutes on foot, from one end to the other', () => {
  let longest = 0
  for (const from of names) for (const to of names) if (from !== to) longest = Math.max(longest, createGuide(to).left(...Object.values(doorstep(from)).slice(0, 2)) / WALK)
  assert.ok(longest > 100 && longest < 135, `${Math.round(longest)} seconds`)
})

test('work is close to home, so the way there never drags', () => {
  const { x, z } = doorstep('family')
  const seconds = createGuide('germaphobe').left(x, z) / WALK
  assert.ok(seconds > 12 && seconds < 40, `${Math.round(seconds)} seconds`)
})

test('from everywhere you can stand, the arrow takes you to every door there is', () => {
  assert.ok(spots.length > 80)
  for (const id of names) for (const from of spots) {
    const time = createGuide(id).left(from.x, from.z) / WALK
    assert.ok(follow(id, from, time * 1.3 + 8) !== null, `${id} from ${from.x.toFixed(1)}, ${from.z.toFixed(1)}`)
  }
})

test('the arrow stays on the street if you do', () => {
  const guide = createGuide('slasher')
  const body = doorstep('family')
  for (let t = 0; t < 1200 && guide.left(body.x, body.z) > 6; t++) {
    const next = guide.next(body.x, body.z)
    const away = Math.hypot(next.x - body.x, next.z - body.z)
    body.x += ((next.x - body.x) / away) * 0.3
    body.z += ((next.z - body.z) / away) * 0.3
    assert.ok(onStreet(body.x, body.z), `${body.x.toFixed(1)}, ${body.z.toFixed(1)}`)
  }
  assert.ok(guide.left(body.x, body.z) <= 6)
})

test('nobody gets out of the bathtub, however hard they run at it', () => {
  for (let i = 0; i < 64; i++) {
    const angle = (i / 64) * Math.PI * 2
    const body = { x: 0, z: 0 }
    for (let t = 0; t < 900; t++) {
      body.x += Math.cos(angle) * 0.45
      body.z += Math.sin(angle) * 0.45
      bounded(body)
      const y = ground(body.x, body.z)
      assert.ok(Number.isFinite(y) && y > -2 && y < TUB.rim - 1)
    }
    assert.ok(inset(body.x, body.z) < 0)
  }
})

test('the ground never has a step in it, and the street is never steep', () => {
  for (const { x, z } of spots) for (const [dx, dz] of [[0.2, 0], [0, 0.2]]) {
    if (standsAt({ x: x + dx, z: z + dz })) assert.ok(Math.abs(ground(x + dx, z + dz) - ground(x, z)) < 0.3, `${x}, ${z}`)
  }
  for (let i = 8; i < STREET.length; i += 4) {
    const [a, b] = [STREET[i - 8], STREET[i]]
    const long = Math.hypot(b.x - a.x, b.z - a.z)
    assert.ok(Math.abs(ground(b.x, b.z) - ground(a.x, a.z)) / long < 0.3, `street piece ${i}`)
  }
})

test('there is room at every door, and nothing stands on the street or in somebody else', () => {
  for (const id of names) {
    const step = doorstep(id)
    assert.ok(standsAt(step), id)
    assert.ok(onStreet(step.x, step.z), id)
  }
  for (const { x, z } of STREET) assert.ok(standsAt({ x, z }), `street at ${x.toFixed(1)}, ${z.toFixed(1)}`)
  const lots = [...Object.values(PLACES), ...FILLERS].map(({ lot }) => lot)
  for (const [i, a] of lots.entries()) for (const b of lots.slice(i + 1)) assert.ok(a.minX >= b.maxX || a.maxX <= b.minX || a.minZ >= b.maxZ || a.maxZ <= b.minZ, JSON.stringify([a, b]))
  for (const { minX, maxX, minZ, maxZ } of lots) for (const x of [minX, maxX]) for (const z of [minZ, maxZ]) assert.ok(inset(x, z) < -TUB.lip * 0.6, `${x}, ${z}`)
})

test('the pond is the lowest thing around it', () => {
  assert.ok(ground(POND.x, POND.z) < ground(POND.x + POND.radius + 1.5, POND.z) - 0.4)
})

test('a damaged save cannot put him in a wall, up the tub or nowhere at all', () => {
  const { minX, maxX, minZ, maxZ } = PLACES.family.lot
  for (const bad of [{ x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 }, { x: 900, z: 0 }, { x: NaN, z: 0 }, { z: 1 }, null, 'home']) assert.equal(standsAt(bad), false)
})
