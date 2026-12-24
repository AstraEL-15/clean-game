// What Clean says back: friendship, extras, and winning somebody back who is boiling.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'

const wait = (game, seconds) => { for (let i = 0; i < seconds * 60; i++) game.pass(1 / 60) }

const bounds = { minX: -2, maxX: 2, minZ: -2, maxZ: 2, height: 3 }
const basket = { x: 1.5, z: 1.5, radius: 0.3, rim: 0.5 }
const bed = { minX: -2, maxX: -1, minZ: -1, maxZ: 1, top: 0.5, made: true }
const patch = (id, problem) => ({ id, width: 0.4, height: 0.4, dirt: () => 1, ...(problem && { problem }) })
// An aunt who has three things to ask, and one more once she has paid.
const folks = {
  aunt: {
    chats: {
      small: [
        { id: 'weather', ask: 'Nice weather?', replies: [
          { say: 'Lovely, like you.', back: 'Oh!', feels: 1, gives: 'mint' },
          { say: 'It is weather.', back: 'It is.', feels: 0 },
          { say: 'It smells like you.', back: 'OUT!', feels: -1 },
        ] },
        { id: 'hat', ask: 'How is my hat?', replies: [
          { say: 'Tall.', back: 'TALL!', feels: 1, gives: 'fresh rag' },
          { say: 'Dead.', back: 'DEAD?!', feels: -1 },
        ] },
        { id: 'soup', ask: 'Soup?', replies: [
          { say: 'Please.', back: 'Good!', feels: 1 },
          { say: 'Is it the hat?', back: 'IT IS NOT THE HAT!', feels: -1 },
        ] },
      ],
      paid: [
        { id: 'thanks', ask: 'Was it awful?', replies: [
          { say: 'It was a pleasure.', back: 'Have a coin!', feels: 1, tip: 5 },
          { say: 'It was you.', back: 'ME?!', feels: -1 },
        ] },
      ],
    },
    boils: { from: 3, every: 4, over: ['a stamp', 'a pigeon'] },
    power: { name: 'Deep breath', lasts: 1.5 },
    words: [
      { replies: [{ say: 'Calm down.', back: 'I AM CALM!' }, { say: 'You were right.', back: 'I was?', right: true }] },
      { replies: [{ say: 'It is your hat.', back: 'THE HAT IS FINE!' }, { say: 'I like the hat.', back: 'You do?', right: true }] },
    ],
  },
}
const problems = [{ id: 'aunt attic', house: 'aunt', pays: 25, tasks: ['cobweb'] }, { id: 'aunt cellar', house: 'aunt', pays: 25, tasks: ['jam'] }]
const aunt = (pockets, more) => createSession({
  surfaces: [patch('table'), patch('cobweb', 'aunt attic'), patch('jam', 'aunt cellar')],
  things: [], room: { bounds, solids: [], basket }, problems, folks, pockets,
  job: { id: 'aunt', pays: 45, lends: [], tasks: ['table'] }, ...more,
})
const bedroom = (pockets, more) => createSession({ surfaces: [], things: [], room: { bounds, solids: [], basket, bed }, problems, folks, pockets, ...more })
const nextDay = (game) => {
  const home = bedroom(game.pockets())
  assert.equal(home.sleep(), true)
  return aunt(home.pockets())
}
const scrub = (game, surface) => { for (let i = 0; i < 40 && game.cleanliness(surface) < 1; i++) for (let y = 0.04; y < 0.4; y += 0.08) {
  if (game.stroke({ surface, tool: 'rag', from: [0, y], to: [0.4, y], dt: 0.5 }).problem) return
  game.washRag()
  game.takeRag()
} }
const met = { jobs: { aunt: 'done' }, day: 3 } // the first morning she could boil over is behind them
const points = (game) => game.friend('aunt').points
// Says whatever is worst, or best.
const say = (game, kind, better) => {
  const { replies } = game.chat('aunt', kind)
  const sorted = replies.map(({ feels }, i) => [feels, i]).sort((a, b) => (better ? b[0] - a[0] : a[0] - b[0]))
  return game.reply('aunt', kind, sorted[0][1])
}

test('what Clean says back changes how much she likes him', () => {
  const game = aunt(met)
  assert.equal(points(game), 0)
  assert.equal(game.chat('aunt', 'small').ask, 'Nice weather?')
  say(game, 'small', true)
  assert.equal(points(game), 1)
  const next = nextDay(game)
  say(next, 'small', false)
  assert.equal(points(next), 0)
})

