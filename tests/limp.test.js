// Wobbling, tumbling and going limp. What the body does about it is physics, when it happens is in here.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TUMBLES_FROM, createBalance, createLimp, unsteady } from '../src/limp.js'

const STEP = 1 / 30
const go = (it, seconds, about = {}) => {
  const events = []
  for (let t = 0; t < seconds; t += STEP) events.push(...it.pass(STEP, { left: 1, ...about }))
  return events.map(({ type }) => type)
}

test('with plenty of soap he stands like a rock, and the emptier it gets the more he sways', () => {
  assert.equal(unsteady(1), 0)
  assert.equal(unsteady(0.6), 0)
  const less = [0.5, 0.35, 0.2, 0.1, 0].map(unsteady)
  less.reduce((before, now) => (assert.ok(now > before, `${less}`), now), -1)
  assert.equal(unsteady(0), 1)
})

const sways = (about, seconds = 20) => {
  const it = createBalance(() => 0.7)
  let [most, last, off] = [0, 0, 0]
  for (let t = 0; t < seconds; t += STEP) {
    const { roll, push } = it.pass(STEP, about)
    most = Math.max(most, Math.abs(roll))
    off = Math.max(off, Math.abs(push))
    last = roll
  }
  return { most, last, off }
}
test('he sways more when he is emptier and on the move, but he always catches himself', () => {
  const [a, b, c] = [0, 0.5, 1].map((off) => sways({ off, moving: 1 }))
  assert.deepEqual([a.most, a.off], [0, 0])
  assert.ok(b.most > 0.01 && c.most > b.most * 1.4, `${b.most} ${c.most}`)
  assert.ok(c.most < 0.3, `${c.most}`)
  assert.ok(c.off > 0 && b.off < c.off, 'and his feet go where they like')
  assert.ok(sways({ off: 1, moving: 0 }).most < c.most)
})

test('a small drop is nothing. From high up he tumbles, longer the higher it was, and it bruises', () => {
  const it = createLimp()
  assert.equal(it.falls(TUMBLES_FROM - 0.1), 0)
  assert.equal(it.state, 'up')
  const small = it.falls(TUMBLES_FROM + 0.5)
  assert.ok(small > 0.1 && small < 0.3)
  assert.equal(it.state, 'tumbles')
  assert.deepEqual(go(it, 6), ['up'])
  assert.equal(it.state, 'up')
  const [low, high] = [4, 30].map((far) => {
    const one = createLimp()
    const bruise = one.falls(far)
    let time = 0
    while (one.state === 'tumbles' && time < 60) one.pass(STEP, { left: 1 }), (time += STEP)
    return { bruise, time }
  })
  assert.ok(high.time > low.time && high.time < 4.5 && high.bruise <= 0.6 && high.bruise > low.bruise)
})

test('by day nobody ever goes limp, however empty he is', () => {
  const it = createLimp()
  assert.deepEqual(go(it, 30, { left: 0 }), [])
  assert.equal(it.state, 'up')
})

test('in the deep, empty is limp, and it stays that way until a friend rubs him', () => {
  const it = createLimp()
  assert.deepEqual(go(it, 5, { left: 0.02, deep: true }), [])
  assert.deepEqual(go(it, 1, { left: 0, deep: true }), ['limp'])
  assert.deepEqual(go(it, 60, { left: 0, deep: true }), [])
  assert.equal(it.stands(), false, 'he can\'t just get up')
  assert.deepEqual(go(it, 1, { left: 0, deep: true, rubbed: true }), [])
  assert.ok(it.foamy > 0.2 && it.foamy < 0.8)
  go(it, 4, { left: 0, deep: true })
  assert.ok(it.foamy < 0.1, 'half a job doesn\'t last')
  const events = go(it, 5, { left: 0, deep: true, rubbed: true })
  assert.equal(events[0], 'revived')
  assert.notEqual(it.state, 'limp')
})

test('brought back to his feet, he has a moment to do something about his soap', () => {
  const it = createLimp()
  go(it, 1, { left: 0, deep: true })
  const said = go(it, 4.5, { left: 0, deep: true, rubbed: true })
  assert.deepEqual(said, ['revived', 'up'])
  assert.deepEqual(go(it, 3, { left: 0, deep: true }), [])
  assert.deepEqual(go(it, 12, { left: 0, deep: true }), ['limp'])
})

test('he can flop on purpose, anywhere, and get up again whenever he likes', () => {
  const it = createLimp()
  assert.equal(it.flops(), true)
  assert.deepEqual([it.state, it.limp], ['limp', true])
  assert.equal(it.flops(), false)
  assert.deepEqual(go(it, 30), [])
  assert.equal(it.stands(), true)
  assert.deepEqual(go(it, 2), ['up'])
})

test('a fall while he is limp doesn\'t get him back on his feet', () => {
  const it = createLimp()
  go(it, 1, { left: 0, deep: true })
  it.falls(9)
  go(it, 10, { left: 0, deep: true })
  assert.equal(it.state, 'limp')
})

test('leaving the deep, or going to bed, gets anybody up', () => {
  const it = createLimp()
  go(it, 1, { left: 0, deep: true })
  it.reset()
  assert.deepEqual([it.state, it.foamy], ['up', 0])
  go(it, 1, { left: 0, deep: true })
  assert.deepEqual(go(it, 2, { left: 0.3, deep: false }), ['up'])
})
