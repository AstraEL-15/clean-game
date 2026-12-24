import test from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'
import { FILLERS } from '../src/townmap.js'

const DOOR = FILLERS.find(({ who }) => who).who

const table = (more) => ({ id: 'table', width: 1, height: 1, fine: 60, dirt: () => 1, ...more })
const rug = (more) => ({ id: 'rug', width: 1, height: 1, fine: 60, mess: 'crumbs', dirt: () => 1, ...more })
const start = (more) => createSession({ surfaces: [table(), rug()], things: [], practice: 99, ...more })
// Rubs back and forth along one lane of a surface.
function rub(who, { surface = 'table', tool = 'rag', y = 0.5, seconds = 1 } = {}) {
  for (let i = 0; i < seconds * 10; i++) {
    const [from, to] = i % 2 ? [0.95, 0.05] : [0.05, 0.95]
    who.stroke({ surface, tool, from: [from, y], to: [to, y], dt: 0.1 })
  }
}

test('two players clean the same thing, each with a rag and a piece of soap of their own', () => {
  const one = start()
  const two = one.join('two')
  const soap = one.soap().left
  rub(two, { y: 0.2 })
  assert.ok(one.cleanliness('table') > 0.1, 'he sees what the other one wiped off')
  assert.equal(one.cleanliness('table'), two.cleanliness('table'))
  assert.equal(one.fullness('rag'), 0, 'his own rag is still clean')
  assert.ok(two.fullness('rag') > 0)
  assert.equal(one.soap().left, soap, 'and he did not get tired from watching')
  assert.ok(two.soap().left < soap)

  rub(one, { y: 0.8 })
  const both = one.cleanliness('table')
  assert.ok(both > 0.2)
  assert.equal(two.dirtAt('table', 0.5, 0.8), 0)
  assert.ok(one.fullness('rag') > 0)
})

const bounds = { minX: -3, maxX: 3, minZ: -3, maxZ: 3, height: 3 }
const basket = { x: 2, z: 2, radius: 0.3, rim: 0.5 }
const room = { bounds, solids: [], basket }
const problems = [{ id: 'attic', house: 'aunt', pays: 25, tasks: ['rug'] }]
const houses = { aunt: { bonus: 50, treasure: 'pearl', snack: 'popcorn' } }
const folks = { aunt: { side: 'kind', chats: { small: [{ id: 'hi', ask: 'Hi?', replies: [{ say: 'Hi!', back: 'Hi!', feels: 1, tip: 2, gives: 'mint' }, { say: 'No.', back: 'Oh.', feels: -1 }] }], paid: [] }, words: [], power: { name: 'shine', blesses: true } } }
const atAunts = (pockets, more) => createSession({ surfaces: [table(), rug({ problem: 'attic' })], things: [{ id: 'sock', goes: 'basket', at: [0, 0, 0] }, { id: 'hat', goes: 'basket', at: [1, 0, 0] }], room, problems, houses, folks, job: { id: 'aunt', pays: 45, lends: ['vacuum'], tasks: ['table'] }, pockets: { practice: 99, ...pockets }, ...more })
const scrub = (who, about) => { for (let i = 0; i < 20 && who.cleanliness(about?.surface ?? 'table') < 1; i++) for (let y = 0.05; y < 1; y += 0.1) (rub(who, { ...about, y, seconds: 0.4 }), who.washRag(), who.takeRag(), who.empty('vacuum')) }
const types = (events) => events.map(({ type }) => type)

test('everybody gets all of the pay, the snack and the practice, whoever did most of it', () => {
  const one = atAunts({ money: 10 })
  const two = one.join('two', { money: 3, practice: 6 })
  one.accept('aunt')
  scrub(one)
  one.pass(0.1)
  assert.deepEqual([one.money(), two.money()], [55, 48])
  assert.deepEqual([one.pocket(), two.pocket()], [{ popcorn: 1 }, { popcorn: 1 }])
  assert.deepEqual([one.practice(), two.practice()], [100, 7])
  const [his, theirs] = [one.takeEvents(), two.takeEvents()]
  assert.ok(types(his).includes('paid'))
  assert.ok(types(theirs).includes('paid'))
  assert.ok(types(theirs).includes('promoted'))
  assert.ok(!types(his).includes('promoted'), 'that was not his promotion')
  assert.deepEqual(two.jobs(), { aunt: 'done' })

  scrub(two, { surface: 'rug', tool: 'vacuum' })
  one.pass(0.1)
  assert.deepEqual([one.money(), two.money()], [80, 73])
  assert.deepEqual([one.celebrate('aunt'), one.money(), two.money()], [50, 130, 123], 'and the party is for both')
  assert.equal(two.celebrate('aunt'), 0, 'once')
})

