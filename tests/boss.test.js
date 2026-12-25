// Pulp Friction, the fruit seller who can't stop slicing. Clean out-cleans him, with a little help from a coconut.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'
import { STALL } from '../src/boss.js'
import { nextStop } from '../src/homes.js'

const yard = { germaphobe: 'done', floorunder: 'done', septic: 'done', slasher: 'done' }
const town = (pockets = {}, more = {}) => createSession({ surfaces: STALL, things: [], pockets: { jobs: yard, practice: 30, kept: ['spray', 'vacuum', 'duster', 'washer'], day: 9, money: 100, ...pockets }, ...more })
const wait = (game, seconds) => { for (let i = 0; i < seconds * 60; i++) game.pass(1 / 60) }

test('he only shows up once the yard at the end of the street is paid for, and then he waits', () => {
  assert.equal(town({ jobs: { ...yard, slasher: 'accepted' } }).boss(), null)
  const game = town()
  assert.equal(game.boss().state, 'waits')
  wait(game, 60)
  assert.deepEqual([game.boss().state, game.boss().health, game.boss().covered], ['waits', 1, 0])
})

// Lets time go by and keeps everything that happened.
const watch = (game, seconds, each) => {
  const seen = []
  for (let i = 0; i < seconds * 60; i++) {
    game.pass(1 / 60)
    each?.(i / 60)
    seen.push(...game.takeEvents())
  }
  return seen
}
const [COUNTER, STREET] = STALL.map(({ id }) => id)

test('once Clean says hello the slicing starts, and the stall gets dirtier and dirtier', () => {
  const game = town()
  assert.equal(game.fight(), true)
  assert.equal(game.fight(), false, 'one fight at a time')
  assert.equal(game.boss().state, 'frenzy')
  const seen = watch(game, 10)
  const landed = seen.filter(({ type }) => type === 'splat')
  assert.ok(landed.length >= 10, `${landed.length} slices in ten seconds`)
  assert.deepEqual([...new Set(landed.map(({ surface }) => surface))].sort(), [COUNTER, STREET].sort(), 'on the counter and in front of it')
  for (const { surface, spot: [x, y] } of landed) assert.ok(game.dirtAt(surface, x, y) > 0.5, 'and every one of them leaves a splat')
  const early = game.boss().covered
  assert.ok(early > 0.05 && early < 0.5, `${early} after ten seconds`)
  watch(game, 10)
  assert.ok(game.boss().covered > early * 1.3)
})

test('you see a slice coming before it lands', () => {
  const game = town()
  game.fight()
  const seen = watch(game, 6)
  const first = seen.find(({ type }) => type === 'sliced')
  const landed = seen.find(({ type }) => type === 'splat')
  assert.ok(first.flies > 0.3, 'it is in the air for a moment')
  assert.deepEqual([first.surface, first.spot, first.fruit], [landed.surface, landed.spot, landed.fruit])
  assert.ok(seen.indexOf(first) < seen.indexOf(landed))
})

// Rubs at whatever is dirty until it's gone, or until the time is up. Says what else happened.
const tidyUp = (game, seconds) => {
  const seen = []
  for (let t = 0; t < seconds; t += 0.25) {
    const spots = STALL.flatMap(({ id, width, height }) => Array.from({ length: 300 }, (_, i) => [id, ((i % 30) + 0.5) * (width / 30), (Math.floor(i / 30) + 0.5) * (height / 10)]))
    const [surface, x, y] = spots.reduce((a, b) => (game.dirtAt(...b) > game.dirtAt(...a) ? b : a))
    game.stroke({ surface, tool: surface === COUNTER ? 'rag' : 'washer', from: [x - 0.25, y], to: [x + 0.25, y], dt: 0.25 })
    seen.push(...watch(game, 0.25))
  }
  return seen
}

test('cleaning up after him is what hurts him, and it never makes the stall count as finished', () => {
  const game = town()
  game.fight()
  watch(game, 8)
  assert.equal(game.boss().health, 1, 'making a mess costs him nothing')
  const { covered } = game.boss()
  game.stroke({ surface: STREET, tool: 'rag', from: [1, 1], to: [3, 1], dt: 1 })
  assert.equal(game.boss().health, 1, 'and the wrong tool does nothing')
  const seen = tidyUp(game, 10)
  assert.ok(game.boss().health < 0.95, `${game.boss().health}`)
  assert.ok(game.boss().covered < covered)
  assert.equal(seen.some(({ type }) => type === 'finished' || type === 'promoted'), false)
})

test('juice drips right off: his mess never fills up the rag', () => {
  const game = town()
  game.fight()
  watch(game, 20)
  tidyUp(game, 20)
  assert.equal(game.fullness('rag'), 0)
})

