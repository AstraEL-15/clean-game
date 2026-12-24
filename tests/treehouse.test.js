// Mr. Slasher's tree house: up by hand, down by accident, and a net that enjoys it.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createClimbing, marks, rebound } from '../src/climb.js'
import { createSession } from '../src/session.js'
import { houseOf, leadsTo, letsIn } from '../src/homes.js'
import { FOLKS, HOUSES, JOBS, PROBLEMS } from '../src/jobs.js'
import { BASKET_AT, CABINS_IN, HIS_HABITS, LINES, PLUGS, TREE_HOUSE, cabinAt, wayUp } from '../src/treehouse.js'

const LINE = { id: 'ladder', x: -2.2, z: 3, low: 0, high: 2.2, yaw: Math.PI / 2 } // you look west while you're on it
const FOOT = { x: -1.6, y: 0, z: 3 }
const start = () => createClimbing([LINE])
// Holds one button for some seconds, and says everything that happened.
function hold(climbing, push, seconds, body = { ...FOOT }, yaw = Math.PI / 2) {
  const heard = []
  for (let i = 0; i < seconds * 60; i++) {
    const news = climbing.update(1 / 60, { push, body, yaw })
    if (news) heard.push(news)
    if (climbing.at) Object.assign(body, climbing.at)
  }
  return { heard, body }
}

test('walking into a ladder is all it takes to climb it, and at the top he stands on the floor up there', () => {
  const climbing = start()
  const { heard, body } = hold(climbing, 1, 4)
  assert.equal(heard[0], 'grabs')
  assert.equal(heard.at(-1), 'top')
  assert.ok(heard.filter((what) => what === 'rung').length > 3)
  assert.equal(climbing.on, null)
  assert.equal(body.y, 2.2)
  assert.ok(body.x < -2.4, 'he is still hanging over the edge')
})

test('he only grabs it if he walks at it, looks at it, and is close', () => {
  assert.deepEqual(hold(start(), 0, 1).heard, [])
  assert.deepEqual(hold(start(), -1, 1).heard, [])
  assert.deepEqual(hold(start(), 1, 1, { ...FOOT }, -Math.PI / 2).heard, [])
  assert.deepEqual(hold(start(), 1, 1, { x: 0, y: 0, z: 3 }).heard, [])
  assert.deepEqual(hold(start(), 1, 1, { x: -1.6, y: 5, z: 3 }).heard, [])
})

test('halfway up he can stop for a look around, and climb down again', () => {
  const climbing = start()
  const { body } = hold(climbing, 1, 0.6)
  const { y } = body
  assert.ok(y > 0.5 && y < 2)
  hold(climbing, 0, 2, body)
  assert.equal(climbing.on.id, 'ladder')
  assert.ok(Math.abs(climbing.at.y - y) < 0.05)
  assert.equal(hold(climbing, -1, 3, body).heard.at(-1), 'bottom')
  assert.equal(climbing.on, null)
  assert.equal(body.y, 0)
})

test('letting go means falling, and he does not grab the same ladder again by accident', () => {
  const climbing = start()
  const { body } = hold(climbing, 1, 0.6)
  assert.ok(climbing.leap())
  assert.equal(climbing.on, null)
  assert.deepEqual(hold(climbing, 1, 0.4, body).heard, [])
  assert.equal(climbing.leap(), false)
})

test('the net throws him back up, a bit lower every time, until he lies still', () => {
  let high = 7.9
  const bounces = []
  while (high > 0 && bounces.length < 30) bounces.push(high = rebound(high))
  assert.ok(bounces[0] > 3 && bounces[0] < 6)
  assert.ok(bounces.every((one, i) => !i || one < bounces[i - 1]))
  assert.equal(bounces.at(-1), 0)
  assert.ok(bounces.length < 8)
})

test('whoever holds the space bar bounces higher every time, but never to the top of the tree', () => {
  let high = 0.55
  for (let i = 0; i < 12; i++) {
    const next = rebound(high, true)
    assert.ok(next > high || next === rebound(99, true))
    high = next
  }
  assert.ok(high > 4.6, 'he should be able to bounce into the kitchen')
  assert.ok(high < 5.6, 'the bedroom is for climbers')
})

test('a fall gets three marks out of ten: more for higher, more for a twist, and never a nasty one', () => {
  const sum = (list) => list.reduce((all, one) => all + one, 0)
  for (const fell of [1, 2.2, 4.1, 6, 7.9]) {
    const list = marks(fell, 0)
    assert.equal(list.length, 3)
    assert.ok(list.every((mark) => mark >= 1 && mark <= 10), String(list))
  }
  assert.ok(sum(marks(7.9, 0)) > sum(marks(2.2, 0)))
  assert.ok(sum(marks(4.1, 6.3)) > sum(marks(4.1, 0)))
  assert.deepEqual(marks(7.9, 7), [10, 10, 10])
  assert.notDeepEqual(marks(7.9, 0), [10, 10, 10])
})

// --- The house ---

test('the tree house opens once the yard is paid for, and the only way out is through the yard', () => {
  assert.equal(letsIn('treehouse', { slasher: 'accepted' }), false)
  assert.equal(letsIn('treehouse', { slasher: 'done' }), true)
  assert.equal(leadsTo('slasher', { slasher: 'accepted' }, 'hatch'), null)
  assert.equal(leadsTo('slasher', { slasher: 'done' }, 'hatch'), 'treehouse')
  assert.equal(leadsTo('treehouse', { slasher: 'done' }), 'slasher')
  assert.equal(houseOf('treehouse'), 'slasher')
})

