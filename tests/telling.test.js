// Somebody with something important to say, in a yard full of people who interrupt.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createTelling } from '../src/telling.js'

const LINES = ['One.', 'Two.', 'Three.']
// Plays it with a make-believe screen. cut(at, text): whether somebody butts in right now. Every line takes a second to say.
function tell(cut = () => false) {
  const telling = createTelling(LINES, () => 1)
  const said = []
  let [speaking, other] = [0, 0]
  let at = 0
  for (; at < 40 && !telling.over; at += 0.1) {
    if (speaking > 0 && cut(at, said.at(-1))) [speaking, other] = [0, 2]
    const text = telling.next(0.1, { heard: speaking > 0, busy: speaking > 0 || other > 0 })
    if (text) [speaking] = [1.5, said.push(text)]
    else [speaking, other] = [speaking - 0.1, other - 0.1]
  }
  return { said, over: telling.over, at }
}

test('says everything once, in order, when nobody interrupts', () => {
  const { said, over } = tell()
  assert.deepEqual(said, ['One.', 'Two.', 'Three.'])
  assert.equal(over, true)
})

test('a line that was cut off is said again, and the rest still comes', () => {
  let cuts = 0
  const { said, over } = tell((at, text) => text === 'Two.' && cuts++ === 3)
  assert.deepEqual(said, ['One.', 'Two.', 'Two.', 'Three.'])
  assert.equal(over, true)
})

test('nobody keeps trying forever', () => {
  const { said, over } = tell((at, text) => text === 'Two.')
  assert.ok(said.filter((text) => text === 'Two.').length <= 3, said.join(' '))
  assert.equal(said.at(-1), 'Three.')
  assert.equal(over, true)
})
