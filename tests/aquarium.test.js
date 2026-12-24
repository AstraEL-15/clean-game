// Inside Mr. Floorunder's: a house full of water, where everything works a little differently.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'
import { houseOf, leadsTo, letsIn, wakesUpAt } from '../src/homes.js'
import { AQUARIUM, ENTRY, HIS_SPOTS } from '../src/aquariumhouse.js'
import { createSwimmer } from '../src/glide.js'
import { JOBS } from '../src/jobs.js'
import { BODY } from '../src/swim.js'

const wait = (game, seconds) => { for (let i = 0; i < seconds * 60; i++) game.pass(1 / 60) }
const HIRED = { germaphobe: 'done', floorunder: 'accepted' }
const PAID = { germaphobe: 'done', floorunder: 'done' }

test('the inside of his house is a place of its own, but it is still his house', () => {
  assert.equal(houseOf('aquarium'), 'floorunder')
  assert.equal(houseOf('floorunder'), 'floorunder')
  assert.equal(houseOf('germaphobe'), 'germaphobe')
  assert.equal(houseOf('town'), 'town')
})

test('the hatch stays shut until the driveway is paid, and inside, the only way out is back to the driveway', () => {
  assert.equal(leadsTo('floorunder', HIRED, 'hatch'), null)
  assert.equal(leadsTo('floorunder', PAID, 'hatch'), 'aquarium')
  assert.equal(leadsTo('floorunder', PAID), 'town')
  assert.equal(leadsTo('aquarium', PAID), 'floorunder')
})

test('he can wake up in there, once he could have been in there', () => {
  assert.equal(letsIn('aquarium', HIRED), false)
  assert.equal(letsIn('aquarium', PAID), true)
  assert.equal(wakesUpAt('aquarium', PAID, ['room', 'aquarium']), 'aquarium')
  assert.equal(wakesUpAt('aquarium', HIRED, ['room', 'aquarium']), 'room')
})

const bounds = { minX: -3, maxX: 3, minZ: -3, maxZ: 3, height: 3 }
const basket = { x: 2, z: 2, radius: 0.3, rim: 0.5 }
const wall = (more) => ({ id: 'wall', width: 1, height: 1, dirt: () => 0.5, ...more })
const place = (water, { surface, ...more } = {}) => createSession({ surfaces: [wall(surface)], things: [], room: { bounds, solids: [], basket, water }, practice: 20, ...more })
const squirt = (game, x = 0.5, y = 0.5) => game.stroke({ surface: 'wall', tool: 'spray', from: [x, y], to: [x, y], dt: 0.17 })
const lather = (game) => { for (let x = 0.05; x < 1; x += 0.1) for (let y = 0.05; y < 1; y += 0.1) squirt(game, x, y) }

test('under water, soap goes on scrubbing by itself. On dry land it only sits there', () => {
  for (const water of [true, false]) {
    const game = place(water)
    squirt(game)
    assert.equal(game.cleanliness('wall'), 0)
    wait(game, 6)
    assert.equal(game.cleanliness('wall') > 0.02, water)
    assert.equal(game.dirtAt('wall', 0.5, 0.5) < 0.05, water, 'the middle of it')
    assert.equal(game.dirtAt('wall', 0.95, 0.05), 0.5, 'and nothing where there is no soap')
  }
})

test('one squirt runs out of soap, so something thick takes more of them', () => {
  const thick = { surface: { dirt: () => 2, sticky: () => true } }
  const game = place(true, thick)
  squirt(game)
  wait(game, 30)
  const once = game.dirtAt('wall', 0.5, 0.5)
  assert.ok(once > 0.5 && once < 1.8, `${once} left`)
  for (let i = 0; i < 6; i++) {
    squirt(game)
    wait(game, 10)
  }
  assert.ok(game.dirtAt('wall', 0.5, 0.5) < 0.05)
})

test('soap holds on to sticky things, so there is time to put the bottle away and get the rag', () => {
  const game = place(true, { surface: { dirt: () => 2, sticky: () => true } })
  squirt(game)
  wait(game, 14)
  assert.ok(game.dirtAt('wall', 0.5, 0.5) > 0.4, 'there is still something to wipe')
  assert.equal(game.stroke({ surface: 'wall', tool: 'rag', from: [0.48, 0.5], to: [0.52, 0.5], dt: 0.1 }).problem, null)
})

test('a wall full of soap can finish itself, and that counts', () => {
  const game = place(true)
  lather(game)
  wait(game, 12)
  assert.equal(game.cleanliness('wall'), 1)
  assert.deepEqual(game.takeEvents().filter(({ type }) => type === 'finished').map(({ surface }) => surface), ['wall'])
})

