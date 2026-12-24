import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSession as openSession } from '../src/session.js'
import { freshen } from './hands.js'

// Most rules are about a Clean who knows what he's doing, so he starts these with plenty of practice.
const createSession = (options) => openSession({ practice: 99, ...options })

// A plain 2 m x 1 m table, evenly dusty, so expected results are easy to reason about.
const table = { id: 'table', width: 2, height: 1, dirt: () => 1 }
const newGame = (surface = table) => createSession({ surfaces: [surface] })

const scrub = (game, x, y, seconds = 2) =>
  game.stroke({ surface: 'table', tool: 'rag', from: [x, y], to: [x, y], dt: seconds })

test('scrubbing a spot cleans that spot and leaves the far end dirty', () => {
  const game = newGame()
  scrub(game, 0.5, 0.5)
  assert.equal(game.dirtAt('table', 0.5, 0.5), 0)
  assert.equal(game.dirtAt('table', 1.7, 0.5), 1)
})

test('one very fast swipe cleans the whole path without gaps', () => {
  const game = newGame()
  game.stroke({ surface: 'table', tool: 'rag', from: [0.2, 0.5], to: [1.8, 0.5], dt: 1 / 60 })
  for (let x = 0.2; x <= 1.8; x += 0.05) {
    assert.ok(game.dirtAt('table', x, 0.5) < 0.5, `still dirty at ${x.toFixed(2)} m`)
  }
})

// Wipes the table in rows, top to bottom, stopping once it is at least this clean.
function cleanUntil(game, target) {
  for (let pass = 0; pass < 6; pass++) {
    for (let y = 0.05; y < 1; y += 0.1) {
      for (let x = 0; x < 2; x += 0.1) {
        if (game.cleanliness('table') >= target) return
        game.stroke({ surface: 'table', tool: 'rag', from: [x, y], to: [x + 0.1, y], dt: 1 / 60 })
      }
    }
  }
}

test('an untouched table is 0% clean, and wiping half of it makes it about half clean', () => {
  const game = newGame()
  assert.equal(game.cleanliness('table'), 0)
  for (let pass = 0; pass < 6; pass++) {
    for (let y = 0.05; y < 1; y += 0.1) {
      game.stroke({ surface: 'table', tool: 'rag', from: [0, y], to: [0.93, y], dt: 0.2 })
    }
  }
  const clean = game.cleanliness('table')
  assert.ok(clean > 0.45 && clean < 0.55, `was ${clean}`)
})

const finishes = (game) => game.takeEvents().filter((event) => event.type === 'finished')

test('a nearly clean table finishes itself, so nobody hunts for the last speck', () => {
  const game = newGame()
  cleanUntil(game, 0.94)
  assert.ok(game.cleanliness('table') < 1)
  assert.deepEqual(finishes(game), [])
  cleanUntil(game, 1)
  assert.equal(game.dirtAt('table', 1.99, 0.99), 0)
  assert.deepEqual(finishes(game), [{ type: 'finished', surface: 'table' }])
})

test('the same swipe cleans the same amount on a slow computer and a fast one', () => {
  const swipe = (frames) => {
    const game = newGame()
    for (let f = 0; f < frames; f++) {
      const x = (i) => 0.3 + (1.4 * i) / frames
      game.stroke({ surface: 'table', tool: 'rag', from: [x(f), 0.5], to: [x(f + 1), 0.5], dt: 0.5 / frames })
    }
    return game.cleanliness('table')
  }
  assert.ok(Math.abs(swipe(5) - swipe(120)) < 0.02, `${swipe(5)} vs ${swipe(120)}`)
})

test('thick goo survives a quick swipe that removes plain dust', () => {
  const game = newGame({ ...table, dirt: (x) => (x < 1 ? 1 : 2.5) })
  game.stroke({ surface: 'table', tool: 'rag', from: [0, 0.5], to: [2, 0.5], dt: 1 / 60 })
  assert.equal(game.dirtAt('table', 0.5, 0.5), 0)
  assert.ok(game.dirtAt('table', 1.5, 0.5) > 1)
})

test('swiping past the edge of the table is harmless', () => {
  const game = newGame()
  game.stroke({ surface: 'table', tool: 'rag', from: [-1, -1], to: [3, 2], dt: 1 / 60 })
  const clean = game.cleanliness('table')
  assert.ok(clean > 0 && clean < 0.5, `was ${clean}`)
})

test('a living table says each of its lines once, in order, as it gets cleaner', () => {
  const game = newGame({
    ...table,
    lines: [
      { at: 0.01, text: 'Hee!' },
      { at: 0.5, text: 'Not the drawer!' },
      { at: 1, text: 'I feel naked.' },
    ],
  })
  cleanUntil(game, 1)
  const said = game.takeEvents().filter((event) => event.type === 'said')
  assert.deepEqual(said, [
    { type: 'said', surface: 'table', text: 'Hee!' },
    { type: 'said', surface: 'table', text: 'Not the drawer!' },
    { type: 'said', surface: 'table', text: 'I feel naked.' },
  ])
})

// The left half of this table is dusty, the right half is covered in sticky jam.
const jammy = { ...table, dirt: () => 1, sticky: (x) => x >= 1 }
const spray = (game, x, y, seconds = 1) =>
  game.stroke({ surface: 'table', tool: 'spray', from: [x, y], to: [x, y], dt: seconds })

test('a dry rag cannot shift sticky jam, but wipes it once it has been sprayed', () => {
  const game = newGame(jammy)
  scrub(game, 1.5, 0.5)
  assert.equal(game.dirtAt('table', 1.5, 0.5), 1)
  spray(game, 1.5, 0.5)
  scrub(game, 1.5, 0.5)
  assert.equal(game.dirtAt('table', 1.5, 0.5), 0)
})

test('the rag gets stuck on dry jam, but not on dust or on foamy jam', () => {
  const game = newGame(jammy)
  assert.equal(scrub(game, 0.4, 0.5, 0.01).problem, null)
  assert.equal(scrub(game, 1.5, 0.5, 0.01).problem, 'sticky')
  spray(game, 1.5, 0.5)
  assert.equal(scrub(game, 1.5, 0.5, 0.01).problem, null)
})

test('spraying leaves foam but cleans nothing by itself', () => {
  const game = newGame(jammy)
  spray(game, 1.5, 0.5)
  assert.equal(game.foamAt('table', 1.5, 0.5), 1)
  assert.equal(game.foamAt('table', 0.5, 0.5), 0)
  assert.equal(game.cleanliness('table'), 0)
})

test('wiping the dirt away mops up the foam too', () => {
  const game = newGame(jammy)
  spray(game, 1.5, 0.5)
  scrub(game, 1.5, 0.5)
  assert.equal(game.foamAt('table', 1.5, 0.5), 0)
})

