// A whole crew: every player has a computer of their own, and a pretend network between them that can be slow, forgetful or broken.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createCrew } from '../src/crew.js'
import { createSession } from '../src/session.js'
import { createNetwork } from './pretend.js'

const surface = (id, more) => ({ id, width: 1, height: 1, fine: 40, dirt: () => 1, ...more })
const bounds = { minX: -3, maxX: 3, minZ: -3, maxZ: 3, height: 3 }
const room = { bounds, solids: [], basket: { x: 2, z: 2, radius: 0.3, rim: 0.5 }, bed: { minX: -2, maxX: -1, minZ: -2, maxZ: 0, top: 0.5, made: true } }
const problems = [{ id: 'attic', house: 'aunt', pays: 25, tasks: ['rug'] }]
const houses = { aunt: { bonus: 50, treasure: 'pearl' }, uncle: { bonus: 60, treasure: 'halo' } }
const PLACES = {
  aunt: { surfaces: [surface('table'), surface('shelf'), surface('rug', { problem: 'attic', mess: 'crumbs' })], things: [{ id: 'sock', goes: 'basket', at: [0, 0, 0] }], room, job: { id: 'aunt', pays: 45, lends: [], tasks: ['table', 'shelf'] } },
  uncle: { surfaces: [surface('desk')], things: [], room, job: { id: 'uncle', pays: 30, lends: [], tasks: ['desk'] } },
  shed: { surfaces: [surface('floor', { mess: 'crumbs' })], things: [], room, tools: [], folks: { floorunder: { chats: { small: [], paid: [] }, words: [], power: { name: 'Belly Slide', slides: true } } } },
  attic: { surfaces: [surface('beam', { mess: 'crumbs' })], things: [], room, tools: [] },
  town: { surfaces: [], things: [], room: { ...room, street: true } },
}

// Somebody at a computer, doing what the real game does with a crew.
function sits(network, id, { host = id, at = 'aunt', pockets = {}, card = {} } = {}) {
  const me = { id, at, records: {}, news: [], session: null, crew: null, trip: null }
  const open = (place, { record, town } = {}) => {
    me.at = place
    const theirs = me.session?.pockets() ?? { practice: 99, ...pockets }
    me.session = createSession({ ...PLACES[place], problems, houses, saved: record?.room, pockets: { ...theirs, ...town } })
  }
  open(at)
  me.crew = createCrew({ id, host, card: { name: id, practice: 99, ...card }, send: (to, raw) => network.send(id, to, raw), pack: () => ({ mess: 0, room: me.session.save({ sharp: true }) }), recordOf: (place) => me.records[place] ?? null })
  network.plug(id, (from, raw) => me.crew.hears(from, raw))
  if (me.crew.hosting) me.crew.enter(me.session, at)
  me.goes = (to) => {
    me.records[me.at] = { mess: 0, room: me.session.save() }
    me.crew.goes(to)
    me.trip = to
  }
  me.pass = (dt) => {
    me.crew.pass(dt, [1, 2, 3])
    for (const event of me.crew.takeNews()) {
      me.news.push(event)
      if (event.type === 'welcome') me.trip = event.to
      if (event.type === 'keep') me.records[event.place] = event.record
    }
    const there = me.trip && me.crew.arrival()
    if (there) {
      open(there.place, there)
      me.crew.enter(me.session, there.place)
      me.trip = null
    }
    if (!me.trip) me.session.pass(dt)
  }
  me.heard = (type) => me.news.filter((event) => event.type === type)
  return me
}
function crew(about, ...names) {
  const network = createNetwork(about)
  const all = names.map((name) => sits(network, name, { host: names[0], ...about?.[name] }))
  const wait = (seconds) => { for (let t = 0; t < seconds - 1e-6; t += 0.05) for (const each of [network, ...all]) each.pass(0.05) }
  const knock = (who) => (all.find(({ id }) => id === names[0]).crew.meets(who.id), who.crew.meets(names[0]))
  for (const guest of all.slice(1)) (knock(guest), wait(0.7 + (about?.delay ?? 0.05) * 4))
  return { network, all, wait, knock }
}
function rub(who, id, y, seconds = 0.3) {
  for (let i = 0; i < seconds * 10; i++) {
    const [from, to] = i % 2 ? [0.95, 0.05] : [0.05, 0.95]
    who.session.stroke({ surface: id, tool: 'rag', from: [from, y], to: [to, y], dt: 0.1 })
  }
  who.session.washRag()
  who.session.takeRag()
}
const scrub = (who, id) => { for (let i = 0; i < 30 && who.session.cleanliness(id) < 1; i++) for (let y = 0.05; y < 1; y += 0.1) rub(who, id, y) }
const near = (a, b, id) => Math.abs(a.session.cleanliness(id) - b.session.cleanliness(id))