test('there is a way up from the net to every one of the four cabins, and it ends on that floor', () => {
  assert.deepEqual(Object.keys(CABINS_IN).sort(), LINES.map(({ id }) => id).sort())
  for (const line of LINES) {
    const climbing = createClimbing(LINES)
    const body = { x: line.x + Math.sin(line.yaw) * 0.6, y: 0, z: line.z + Math.cos(line.yaw) * 0.6 }
    assert.equal(TREE_HOUSE.ground(body.x, body.z, 0), 0)
    assert.equal(cabinAt(body), 'net')
    hold(climbing, 1, 8, body, line.yaw)
    assert.equal(cabinAt(body), line.id)
    assert.equal(TREE_HOUSE.ground(body.x, body.z, body.y), CABINS_IN[line.id].floor, line.id)
    assert.ok(!TREE_HOUSE.blocks(body.y).some((it) => body.x > it.minX && body.x < it.maxX && body.z > it.minZ && body.z < it.maxZ), `he climbs into something in the ${line.id}`)
  }
})

test('whoever steps off a floor lands in the net, wherever that is', () => {
  for (const line of LINES) {
    const off = { x: line.x + Math.sin(line.yaw) * 0.5, z: line.z + Math.cos(line.yaw) * 0.5 }
    assert.equal(TREE_HOUSE.ground(off.x, off.z, line.high), 0)
  }
})

test('nobody bumps through a floor from below', () => {
  for (const { minX, maxX, minZ, maxZ, floor } of Object.values(CABINS_IN)) {
    const [x, z] = [(minX + maxX) / 2, (minZ + maxZ) / 2]
    assert.ok(TREE_HOUSE.top(x, z, 0) < floor)
    assert.ok(TREE_HOUSE.top(x, z, floor) > floor + 2.4)
  }
})

test('Mr. Slasher has something nice to do in every cabin, and room to do it', () => {
  for (const name of Object.keys(CABINS_IN)) assert.ok(HIS_HABITS.filter((habit) => cabinAt({ x: habit.at[0], y: habit.floor, z: habit.at[1] }) === name).length >= 2, name)
  for (const { id, at: [x, z], floor } of HIS_HABITS) {
    assert.equal(TREE_HOUSE.ground(x, z, floor), floor, id)
    assert.ok(!TREE_HOUSE.blocks(floor).some((it) => x > it.minX && x < it.maxX && z > it.minZ && z < it.maxZ), `${id}: he is standing in something`)
  }
})

test('the arrow knows the way: up the right line from the net, and down first from anywhere else', () => {
  const stage = { x: 4, y: CABINS_IN.stage.floor + 1, z: -3 }
  const line = LINES.find(({ id }) => id === 'stage')
  const up = wayUp({ x: 0, y: 0, z: 4 }, stage)
  assert.deepEqual([up.x, up.z], [line.x, line.z])
  assert.ok(up.y < 2.5)
  const den = LINES.find(({ id }) => id === 'den')
  const down = wayUp({ x: -4, y: CABINS_IN.den.floor, z: 3 }, stage)
  assert.deepEqual([down.x, down.z], [den.x, den.z])
  assert.equal(wayUp({ x: 4, y: CABINS_IN.stage.floor, z: -2 }, stage), stage)
})

test('the bucket hangs where he can reach it, on every floor', () => {
  for (const name of ['net', ...Object.keys(CABINS_IN)]) {
    const { x, y, z } = BASKET_AT[name]
    const floor = CABINS_IN[name]?.floor ?? 0
    assert.ok(y - floor > 0.3 && y - floor < 1.4, name)
    assert.ok(!TREE_HOUSE.blocks(floor).some((it) => x > it.minX && x < it.maxX && z > it.minZ && z < it.maxZ), name)
  }
})

// --- The encore ---

test('the amplifier has a plug in every cabin', () => {
  assert.deepEqual(Object.keys(PLUGS).sort(), Object.keys(CABINS_IN).sort())
  for (const [name, { x, y, z }] of Object.entries(PLUGS)) assert.equal(cabinAt({ x, y: y - 0.5, z }), name)
})

// --- What his best friend can do ---

const sticky = { id: 'jam', width: 1, height: 1, fine: 20, dirt: () => 0.8, sticky: () => true }
const friend = (best) => createSession({ surfaces: [sticky], things: [], problems: PROBLEMS, houses: HOUSES, folks: FOLKS, pockets: { jobs: { slasher: 'done' }, friends: { slasher: { points: 10, best } } } })
const wipe = (game) => {
  for (let y = 0.05; y < 1; y += 0.08) game.stroke({ surface: 'jam', tool: 'rag', from: [0, y], to: [1, y], dt: 0.2 })
  return game.cleanliness('jam')
}

test('the high note shakes everything sticky loose, so a rag is enough', () => {
  const quiet = friend(true)
  const stuck = wipe(quiet)
  const loud = friend(true)
  assert.equal(loud.highNote('jam'), true)
  assert.ok(wipe(loud) > stuck + 0.3)
})

test('only his best friend can sing it, and only at something sticky', () => {
  assert.equal(friend(false).highNote('jam'), false)
  assert.equal(friend(true).highNote('nothing'), false)
  const game = createSession({ surfaces: [{ ...sticky, sticky: () => false }], things: [], folks: FOLKS, houses: HOUSES, problems: PROBLEMS, pockets: { jobs: { slasher: 'done' }, friends: { slasher: { points: 10, best: true } } } })
  assert.equal(game.highNote('jam'), false)
})

test('his treasure is the strangest one of all, and nobody can lose it', () => {
  assert.equal(JOBS.slasher.house.treasure, 'spare arm')
  assert.equal(JOBS.slasher.problems.length, 4)
  assert.ok(JOBS.slasher.problems.every(({ pays }) => pays === 45))
})