test('a good answer can bring something for his pocket', () => {
  const game = aunt(met)
  assert.deepEqual(game.pocket(), {})
  assert.equal(say(game, 'small', true).gives, 'mint')
  assert.deepEqual(game.pocket(), { mint: 1 })
  const next = nextDay(game)
  assert.equal(say(next, 'small', true).gives, 'fresh rag')
  assert.deepEqual(next.pocket(), { mint: 1, 'fresh rag': 1 })
})

test('small talk happens once a day, with something new to talk about every time', () => {
  let game = aunt(met)
  const heard = []
  for (let day = 0; day < 6; day++) {
    if (!game.friend('aunt').upset) {
      heard.push(game.chat('aunt', 'small').id)
      say(game, 'small', true)
      assert.equal(game.chat('aunt', 'small'), null)
      assert.equal(game.reply('aunt', 'small', 0), null, 'nobody can answer a question twice')
    }
    game = nextDay(game)
  }
  assert.deepEqual(heard.slice(0, 4), ['weather', 'hat', 'soup', 'weather'])
})

test('the pay is the same whatever he says, and a tip comes on top', () => {
  for (const [better, tip] of [[true, 5], [false, 0]]) {
    const game = aunt({ jobs: { aunt: 'accepted' } })
    assert.equal(game.chat('aunt', 'paid'), null, 'nothing to talk about yet')
    scrub(game, 'table')
    wait(game, 0.1)
    assert.equal(game.money(), 45)
    assert.equal(game.chat('aunt', 'paid').ask, 'Was it awful?')
    assert.equal(say(game, 'paid', better).tip, tip)
    assert.equal(game.money(), 45 + tip)
    assert.equal(game.chat('aunt', 'paid'), null)
  }
})

test('nobody can be rude enough to make their pay smaller', () => {
  let game = aunt({ jobs: { aunt: 'accepted' } })
  say(game, 'small', false)
  scrub(game, 'table')
  wait(game, 0.1)
  assert.equal(game.money(), 45)
  game = nextDay(game)
  if (game.chat('aunt', 'small')) say(game, 'small', false)
  scrub(game, 'cobweb')
  wait(game, 0.1)
  assert.equal(game.money(), 70)
})

test('friendship never goes below nothing or above the most there is', () => {
  let game = aunt(met)
  say(game, 'small', false)
  assert.equal(points(game), 0)
  game = nextDay(game)
  for (let day = 0; day < 60; day++) {
    if (game.friend('aunt').upset) game.comfort('aunt', 'song')
    say(game, 'small', true)
    game = nextDay(game)
  }
  assert.equal(points(game), game.friend('aunt').most)
})

test('a wrapped mint wakes him up wherever he is', () => {
  const game = aunt({ ...met, bar: { left: 0.1 }, pocket: { mint: 1 } })
  assert.equal(game.use('mint'), true)
  assert.ok(game.soap().left > 0.4)
  assert.deepEqual(game.pocket(), {})
  assert.equal(game.use('mint'), false)
  const awake = aunt({ ...met, pocket: { mint: 1 } })
  assert.equal(awake.use('mint'), false, 'too awake to bother')
  assert.deepEqual(awake.pocket(), { mint: 1 })
})

test('a sealed fresh rag saves him a trip to the washing machine', () => {
  const game = aunt({ ...met, carried: { rag: 0.9 }, pocket: { 'fresh rag': 1 } })
  assert.equal(game.use('fresh rag'), true)
  assert.equal(game.fullness('rag'), 0)
  assert.equal(game.use('fresh rag'), false)
  const clean = aunt({ ...met, pocket: { 'fresh rag': 1 } })
  assert.equal(clean.use('fresh rag'), false, 'his rag is still clean')
  clean.stroke({ surface: 'table', tool: 'rag', from: [0, 0.1], to: [0.4, 0.1], dt: 0.5 })
  clean.washRag()
  assert.equal(clean.use('fresh rag'), true, 'his rag is in the wash')
  assert.equal(clean.bare(), false)
})

test('a rude answer makes her boil, and then there are no chats and no extras', () => {
  const game = aunt({ jobs: { aunt: 'accepted' } })
  assert.equal(game.friend('aunt').upset, null)
  assert.equal(say(game, 'small', false).upset, true)
  assert.equal(game.friend('aunt').upset.over, 'words')
  scrub(game, 'table')
  assert.equal(game.chat('aunt', 'small'), null)
})

const furious = (more) => {
  const game = aunt({ ...met, friends: { aunt: { points: 4 } }, ...more })
  say(game, 'small', false)
  assert.ok(game.friend('aunt').upset)
  assert.equal(points(game), 3)
  return game
}
const rightWords = (game) => game.comforts('aunt').find(({ way }) => way === 'words').replies.findIndex(({ right }) => right)

test('a song calms her down, and she likes him as much as before', () => {
  const game = furious()
  assert.equal(game.comfort('aunt', 'song').calm, true)
  assert.equal(game.friend('aunt').upset, null)
  assert.equal(points(game), 4)
})