test('a friend comes in, finds everything the way it is, and keeps what is theirs', () => {
  const { all: [ellie, sam], wait } = crew({ sam: { at: 'town', pockets: { practice: 4, money: 12, day: 33, jobs: { uncle: 'done' } } } }, 'ellie', 'sam')
  assert.equal(sam.at, 'aunt', 'he comes in where she is')
  assert.deepEqual([sam.session.money(), sam.session.practice(), sam.session.day()], [12, 4, 1])
  assert.deepEqual([ellie.heard('joined').length, sam.heard('welcome').length], [1, 1])
  assert.deepEqual(ellie.crew.friends().map(({ id, card, place }) => [id, card.name, place]), [['sam', 'sam', 'aunt']])
  assert.deepEqual(sam.crew.friends().map(({ id, place }) => [id, place]), [['ellie', 'aunt']])
  wait(0.5)
  assert.deepEqual(ellie.crew.friends()[0].pose, [1, 2, 3])
})

test('three of them clean one house over a slow line that loses a quarter of everything, and it is the same house', () => {
  const { network, all, wait } = crew({ delay: 0.15, jitter: 0.3, loses: 0.25 }, 'ellie', 'sam', 'kim')
  const [ellie, sam, kim] = all
  wait(4)
  assert.deepEqual(all.map(({ at }) => at), ['aunt', 'aunt', 'aunt'])
  ellie.session.accept('aunt')
  for (let i = 0; i < 40; i++) {
    rub(ellie, 'table', (i % 5) / 10 + 0.05)
    rub(sam, 'table', (i % 5) / 10 + 0.55)
    rub(kim, 'shelf', (i % 10) / 10 + 0.05)
    wait(0.1)
  }
  wait(8)
  for (const other of [sam, kim]) for (const id of ['table', 'shelf']) assert.ok(near(ellie, other, id) < 0.002, `${id}: ${ellie.session.cleanliness(id)} at hers, ${other.session.cleanliness(id)} at ${other.id}'s`)
  for (const id of ['table', 'shelf']) scrub(kim, id)
  wait(8)
  assert.deepEqual(all.map((each) => each.session.jobs().aunt), ['done', 'done', 'done'])
  assert.deepEqual(all.map((each) => each.session.money()), [45, 45, 45])
  assert.ok(network.sent > 100)
})

test('whoever slides over a floor on their belly, it is clean for everybody right away, and it stays that way', () => {
  const pockets = { friends: { floorunder: { points: 10, best: true } } }
  for (const slider of ['ellie', 'sam']) {
    const { all: [ellie, sam], wait } = crew({ ellie: { at: 'shed', pockets }, sam: { at: 'shed', pockets } }, 'ellie', 'sam')
    const { session } = [ellie, sam].find(({ id }) => id === slider)
    assert.equal(session.slide({ surface: 'floor', from: [0, 0.3], to: [1, 0.3] }), true)
    const cleaned = session.cleanliness('floor')
    assert.ok(cleaned > 0.3 && cleaned < 0.95, `a wide strip: ${cleaned}`)
    wait(0.4)
    for (const { id, session: { cleanliness } } of [ellie, sam]) assert.ok(Math.abs(cleanliness('floor') - cleaned) < 1e-3, `${slider} slid, and ${id} sees ${cleanliness('floor')} instead of ${cleaned}`)
    wait(9)
    for (const { id, session: { cleanliness } } of [ellie, sam]) assert.ok(Math.abs(cleanliness('floor') - cleaned) < 1e-3, `${slider} slid, and later ${id} has ${cleanliness('floor')} instead of ${cleaned}`)
  }
})

