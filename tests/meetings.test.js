// Bumping into neighbors: who, where, and what it's good for.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'
import { SCENES, PERSONS } from '../src/meetings.js'
import { FILLERS, PLACES, doorstep, ground, standsAt, onRunway, STANDS } from '../src/townmap.js'
import { oddPlace } from '../src/oddplaces.js'
import { CHATTER, PARCELS } from '../src/neighborlines.js'
import { NEIGHBORS } from '../src/townlines.js'

// The same rolls every time.
const dice = (seed) => {
  let n = seed * 7919 + 17
  return () => (n = (n * 16807) % 2147483647) / 2147483647
}
const town = (pockets = {}, random = dice(1)) => createSession({ surfaces: [], things: [], tools: [], pockets: { jobs: { germaphobe: 'done' }, ...pockets }, random })
const EVERYWHERE = { goal: 'floorunder', knows: { family: true, shop: true }, place: (kind, not) => ({ x: (not?.x ?? 0) + 20, z: 0, turn: 0 }) }
const trips = (session, many, about = EVERYWHERE) => Array.from({ length: many }, () => {
  const met = session.outing(about)
  return { ...met, got: session.meet() }
})

test('every trip there is somebody, never the same person twice in a row, and sooner or later everybody', () => {
  const all = trips(town(), 60)
  all.forEach(({ who }, i) => assert.ok(who && who !== all[i - 1]?.who, `trip ${i}`))
  assert.deepEqual([...new Set(all.map(({ who }) => who))].sort(), Object.keys(PERSONS).sort())
  assert.deepEqual([...new Set(all.map(({ id }) => id))].sort(), SCENES.map(({ id }) => id).sort())
})

test('somebody you meet again is up to something else', () => {
  const all = trips(town(), 60)
  for (const person of Object.keys(PERSONS)) {
    const theirs = all.filter(({ who }) => who === person).map(({ id }) => id)
    if (SCENES.filter(({ who }) => who === person).length > 1) theirs.forEach((id, i) => assert.notEqual(id, theirs[i - 1], person))
  }
})

test('every meeting gives a snack, a tip, gossip or a job, and never the same kind twice in a row', () => {
  const session = town()
  const kinds = []
  for (let i = 0; i < 40; i++) {
    session.outing(EVERYWHERE)
    const before = [session.money(), Object.values(session.pocket()).reduce((a, b) => a + b, 0), Boolean(session.errand())]
    const { kind, treat, amount, line } = session.meet()
    const after = [session.money(), Object.values(session.pocket()).reduce((a, b) => a + b, 0), Boolean(session.errand())]
    assert.ok(['snack', 'tip', 'gossip', 'job'].includes(kind))
    assert.ok(Number.isInteger(line))
    if (kind === 'snack') assert.ok(treat && after[1] === before[1] + 1)
    if (kind === 'tip') assert.ok(amount > 0 && after[0] === before[0] + amount)
    if (kind === 'job') {
      assert.ok(!before[2] && after[2])
      session.deliver(session.errand().to)
    }
    assert.notEqual(kind, kinds.at(-1))
    kinds.push(kind)
  }
  assert.deepEqual([...new Set(kinds)].sort(), ['gossip', 'job', 'snack', 'tip'])
})

test('nobody is out in the street when they should be home waiting for him, or when he has never met them at home', () => {
  const all = (about, pockets) => new Set(trips(town(pockets), 40, { ...EVERYWHERE, ...about }).map(({ who }) => who))
  const toHer = all({ goal: 'germaphobe' })
  assert.ok(!toHer.has('germaphobe') && !toHer.has('cornelius'))
  const home = all({ goal: 'family' })
  assert.ok(!home.has('lemom') && !home.has('soda'))
  assert.ok(!all({ goal: 'shop' }).has('sirplus'))
  assert.ok(!all({ goal: 'septic' }).has('septic'))
  assert.ok(!all({ goal: 'slasher' }).has('slasher'))
  const strangers = all({ knows: {} }, { jobs: {} })
  assert.deepEqual([...strangers].sort(), ['septic', 'slasher'])
})

test('nobody is out in the street if he just left them at home', () => {
  const from = (id) => new Set(trips(town(), 40, { ...EVERYWHERE, from: id }).map(({ who }) => who))
  assert.ok(!from('germaphobe').has('germaphobe') && !from('germaphobe').has('cornelius'))
  assert.ok(!from('family').has('lemom') && !from('family').has('soda'))
  assert.ok(from('family').has('germaphobe'))
})

test('a parcel is for somebody on his way, if anybody lives there', () => {
  const session = town()
  const doors = new Set()
  for (let i = 0; i < 40; i++) {
    session.outing({ ...EVERYWHERE, along: ['soap', 'book', 'tin'] })
    session.meet()
    if (session.errand()) (doors.add(session.errand().to), session.deliver(session.errand().to))
  }
  assert.deepEqual([...doors].sort(), ['book', 'soap', 'tin'])
})

test('a meeting only counts once, also after closing the game in the middle of it', () => {
  const session = town()
  const first = session.outing(EVERYWHERE)
  const later = town(session.pockets())
  assert.deepEqual(later.meeting(), first)
  assert.ok(later.meet())
  assert.equal(later.meet(), null)
  assert.equal(town(later.pockets()).meet(), null)
  assert.equal(town(later.pockets()).meeting().had, true)
})

