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

test('a nearly clean table finishes itself, so nobody hunts for the last speck', () => {
  const game = newGame()
  cleanUntil(game, 0.94)
  assert.ok(game.cleanliness('table') < 1)
  assert.deepEqual(game.takeEvents(), [])
  cleanUntil(game, 1)
  assert.equal(game.dirtAt('table', 1.99, 0.99), 0)
  assert.deepEqual(game.takeEvents(), [{ type: 'finished', surface: 'table' }])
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
  assert.equal(scrub(game, 0.4, 0.5, 0.01).stuck, false)
  assert.equal(scrub(game, 1.5, 0.5, 0.01).stuck, true)
  spray(game, 1.5, 0.5)
  assert.equal(scrub(game, 1.5, 0.5, 0.01).stuck, false)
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
