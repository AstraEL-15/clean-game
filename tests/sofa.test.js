// A sofa somebody has to carry. She's alive, she's soft, and she's as long as two people.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { LONG, createSofa, opens } from '../src/sofa.js'
import { HER_HOUSE } from '../src/herhouse.js'

const STEP = 1 / 30
const lies = { a: [-2, 0], b: [-2 + LONG, 0] }
const goal = { x: 8, z: 0, radius: 1.5 }
const sofa = (more) => createSofa({ lies, goal, ...more })
const long = ({ a, b }) => Math.hypot(a[0] - b[0], a[1] - b[1])
// Everybody walks in a straight line to where they're told: { who: [x, z] }. Says what happened.
function walk(it, from, to, pace = 1.2) {
  const at = structuredClone(from)
  const events = []
  const most = Math.max(...Object.keys(to).map((who) => Math.hypot(to[who][0] - from[who][0], to[who][1] - from[who][1])))
  for (let t = 0; t <= most / pace + STEP; t += STEP) {
    for (const [who, [x, z]] of Object.entries(to)) {
      const [dx, dz] = [x - at[who][0], z - at[who][1]]
      const far = Math.hypot(dx, dz)
      const step = Math.min(far, pace * STEP)
      if (far > 0) at[who] = [at[who][0] + (dx / far) * step, at[who][1] + (dz / far) * step]
      it.at(who, ...at[who])
    }
    events.push(...it.pass(STEP))
  }
  return { at, events: events.map(({ type }) => type) }
}

test('two of them each take an end, and she hangs in between', () => {
  const it = sofa()
  assert.equal(it.take('ellie', 0), true)
  assert.equal(it.take('sam', 0), false, 'that end is taken')
  assert.equal(it.take('sam', 1), true)
  walk(it, { ellie: [-2.85, 0], sam: [0.75, 0] }, { ellie: [1.4, 3], sam: [5, 3] })
  const { a, b } = it.now()
  assert.ok(Math.abs(long(it.now()) - LONG) < 0.35, `${long(it.now())} long`)
  assert.ok(a[0] > 1.4 && b[0] < 5 && Math.abs(a[1] - 3) < 0.1 && Math.abs(b[1] - 3) < 0.1, 'between the two of them')
})

test('alone he can drag her by one end, and the other end goes where he went', () => {
  const it = sofa()
  it.take('sam', 1)
  const { at } = walk(it, { sam: [0.75, 0] }, { sam: [4, 0] })
  walk(it, at, { sam: [4, 4] })
  const { a, b } = it.now()
  assert.ok(b[1] > 3 && Math.abs(a[0] - 4) < 0.6, 'around the corner, not through it')
  assert.ok(long(it.now()) <= LONG + 0.05)
})

test('through every door between her living room and the lawn, the end behind only goes where somebody walked', () => {
  const it = createSofa({ lies: { a: [-1.9, -2.2], b: [0, -2.2] }, goal })
  it.take('sam', 1)
  const way = [[0.6, -1.9], [0.9, 0.5], [0.9, 4], [4, 4], [7, 4]]
  let at = { sam: way[0] }
  for (const spot of way.slice(1)) {
    ;({ at } = walk(it, at, { sam: spot }))
    const { a } = it.now()
    assert.ok(opens(HER_HOUSE)(...a), `${a} is no wall`)
  }
  assert.ok(it.now().a[0] > 4, 'all of her is outside')
})

test('whoever runs ahead makes her tip over, and then nobody has her', () => {
  const it = sofa()
  it.take('ellie', 0)
  it.take('sam', 1)
  walk(it, { ellie: [-2.85, 0], sam: [0.75, 0] }, { ellie: [-2.85, 0], sam: [1.3, 0] })
  assert.equal(it.tugs('ellie').hard > 0, true, 'first she pulls')
  const { events } = walk(it, { ellie: [-2.85, 0], sam: [1.3, 0] }, { ellie: [-2.85, 0], sam: [4, 0] })
  assert.equal(events.filter((type) => type === 'tips').length, 1)
  assert.deepEqual([it.holds('ellie'), it.holds('sam')], [null, null])
  assert.ok(Math.abs(long(it.now()) - LONG) < 0.05, 'and she is in one piece again')
})