test('when somebody drops out nothing is lost, and what they were holding falls down', () => {
  const { network, all: [ellie, sam], wait } = crew({}, 'ellie', 'sam')
  rub(sam, 'table', 0.5)
  sam.session.grab('sock')
  wait(1)
  assert.equal(ellie.session.things()[0].by, 'sam')
  const clean = ellie.session.cleanliness('table')
  network.cut('sam')
  wait(7)
  assert.equal(ellie.heard('wobbles').length, 1, 'she knows that something is off')
  assert.equal(ellie.crew.friends()[0].wobbly, true)
  wait(25)
  assert.deepEqual([ellie.heard('left')[0].why, sam.heard('over')[0].why], ['lost', 'lost'])
  assert.equal(ellie.session.things()[0].state, 'resting')
  assert.equal(ellie.session.cleanliness('table'), clean)
  assert.deepEqual(ellie.crew.friends(), [])
  assert.ok(sam.crew.over() && !ellie.crew.over())
  rub(sam, 'table', 0.1) // and he plays on by himself
  assert.ok(sam.session.cleanliness('table') > clean)
})

test('a short hiccup is only that', () => {
  const { network, all: [ellie, sam], wait } = crew({}, 'ellie', 'sam')
  network.cut('sam')
  rub(sam, 'table', 0.2)
  rub(ellie, 'table', 0.8)
  wait(9)
  network.cut('sam', false)
  wait(3)
  assert.equal(ellie.heard('back').length, 1)
  assert.ok(near(ellie, sam, 'table') < 0.002 && sam.session.dirtAt('table', 0.5, 0.8) === 0)
  assert.equal(ellie.heard('left').length, 0)
})

test('the inviter goes home, and says so. Everybody else hears it, and nobody waits', () => {
  const { all: [ellie, sam], wait } = crew({}, 'ellie', 'sam')
  ellie.crew.leave()
  wait(0.5)
  assert.equal(sam.heard('over')[0].why, 'home')
  assert.equal(ellie.crew.over(), true)
})

test('nobody gets in who does not fit in: too many, another version, or sent home', () => {
  const { all, network, wait, knock } = crew({}, 'ellie', 'a', 'b', 'c', 'd')
  assert.equal(all[0].crew.friends().length, 3)
  assert.equal(all[4].heard('over')[0].why, 'full')
  all[0].crew.sendHome('a')
  wait(1)
  assert.equal(all[1].heard('over')[0].why, 'sent home')
  assert.deepEqual(all[2].crew.friends().map(({ id }) => id).sort(), ['c', 'ellie'])
  const again = sits(network, 'a', { host: 'ellie' })
  knock(again)
  for (let i = 0; i < 20; i++) for (const each of [network, all[0], again]) each.pass(0.05)
  assert.equal(again.heard('over')[0].why, 'sent home')

  const old = sits(network, 'old', { host: 'ellie' })
  network.send('old', 'ellie', { n: 1, a: 0, m: { is: 'hello', version: 0, card: {} } })
  for (let i = 0; i < 20; i++) for (const each of [network, all[0], old]) each.pass(0.05)
  assert.equal(all[0].crew.friends().length, 2)
})

test('somebody who was away for too long hears that, instead of waiting', () => {
  const { network, all: [ellie, sam], wait } = crew({}, 'ellie', 'sam')
  network.cut('sam')
  for (let t = 0; t < 26; t += 0.05) (network.pass(0.05), ellie.pass(0.05)) // his computer was asleep
  network.cut('sam', false)
  rub(sam, 'table', 0.5)
  wait(2)
  assert.equal(sam.heard('over')[0].why, 'lost')
})

