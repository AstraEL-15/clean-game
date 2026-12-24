// Days, and houses with more than one problem.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'

const wait = (game, seconds) => { for (let i = 0; i < seconds * 60; i++) game.pass(1 / 60) }

// A bedroom with a bed that is already made, and an aunt's house with more wrong with it than she let on.
const bounds = { minX: -2, maxX: 2, minZ: -2, maxZ: 2, height: 3 }
const basket = { x: 1.5, z: 1.5, radius: 0.3, rim: 0.5 }
const bed = { minX: -2, maxX: -1, minZ: -1, maxZ: 1, top: 0.5 }
const snacks = [{ id: 'banano', kind: 'banano', food: 0.6, pep: 0.35 }]
const patch = (id, problem) => ({ id, width: 0.4, height: 0.4, dirt: () => 1, ...(problem && { problem }) })
const problems = [
  { id: 'aunt attic', house: 'aunt', pays: 25, tasks: ['cobweb', 'trunk'] },
  { id: 'aunt cellar', house: 'aunt', pays: 25, tasks: ['jam'] },
  { id: 'uncle roof', house: 'uncle', pays: 30, tasks: ['moss'] },
]
const bedroom = (pockets, more) => {
  const game = createSession({ surfaces: [patch('desk')], things: [], room: { bounds, solids: [], basket, bed }, snacks, problems, pockets, ...more })
  while (game.covers().blanket < 1) game.tug()
  wait(game, 0.1)
  return game
}
const aunt = (pockets, more) => createSession({
  surfaces: [patch('table'), patch('cobweb', 'aunt attic'), patch('trunk', 'aunt attic'), patch('jam', 'aunt cellar')],
  things: [], room: { bounds, solids: [], basket }, problems, pockets,
  job: { id: 'aunt', pays: 45, lends: ['spray'], tasks: ['table'] }, ...more,
})
const scrub = (game, surface) => { for (let i = 0; i < 40 && game.cleanliness(surface) < 1; i++) for (let y = 0.04; y < 0.4; y += 0.08) {
  if (game.stroke({ surface, tool: 'rag', from: [0, y], to: [0.4, y], dt: 0.5 }).problem) return
  game.washRag()
  game.takeRag()
} }
const met = { jobs: { aunt: 'done' }, day: 2 }

test('before his first pay, a day only ends when Clean goes to bed', () => {
  const game = bedroom()
  assert.equal(game.day(), 1)
  scrub(game, 'desk')
  wait(game, 600)
  assert.equal(game.day(), 1)
  const visit = aunt(game.pockets())
  scrub(visit, 'table')
  wait(visit, 1)
  assert.equal(visit.day(), 1)
  assert.equal(visit.sleep(), false, 'there is no bed for him here')
  assert.equal(visit.day(), 1)
  const back = bedroom(visit.pockets())
  assert.equal(back.sleep(), true)
  assert.equal(back.day(), 2)
  assert.equal(bedroom(back.pockets()).day(), 2)
  assert.equal(bedroom(undefined, { saved: back.save() }).day(), 2)
})

test('nobody sleeps in a mess, or with their hands full', () => {
  const game = createSession({ surfaces: [], things: [{ id: 'pillow', goes: 'bed', at: [0, 0, 0] }], room: { bounds, solids: [], basket, bed } })
  assert.equal(game.sleep(), false)
  assert.equal(game.day(), 1)
  assert.deepEqual(game.takeEvents(), [])
})

test('after a night in bed Clean is wide awake, and breakfast is back', () => {
  const tired = bedroom({ energy: 0.05 })
  tired.eat('banano')
  assert.deepEqual(tired.snacks(), [])
  tired.takeEvents()
  assert.equal(tired.sleep(), true)
  assert.equal(tired.soap().left, 1)
  assert.deepEqual(tired.snacks(), ['banano'])
  assert.deepEqual(tired.takeEvents(), [{ type: 'new day', day: 2 }])
})

const list = (game, house = 'aunt') => game.problems(house).map(({ id, solved, chosen }) => `${id}${solved ? ' solved' : ''}${chosen ? ' chosen' : ''}`)

test('the first job comes first: until it is paid, nobody mentions the rest, and there is no mess from it', () => {
  const game = aunt({ jobs: { aunt: 'accepted' } })
  assert.deepEqual(list(game), [])
  assert.equal(game.has('table'), true)
  assert.equal(game.has('jam'), false)
  assert.equal(game.cleanliness('jam'), 0)
  assert.equal(game.choose('aunt cellar'), false)
})

