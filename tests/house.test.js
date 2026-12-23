import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHouse } from '../src/house.js'
import { HER_HOUSE } from '../src/herhouse.js'
import { JOBS } from '../src/jobs.js'
import { createSession } from '../src/session.js'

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

// --- Ms. Germaphobe's house ---

const SHOULDERS = 0.26 // half of how wide Clean is
const STEP = 0.05
const { bounds, rooms, doors, solids, furniture } = HER_HOUSE
const free = (x, z) => HER_HOUSE.roomAt(x, z) && solids.every((it) =>
  it.bottom > 1.9 || Math.hypot(Math.max(it.minX - x, 0, x - it.maxX), Math.max(it.minZ - z, 0, z - it.maxZ)) >= SHOULDERS)
const name = (i, j) => `${i} ${j}`
const spot = (i, j) => [bounds.minX + i * STEP, bounds.minZ + j * STEP]

// Everywhere Clean can walk from just inside the front door.
function wander() {
  const start = [2.55, 4]
  const todo = [[Math.round((start[0] - bounds.minX) / STEP), Math.round((start[1] - bounds.minZ) / STEP)]]
  const been = new Set([name(...todo[0])])
  while (todo.length) {
    const [i, j] = todo.pop()
    for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
      if (been.has(name(a, b)) || !free(...spot(a, b))) continue
      been.add(name(a, b))
      todo.push([a, b])
    }
  }
  return been
}
const reachable = wander()

test('from her front door you can walk into every room, and there is nowhere to get stuck', () => {
  const found = new Set([...reachable].map((at) => HER_HOUSE.roomAt(...spot(...at.split(' ').map(Number)))))
  assert.deepEqual([...found].sort(), Object.keys(rooms).sort())
  for (let i = 0; spot(i, 0)[0] <= bounds.maxX; i++) {
    for (let j = 0; spot(0, j)[1] <= bounds.maxZ; j++) {
      const [x, z] = spot(i, j)
      const there = rooms[HER_HOUSE.roomAt(x, z)]
      if (there && x >= there.minX && x <= there.maxX && z >= there.minZ && z <= there.maxZ && free(x, z)) assert.ok(reachable.has(name(i, j)), `cut off at ${x.toFixed(2)}, ${z.toFixed(2)}`)
    }
  }
})

test('nothing in her house stands in a doorway or where a door swings', () => {
  for (const { id, x, z, across, width } of doors) {
    for (const it of furniture) {
      const [side, along] = across === 'z' ? [[it.minZ - z, z - it.maxZ], [it.minX - x, x - it.maxX]] : [[it.minX - x, x - it.maxX], [it.minZ - z, z - it.maxZ]]
      assert.ok(Math.max(...side) > width || Math.max(...along) > width / 2, `${id} would hit the thing at ${it.minX}, ${it.minZ}`)
    }
  }
})

test('every hidden treasure in her house is within reach of somewhere you can stand', () => {
  const { nooks } = HER_HOUSE
  assert.deepEqual(JOBS.germaphobe.cash.map(({ id }) => id).sort(), Object.keys(nooks).sort())
  for (const [id, [x, y, z]] of Object.entries(nooks)) {
    const near = [...reachable].some((at) => {
      const [i, j] = spot(...at.split(' ').map(Number))
      return Math.hypot(i - x, 1.36 - y, j - z) < 2.2 && HER_HOUSE.roomAt(i, j) === HER_HOUSE.roomAt(x, z)
    })
    assert.ok(near, `nobody can reach ${id}`)
  }
})

test('there is new treasure outside her living room', () => {
  const elsewhere = Object.values(HER_HOUSE.nooks).filter(([x, , z]) => HER_HOUSE.roomAt(x, z) !== 'living')
  assert.ok(elsewhere.length >= 1)
})

test('however wildly you throw a tissue in any room, it ends up somewhere you can pick it up', () => {
  const setup = JOBS.germaphobe.open(1)
  const reach = [...reachable].map((at) => spot(...at.split(' ').map(Number)))
  for (let i = 0; i < 240; i++) {
    const game = createSession(setup)
    const { id } = game.things()[0]
    const [x, z] = reach[(i * 7919) % reach.length]
    const angle = i * 2.4
    game.grab(id)
    game.toss({ from: [x, 0.5 + (i % 5) * 0.4, z], to: [x + Math.cos(angle) * 9, (i % 9) - 2, z + Math.sin(angle) * 9] })
    for (let t = 0; t < 480; t++) game.pass(1 / 60)
    const thing = game.things()[0]
    if (thing.state === 'away') continue
    assert.equal(thing.state, 'resting', `throw ${i} never came down`)
    assert.ok(HER_HOUSE.roomAt(thing.x, thing.z), `throw ${i} left the house at ${thing.x}, ${thing.z}`)
    assert.ok(reach.some(([a, b]) => Math.hypot(a - thing.x, 1.36 - thing.y, b - thing.z) < 2.8), `throw ${i} is out of reach at ${[thing.x, thing.y, thing.z]}`)
  }
})
