// Gee P.S.: what he says, and how he takes it when nobody listens.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { GEE_PS, FOUND } from '../src/geelines.js'
import { FEELS, createFeelings } from '../src/feelings.js'
import { FILLERS, PLACES, STANDS } from '../src/townmap.js'

const lines = Object.entries(GEE_PS).filter(([, said]) => Array.isArray(said)).flatMap(([kind, said]) => said.map((text) => ({ kind, text })))

test('everything he says ends with a P.S.', () => {
  assert.ok(lines.length > 60)
  for (const { kind, text } of lines) assert.match(text, /P\.S\. [^.!?]+[.!?]+( [^.!?]+[.!?]+)?$/, `${kind}: ${text}`)
  for (const [who, text] of FOUND) if (who === GEE_PS) assert.match(text, /P\.S\. /, text)
})

test('he has something to say about every place you can go and everything that stands around', () => {
  for (const id of Object.keys(PLACES)) assert.ok(GEE_PS[`to ${id}`]?.length >= 2, id)
  for (const id of Object.keys(STANDS)) assert.ok(GEE_PS[`by ${id}`]?.length >= 1, id)
  for (const { who } of FILLERS) if (who) assert.ok(GEE_PS[`by ${who}`]?.length >= 1, who)
})

// Walks some way toward where he points (or away from it) and says what he felt about it.
function walk(feelings, from, to, pace = 2.7) {
  const felt = []
  const way = Math.sign(to - from)
  for (let left = from; way * (to - left) > 0; left += way * pace * 0.1) felt.push(feelings.update(0.1, { left, going: 'work' }))
  return felt.filter(Boolean)
}

test('do what he says and he has nothing to complain about', () => {
  const feelings = createFeelings()
  assert.deepEqual(walk(feelings, 100, 5), [])
  assert.equal(feelings.sulking, false)
})

test('go the wrong way and he minds, then he minds a lot, then he sulks', () => {
  const feelings = createFeelings()
  assert.deepEqual(walk(feelings, 60, 60 + FEELS.minds + 2), ['ignored'])
  assert.equal(feelings.sulking, false)
  assert.deepEqual(walk(feelings, 60 + FEELS.minds + 2, 60 + FEELS.minds * 3 + 6), ['ignored', 'sulks'])
  assert.equal(feelings.sulking, true)
})

test('a few steps back, or a look around, is not ignoring him', () => {
  const feelings = createFeelings()
  walk(feelings, 60, 50)
  assert.deepEqual(walk(feelings, 50, 50 + FEELS.minds - 3), [])
  assert.deepEqual(walk(feelings, 50 + FEELS.minds - 3, 40), [])
})

test('he forgives anybody who does what he says for a bit', () => {
  const feelings = createFeelings()
  const far = 60 + FEELS.minds * 3 + 6
  walk(feelings, 60, far)
  assert.equal(feelings.sulking, true)
  assert.deepEqual(walk(feelings, far, far - FEELS.forgives - 2), ['forgives'])
  assert.equal(feelings.sulking, false)
})

test('changing your mind about where to go is allowed, and so is going nowhere', () => {
  const feelings = createFeelings()
  walk(feelings, 60, 30)
  assert.equal(feelings.update(0.1, { left: 200, going: 'home' }), null)
  assert.equal(feelings.update(0.1, { left: 200.1, going: 'home' }), null)
  for (let i = 0; i < 500; i++) assert.equal(feelings.update(0.1, { left: null, going: null }), null)
})

test('stand still for ages and he wonders if he is broken, but not all the time', () => {
  const feelings = createFeelings()
  const felt = []
  for (let i = 0; i < FEELS.bored * 25; i++) felt.push(feelings.update(0.1, { left: 40, going: 'work' }))
  assert.deepEqual([...new Set(felt.filter(Boolean))], ['bored'])
  assert.equal(felt.filter(Boolean).length, 2)
})