test('one of them letting go leaves the other one dragging', () => {
  const it = sofa()
  it.take('ellie', 0)
  it.take('sam', 1)
  it.letGo('ellie')
  const { events } = walk(it, { sam: [0.75, 0] }, { sam: [3, 0] })
  assert.deepEqual(events, [])
  assert.equal(it.holds('sam'), 1)
  assert.ok(it.now().a[0] > 0)
})

test('carrying together is lighter and quicker than dragging her alone', () => {
  const it = sofa()
  assert.deepEqual([it.load('sam'), it.pace('sam')], [0, 1])
  it.take('sam', 1)
  const alone = [it.load('sam'), it.pace('sam')]
  it.take('ellie', 0)
  assert.ok(it.load('sam') < alone[0] / 2 && it.pace('sam') > alone[1] * 1.5)
})

test('she\'s there once all of her is, and that\'s news only once', () => {
  const it = sofa()
  it.take('ellie', 0)
  it.take('sam', 1)
  const { at, events } = walk(it, { ellie: [-2.85, 0], sam: [0.75, 0] }, { ellie: [6.5, 0], sam: [9.6, 0] })
  assert.deepEqual(events, ['arrives'])
  assert.deepEqual(walk(it, at, { ellie: [6.6, 0], sam: [9.7, 0] }).events, [])
})

test('she stays where she was put, also in a save, and nonsense in a save puts her back home', () => {
  const it = sofa()
  it.take('sam', 1)
  walk(it, { sam: [0.75, 0] }, { sam: [3, 2] })
  const saved = JSON.parse(JSON.stringify(it.save()))
  assert.deepEqual(sofa({ saved }).now().b.map(Math.round), it.now().b.map(Math.round))
  assert.equal(sofa({ saved }).holds('sam'), null)
  for (const saved of [null, 7, { a: [1], b: 'x' }, { a: [1, 2], b: [NaN, 3] }, { a: [0, 0], b: [50, 50] }]) assert.deepEqual(sofa({ saved }).now().a, lies.a)
})

test('with one of them already around the corner, her middle stays in the doorway instead of in the wall', () => {
  const open = opens(HER_HOUSE)
  assert.equal(open(0.2, 2.8), false, 'there is a wall next to the door')
  assert.equal(open(0.9, 2.8), true, 'and none in it')
  const it = createSofa({ lies: { a: [0.9, 0.3], b: [0.9, 0.3 + LONG] }, goal, open })
  it.take('ellie', 0)
  it.take('sam', 1)
  // Sam goes on into the hallway and turns left, and Ellie comes after through the door.
  walk(it, { ellie: [0.9, -0.3], sam: [0.9, 2.8] }, { ellie: [0.9, 0.9], sam: [0.9, 3.9] })
  for (let x = 0.9; x > -1.3; x -= 0.1) {
    walk(it, { ellie: [0.9, 0.9 + (0.9 - x) * 0.6], sam: [x + 0.1, 3.9] }, { ellie: [0.9, 0.9 + (0.95 - x) * 0.6], sam: [x, 3.9] })
    const { middle } = it.now()
    assert.ok(open(...middle), `${middle} is no wall`)
  }
  assert.equal(it.carried(), 2, 'and nobody had to let go')
})

test('at another computer she only tips or arrives when they say so there', () => {
  const it = sofa()
  it.take('ellie', 0)
  it.take('sam', 1)
  it.at('ellie', -2.6, 0)
  it.at('sam', 5, 0)
  for (let i = 0; i < 60; i++) assert.deepEqual(it.pass(STEP, { decides: false }), [])
  assert.equal(it.carried(), 2)
  it.tip()
  assert.equal(it.carried(), 0)
})

test('somebody who only hangs on goes where the other one went, and it\'s as light as with two', () => {
  const it = sofa()
  it.take('sam', 1)
  it.take('smidge', 0) // nobody ever says where he stands
  const { at, events } = walk(it, { sam: [0.75, 0] }, { sam: [4, 0] })
  walk(it, at, { sam: [4, 6] })
  const { a } = it.now()
  assert.ok(Math.abs(a[0] - 4) < 0.6 && a[1] > 1, `${a}`)
  assert.ok(it.load('sam') < 0.4 && it.pace('sam') > 0.8)
  assert.deepEqual(events, [], 'nobody can run away from him')
})