test('a table never finishes itself while its sticky dirt has not been sprayed, even a small patch', () => {
  const spot = (x, y) => Math.hypot(x - 1.5, y - 0.5) < 0.06
  const game = newGame({ ...table, dirt: () => 1, sticky: spot })
  cleanUntil(game, 1)
  assert.ok(game.cleanliness('table') > 0.95 && game.cleanliness('table') < 1, `was ${game.cleanliness('table')}`)
  spray(game, 1.5, 0.5)
  cleanUntil(game, 1)
  assert.equal(game.cleanliness('table'), 1)
})

const rug = { id: 'rug', width: 2, height: 1, mess: 'crumbs', dirt: () => 1 }
const use = (game, tool, surface, from, to = from, dt = 1) => game.stroke({ surface, tool, from, to, dt })

test('each tool only removes the mess it suits, and says so otherwise', () => {
  const game = createSession({ surfaces: [table, rug] })
  const spot = [0.5, 0.5]
  assert.equal(use(game, 'rag', 'rug', spot).problem, 'wrong tool')
  assert.equal(use(game, 'spray', 'rug', spot).problem, 'wrong tool')
  assert.equal(use(game, 'duster', 'rug', spot).problem, 'wrong tool')
  assert.equal(game.dirtAt('rug', ...spot), 1)
  assert.equal(use(game, 'vacuum', 'table', spot).problem, 'wrong tool')
  assert.equal(game.dirtAt('table', ...spot), 1)

  assert.equal(use(game, 'vacuum', 'rug', spot).problem, null)
  assert.equal(game.dirtAt('rug', ...spot), 0)
})

test('the ceiling is too high for the rag, but the long duster reaches it', () => {
  const ceiling = { id: 'ceiling', width: 2, height: 1, mess: 'cobwebs', up: 2.75, dirt: () => 1 }
  const game = createSession({ surfaces: [ceiling] })
  assert.equal(use(game, 'rag', 'ceiling', [0.5, 0.5]).problem, 'too high')
  assert.equal(use(game, 'vacuum', 'ceiling', [0.5, 0.5]).problem, 'too high')
  assert.equal(game.dirtAt('ceiling', 0.5, 0.5), 1)
  assert.equal(use(game, 'duster', 'ceiling', [0.5, 0.5]).problem, null)
  assert.equal(game.dirtAt('ceiling', 0.5, 0.5), 0)
})

const push = (game, from, to) => use(game, 'vacuum', 'rug', from, to, 0.2)

test('vacuuming leaves a line that points the way you pushed, and pulling back flips it', () => {
  const game = createSession({ surfaces: [rug] })
  assert.equal(game.lineAt('rug', 1, 0.5), null)
  push(game, [0.5, 0.5], [1.5, 0.5])
  assert.deepEqual(game.lineAt('rug', 1, 0.5), [1, 0])
  assert.equal(game.lineAt('rug', 1, 0.9), null)
  push(game, [1.5, 0.5], [0.5, 0.5])
  assert.deepEqual(game.lineAt('rug', 1, 0.5), [-1, 0])
})

test('a clean rug still takes new lines, so you can show off', () => {
  const game = createSession({ surfaces: [rug] })
  for (let pass = 0; pass < 6; pass++) for (let y = 0.05; y < 1; y += 0.1) push(game, [0, y], [2, y])
  assert.equal(game.cleanliness('rug'), 1)
  push(game, [1, 0.1], [1, 0.9])
  assert.deepEqual(game.lineAt('rug', 1, 0.5), [0, 1])
})

// A long dusty bench: more dirt than any one rag can hold.
const bench = { id: 'table', width: 6, height: 1, dirt: () => 1 }
// Wipes fresh dirt until the rag is this dirty, and returns the first untouched x.
function dirtyTheRag(game, target) {
  let x = 0.1
  for (; x < 5 && game.fullness('rag') < target; x += 0.1) for (let y = 0.05; y < 1; y += 0.1) scrub(game, x, y, 0.5)
  return x + 0.2
}

test('the rag gets dirtier as it wipes, and washing it makes it fresh again', () => {
  const game = newGame(bench)
  assert.equal(game.fullness('rag'), 0)
  scrub(game, 0.5, 0.5)
  const little = game.fullness('rag')
  assert.ok(little > 0 && little < 0.2, `was ${little}`)
  scrub(game, 1.5, 0.5)
  assert.ok(game.fullness('rag') > little)
  freshen(game, 'rag')
  assert.equal(game.fullness('rag'), 0)
})

const oneSwipe = (game, x) => {
  const before = game.dirtAt('table', x, 0.5)
  game.stroke({ surface: 'table', tool: 'rag', from: [x, 0.4], to: [x, 0.5], dt: 0.05 })
  return before - game.dirtAt('table', x, 0.5)
}

test('a half-dirty rag wipes exactly as well as a fresh one', () => {
  const game = newGame(bench)
  const fresh = oneSwipe(game, 5.5)
  dirtyTheRag(game, 0.5)
  assert.ok(game.fullness('rag') < 1)
  assert.equal(oneSwipe(game, 5), fresh)
})

test('a full rag still cleans, just much more slowly, until it is washed', () => {
  const game = newGame(bench)
  const fresh = oneSwipe(game, 5.5)
  dirtyTheRag(game, 1)
  assert.equal(game.fullness('rag'), 1)
  const full = oneSwipe(game, 5)
  assert.ok(full > 0 && full < fresh / 3, `fresh ${fresh}, full ${full}`)
  freshen(game, 'rag')
  wait(game, 15) // all that scrubbing was tiring too
  assert.equal(oneSwipe(game, 4.5), fresh)
})

test('the game says so once when a tool fills up, and again only after it was cleaned', () => {
  const game = newGame(bench)
  const news = () => game.takeEvents().filter((event) => event.type === 'full')
  dirtyTheRag(game, 0.9)
  assert.deepEqual(news(), [])
  const x = dirtyTheRag(game, 1)
  scrub(game, x + 0.3, 0.5)
  assert.deepEqual(news(), [{ type: 'full', tool: 'rag' }])
  freshen(game, 'rag')
  dirtyTheRag(game, 1)
  assert.deepEqual(news(), [{ type: 'full', tool: 'rag' }])
})

test('every tool fills up by itself, and wiping something clean fills nothing', () => {
  const game = createSession({ surfaces: [table, rug] })
  use(game, 'vacuum', 'rug', [0.5, 0.5])
  const crumbs = game.fullness('vacuum')
  assert.ok(crumbs > 0)
  assert.equal(game.fullness('rag'), 0)
  use(game, 'vacuum', 'rug', [0.5, 0.5])
  assert.ok(game.fullness('vacuum') - crumbs < 0.005)
  spray(game, 0.5, 0.5)
  assert.equal(game.fullness('spray'), 0)
})

