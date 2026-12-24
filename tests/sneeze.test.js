// Clean's nose, and what comes out of it. And what he sings.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'
import { createSneezes, inTheWayOf } from '../src/sneeze.js'
import { randomFrom } from '../src/messes.js'

// Plays for a while and says when he had to sneeze, in seconds.
const play = (seconds, { seed = 1, ...how } = {}) => {
  const nose = createSneezes({ random: randomFrom(seed) })
  const when = []
  for (let t = 0; t < seconds; t += 0.1) if (nose.pass(0.1, { may: true, ...how })) when.push(t)
  return when
}

test('he sneezes by himself now and then, but never often and never right away', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const when = play(3600, { seed })
    assert.ok(when.length >= 6 && when.length <= 18, `seed ${seed}: ${when.length} times in an hour`)
    assert.ok(when[0] > 120, 'not before he has looked around')
    assert.ok(when.every((t, i) => !i || t - when[i - 1] > 180), 'minutes apart')
  }
})

test('it waits for a good moment', () => {
  assert.deepEqual(play(3600, { may: false }), [])
  const nose = createSneezes({ random: randomFrom(3) })
  for (let t = 0; t < 900; t++) assert.equal(nose.pass(1, { may: false }), false)
  assert.equal(nose.pass(0.1, { may: true }), true)
  assert.equal(nose.pass(0.1, { may: true }), false, 'only once')
})

test('feathers make it a lot more likely', () => {
  const [plain, feathery] = [false, true].map((feathers) => [1, 2, 3, 4].flatMap((seed) => play(3600, { seed, feathers })).length)
  assert.ok(feathery > plain * 3, `${feathery} with a duster in his hand, ${plain} without`)
  assert.ok(play(3600, { feathers: true }).every((t, i, all) => !i || t - all[i - 1] > 40), 'and still not all the time')
})

test('with a feather he can bring one on himself, but then his nose needs a break', () => {
  const nose = createSneezes({ random: randomFrom(2) })
  assert.equal(nose.tickle(), true)
  assert.equal(nose.tickle(), false, 'not another one straight away')
  let waited = 0
  for (; !nose.tickle(); waited++) nose.pass(1, { may: false })
  assert.ok(waited >= 15 && waited <= 40, `${waited} seconds`)
})

const table = { id: 'table', width: 2, height: 2, dirt: () => 1 }
const jam = { ...table, sticky: () => true }
const game = (surfaces = [table], more = {}) => createSession({ surfaces, things: [], practice: 99, ...more })
const wipe = (session, [x, y], surface = 'table') => {
  session.stroke({ surface, tool: 'rag', from: [x, y], to: [x, y], dt: 2 })
  return session.dirtAt(surface, x, y)
}

test('a sneeze soaps everything in front of him, so sticky things come right off', () => {
  const session = game([jam])
  assert.equal(session.sneeze('table', [1, 1], 0.7), true)
  for (const spot of [[1, 1], [1.5, 1], [1, 0.5]]) assert.ok(session.foamAt('table', ...spot) >= 0.3, `soap at ${spot}`)
  assert.equal(session.foamAt('table', 0.1, 0.1), 0, 'but not behind him')
  assert.equal(wipe(session, [1.5, 1]), 0)
  assert.equal(wipe(session, [0.1, 0.1]), 1)
})

test('a sneeze is harmless: it costs nothing, picks nothing and only lands where soap is any use', () => {
  const problems = [{ id: 'attic', house: 'aunt', pays: 25, tasks: ['later'] }]
  const carpet = { ...table, id: 'carpet', mess: 'crumbs' }
  const session = game([table, carpet, { ...table, id: 'later', problem: 'attic' }], { problems, job: { id: 'aunt', pays: 45, lends: [], tasks: ['table'] }, pockets: { jobs: { aunt: 'done' } } })
  const before = [session.soap().left, session.cleanliness('table')]
  assert.equal(session.sneeze('table', [1, 1], 0.7), true)
  assert.equal(session.sneeze('carpet', [1, 1], 0.7), false)
  assert.equal(session.foamAt('carpet', 1, 1), 0)
  assert.equal(session.sneeze('later', [1, 1], 0.7), true)
  assert.equal(session.chosen(), null, 'that was not a decision')
  assert.equal(session.sneeze('no such thing', [1, 1], 0.7), false)
  assert.deepEqual([session.soap().left, session.cleanliness('table')], before)
  assert.deepEqual(session.takeEvents(), [])
})

test('under water, a sneeze goes on scrubbing by itself', () => {
  const room = { bounds: { minX: -2, maxX: 2, minZ: -2, maxZ: 2, height: 3 }, solids: [], basket: { x: 1.5, z: 1.5, radius: 0.3, rim: 0.5 }, water: true }
  const session = game([table], { room })
  session.sneeze('table', [1, 1], 0.7)
  for (let i = 0; i < 240; i++) session.pass(1 / 60)
  assert.ok(session.dirtAt('table', 1, 1) < 0.6, `${session.dirtAt('table', 1, 1)}`)
  assert.equal(session.dirtAt('table', 0.1, 0.1), 1)
})

// Who's in the way of a sneeze. Clean stands at 0, looks along -z, and his nose is at 1.4.
const NOSE = { from: { x: 0, y: 1.4, z: 0 }, way: { x: 0, y: 0, z: -1 }, reach: 4, wide: 0.6 }
const at = (name, x, y, z) => ({ name, center: { x, y, z } })

test('a sneeze gets whoever is in front of him and near enough, the nearest one first', () => {
  const crowd = [at('far', 0, 1, -9), at('second', 0.5, 1, -3), at('behind', 0, 1, 2), at('first', 0, 1.2, -1.5), at('beside', 3, 1.4, -0.5)]
  assert.deepEqual(inTheWayOf(crowd, NOSE).map(({ name }) => name), ['first', 'second'])
})

test('nobody has moved after a sneeze: a bin he sneezed at can still be emptied into', () => {
  const crowd = [at('bin', 2, 0.52, -0.8), at('behind', 0, 1, 2)]
  inTheWayOf(crowd, NOSE)
  assert.deepEqual(crowd, [at('bin', 2, 0.52, -0.8), at('behind', 0, 1, 2)])
})
