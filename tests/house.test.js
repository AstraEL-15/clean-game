import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHouse } from '../src/house.js'

// Two rooms side by side and a cellar behind the second one, 20 cm of wall in between.
const cottage = () => createHouse({
  height: 3,
  rooms: {
    den: { minX: 0, maxX: 4, minZ: 0, maxZ: 4 },
    nook: { minX: 4.2, maxX: 6, minZ: 0, maxZ: 4 },
    cellar: { minX: 4.2, maxX: 6, minZ: 4.2, maxZ: 8 },
  },
  doors: [
    { id: 'red', between: ['den', 'nook'], at: 1, width: 1, height: 2 },
    { id: 'blue', between: ['nook', 'cellar'], at: 5, width: 1, height: 2 },
  ],
})
const inWall = ({ walls }, x, y, z) => walls.some((wall) => x > wall.minX && x < wall.maxX && z > wall.minZ && z < wall.maxZ && y < wall.top && y > (wall.bottom ?? 0))

test('there is a wall between two rooms, except at the door', () => {
  const house = cottage()
  assert.equal(inWall(house, 4.1, 1, 0.3), true)
  assert.equal(inWall(house, 4.1, 1, 1), false) // in the doorway
  assert.equal(inWall(house, 4.1, 2.5, 1), true) // over it
  assert.equal(inWall(house, 4.1, 1, 3), true)
  assert.equal(inWall(house, 5, 1, 4.1), false) // the other door
  assert.equal(inWall(house, 5.8, 1, 4.1), true)
})

test('there are walls all around the outside, and none in the middle of a room', () => {
  const house = cottage()
  for (const [x, z] of [[-0.1, 2], [2, -0.1], [2, 4.1], [6.1, 6], [5, 8.1]]) assert.equal(inWall(house, x, 1, z), true, `a hole at ${x}, ${z}`)
  for (const [x, z] of [[2, 2], [5, 2], [5, 6]]) assert.equal(inWall(house, x, 1, z), false)
})

test('it knows which room a spot is in, also halfway through a doorway', () => {
  const { roomAt } = cottage()
  assert.equal(roomAt(2, 2), 'den')
  assert.equal(roomAt(5, 6), 'cellar')
  assert.equal(roomAt(4.05, 1), 'den')
  assert.equal(roomAt(4.15, 1), 'nook')
  assert.equal(roomAt(40, 1), null)
})

test('it knows which door to take to get to another room', () => {
  const { way } = cottage()
  assert.equal(way('den', 'cellar').id, 'red')
  assert.equal(way('nook', 'cellar').id, 'blue')
  assert.equal(way('cellar', 'den').id, 'blue')
  assert.equal(way('den', 'den'), null)
})

test('you see the next room only through an open door, and the one behind it only through two', () => {
  const { seen } = cottage()
  assert.deepEqual(seen('den', []), ['den'])
  assert.deepEqual(seen('den', ['red']), ['den', 'nook'])
  assert.deepEqual(seen('den', ['blue']), ['den'])
  assert.deepEqual(seen('den', ['red', 'blue']), ['den', 'nook', 'cellar'])
})

// A shop with an attic right on top of it, and a stairwell next to both.
const tower = () => createHouse({
  height: 3,
  rooms: {
    shop: { minX: 0, maxX: 4, minZ: 0, maxZ: 4 },
    stairwell: {
      minX: 4.2, maxX: 8, minZ: 0, maxZ: 4, tall: 6.2,
      flights: [
        { minX: 4.2, maxX: 7, minZ: 0, maxZ: 1.9, low: 0, high: 1.6, rises: '+x', steps: 8 },
        { minX: 7, maxX: 8, minZ: 0, maxZ: 4, low: 1.6, high: 1.6 }, // where you turn around
        { minX: 4.2, maxX: 7, minZ: 2.1, maxZ: 4, low: 1.6, high: 3.2, rises: '-x', steps: 8 },
      ],
    },
    attic: { minX: 0, maxX: 4, minZ: 0, maxZ: 4, floor: 3.2 },
  },
  doors: [
    { id: 'low', between: ['shop', 'stairwell'], at: 1, width: 1, height: 2 },
    { id: 'high', between: ['stairwell', 'attic'], at: 3, width: 1, height: 2 },
  ],
})

