// Somebody who lives in her own house: she has things to do, gets there by herself, and is never in your way.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HER_HABITS, HER_HOUSE, HER_SIZE } from '../src/herhouse.js'
import { createLife } from '../src/life.js'
import { randomFrom } from '../src/messes.js'
import { createPaths } from '../src/paths.js'

const NOBODY = { x: 99, y: 0, z: 99 }
const STEP = 1 / 30
const paths = createPaths(HER_HOUSE, HER_SIZE)
const atHome = (seed = 1) => createLife(HER_HOUSE, { habits: HER_HABITS, random: randomFrom(seed), paths })
// Lives for a while. each: sees her after every bit of time, and may stop it by returning true.
function live(life, seconds, visitor = NOBODY, each = () => {}, more = {}) {
  const events = []
  for (let t = 0; t < seconds; t += STEP) {
    const happened = life.update(STEP, { visitor: typeof visitor === 'function' ? visitor(t) : visitor, ...more })
    events.push(...happened)
    if (each(life, t, happened)) break
  }
  return events
}
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

test('left alone, she does at least six different things in five different rooms', () => {
  const life = atHome()
  const did = new Set()
  const rooms = new Set()
  live(life, 700, NOBODY, ({ at }, t, events) => events.filter(({ type }) => type === 'starts').forEach(({ habit }) => {
    did.add(habit)
    rooms.add(HER_HOUSE.roomAt(at.x, at.z, at.y))
  }))
  assert.ok(did.size >= 6, `only ${[...did]}`)
  assert.ok(rooms.size >= 5, `only ${[...rooms]}`)
  assert.ok(rooms.has('bedroom') && rooms.has('kitchen'), 'upstairs and downstairs')
})

test('the order changes, and she never does the same thing twice in a row', () => {
  const orders = [1, 2, 3].map((seed) => live(atHome(seed), 900).filter(({ type }) => type === 'starts').map(({ habit }) => habit))
  for (const order of orders) {
    assert.ok(order.length > HER_HABITS.length + 3, `only ${order.length} things`)
    order.forEach((habit, i) => assert.notEqual(habit, order[i - 1]))
    const n = HER_HABITS.length
    assert.notDeepEqual(order.slice(0, 5), order.slice(n, n + 5))
  }
  assert.notDeepEqual(orders[0].slice(0, 5), orders[1].slice(0, 5))
})

test('she never goes through a wall or a piece of furniture, and never jumps', () => {
  const life = atHome(4)
  let last = { ...life.at }
  live(life, 900, NOBODY, ({ at }) => {
    const room = HER_HOUSE.roomAt(at.x, at.z, at.y)
    assert.ok(room, `outside the house at ${at.x}, ${at.z}`)
    const hit = HER_HOUSE.blocks(at.y).find((it) => at.x > it.minX - 0.15 && at.x < it.maxX + 0.15 && at.z > it.minZ - 0.15 && at.z < it.maxZ + 0.15)
    assert.equal(hit, undefined, `in something at ${at.x.toFixed(2)}, ${at.y.toFixed(2)}, ${at.z.toFixed(2)}`)
    assert.ok(flat(at, last) < 0.12 && Math.abs(at.y - last.y) < 0.2, 'a jump')
    last = { ...at }
  })
})

test('she can get from any of her spots to any other', () => {
  for (const { id: from } of HER_HABITS) {
    for (const { id: to } of HER_HABITS) {
      const life = atHome()
      life.settle(from)
      const events = live(life, 60, NOBODY, (_, t, happened) => happened.some(({ type, habit }) => type === 'starts' && habit === to), { stay: to })
      assert.ok(from === to || events.some(({ type, habit }) => type === 'starts' && habit === to), `never got from ${from} to ${to}`)
    }
  }
})

test('she stops for a visitor who comes close, then goes back to what she was doing', () => {
  const life = atHome(2)
  life.settle('cook')
  live(life, 1)
  const { x, y, z } = life.at
  const events = live(life, 3, { x: x + 1.4, y, z: z - 0.8 })
  assert.deepEqual(events.map(({ type, habit }) => [type, habit]), [['meets', 'cook']])
  assert.equal(life.chatting, true)
  const later = live(life, 12, { x: x + 1.4, y, z: z - 0.8 })
  assert.ok(later.some(({ type }) => type === 'goes on'))
  assert.equal(life.chatting, false)
  assert.equal(life.doing, 'cook')
})