test('it says which walls look different now, so they can be painted again', () => {
  const game = place(true)
  assert.deepEqual(game.scrubbed(), [])
  squirt(game)
  wait(game, 1)
  assert.deepEqual(game.scrubbed(), ['wall'])
  assert.deepEqual(game.scrubbed(), [], 'only once')
  wait(game, 30)
  game.scrubbed()
  wait(game, 1)
  assert.deepEqual(game.scrubbed(), [], 'and not once the soap is gone')
})

test('under water, a filthy rag rinses itself while he rests it', () => {
  for (const water of [true, false]) {
    const game = place(water, { pockets: { carried: { rag: 1 } } })
    assert.equal(game.fullness('rag'), 1)
    wait(game, 12)
    assert.equal(game.fullness('rag'), water ? 0 : 1)
  }
})

// --- What he gives away ---

const folks = { floorunder: { chats: { small: [], paid: [] }, words: [], power: { name: 'Belly Slide', slides: true } } }
const floors = [
  { id: 'dusty', width: 3, height: 1, dirt: () => 0.6 },
  { id: 'crumbly', width: 3, height: 1, mess: 'crumbs', dirt: () => 0.6 },
  { id: 'grimy', width: 3, height: 1, mess: 'grime', dirt: () => 0.6 },
  { id: 'jam', width: 3, height: 1, dirt: () => 0.6, sticky: () => true },
  { id: 'shelf', width: 3, height: 1, up: 1, dirt: () => 0.6 },
  { id: 'later', width: 3, height: 1, dirt: () => 0.6, problem: 'leak' },
]
const kitchen = (friends, more = {}) => createSession({
  surfaces: floors, things: [], folks, practice: 20, job: { id: 'floorunder', pays: 70, lends: [], tasks: [] },
  problems: [{ id: 'leak', house: 'floorunder', pays: 35, tasks: ['later'] }], pockets: { jobs: { floorunder: 'done' }, friends, ...more },
})
const BEST = { floorunder: { points: 10, best: true } }
const slideOver = (game, surface) => game.slide({ surface, from: [0, 0.5], to: [3, 0.5] })

test('only his best friend can clean a floor with his belly, whatever is on it', () => {
  const stranger = kitchen({ floorunder: { points: 10 } })
  assert.equal(slideOver(stranger, 'dusty'), false)
  assert.equal(stranger.cleanliness('dusty'), 0)
  const friend = kitchen(BEST)
  for (const id of ['dusty', 'crumbly', 'grimy']) {
    assert.equal(slideOver(friend, id), true)
    assert.ok(friend.cleanliness(id) > 0.4 && friend.cleanliness(id) < 0.95, `${id}: a wide strip, not the whole floor`)
    assert.equal(friend.dirtAt(id, 1.5, 0.5), 0)
  }
  assert.deepEqual([friend.fullness('rag'), friend.fullness('vacuum'), friend.soap().left], [0, 0, 1], 'for free')
})

test('a belly does not get jam off, or reach a shelf, or work overtime', () => {
  const game = kitchen(BEST, { today: { over: true } })
  for (const id of ['jam', 'shelf', 'later', 'nowhere']) assert.equal(slideOver(game, id), false, id)
  assert.equal(game.cleanliness('later'), 0)
  assert.equal(slideOver(kitchen(BEST), 'later'), true)
})

test('sliding back and forth finishes a floor like any other way of cleaning', () => {
  const game = kitchen(BEST)
  for (let y = 0.1; y < 1; y += 0.2) for (let i = 0; i < 3; i++) game.slide({ surface: 'grimy', from: [0, y], to: [3, y] })
  assert.equal(game.cleanliness('grimy'), 1)
  assert.deepEqual(game.takeEvents().map(({ type, surface }) => `${type} ${surface}`), ['finished grimy'])
})

test('with the pearl, everything he cleans with holds half as much again', () => {
  const houses = { floorunder: { bonus: 50, treasure: 'pearl' } }
  const work = (treasures) => {
    const game = createSession({ surfaces: [wall({ dirt: () => 1 })], things: [], houses, practice: 20, pockets: { treasures, jobs: { floorunder: 'done' } } })
    for (let y = 0.05; y < 1; y += 0.1) game.stroke({ surface: 'wall', tool: 'rag', from: [0, y], to: [0.6, y], dt: 0.3 })
    return game.fullness('rag')
  }
  const [without, withIt] = [work([]), work(['pearl'])]
  assert.ok(without > 0.3 && without < 1)
  assert.ok(Math.abs(without / withIt - 1.5) < 0.001, `${without} and ${withIt}`)
})