// A plain 6 m x 6 m room with a basket in one corner, a bed along one side and a box in the way.
const den = {
  bounds: { minX: -3, maxX: 3, minZ: -3, maxZ: 3, height: 3 },
  solids: [{ minX: 1, maxX: 2, minZ: -1, maxZ: 0, top: 0.8 }],
  basket: { x: -2, z: -2, radius: 0.35, rim: 0.5 },
  bed: { minX: -3, maxX: -2, minZ: 0, maxZ: 2, top: 0.5 },
}
const sock = { id: 'sock', goes: 'basket', at: [0, 0, 1] }
const pants = { id: 'pants', goes: 'basket', at: [0, 0, 2] }
const pillow = { id: 'pillow', goes: 'bed', at: [2, 0, 2] }
const denGame = (...things) => createSession({ surfaces: [], room: den, things })
const thing = (game, id) => game.things().find((each) => each.id === id)
const wait = (game, seconds, fps = 60) => { for (let i = 0; i < seconds * fps; i++) game.pass(1 / fps) }
const HAND = [0, 1.2, 0]
const toss = (game, id, to, from = HAND) => {
  assert.ok(game.grab(id), `could not grab the ${id}`)
  game.toss({ from, to })
  wait(game, 5)
}

test('you can pick one thing up at a time, and throwing it lands it where you aimed', () => {
  const game = denGame(sock, pants)
  assert.equal(game.held(), null)
  assert.ok(game.grab('sock'))
  assert.equal(game.held(), 'sock')
  assert.equal(game.grab('pants'), false)
  game.toss({ from: HAND, to: [0, 0, 2.5] })
  assert.equal(game.held(), null)
  wait(game, 5)
  const { x, y, z } = thing(game, 'sock')
  assert.ok(Math.abs(x) < 0.2 && y < 0.3 && z > 2, `landed at ${[x, y, z]}`)
  assert.ok(game.grab('pants'))
})

test('a thing thrown at a wall bounces back off it', () => {
  const game = denGame(sock)
  game.grab('sock')
  game.toss({ from: HAND, to: [6, 1.2, 0.8] })
  let furthest = 0
  for (let i = 0; i < 300; i++) {
    wait(game, 1 / 60)
    furthest = Math.max(furthest, thing(game, 'sock').x)
  }
  assert.ok(furthest > 2.7 && furthest <= 3, `reached ${furthest}`)
  assert.ok(thing(game, 'sock').x < furthest - 0.2, `ended at ${thing(game, 'sock').x}`)
})

test('however wildly you throw, things stay in the room, out of the furniture, and come to rest where you can grab them', () => {
  for (let i = 0; i < 400; i++) {
    const game = denGame(sock)
    const angle = i * 2.4
    game.grab('sock')
    game.toss({ from: [Math.sin(i) * 0.8, 0.4 + (i % 5) * 0.5, Math.cos(i * 1.7) * 0.8 + 1], to: [Math.cos(angle) * 14, (i % 9) - 3, Math.sin(angle) * 14] })
    for (let frame = 0; frame < 420; frame++) {
      game.pass([1 / 144, 1 / 60, 1 / 20][i % 3])
      const { x, y, z } = thing(game, 'sock')
      assert.ok(Math.abs(x) <= 3 && Math.abs(z) <= 3 && y >= 0 && y <= 3, `throw ${i} escaped to ${[x, y, z]}`)
      assert.ok(!(x > 1 && x < 2 && z > -1 && z < 0 && y < 0.8), `throw ${i} is inside the box at ${[x, y, z]}`)
    }
    assert.notEqual(thing(game, 'sock').state, 'flying', `throw ${i} never settled`)
  }
})

const around = (count, visit) => { for (let i = 0; i < count; i++) visit(Math.cos((i / count) * 6.283), Math.sin((i / count) * 6.283)) }

test('a throw at the basket lands in it, and so does a near miss from any side', () => {
  around(8, (cos, sin) => {
    for (const off of [0, 0.25, 0.5]) {
      const game = denGame(sock, pants)
      toss(game, 'sock', [-2 + cos * off, 0.5, -2 + sin * off])
      assert.equal(thing(game, 'sock').state, 'away', `missed by ${off} m toward ${cos.toFixed(1)}, ${sin.toFixed(1)}`)
      assert.deepEqual(game.takeEvents().filter((event) => event.type === 'landed'), [{ type: 'landed', thing: 'sock', in: 'basket' }])
      assert.equal(game.grab('sock'), false)
    }
  })
})

test('a wild miss stays out of the basket and can be picked up again', () => {
  const game = denGame(sock)
  toss(game, 'sock', [0.5, 0, -2])
  assert.equal(thing(game, 'sock').state, 'resting')
  assert.ok(game.grab('sock'))
})

// Two rooms with a doorway between them: walls on both sides of it, and one hanging above it.
const twoRooms = {
  ...den, basket: undefined, bed: undefined,
  solids: [
    { minX: -3, maxX: -0.5, minZ: -0.1, maxZ: 0.1, top: 9 },
    { minX: 0.5, maxX: 3, minZ: -0.1, maxZ: 0.1, top: 9 },
    { minX: -0.5, maxX: 0.5, minZ: -0.1, maxZ: 0.1, top: 9, bottom: 2.1 },
  ],
}
const thrownFrom = (from, to) => {
  const game = createSession({ surfaces: [], things: [{ id: 'sock', goes: 'basket', at: from }], room: twoRooms })
  game.grab('sock')
  game.toss({ from, to })
  wait(game, 4)
  return game.things()[0]
}

test('a thing thrown through a doorway lands in the next room', () => {
  assert.ok(thrownFrom([0, 1.3, 1.5], [0, 0, -1.5]).z < -0.5)
})

test('a thing thrown in the water makes one splash and floats where it came down', () => {
  const pond = { bounds: { minX: -5, maxX: 5, minZ: -5, maxZ: 5, height: 9 }, solids: [{ minX: -2, maxX: 2, minZ: -2, maxZ: 2, top: 0.4, water: true }] }
  const game = createSession({ surfaces: [], things: [{ id: 'sock', goes: 'basket', at: [0, 1, 4] }], room: pond })
  game.grab('sock')
  game.toss({ from: [0, 1.3, 4], to: [0.5, 0.4, 0.5] })
  const events = []
  for (let i = 0; i < 240; i++) {
    wait(game, 1 / 60)
    events.push(...game.takeEvents())
  }
  const [sock] = game.things()
  assert.equal(sock.state, 'resting')
  assert.ok(Math.hypot(sock.x - 0.5, sock.z - 0.5) < 0.35, `it slid to ${sock.x}, ${sock.z}`)
  assert.ok(Math.abs(sock.y - 0.46) < 0.02, `it floats at ${sock.y}`)
  assert.equal(events.filter(({ type }) => type === 'splash').length, 1)
})

test('a thing thrown at the wall next to a doorway stays in this room', () => {
  assert.ok(thrownFrom([1.5, 1.3, 1.5], [1.5, 1.2, -1.5]).z > 0)
})

