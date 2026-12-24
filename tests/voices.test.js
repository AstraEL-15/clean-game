// How a friend's voice reaches you: close is loud, far is quiet, walls muffle, and nobody hears through a front door.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ECHOES, heard, createMic } from '../src/voices.js'

test('next to you is loud, across a street is quiet, and at the other end of town is silent', () => {
  const loud = (away) => heard({ away }).gain
  assert.equal(loud(0.5), 1)
  assert.equal(loud(1.4), 1, 'an arm\'s length is still next to you')
  assert.ok(loud(4) < 0.7 && loud(4) > 0.4, `${loud(4)}`)
  assert.ok(loud(12) < 0.15 && loud(12) > 0.02, `${loud(12)}`)
  assert.equal(loud(40), 0)
  for (let away = 0; away < 40; away += 0.5) assert.ok(loud(away + 0.5) <= loud(away), 'never louder further away')
})

test('a wall takes the edge off, and most of the loudness', () => {
  const [open, behind, far] = [heard({ away: 3 }), heard({ away: 3, walls: 1 }), heard({ away: 3, walls: 3 })]
  assert.ok(behind.gain < open.gain * 0.6 && behind.gain > open.gain * 0.2)
  assert.ok(open.edge > 10000 && behind.edge < 900)
  assert.ok(far.gain < behind.gain && far.gain > 0)
})

test('somebody in another place can\'t be heard at all', () => assert.equal(heard({ away: 0.2, here: false }).gain, 0))

test('every place has a sound of its own', () => {
  for (const place of ['room', 'town', 'germaphobe', 'aquarium', 'septic', 'treehouse', 'family']) assert.ok(ECHOES[place], place)
  assert.ok(ECHOES.septic.long > ECHOES.germaphobe.long, 'a temple hall rings longer than a living room')
  assert.equal(new Set(Object.values(ECHOES).map((echo) => JSON.stringify(echo))).size, Object.keys(ECHOES).length)
})

test('nobody hears you until you say so, and one key shuts you up again', () => {
  const mic = createMic()
  assert.deepEqual([mic.state(), mic.open()], ['off', false])
  assert.equal(mic.press(), 'ask', 'the first time, it has to open the microphone')
  assert.equal(mic.open(), false, 'and as long as nobody said yes, nothing is heard')
  mic.got(true)
  assert.deepEqual([mic.state(), mic.open()], ['live', true])
  mic.release()
  assert.equal(mic.open(), true, 'letting go of the key does nothing')
  mic.press()
  assert.deepEqual([mic.state(), mic.open()], ['muted', false])
  mic.press()
  assert.equal(mic.open(), true)
})

test('whoever says no isn\'t asked again, but can still change their mind', () => {
  const mic = createMic()
  mic.press()
  mic.got(false)
  assert.deepEqual([mic.state(), mic.open()], ['refused', false])
  assert.equal(mic.press(), 'ask')
})

test('hold to talk: only heard while the key is down', () => {
  const mic = createMic({ hold: true })
  mic.press()
  mic.got(true)
  mic.release()
  assert.deepEqual([mic.state(), mic.open()], ['holding', false])
  mic.press()
  assert.equal(mic.open(), true)
  mic.release()
  assert.equal(mic.open(), false)
  mic.hold(false)
  assert.equal(mic.open(), false, 'switching over never opens it by itself')
  assert.equal(mic.state(), 'muted')
})