test('she also stops halfway to somewhere, and still gets there', () => {
  const life = atHome(3)
  life.settle('count')
  live(life, 2.5, NOBODY, () => {}, { stay: 'cook' })
  const met = live(life, 4, () => ({ x: life.at.x + 1.3, y: life.at.y, z: life.at.z + 0.6 }), () => {}, { stay: 'cook' })
  assert.ok(met.some(({ type }) => type === 'meets'))
  const events = live(life, 60, NOBODY, () => {}, { stay: 'cook' })
  assert.ok(events.some(({ type, habit }) => type === 'starts' && habit === 'cook'))
})

test('she does not stop again right away for somebody who stays around', () => {
  const life = atHome(2)
  life.settle('cook')
  const near = () => ({ x: life.at.x + 1.6, y: life.at.y, z: life.at.z - 0.6 })
  const met = live(life, 14, near).filter(({ type }) => type === 'meets')
  assert.equal(met.length, 1)
})

test('she holds still for as long as he talks to her or wipes her', () => {
  const life = atHome(5)
  life.settle('count')
  const { x, z } = life.at
  live(life, 90, { x: x - 1.5, y: 0, z: z + 1 }, ({ at }) => assert.ok(Math.hypot(at.x - x, at.z - z) < 0.01), { held: true })
})

test('somebody downstairs is not close, even right under her', () => {
  const life = atHome(2)
  life.settle('nap')
  const { x, z } = life.at
  assert.deepEqual(live(life, 3, { x, y: 0, z }).filter(({ type }) => type === 'meets'), [])
})

test('walk into her and she rolls aside, or floats up to let you under', () => {
  for (const { id } of HER_HABITS) {
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const life = atHome()
      life.settle(id)
      const from = { x: life.at.x - dx * 1.6, z: life.at.z - dz * 1.6 }
      // Straight at where she was, at walking speed, and out on the other side.
      live(life, 2.2, (t) => ({ x: from.x + dx * 1.6 * t, y: life.at.y, z: from.z + dz * 1.6 * t }), ({ at, lift }, t) => {
        const away = Math.hypot(at.x - (from.x + dx * 1.6 * t), at.z - (from.z + dz * 1.6 * t))
        if (t > 0.7) assert.ok(away > 0.55 || lift > 0.6, `in his face at ${id}: ${away.toFixed(2)} away, ${lift.toFixed(2)} up`)
      })
      assert.ok(HER_HOUSE.roomAt(life.at.x, life.at.z, life.at.y), 'still in the house')
      const events = live(life, 120, NOBODY)
      assert.ok(events.some(({ type }) => type === 'starts'), `stuck after a push at ${id}`)
    }
  }
})

test('she comes back down once nobody is under her', () => {
  const life = atHome()
  life.settle('cook')
  live(life, 2, () => ({ ...life.at, z: life.at.z - 0.3 })) // cornered
  assert.ok(life.lift > 0.6)
  live(life, 4)
  assert.ok(life.lift < 0.05)
})

test('somebody lying down does not jump up for whoever walks past the bed', () => {
  const life = atHome()
  life.settle('nap')
  const { x, y, z } = life.at
  const events = live(life, 4, { x: x + 0.1, y, z: z + 0.1 }, ({ at, lift }) => {
    assert.equal(lift, 0, 'up in the air')
    assert.ok(flat(at, { x, z }) < 0.01, 'pushed out of bed')
  }, { seated: true })
  assert.ok(events.some(({ type }) => type === 'meets'), 'but still says hello')
})

test('she does not turn away from somebody who is wiping her', () => {
  const life = atHome(5)
  life.settle('count')
  const { yaw } = life
  const { x, z } = life.at
  live(life, 4, (t) => ({ x: x + Math.cos(t) * 1.3, y: 0, z: z + Math.sin(t) * 1.3 }), () => assert.equal(life.yaw, yaw), { held: true })
})