test('a thing thrown at the wall above a doorway stays in this room', () => {
  const sock = thrownFrom([0, 1.3, 1], [0, 2.6, -0.4])
  assert.ok(sock.z > 0, `it went through the wall, to ${sock.z}`)
  assert.ok(sock.y < 0.5, `it is stuck up there, at ${sock.y}`)
})

test('a pillow is not laundry: it bounces out of the basket and lands on the bed', () => {
  const game = denGame(pillow, sock)
  toss(game, 'pillow', [-2, 0.5, -2])
  assert.equal(thing(game, 'pillow').state, 'resting')
  toss(game, 'pillow', [-1.8, 0.4, 1.8])
  assert.equal(thing(game, 'pillow').state, 'away')
  assert.deepEqual(game.takeEvents().filter((event) => event.type === 'landed'), [{ type: 'landed', thing: 'pillow', in: 'bed' }])
  toss(game, 'sock', [-2.5, 0.5, 1])
  assert.equal(thing(game, 'sock').state, 'resting')
})

test('the laundry is done once every piece is in the basket', () => {
  const game = denGame(sock, pants)
  assert.equal(game.cleanliness('laundry'), 0)
  toss(game, 'sock', [-2, 0.5, -2])
  assert.equal(game.cleanliness('laundry'), 0.5)
  assert.deepEqual(finishes(game), [])
  toss(game, 'pants', [-2, 0.5, -2])
  assert.equal(game.cleanliness('laundry'), 1)
  assert.deepEqual(finishes(game), [{ type: 'finished', surface: 'laundry' }])
})

test('a messy bed gets made in five moves: two tugs on the sheet, two on the blanket, and the pillow', () => {
  const game = denGame(pillow)
  assert.deepEqual(game.covers(), { sheet: 0, blanket: 0 })
  assert.equal(game.cleanliness('bed'), 0)
  assert.equal(game.tug(), 'sheet')
  assert.deepEqual(game.covers(), { sheet: 0.5, blanket: 0 })
  assert.equal(game.tug(), 'sheet')
  assert.equal(game.tug(), 'blanket')
  assert.equal(game.tug(), 'blanket')
  assert.deepEqual(game.covers(), { sheet: 1, blanket: 1 })
  assert.equal(game.cleanliness('bed'), 0.8)
  assert.deepEqual(finishes(game), [])
  toss(game, 'pillow', [-2.5, 0.5, 1])
  assert.equal(game.cleanliness('bed'), 1)
  assert.deepEqual(finishes(game), [{ type: 'finished', surface: 'bed' }])
})

test('the pillow can go first, and tugging a made bed does nothing', () => {
  const game = denGame(pillow)
  toss(game, 'pillow', [-2.5, 0.5, 1])
  for (let i = 0; i < 4; i++) game.tug()
  assert.equal(finishes(game).length, 1)
  assert.equal(game.tug(), null)
  assert.equal(game.cleanliness('bed'), 1)
  assert.deepEqual(finishes(game), [])
})

test('every mess scatters its laundry somewhere different, never inside furniture, and all of it can be tidied', async () => {
  const { PLAN, makeScatter } = await import('../src/content.js')
  const layouts = new Set()
  for (let seed = 0; seed < 40; seed++) {
    const things = makeScatter(seed)
    layouts.add(JSON.stringify(things))
    const game = createSession({ surfaces: [], room: PLAN, things })
    for (const { id, x, y, z } of game.things()) {
      const inside = [...PLAN.solids, PLAN.bed].some((s) => x > s.minX && x < s.maxX && z > s.minZ && z < s.maxZ && y < s.top)
      assert.ok(!inside, `mess ${seed}: the ${id} is stuck inside furniture`)
      assert.ok(x > PLAN.bounds.minX && x < PLAN.bounds.maxX && z > PLAN.bounds.minZ && z < PLAN.bounds.maxZ, `mess ${seed}: the ${id} is in a wall`)
    }
    const { basket, bed } = PLAN
    for (const { id, goes } of things) {
      toss(game, id, goes === 'bed' ? [(bed.minX + bed.maxX) / 2, bed.top, 0.4] : [basket.x, basket.rim, basket.z], [-0.8, 1.2, -0.3])
    }
    for (let i = 0; i < 4; i++) game.tug()
    assert.deepEqual([game.cleanliness('laundry'), game.cleanliness('bed')], [1, 1], `mess ${seed} can't be tidied`)
  }
  assert.ok(layouts.size > 30, `only ${layouts.size} different layouts`)
})

test('a throw at something in front of the basket goes where you aimed, not off toward the basket', () => {
  const screened = { ...den, solids: [{ minX: -3, maxX: -1.4, minZ: -1.3, maxZ: -1.2, top: 1.3 }] }
  const game = createSession({ surfaces: [], room: screened, things: [sock] })
  game.grab('sock')
  game.toss({ from: [-2.5, 1.2, 0.2], to: [-2.5, 1, -1.2] })
  let sideways = 0
  for (let i = 0; i < 30; i++) {
    wait(game, 1 / 60)
    sideways = Math.max(sideways, Math.abs(thing(game, 'sock').x + 2.5))
  }
  assert.ok(sideways < 0.02, `drifted ${sideways.toFixed(2)} m sideways`)
})

// A huge dusty floor, so there is always fresh dirt to scrub.
const hallGame = (snacks) => {
  const game = createSession({ surfaces: [{ id: 'hall', width: 12, height: 8, fine: 80, dirt: () => 1 }], snacks })
  let walked = 0
  return Object.assign(game, {
    // Scrubs along at a steady walk with a rag that never gets dirty. Returns square meters cleaned per second.
    scrubFor(seconds) {
      const before = game.cleanliness('hall')
      for (let i = 0; i < seconds * 60; i++, walked += 0.02) {
        const spot = [0.2 + (walked % 11.6), 0.15 + Math.floor(walked / 11.6) * 0.21]
        freshen(game, 'rag')
        game.stroke({ surface: 'hall', tool: 'rag', from: spot, to: spot, dt: 1 / 60 })
        game.pass(1 / 60)
      }
      return ((game.cleanliness('hall') - before) * 96) / seconds
    },
    tireOut() {
      while (game.weariness() < 1) game.scrubFor(1)
      return game
    },
  })
}

test('Clean works at full pace until his soap is nearly gone, then slows down but never stops', () => {
  const game = hallGame()
  const fresh = game.scrubFor(3)
  while (game.soap().left > 0.42) game.scrubFor(1)
  const later = game.scrubFor(3)
  assert.ok(Math.abs(later / fresh - 1) < 0.02, `${later} instead of ${fresh}`)
  game.tireOut()
  const tired = game.scrubFor(3)
  assert.ok(tired < fresh * 0.75 && tired > fresh * 0.4, `${tired} instead of ${fresh}`)
})

test('a rest brings the soap back, but a pause between two strokes does not', () => {
  const game = hallGame().tireOut()
  const { left } = game.soap()
  wait(game, 0.5)
  assert.equal(game.soap().left, left)
  wait(game, 14)
  assert.ok(game.soap().left > left + 0.25 && game.soap().left < 0.6, `${game.soap().left} after a short one`)
  wait(game, 30)
  assert.equal(game.soap().left, game.soap().most)
})

