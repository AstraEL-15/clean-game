// Auntie Septic's temple house: a letter, a gong, and a feather duster nobody talks about.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { boo, ears, sneaky } from '../src/hiccups.js'
import { FOLKS, HOUSES, JOBS, PROBLEMS } from '../src/jobs.js'
import { createSession } from '../src/session.js'
import { homeOf, letsIn, letterFor, nextStop } from '../src/homes.js'
import { createLightness } from '../src/lightness.js'
import { createLife } from '../src/life.js'
import { createPaths } from '../src/paths.js'
import { randomFrom } from '../src/messes.js'
import { CLOUDS, DISH_HABITS, DISH_SIZE, NEST, RUNNER, SEPTIC_HABITS, SEPTIC_SIZE, TABLET, TEMPLE, TOWER_CLOUDS, WEBS } from '../src/templehouse.js'

const NOBODY = { germaphobe: 'done', floorunder: 'accepted' }
const DRY = { germaphobe: 'done', floorunder: 'done' }
const start = (jobs, more = {}) => createSession({ surfaces: [], things: [], pockets: { jobs, ...more } })

// --- The letter ---

test('her letter comes once the driveway is paid for, and not a day earlier', () => {
  assert.equal(letterFor({}), null)
  assert.equal(letterFor({ germaphobe: 'done' }), null)
  assert.equal(letterFor(NOBODY), null)
  assert.equal(letterFor(DRY), 'septic')
})

test('a letter he has read is not in the mailbox anymore', () => {
  assert.equal(letterFor({ ...DRY, septic: 'accepted' }), null)
  assert.equal(letterFor({ ...DRY, septic: 'done' }), null)
})

test('she never phones. Reading her letter is what gets him the job, and opens her door', () => {
  assert.equal(JOBS.septic.after, Infinity)
  const game = start(DRY)
  assert.equal(letsIn('septic', game.jobs()), false)
  assert.equal(game.accept(letterFor(game.jobs())), true)
  assert.equal(game.jobs().septic, 'accepted')
  assert.equal(letsIn('septic', game.jobs()), true)
})

test('with nothing else to do, a letter is a good reason to go home', () => {
  const idle = start({ germaphobe: 'done', floorunder: 'done' })
  assert.equal(nextStop(idle, { ready: () => true }), homeOf(idle.jobs()))
  const read = start({ ...DRY, septic: 'accepted' })
  assert.equal(nextStop(read, { ready: () => true }), 'septic')
})

// --- En-LIGHT-ened ---

// Plays one jump, and says how high and how long it was. flaps: seconds between two flaps in the air, or none.
function leap(light, { flaps = Infinity, roof = 99, from = 0 } = {}) {
  let [y, vy, time, high, fastest, next] = [from, light.hop(0, true) ?? 0, 0, from, 0, flaps]
  while (time < 60) {
    vy = light.fall(vy, 0.01)
    y += vy * 0.01
    time += 0.01
    if (y > roof) [y, vy] = [roof, 0]
    if ((next -= 0.01) <= 0 && time < 20) {
      vy = light.hop(vy, false) ?? vy
      next = flaps
    }
    high = Math.max(high, y)
    fastest = Math.max(fastest, -vy)
    if (y <= 0) break
  }
  return { high, time, fastest }
}

test('before he rings the gong, he weighs as much as anybody, and nobody can jump twice', () => {
  const light = createLightness()
  assert.equal(light.on, false)
  const { high, time } = leap(light, { flaps: 0.2 })
  assert.ok(high > 0.4 && high < 0.7, `${high} meters`)
  assert.ok(time < 0.8)
  assert.equal(light.hop(1, false), null)
})

test('after the gong, one hop goes higher than his own head, and he comes down like a feather', () => {
  const light = createLightness()
  assert.equal(light.ring(), true)
  const { high, fastest, time } = leap(light)
  assert.ok(high > 1.6 && high < 3.5, `${high} meters`)
  assert.ok(fastest <= 1.6, `${fastest} meters a second`)
  assert.ok(time > 2.5)
})

test('flapping takes him all the way up to the rafters, and letting go brings him down softly', () => {
  const light = createLightness()
  light.ring()
  const { high, fastest } = leap(light, { flaps: 0.45, roof: 5.2 })
  assert.equal(high, 5.2)
  assert.ok(fastest <= 1.6)
})

