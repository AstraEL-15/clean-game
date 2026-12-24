import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'

// A floor so filthy that nobody ever gets done with it, and a desk nobody notices.
const floor = { id: 'floor', width: 6, height: 6, fine: 40, dirt: () => 90 }
const start = (pockets, more) => createSession({ surfaces: [floor], practice: 99, pockets, ...more })
const about = (value, wanted, slack = 0.02) => assert.ok(Math.abs(value - wanted) <= slack, `${value} instead of about ${wanted}`)

// Rubs for this many seconds, without a break. Says how long it took if until() came first.
function rub(game, seconds, until = () => false, tool = 'rag') {
  for (let t = 0; t < seconds; t += 0.1) {
    if (until()) return t
    game.stroke({ surface: 'floor', tool, from: [1 + (t % 4), 1], to: [1.2 + (t % 4), 3], dt: 0.1 })
    game.pass(0.1)
  }
  return seconds
}
const rest = (game, seconds) => { for (let t = 0; t < seconds; t += 0.1) game.pass(0.1) }
const soap = (game) => game.soap()

test('a fresh piece of soap is whole, and work wears it down', () => {
  const game = start()
  assert.deepEqual(soap(game), { left: 1, most: 1, hungry: 0, dirty: 0, cold: 0, bruised: 0, loaded: 0 })
  rub(game, 10)
  assert.ok(soap(game).left < 0.95 && soap(game).left > 0.6, `${soap(game).left} left after ten seconds`)
})

test('by day some soap always stays, and empty only makes Clean slow', () => {
  const game = start({ bar: { left: 0.2 } })
  rub(game, 60)
  about(soap(game).left, 0.15, 0.001)
  assert.equal(game.weariness(), 1)
  const before = game.dirtAt('floor', 5, 5)
  game.stroke({ surface: 'floor', tool: 'rag', from: [5, 5], to: [5, 5], dt: 1 })
  assert.ok(game.dirtAt('floor', 5, 5) < before, 'he never stops')
})

test('resting takes about 40 seconds from empty', () => {
  const game = start({ bar: { left: 0 } })
  rest(game, 20)
  assert.ok(soap(game).left > 0.45 && soap(game).left < 0.65, `${soap(game).left} after twenty seconds`)
  rest(game, 22)
  about(soap(game).left, soap(game).most, 0.001)
})

// --- Hunger ---

const lunch = [{ id: 'sandwich', food: 0.5, pep: 0.2 }, { id: 'coffee', food: 0, pep: 1 }]

test('hunger makes the soap smaller, bit by bit, and work makes him hungrier than hanging around', () => {
  const [idle, busy] = [start(), start()]
  rest(idle, 120)
  rub(busy, 120)
  assert.ok(soap(idle).hungry > 0.05 && soap(idle).hungry < 0.2, `${soap(idle).hungry} after two lazy minutes`)
  assert.ok(soap(busy).hungry > soap(idle).hungry * 2, `${soap(busy).hungry} after two busy ones`)
  about(soap(idle).most, 1 - 0.6 * soap(idle).hungry, 0.001)
})

test('starving takes 60 percent, and no rest in the world brings that back', () => {
  const game = start({ bar: { left: 0.2, hungry: 1 } })
  rest(game, 300)
  about(soap(game).most, 0.4, 0.001)
  about(soap(game).left, 0.4, 0.001)
})

test('only food cures hunger: a drink wakes him up and leaves him as hungry as he was', () => {
  const game = start({ bar: { left: 0.2, hungry: 0.8 } }, { snacks: lunch })
  assert.equal(game.eat('coffee'), true)
  about(soap(game).hungry, 0.8, 0.001)
  about(soap(game).left, 0.52, 0.001)
  assert.equal(game.eat('sandwich'), true)
  about(soap(game).hungry, 0.3, 0.001)
  about(soap(game).left, 0.72, 0.001)
})

test('nobody eats without a reason: full and wide awake, he leaves it', () => {
  const game = start({}, { snacks: lunch })
  assert.equal(game.eat('sandwich'), false)
  assert.equal(game.eat('coffee'), false)
  assert.deepEqual(game.snacks(), ['sandwich', 'coffee'])
  const peckish = start({ bar: { left: 0.7, hungry: 0.5 } }, { snacks: lunch })
  assert.equal(peckish.eat('coffee'), false, 'the soap is as big as it gets, so a drink is no use')
  assert.equal(peckish.eat('sandwich'), true)
})

