import test from 'node:test'
import assert from 'node:assert/strict'
import { createLine } from '../src/steady.js'
import { createNetwork } from './pretend.js'

function talk(about) {
  const network = createNetwork(about)
  const heard = { one: [], two: [] }
  const glimpsed = []
  const [one, two] = [['one', 'two'], ['two', 'one']].map(([me, them]) => createLine({ send: (raw) => network.send(me, them, raw), heard: (m) => heard[me].push(m), glimpsed: (m) => glimpsed.push(m) }))
  network.plug('one', (_, raw) => one.hears(raw))
  network.plug('two', (_, raw) => two.hears(raw))
  const wait = (seconds) => { for (let t = 0; t < seconds; t += 0.05) for (const each of [network, one, two]) each.pass(0.05) }
  return { network, one, two, heard, glimpsed, wait }
}

test('everything arrives once and in order, even when a third of it gets lost and the rest overtakes each other', () => {
  const { one, two, heard, wait } = talk({ delay: 0.1, jitter: 0.4, loses: 0.33 })
  for (let i = 0; i < 200; i++) (one.say(i), i % 2 && two.say(`b${i}`))
  wait(40)
  assert.deepEqual(heard.two, Array.from({ length: 200 }, (_, i) => i))
  assert.equal(heard.one.length, 100)
  assert.equal(one.waiting(), 0)
})

test('it picks up where it was after the line was dead for a while, and knows how long that was', () => {
  const { network, one, two, heard, wait } = talk()
  one.say('hello')
  wait(1)
  network.cut('two')
  one.say('are you there?')
  wait(5)
  assert.ok(two.silent() > 4.5 && one.silent() > 4.5)
  network.cut('two', false)
  wait(2)
  assert.deepEqual(heard.two, ['hello', 'are you there?'])
  assert.ok(one.silent() < 1.5, 'and somebody who has nothing to say is still there')
})

test('where somebody stands is old news in a moment: only the newest counts, and nobody says it twice', () => {
  const { network, one, glimpsed, wait } = talk({ delay: 0.05, jitter: 0.3 })
  for (let i = 0; i < 20; i++) (one.flash(i), wait(0.05))
  wait(1)
  assert.deepEqual(glimpsed, [...glimpsed].sort((a, b) => a - b))
  assert.ok(glimpsed.length < 20 && glimpsed.at(-1) === 19)
  const before = network.sent
  wait(0.5)
  assert.ok(network.sent - before < 3)
})