test('mashing the button is not faster than flapping in time', () => {
  const [calm, wild] = [0.4, 0.05].map((flaps) => {
    const light = createLightness()
    light.ring()
    let [y, vy, next] = [0, light.hop(0, true), flaps]
    for (let t = 0; t < 2; t += 0.01) {
      vy = light.fall(vy, 0.01)
      y += vy * 0.01
      if ((next -= 0.01) <= 0) [vy, next] = [light.hop(vy, false) ?? vy, flaps]
    }
    return y
  })
  assert.ok(wild < calm * 1.25, `${wild} against ${calm}`)
})

test('ringing it again gives him his weight back, and so does going home', () => {
  const light = createLightness()
  light.ring()
  assert.equal(light.ring(), false)
  assert.ok(leap(light).high < 0.7)
  light.ring()
  light.reset()
  assert.equal(light.on, false)
})

test('while something important is going on up there, he stays up there', () => {
  const light = createLightness()
  light.ring()
  light.hover = true
  let [y, vy] = [4, -1]
  for (let t = 0; t < 10; t += 0.01) y += (vy = light.fall(vy, 0.01)) * 0.01
  assert.ok(y > 3.7, `${y} meters`)
  light.hover = false
  for (let t = 0; t < 1; t += 0.01) vy = light.fall(vy, 0.01)
  assert.ok(vy < -0.5)
})

// --- The blessed feather duster ---

const webs = { id: 'webs', width: 4, height: 3, up: 4, mess: 'cobwebs', dirt: () => 0.6 }
const attic = (pockets = {}, more = {}) => createSession({ surfaces: [webs], things: [], tools: [], practice: 20, pockets, ...more })
const sweep = (game, y = 1.5) => game.stroke({ surface: 'webs', tool: 'duster', from: [0.4, y], to: [3.6, y], dt: 0.3 })

test('whoever finds the blessed duster has a duster, even if he never bought one', () => {
  const game = attic()
  assert.equal(sweep(game).problem, 'no tool')
  assert.equal(game.uncover('blessed duster'), true)
  assert.equal(game.uncover('blessed duster'), false, 'there is only one')
  assert.equal(game.uncover('blessed toothpick'), false)
  assert.ok(game.tools().includes('duster'))
  assert.equal(game.kind('duster'), 'blessed')
  assert.equal(sweep(game).problem, null)
})

test('it sweeps wider than a normal one, never fills up, and is no work at all', () => {
  const normal = attic({ bought: ['long duster'] })
  const blessed = attic()
  blessed.uncover('blessed duster')
  for (const game of [normal, blessed]) for (let i = 0; i < 3; i++) sweep(game, 0.5 + i)
  assert.ok(blessed.cleanliness('webs') > normal.cleanliness('webs') * 1.3)
  assert.ok(normal.fullness('duster') > 0)
  assert.equal(blessed.fullness('duster'), 0)
  assert.ok(normal.soap().left < 1)
  assert.equal(blessed.soap().left, 1)
})

test('with both, he can swap them, and the normal one still works the way it always did', () => {
  const only = attic()
  only.uncover('blessed duster')
  assert.equal(only.swap('duster'), null, 'nothing to swap it with')
  assert.equal(only.kind('duster'), 'blessed')
  const both = attic({ bought: ['long duster'] })
  assert.equal(both.kind('duster'), 'plain')
  both.uncover('blessed duster')
  assert.equal(both.kind('duster'), 'blessed', 'straight into his hand')
  assert.equal(both.swap('duster'), 'plain')
  sweep(both)
  assert.ok(both.fullness('duster') > 0)
  assert.equal(both.swap('duster'), 'blessed')
  assert.equal(both.swap('rag'), null)
})

test('it is his forever, and a damaged save does not hand out miracles', () => {
  const game = attic({ bought: ['long duster'] })
  game.uncover('blessed duster')
  game.swap('duster')
  const later = attic(JSON.parse(JSON.stringify(game.pockets())))
  assert.equal(later.kind('duster'), 'plain')
  assert.equal(later.swap('duster'), 'blessed')
  assert.deepEqual(later.specials(), ['blessed duster'])
  for (const specials of [7, 'blessed duster', ['golden spoon', null], { owned: 3 }]) assert.deepEqual(attic({ specials }).specials(), [])
})