test('only cleaning is tiring: rubbing a clean spot or dry slime costs nothing', () => {
  const game = newGame({ ...table, sticky: (x) => x > 1 })
  scrub(game, 0.5, 0.5, 1)
  const before = game.soap()
  scrub(game, 0.5, 0.5, 20)
  scrub(game, 1.6, 0.5, 20)
  assert.deepEqual(game.soap(), before)
})

const banano = { id: 'banano 1', food: 0.6, pep: 0.3 }
const can = { id: 'can', food: 0, pep: 1 }

test('a snack brings soap back at once, and each one can only be eaten once', () => {
  const game = hallGame([banano, can]).tireOut()
  const { left } = game.soap()
  assert.ok(game.eat('banano 1'))
  assert.ok(Math.abs(game.soap().left - left - 0.3) < 0.001)
  assert.equal(game.eat('banano 1'), false)
  assert.deepEqual(game.snacks(), ['can'])
  assert.ok(game.eat('can'))
  assert.equal(game.soap().left, game.soap().most)
  assert.deepEqual(game.snacks(), [])
})

test('Clean will not waste a snack when nothing is wrong with him, or next to nothing', () => {
  const game = hallGame([banano])
  assert.equal(game.eat('banano 1'), false)
  game.scrubFor(3)
  assert.equal(game.eat('banano 1'), false)
  assert.deepEqual(game.snacks(), ['banano 1'])
})

test('the game says so once when Clean gets tired, and again only after he has recovered', () => {
  const game = hallGame([banano, can])
  const news = () => game.takeEvents().filter((event) => event.type === 'tired').length
  while (game.soap().left > 0.4) game.scrubFor(1)
  assert.equal(news(), 0)
  game.tireOut()
  assert.equal(news(), 1)
  wait(game, 2.5) // catches his breath a little, then carries on
  game.tireOut()
  assert.equal(news(), 0)
  game.eat('can')
  game.tireOut()
  assert.equal(news(), 1)
})

test('polishing a clean spot is no rest either: Clean has to stop rubbing to recover', () => {
  const game = newGame()
  const rub = (seconds) => {
    for (let i = 0; i < seconds * 60; i++) {
      scrub(game, 0.5, 0.5, 1 / 60)
      game.pass(1 / 60)
    }
  }
  rub(6) // down to the last speck
  const before = game.soap().left
  assert.ok(before < 1)
  rub(5)
  assert.equal(game.soap().left, before)
  wait(game, 3)
  assert.ok(game.soap().left > before)
})

test('tired and with a full rag is no slower than just the full rag, so it never turns into a crawl', () => {
  const rested = newGame(bench)
  dirtyTheRag(rested, 1)
  wait(rested, 15)
  const tired = createSession({ surfaces: [bench], pockets: { bar: { left: 0 } } })
  dirtyTheRag(tired, 1)
  assert.equal(tired.weariness(), 1)
  assert.equal(oneSwipe(tired, 5.5), oneSwipe(rested, 5.5))
})

const newcomer = (surface = table) => openSession({ surfaces: [surface] })
const MESSES = [['rag', 'dust'], ['vacuum', 'crumbs'], ['duster', 'cobwebs']]
const swipe = (game, tool) => game.stroke({ surface: 'table', tool, from: [0.3, 0.5], to: [1.7, 0.5], dt: 1.5 })

test('on his first day Clean needs a few goes at what an old hand gets in one', () => {
  for (const [tool, mess] of MESSES) {
    const oldHand = newGame({ ...table, mess })
    swipe(oldHand, tool)
    assert.equal(oldHand.dirtAt('table', 1, 0.5), 0, tool)
    const game = newcomer({ ...table, mess })
    swipe(game, tool)
    const left = game.dirtAt('table', 1, 0.5)
    assert.ok(left > 0.25 && left < 0.75, `the ${tool} left ${left}`)
    for (let i = 0; i < 4; i++) swipe(game, tool)
    assert.equal(game.dirtAt('table', 1, 0.5), 0, tool)
  }
})

// A row of little tables, each one a chore.
const shift = (count, practice = 0) => openSession({ practice, surfaces: Array.from({ length: count }, (_, i) => ({ id: `table ${i}`, width: 0.1, height: 0.1, dirt: () => 1 })) })
const doChore = (game, i) => { for (let rubs = 0; rubs < 200 && game.cleanliness(`table ${i}`) < 1; rubs++) game.stroke({ surface: `table ${i}`, tool: 'rag', from: [0.05, 0.05], to: [0.05, 0.05], dt: 0.1 }) }

test('finishing chores gets Clean promoted, and the game says so', () => {
  const game = shift(7)
  const ranks = []
  for (let i = 0; i < 7; i++) {
    doChore(game, i)
    ranks.push(...game.takeEvents().filter((event) => event.type === 'promoted').map((event) => [i + 1, event.rank]))
  }
  assert.deepEqual(ranks, [[3, 1], [7, 2]])
  assert.equal(game.rank(), 2)
  assert.equal(game.practice(), 7)
})

test('tidying the laundry and making the bed count as chores too', () => {
  const game = openSession({ surfaces: [], room: den, things: [sock, pillow] })
  toss(game, 'sock', [-2, 0.5, -2])
  assert.equal(game.practice(), 1)
  for (let i = 0; i < 4; i++) game.tug()
  toss(game, 'pillow', [-2.5, 0.5, 1])
  assert.equal(game.practice(), 2)
})

test('every promotion makes him stronger, and after four rooms he cleans like an old hand', () => {
  const oneRub = (practice) => {
    const game = shift(1, practice)
    game.stroke({ surface: 'table 0', tool: 'rag', from: [0.05, 0.05], to: [0.05, 0.05], dt: 0.1 })
    return 1 - game.dirtAt('table 0', 0.05, 0.05)
  }
  const power = [0, 3, 7, 12, 20].map(oneRub)
  for (let i = 1; i < 5; i++) assert.ok(power[i] > power[i - 1] * 1.2, `${power}`)
  assert.equal(oneRub(20), oneRub(500))
})

test('a dirty rag slows a beginner down too, but it never turns into a crawl', () => {
  const pace = (practice, tool, mess) => {
    const game = openSession({ practice, surfaces: [{ ...bench, height: 3, mess }] })
    const rub = (x) => {
      const before = game.dirtAt('table', x, 2.5)
      game.stroke({ surface: 'table', tool, from: [x, 2.5], to: [x, 2.5], dt: 0.02 })
      return before - game.dirtAt('table', x, 2.5)
    }
    const fresh = rub(0.5)
    for (let i = 0; i < 4000 && game.fullness(tool) < 1; i++) game.stroke({ surface: 'table', tool, from: [0.1 + (i % 58) * 0.1, 0.1 + (Math.floor(i / 58) % 11) * 0.2], to: [0.1 + (i % 58) * 0.1, 0.1 + (Math.floor(i / 58) % 11) * 0.2], dt: 2 })
    assert.equal(game.fullness(tool), 1)
    wait(game, 15)
    return rub(5.5) / fresh
  }
  for (const [tool, mess] of MESSES) {
    const beginner = pace(0, tool, mess)
    assert.ok(beginner > 0.4 && beginner < 0.6, `${tool}: ${beginner}`)
    assert.ok(pace(99, tool, mess) < 0.25)
  }
})