test('nobody gets hungry while the game is paused or somebody is talking', () => {
  const game = start()
  for (let t = 0; t < 600; t++) game.pass(1, { paused: true })
  assert.equal(soap(game).hungry, 0)
})

// --- Dirt, cold, bruises and heavy things ---

test('dirty work sticks hair on the soap, a filthy rag sticks it on faster, and any water takes it off', () => {
  const [tidy, filthy] = [start(), start({ carried: { rag: 99 } })]
  // This floor fills up a clean rag in no time, so only the first moment tells them apart.
  rub(tidy, 0.1)
  rub(filthy, 0.1)
  assert.ok(soap(tidy).dirty > 0, `${soap(tidy).dirty}`)
  assert.ok(soap(filthy).dirty > soap(tidy).dirty * 1.5, `${soap(filthy).dirty} with a filthy rag`)
  assert.equal(filthy.washRag(), true)
  assert.equal(soap(filthy).dirty, 0, 'his arms were in the water anyway')
  rub(tidy, 60)
  assert.ok(soap(tidy).dirty > 0.05 && soap(tidy).dirty < 0.8, `${soap(tidy).dirty}`)
  assert.ok(tidy.rinse() > 0.05)
  assert.equal(soap(tidy).dirty, 0)
  assert.equal(tidy.rinse(), 0, 'there is nothing left to rinse')
})

test('under water nothing sticks, and what did comes off by itself', () => {
  const game = start({ bar: { left: 1, dirty: 0.5 } }, { room: { water: true, bounds: { minX: -9, maxX: 9, minZ: -9, maxZ: 9, height: 3 }, basket: { x: 0, z: 0, radius: 0.3, rim: 0.5 }, solids: [] }, things: [] })
  rub(game, 5)
  rest(game, 12)
  assert.equal(soap(game).dirty, 0)
})

test('each trouble takes its share, and has a cure of its own', () => {
  const worst = { hungry: 1, dirty: 1, cold: 1, bruised: 1 }
  const takes = { hungry: 0.6, dirty: 0.15, cold: 0.2, bruised: 0.3 }
  const cures = {
    hungry: (game) => game.eat('feast'),
    dirty: (game) => game.rinse(),
    cold: (game) => game.warm(1),
    bruised: (game) => game.heal(1),
  }
  const table = [{ id: 'feast', food: 1, pep: 0 }]
  for (const trouble of Object.keys(takes)) {
    const only = start({ bar: { left: 1, [trouble]: 1 } }, { snacks: table })
    about(soap(only).most, 1 - takes[trouble], 0.001)
    for (const [cure, apply] of Object.entries(cures)) {
      const game = start({ bar: { left: 1, ...worst } }, { snacks: table })
      apply(game)
      assert.equal(soap(game)[trouble], cure === trouble ? 0 : 1, `the cure for ${cure} on ${trouble}`)
    }
  }
  assert.equal(soap(start({ bar: { left: 1, ...worst } })).most, 0.15, 'with everything at once, a bit still stays')
})

test('a cure gives back at once what he had not used up yet', () => {
  const game = start({ bar: { left: 1, bruised: 1 } })
  about(soap(game).left, 0.7, 0.001)
  game.heal(1)
  about(soap(game).left, 1, 0.001)
})

test('something heavy squashes the soap for as long as he carries it', () => {
  const game = start()
  game.pass(0.1, { load: 1 })
  about(soap(game).most, 0.75, 0.001)
  game.pass(0.1, { load: 0.4 })
  about(soap(game).most, 0.9, 0.001)
  game.pass(0.1)
  assert.equal(soap(game).loaded, 0)
  about(soap(game).left, 1, 0.001)
})

test('a fall knocks a corner off, up to a point, and sleep brings it back', () => {
  const bounds = { minX: -9, maxX: 9, minZ: -9, maxZ: 9, height: 3 }
  const room = { bounds, basket: { x: 0, z: 0, radius: 0.3, rim: 0.5 }, solids: [], bed: { minX: 1, maxX: 2, minZ: 1, maxZ: 3, top: 0.5, made: true } }
  const game = start({ bar: { left: 0.3, hungry: 0.4, dirty: 0.5 } }, { room, things: [] })
  game.bruise(0.6)
  game.bruise(0.6)
  assert.equal(soap(game).bruised, 1)
  assert.equal(game.sleep(), true)
  const { left, most, hungry, dirty, bruised } = soap(game)
  assert.deepEqual([hungry, dirty, bruised], [0.4, 0.5, 0], 'nobody wakes up fed or washed')
  assert.equal(left, most)
})