test('Sir Plus stops saving up for a duster he does not need, but would still sell him one', () => {
  const shop = (pockets) => createSession({ surfaces: [], things: [], tools: [], pockets: { money: 25, bought: ['power washer'], ...pockets } })
  assert.equal(shop({}).needs(), 'long duster')
  assert.equal(shop({}).offer('magic plant').state, 'saving')
  const lucky = shop({})
  lucky.uncover('blessed duster')
  assert.equal(lucky.needs(), null)
  assert.equal(lucky.offer('magic plant').state, 'yours to buy')
  assert.equal(lucky.offer('long duster').state, 'yours to buy')
})

// --- The main hall ---

const hall = (pockets = {}, seed = 1) => {
  const { mess, grown, ...setup } = JOBS.septic.open(seed)
  return createSession({ ...setup, practice: 20, pockets: { jobs: { ...DRY, septic: 'accepted' }, kept: ['spray', 'vacuum'], ...pockets } })
}
const clean = (game, id, tool, { width, height }) => {
  if (tool === 'rag') for (let i = 0; i < 4; i++) for (let y = 0.05; y < height; y += 0.12) game.stroke({ surface: id, tool: 'spray', from: [0, y], to: [width, y], dt: 0.5 })
  for (let i = 0; i < 12 && game.cleanliness(id) < 1; i++) {
    if (game.fullness(tool) > 0.5) tool === 'rag' ? (game.washRag(), game.takeRag()) : game.empty(tool)
    for (let y = 0.05; y < height; y += 0.09) game.stroke({ surface: id, tool, from: [0, y], to: [width, y], dt: 0.5 })
    game.pass(0.1)
  }
}
const throwAll = (game) => {
  const { x, z } = TEMPLE.basket
  for (const { id } of game.things()) {
    game.grab(id)
    game.toss({ from: [x + 1, 1.2, z], to: [x, 0.7, z] })
    for (let i = 0; i < 200; i++) game.pass(1 / 60)
  }
}

test('the whole hall done pays $60, with a duster that was in there all along', () => {
  const game = hall()
  clean(game, 'tablet', 'rag', TABLET)
  clean(game, 'mat', 'vacuum', RUNNER)
  throwAll(game)
  assert.deepEqual(['tablet', 'mat', 'laundry', 'rafters'].map((id) => game.cleanliness(id)), [1, 1, 1, 0])
  assert.equal(game.stroke({ surface: 'rafters', tool: 'duster', from: [0, 1], to: [1, 1], dt: 0.1 }).problem, 'no tool')
  const before = game.money()
  game.uncover('blessed duster')
  clean(game, 'rafters', 'duster', WEBS)
  assert.equal(game.jobs().septic, 'done')
  assert.equal(game.money() - before, 60)
  assert.equal(game.doneForToday(), true)
})

test('every hall has the same chores but its own mess, and the same one twice for the same visit', () => {
  const [one, again, other] = [1, 1, 2].map((seed) => JOBS.septic.open(seed))
  assert.deepEqual(one.things, again.things)
  assert.notDeepEqual(one.things, other.things)
  assert.equal(one.mess.tablet.dirt(1, 0.7), again.mess.tablet.dirt(1, 0.7))
  assert.ok(one.surfaces.filter(({ problem }) => !problem).every(({ dirt, width, height }) => dirt(width / 2, height / 2) > 0.05))
})

// --- Holy hiccups ---

// Goes BOO until they're gone. from: which way he comes at her, 0 is right behind her back.
const scares = (from, size = 1) => {
  let count = 0
  for (; size > 0 && count < 50; count++) size -= boo(from)
  return count
}

test('a BOO from behind does the most, and from in front she can see him coming', () => {
  assert.ok(boo(0) > boo(1.6) && boo(1.6) > boo(3.1))
  assert.ok(boo(3.1) > 0, 'but it always helps a little, so nobody can get stuck')
  assert.equal(boo(0.6), boo(-0.6))
  assert.ok(sneaky(0.3) && !sneaky(2.8))
})

test('the worst hiccups there are take a few good frights, and hardly begun ones only one', () => {
  assert.ok(scares(0) >= 3 && scares(0) <= 4, `${scares(0)} times`)
  assert.equal(scares(0, 0.25), 1)
  assert.ok(scares(3.1) <= 14, `${scares(3.1)} times`)
})

test('she turns around to whoever she hears, and running is louder than sneaking', () => {
  assert.ok(ears(4) > ears(1.5) * 2)
  assert.ok(ears(0) < 0.5, 'nobody hears him stand still')
})