test('a coconut on the head hurts him, and stops the slicing for a while', () => {
  const game = town()
  assert.equal(game.bonk(), false, 'not before the fight')
  game.fight()
  watch(game, 5)
  assert.equal(game.bonk(), true)
  const { state, health } = game.boss()
  assert.equal(state, 'stunned')
  assert.ok(health < 1 && health > 0.85, `${health}: it helps, but it takes more than coconuts`)
  watch(game, 1) // what was in the air already comes down
  const quiet = watch(game, 4)
  assert.deepEqual(quiet.filter(({ type }) => type === 'sliced' || type === 'splat'), [])
  assert.equal(game.bonk(), false, 'he only sees stars once at a time')
  assert.equal(game.boss().health, health)
  assert.ok(tidyUp(game, 1).every(({ type }) => type !== 'splat'))
  assert.ok(game.boss().health < health, 'and that is the moment to clean')
  const after = watch(game, 6)
  assert.ok(after.some(({ type }) => type === 'recovers'))
  assert.ok(after.some(({ type }) => type === 'splat'), 'and then he goes on')
  assert.equal(game.boss().state, 'frenzy')
  assert.equal(game.bonk(), true)
})

test('with his whole stall under fruit it starts over, right away, and it costs nothing', () => {
  const game = town()
  const before = game.pockets()
  game.fight()
  const seen = watch(game, 200)
  const [swamped] = seen.filter(({ type }) => type === 'swamped')
  assert.ok(swamped, 'standing around loses it')
  assert.equal(seen.filter(({ type }) => type === 'swamped').length, 1)
  assert.deepEqual(game.boss(), { state: 'waits', health: 1, covered: 0, panics: false, tried: true }, 'he rinsed it all off himself')
  const { money, practice, kept, carried, jobs, pocket } = game.pockets()
  assert.deepEqual({ money, practice, kept, carried, jobs, pocket }, { money: before.money, practice: before.practice, kept: before.kept, carried: before.carried, jobs: before.jobs, pocket: before.pocket })
  assert.equal(game.fight(), true, 'and again')
})

test('nobody has to hurry: doing nothing at all takes more than a minute to lose', () => {
  for (let i = 0; i < 5; i++) {
    const game = town()
    game.fight()
    let lost = null
    watch(game, 200, (t) => { if (lost === null && game.boss().state === 'waits') lost = t })
    assert.ok(lost > 60 && lost < 150, `${lost} seconds`)
  }
})

// Plays it the way it's meant: a coconut whenever that helps, and cleaning in between.
const beat = (game, seconds = 300) => {
  const seen = []
  for (let t = 0; t < seconds && game.boss().state !== 'beaten'; t += 2) {
    game.bonk()
    seen.push(...tidyUp(game, 2))
  }
  return seen
}

test('when his health is gone he is done for good: the mess goes, and Clean gets his prize once', () => {
  const game = town()
  game.fight()
  const seen = beat(game)
  assert.deepEqual(game.boss(), { state: 'beaten', health: 0, covered: 0, panics: false, tried: true })
  const won = seen.filter(({ type }) => type === 'beaten')
  assert.deepEqual(won, [{ type: 'beaten', amount: 60 }])
  assert.equal(game.money(), 160)
  assert.deepEqual(watch(game, 20), [], 'not another slice, and nothing in the air')
  assert.deepEqual([game.fight(), game.bonk(), game.money()], [false, false, 160])
})

test('coconuts alone would take forever, and so would cleaning without any', () => {
  const nutty = town()
  nutty.fight()
  let hits = 0
  watch(nutty, 90, () => { if (nutty.bonk()) hits++ })
  assert.notEqual(nutty.boss().state, 'beaten', `${hits} coconuts in a minute and a half`)
  const time = (play) => {
    const game = town()
    game.fight()
    let seconds = 0
    for (; seconds < 600 && game.boss().state !== 'beaten'; seconds += 2) play(game)
    return seconds
  }
  const both = time((game) => { game.bonk(); tidyUp(game, 2) })
  assert.ok(both > 45 && both < 240, `${both} seconds`)
})

test('while he sees stars, cleaning hurts him twice as much', () => {
  const lost = (stunned) => {
    let i = 0
    const game = town({}, { random: () => (i = (i * 7 + 3) % 101) / 101 }) // the same fruit in the same places
    game.fight()
    watch(game, 12)
    if (stunned) game.bonk()
    const before = game.boss().health
    for (let x = 0.3; x < 4.5; x += 0.4) game.stroke({ surface: STREET, tool: 'washer', from: [x, 1.25], to: [x + 0.4, 1.25], dt: 0.5 })
    return before - game.boss().health
  }
  const [awake, dizzy] = [lost(false), lost(true)]
  assert.ok(awake > 0, `${awake}`)
  assert.ok(Math.abs(dizzy / awake - 2) < 0.01, `${dizzy / awake} times as much`)
})

test('with little health left he panics, and slices faster', () => {
  const game = town()
  game.fight()
  assert.equal(game.boss().panics, false)
  const slices = (seconds) => watch(game, seconds).filter(({ type }) => type === 'sliced').length
  const calm = slices(12)
  while (!game.boss().panics) {
    game.bonk()
    tidyUp(game, 1)
  }
  const { health } = game.boss()
  assert.ok(health > 0.15 && health < 0.4, `${health}`)
  while (game.boss().state !== 'frenzy') watch(game, 0.5)
  assert.ok(slices(12) > calm * 1.2)
})

