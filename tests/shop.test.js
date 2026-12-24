// Sir Plus's shop: what things cost, what Clean can afford, and how far away the car is.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'
import { CAR, WARES, howFar, milestones } from '../src/wares.js'
import { FAMILY_CASH, FAMILY_HOUSE, GOODS, HER_WAY, HIS_WAY, LEMOM_HABITS, SODA_HABITS, goodsBox } from '../src/familyhouse.js'
import { JOBS, PROBLEMS } from '../src/jobs.js'
import { TREATS } from '../src/pocket.js'
import { letsIn, nextStop } from '../src/homes.js'
import { checkHouse } from './explore.js'

const [WASHER, DUSTER] = ['power washer', 'long duster']
const HOUSES = Object.values(JOBS).filter(({ house }) => house)
const PAID = { jobs: { germaphobe: 'done' } }
const shop = (pockets = {}, more = {}) => createSession({ surfaces: [], things: [], tools: [], wares: WARES, pockets: { ...PAID, ...pockets }, ...more })
const needed = () => shop({}, { problems: PROBLEMS }) // somebody has problems left for him
const priceOf = (id) => WARES.find((ware) => ware.id === id).price

test('the power washer costs $40 and the long duster $10', () => {
  const session = shop({ money: 50 })
  assert.equal(session.buy(WASHER), 40)
  assert.equal(session.money(), 10)
  assert.equal(session.buy(DUSTER), 10)
  assert.equal(session.money(), 0)
})

test('the first pay covers the power washer, and one more problem covers the duster', () => {
  const session = shop({ money: JOBS.germaphobe.pays })
  assert.ok(session.buy(WASHER))
  assert.ok(session.money() + Math.min(...PROBLEMS.map(({ pays, again }) => Math.min(pays, again))) >= 10)
})

test('nothing is sold twice, or to somebody who can not pay for it', () => {
  const session = shop({ money: 30 })
  assert.deepEqual(session.offer(WASHER), { id: WASHER, price: 40, state: 'short', short: 10 })
  assert.equal(session.buy(WASHER), 0)
  assert.equal(session.money(), 30)
  const rich = shop({ money: 500 })
  assert.equal(rich.offer(WASHER).state, 'yours to buy')
  rich.buy(WASHER)
  assert.equal(rich.offer(WASHER).state, 'sold')
  assert.equal(rich.buy(WASHER), 0)
  assert.equal(rich.money(), 460)
  assert.equal(rich.buy('a cloud'), 0)
})

test('the duster he buys comes along to every job, and stays', () => {
  const session = shop({ money: 100 })
  assert.equal(session.tools().includes('duster'), false)
  session.buy(DUSTER)
  assert.ok(session.tools().includes('duster'))
  const later = createSession({ surfaces: [], things: [], tools: [], pockets: session.pockets() })
  assert.ok(later.tools().includes('duster'))
})

test('he can buy as many mints as he likes, and they go in his pocket', () => {
  const session = shop({ money: 100 })
  const before = session.pocket().mint ?? 0
  session.buy('mint')
  session.buy('mint')
  assert.equal(session.pocket().mint, before + 2)
  assert.equal(session.offer('mint').state, 'yours to buy')
})

test('a plaster takes a bruise off his soap, and Sir Plus never runs out of them', () => {
  const session = shop({ money: 100 })
  session.bruise(0.3)
  assert.ok(session.soap().bruised > 0.2)
  assert.equal(session.buy('plaster'), 3)
  assert.equal(session.offer('plaster').state, 'yours to buy')
  assert.ok(session.use('plaster'))
  assert.equal(session.soap().bruised, 0)
})

test('every house pays with a snack of its own', () => {
  const snacks = HOUSES.map(({ house }) => house.snack)
  assert.equal(new Set(snacks).size, HOUSES.length)
  assert.ok(snacks.every((snack) => TREATS[snack].food > 0))
})

test('everything but sweets and rags comes PLUS a free mint', () => {
  const session = shop({ money: 1000 })
  session.buy(WASHER)
  assert.deepEqual(session.pocket(), { mint: 1 })
  session.buy('garden gnome')
  assert.deepEqual(session.pocket(), { mint: 2 })
  session.buy('fresh rag')
  assert.deepEqual(session.pocket(), { mint: 2, 'fresh rag': 1 })
})

test('whatever else he buys, there is always enough left for the next tool', () => {
  let n = 7
  const roll = (sides) => (n = (n * 16807) % 2147483647) % sides
  for (let life = 0; life < 80; life++) {
    let session = shop({ money: JOBS.germaphobe.pays })
    for (let i = 0; i < 60; i++) {
      const { id, tool } = WARES[roll(WARES.length)]
      const next = [WASHER, DUSTER].find((each) => session.offer(each).state !== 'sold')
      if (session.buy(id) && !tool && next) assert.ok(session.money() >= priceOf(next), `${id} left $${session.money()} for the ${next}`)
      if (roll(6) === 0) session = shop({ ...session.pockets(), money: session.money() + 15 })
    }
  }
})