test('after that every open problem in the house is on the list, and Clean picks one', () => {
  const game = aunt(met)
  assert.deepEqual(list(game), ['aunt attic', 'aunt cellar'])
  assert.deepEqual(['cobweb', 'trunk', 'jam'].map(game.has), [true, true, true])
  assert.equal(game.chosen(), null)
  assert.equal(game.choose('aunt cellar'), true)
  assert.equal(game.chosen(), 'aunt cellar')
  assert.deepEqual(list(game), ['aunt attic', 'aunt cellar chosen'])
  assert.equal(game.choose('aunt attic'), true, 'he can change his mind')
  assert.deepEqual(list(game), ['aunt attic chosen', 'aunt cellar'])
  assert.equal(game.choose('uncle roof'), false, 'he never met the uncle')
  assert.equal(game.choose('a sandwich'), false)
  assert.deepEqual(list(game), ['aunt attic chosen', 'aunt cellar'])
  assert.deepEqual(list(bedroom(game.pockets())), ['aunt attic chosen', 'aunt cellar'], 'the same list at home')
})

test('just starting to clean something is picking it, too', () => {
  const game = aunt(met)
  const poke = { surface: 'jam', tool: 'rag', from: [0.2, 0.2], to: [0.2, 0.2] }
  assert.equal(game.stroke({ ...poke, dt: 0 }).problem, null)
  assert.equal(game.chosen(), null, 'only looking')
  game.stroke({ ...poke, dt: 0.1 })
  assert.equal(game.chosen(), 'aunt cellar')
  game.stroke({ ...poke, surface: 'table', dt: 0.1 })
  assert.equal(game.chosen(), 'aunt cellar', 'the first job is over')
})

test('a solved problem pays once, and stays solved, also after closing the game', () => {
  let game = aunt(met)
  scrub(game, 'cobweb')
  wait(game, 0.1)
  assert.equal(game.money(), 0, 'half a problem pays nothing yet')
  game = aunt(undefined, { saved: game.save() })
  assert.equal(game.cleanliness('cobweb'), 1)
  scrub(game, 'trunk')
  game.takeEvents()
  wait(game, 0.1)
  assert.equal(game.money(), 25)
  assert.deepEqual(game.takeEvents(), [{ type: 'solved', problem: 'aunt attic', amount: 25 }])
  assert.deepEqual(list(game), ['aunt attic solved', 'aunt cellar'])
  for (const after of [aunt(undefined, { saved: game.save() }), aunt(game.pockets()), aunt(game.pockets(), { saved: { surfaces: 'soup' } })]) {
    assert.deepEqual(list(after), ['aunt attic solved', 'aunt cellar'])
    assert.equal(after.cleanliness('trunk'), 1)
    scrub(after, 'trunk')
    wait(after, 0.1)
    assert.equal(after.money(), 25)
    assert.equal(after.choose('aunt attic'), false)
  }
})

test('he solves as many problems in a row as he likes, in any house, without ever going to bed', () => {
  let game = aunt({ jobs: { aunt: 'accepted' } })
  scrub(game, 'table')
  wait(game, 0.1)
  assert.equal(game.money(), 45)
  assert.deepEqual(list(game), ['aunt attic', 'aunt cellar'])
  for (const surface of ['cobweb', 'trunk', 'jam']) scrub(game, surface)
  wait(game, 0.1)
  assert.equal(game.money(), 95)
  assert.deepEqual(list(game), ['aunt attic solved', 'aunt cellar solved'])
  const pockets = game.pockets()
  game = createSession({ surfaces: [patch('moss', 'uncle roof')], things: [], problems, pockets: { ...pockets, jobs: { ...pockets.jobs, uncle: 'done' } }, job: { id: 'uncle', pays: 45, lends: [], tasks: [] } })
  assert.equal(game.choose('uncle roof'), true)
  scrub(game, 'moss')
  wait(game, 0.1)
  assert.equal(game.money(), 125)
  assert.equal(game.day(), 1)
})

test('the day knows how much he got done, and a night makes that nothing again', () => {
  const game = aunt({ jobs: { aunt: 'accepted' } })
  assert.equal(game.doneToday(), 0)
  scrub(game, 'table')
  wait(game, 0.1)
  assert.equal(game.doneToday(), 1)
  scrub(game, 'jam')
  wait(game, 0.1)
  assert.equal(game.doneToday(), 2)
  const home = bedroom(game.pockets())
  assert.equal(home.doneToday(), 2)
  home.sleep()
  assert.equal(home.doneToday(), 0)
})