// --- The house ---

// Everywhere he can swim, from one spot, in steps of 15 cm.
function swimAbout(house, from) {
  const STEP = 0.15
  const { bounds, solids, rooms, roomAt } = house
  const free = (x, y, z) => {
    const room = rooms[roomAt(x, z, y)]
    if (!room || y < BODY.below || y > room.tall - BODY.above) return false
    return solids.every((it) => (it.bottom ?? 0) >= y + BODY.above || it.top <= y - BODY.below || Math.hypot(Math.max(it.minX - x, 0, x - it.maxX), Math.max(it.minZ - z, 0, z - it.maxZ)) >= BODY.radius)
  }
  const spot = (i, j, k) => [bounds.minX + i * STEP, j * STEP, bounds.minZ + k * STEP]
  const near = (x, y, z) => [Math.round((x - bounds.minX) / STEP), Math.round(y / STEP), Math.round((z - bounds.minZ) / STEP)]
  const been = new Map()
  const todo = [near(...from)]
  while (todo.length) {
    const [i, j, k] = todo.pop()
    const key = `${i} ${j} ${k}`
    if (been.has(key) || !free(...spot(i, j, k))) continue
    been.set(key, spot(i, j, k))
    todo.push([i + 1, j, k], [i - 1, j, k], [i, j + 1, k], [i, j - 1, k], [i, j, k + 1], [i, j, k - 1])
  }
  const has = (...at) => been.has(near(...at).join(' '))
  return { free, has, places: [...been.values()], spot, near }
}
const { places: swims, free, has } = swimAbout(AQUARIUM, [ENTRY.x, ENTRY.y, ENTRY.z])
// Whether anything is between two spots.
const clear = ([ax, ay, az], [bx, by, bz], solids) => {
  const steps = Math.ceil(Math.hypot(bx - ax, by - ay, bz - az) / 0.05)
  for (let i = 1; i < steps; i++) {
    const [x, y, z] = [[ax, bx], [ay, by], [az, bz]].map(([a, b]) => a + ((b - a) * i) / steps)
    if (solids.some((it) => x > it.minX && x < it.maxX && z > it.minZ && z < it.maxZ && y > (it.bottom ?? 0) && y < it.top)) return false
  }
  return true
}

test('he can swim into all four rooms, and there is nowhere to get stuck', () => {
  assert.deepEqual([...new Set(swims.map(([x, y, z]) => AQUARIUM.roomAt(x, z, y)))].sort(), ['bathroom', 'bedroom', 'kitchen', 'parlor'])
  for (let x = AQUARIUM.bounds.minX + 0.3; x < AQUARIUM.bounds.maxX; x += 0.45) for (let z = AQUARIUM.bounds.minZ + 0.3; z < AQUARIUM.bounds.maxZ; z += 0.45) for (let y = 0.45; y < 3.4; y += 0.45) {
    const at = [x, y, z].map((n, i) => (i === 1 ? Math.round(n / 0.15) * 0.15 : AQUARIUM.bounds[i ? 'minZ' : 'minX'] + Math.round((n - AQUARIUM.bounds[i ? 'minZ' : 'minX']) / 0.15) * 0.15))
    if (free(...at)) assert.ok(has(...at), `cut off at ${at.map((n) => n.toFixed(2))}`)
  }
})

test('you can go around in a circle, and no door in there needs a floor', () => {
  assert.equal(AQUARIUM.doors.length, 4)
  for (const { floor, arch } of AQUARIUM.doors) assert.ok(arch && floor > 0.3)
  assert.ok(AQUARIUM.doors.some(({ floor }) => floor > 1.4))
})

test('every mess can be reached from the water, all over', () => {
  for (const { problem, surfaces } of [{ surfaces: JOBS.floorunder.inside.open(0).surfaces }]) for (const { id } of surfaces) {
    const { at, faces, size, mess } = JOBS.floorunder.problems.flatMap(({ patches }) => patches).find((patch) => patch.id === id)
    const reach = mess === 'crumbs' ? 3.3 : mess === 'grime' ? 5.2 : 2.6
    const [w, h] = [size.width / 2 - 0.1, size.height / 2 - 0.1]
    for (const [a, b] of [[0, 0], [-w, -h], [w, -h], [-w, h], [w, h]]) {
      const flat = faces === 'up' || faces === 'down'
      const [nx, ny, nz] = faces === 'up' ? [0, 1, 0] : faces === 'down' ? [0, -1, 0] : [Math.sin(faces), 0, Math.cos(faces)]
      const point = flat ? [at[0] + a, at[1], at[2] + b] : [at[0] + a * nz, at[1] + b, at[2] - a * nx]
      const off = [point[0] + nx * 0.06, point[1] + ny * 0.06, point[2] + nz * 0.06]
      const from = swims.find(([x, y, z]) => Math.hypot(x - off[0], y - off[1], z - off[2]) < reach * 0.8 && (x - off[0]) * nx + (y - off[1]) * ny + (z - off[2]) * nz > 0.3 && clear([x, y, z], off, AQUARIUM.solids))
      assert.ok(from, `${problem ?? ''} ${id}: nobody gets at ${point.map((n) => n.toFixed(2))}`)
    }
  }
})