test('nobody can use up what is in somebody else\'s pockets', () => {
  const one = atAunts({ pocket: { mint: 1 }, money: 20, bar: { left: 0.2 } })
  const two = one.join('two', { pocket: { mint: 1, popcorn: 2 }, money: 500, bar: { left: 0.2 } })
  assert.equal(two.use('mint'), true)
  assert.deepEqual([one.pocket(), two.pocket()], [{ mint: 1 }, { popcorn: 2 }])
  assert.ok(two.soap().left > one.soap().left)
  assert.equal(one.use('popcorn'), false, 'he has none')
  const price = two.buy('plaster')
  assert.ok(price > 0)
  assert.deepEqual([one.money(), two.money()], [20, 500 - price])
  assert.equal(one.pocket().plaster, undefined)
})

test('everybody has friends, a side and treasures of their own', () => {
  const party = { jobs: { aunt: 'done' }, solved: ['attic'], parties: ['aunt'] }
  const one = atAunts({ ...party, friends: { aunt: { points: 10, best: true } } })
  const two = one.join('two', { friends: { aunt: { points: 2 } } })
  assert.deepEqual([one.friend('aunt').points, two.friend('aunt').points], [10, 2])
  assert.equal(two.reply('aunt', 'small', 1).upset, true)
  assert.equal(one.friend('aunt').upset, null, 'she is only mad at one of them')
  assert.equal(one.reply('aunt', 'small', 0).tip, 2)
  assert.deepEqual([one.money(), two.money()], [2, 0], 'a tip is personal')
  assert.notDeepEqual(one.path(), two.path())
  assert.equal(two.bless('aunt'), false, 'he never learned that')
  assert.equal(one.bless('aunt'), true)
  assert.deepEqual(two.blessed(), ['aunt'], 'but the house is blessed for everybody')
  assert.equal(one.claim('aunt'), 'pearl')
  assert.equal(two.treasure('aunt'), 'open', 'there is one for him, too')
  assert.equal(two.claim('aunt'), 'pearl')
  assert.deepEqual([one.treasures(), two.treasures()], [['pearl'], ['pearl']])
})

test('everybody has two hands, and there is only one bin', () => {
  const one = atAunts({ jobs: { aunt: 'accepted' } }, { room: { ...room, basket: { ...basket, swallows: true } }, saved: { bin: { full: 1 } } })
  const two = one.join('two')
  assert.equal(one.grab('sock'), true)
  assert.equal(two.held(), null)
  assert.equal(two.grab('sock'), false, 'not out of his hands')
  assert.equal(two.grab('hat'), true)
  assert.deepEqual([one.held(), two.held()], ['sock', 'hat'])
  assert.deepEqual(one.things().map(({ by }) => by), [undefined, 'two'], 'he sees who has the other one')
  one.toss({ from: [0, 1, 0], to: [0, 0, 1] })
  assert.deepEqual([one.held(), two.held()], [null, 'hat'])
  for (let i = 0; i < 120; i++) one.pass(1 / 60)

  assert.equal(two.liftBin(), false, 'with a hat in his hands')
  assert.equal(one.liftBin(), true)
  assert.deepEqual([one.carryingBin(), two.carryingBin()], [true, false])
  assert.equal(one.stroke({ surface: 'table', tool: 'rag', from: [0, 0], to: [1, 0], dt: 0.1 }).problem, 'hands full')
  assert.equal(two.stroke({ surface: 'table', tool: 'rag', from: [0, 0], to: [1, 0], dt: 0.1 }).problem, null)
  assert.equal(two.putBinBack(), false)
  assert.equal(two.emptyBin(), false)
  assert.equal(one.emptyBin(), true)
  assert.equal(two.binFullness(), 0)
})

