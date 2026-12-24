import test from 'node:test'
import assert from 'node:assert/strict'
import { createDeck, createMoods } from '../src/music.js'

// Plays what's on without any sound, and writes down what it would have been.
function band() {
  const heard = []
  const deck = createDeck(createMoods({ tone: (one) => heard.push(one), hiss: (one) => heard.push(one) }), 'home')
  const bars = (count) => {
    heard.length = 0
    for (let i = 0; i < count * 16; i++) deck.tune.play(deck.step(), 0)
    return heard.reduce((sum, { loud }) => sum + loud, 0) / (count * 16 * deck.tune.beat)
  }
  return { deck, bars }
}

test('at night the tunes of the town and the room are slower and softer', () => {
  for (const mood of ['town', 'home']) {
    const { deck, bars } = band()
    deck.put(mood, 0)
    const [beat, loud] = [deck.tune.beat, bars(8)]
    deck.late(true)
    assert.ok(deck.tune.beat > beat * 1.3, `${mood} is yawning`)
    assert.ok(bars(8) < loud, `${mood} doesn't wake anybody`)
    deck.late(false)
    assert.equal(deck.tune.beat, beat, `${mood} is wide awake again`)
  }
})

test('the tune falls asleep where it was, it does not start again', () => {
  const { deck } = band()
  deck.put('town', 0)
  for (let i = 0; i < 37; i++) deck.step()
  deck.late(true)
  assert.equal(deck.step(), 37)
})

test('a tune without a pajama version just plays on', () => {
  const { deck } = band()
  deck.put('temple', 0)
  const { tune } = deck
  deck.late(true)
  assert.equal(deck.tune, tune)
})

test('a town at night is never silent for long, but it leaves a lot of air', () => {
  const heard = []
  const tune = createMoods({ tone: (one) => heard.push({ step, ...one }), hiss: () => {} })['late town']
  let step = 0
  for (; step < 256; step++) tune.play(step, 0)
  const gaps = heard.map(({ step }, i) => step - (heard[i - 1]?.step ?? 0))
  assert.ok(Math.max(...gaps) * tune.beat < 6, 'somebody is still playing')
  assert.ok(heard.every(({ loud }) => loud < 0.12), 'nobody jumps')
})
