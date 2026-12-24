// Every key can be another one. The game goes on thinking in the keys it was written with.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createKeys } from '../src/keys.js'

test('as long as nobody changes anything, every key is itself', () => {
  const keys = createKeys()
  for (const code of ['KeyE', 'KeyW', 'ArrowUp', 'ShiftRight', 'Digit3', 'Escape', 'Enter', 'F7']) assert.equal(keys.means(code), code)
  assert.equal(keys.says('E'), 'E')
  assert.equal(keys.changed, false)
})

test('another key does the job, the old one does nothing, and every hint says so', () => {
  const keys = createKeys()
  assert.deepEqual(keys.set('KeyE', 'KeyJ', 'j'), { swapped: null })
  assert.equal(keys.means('KeyJ'), 'KeyE')
  assert.equal(keys.means('KeyE'), null)
  assert.deepEqual(['E', 'hold E', 'Hold E', 'W', 'hold click', 'Mouse'].map(keys.says), ['J', 'hold J', 'Hold J', 'W', 'hold click', 'Mouse'])
  assert.equal(keys.changed, true)
})

test('a key that already did something swaps places, so nothing ever stops working', () => {
  const keys = createKeys()
  assert.deepEqual(keys.set('KeyE', 'KeyF', 'f'), { swapped: 'KeyF' })
  assert.deepEqual([keys.means('KeyF'), keys.means('KeyE')], ['KeyE', 'KeyF'])
  assert.deepEqual([keys.says('E'), keys.says('F')], ['F', 'E'])
  keys.set('KeyE', 'KeyE', 'e')
  assert.equal(keys.changed, false)
  const all = keys.list().map(({ id }) => id)
  for (const [i, id] of all.entries()) keys.set(id, all[(i * 7 + 3) % all.length], 'x')
  assert.deepEqual(all.map((code) => keys.means(code)).sort(), [...all].sort(), 'however wild it gets')
})

test('what it\'s called comes from his own keyboard, and some keys stay what they are', () => {
  const keys = createKeys()
  keys.set('KeyW', 'KeyQ', 'a') // a French one
  assert.equal(keys.says('W'), 'A')
  keys.set('KeyG', 'ControlRight', 'Control')
  for (const code of ['Escape', 'MetaLeft', 'ControlLeft', 'AltLeft', 'F5', '', undefined]) assert.equal(keys.set('KeyG', code, 'x'), false, `${code}`)
  assert.equal(keys.set('KeyNope', 'KeyJ', 'j'), false)
  assert.equal(keys.means('KeyG'), 'KeyG')
  keys.set('KeyG', 'Semicolon', ';')
  assert.equal(keys.says('G'), ';')
  keys.set('KeyG', 'ArrowUp', 'ArrowUp')
  assert.deepEqual([keys.means('ArrowUp'), keys.says('G')], ['KeyG', '↑'])
})

test('either shift runs, until running is another key', () => {
  const keys = createKeys()
  assert.deepEqual([keys.means('ShiftLeft'), keys.means('ShiftRight')], ['ShiftLeft', 'ShiftRight'])
  keys.set('ShiftLeft', 'KeyR', 'r')
  assert.deepEqual([keys.means('KeyR'), keys.means('ShiftRight'), keys.means('ShiftLeft')], ['ShiftLeft', null, 'KeyR'])
  assert.equal(keys.says('R'), 'Shift')
})

test('it is remembered, and nonsense isn\'t', () => {
  const keys = createKeys()
  keys.set('KeyE', 'KeyJ', 'j')
  assert.equal(createKeys(JSON.parse(JSON.stringify(keys.save()))).means('KeyJ'), 'KeyE')
  for (const junk of [null, 7, 'x', [], { KeyE: 4 }, { KeyE: { code: 'Escape', label: 'x' } }, { KeyE: { code: 'KeyF', label: 'F' } }, { nope: { code: 'KeyJ', label: 'J' } }]) {
    const some = createKeys(junk)
    assert.deepEqual([some.means('KeyE'), some.means('KeyF')], ['KeyE', 'KeyF'], JSON.stringify(junk))
  }
  keys.reset()
  assert.deepEqual([keys.changed, keys.means('KeyE')], [false, 'KeyE'])
})