test('upstairs and downstairs are different rooms, even in the same spot', () => {
  const { roomAt } = tower()
  assert.equal(roomAt(2, 2), 'shop')
  assert.equal(roomAt(2, 2, 3.2), 'attic')
  assert.equal(roomAt(6, 2, 0), 'stairwell')
  assert.equal(roomAt(6, 2, 3.2), 'stairwell')
})

test('every floor has its own doorways', () => {
  const house = tower()
  assert.equal(inWall(house, 4.1, 1, 1), false) // the low door
  assert.equal(inWall(house, 4.1, 4.2, 1), true) // right above it, upstairs
  assert.equal(inWall(house, 4.1, 4.2, 3), false) // the high door
  assert.equal(inWall(house, 4.1, 1, 3), true) // right below that
  assert.equal(inWall(house, 4.1, 5.6, 3), true) // and over it
})

test('there is a floor between downstairs and upstairs, but not in the stairwell', () => {
  const { solids } = tower()
  const filled = (x, y, z) => solids.some((it) => x > it.minX && x < it.maxX && z > it.minZ && z < it.maxZ && y < it.top && y > (it.bottom ?? 0))
  assert.equal(filled(2, 3.1, 2), true)
  assert.equal(filled(2, 1.5, 2), false)
  assert.equal(filled(2, 4.5, 2), false)
  assert.equal(filled(6, 3.1, 2), false)
})

// Every centimeter along a path, with the height of the ground there.
function climb({ ground }, path, y = 0) {
  const heights = []
  path.slice(1).forEach(([x, z], i) => {
    const [fromX, fromZ] = path[i]
    const steps = Math.ceil(Math.hypot(x - fromX, z - fromZ) / 0.01)
    for (let s = 0; s <= steps; s++) {
      y = ground(fromX + ((x - fromX) * s) / steps, fromZ + ((z - fromZ) * s) / steps, y)
      heights.push(y)
    }
  })
  return heights
}

test('the stairs carry you up and down without a bump', () => {
  const house = tower()
  const path = [[2, 1], [7.5, 1], [7.5, 3], [2, 3]]
  for (const [way, start, end] of [[path, 0, 3.2], [[...path].reverse(), 3.2, 0]]) {
    const heights = climb(house, way, start)
    assert.ok(Math.abs(heights.at(-1) - end) < 0.001, `ended at ${heights.at(-1)}`)
    heights.slice(1).forEach((y, i) => assert.ok(Math.abs(y - heights[i]) < 0.02, `a step of ${y - heights[i]} at ${i}`))
  }
})

test('downstairs you stay downstairs, and upstairs you stay upstairs', () => {
  const { ground } = tower()
  assert.equal(ground(2, 2, 0), 0)
  assert.equal(ground(2, 2, 0.5), 0) // in the middle of a jump
  assert.equal(ground(2, 2, 3.2), 3.2)
  assert.equal(ground(2, 2, 3.7), 3.2)
})

test('the stairs have real steps to land on', () => {
  const { solids } = tower()
  const top = (x, z) => Math.max(0, ...solids.filter((it) => !it.bottom && it.top < 3.3 && x > it.minX && x < it.maxX && z > it.minZ && z < it.maxZ).map((it) => it.top))
  assert.ok(Math.abs(top(4.3, 1) - 0.2) < 0.001)
  assert.ok(Math.abs(top(4.6, 1) - 0.4) < 0.001)
  assert.ok(Math.abs(top(7.5, 1) - 1.6) < 0.001)
  assert.ok(Math.abs(top(4.3, 3) - 3.2) < 0.001)
})