test('everybody goes their own way, sees who is where, and works there as if they were alone', () => {
  const { all, wait } = crew({ delay: 0.1 }, 'ellie', 'sam', 'kim')
  const [ellie, sam, kim] = all
  sam.goes('uncle')
  kim.goes('town')
  wait(1)
  assert.deepEqual([ellie.at, sam.at, kim.at], ['aunt', 'uncle', 'town'])
  for (const each of all) assert.deepEqual(Object.fromEntries(each.crew.friends().map(({ id, place }) => [id, place])), Object.fromEntries(all.filter((other) => other !== each).map(({ id, at }) => [id, at])))
  assert.deepEqual(all.map((each) => each.crew.runs()), [true, true, true])
  sam.session.accept('uncle')
  scrub(sam, 'desk')
  rub(ellie, 'table', 0.5)
  wait(1)
  assert.deepEqual(all.map((each) => each.session.money()), [30, 30, 30], 'whoever did it, wherever they were')
  assert.deepEqual(all.map((each) => each.session.jobs().uncle), ['done', 'done', 'done'])
  assert.deepEqual(all.map((each) => each.session.day()), [1, 1, 1])
  wait(30) // the first evening is on its way
  assert.deepEqual(all.map((each) => Math.round(each.session.clock().at)), Array(3).fill(Math.round(ellie.session.clock().at)))
})

test('whoever comes back finds it the way the others left it, and whoever came first can leave', () => {
  const { all, wait } = crew({ delay: 0.1 }, 'ellie', 'sam', 'kim')
  const [ellie, sam, kim] = all
  sam.session.tug()
  wait(0.5)
  ellie.goes('town') // it was her computer that kept an eye on the place
  wait(1)
  assert.equal(sam.crew.runs() !== kim.crew.runs(), true, 'exactly one of them does now')
  for (let y = 0.05; y < 1; y += 0.2) rub(sam, 'shelf', y, 1)
  wait(0.5)
  assert.ok(near(sam, kim, 'shelf') < 0.002)
  kim.goes('uncle')
  wait(0.5)
  sam.goes('uncle')
  wait(1.5)
  rub(kim, 'desk', 0.5)
  ellie.goes('aunt')
  wait(1)
  assert.ok(Math.abs(ellie.session.cleanliness('shelf') - 0.3) < 0.7 && ellie.session.cleanliness('shelf') > 0.05, 'she sees what they did after she left')
  assert.equal(ellie.session.covers().sheet, 0.5)
  rub(ellie, 'table', 0.5)
  sam.goes('aunt')
  rub(ellie, 'table', 0.2)
  wait(0.3)
  rub(ellie, 'table', 0.8)
  wait(1.5)
  assert.ok(near(ellie, sam, 'table') < 0.01, 'even what she did while he was on his way')
  assert.equal(sam.session.dirtAt('table', 0.5, 0.8), 0)
})

test('the night is over once everybody is in bed, wherever that is', () => {
  const { all: [ellie, sam], wait } = crew({}, 'ellie', 'sam')
  sam.goes('uncle')
  wait(1)
  sam.crew.bed(true)
  wait(1)
  assert.equal(ellie.crew.friends()[0].bed, true)
  assert.equal(ellie.session.day(), 1)
  ellie.crew.bed(true)
  wait(1)
  assert.deepEqual([ellie.session.day(), sam.session.day()], [2, 2])
  assert.equal(sam.session.takeEvents().filter(({ type }) => type === 'new day').length, 1)
  sam.crew.bed(true)
  sam.crew.bed(false)
  wait(0.2)
  ellie.crew.bed(true)
  wait(1)
  assert.equal(ellie.session.day(), 2, 'he got up again')
  sam.crew.leave()
  wait(1)
  assert.equal(ellie.session.day(), 3, 'and nobody waits for somebody who went home')
})

test('somebody with nothing but a rag can use what a friend brought, in every place they go', () => {
  const { all: [ellie, sam], wait } = crew({ ellie: { at: 'shed', pockets: { kept: ['vacuum'] }, card: { kept: ['vacuum'] } }, sam: { at: 'shed', pockets: { practice: 0 } } }, 'ellie', 'sam')
  assert.deepEqual(sam.session.tools(), ['rag', 'vacuum'])
  ellie.goes('attic')
  wait(1)
  sam.goes('attic')
  wait(1)
  assert.deepEqual([ellie.at, sam.at], ['attic', 'attic'])
  assert.deepEqual([ellie.session.tools(), sam.session.tools()], [['rag', 'vacuum'], ['rag', 'vacuum']])
  assert.deepEqual(sam.session.theirs().kept, [])
})