test('the spray bottle works just as well on the first day', () => {
  const foam = (practice) => {
    const game = openSession({ practice, surfaces: [table] })
    game.stroke({ surface: 'table', tool: 'spray', from: [0.5, 0.5], to: [0.5, 0.5], dt: 0.1 })
    return game.foamAt('table', 0.5, 0.5)
  }
  assert.equal(foam(0), foam(99))
})

// Closes the game and opens it again. A save has to survive being written down as text.
const reopen = (game, setup) => openSession({ ...setup, saved: JSON.parse(JSON.stringify(game.save())) })

test('finished surfaces stay finished after closing the game, without a second party', () => {
  const setup = { surfaces: [{ ...table, lines: [{ at: 0.1, text: 'hee' }, { at: 1, text: 'done' }] }, { ...rug, id: 'other', mess: 'dust' }] }
  const game = openSession({ ...setup, practice: 99 })
  cleanUntil(game, 1)
  const again = reopen(game, setup)
  assert.equal(again.cleanliness('table'), 1)
  assert.equal(again.dirtAt('table', 1, 0.5), 0)
  assert.equal(again.cleanliness('other'), 0)
  scrub(again, 1, 0.5)
  assert.deepEqual(again.takeEvents(), [])
})

test('a half-cleaned surface comes back the way it was left', () => {
  const setup = { surfaces: [{ ...table, sticky: (x) => x > 1.8 }] }
  const game = openSession({ ...setup, practice: 99 })
  for (let pass = 0; pass < 6; pass++) for (let y = 0.05; y < 1; y += 0.1) game.stroke({ surface: 'table', tool: 'rag', from: [0, y], to: [0.93, y], dt: 0.2 })
  const beginner = openSession(setup)
  scrub(beginner, 1.4, 0.5, 0.8)
  for (const played of [game, beginner]) {
    const again = reopen(played, setup)
    assert.ok(Math.abs(again.cleanliness('table') - played.cleanliness('table')) < 0.01)
    for (const x of [0.3, 0.6, 1.4, 1.7]) assert.ok(Math.abs(again.dirtAt('table', x, 0.5) - played.dirtAt('table', x, 0.5)) < 0.06, `at ${x} m`)
  }
  const again = reopen(game, setup)
  again.stroke({ surface: 'table', tool: 'rag', from: [1.9, 0.5], to: [1.9, 0.5], dt: 1 })
  assert.equal(again.dirtAt('table', 1.9, 0.5), 1) // still sticky
})

test('closing and opening the game over and over never brings dirt back', () => {
  const setup = { surfaces: [table] }
  let game = openSession({ ...setup, practice: 99 })
  scrub(game, 0.5, 0.5)
  const before = game.cleanliness('table')
  for (let i = 0; i < 30; i++) game = reopen(game, setup)
  assert.equal(game.dirtAt('table', 0.5, 0.5), 0)
  assert.ok(Math.abs(game.cleanliness('table') - before) < 0.01, `${before} became ${game.cleanliness('table')}`)
})

test('the lines in the carpet are still there next time', () => {
  const setup = { surfaces: [rug] }
  const game = openSession(setup)
  game.stroke({ surface: 'rug', tool: 'vacuum', from: [0.5, 0.8], to: [0.5, 0.2], dt: 0.5 })
  const again = reopen(game, setup)
  const [dx, dy] = again.lineAt('rug', 0.5, 0.5)
  assert.ok(Math.abs(dx) < 0.1 && dy < -0.99, `${dx}, ${dy}`)
  assert.equal(again.lineAt('rug', 1.5, 0.5), null)
})

test('laundry, bed, snacks, soap, dirty tools and practice are all remembered', () => {
  const setup = { surfaces: [bench], room: den, things: [sock, pants, pillow], snacks: [{ id: 'one', food: 0.5, pep: 0.5 }, { id: 'two', food: 0.5, pep: 0.5 }] }
  const game = openSession({ ...setup, practice: 8 })
  toss(game, 'sock', [-2, 0.5, -2])
  toss(game, 'pants', [0.4, 0, -1])
  game.tug()
  dirtyTheRag(game, 0.6)
  game.eat('one')
  const again = reopen(game, setup)
  wait(again, 0.2)
  assert.equal(thing(again, 'sock').state, 'away')
  for (const axis of ['x', 'y', 'z']) assert.ok(Math.abs(thing(again, 'pants')[axis] - thing(game, 'pants')[axis]) < 0.03, axis)
  assert.deepEqual(again.covers(), game.covers())
  assert.deepEqual(again.snacks(), ['two'])
  assert.ok(Math.abs(again.soap().left - game.soap().left) < 0.01)
  assert.ok(Math.abs(again.fullness('rag') - game.fullness('rag')) < 0.01)
  assert.equal(again.practice(), game.practice())
  assert.ok(game.practice() >= 8)
  assert.deepEqual(again.takeEvents(), [])
})

test('something held or in mid-air when the game closes is lying around next time, not lost', () => {
  const setup = { surfaces: [], room: den, things: [sock, pants] }
  const game = openSession(setup)
  game.grab('sock')
  game.toss({ from: HAND, to: [0, 2, 0] })
  wait(game, 0.1)
  game.grab('pants')
  const again = reopen(game, setup)
  assert.equal(again.held(), null)
  wait(again, 5)
  for (const id of ['sock', 'pants']) {
    assert.equal(thing(again, id).state, 'resting')
    assert.ok(again.grab(id))
    again.toss({ from: HAND, to: [0, 0, 1] })
  }
})