test('he says so when something would cost him the next tool', () => {
  const session = shop({ money: 45 })
  const gnome = WARES.find(({ home, price }) => home && price > 5 && price < 45).id
  assert.equal(session.offer(gnome).state, 'saving')
  assert.equal(session.offer(gnome).for, WASHER)
  assert.equal(session.buy(gnome), 0)
  session.buy(WASHER)
  assert.equal(session.offer(gnome).state, 'short')
})

test('everything he bought is still his tomorrow, whatever a damaged save says', () => {
  const session = shop({ money: 1000 })
  const goods = WARES.filter(({ home }) => home).map(({ id }) => id)
  goods.forEach((id) => session.buy(id))
  assert.deepEqual(session.bought().sort(), [...goods].sort())
  const later = createSession({ surfaces: [], things: [], wares: WARES, saved: JSON.parse(JSON.stringify(session.save())) })
  assert.deepEqual(later.bought().sort(), [...goods].sort())
  // Also in places that never heard of the shop.
  const elsewhere = createSession({ surfaces: [], things: [], pockets: session.pockets() })
  assert.deepEqual(shop(elsewhere.pockets()).bought().sort(), [...goods].sort())
  for (const bought of [null, 7, 'gnome', { a: 1 }, [null, 4, 'a cloud', 'toString']]) assert.deepEqual(shop({ bought }).bought(), [])
})

test('the car costs $100,000, and every dollar brings it closer', () => {
  assert.equal(CAR, 100000)
  assert.equal(howFar(0), 0)
  assert.equal(howFar(100000), 1)
  assert.equal(howFar(5000000), 1)
  for (let money = 0; money < 2000; money++) assert.ok(howFar(money + 1) > howFar(money))
})

test('even the first pay is a step you can see', () => {
  assert.ok(howFar(45) > 0.2)
  assert.ok(howFar(70) - howFar(45) > 0.02)
  assert.ok(howFar(810) < 0.7) // there's a long road left after this chapter
  const stops = milestones.map(howFar)
  assert.deepEqual(stops, [...stops].sort((a, b) => a - b))
  assert.equal(stops.at(-1), 1)
})

test('the shop opens once he has earned something, and Gee P.S. goes there when nobody needs him and there is a tool to buy', () => {
  assert.equal(letsIn('shop', {}), false)
  assert.equal(letsIn('shop', { germaphobe: 'accepted' }), false)
  assert.equal(letsIn('shop', PAID.jobs), true)
  assert.equal(nextStop(shop(), { shopping: true }), 'shop')
  assert.equal(nextStop(needed(), { shopping: true }), 'germaphobe')
  assert.equal(nextStop(shop(), { awaited: true, shopping: true }), 'family')
})

test('the first time there is something to buy, he looks at the shop before he goes to work, but never before he has told his parents', () => {
  assert.equal(nextStop(needed(), { shopping: true, curious: true }), 'shop')
  assert.equal(nextStop(needed(), { awaited: true, shopping: true, curious: true }), 'family')
  assert.equal(nextStop(needed(), { curious: true }), 'germaphobe')
})

// Everything he could ever buy for the house, all at once.
const spots = WARES.filter(({ home }) => home).map(({ id }) => ({ id, ...GOODS[id] }))
test('there is a spot at home for everything he can buy, and none of them are in each other\'s way', () => {
  for (const { id, room, x, z, floor = 0 } of spots) {
    assert.ok(room, `${id} has nowhere to go`)
    assert.equal(FAMILY_HOUSE.roomAt(x, z, floor), room, id)
  }
  for (const a of spots) for (const b of spots) if (a !== b && a.room === b.room) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.6, `${a.id} and ${b.id}`)
})

// The same house, only fuller: nobody may get stuck behind a gnome.
checkHouse('family house with everything in it', FAMILY_HOUSE, {
  from: [1.3, 7.8], levels: { living: [0, 3] }, cash: FAMILY_CASH, extra: spots.filter(({ hangs }) => !hangs).map(({ id }) => goodsBox(id)),
  residents: { Lemom: { habits: LEMOM_HABITS, size: HER_WAY }, 'Soda Pop': { habits: SODA_HABITS, size: HIS_WAY } },
  setup: () => ({ surfaces: [], things: [{ id: 'sock 1', goes: 'basket', at: [1, 0.2, 1] }], room: FAMILY_HOUSE }),
})
