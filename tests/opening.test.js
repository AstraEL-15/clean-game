// The first minutes: when the film starts, and what somebody new gets told. What it looks like is in main.js.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createLessons, createOpening, tooSoon } from '../src/opening.js'

const STEP = 0.1
// Plays for a while. Says after how many seconds the film started, or null.
const plays = (it, seconds, about = {}) => {
  for (let t = STEP; t < seconds + STEP / 2; t += STEP) if (it.pass(STEP, { knows: false, wiping: false, done: 0, busy: false, ...about })) return +t.toFixed(1)
  return null
}

test('somebody new wipes for about half a minute, and then the film starts', () => {
  const it = createOpening()
  assert.equal(plays(it, 20, { wiping: true }), null)
  assert.equal(plays(it, 60), null, 'and as long as he only looks around, it waits')
  const more = plays(it, 20, { wiping: true })
  assert.ok(more > 3 && more < 14, `${more}`)
})

test('it waits for the end of a stroke, but not forever', () => {
  const it = createOpening()
  plays(it, 26, { wiping: true })
  const after = plays(it, 5)
  assert.ok(after > 0.3 && after < 1.5, `${after}`)
  assert.ok(plays(createOpening(), 60, { wiping: true }) < 36)
})

test('it starts once, and never for anybody who knows it', () => {
  const it = createOpening()
  assert.ok(plays(it, 60, { wiping: true }))
  assert.equal(plays(it, 60, { wiping: true }), null)
  assert.equal(plays(createOpening(), 300, { wiping: true, done: 5, knows: true }), null)
})

test('the first thing that shines is a good moment too, if he had a hand in it', () => {
  const quick = createOpening()
  plays(quick, 9, { wiping: true })
  const after = plays(quick, 20, { done: 1 })
  assert.ok(after > 2 && after < 6, 'there\'s time to be proud of it first')
  assert.equal(plays(createOpening(), 60, { done: 1 }), null, 'a friend did all the work')
})

test('nobody can miss it: not by leaving the wiping to friends, and not by hardly wiping', () => {
  assert.ok(plays(createOpening(), 30, { done: 3 }))
  const lazy = createOpening()
  plays(lazy, 4, { wiping: true })
  const at = plays(lazy, 400)
  assert.ok(at > 100 && at < 200, `${at}`)
})

test('it doesn\'t cut in on somebody who is talking', () => {
  const it = createOpening()
  assert.equal(plays(it, 34, { wiping: true, busy: true }), null)
  assert.ok(plays(it, 3) !== null)
  assert.ok(plays(createOpening(), 60, { wiping: true, busy: true }) < 45, 'unless they never stop')
})

// --- What somebody new gets told ---------------------------------------------

const learns = (it, seconds, about = {}) => {
  const said = []
  for (let t = 0; t < seconds; t += STEP) {
    const says = it.pass(STEP, { did: [], busy: false, ...about })
    if (says) said.push(says)
  }
  return said
}

test('one hint at a time, and the next one only when he did it', () => {
  const it = createLessons(['walk', 'rub', 'hand'])
  assert.deepEqual(learns(it, 6), ['walk'])
  assert.deepEqual(learns(it, 6, { did: ['walk'] }), ['rub'])
  assert.deepEqual(learns(it, 6, { did: ['rub'] }), ['hand'])
  assert.deepEqual(learns(it, 60, { did: ['hand'] }), [])
  assert.equal(it.over, true)
})

test('nobody gets told what he already did by himself', () => {
  const it = createLessons(['walk', 'rub', 'hand'])
  it.pass(STEP, { did: ['walk', 'hand'] })
  assert.deepEqual(learns(it, 8), ['rub'])
  assert.deepEqual(learns(it, 60, { did: ['rub'] }), [])
})

test('a hint comes back once if nothing happens, and then it lets him be', () => {
  const it = createLessons(['walk', 'rub'])
  assert.deepEqual(learns(it, 200), ['walk', 'walk', 'rub', 'rub'])
  assert.equal(it.over, true)
})

test('hints wait until nobody is talking', () => {
  const it = createLessons(['walk'])
  assert.deepEqual(learns(it, 30, { busy: true }), [])
  assert.deepEqual(learns(it, 3), ['walk'])
})

// --- The phone ---------------------------------------------------------------

test('nobody calls before he knows the film, or while his own room is still to do', () => {
  assert.equal(tooSoon({ knows: false, jobs: 0, done: 5, practice: 5 }), true)
  assert.equal(tooSoon({ knows: true, jobs: 0, done: 0, practice: 14 }), true, 'he learned all of that at a friend\'s')
  assert.equal(tooSoon({ knows: true, jobs: 0, done: 3, practice: 14 }), false)
  assert.equal(tooSoon({ knows: true, jobs: 0, done: 1, practice: 1 }), false, 'the clock doesn\'t have to wait for somebody who starts at home')
  assert.equal(tooSoon({ knows: true, jobs: 2, done: 0, practice: 14 }), false, 'he messed it up again')
})