test('a damaged save never stops the game: whatever makes no sense is simply forgotten', () => {
  const setup = { surfaces: [table, { ...rug, id: 'rug' }], room: den, things: [sock, pillow], snacks: [banano, can] }
  const played = openSession(setup)
  scrub(played, 0.5, 0.5)
  const good = JSON.parse(JSON.stringify(played.save()))
  const junk = [null, undefined, true, 0, -5, 1e99, NaN, '', 'soup', [], {}, [null], [1, 2], ['x', 'y', 'z'], [NaN, 1, 1], [1e9, -1e9, 1e9], { a: 1 }]
  const spoiled = [...junk]
  // Swaps every single part of a good save for every kind of junk.
  const spoil = (part, path) => {
    for (const bad of junk) {
      const copy = structuredClone(good)
      path.slice(0, -1).reduce((at, key) => at[key], copy)[path.at(-1)] = bad
      spoiled.push(copy)
    }
    if (part && typeof part === 'object') for (const key of Object.keys(part)) spoil(part[key], [...path, key])
  }
  for (const key of Object.keys(good)) spoil(good[key], [key])
  const cut = structuredClone(good)
  cut.surfaces.table.dirt = cut.surfaces.table.dirt.slice(0, 100)
  const scribbled = structuredClone(good)
  scribbled.surfaces.table.dirt = scribbled.surfaces.table.dirt.replace(/^.{40}/, '?'.repeat(40))
  for (const saved of [...spoiled, cut, scribbled]) {
    const what = JSON.stringify(saved)?.slice(0, 160)
    const game = openSession({ ...setup, saved })
    wait(game, 0.5, 30)
    for (const share of [...Object.values(game.soap()), game.fullness('rag'), game.cleanliness('table'), game.cleanliness('rug'), game.cleanliness('bed'), game.cleanliness('laundry')]) assert.ok(share >= 0 && share <= 1, what)
    assert.ok(game.rank() >= 0 && game.rank() <= 4, what)
    for (const { x, y, z } of game.things()) assert.ok(Math.abs(x) <= 3 && Math.abs(z) <= 3 && y >= 0 && y <= 3, `${x} ${y} ${z} from ${what}`)
    if (game.cleanliness('table') < 1) {
      scrub(game, 1.2, 0.5, 9)
      assert.equal(game.dirtAt('table', 1.2, 0.5), 0, what)
    }
  }
  assert.ok(spoiled.length > 200)
})

test('a damaged part does not take the rest of the save with it', () => {
  const setup = { surfaces: [table, rug] }
  const game = openSession({ ...setup, practice: 9 })
  cleanUntil(game, 1)
  const saved = game.save()
  saved.surfaces.rug = 'jam'
  saved.bar = 'jam'
  const again = openSession({ ...setup, saved })
  assert.equal(again.cleanliness('table'), 1)
  assert.equal(again.cleanliness('rug'), 0)
  assert.equal(again.practice(), 10)
})

// --- Jobs: the phone, the pay, the lent tools and the hidden cash ---

const calls = [{ id: 'aunt', after: 3 }]
const kinds = (game) => game.takeEvents().map(({ type }) => type)
const calling = (game) => kinds(game).filter((type) => type !== 'trouble') // waiting makes him hungry

test('the phone rings once Clean has finished three chores, and not before', () => {
  const beginner = openSession({ surfaces: [table], calls, practice: 2 })
  wait(beginner, 60)
  assert.equal(beginner.phone(), null)
  cleanUntil(beginner, 1)
  for (let i = 0; i < 40 && beginner.cleanliness('table') < 1; i++) cleanUntil(beginner, 1)
  assert.equal(beginner.practice(), 3)
  wait(beginner, 10)
  assert.equal(beginner.phone(), 'aunt')
  assert.ok(kinds(beginner).includes('ringing'))
})

test('nobody calls or hangs up while the game is paused', () => {
  const session = visit({ calls: [{ id: 'aunt', after: 0 }] })
  for (let i = 0; i < 60 * 30; i++) session.pass(1 / 60, { paused: true })
  assert.equal(session.phone(), null)
  for (let i = 0; i < 60 * 5; i++) session.pass(1 / 60)
  assert.equal(session.phone(), 'aunt')
  for (let i = 0; i < 60 * 60; i++) session.pass(1 / 60, { paused: true })
  assert.equal(session.phone(), 'aunt', 'she is still on the line')
})

test('an ignored call rings once, and he can call back whenever he likes, also after closing the game', () => {
  let game = openSession({ surfaces: [table], calls, practice: 3 })
  assert.equal(game.missed(), null)
  wait(game, 6)
  assert.equal(game.missed(), null, 'she is still on the line')
  wait(game, 600, 5)
  assert.deepEqual(calling(game), ['ringing', 'missed'])
  assert.equal(game.missed(), 'aunt')
  game = openSession({ surfaces: [table], calls, saved: game.save() })
  wait(game, 600, 5)
  assert.deepEqual(calling(game), [])
  assert.equal(game.missed(), 'aunt')
  assert.equal(game.answer(), 'aunt')
  assert.equal(game.jobs().aunt, 'accepted')
  assert.equal(game.missed(), null)
  assert.equal(game.answer(), null)
})

test('who gets no answer tries again after two weeks, and not a day earlier', () => {
  const rings = (day) => {
    const game = openSession({ surfaces: [table], calls, practice: 3, pockets: { practice: 3, day, called: { aunt: 1 } } })
    wait(game, 60)
    return kinds(game).includes('ringing')
  }
  assert.deepEqual([1, 2, 14, 15, 40].map(rings), [false, false, false, true, true])
  for (const called of [null, 7, 'soup', [], { aunt: 'soup' }, { aunt: 99 }, { nobody: 3 }]) {
    const game = openSession({ surfaces: [table], calls, pockets: { practice: 3, day: 2, called } })
    wait(game, 60)
    assert.ok(game.missed() === 'aunt', JSON.stringify(called))
  }
})

test('answering the phone takes the job, and then it stops ringing', () => {
  const game = openSession({ surfaces: [table], calls, practice: 3 })
  assert.equal(game.answer(), null)
  wait(game, 6)
  assert.equal(game.answer(), 'aunt')
  assert.equal(game.jobs().aunt, 'accepted')
  game.takeEvents()
  wait(game, 200, 5)
  assert.equal(game.phone(), null)
  assert.deepEqual(game.takeEvents(), [])
})

// A customer with a dusty table, a crumby rug and some laundry. Clean brings only his rag.
const visit = (extra) => openSession({
  surfaces: [table, rug], room: den, things: [sock], tools: [], practice: 99, cash: [{ id: 'vase', amount: 5 }],
  job: { id: 'aunt', pays: 45, lends: ['spray', 'vacuum'], tasks: ['table', 'rug', 'laundry'] }, ...extra,
})
const vacuumAll = (game) => {
  for (let y = 0.05; y < 1; y += 0.1) game.stroke({ surface: 'rug', tool: 'vacuum', from: [0, y], to: [2, y], dt: 1 })
  freshen(game, 'vacuum')
}

test('Clean brings only his rag to a customer, until she lends him her tools', () => {
  const game = visit()
  assert.deepEqual(game.tools(), ['rag'])
  const poke = { surface: 'rug', tool: 'vacuum', from: [0.5, 0.5], to: [0.8, 0.5], dt: 1 }
  assert.equal(game.stroke(poke).problem, 'no tool')
  assert.equal(game.dirtAt('rug', 0.6, 0.5), 1)
  assert.deepEqual(game.borrow(), ['spray', 'vacuum'])
  assert.deepEqual(game.tools(), ['rag', 'spray', 'vacuum'])
  assert.equal(game.stroke(poke).problem, null)
  assert.ok(game.dirtAt('rug', 0.6, 0.5) < 1)
  assert.deepEqual(game.borrow(), []) // only once
})

