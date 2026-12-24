// Smidge, the only stain Clean won't wipe. He helps, in his way.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { LEAVES, createSmidge } from '../src/smidge.js'

const STEP = 1 / 30
const go = (it, seconds, about = {}) => {
  const events = []
  for (let t = 0; t < seconds; t += STEP) events.push(...it.pass(STEP, { boss: { x: 0, z: 0 }, ...about }))
  return events.map(({ type }) => type)
}
const away = (it, x, z) => Math.hypot(it.at.x - x, it.at.z - z)

test('he comes along, but never right under his feet', () => {
  const it = createSmidge({ at: { x: 6, z: 0 } })
  go(it, 6)
  assert.ok(away(it, 0, 0) < 2 && away(it, 0, 0) > 0.7, `${away(it, 0, 0)}`)
  assert.equal(it.doing, 'comes')
})

test('he goes around by whatever way there is', () => {
  const it = createSmidge({ at: { x: 6, z: 0 } })
  const way = (from) => (from.z < 2.8 && from.x > 3 ? { x: from.x, z: 3 } : from.x > 3 ? { x: 2.9, z: 3 } : null)
  let highest = 0
  for (let t = 0; t < 12; t += STEP) {
    it.pass(STEP, { boss: { x: 0, z: 0 }, way })
    highest = Math.max(highest, it.at.z)
  }
  assert.ok(highest > 2.5 && away(it, 0, 0) < 2)
})

test('told to hold something, he goes there and holds it until he\'s told something else', () => {
  const it = createSmidge({ at: { x: 3, z: 0 } })
  it.tell('holds', { x: 5, z: 2 })
  assert.deepEqual(go(it, 4), ['there'])
  assert.ok(away(it, 5, 2) < 0.3)
  go(it, 3, { boss: { x: -9, z: 0 } })
  assert.ok(away(it, 5, 2) < 0.3, 'whoever walks off, he stays')
  it.tell('comes')
  go(it, 2)
  assert.ok(away(it, 0, 0) < 5)
})

test('he fetches a thing, brings it, and says when he\'s back with it', () => {
  const it = createSmidge({ at: { x: 1, z: 0 } })
  it.tell('fetches', { x: 5, z: 0, id: 'sock' })
  assert.deepEqual(go(it, 8), ['picks up', 'brings'])
  assert.ok(away(it, 0, 0) < 1.6)
  assert.equal(it.doing, 'comes')
})

test('cleaning is eating: he swells up, gets slow, and when he\'s full he stops', () => {
  const it = createSmidge({ at: { x: 1, z: 0 } })
  it.tell('cleans', { x: 1.5, z: 0, id: 'rug' })
  go(it, 2)
  assert.equal(it.eating, 'rug')
  const thin = it.size
  it.eats(0.5)
  assert.ok(it.size > thin * 1.3)
  it.eats(0.6)
  assert.deepEqual([it.full, it.eating], [1, null])
  assert.ok(go(it, 0.2).includes('full'))
  assert.equal(it.tell('cleans', { x: 2, z: 0, id: 'rug' }), false, 'not another bite')
  assert.equal(it.wring(), 1, 'all of it comes out again')
  assert.deepEqual([it.full, it.size], [0, thin])
  assert.equal(it.wring(), 0)
  assert.equal(it.tell('cleans', { x: 2, z: 0, id: 'rug' }), true)
})

test('the last wipe isn\'t his', () => {
  const it = createSmidge({ at: { x: 1, z: 0 } })
  it.tell('cleans', { x: 1.2, z: 0, id: 'rug' })
  go(it, 1.5, { clean: 0.5 })
  assert.equal(it.eating, 'rug')
  assert.ok(LEAVES > 0.8 && LEAVES < 0.96)
  assert.ok(go(it, 0.2, { clean: LEAVES }).includes('leaves the rest'))
  assert.equal(it.eating, null)
  assert.equal(it.tell('cleans', { x: 1.2, z: 0, id: 'rug', clean: 0.97 }), false)
})

test('near a sponge he runs, whatever he was told, and comes back to it later', () => {
  const it = createSmidge({ at: { x: 3, z: 0 } })
  it.tell('holds', { x: 3, z: 0 })
  go(it, 1)
  const sponges = [{ x: 3.6, z: 0 }]
  assert.ok(go(it, 1.5, { sponges }).includes('panics'))
  assert.ok(away(it, 3.6, 0) > 2, `${away(it, 3.6, 0)}`)
  go(it, 5)
  assert.ok(away(it, 3, 0) < 0.3, 'he was told to hold it')
})

test('through a gap under a door he goes flat, and full he barely fits', () => {
  const it = createSmidge({ at: { x: 3, z: 0 } })
  go(it, 0.2, { door: true })
  assert.equal(it.flat, true)
  go(it, 0.5, { door: false })
  assert.equal(it.flat, false)
})

test('he remembers how full he is, and nonsense in a save doesn\'t matter', () => {
  const it = createSmidge({ at: { x: 0, z: 0 } })
  it.eats(0.4)
  assert.equal(createSmidge({ at: { x: 0, z: 0 }, saved: JSON.parse(JSON.stringify(it.save())) }).full, 0.4)
  for (const saved of [null, 3, { full: 'a lot' }, { full: -2 }, { full: NaN }]) assert.equal(createSmidge({ at: { x: 0, z: 0 }, saved }).full, 0)
})

test('if Clean stands next to a sponge, he waits at a safe distance instead of running in circles', () => {
  const it = createSmidge({ at: { x: 7, z: 0 } })
  const sponges = [{ x: 0.5, z: 0 }]
  const events = go(it, 12, { sponges })
  assert.ok(events.filter((each) => each === 'panics').length === 1, `${events}`)
  assert.ok(away(it, 0.5, 0) > 1.7 && away(it, 0.5, 0) < 4.5, `${away(it, 0.5, 0)}`)
  go(it, 4)
  assert.ok(away(it, 0, 0) < 2, 'and once it\'s gone he comes')
})