test('his money is within reach, and there is a bit of it in every room', () => {
  const { cash } = JOBS.floorunder.inside
  assert.deepEqual(cash.map(({ id }) => id).sort(), Object.keys(AQUARIUM.nooks).sort())
  for (const [id, [x, y, z]] of Object.entries(AQUARIUM.nooks)) assert.ok(swims.some((at) => Math.hypot(at[0] - x, at[1] - y, at[2] - z) < 1.6), id)
  assert.equal(new Set(Object.values(AQUARIUM.nooks).map(([x, y, z]) => AQUARIUM.roomAt(x, z, y))).size, 4)
})

test('there are four problems in there, one per room, for $35 each, and only one of them is an emergency', () => {
  const { problems, house, inside } = JOBS.floorunder
  assert.deepEqual(problems.map(({ room }) => room).sort(), ['bathroom', 'bedroom', 'kitchen', 'parlor'])
  for (const { pays, again } of problems) assert.deepEqual([pays, again], [35, 15])
  assert.equal(problems.filter(({ emergency }) => emergency).length, 1)
  assert.deepEqual([house.bonus, house.treasure], [50, 'pearl'])
  const { room, things, surfaces } = inside.open(0)
  assert.equal(room.water, true)
  assert.deepEqual(things, [])
  assert.deepEqual([...new Set(surfaces.map(({ mess }) => mess))].sort(), ['crumbs', 'dust', 'grime'], 'something for every tool he owns by then')
})

test('Enid Mone eats whatever is in the vacuum, and she is never full', () => {
  const game = createSession({ ...JOBS.floorunder.inside.open(0), pockets: { jobs: { floorunder: 'done' }, kept: ['spray', 'vacuum', 'washer'], carried: { vacuum: 99 } } })
  for (let i = 0; i < 5; i++) {
    game.empty('vacuum')
    assert.equal(game.fullness('vacuum'), 0)
    assert.equal(game.binFullness(), 0)
  }
  assert.ok(!game.takeEvents().some(({ type }) => type === 'bin full'))
})

test('you can see through two round doors in a row', () => {
  assert.deepEqual(AQUARIUM.seen('parlor', []).sort(), ['bathroom', 'bedroom', 'kitchen', 'parlor'])
  assert.deepEqual(AQUARIUM.seen('parlor', [], ({ id }) => id === 'kitchen ring'), ['parlor', 'kitchen'])
})

// He's as flat as a tray, and he'd rather not touch anything.
const TRAY = { wide: 0.34, thick: 0.13 }
const touches = ({ x, y, z }) => AQUARIUM.solids.find((it) => y + TRAY.thick > (it.bottom ?? 0) && y - TRAY.thick < it.top && Math.hypot(x - Math.min(it.maxX, Math.max(it.minX, x)), z - Math.min(it.maxZ, Math.max(it.minZ, z))) < TRAY.wide)

test('he swims from anything he does to anything else he does, over the furniture and through the doors', () => {
  const habits = Object.entries(HIS_SPOTS)
  assert.ok(habits.length >= 6)
  assert.equal(new Set(habits.map(([, { from }]) => AQUARIUM.roomAt(from.x, from.z, from.y))).size, 4, 'something to do in every room')
  for (const [name, { from }] of habits) assert.ok(!touches(from), `${name} starts inside something`)
  for (const [a, { from }] of habits) for (const [b, { from: to }] of habits) {
    const swimmer = createSwimmer(AQUARIUM)
    swimmer.put(from)
    let there = false
    swimmer.go(to, { then: () => (there = true) })
    for (let i = 0; i < 30 * 60 && !there; i++) {
      swimmer.update(1 / 60)
      const { x, y, z } = swimmer.at
      assert.ok(!touches(swimmer.at), `${a} to ${b}: bumps at ${[x, y, z].map((n) => n.toFixed(2))}`)
    }
    assert.ok(there, `${a} to ${b}: never got there`)
    assert.ok(Math.hypot(swimmer.at.x - to.x, swimmer.at.y - to.y, swimmer.at.z - to.z) < 0.1)
  }
})