test('so does a snack, if he has one', () => {
  const game = furious()
  assert.equal(game.comforts('aunt').find(({ way }) => way === 'snack').ready, false)
  assert.equal(game.comfort('aunt', 'snack'), null)
  assert.ok(game.friend('aunt').upset)
  const kind = furious({ pocket: { mint: 1 } })
  assert.equal(kind.comforts('aunt').find(({ way }) => way === 'snack').ready, true)
  assert.equal(kind.comfort('aunt', 'snack').calm, true)
  assert.deepEqual(kind.pocket(), {})
  assert.equal(points(kind), 4)
})

test('so do the right words. The wrong ones cost nothing, and then there are others to try', () => {
  const game = furious()
  const wrong = game.comfort('aunt', 'words', rightWords(game) ? 0 : 1)
  assert.equal(wrong.calm, false)
  assert.ok(wrong.back)
  assert.ok(game.friend('aunt').upset)
  assert.equal(points(game), 3)
  const before = game.comforts('aunt').find(({ way }) => way === 'words').replies[0].say
  assert.equal(before, 'It is your hat.')
  assert.equal(game.comfort('aunt', 'words', rightWords(game)).calm, true)
  assert.equal(points(game), 4)
})

test('so does good work', () => {
  const game = furious()
  scrub(game, 'cobweb')
  wait(game, 0.1)
  assert.equal(game.friend('aunt').upset, null)
  assert.ok(points(game) >= 4)
  assert.ok(game.takeEvents().some(({ type, who }) => type === 'calmed' && who === 'aunt'))
  assert.equal(game.chat('aunt', 'paid').id, 'thanks')
})

test('there is nothing to calm when nobody is upset', () => {
  const game = aunt(met)
  assert.deepEqual(game.comforts('aunt'), [])
  assert.equal(game.comfort('aunt', 'song'), null)
  assert.equal(points(game), 0)
})

test('however rude he was, for however long, she can always be won back', () => {
  let game = aunt(met)
  for (let day = 0; day < 30; day++) {
    if (game.chat('aunt', 'small')) say(game, 'small', false)
    const { upset } = game.friend('aunt')
    if (upset && day % 3) game.comfort('aunt', 'words', rightWords(game) ? 0 : 1)
    game = nextDay(game)
  }
  assert.ok(game.friend('aunt').upset)
  assert.equal(game.comfort('aunt', 'song').calm, true)
  assert.equal(game.friend('aunt').upset, null)
  for (let day = 0; day < 4; day++) {
    if (game.friend('aunt').upset) game.comfort('aunt', 'song')
    say(game, 'small', true)
    game = nextDay(game)
  }
  assert.ok(points(game) >= 4)
})

test('some mornings she boils over all by herself, and calming her down makes a friend', () => {
  let game = aunt({ ...met, day: 2 })
  const boiled = {}
  for (let day = 2; day < 12; day++) {
    if (game.friend('aunt').upset) {
      boiled[game.day()] = game.friend('aunt').upset.over
      const before = points(game)
      game.comfort('aunt', 'song')
      assert.equal(points(game), before + 1)
    }
    game = nextDay(game)
  }
  assert.deepEqual(boiled, { 3: 'a stamp', 7: 'a pigeon', 11: 'a stamp' })
})

test('she only boils over once they have met', () => {
  let home = bedroom({ day: 2 })
  home.sleep()
  assert.equal(aunt(home.pockets()).friend('aunt').upset, null)
})

test('nobody forgets: friendship, moods, pockets and what was said today are all kept', () => {
  const game = furious({ pocket: { mint: 2 } })
  const same = [aunt(undefined, { saved: JSON.parse(JSON.stringify(game.save())) }), aunt(JSON.parse(JSON.stringify(game.pockets())))]
  for (const each of same) {
    assert.deepEqual(each.friend('aunt'), game.friend('aunt'))
    assert.deepEqual(each.pocket(), { mint: 2 })
    each.comfort('aunt', 'song')
    assert.equal(points(each), 4)
    assert.equal(each.chat('aunt', 'small'), null, 'that was today already')
  }
})

test('saves from before anybody talked back still work, and so does nonsense', () => {
  for (const was of [met, { ...met, friends: 7, pocket: 'mint' }, { ...met, friends: { aunt: { points: 'many', upset: 9, said: 'yes', turn: -2 }, ghost: {} }, pocket: { mint: -3, anvil: 1 } }]) {
    const game = aunt(was)
    assert.deepEqual([points(game), game.friend('aunt').upset, game.pocket()], [0, null, {}])
    assert.equal(game.chat('aunt', 'small').id, 'weather')
  }
  assert.equal(createSession({ surfaces: [], things: [] }).friend('aunt'), null, 'and nobody has to know anybody')
})