test('he says so once when something starts to bother him, and again only after it got better', () => {
  const news = (game) => (game.pass(0.01), game.takeEvents().filter(({ type, of }) => type === 'trouble' && of !== 'dirty').map(({ of }) => of))
  const game = start({ bar: { left: 1, hungry: 0.39 } }, { snacks: [{ id: 'feast', food: 1, pep: 0 }] })
  rub(game, 30)
  assert.deepEqual(news(game), ['hungry'])
  rub(game, 30)
  assert.deepEqual(news(game), [])
  game.bruise(0.5)
  assert.deepEqual(news(game), ['bruised'])
  game.heal(1)
  game.bruise(0.5)
  assert.deepEqual(news(game), ['bruised'])
})

// --- Everybody who makes it last longer ---

test('golden soap, a second wind and breakfast make it last longer, and never fill it faster', () => {
  const folks = { aunt: { side: 'kind', chats: { small: [], paid: [] }, power: { name: 'Second Wind', lasts: 1.5 } } }
  const houses = { aunt: { bonus: 10, treasure: 'golden soap' } }
  const plain = { jobs: { aunt: 'done' } }
  const rich = { ...plain, treasures: ['golden soap'], friends: { aunt: { points: 10, best: true } }, today: { fed: true } }
  const lasts = (pockets) => { const game = start(pockets, { folks, houses }); return rub(game, 400, () => soap(game).left <= 0.151) }
  const fills = (pockets) => { const game = start({ ...pockets, bar: { left: 0.2 } }, { folks, houses }); rest(game, 10); return soap(game).left }
  assert.ok(lasts(rich) > lasts(plain) * 2, `${lasts(rich)} and ${lasts(plain)} seconds`)
  assert.equal(fills(rich), fills(plain))
})

// --- Saves ---

test('the soap travels along and is remembered, and so is everything that is wrong with it', () => {
  const game = start({ bar: { left: 0.5, hungry: 0.3, dirty: 0.2, cold: 0.1, bruised: 0.4 } })
  assert.deepEqual(soap(start(game.pockets())), soap(game))
  assert.deepEqual(soap(start(undefined, { saved: game.save() })), soap(game))
})

test('an older save only knew how much energy he had, and that is how much soap is left', () => {
  const game = start({ energy: 0.4 })
  assert.deepEqual(soap(game), { left: 0.4, most: 1, hungry: 0, dirty: 0, cold: 0, bruised: 0, loaded: 0 })
  assert.equal('energy' in game.pockets(), false)
})

test('a damaged save is a fresh piece of soap', () => {
  for (const bar of ['jam', null, [], { left: 'x', hungry: NaN, dirty: -4, bruised: {} }]) assert.equal(soap(start({ bar })).left, 1, JSON.stringify(bar))
  assert.equal(soap(start({ bar: { left: 1, hungry: 99 } })).hungry, 1)
})

// --- Choosing what to eat ---

test('a short press takes the one that fits, and wastes as little as possible', () => {
  const inside = { mint: 1, popcorn: 1, banano: 1, can: 1, plaster: 1, 'fresh rag': 1 }
  const fits = (bar, more = {}, tool = 'spray') => start({ bar, pocket: inside, ...more }).fits(tool)
  assert.equal(fits({ left: 1 }), null, 'nothing is wrong with him')
  assert.equal(fits({ left: 0.15 }), 'can', 'dead tired and not hungry')
  assert.equal(fits({ left: 0.6 }), 'mint', 'a whole can would be a waste')
  assert.equal(fits({ left: 0.75, hungry: 0.4 }), 'popcorn', 'a bit hungry')
  assert.equal(fits({ left: 0.3, hungry: 0.8 }), 'banano', 'hungry and tired')
  assert.equal(fits({ left: 1, bruised: 0.9 }), 'plaster')
  assert.equal(fits({ left: 1 }, { carried: { rag: 99 } }, 'rag'), 'fresh rag')
  assert.equal(fits({ left: 1 }, { carried: { rag: 99 } }, 'spray'), null, 'he is not even holding it')
  assert.equal(start({ bar: { left: 0.2 } }).fits('rag'), null, 'an empty pocket')
})

