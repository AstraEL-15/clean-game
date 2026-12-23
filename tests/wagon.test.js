// The wagon: quick, silly, and nobody ever gets hurt, stuck or lost.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { WAGON, createWagon } from '../src/wagon.js'
import { PLACES, POND, RAMPS, TUB, WATER, bounded, createGuide, doorstep, ground, inset, standsAt, toSolids } from '../src/townmap.js'

const [WALK, RUN] = [2.7, 4.5] // meters a second, like Clean
const solids = toSolids()
const town = { ground, solids: () => solids, within: bounded, water: (x, z) => (Math.hypot(x - POND.x, z - POND.z) < POND.radius + 2 ? WATER : -Infinity) }
const flat = { ground: () => 0, solids: () => [], within: (body) => body, water: () => -Infinity }
const hill = (steep) => ({ ...flat, ground: (x, z) => z * steep }) // downhill is north, where heading 0 looks
const dt = 1 / 60
const touches = (x, z, room) => solids.some((c) => Math.hypot(x - Math.min(c.maxX, Math.max(c.minX, x)), z - Math.min(c.maxZ, Math.max(c.minZ, z))) < room - 0.001)
const towards = (from, to) => Math.atan2(from.x - to.x, from.z - to.z)

function ridden(place, at = { x: 0, z: 0, heading: 0 }) {
  const wagon = createWagon(place)
  wagon.put(at)
  wagon.hopOn()
  return wagon
}
// Rides for a while. how(t): { push, look }. Says everything that happened.
function ride(wagon, seconds, how = () => ({})) {
  const news = []
  for (let t = 0; t < seconds; t += dt) news.push(...wagon.update(dt, { push: 0, look: wagon.heading, ...how(t) }).map((each) => ({ ...each, at: t })))
  return news
}
const pushing = () => ({ push: 1 })
const spots = []
for (let x = -TUB.x; x <= TUB.x; x += 11.3) for (let z = -TUB.z; z <= TUB.z; z += 9.7) if (standsAt({ x, z }) && !touches(x, z, 0.6)) spots.push({ x, z })

test('riding on the flat is quicker than running', () => {
  const wagon = ridden(flat)
  ride(wagon, 3, pushing)
  assert.ok(wagon.speed > RUN + 0.3, `${wagon.speed}`)
  assert.ok(wagon.speed < 7)
})

test('downhill she goes by herself, much faster, but never faster than is fun', () => {
  const gentle = ridden(hill(0.05))
  ride(gentle, 12)
  assert.ok(gentle.speed > RUN, `${gentle.speed}`)
  const steep = ridden(hill(0.3))
  ride(steep, 12, pushing)
  assert.ok(steep.speed > 10, `${steep.speed}`)
  assert.ok(steep.speed <= WAGON.top + 0.001)
})

test('uphill is hard work, but she always gets there', () => {
  const wagon = ridden(hill(-0.4))
  ride(wagon, 6, pushing)
  assert.ok(wagon.speed > 1.2 && wagon.speed < WALK, `${wagon.speed}`)
})

test('she turns to where you look, and stops when you pull the brake', () => {
  const wagon = ridden(flat)
  ride(wagon, 3, () => ({ push: 1, look: Math.PI / 2 }))
  assert.ok(Math.abs(wagon.heading - Math.PI / 2) < 0.05)
  assert.ok(wagon.vx < -4 && Math.abs(wagon.vz) < 0.5, `${wagon.vx}, ${wagon.vz}`) // that's west
  ride(wagon, 1, () => ({ push: -1 }))
  assert.ok(wagon.speed < 2)
})

test('from one end of town to the other takes about half as long as walking', () => {
  const guide = createGuide('slasher')
  const { x, z } = doorstep('room')
  const wagon = ridden(town, { x, z, heading: 0 })
  let t = 0
  for (; t < 200 && guide.left(wagon.x, wagon.z) > 3; t += dt) wagon.update(dt, { push: 1, look: towards(wagon, guide.next(wagon.x, wagon.z)) })
  const walking = guide.left(x, z) / WALK
  assert.ok(t < walking * 0.55, `${Math.round(t)} seconds, and ${Math.round(walking)} on foot`)
})