test('even while he wipes her, she gives way when he walks on', () => {
  const life = atHome(5)
  life.settle('cook')
  const { x, z } = life.at
  live(life, 2.5, (t) => ({ x: x - 1.6 + 1.4 * t, y: 0, z }), ({ at, lift }, t) => {
    const away = Math.hypot(at.x - (x - 1.6 + 1.4 * t), at.z - z)
    if (t > 0.9) assert.ok(away > 0.55 || lift > 0.6, `in his face: ${away.toFixed(2)} away, ${lift.toFixed(2)} up`)
  }, { held: true })
})

test('it is known how far along she is, and that stands still while they talk', () => {
  const life = atHome(2)
  life.settle('cook')
  assert.equal(life.spent, 0)
  live(life, 4)
  assert.ok(Math.abs(life.spent - 4) < 0.1)
  assert.ok(life.left > 5)
  const { spent } = life
  live(life, 3, { x: life.at.x + 1.4, y: 0, z: life.at.z - 0.8 })
  assert.ok(life.spent - spent < 0.1)
})

test('she carries on with it while she holds still, and never leaves halfway through a wipe', () => {
  const life = atHome(2)
  life.settle('cook')
  const { x, z } = life.at
  const events = live(life, 60, { x: x + 1.8, y: 0, z: z - 1.4 }, () => {}, { held: true })
  assert.ok(life.spent > 20)
  assert.ok(life.left > 0)
  assert.deepEqual(events, [])
})

test('somebody who stands in her way gets floated over, wherever he stands', () => {
  // Along the whole way from her corner to her bed, one spot at a time.
  const way = []
  const scout = atHome()
  scout.settle('count')
  live(scout, 40, NOBODY, ({ at }) => { way.push({ ...at }) }, { stay: 'nap' })
  const spots = []
  for (const at of way) if (!spots.length || Math.hypot(at.x - spots.at(-1).x, at.z - spots.at(-1).z) > 0.7) spots.push(at)
  assert.ok(spots.length > 12)
  for (const visitor of spots) {
    const life = atHome()
    life.settle('count')
    const events = live(life, 50, visitor, (_, t, happened) => happened.some(({ type, habit }) => type === 'starts' && habit === 'nap'), { stay: 'nap' })
    assert.ok(events.some(({ type, habit }) => type === 'starts' && habit === 'nap'), `never got past somebody at ${visitor.x.toFixed(2)}, ${visitor.y.toFixed(2)}, ${visitor.z.toFixed(2)}`)
  }
})

test('she keeps away from a habit while somebody else is using it, and leaves if she was at it', () => {
  const life = atHome(3)
  live(life, 600, NOBODY, () => life.doing === 'cook' && life.arrived)
  assert.equal(life.doing, 'cook')
  const started = live(life, 900, NOBODY, () => {}, { avoid: ['cook'] }).filter(({ type }) => type === 'starts').map(({ habit }) => habit)
  assert.equal(started.includes('cook'), false)
  assert.notEqual(life.doing, 'cook')
  assert.ok(new Set(started).size >= 6, `only ${[...new Set(started)]}`)
})

const OUTDOORS = HER_HABITS.filter(({ by }) => by).map(({ id }) => id)
test('she goes outside by the front door and all the way around, without bumping into anything, and comes back the same way', () => {
  assert.ok(OUTDOORS.length >= 3)
  for (const habit of OUTDOORS) {
    const life = atHome(6)
    life.settle('cook')
    let last = { ...life.at }
    const been = new Set()
    const watch = ({ at }) => {
      const room = HER_HOUSE.roomAt(at.x, at.z, at.y)
      been.add(room)
      const hit = HER_HOUSE.blocks(at.y).find((it) => at.x > it.minX - 0.2 && at.x < it.maxX + 0.2 && at.z > it.minZ - 0.2 && at.z < it.maxZ + 0.2)
      if (room === 'outside') assert.equal(hit, undefined, `in something at ${at.x.toFixed(2)}, ${at.z.toFixed(2)}`)
      assert.ok(flat(at, last) < 0.12, 'a jump')
      last = { ...at }
    }
    live(life, 60, NOBODY, watch, { stay: habit })
    assert.equal(life.doing, habit)
    assert.ok(life.there && life.outdoors, habit)
    assert.ok(been.has('hallway') && been.has('outside'))
    assert.ok(life.room > 0.9, 'there is plenty of room out there')
    live(life, 60, NOBODY, watch, { stay: 'cook' })
    assert.ok(life.there && !life.outdoors)
    assert.equal(HER_HOUSE.roomAt(life.at.x, life.at.z, 0), 'kitchen')
  }
})