test('a parcel stays his until he brings it to the right door, and then it pays once', () => {
  const session = town()
  while (!session.errand()) (session.outing(EVERYWHERE), session.meet())
  const { to, from, pays } = session.errand()
  assert.ok(PERSONS[from])
  assert.ok(FILLERS.some(({ who }) => who === to))
  assert.equal(pays, 5)
  const later = town(session.pockets())
  assert.deepEqual(later.errand(), session.errand())
  const before = later.money()
  assert.equal(later.deliver('somebody else'), 0)
  for (let i = 0; i < 12; i++) assert.notEqual((later.outing(EVERYWHERE), later.meet()).kind, 'job') // his hands are full
  const now = later.money()
  assert.ok(now >= before)
  assert.equal(later.deliver(to), 5)
  assert.equal(later.money(), now + 5)
  assert.equal(later.deliver(to), 0)
  assert.equal(later.errand(), null)
})

test('nobody anywhere to put somebody? Then he walks alone, and nothing breaks', () => {
  const session = town()
  assert.equal(session.outing({ ...EVERYWHERE, place: () => null }), null)
  assert.equal(session.meeting(), null)
  assert.equal(session.meet(), null)
})

test('a damaged save never crashes it', () => {
  for (const out of [null, 7, 'x', [], { now: 3 }, { now: { id: 'nobody' } }, { now: { id: SCENES[0].id, at: { x: 'far' } } }, { errand: { to: 'nowhere' } }, { errand: 5, seen: 3, trip: 'x' }, { now: { id: 'toString' }, said: { a: null } }]) {
    const session = town({ out })
    assert.equal(session.meeting(), null)
    assert.equal(session.errand(), null)
    assert.ok(session.outing(EVERYWHERE))
    assert.ok(session.meet())
  }
})

// --- Where ---

const HOMES = ['room', 'family', 'germaphobe', 'shop']
const ways = HOMES.flatMap((from) => [...HOMES, 'floorunder', 'septic', 'slasher', 'market', null].filter((to) => to !== from).map((to) => ({ from, to })))

test('there is an odd place for everybody on every way through town: on dry land, out of the way, and never right at a door', () => {
  const none = []
  for (const way of ways) {
    let found = 0
    for (const { id, spot } of SCENES) for (const seed of [1, 2, 3]) {
      const at = oddPlace(spot, way, dice(seed * 31))
      if (!at) continue
      found++
      const what = `${id} from ${way.from} to ${way.to} at ${at.x.toFixed(1)}, ${at.z.toFixed(1)}`
      assert.ok(standsAt(at), what)
      assert.ok(!onRunway(at.x, at.z, 0.4), what)
      assert.ok(Number.isFinite(at.turn) && Number.isFinite(ground(at.x, at.z)), what)
      for (const place of Object.keys(PLACES)) assert.ok(Math.hypot(doorstep(place).x - at.x, doorstep(place).z - at.z) > 4, `${what}, at the door of ${place}`)
      for (const each of Object.values(STANDS)) assert.ok(Math.hypot(each.x - at.x, each.z - at.z) > 1.6, what)
    }
    if (found < 6) none.push(`${way.from} to ${way.to}: ${found}`)
  }
  assert.deepEqual(none, [])
})

test('it is a different place every time', () => {
  const session = town({}, dice(9))
  const roll = dice(4)
  let last = null
  for (let i = 0; i < 25; i++) {
    const { at } = session.outing({ ...EVERYWHERE, place: (kind, not) => oddPlace(kind, { from: 'family', to: 'floorunder', not }, roll) })
    if (last) assert.ok(Math.hypot(at.x - last.x, at.z - last.z) > 6, `trip ${i}`)
    last = at
  }
})

// --- What they say ---

test('everybody has something to say about everything they do and give', () => {
  for (const [who, { gives }] of Object.entries(PERSONS)) {
    const said = CHATTER[who]
    assert.ok(said, who)
    for (const { id } of SCENES.filter((scene) => scene.who === who)) assert.ok(said.scenes[id]?.calls && said.scenes[id].says.length >= 1 && said.scenes[id].bye, `${who} ${id}`)
    for (const kind of ['snack', 'tip', 'gossip', 'job']) assert.ok(said[kind]?.length >= (kind === 'job' || kind === 'snack' ? 1 : 3), `${who} ${kind}`)
    assert.ok(gives.snack && gives.tip > 0, who)
  }
})

test('everybody who can get a parcel has something to say about it, through a closed door', () => {
  const doors = FILLERS.filter(({ who }) => who).map(({ who }) => who)
  for (const who of doors) assert.ok(PARCELS[who]?.length <= 150 && NEIGHBORS[who].name, who)
  for (const [who, { job }] of Object.entries(CHATTER)) for (const line of job) assert.ok(line.includes('{to}'), who)
})

test('nobody talks for too long', () => {
  for (const [who, said] of Object.entries(CHATTER)) {
    const lines = [...said.snack, ...said.tip, ...said.gossip, ...said.job, ...Object.values(said.scenes).flatMap(({ calls, says, bye }) => [calls, ...says, bye])]
    for (const line of lines) assert.ok(typeof line === 'string' && line.length <= 150, `${who}: ${line}`)
  }
})
