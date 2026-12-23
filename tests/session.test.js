import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'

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
  game.freshen('rag')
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
  game.freshen('rag')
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
  game.freshen('rag')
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