test('good work makes friends too, even without a word', () => {
  const game = aunt({ jobs: { aunt: 'accepted' } })
  scrub(game, 'table')
  wait(game, 0.1)
  assert.equal(points(game), 1)
  say(game, 'paid', true)
  assert.equal(points(game), 2)
  const next = nextDay(game)
  scrub(next, 'cobweb')
  wait(next, 0.1)
  assert.equal(points(next), 3)
})

const nearly = { ...met, friends: { aunt: { points: 9 } } }
test('the best friends there are share something, but only once', () => {
  const game = aunt(nearly)
  assert.equal(game.friend('aunt').best, 'no')
  assert.equal(game.befriend('aunt'), null, 'not that close yet')
  say(game, 'small', true)
  assert.equal(game.friend('aunt').best, 'ready')
  assert.equal(game.befriend('aunt').name, 'Deep breath')
  assert.equal(game.friend('aunt').best, 'yes')
  assert.equal(game.befriend('aunt'), null)
})

test('nobody shares anything while they are boiling', () => {
  const game = aunt({ ...met, friends: { aunt: { points: 10 } } })
  assert.equal(game.friend('aunt').best, 'ready')
  say(game, 'small', false)
  assert.equal(game.friend('aunt').best, 'no')
  assert.equal(game.befriend('aunt'), null)
  game.comfort('aunt', 'song')
  assert.equal(game.friend('aunt').best, 'ready')
})

// How much soap ten seconds of rubbing takes.
const tiring = (pockets) => {
  const game = aunt({ jobs: { aunt: 'accepted' }, ...pockets })
  for (let i = 0; i < 600; i++) game.stroke({ surface: 'table', tool: 'rag', from: [i % 2 ? 0.1 : 0.3, 0.05 + (i % 7) * 0.05], to: [i % 2 ? 0.3 : 0.1, 0.05 + (i % 7) * 0.05], dt: 1 / 60 })
  return 1 - game.soap().left
}
test('with a best friend, his soap lasts half as long again', () => {
  const usual = tiring({})
  const better = tiring({ friends: { aunt: { points: 10, best: true } } })
  assert.ok(usual > 0.01, `it took ${usual}`)
  assert.ok(Math.abs(usual / better - 1.5) < 0.02, `${usual} and ${better}`)
  assert.equal(tiring({ friends: { aunt: { points: 10 } } }), usual, 'not before they share it')
})

test('what a best friend gave him stays, whatever he says next, and wherever he goes', () => {
  let game = aunt({ ...met, friends: { aunt: { points: 10 } } })
  game.befriend('aunt')
  say(game, 'small', false)
  assert.equal(game.friend('aunt').best, 'yes')
  game = nextDay(game)
  assert.equal(game.friend('aunt').best, 'yes')
  assert.equal(aunt(JSON.parse(JSON.stringify(game.pockets()))).friend('aunt').best, 'yes')
  assert.deepEqual(game.powers(), ['Deep breath'])
})

test('a save that makes no sense gives nothing away', () => {
  for (const best of ['yes', 1, {}, null]) assert.equal(aunt({ ...met, friends: { aunt: { points: 2, best } } }).friend('aunt').best, 'no')
  assert.deepEqual(aunt(met).powers(), [])
})

test('a song he sings by himself calms down whoever is boiling, just like that', () => {
  const game = aunt(met)
  say(game, 'small', false)
  assert.ok(game.friend('aunt').upset)
  assert.deepEqual(game.serenade('aunt'), { calm: true, feels: 0, again: false })
  assert.equal(game.friend('aunt').upset, null)
  assert.deepEqual(game.serenade('aunt'), { calm: false, feels: 0, again: true }, 'and that was the good one for today')
})

test('a song lifts the mood of somebody who is fine, once a day, and only until they know him well', () => {
  let game = aunt({ jobs: { aunt: 'done' }, day: 1 })
  assert.deepEqual(game.serenade('aunt'), { calm: false, feels: 1, again: false })
  assert.deepEqual(game.serenade('aunt'), { calm: false, feels: 0, again: true }, 'the second one today is only a song')
  assert.equal(points(game), 1)
  for (let day = 2; day < 14; day++) {
    game = nextDay(game)
    if (points(game) < 4) game.serenade('aunt')
    else assert.equal(game.friend('aunt').upset ? 0 : game.serenade('aunt').feels, 0, 'nobody becomes his best friend for a song')
  }
  assert.ok(points(game) >= 4)
})

test('nobody gets a song before he has a job there', () => assert.equal(aunt({}).serenade('nobody'), null))