test('halfway around the house she can still change her mind', () => {
  const life = atHome()
  life.settle('brave')
  live(life, 60, NOBODY, ({ at }) => at.z > 9, { stay: OUTDOORS[0] })
  assert.ok(life.outdoors && !life.arrived)
  live(life, 40, NOBODY, () => {}, { stay: 'count' })
  assert.ok(life.there && !life.outdoors)
})

test('outside she is in a hurry, and does not stop for anybody until she is where she wants to be', () => {
  const life = atHome()
  life.settle('brave')
  let fastest = 0
  const events = live(life, 60, () => ({ x: life.at.x + 1.6, y: 0, z: life.at.z }), ({ speed, there }) => {
    fastest = Math.max(fastest, speed)
    return there && life.doing === OUTDOORS[0]
  }, { stay: OUTDOORS[0] })
  assert.ok(fastest > 2.5)
  const outside = events.filter(({ habit }) => habit === OUTDOORS[0])
  assert.ok(!outside.some(({ type }) => type === 'meets'), 'no small talk on the way')
  assert.ok(outside.some(({ type }) => type === 'starts'))
  assert.ok(live(life, 3, { x: life.at.x, y: 0, z: life.at.z + 1.8 }, () => {}, { stay: OUTDOORS[0] }).some(({ type }) => type === 'meets'))
})

test('put down outside, she finds her own way back in', () => {
  const life = atHome()
  life.settle(OUTDOORS[1])
  assert.ok(life.outdoors && life.there)
  live(life, 60, NOBODY, () => {}, { stay: 'nap' })
  assert.equal(HER_HOUSE.roomAt(life.at.x, life.at.z, life.at.y), 'bedroom')
})

test('whoever is asleep doesn\'t look up when he comes in, but does once they\'re awake', () => {
  const her = atHome()
  her.settle('nap')
  const visitor = { x: her.at.x + 1.6, y: her.at.y, z: her.at.z + 0.4 }
  const heard = []
  for (let i = 0; i < 300; i++) heard.push(...her.update(1 / 30, { visitor, stay: 'nap', asleep: true }))
  assert.deepEqual(heard.map(({ type }) => type), [])
  assert.equal(her.chatting, false)
  for (let i = 0; i < 30; i++) heard.push(...her.update(1 / 30, { visitor, stay: 'nap' }))
  assert.equal(heard[0]?.type, 'meets')
})

test('some things are only for the night: nobody ever does them by day', () => {
  const habits = HER_HABITS.map((habit) => (habit.id === 'nap' ? { ...habit, night: true } : habit))
  const her = createLife(HER_HOUSE, { habits, random: randomFrom(3), paths })
  const did = new Set()
  for (let i = 0; i < 30 * 60 * 20; i++) {
    her.update(1 / 30, { visitor: { x: 99, y: 0, z: 99 } })
    did.add(her.doing)
  }
  assert.equal(did.has('nap'), false)
  assert.ok(did.size > 4)
  for (let i = 0; i < 30 * 60; i++) her.update(1 / 30, { visitor: { x: 99, y: 0, z: 99 }, stay: 'nap' })
  assert.equal(her.doing, 'nap')
  assert.ok(her.there)
})

test('with friends around, somebody else\'s computer says what she does next, and she never picks for herself', () => {
  const [one, two] = [atHome(1), atHome(2)]
  let same = 0
  let steps = 0
  for (let t = 0; t < 400; t += STEP) {
    one.update(STEP, { visitor: NOBODY })
    two.update(STEP, { visitor: NOBODY, told: one.doing })
    if (t < 40) continue // one of them was somewhere else when this began
    steps++
    if (one.doing === two.doing && flat(one.at, two.at) < 0.3) same++
  }
  assert.ok(same / steps > 0.95, `only together ${same / steps} of the time`)
})

test('what has to happen where he is goes before what somebody else says', () => {
  const life = atHome()
  live(life, 60, NOBODY, () => {}, { told: 'cook', stay: 'mist' })
  assert.equal(life.doing, 'mist')
  live(life, 1, NOBODY, () => {}, { told: 'no such thing' })
  assert.ok(life.doing)
})