test('time belongs to everybody, but everybody rests on their own', () => {
  const one = atAunts({ jobs: { aunt: 'done' }, bar: { left: 0.3 }, clock: { at: 100 } })
  const two = one.join('two', { bar: { left: 0.3 }, clock: { at: 900 }, day: 40 })
  assert.deepEqual([two.day(), two.clock().at], [1, 100], 'it is as late as it is here, not as it was at home')
  for (let i = 0; i < 600; i++) two.pass(1 / 60)
  assert.equal(one.clock().at, 100, 'only the place itself turns the sky')
  assert.ok(two.soap().left > 0.5)
  assert.equal(one.soap().left, 0.3)
  one.pass(5)
  assert.equal(two.clock().at, 105)
})

test('what travels along is split in two: what is his, and what is the town\'s', () => {
  const one = atAunts({ jobs: { aunt: 'done' }, money: 12, pocket: { mint: 1 }, day: 9, clock: { at: 300 } })
  const [his, town] = [one.theirs(), one.town()]
  assert.deepEqual(Object.keys(his).filter((key) => key in town), [], 'nothing is in both halves')
  assert.deepEqual({ ...his, ...town }, one.pockets(), 'and nothing is missing')
  for (const mine of ['bar', 'carried', 'kept', 'specials', 'bought', 'pocket', 'money', 'friends', 'practice', 'treasures', 'errand', 'story']) assert.ok(mine in his, mine)
  for (const shared of ['jobs', 'solved', 'day', 'clock', 'today', 'parties', 'found', 'called', 'trouble', 'rival', 'boss', 'sneaks']) assert.ok(shared in town, shared)

  // Somebody from another town comes along, with a save of his own.
  const home = { jobs: { uncle: 'done' }, solved: ['roof'], day: 30, clock: { at: 700 }, money: 99, kept: ['spray'], practice: 12 }
  const two = one.join('two', home)
  assert.deepEqual([two.money(), two.practice(), two.day(), two.jobs()], [99, 12, 9, { aunt: 'done' }])
  scrub(two, { surface: 'rug', tool: 'vacuum' })
  one.pass(0.1)
  const back = createSession({ surfaces: [], things: [], problems, houses, folks, pockets: { ...home, ...two.theirs() } })
  assert.deepEqual([back.money(), back.day(), back.jobs(), back.pocket()], [124, 30, { uncle: 'done' }, { popcorn: 1 }], 'he keeps what he earned, and his town is still his')
  assert.deepEqual(two.pockets(), { ...two.theirs(), ...one.town() }, 'and on the way to the next house he takes this town along')
})

test('a parcel is in one pair of hands, and so is the pay for bringing it', () => {
  const place = () => ({ x: 1, z: 1, turn: 0 })
  let seed = 1
  const random = () => (seed = (seed * 9301 + 49297) % 233280) / 233280
  const one = createSession({ surfaces: [], things: [], pockets: { jobs: { germaphobe: 'done' } }, random })
  const two = one.join('two')
  for (let i = 0; i < 60 && !two.errand(); i++) {
    one.outing({ from: 'shop', goal: null, knows: { family: true, shop: true }, place })
    two.meet()
  }
  assert.ok(two.errand())
  assert.equal(one.errand(), null)
  const before = [one.money(), two.money()]
  assert.deepEqual(before[0], before[1], 'advice comes with a dollar for everybody')
  const { to, pays } = two.errand()
  assert.equal(one.deliver(to), 0)
  assert.equal(two.deliver(to), pays)
  assert.deepEqual([one.money(), two.money()], [before[0], before[1] + pays])
})

test('there is a plate for everybody at breakfast', () => {
  const pancake = { id: 'pancake', breakfast: true, food: 0.6, pep: 0.3 }
  const one = createSession({ surfaces: [], things: [], snacks: [pancake, { id: 'chips', kind: 'popcorn', food: 0.4, pep: 0.1 }], pockets: { bar: { left: 0.3, hungry: 0.8 } } })
  const two = one.join('two', { bar: { left: 0.3, hungry: 0.8 } })
  assert.equal(one.eat('pancake'), true)
  assert.equal(one.eat('pancake'), false, 'he had his')
  assert.equal(one.wants('pancake'), false)
  assert.deepEqual(one.snacks(), ['chips'])
  assert.deepEqual(two.snacks(), ['pancake', 'chips'])
  assert.equal(two.fed(), false)
  assert.equal(two.eat('pancake'), true)
  assert.equal(two.fed(), true)
  assert.equal(two.eat('chips'), true)
  assert.equal(one.eat('chips'), false, 'but whatever lies around is for whoever sees it first')
})

