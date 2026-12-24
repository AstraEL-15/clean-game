import test from 'node:test'
import assert from 'node:assert/strict'
import { createDeck, createMoods } from '../src/music.js'

// Plays a tune without any sound, and writes down what it would have been.
function listen(name, steps) {
  const heard = []
  let step = 0
  const write = (kind) => (one) => heard.push({ kind, step, ...one })
  const mood = createMoods({ tone: write('tone'), hiss: write('hiss') })[name]
  for (; step < steps; step++) mood.play(step, 0)
  return { beat: mood.beat, song: mood.song, heard }
}
const BAR = 16
const tunes = (heard) => heard.filter(({ kind }) => kind === 'tone')

test('his song gets faster when he is nearly beaten, and slower when he sees stars', () => {
  const [frenzy, panics, dizzy] = ['pulp', 'pulp panics', 'pulp dizzy'].map((name) => listen(name, 1).beat)
  assert.ok(panics < frenzy * 0.9, 'you can hear that it speeds up')
  assert.ok(dizzy > frenzy * 1.4, 'and that he gets woozy')
})

test('nearly beaten is the same song, so it goes on where it was, a bit higher', () => {
  const [frenzy, panics, dizzy] = ['pulp', 'pulp panics', 'pulp dizzy'].map((name) => listen(name, 8 * BAR))
  assert.ok(frenzy.song)
  assert.equal(panics.song, frenzy.song)
  assert.notEqual(dizzy.song, frenzy.song)
  const lowest = ({ heard }) => Math.min(...tunes(heard).filter(({ length, type }) => type === 'triangle' && length > 0.1).map(({ from }) => from))
  assert.ok(lowest(panics) > lowest(frenzy) * 1.05)
})

test('it never falls silent, and it takes a good while before it repeats itself', () => {
  for (const name of ['pulp', 'pulp panics', 'pulp dizzy', 'pulp waits']) {
    const { heard } = listen(name, 40 * BAR)
    for (let bar = 0; bar < 40; bar++) assert.ok(tunes(heard).some(({ step }) => Math.floor(step / BAR) === bar), `${name}, bar ${bar}`)
  }
  const { heard, beat } = listen('pulp', 64 * BAR)
  const bars = Array.from({ length: 64 }, (_, bar) => JSON.stringify(tunes(heard).filter(({ step }) => Math.floor(step / BAR) === bar).map(({ step, from }) => [step % BAR, Math.round(from)])))
  const repeats = [4, 8, 12, 16, 20, 24, 28, 32].find((long) => bars.slice(0, 32).every((bar, i) => bar === bars[i + long]))
  assert.ok(repeats * BAR * beat > 25, `${repeats} bars`)
})

test('every note is a real one: nothing endless, nothing deafening', () => {
  for (const name of ['pulp', 'pulp panics', 'pulp dizzy', 'pulp waits']) for (const one of listen(name, 40 * BAR).heard) {
    assert.ok(one.length > 0 && one.length < 2, `${name}: ${one.length} seconds`)
    assert.ok(one.loud > 0 && one.loud <= 0.45, `${name}: ${one.loud}`)
    if (one.kind === 'tone') assert.ok(one.from > 30 && one.from < 6000 && (one.to ?? one.from) > 30, `${name}: ${one.from}`)
  }
})

// Which step of the song would be played, after listening for a while.
function deck() {
  const nothing = () => {}
  const made = createDeck(createMoods({ tone: nothing, hiss: nothing }), 'town')
  return { ...made, wait: (steps) => Array.from({ length: steps }, () => made.step()).at(-1), step: made.step, put: made.put }
}
test('a coconut interrupts the song, and after the stars it goes on with the next part', () => {
  const music = deck()
  music.put('pulp', 10)
  assert.equal(music.step(), 0)
  music.wait(20)
  music.put('pulp dizzy', 13)
  assert.equal(music.step(), 0)
  music.put('pulp', 20)
  assert.equal(music.step(), 4 * BAR)
  music.wait(4 * BAR + 3)
  music.put('pulp dizzy', 30)
  music.put('pulp', 38)
  assert.equal(music.step(), 12 * BAR)
})

test('nearly beaten: the song does not even skip a step', () => {
  const music = deck()
  music.put('pulp', 0)
  music.wait(37)
  assert.equal(music.put('pulp panics', 4), false)
  assert.equal(music.step(), 37)
})

test('another fight, another day: it starts from the top, like every other tune', () => {
  const music = deck()
  music.put('pulp', 0)
  music.wait(100)
  music.put('town', 9)
  music.wait(500)
  music.put('pulp', 110)
  assert.equal(music.step(), 0)
  music.put('town', 120)
  assert.equal(music.step(), 0)
})
