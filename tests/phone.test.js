// The phone on its own: who calls, when, and what happens if nobody picks up.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPhone } from '../src/phone.js'

const STEP = 0.1
const CALLS = [{ id: 'aunt', after: 0 }, { id: 'uncle', after: 5 }]
function start({ was = {}, day = 1, practice = 0, jobs = [], notes = [] } = {}) {
  const now = { day, practice, jobs, notes }
  const heard = []
  const phone = createPhone({ calls: CALLS, was, today: () => now.day, practice: () => now.practice, taken: (id) => now.jobs.includes(id), noted: (id) => now.notes.includes(id), tell: ({ type, call }) => heard.push(`${type} ${call}`) })
  // Says what it did, for other computers.
  const pass = (seconds, about = {}) => {
    const did = []
    for (let i = 0; i < Math.round(seconds / STEP); i++) did.push(...[phone.pass(STEP, { decides: true, night: false, ...about })].filter(Boolean))
    return did
  }
  return { heard, now, pass, phone }
}

test('it rings after a few seconds, gives up after a while, and then he can call back', () => {
  const { heard, pass, phone } = start()
  assert.deepEqual(pass(3.5), [])
  assert.deepEqual(pass(1), [['rings', 'aunt']])
  assert.equal(phone.now(), 'aunt')
  assert.equal(phone.missed(), null, 'not yet')
  assert.deepEqual(pass(15), [['missed']])
  assert.deepEqual([phone.now(), phone.missed()], [null, 'aunt'])
  assert.deepEqual(heard, ['ringing aunt', 'missed aunt'])
  assert.equal(phone.answer(), 'aunt')
})

test('one call is enough, for two weeks', () => {
  const { now, pass } = start({ was: { aunt: 3 }, day: 10 })
  assert.deepEqual(pass(60), [])
  now.day = 17
  assert.deepEqual(pass(1), [['rings', 'aunt']])
})

test('nobody calls at night, and only one computer decides who does', () => {
  const { pass, phone } = start()
  assert.deepEqual(pass(20, { night: true }), [])
  assert.deepEqual(pass(20, { decides: false }), [])
  phone.rings('aunt')
  assert.deepEqual(pass(60, { decides: false }), [])
  assert.equal(phone.now(), 'aunt', 'it rings until the other one says it stopped')
  phone.stops()
  assert.equal(phone.now(), null)
})

test('somebody new only calls who has cleaned enough, and picking up is the end of it', () => {
  const { heard, now, pass, phone } = start({ jobs: ['aunt'] })
  assert.deepEqual(pass(30), [])
  now.practice = 5
  assert.deepEqual(pass(0.2), [['rings', 'uncle']])
  assert.equal(phone.answer(), 'uncle')
  now.jobs.push('uncle')
  assert.deepEqual([phone.now(), phone.missed(), phone.answer()], [null, null, null])
  assert.deepEqual(heard, ['ringing uncle'])
})

test('whoever left a note on the board calls when it has been quiet for long enough, the one who waited longest first', () => {
  const { now, pass, phone } = start({ jobs: ['aunt', 'uncle'], notes: ['aunt', 'uncle'], was: { aunt: 9, uncle: 4 }, day: 20 })
  assert.deepEqual(pass(30), [], 'she called eleven days ago')
  now.day = 23
  assert.deepEqual(pass(0.1), [['rings', 'uncle']])
  assert.deepEqual(phone.save(), { aunt: 9, uncle: 23 })
})

test('a broken save, or one from the future, still has a phone', () => {
  assert.deepEqual(start({ was: { aunt: 'soon', uncle: 900 }, day: 6 }).phone.save(), { uncle: 6 })
  assert.deepEqual(start({ was: null }).phone.save(), {})
})