test('bumping into things bounces her back, and says so once', () => {
  const wall = { minX: -5, maxX: 5, minZ: -11, maxZ: -10, top: 3 }
  const wagon = ridden({ ...flat, solids: () => [wall] })
  let back = 0
  const news = ride(wagon, 3, () => ((back = Math.max(back, wagon.vz)), { push: wagon.vz > 0 ? 0 : 1 })).filter(({ what }) => what === 'bonk')
  assert.equal(news.length, 1)
  assert.ok(news[0].hard > 3)
  assert.ok(back > 1, 'she bounced')
  assert.ok(wagon.z > wall.maxZ)
})

test('scraping along a wall is not a bump', () => {
  const wagon = ridden({ ...flat, solids: () => [{ minX: 0.4, maxX: 2, minZ: -60, maxZ: 5, top: 3 }] })
  assert.deepEqual(ride(wagon, 5, () => ({ push: 1, look: -0.08 })).filter(({ what }) => what === 'bonk'), [])
  assert.ok(wagon.speed > 3)
})

test('every jump in town gives her wings, and she lands again', () => {
  assert.ok(RAMPS.length >= 2)
  for (const { x, z, turn } of RAMPS) {
    const start = { x: x + Math.sin(turn) * 9, z: z + Math.cos(turn) * 9, heading: turn }
    const wagon = ridden(town, start)
    const news = ride(wagon, 5, () => ({ push: 1, look: turn }))
    const best = Math.max(0, ...news.filter(({ what }) => what === 'lands').map(({ air }) => air))
    assert.ok(best > 0.45 && best < 2.5, `${best} seconds at ${x}, ${z}`)
  }
})

test('a hop is a hop', () => {
  const wagon = ridden(flat)
  assert.equal(wagon.hop(), true)
  assert.equal(wagon.hop(), false, 'not in the air')
  ride(wagon, 0.2)
  assert.ok(wagon.y > 0.2)
  ride(wagon, 1)
  assert.equal(wagon.y, 0)
})

// Somebody who has no idea what he's doing.
const wild = (seed) => (t) => ({ push: Math.sin(t * 0.7 + seed) > -0.85 ? 1 : -1, look: seed * 2.4 + Math.sin(t * 0.9 + seed * 3) * 2.2 })
test('however you ride, she stays in the tub and out of the houses, and you can always get off somewhere safe', () => {
  assert.ok(spots.length > 60)
  spots.forEach((spot, i) => {
    const wagon = ridden(town, { ...spot, heading: i })
    ride(wagon, 9 + (i % 5), wild(i))
    const where = `${i}: ${wagon.x.toFixed(1)}, ${wagon.z.toFixed(1)}`
    assert.ok(inset(wagon.x, wagon.z) < -1, where)
    assert.ok(!touches(wagon.x, wagon.z, WAGON.radius * 0.9), where)
    assert.ok(Math.abs(wagon.y - Math.max(ground(wagon.x, wagon.z), -1)) < 6, where)
    // Out of the water first, if that's where she is.
    for (let t = 0; t < 12 && wagon.afloat; t += dt) wagon.update(dt, { push: 1, look: towards(wagon, { x: PLACES.septic.x, z: 20 }) })
    wagon.hopOff()
    const off = ride(wagon, 4).find(({ what }) => what === 'off')
    assert.ok(off, `${where}: still in it`)
    assert.ok(standsAt(off.to), `${where}: ${JSON.stringify(off.to)}`)
    assert.ok(ground(off.to.x, off.to.z) > WATER - 0.05 || Math.hypot(off.to.x - POND.x, off.to.z - POND.z) > POND.radius + 1, where)
    assert.ok(Math.hypot(off.to.x - wagon.x, off.to.z - wagon.z) < 2.6, where)
  })
})

test('she floats, and nobody gets off in the middle of the pond', () => {
  const wagon = ridden(town, { x: POND.x, z: POND.z, heading: 0 })
  ride(wagon, 1)
  assert.equal(wagon.afloat, true)
  assert.ok(Math.abs(wagon.y - WATER) < 0.3)
  wagon.hopOff()
  const news = ride(wagon, 2)
  assert.ok(news.some(({ what }) => what === 'wet'))
  assert.ok(!news.some(({ what }) => what === 'off'))
  assert.equal(wagon.mode, 'ridden')
  ride(wagon, 9, () => ({ push: 1, look: -Math.PI / 2 }))
  assert.equal(wagon.afloat, false, 'she paddles out')
})