const saved = (game) => JSON.parse(JSON.stringify(game.save()))
const reload = (save) => createSession({ surfaces: STALL, things: [], saved: save })

test('he stays beaten after a break and in every other place, and half a fight is no fight', () => {
  const game = town()
  game.fight()
  watch(game, 15)
  const halfway = reload(saved(game))
  assert.deepEqual(halfway.boss(), { state: 'waits', health: 1, covered: 0, panics: false, tried: true })
  assert.equal(halfway.fight(), true)
  beat(game)
  assert.equal(reload(saved(game)).boss().state, 'beaten')
  assert.equal(town(game.pockets()).boss().state, 'beaten')
  assert.equal(town(game.pockets()).money(), 160)
})

test('a save from before he existed, or a broken one, just finds him waiting', () => {
  for (const boss of [undefined, null, 7, 'beaten', [], { beaten: 'maybe' }, { state: 'beaten' }]) assert.equal(town({ boss }).boss().state, 'waits', JSON.stringify(boss))
})

test('Clean can walk away from it whenever he likes, and it costs nothing', () => {
  const game = town()
  assert.equal(game.retreat(), false)
  game.fight()
  watch(game, 15)
  assert.equal(game.retreat(), true)
  assert.deepEqual(game.boss(), { state: 'waits', health: 1, covered: 0, panics: false, tried: true })
  assert.deepEqual(watch(game, 5), [])
  beat(game, 0)
  game.fight()
  beat(game)
  assert.equal(game.retreat(), false, 'winning is winning')
  assert.equal(game.boss().state, 'beaten')
})

test('nothing happens while the game is paused', () => {
  const game = town()
  game.fight()
  for (let i = 0; i < 600; i++) game.pass(1 / 60, { paused: true })
  assert.deepEqual(game.takeEvents(), [])
})

test('the arrow points at him when he opens, but not over somebody who is waiting for Clean', () => {
  assert.equal(nextStop(town()), 'market')
  assert.equal(nextStop(town(), { awaited: true }), 'family', 'his parents first')
  assert.equal(nextStop(town({ jobs: { ...yard, slasher: 'accepted' } })), 'slasher')
  // Somebody he already lost to can wait until everything else is done.
  const problems = [{ id: 'noise', house: 'slasher', pays: 30, again: 15, tasks: ['x'] }]
  const game = town({}, { problems })
  assert.equal(nextStop(game), 'market')
  game.fight()
  game.retreat()
  assert.equal(nextStop(game), 'slasher')
  assert.equal(nextStop(town(game.pockets(), { problems })), 'slasher', 'also tomorrow')
  assert.equal(nextStop(town({ ...game.pockets(), solved: ['noise'] }, { problems })), 'market')
  game.fight()
  beat(game)
  assert.equal(nextStop(town({ ...game.pockets(), solved: ['noise'] }, { problems })), null)
})

test('a belly-slide through the juice counts too, but not on a clean street', () => {
  const folks = { floorunder: { chats: { small: [], paid: [] }, words: [], power: { name: 'Belly Slide', slides: true } } }
  const game = town({ friends: { floorunder: { points: 10, best: true } } }, { folks })
  game.fight()
  assert.equal(game.slide({ surface: STREET, from: [0.2, 1], to: [4.4, 1] }), false)
  watch(game, 12)
  assert.equal(game.slide({ surface: STREET, from: [0.2, 1], to: [4.4, 1] }), true)
  assert.ok(game.boss().health < 1)
  assert.equal(watch(game, 0.1).some(({ type }) => type === 'finished'), false)
})

test('a friend\'s belly-slide hurts him just as much at everybody\'s computer', () => {
  const folks = { floorunder: { chats: { small: [], paid: [] }, words: [], power: { name: 'Belly Slide', slides: true } } }
  const [one, two] = [1, 2].map(() => town({ friends: { floorunder: { points: 10, best: true } } }, { folks }))
  one.join('two'), two.join('one')
  one.share(), two.share()
  two.follows({ place: true }) // what he slices is decided at the first one
  const tell = () => [[one, 'one', two], [two, 'two', one]].map(([from, name, to]) => [name, to, from.takeDeeds()]).forEach(([name, to, deeds]) => JSON.parse(JSON.stringify(deeds)).forEach((deed) => to.happened(name, deed)))
  one.fight()
  for (let i = 0; i < 720; i++) one.pass(1 / 60), two.pass(1 / 60), tell()
  const before = one.boss().health
  assert.equal(two.slide({ surface: STREET, from: [0.2, 1], to: [4.4, 1] }), true)
  tell()
  assert.ok(two.boss().health < before)
  assert.ok(Math.abs(one.boss().health - two.boss().health) < 1e-3, `${one.boss().health} and ${two.boss().health}`)
})
