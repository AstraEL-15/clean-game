// On his way: the suds close in, he's somewhere else, and they open again. And the same with his eyes, in bed.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createTrips, doorWords, placeName } from '../src/trips.js'

const STEP = 1 / 60
// A game with nothing in it but what a trip needs. did: everything that happened, in order.
function start({ at = 'family', jobs = { germaphobe: 'done' }, friends = 0, day = 4 } = {}) {
  const did = []
  const does = (name) => (...about) => void did.push([name, ...about].join(' '))
  const noisy = new Proxy({}, { get: (_, noise) => does(noise) })
  const suds = { amount: 0, words: null, kind: undefined }
  const now = { at, day, ready: true, woke: 0 }
  const session = { jobs: () => jobs, day: () => now.day, mischief: () => null, sleep: () => { did.push('sleeps'); now.day++; return true } }
  const game = {
    screen: { trip: (amount, words, kind) => Object.assign(suds, { amount, words, kind }), hush: does('hush'), dismissHint() {} },
    sound: noisy, clean: { look: { pitch: 0 } }, session: () => session, at: () => now.at, save: does('saves'), home: () => ({ wake: does('wakes'), woke: does('gets up') }),
  }
  const trips = createTrips(game, {
    together: () => ({ goes: does('tells'), ready: () => now.ready, bed: does('bed'), friends: Array(friends).fill({}) }),
    rests: does('rests'), arrives: does('arrives from'),
    enters(to, pockets) {
      did.push(`enters ${to}${pockets ? ` with ${pockets()}` : ''}`)
      now.at = to
    },
  })
  const pass = (seconds) => { for (let i = 0; i < Math.round(seconds / STEP) && trips.now; i++) trips.pass(STEP) }
  // Until that happened. Says after how many seconds.
  const until = (what) => { for (let t = 0; t < 60; t += STEP) { if (did.some((each) => each.startsWith(what))) return t; trips.pass(STEP) } throw new Error(`never ${what}`) }
  return { did, game, now, pass, suds, trips, until }
}

test('he is only somewhere else once nobody can see anything but suds', () => {
  const { did, pass, suds, trips, until } = start()
  trips.setOff('germaphobe')
  assert.ok(trips.now)
  pass(0.3)
  assert.ok(suds.amount > 0.4 && suds.amount < 0.7)
  assert.ok(!did.includes('enters germaphobe'))
  until('enters')
  assert.equal(suds.amount, 1)
  assert.ok(!did.some((each) => each.startsWith('arrives')))
  const slow = until('arrives')
  assert.ok(slow > 1.4 && slow < 2, `${slow} seconds to read it and for the suds to open`)
  assert.equal(did.at(-1), 'arrives from family')
  assert.equal(trips.now, null)
  assert.ok(suds.amount <= 0)
})

test('he puts everything down and saves before he goes', () => {
  const { did, trips } = start()
  trips.setOff('town')
  assert.deepEqual(did.slice(0, 2), ['saves', 'rests'])
  assert.ok(did.includes('tells town'), 'and his friends hear where he went')
})

test('if a friend still has to say what it looks like there, the suds wait', () => {
  const { did, now, pass, suds, trips, until } = start()
  now.ready = false
  trips.setOff('germaphobe')
  pass(5)
  assert.ok(!did.includes('enters germaphobe'))
  assert.equal(suds.amount, 1)
  now.ready = true
  until('enters germaphobe')
})

test('the suds say where he goes, and the town has something else to say every time', () => {
  const { suds, trips, pass, until } = start({ jobs: {} })
  const reads = (to) => { trips.setOff(to); pass(0.1); const { words } = suds; until('arrives'); pass(9); return words }
  const [first, second] = [reads('town'), reads('town')]
  assert.equal(first[0], second[0])
  assert.notEqual(first[1], second[1])
  assert.equal(reads('room')[0], 'Home', 'he still lives there')
  const grown = start()
  grown.trips.setOff('room')
  grown.pass(0.1)
  assert.equal(grown.suds.words[0], 'The laundromat')
})

test('a friend can take him along from wherever he is, with his own pockets', () => {
  const { did, suds, trips, pass, until } = start()
  trips.whisk('shop', ['Off to a friend', 'Wipe your feet'], () => 'a mint')
  pass(0.1)
  assert.deepEqual(suds.words, ['Off to a friend', 'Wipe your feet'])
  until('enters')
  assert.ok(did.includes('enters shop with a mint'))
})

test('in bed his eyes close, he dreams something, and it is the next day', () => {
  const { did, game, now, pass, suds, trips, until } = start()
  trips.goToBed()
  pass(1)
  assert.equal(suds.kind, 'night')
  assert.deepEqual(suds.words, ['Good night', ''])
  pass(1)
  assert.notEqual(suds.words[1], '')
  assert.ok(game.clean.look.pitch > 0.5, 'he looks up at the ceiling')
  until('wakes')
  assert.equal(now.day, 5)
  pass(0.1)
  assert.deepEqual([suds.words[0], suds.kind], ['Day 5', 'morning'])
  until('gets up')
  assert.equal(trips.now, null)
  assert.ok(Math.abs(game.clean.look.pitch) < 0.1)
  assert.equal(did.filter((each) => each === 'sleeps').length, 1)
  assert.equal(did.filter((each) => each === 'snore').length, 2)
})

test('with friends around it only gets morning once everybody is in bed', () => {
  const { did, pass, suds, trips, until } = start({ friends: 1 })
  assert.equal(trips.morning(), false, 'he is not even in bed')
  trips.goToBed()
  assert.ok(did.includes('bed true'))
  pass(20)
  assert.ok(trips.waiting)
  assert.ok(!did.includes('sleeps') && !did.includes('wakes'))
  assert.equal(trips.morning(), true)
  until('wakes')
  assert.equal(trips.waiting, false)
  until('gets up')
  assert.equal(suds.kind, 'morning')
})

test('or he gets up again, because somebody is still busy', () => {
  const { did, pass, suds, trips } = start({ friends: 1 })
  trips.goToBed()
  pass(6)
  trips.getUp()
  assert.equal(trips.now, null)
  assert.equal(suds.amount, 0)
  assert.deepEqual(did.slice(-2), ['bed false', 'gets up'])
})

test('every place has a name to use in a sentence', () => {
  assert.equal(placeName('room'), 'the laundromat')
  assert.equal(placeName('town'), 'Muckingham')
  assert.equal(placeName('nowhere'), 'the laundromat')
})

test('every door says where it goes, and which one is home depends on how far he is', () => {
  const nobody = {}
  const grown = { family: 'done' }
  assert.equal(doorWords('town', { at: 'room', jobs: nobody }), 'go out into town')
  assert.equal(doorWords('room', { at: 'town', jobs: nobody }), 'go home')
  assert.equal(doorWords('shop', { at: 'town', jobs: nobody }), "go into Sir Plus's shop")
  const lives = [doorWords('room', { at: 'town', jobs: grown }), doorWords('family', { at: 'town', jobs: grown })]
  assert.deepEqual(lives, ['go to the laundromat', 'go home'])
  assert.notEqual(doorWords('aquarium', { at: 'floorunder', jobs: nobody }), doorWords('floorunder', { at: 'aquarium', jobs: nobody }))
})