test('only what is on your own floor is in your way', () => {
  const { blocks } = createHouse({
    height: 3,
    rooms: { shop: { minX: 0, maxX: 4, minZ: 0, maxZ: 4 }, attic: { minX: 0, maxX: 4, minZ: 0, maxZ: 4, floor: 3.2 } },
    doors: [],
    solids: [{ minX: 1, maxX: 2, minZ: 1, maxZ: 2, top: 0.4 }, { minX: 3, maxX: 4, minZ: 3, maxZ: 4, bottom: 3.2, top: 3.6 }],
  })
  const blocked = (x, z, y) => blocks(y).some((it) => x > it.minX && x < it.maxX && z > it.minZ && z < it.maxZ)
  assert.equal(blocked(1.5, 1.5, 0), true)
  assert.equal(blocked(1.5, 1.5, 0.55), true) // nobody jumps onto the furniture
  assert.equal(blocked(1.5, 1.5, 3.2), false)
  assert.equal(blocked(3.5, 3.5, 0), false)
  assert.equal(blocked(3.5, 3.5, 3.2), true)
  assert.equal(blocked(2.5, 2.5, 0), false) // the ceiling isn't
  assert.equal(blocked(-0.1, 2, 0), true)
  assert.equal(blocked(-0.1, 2, 3.2), true)
})

test('a railing that starts downstairs still holds you upstairs', () => {
  const { blocks } = createHouse({
    height: 3, doors: [],
    rooms: { stairwell: { minX: 0, maxX: 4, minZ: 0, maxZ: 4, tall: 6 } },
    solids: [{ minX: 1, maxX: 2, minZ: 1, maxZ: 2, top: 4 }],
  })
  const holds = (y) => blocks(y).some((it) => it.minX === 1 && it.top === 4)
  assert.deepEqual([0, 2.9, 3.1, 3.9].map(holds), [true, true, true, true])
  assert.equal(holds(4.1), false)
})

test('stairs and doorways let you through at the height you come through them', () => {
  const { blocks, ground } = tower()
  const path = [[2, 1], [7.5, 1], [7.5, 3], [2, 3]]
  let y = 0
  path.slice(1).forEach(([x, z], i) => {
    const [fromX, fromZ] = path[i]
    for (let s = 0; s <= 100; s++) {
      const at = [fromX + ((x - fromX) * s) / 100, fromZ + ((z - fromZ) * s) / 100]
      y = ground(...at, y)
      const hit = blocks(y).find((it) => Math.hypot(Math.max(it.minX - at[0], 0, at[0] - it.maxX), Math.max(it.minZ - at[1], 0, at[1] - it.maxZ)) < 0.26)
      assert.equal(hit, undefined, `bumped at ${at}, ${y}`)
    }
  })
})

// A shed in the middle of a garden, with one door out.
const garden = () => createHouse({
  height: 3,
  rooms: { shed: { minX: 0, maxX: 4, minZ: 0, maxZ: 4 } },
  outside: { minX: -5, maxX: 10, minZ: -5, maxZ: 9 },
  doors: [{ id: 'gate', between: ['shed', 'outside'], side: 'east', at: 2, width: 1, height: 2 }],
})

test('outside is everywhere around the house', () => {
  const { roomAt, way, bounds } = garden()
  assert.equal(roomAt(2, 2), 'shed')
  for (const [x, z] of [[-2, 2], [2, -2], [7, 2], [2, 7], [-4.9, 8.9]]) assert.equal(roomAt(x, z), 'outside')
  assert.equal(roomAt(20, 2), null)
  assert.equal(way('outside', 'shed').id, 'gate')
  assert.equal(bounds.maxX, 10)
})

test('you can walk out of the door, but not through the wall or off the edge of the world', () => {
  const { blocks } = garden()
  const blocked = (x, z) => blocks(0).some((it) => x > it.minX && x < it.maxX && z > it.minZ && z < it.maxZ)
  assert.equal(blocked(4.1, 2), false)
  assert.equal(blocked(4.1, 3.5), true)
  assert.equal(blocked(-0.1, 2), true)
  assert.equal(blocked(7, 2), false)
  for (const [x, z] of [[-5.1, 2], [10.1, 2], [2, -5.1], [2, 9.1]]) assert.equal(blocked(x, z), true, `you can leave at ${x}, ${z}`)
})