test('an older save from the middle of a finished day just goes on', () => {
  const game = aunt({ ...met, today: { problem: null, over: true } })
  assert.equal(game.doneToday(), 1)
  assert.equal(game.choose('aunt cellar'), true)
  scrub(game, 'jam')
  wait(game, 0.1)
  assert.equal(game.money(), 25)
  assert.equal(aunt({ jobs: { aunt: 'done' } }).doneToday(), 0, 'and an even older one never heard of days')
})

test('messing the first room up again for fun leaves the rest of the house alone', () => {
  let game = aunt(met)
  scrub(game, 'cobweb')
  game = aunt(game.pockets(), { saved: game.keep() })
  assert.equal(game.cleanliness('cobweb'), 1)
  assert.equal(game.cleanliness('table'), 0)
})

test('damaged days or problems never stop the game', () => {
  const junk = [null, true, -5, 1e99, NaN, '', 'soup', [], {}, [null], ['x'], { a: 1 }, { problem: 7 }, { problem: 'aunt attic', over: 'soup' }]
  for (const part of ['day', 'solved', 'today']) {
    for (const bad of junk) {
      const what = `${part}: ${JSON.stringify(bad)}`
      const game = aunt({ ...met, [part]: bad })
      assert.ok(Number.isInteger(game.day()) && game.day() >= 1, what)
      assert.equal(game.problems('aunt').length, 2, what)
      const home = bedroom(game.pockets())
      assert.equal(home.sleep(), true, what)
      const next = aunt(home.pockets())
      scrub(next, 'jam')
      wait(next, 0.1)
      assert.equal(next.money(), 25, what)
    }
  }
})

test('a big floor can keep track of its dirt in less detail, and cleans just the same', () => {
  const floors = [undefined, 80].map((fine) => {
    const game = createSession({ practice: 99, surfaces: [{ id: 'floor', width: 2, height: 1, fine, dirt: () => 1 }] })
    game.stroke({ surface: 'floor', tool: 'rag', from: [0.3, 0.5], to: [1.2, 0.5], dt: 0.5 })
    return game
  })
  const [plain, coarse] = floors
  assert.equal(coarse.dirtPicture('floor').cols, 160)
  assert.equal(plain.dirtPicture('floor').cols, 320)
  assert.equal(coarse.dirtAt('floor', 0.7, 0.5), 0)
  assert.equal(coarse.dirtAt('floor', 0.7, 0.8), 1)
  for (const what of ['cleanliness', 'fullness']) {
    const [a, b] = floors.map((game) => game[what](what === 'fullness' ? 'rag' : 'floor'))
    assert.ok(Math.abs(a - b) < a * 0.04, `${what}: ${a} and ${b}`)
  }
})

// Clean's own bed at home, which his mom makes, and what she puts on the table.
const pancakes = [{ id: 'pancake 1', kind: 'pancake', food: 0.3, pep: 0.3, breakfast: true }, { id: 'pancake 2', kind: 'pancake', food: 0.3, pep: 0.3, breakfast: true }]
const athome = (pockets, more) => createSession({ surfaces: [patch('desk')], things: [], room: { bounds, solids: [], basket, bed: { ...bed, made: true } }, snacks: pancakes, problems, pockets, ...more })

test('a bed that is always made is ready to sleep in', () => {
  const game = athome()
  assert.equal(game.sleep(), true)
  assert.equal(game.day(), 2)
})

test('there is always room for breakfast', () => {
  const game = athome()
  assert.equal(game.soap().left, 1)
  assert.equal(game.eat('pancake 1'), true)
  assert.deepEqual(game.snacks(), ['pancake 2'])
  assert.equal(game.fed(), true)
})

test('after breakfast Clean lasts longer, all day, wherever he goes', () => {
  const uses = (pockets) => {
    const visit = aunt(pockets)
    visit.stroke({ surface: 'table', tool: 'rag', from: [0, 0.1], to: [0.4, 0.1], dt: 1 })
    return 1 - visit.soap().left
  }
  const hungry = athome({ jobs: { aunt: 'accepted' } })
  const fed = athome({ jobs: { aunt: 'accepted' } })
  fed.eat('pancake 1')
  const [without, once] = [uses(hungry.pockets()), uses(fed.pockets())]
  assert.ok(once < without * 0.85 && once > without * 0.7, `${once} against ${without}`)
  fed.eat('pancake 2')
  assert.equal(uses(fed.pockets()), once, 'two pancakes are not twice as good')
  fed.sleep()
  assert.equal(fed.fed(), false)
  assert.equal(uses(fed.pockets()), without)
})
