import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHops } from '../src/hops.js'

// Runs for some seconds. Says after how many of them he pushed off, or null.
function run(hops, seconds, grounded) {
  for (let t = 0; t < seconds; t += 0.01) if (hops.step(0.01, grounded(t))) return t
  return null
}

test('a press just before he lands still counts, and he hops the moment he touches down', () => {
  const hops = createHops()
  hops.press()
  const when = run(hops, 1, (t) => t > 0.09)
  assert.ok(when !== null && when < 0.12, `after ${when}`)
})

test('a press long before that is forgotten', () => {
  const hops = createHops()
  hops.press()
  assert.equal(run(hops, 1, (t) => t > 0.4), null)
})

test('just over an edge he can still push off, but only for a moment, and only once', () => {
  const late = (seconds) => {
    const hops = createHops()
    run(hops, 0.1, () => true)
    run(hops, seconds, () => false)
    return hops
  }
  const quick = late(0.06)
  assert.equal(quick.late, true)
  quick.left()
  assert.equal(quick.late, false, 'no second one in the air')
  assert.equal(late(0.3).late, false)
})

test('somebody who hopped is not somebody who fell off an edge', () => {
  const hops = createHops()
  run(hops, 0.1, () => true)
  hops.left()
  run(hops, 0.03, () => false)
  assert.equal(hops.late, false)
})