test('rooms behind an opening that is out of view are not seen, nor is anything past them', () => {
  const { seen } = createHouse({
    height: 3, rooms: { porch: { minX: -3, maxX: -0.2, minZ: 0, maxZ: 4 }, den: { minX: 0, maxX: 4, minZ: 0, maxZ: 4 }, nook: { minX: 4.2, maxX: 6, minZ: 0, maxZ: 4 } },
    doors: [{ id: 'front', between: ['porch', 'den'], at: 1, width: 1, height: 2 }, { id: 'arch', between: ['den', 'nook'], at: 1, width: 1, height: 2, arch: true }],
  })
  const facing = (...ids) => ({ id }) => ids.includes(id)
  assert.deepEqual(seen('den', ['front'], facing('front')), ['den', 'porch'])
  assert.deepEqual(seen('den', ['front'], facing('arch')), ['den', 'nook'])
  assert.deepEqual(seen('porch', ['front'], facing('arch')), ['porch'])
})
test('you see through one archway without opening anything, also past an open door, but not through a second one', () => {
  const { seen } = createHouse({
    height: 3,
    rooms: { porch: { minX: -3, maxX: -0.2, minZ: 0, maxZ: 4 }, den: { minX: 0, maxX: 4, minZ: 0, maxZ: 4 }, nook: { minX: 4.2, maxX: 6, minZ: 0, maxZ: 4 }, cellar: { minX: 6.2, maxX: 9, minZ: 0, maxZ: 4 } },
    doors: [{ id: 'front', between: ['porch', 'den'], at: 1, width: 1, height: 2 }, { id: 'arch', between: ['den', 'nook'], at: 1, width: 1, height: 2, arch: true }, { id: 'bend', between: ['nook', 'cellar'], at: 3, width: 1, height: 2, arch: true }],
  })
  assert.deepEqual(seen('den', []), ['den', 'nook'])
  assert.deepEqual(seen('nook', []), ['nook', 'den', 'cellar'])
  assert.deepEqual(seen('porch', []), ['porch'])
  assert.deepEqual(seen('porch', ['front']), ['porch', 'den', 'nook'])
})

// A room as tall as two, with open stairs along the wall, a balcony, and a cupboard underneath.
const loft = () => createHouse({
  height: 2.7,
  rooms: {
    hall: { minX: 0, maxX: 5, minZ: 0, maxZ: 5, tall: 5.6, flights: [
      { minX: 0, maxX: 1, minZ: 1, maxZ: 4, low: 0, high: 2.9, rises: '-z', steps: 12, hollow: true },
      { minX: 0, maxX: 5, minZ: 0, maxZ: 1, low: 2.9, high: 2.9, hollow: true },
    ] },
    attic: { minX: 0, maxX: 5, minZ: -3, maxZ: -0.2, floor: 2.9 },
  },
  doors: [{ id: 'hatch', between: ['hall', 'attic'], at: 3, width: 1, height: 2 }],
  solids: [{ minX: 0, maxX: 1, minZ: 2.5, maxZ: 2.8, top: 1.3, low: true }],
})
const hits = (list, x, z, y) => list.some((it) => x > it.minX && x < it.maxX && z > it.minZ && z < it.maxZ && y > (it.bottom ?? 0) && y < it.top)

test('you can walk under a balcony as well as on it', () => {
  const { ground, roomAt, solids } = loft()
  assert.equal(ground(3, 0.5, 0), 0)
  assert.equal(ground(3, 0.5, 2.9), 2.9)
  assert.equal(roomAt(3, 0.5, 2.9), 'hall')
  assert.equal(roomAt(3, -1, 2.9), 'attic')
  assert.equal(hits(solids, 3, 0.5, 1.4), false, 'there is something under the balcony')
  assert.equal(hits(solids, 3, 0.5, 2.8), true, 'things fall through the balcony')
})
test('there is room under open stairs, and still something to land on', () => {
  const { solids } = loft()
  assert.equal(hits(solids, 0.5, 1.4, 1), false)
  assert.equal(hits(solids, 0.5, 1.4, 2.6), true)
})
test('something low is only in the way of who could walk into it, not of who is above it', () => {
  const { blocks } = loft()
  const low = (y) => blocks(y).some((it) => it.low)
  assert.equal(low(0), true)
  assert.equal(low(1.5), false, 'halfway up the stairs')
  assert.equal(low(2.9), false)
})