test('getting off at full speed means stopping first', () => {
  const wagon = ridden(flat)
  ride(wagon, 3, pushing)
  wagon.hopOff()
  assert.equal(wagon.mode, 'ridden')
  const off = ride(wagon, 3, pushing).find(({ what }) => what === 'off')
  assert.ok(off.at > 0.1 && off.at < 1.5, `${off.at}`)
  assert.equal(wagon.mode, 'follows')
})

test('on her leash she comes along everywhere, and never gets lost or stuck', () => {
  const wagon = createWagon(town)
  const guide = createGuide('slasher')
  const him = doorstep('room')
  wagon.put({ ...him, heading: 0 })
  wagon.follow()
  for (let t = 0; t < 150 && guide.left(him.x, him.z) > 3; t += dt) {
    const next = guide.next(him.x, him.z)
    const away = Math.hypot(next.x - him.x, next.z - him.z) || 1
    him.x += ((next.x - him.x) / away) * RUN * dt
    him.z += ((next.z - him.z) / away) * RUN * dt
    wagon.update(dt, him)
    const far = Math.hypot(him.x - wagon.x, him.z - wagon.z)
    assert.ok(far < WAGON.lost + 0.1, `${far.toFixed(1)} meters behind at ${him.x.toFixed(1)}, ${him.z.toFixed(1)}`)
    if (t > 2) assert.ok(far > 0.5, `she's on his toes at ${him.x.toFixed(1)}, ${him.z.toFixed(1)}`)
  }
  assert.ok(guide.left(him.x, him.z) <= 3)
})

test('told to wait, she waits, even on a hill', () => {
  const wagon = createWagon(hill(0.4))
  wagon.put({ x: 0, z: 0, heading: 0 })
  assert.equal(wagon.mode, 'waits')
  ride(wagon, 10)
  assert.deepEqual([wagon.x, wagon.z], [0, 0])
})

test('a damaged save puts her nowhere strange', () => {
  const wagon = createWagon(town)
  for (const saved of [undefined, null, {}, { x: 'a', z: 1 }, { x: 900, z: 900 }, { x: NaN, z: 0 }]) assert.equal(wagon.restore(saved), false)
  assert.equal(wagon.restore({ ...doorstep('family'), heading: 1, mode: 'follows' }), true)
  assert.equal(wagon.mode, 'follows')
  assert.equal(wagon.restore({ ...doorstep('family'), heading: 'x', mode: 'ridden' }), true)
  assert.deepEqual([wagon.heading, wagon.mode], [0, 'follows']) // nobody wakes up on a moving wagon
})

test('whoever rides after the arrow gets there, whatever is on the corner', () => {
  const names = Object.keys(PLACES)
  const slow = []
  for (const to of names) {
    const guide = createGuide(to)
    for (const from of [...names.filter((id) => id !== to).map((id) => [id, doorstep(id)]), ['the bench', { x: -42.4, z: 33.5 }], ['the woods', { x: 50, z: 20 }]]) {
      const [name, { x, z }] = from
      const wagon = ridden(town, { x, z, heading: 0 })
      let t = 0
      for (; t < 90 && guide.left(wagon.x, wagon.z) > 3; t += 1 / 30) {
        const next = guide.ahead(wagon.x, wagon.z)
        wagon.update(1 / 30, { push: 1, look: Math.atan2(wagon.x - next.x, wagon.z - next.z) })
      }
      if (t >= 90) slow.push(`${name} to ${to}: stuck at ${wagon.x.toFixed(1)}, ${wagon.z.toFixed(1)}`)
    }
  }
  assert.deepEqual(slow, [])
})

test('on her leash she always turns to look at him', () => {
  for (const heading of [0, 1.5, 3, -2]) for (const him of [{ x: 1.2, z: 0 }, { x: -9, z: 3 }]) {
    const wagon = createWagon(flat)
    wagon.put({ x: 0, z: 0, heading })
    wagon.follow()
    for (let t = 0; t < 2; t += dt) wagon.update(dt, him)
    const off = wagon.heading - towards(wagon, him)
    assert.ok(Math.cos(off) > 0.97, `${off} from ${heading}`)
  }
})
