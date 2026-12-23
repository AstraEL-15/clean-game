// Emergencies: trouble that gets bigger while nobody does anything about it, and still can't be failed.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'

const dusty = () => 1
const KITCHEN = {
  id: 'kitchen', house: 'corner', pays: 25, tasks: ['fire', 'soot'],
  emergency: { task: 'fire', starts: 0.2, grows: 40 },
}
const HALL = { id: 'hall', house: 'corner', pays: 25, tasks: ['mat'] }
const surfaces = [
  { id: 'soot', width: 0.3, height: 0.3, dirt: dusty, problem: 'kitchen', after: 'fire' },
  { id: 'mat', width: 0.3, height: 0.3, dirt: dusty, problem: 'hall' },
]
const room = {
  bounds: { minX: -5, maxX: 5, minZ: -5, maxZ: 5, height: 3 }, solids: [],
  basket: { x: 4, z: 4, radius: 0.3, rim: 0.4 }, bed: { minX: -4, maxX: -3, minZ: -4, maxZ: -2, top: 0.5 },
}
const pockets = { jobs: { corner: 'done' }, day: 2, practice: 20 }
const at = (more = {}) => createSession({ surfaces, things: [], room, tools: ['rag'], job: { id: 'corner', pays: 45, tasks: [] }, problems: [KITCHEN, HALL], pockets, ...more })
const wait = (session, seconds, options) => { for (let i = 0; i < seconds * 10; i++) session.pass(0.1, options) }
const clean = (session, surface) => {
  for (let pass = 0; pass < 30; pass++) for (let y = 0; y <= 0.3; y += 0.06) session.stroke({ surface, tool: 'rag', from: [0, y], to: [0.3, y], dt: 0.2 })
}
const types = (session) => session.takeEvents().map(({ type }) => type)

test('nothing burns until it is picked and begins', () => {
  const session = at()
  wait(session, 60)
  assert.equal(session.emergency('kitchen').underway, false)
  assert.equal(session.emergency('kitchen').size, 0)
  assert.equal(session.begin('kitchen'), true)
  assert.equal(session.chosen(), 'kitchen')
  assert.equal(session.emergency('kitchen').underway, true)
  assert.equal(session.emergency('kitchen').size, 0.2)
})

test('left alone it grows until it is as big as it gets, and that happens once', () => {
  const session = at()
  session.begin('kitchen')
  session.takeEvents()
  wait(session, 20)
  const halfway = session.emergency('kitchen')
  assert.ok(Math.abs(halfway.size - 0.6) < 0.02, `size ${halfway.size}`)
  assert.equal(halfway.turned, false)
  assert.deepEqual(types(session), [])
  wait(session, 21)
  assert.equal(session.emergency('kitchen').size, 1)
  assert.equal(session.emergency('kitchen').turned, true)
  assert.deepEqual(session.takeEvents(), [{ type: 'turned', problem: 'kitchen' }])
  wait(session, 60)
  assert.deepEqual(types(session), [])
})

test('it does not grow while somebody has got hold of it, and carries on when they let go', () => {
  const session = at()
  session.hold(true) // nothing to hold yet
  session.begin('kitchen')
  wait(session, 1)
  assert.ok(session.emergency('kitchen').size > 0.2)
  session.hold(true)
  const { size } = session.emergency('kitchen')
  wait(session, 30)
  assert.equal(session.emergency('kitchen').size, size)
  session.soothe(0.05)
  assert.ok(session.emergency('kitchen').size < size)
  session.hold(false)
  wait(session, 60)
  assert.equal(session.emergency('kitchen').size, 1)
  // Nobody is still holding it after a break.
  session.hold(true)
  const later = at({ pockets: { ...session.pockets(), trouble: { kitchen: { ...session.pockets().trouble.kitchen, size: 0.5 } } } })
  wait(later, 10)
  assert.ok(later.emergency('kitchen').size > 0.5)
})

test('it waits politely while somebody is talking', () => {
  const session = at()
  session.begin('kitchen')
  wait(session, 30, { paused: true })
  assert.equal(session.emergency('kitchen').size, 0.2)
})

test('soothing it makes it smaller, and then it is over for good', () => {
  const session = at()
  session.begin('kitchen')
  session.takeEvents()
  session.soothe(0.1)
  assert.ok(Math.abs(session.emergency('kitchen').size - 0.1) < 1e-9)
  assert.ok(session.cleanliness('fire') < 1)
  session.soothe(0.5)
  assert.equal(session.emergency('kitchen').size, 0)
  assert.equal(session.emergency('kitchen').underway, false)
  assert.equal(session.emergency('kitchen').over, true)
  assert.equal(session.cleanliness('fire'), 1)
  assert.deepEqual(session.takeEvents(), [{ type: 'finished', surface: 'fire' }])
  session.soothe(1)
  wait(session, 60)
  assert.deepEqual(types(session), [])
})

test('what it leaves behind is only there once it is over', () => {
  const session = at()
  session.begin('kitchen')
  assert.equal(session.has('soot'), false)
  assert.equal(session.stroke({ surface: 'soot', tool: 'rag', from: [0, 0], to: [0, 0], dt: 0 }).problem, 'nothing there')
  session.soothe(1)
  assert.equal(session.has('soot'), true)
  assert.equal(session.cleanliness('soot'), 0)
})