test('while he chooses he sees what each of them would do, and that is exactly what happens', () => {
  const pockets = { bar: { left: 0.3, hungry: 0.5, bruised: 0.6 }, pocket: { banano: 2, plaster: 1, 'fresh rag': 1 } }
  const choices = start(pockets).choices('rag')
  assert.deepEqual(choices.map(({ kind, amount, helps }) => [kind, amount, helps]), [['banano', 2, true], ['plaster', 1, true], ['fresh rag', 1, false]])
  for (const { kind, after } of choices.slice(0, 2)) {
    const game = start(pockets)
    assert.equal(game.use(kind), true)
    about(soap(game).left, after.left, 1e-9)
    about(soap(game).most, after.most, 1e-9)
  }
})

test('a snack he does not need right now goes in his pocket instead, but breakfast stays on the table', () => {
  const snacks = [{ id: 'banano 1', kind: 'banano', food: 0.6, pep: 0.3 }, { id: 'pancake', kind: 'pancake', food: 0.3, pep: 0.3, breakfast: true }]
  const game = start({}, { snacks })
  assert.equal(game.pack('banano 1'), true)
  assert.deepEqual(game.pocket(), { banano: 1 })
  assert.equal(game.pack('banano 1'), false)
  assert.equal(game.pack('pancake'), false)
  assert.deepEqual(game.snacks(), ['pancake'])
})

test('whoever pays him also feeds him, with something of their own', () => {
  const desk = (id, more) => ({ id, width: 1, height: 0.5, fine: 40, dirt: () => 1, ...more })
  const game = createSession({
    surfaces: [desk('desk'), desk('shelf', { problem: 'dust' })], practice: 99, pockets: { jobs: { aunt: 'accepted' } },
    job: { id: 'aunt', pays: 10, lends: [], tasks: ['desk'] },
    problems: [{ id: 'dust', house: 'aunt', pays: 5, tasks: ['shelf'] }], houses: { aunt: { bonus: 1, treasure: 'x', snack: 'popcorn' } },
  })
  const wipe = (id) => { for (let i = 0; i < 400 && game.cleanliness(id) < 1; i++) game.stroke({ surface: id, tool: 'rag', from: [0, (i % 6) * 0.1], to: [1, (i % 6) * 0.1], dt: 0.05 }) }
  wipe('desk')
  game.pass(0.1)
  assert.deepEqual(game.takeEvents().find(({ type }) => type === 'paid'), { type: 'paid', job: 'aunt', amount: 10, gives: 'popcorn' })
  assert.deepEqual(game.pocket(), { popcorn: 1 })
  const next = createSession({ surfaces: [desk('shelf', { problem: 'dust' })], practice: 99, pockets: { ...game.pockets(), today: {} }, job: { id: 'aunt', pays: 10, lends: [], tasks: ['desk'] }, problems: [{ id: 'dust', house: 'aunt', pays: 5, tasks: ['shelf'] }], houses: { aunt: { bonus: 1, treasure: 'x', snack: 'popcorn' } } })
  for (let i = 0; i < 400 && next.cleanliness('shelf') < 1; i++) next.stroke({ surface: 'shelf', tool: 'rag', from: [0, (i % 6) * 0.1], to: [1, (i % 6) * 0.1], dt: 0.05 })
  next.pass(0.1)
  assert.equal(next.takeEvents().find(({ type }) => type === 'solved').gives, 'popcorn')
  assert.deepEqual(next.pocket(), { popcorn: 2 })
})

test('a friend helps with a bruise: kind words back, or a song', () => {
  const chat = { id: 'hi', ask: 'Hello?', replies: [{ say: 'Nice hat.', back: 'Oh, you!', feels: 1 }, { say: 'No.', back: 'Hmpf.', feels: 0 }] }
  const folks = { aunt: { side: 'kind', chats: { small: [chat], paid: [] } } }
  const hurt = () => start({ jobs: { aunt: 'done' }, bar: { left: 1, bruised: 1 } }, { folks })
  const [kind, cool, sung] = [hurt(), hurt(), hurt()]
  kind.reply('aunt', 'small', 0)
  cool.reply('aunt', 'small', 1)
  sung.serenade('aunt')
  assert.ok(soap(kind).bruised <= 0.5)
  assert.equal(soap(cool).bruised, 1)
  assert.ok(soap(sung).bruised <= 0.5)
})