test('somebody leaves in the middle of everything, and nothing is lost', () => {
  const swallows = { ...room, basket: { ...basket, swallows: true } }
  const one = atAunts({ jobs: { aunt: 'accepted' } }, { room: swallows, saved: { bin: { full: 1 } } })
  const two = one.join('two', { money: 7 })
  const three = one.join('three')
  assert.equal(one.join('two'), null, 'one name, one person')
  assert.deepEqual(one.crew(), ['first', 'two', 'three'])
  rub(two)
  const [clean, dirty] = [one.cleanliness('table'), two.fullness('rag')]
  two.grab('hat')
  three.liftBin()
  const his = one.leave('two')
  assert.deepEqual([his.money, his.carried.rag > 0, dirty > 0], [7, true, true])
  assert.equal(one.cleanliness('table'), clean, 'what he wiped off stays off')
  for (let i = 0; i < 120; i++) one.pass(1 / 60)
  assert.equal(one.things().find(({ id }) => id === 'hat').state, 'resting', 'he let go of it')
  assert.equal(one.grab('hat'), true)
  one.toss({ from: [0, 1, 0], to: [0, 0, 1] })
  for (let i = 0; i < 120; i++) one.pass(1 / 60)
  one.leave('three')
  assert.equal(one.liftBin(), true, 'the bin is back where he belongs')
  assert.equal(one.leave('nobody'), null)
  assert.equal(one.leave('first'), null, 'whoever has always been here stays')
  assert.deepEqual(one.crew(), ['first'])
})

test('a save from before anybody could join has the parcel, the breakfast and the blessing in other places, and still works', () => {
  const save = JSON.parse('{"practice":21,"bar":{"left":0.6,"hungry":0.2},"carried":{"rag":0.4},"money":87,"kept":["spray"],"story":true,"day":12,"jobs":{"aunt":"done"},"solved":["attic"],"parties":["aunt"],"treasures":["pearl"],"blessings":{"on":["aunt"],"day":12},"today":{"problem":null,"done":2,"fed":true},"out":{"now":null,"errand":{"from":"lemom","to":"castor","pays":5},"trip":4},"friends":{"aunt":{"points":10,"best":true}},"pocket":{"mint":2},"bought":["washer"]}')
  const to = (save.out.errand.to = DOOR)
  const one = atAunts(undefined, { pockets: save })
  assert.equal(one.fed(), true)
  assert.deepEqual(one.errand(), { from: 'lemom', to, pays: 5 })
  assert.deepEqual([one.money(), one.treasures(), one.pocket(), one.day(), one.practice()], [87, ['pearl'], { mint: 2 }, 12, 21])
  assert.deepEqual(one.blessed(), ['aunt'])
  // Written down the new way and read again, it's all still there.
  const again = atAunts(undefined, { pockets: JSON.parse(JSON.stringify(one.pockets())) })
  assert.deepEqual(again.pockets(), one.pockets())
  assert.equal(again.deliver(to), 5)
  assert.equal(atAunts(undefined, { pockets: again.pockets() }).errand(), null, 'and a parcel is only delivered once')
})

test('a damaged guest is still a guest', () => {
  const one = atAunts()
  for (const [i, was] of [null, 7, 'x', [], { bar: 3, carried: 'y', money: -4, pocket: [1], friends: 9, errand: { to: 'nowhere' }, treasures: { a: 1 }, kept: 'all' }].entries()) {
    const two = one.join(`guest ${i}`, was)
    assert.deepEqual([two.money(), two.errand(), two.treasures(), two.pocket()], [0, null, [], {}])
    rub(two)
    assert.ok(two.fullness('rag') > 0)
  }
})

test('whoever is not doing it hears which surfaces look different now', () => {
  const one = start()
  const two = one.join('two', { practice: 99 })
  const three = one.join('three')
  rub(two)
  assert.deepEqual([one.scrubbed(), two.scrubbed(), three.scrubbed()], [['table'], [], ['table']], 'he saw it himself, of course')
  assert.deepEqual(one.scrubbed(), [], 'only once')
  rub(one)
  assert.deepEqual([one.scrubbed(), two.scrubbed()], [[], ['table']])
  two.sneeze('table', [0.5, 0.5], 0.3)
  assert.deepEqual(one.scrubbed(), ['table'], 'soap is worth looking at, too')
  one.leave('two')
  rub(one)
  assert.deepEqual(one.scrubbed(), [])
})