// --- A blessing ---

const friendly = (more = {}) => createSession({ surfaces: [], things: [], problems: PROBLEMS, houses: HOUSES, folks: FOLKS, room: { bounds: TEMPLE.bounds, solids: [], bed: { made: true } }, pockets: { jobs: { ...DRY, septic: 'done' }, friends: { septic: { points: 10 } }, ...more } })

test('her best friend can bless a finished job, one a day, and it stays blessed', () => {
  const game = friendly({ rival: { peace: 99 } }) // nobody comes by at night
  assert.equal(game.bless('germaphobe'), false, 'not before she has shown him how')
  assert.equal(game.befriend('septic').blesses, true)
  assert.equal(game.bless('slasher'), false, 'nobody blesses what is not done')
  assert.equal(game.mayBless('germaphobe'), true)
  assert.equal(game.bless('germaphobe'), true)
  assert.deepEqual(game.blessed(), ['germaphobe'])
  assert.equal(game.mayBless('floorunder'), false, 'that was the one for today')
  assert.equal(game.bless('floorunder'), false)
  assert.equal(game.sleep(), true)
  assert.equal(game.bless('germaphobe'), false, 'it already is')
  assert.equal(game.bless('floorunder'), true)
  assert.deepEqual(game.blessed().sort(), ['floorunder', 'germaphobe'])
})

test('a blessing goes along to the next place and survives a damaged save', () => {
  const game = friendly()
  game.befriend('septic')
  game.bless('septic')
  const later = createSession({ surfaces: [], things: [], problems: PROBLEMS, houses: HOUSES, folks: FOLKS, pockets: JSON.parse(JSON.stringify(game.pockets())) })
  assert.deepEqual(later.blessed(), ['septic'])
  assert.equal(later.bless('germaphobe'), false, 'still the same day')
  for (const blessings of [7, null, { on: 'septic' }, { on: [3, 'nobody'], day: 'x' }]) assert.deepEqual(friendly({ blessings }).blessed(), [])
})

// --- The spare halo ---

test('with the spare halo he jumps a good bit higher, heavy or light', () => {
  const [plain, holy] = [createLightness(), createLightness()]
  holy.halo = true
  const [low, high] = [leap(plain).high, leap(holy).high]
  assert.ok(high > low * 1.5 && high < 1.2, `${low} and then ${high}`)
  plain.ring()
  holy.ring()
  assert.ok(leap(holy).high > leap(plain).high)
})

// --- The place itself ---

const alone = { x: 99, y: 0, z: 99 }
function day(size, habits, seconds, seed = 3) {
  const life = createLife(TEMPLE, { habits, random: randomFrom(seed), paths: createPaths(TEMPLE, size) })
  const did = new Set()
  for (let t = 0; t < seconds; t += 1 / 30) for (const event of life.update(1 / 30, { visitor: alone })) if (event.type === 'starts') did.add(event.habit)
  return did
}

test('she gets to everything she likes to do, and so does whoever is visiting', () => {
  assert.deepEqual([...day(SEPTIC_SIZE, SEPTIC_HABITS, 900)].sort(), SEPTIC_HABITS.map(({ id }) => id).sort())
  assert.deepEqual([...day(DISH_SIZE, DISH_HABITS, 500)].sort(), DISH_HABITS.map(({ id }) => id).sort())
})

// --- The other four rooms ---

test('four more things are wrong, one in every other room, and each pays $40', () => {
  const { problems } = JOBS.septic
  assert.deepEqual(problems.map(({ room }) => room).sort(), ['bath', 'garden', 'kitchen', 'tower'])
  assert.deepEqual(problems.map(({ pays }) => pays), [40, 40, 40, 40])
  const all = problems.flatMap(({ patches }) => patches)
  assert.deepEqual([...new Set(all.map(({ mess }) => mess))].sort(), ['cobwebs', 'crumbs', 'dust', 'grime'], 'something for every tool he has')
  for (const { room, patches } of problems) for (const { id, at: [x, y, z], faces, size: { width, height } } of patches) {
    const { minX, maxX, minZ, maxZ, tall } = TEMPLE.rooms[room]
    const flat = faces === 'up' || faces === 'down'
    const [wide, deep] = flat ? [width / 2, height / 2] : Math.abs(Math.sin(faces)) > 0.5 ? [0, width / 2] : [width / 2, 0]
    assert.ok(x - wide >= minX && x + wide <= maxX && z - deep >= minZ && z + deep <= maxZ, `${id} sticks out of the ${room}`)
    assert.ok(flat ? y < tall : y - height / 2 > 0 && y + height / 2 < tall, `${id} is on the wall`)
  }
})