test('every task on the list has to be finished before she pays, and she pays exactly once', () => {
  const game = visit()
  game.borrow()
  cleanUntil(game, 1)
  vacuumAll(game)
  assert.equal(game.cleanliness('rug'), 1)
  assert.equal(game.money(), 0)
  assert.ok(!kinds(game).includes('paid'))
  toss(game, 'sock', [-2, 0.5, -2])
  assert.equal(game.money(), 45)
  assert.equal(game.jobs().aunt, 'done')
  const events = game.takeEvents()
  assert.deepEqual(events.filter(({ type }) => type === 'paid'), [{ type: 'paid', job: 'aunt', amount: 45 }])
  cleanUntil(game, 1)
  vacuumAll(game)
  assert.equal(game.money(), 45)
})

test('hidden cash can be found once, whether or not the job is done', () => {
  const game = visit()
  assert.deepEqual(game.hidden(), ['vase'])
  assert.equal(game.find('vase'), 5)
  assert.equal(game.money(), 5)
  assert.equal(game.find('vase'), 0)
  assert.equal(game.find('a sandwich'), 0)
  assert.equal(game.money(), 5)
  assert.deepEqual(game.hidden(), [])
})

test('what Clean carries comes along to the next place: money, lent tools, jobs, tired arms, dirty tools and practice', () => {
  const game = visit({ practice: 8 })
  game.borrow()
  dirtyTheRag(game, 0.3)
  game.find('vase')
  toss(game, 'sock', [-2, 0.5, -2])
  const next = openSession({ surfaces: [table, rug], tools: [], pockets: game.pockets() })
  assert.equal(next.money(), 5)
  assert.deepEqual(next.tools(), ['rag', 'spray', 'vacuum'])
  assert.equal(next.practice(), 9)
  assert.deepEqual(next.soap(), game.soap())
  assert.equal(next.fullness('rag'), game.fullness('rag'))
  assert.equal(next.cleanliness('table'), 0)
  assert.deepEqual(next.jobs(), game.jobs())
})

test('a job survives closing the game half way, and never pays or hides cash twice', () => {
  const setup = { surfaces: [table, rug], room: den, things: [sock], tools: [], cash: [{ id: 'vase', amount: 5 }, { id: 'shoe', amount: 2 }], job: { id: 'aunt', pays: 45, lends: ['spray', 'vacuum'], tasks: ['table', 'rug', 'laundry'] } }
  let game = openSession({ ...setup, practice: 99 })
  game.borrow()
  cleanUntil(game, 1)
  game.find('vase')
  game = reopen(game, setup)
  assert.equal(game.money(), 5)
  assert.deepEqual(game.tools(), ['rag', 'spray', 'vacuum'])
  assert.deepEqual(game.hidden(), ['shoe'])
  vacuumAll(game)
  toss(game, 'sock', [-2, 0.5, -2])
  assert.equal(game.money(), 50)
  game = reopen(game, setup)
  assert.equal(game.money(), 50)
  assert.equal(game.find('vase'), 0)
  cleanUntil(game, 1)
  assert.equal(game.money(), 50)
  assert.equal(game.jobs().aunt, 'done')
})

test('a save from before there were jobs still opens, with empty pockets and the same progress', () => {
  const setup = { surfaces: [table], calls }
  const old = { practice: 5, energy: 0.6, carried: { rag: 0.4 }, snacks: [], loose: {}, surfaces: {} }
  const game = openSession({ ...setup, saved: old })
  assert.equal(game.money(), 0)
  assert.deepEqual(game.jobs(), {})
  assert.deepEqual(game.tools(), ['rag', 'spray', 'vacuum', 'duster'])
  assert.equal(game.practice(), 5)
  wait(game, 6)
  assert.equal(game.phone(), 'aunt')
})

test('damaged pockets or a damaged job never stop the game, and the job can still be finished', () => {
  const setup = {
    surfaces: [], room: den, things: [sock], tools: [], calls, cash: [{ id: 'vase', amount: 5 }],
    job: { id: 'aunt', pays: 45, lends: ['spray', 'vacuum'], tasks: ['laundry'] },
  }
  const junk = [null, undefined, true, -5, 1e99, NaN, '', 'soup', [], {}, [null], ['x'], { aunt: 'soup' }, { a: 1 }]
  const parts = ['practice', 'bar', 'energy', 'carried', 'money', 'kept', 'jobs', 'found']
  const spoiled = [...junk, ...parts.flatMap((part) => junk.map((bad) => ({ ...openSession(setup).save(), [part]: bad })))]
  for (const bad of spoiled) {
    for (const from of [{ saved: bad }, { pockets: bad }]) {
      const what = JSON.stringify(from)?.slice(0, 160)
      const game = openSession({ ...setup, ...from })
      const before = game.money()
      assert.ok(Number.isInteger(before) && before >= 0, what)
      const found = game.find('vase')
      game.borrow()
      assert.deepEqual(game.tools(), ['rag', 'spray', 'vacuum'], what)
      if (thing(game, 'sock').state !== 'away') toss(game, 'sock', [-2, 0.5, -2])
      assert.equal(game.jobs().aunt, 'done', what)
      assert.equal(game.money(), before + found + 45, what)
    }
  }
})

test('cash that was found stays found after a fresh mess, so nobody can farm it', () => {
  const game = visit()
  game.find('vase')
  const again = visit({ pockets: game.pockets() })
  assert.deepEqual(again.hidden(), [])
  assert.equal(again.find('vase'), 0)
  assert.equal(again.money(), 5)
})

test('a line can belong to somebody else in the room', () => {
  const game = newGame({ ...table, lines: [{ at: 0.01, text: 'Careful!', who: 'aunt' }] })
  scrub(game, 0.5, 0.5)
  assert.deepEqual(game.takeEvents(), [{ type: 'said', surface: 'table', text: 'Careful!', who: 'aunt' }])
})

// --- The opening story -------------------------------------------------------

test('a new game starts with the story, once', () => {
  const setup = { surfaces: [table] }
  const game = openSession(setup)
  assert.equal(game.knowsStory(), false)
  game.hearStory()
  assert.equal(game.knowsStory(), true)
  assert.equal(openSession({ ...setup, pockets: JSON.parse(JSON.stringify(game.pockets())) }).knowsStory(), true, 'it was forgotten after closing the game')
})

test('a save from before there was a story counts as knowing it, so nobody is sent back to the start', () => {
  const setup = { surfaces: [table] }
  const { story, ...older } = openSession(setup).pockets()
  assert.equal(openSession({ ...setup, pockets: { ...older, money: 45 } }).knowsStory(), true)
  assert.equal(openSession({ ...setup, saved: { practice: 2, surfaces: {} } }).knowsStory(), true)
  for (const nothing of [undefined, null, {}, []]) assert.equal(openSession({ ...setup, pockets: nothing }).knowsStory(), false)
})