test('a big one leaves a bigger mess, and pays exactly the same', () => {
  const messy = surfaces.map((surface) => (surface.id === 'soot' ? { ...surface, dirt: (x) => (x < 0.15 ? 1 : 0), turned: { dirt: dusty } } : surface))
  const quick = at({ surfaces: messy })
  quick.begin('kitchen')
  quick.soothe(1)
  const slow = at({ surfaces: messy })
  slow.begin('kitchen')
  wait(slow, 60)
  slow.soothe(1)
  assert.equal(quick.dirtAt('soot', 0.25, 0.1), 0)
  assert.equal(slow.dirtAt('soot', 0.25, 0.1), 1)
  for (const session of [quick, slow]) {
    clean(session, 'soot')
    session.pass(0.1)
    assert.equal(session.money(), 25)
    assert.equal(session.problems('corner')[0].solved, true)
  }
})

test('nothing else can be started in the middle of it', () => {
  const session = at()
  session.begin('kitchen')
  assert.equal(session.choose('hall'), false)
  assert.equal(session.chosen(), 'kitchen')
  assert.equal(session.stroke({ surface: 'mat', tool: 'rag', from: [0, 0], to: [0.1, 0], dt: 0.1 }).problem, 'emergency')
  session.soothe(1)
  assert.equal(session.choose('hall'), true)
})

test('it does not begin twice, after today, or before the first job is done', () => {
  const session = at()
  session.begin('kitchen')
  wait(session, 5)
  assert.equal(session.begin('kitchen'), false)
  assert.ok(session.emergency('kitchen').size > 0.2)
  assert.equal(at({ pockets: { ...pockets, today: { problem: null, over: true } } }).begin('kitchen'), false)
  assert.equal(at({ pockets: { ...pockets, jobs: { corner: 'accepted' } } }).begin('kitchen'), false)
  assert.equal(at().begin('hall'), false)
})

test('leaving in the middle of it changes nothing, and it does not grow while he is out', () => {
  const session = at()
  session.begin('kitchen')
  wait(session, 10)
  const { size } = session.emergency('kitchen')
  const home = createSession({ surfaces: [], things: [], room, problems: [KITCHEN, HALL], pockets: JSON.parse(JSON.stringify(session.pockets())) })
  wait(home, 100)
  const back = at({ pockets: JSON.parse(JSON.stringify(home.pockets())) })
  assert.equal(back.emergency('kitchen').underway, true)
  assert.ok(Math.abs(back.emergency('kitchen').size - size) < 0.01)
})

test('the change lasts until the next day, also after closing the game', () => {
  const session = at()
  session.begin('kitchen')
  wait(session, 60)
  session.soothe(1)
  clean(session, 'soot')
  session.pass(0.1)
  const later = at({ pockets: JSON.parse(JSON.stringify(session.pockets())), saved: JSON.parse(JSON.stringify(session.save())) })
  assert.equal(later.emergency('kitchen').turned, true)
  assert.equal(later.emergency('kitchen').over, true)
  assert.equal(later.sleep(), false) // his bed isn't made
  const bed = createSession({ surfaces: [], things: [], room, problems: [KITCHEN, HALL], pockets: later.pockets() })
  while (bed.covers().blanket < 1) bed.tug()
  assert.equal(bed.emergency('kitchen').turned, true)
  assert.equal(bed.sleep(), true)
  assert.equal(bed.emergency('kitchen').turned, false)
  assert.equal(bed.emergency('kitchen').grew, true) // the mess it made is still the big one
  assert.equal(bed.emergency('kitchen').over, true)
  assert.equal(bed.money(), 25)
})

test('going to bed in the middle of it starts it over, small, and the mess of an earlier day stays', () => {
  const session = at()
  session.begin('kitchen')
  wait(session, 60)
  const night = createSession({ surfaces: [], things: [], room, problems: [KITCHEN, HALL], pockets: session.pockets() })
  while (night.covers().blanket < 1) night.tug()
  night.sleep()
  assert.equal(night.emergency('kitchen').underway, false)
  const next = at({ pockets: night.pockets() })
  assert.equal(next.begin('kitchen'), true)
  assert.equal(next.emergency('kitchen').size, 0.2)
  assert.equal(next.emergency('kitchen').turned, false)
})

test('a half-cleaned mess is still half clean after closing the game', () => {
  const session = at()
  session.begin('kitchen')
  session.soothe(1)
  session.stroke({ surface: 'soot', tool: 'rag', from: [0, 0.05], to: [0.3, 0.05], dt: 0.3 })
  const was = session.cleanliness('soot')
  assert.ok(was > 0 && was < 1)
  const later = at({ saved: JSON.parse(JSON.stringify(session.save())), pockets: JSON.parse(JSON.stringify(session.pockets())) })
  assert.ok(Math.abs(later.cleanliness('soot') - was) < 0.02)
})

test('trouble that nobody gave a hurry stays exactly as big as it is', () => {
  const FLOOD = { id: 'laundry', house: 'corner', pays: 25, tasks: ['sock', 'mat'], emergency: { task: 'sock', starts: 0.6 } }
  const session = at({ problems: [FLOOD] })
  session.begin('laundry')
  wait(session, 400)
  const { size, turned, underway } = session.emergency('laundry')
  assert.deepEqual({ size, turned, underway }, { size: 0.6, turned: false, underway: true })
  session.soothe(1)
  assert.equal(session.cleanliness('sock'), 1)
})

test('a damaged save is only a little fire', () => {
  for (const trouble of [null, 7, 'x', [], { kitchen: 3 }, { kitchen: { size: 'big', underway: 1 } }, { kitchen: { size: 99, underway: true } }, { other: { over: true } }]) {
    const session = at({ pockets: { ...pockets, trouble } })
    const { size, over } = session.emergency('kitchen')
    assert.ok(size >= 0 && size <= 1)
    assert.equal(over, false)
    session.begin('kitchen')
    wait(session, 1)
    session.soothe(2)
    assert.equal(session.cleanliness('fire'), 1)
  }
  assert.equal(at().emergency('hall'), null)
})