test('four doors lead out of the hall, and whoever walks through one ends up somewhere else', () => {
  assert.deepEqual(Object.keys(TEMPLE.rooms).sort(), ['bath', 'garden', 'hall', 'kitchen', 'tower'])
  const clean = createPaths(TEMPLE, { from: { x: 0, z: 4.6, y: 0 }, wide: 0.5, least: 0.28 })
  for (const [name, { minX, maxX, minZ, maxZ }] of Object.entries(TEMPLE.rooms)) {
    const goal = clean.near({ x: (minX + maxX) / 2, z: (minZ + maxZ) / 2, y: 0 })
    assert.equal(TEMPLE.roomAt(goal.x, goal.z, 0), name)
    let at = { x: 0, z: 4.6, y: 0 }
    let steps = 0
    for (; steps < 400 && Math.hypot(at.x - goal.x, at.z - goal.z) > 0.05; steps++) at = clean.ahead(at, goal)
    assert.ok(steps < 400, `no way into the ${name}`)
  }
  for (const { id, x, z, across, width } of TEMPLE.doors) for (const it of TEMPLE.furniture) {
    const [side, along] = across === 'z' ? [[it.minZ - z, z - it.maxZ], [it.minX - x, x - it.maxX]] : [[it.minX - x, x - it.maxX], [it.minZ - z, z - it.maxZ]]
    assert.ok((it.bottom ?? 0) > 2 || Math.max(...side) > width || Math.max(...along) >= width / 2, `the ${id} door would hit something`)
  }
})

test('the bell tower is higher than the hall, and there is a cloud for every hop', () => {
  assert.ok(TEMPLE.rooms.tower.tall > TEMPLE.rooms.hall.tall)
  const light = createLightness()
  light.ring()
  const { high } = leap(light)
  const steps = [0, ...TOWER_CLOUDS.map(({ y }) => y)]
  for (let i = 1; i < steps.length; i++) assert.ok(steps[i] - steps[i - 1] < high + 0.06, 'one light hop each')
  for (const { x, y, z } of TOWER_CLOUDS) {
    assert.equal(TEMPLE.roomAt(x, z, y), 'tower')
    assert.equal(TEMPLE.ground(x, z, y + 0.1), y)
    assert.equal(TEMPLE.ground(x, z, 0), 0)
  }
  assert.ok(TEMPLE.top(3, -8.2) > TOWER_CLOUDS.at(-1).y + 1.5, 'room for his head')
  assert.equal(TEMPLE.top(0, 0), 5.42)
})

test('from the floor nobody reaches the nest, and one cloud after the other brings him closer', () => {
  const steps = [0, ...CLOUDS.map(({ y }) => y), NEST.y]
  assert.ok(NEST.y > 4, 'far above his arms')
  const light = createLightness()
  light.ring()
  const { high } = leap(light)
  for (let i = 1; i < steps.length; i++) assert.ok(steps[i] - steps[i - 1] < high + 0.06, 'one light hop each')
  for (const { x, z, y } of CLOUDS) {
    assert.equal(TEMPLE.ground(x, z, y + 0.1), y, 'it holds him')
    assert.equal(TEMPLE.ground(x, z, 0), 0, 'and he can walk under it')
  }
})

test('every wish, every coin and the well are somewhere he can stand next to', () => {
  const free = (x, z) => !TEMPLE.blocks(0).some((b) => x > b.minX - 0.25 && x < b.maxX + 0.25 && z > b.minZ - 0.25 && z < b.maxZ + 0.25)
  const near = (x, z) => Array.from({ length: 24 }, (_, i) => (i / 24) * 6.283).some((a) => free(x + Math.cos(a) * 0.9, z + Math.sin(a) * 0.9))
  for (let seed = 0; seed < 30; seed++) for (const { at: [x, y, z] } of JOBS.septic.open(seed).things) assert.ok(y > 1 || (free(x, z) || near(x, z)), `${x} ${z}`)
  assert.ok(near(TEMPLE.basket.x, TEMPLE.basket.z))
})
