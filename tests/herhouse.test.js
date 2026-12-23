// Ms. Germaphobe's own house: can you get everywhere, and can everything you throw be found again?
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HER_HOUSE } from '../src/herhouse.js'
import { JOBS } from '../src/jobs.js'
import { createSession } from '../src/session.js'

const SHOULDERS = 0.26 // half of how wide Clean is
const EYES = 1.36
const STEP = 0.05
const { bounds, rooms, doors, furniture, roomAt, ground } = HER_HOUSE
// What's in the way around one square meter, at one height. The same answer as asking for the whole house, only sooner.
const nearby = new Map()
const blocks = (x, z, y) => {
  const [tileX, tileZ] = [Math.floor(x), Math.floor(z)]
  const key = (Math.round(y * 1000) * 100 + tileX + 50) * 100 + tileZ + 50
  if (!nearby.has(key)) nearby.set(key, HER_HOUSE.blocks(y).filter((it) => it.maxX > tileX - 1 && it.minX < tileX + 2 && it.maxZ > tileZ - 1 && it.minZ < tileZ + 2))
  return nearby.get(key)
}
const free = (x, z, y) => roomAt(x, z, y) && blocks(x, z, y).every((it) =>
  Math.hypot(Math.max(it.minX - x, 0, x - it.maxX), Math.max(it.minZ - z, 0, z - it.maxZ)) >= SHOULDERS)
const spot = (i, j) => [bounds.minX + i * STEP, bounds.minZ + j * STEP]
const near = (x, z) => [Math.round((x - bounds.minX) / STEP), Math.round((z - bounds.minZ) / STEP)]

// Everywhere Clean can walk from somewhere. Every place: { x, z, y, room }, by room and spot. allowed: where he may go at all.
function wander([x, z], allowed = () => true) {
  const been = new Map()
  const drops = []
  const visit = (i, j, from) => {
    const [x, z] = spot(i, j)
    const y = ground(x, z, from.y)
    const room = roomAt(x, z, y)
    const key = `${room} ${i} ${j}`
    // He moves sideways first, and only then notices where the ground is.
    if (!free(x, z, from.y) || !allowed(x, z)) return
    if (Math.abs(y - from.y) > 0.25) drops.push(`${from.x.toFixed(2)}, ${from.z.toFixed(2)}: from ${from.y.toFixed(2)} to ${y.toFixed(2)}`)
    if (been.has(key) || !free(x, z, y)) return
    been.set(key, { x, z, y, room, i, j })
    todo.push(been.get(key))
  }
  const todo = []
  visit(...near(x, z), { x, z, y: 0 })
  while (todo.length) {
    const at = todo.pop()
    for (const [i, j] of [[at.i + 1, at.j], [at.i - 1, at.j], [at.i, at.j + 1], [at.i, at.j - 1]]) visit(i, j, at)
  }
  return { been, drops }
}
const CURB = [11.8, 4]
const { been: reachable, drops } = wander(CURB)
const places = [...reachable.values()]

test('from the curb you can walk into every room, and there is nowhere to get stuck', () => {
  assert.deepEqual([...new Set(places.map(({ room }) => room))].sort(), ['bathroom', 'bedroom', 'garage', 'hallway', 'kitchen', 'landing', 'laundry', 'living', 'outside', 'stairwell'])
  for (const [name, { minX, maxX, minZ, maxZ, floor = 0 }] of Object.entries(rooms)) {
    const [[fromI, fromJ], [toI, toJ]] = [near(minX, minZ), near(maxX, maxZ)]
    for (let i = fromI; i <= toI; i++) for (let j = fromJ; j <= toJ; j++) {
      const [x, z] = spot(i, j)
      const y = ground(x, z, name === 'stairwell' ? 3 : floor)
      if (roomAt(x, z, y) === name && free(x, z, y)) assert.ok(reachable.has(`${name} ${i} ${j}`), `cut off in the ${name} at ${x.toFixed(2)}, ${z.toFixed(2)}`)
    }
  }
})

test('nobody can fall off the stairs', () => {
  assert.deepEqual(drops.slice(0, 5), [])
})

test('you can walk all the way around the outside of the house', () => {
  // A line across the front garden he may not cross, so the only way to the other side is around the back.
  const line = (x, z) => roomAt(x, z) === 'outside' && !(x > 3 && Math.abs(z - 1) < 0.3)
  const { been } = wander([8, 2], line)
  assert.ok(been.has(`outside ${near(8, 0).join(' ')}`))
})

test('nothing in her house stands in a doorway or where a door swings', () => {
  for (const { id, x, z, across, width, height, floor, arch, rolls } of doors) {
    for (const it of furniture) {
      if ((it.bottom ?? 0) >= floor + height || it.top <= floor || (it.bottom ?? 0) < floor - 1) continue // on another floor, or hanging
      const [side, along] = across === 'z' ? [[it.minZ - z, z - it.maxZ], [it.minX - x, x - it.maxX]] : [[it.minX - x, x - it.maxX], [it.minZ - z, z - it.maxZ]]
      assert.ok(Math.max(...side) > (arch || rolls ? 0.6 : width) || Math.max(...along) >= width / 2, `${id} would hit the thing at ${it.minX}, ${it.minZ}`)
    }
  }
})

test('every hidden treasure in her house is within reach of somewhere you can stand', () => {
  const { nooks } = HER_HOUSE
  assert.deepEqual(JOBS.germaphobe.cash.map(({ id }) => id).sort(), Object.keys(nooks).sort())
  for (const [id, [x, y, z]] of Object.entries(nooks)) {
    assert.ok(places.some((at) => at.room === roomAt(x, z, y) && Math.hypot(at.x - x, at.y + EYES - y, at.z - z) < 2.2), `nobody can reach ${id}`)
  }
})

test('there is new treasure outside her living room', () => {
  const elsewhere = Object.values(HER_HOUSE.nooks).filter(([x, y, z]) => roomAt(x, z, y) !== 'living')
  assert.ok(elsewhere.length >= 1)
})

test('however wildly you throw a tissue in any room, it ends up somewhere you can pick it up', () => {
  const setup = JOBS.germaphobe.open(1)
  const byRoom = Object.keys(rooms).map((name) => places.filter(({ room }) => room === name))
  const stands = places.filter(({ i, j }) => i % 4 === 0 && j % 4 === 0)
  let game = createSession(setup)
  for (let i = 0; i < 600; i++) {
    if (game.things()[0].state === 'away') game = createSession(setup) // that one's in the bin for good
    const { id } = game.things()[0]
    const from = byRoom[i % byRoom.length]
    const { x, y, z, room } = from[(i * 7919) % from.length]
    const angle = i * 2.4
    assert.ok(game.grab(id))
    game.toss({ from: [x, y + 0.5 + (i % 5) * 0.4, z], to: [x + Math.cos(angle) * 9, y + (i % 9) - 2, z + Math.sin(angle) * 9] })
    for (let t = 0; t < 480 && game.things()[0].state === 'flying'; t++) game.pass(1 / 60) // once it lies still, it stays there
    const thing = game.things()[0]
    if (thing.state === 'away') continue
    const where = `throw ${i} from the ${room}, now at ${[thing.x, thing.y, thing.z].map((n) => n.toFixed(2))},`
    assert.equal(thing.state, 'resting', `${where} never came down`)
    assert.ok(stands.some((at) => Math.hypot(at.x - thing.x, at.y + EYES - thing.y, at.z - thing.z) < 2.8), `${where} is out of reach`)
  }
})
