// The sky: morning, noon, evening and night, and what that does to a day.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'

const bounds = { minX: -2, maxX: 2, minZ: -2, maxZ: 2, height: 3 }
const basket = { x: 1.5, z: 1.5, radius: 0.3, rim: 0.5 }
const bed = { minX: -2, maxX: -1, minZ: -1, maxZ: 1, top: 0.5, made: true }
const patch = (id, problem) => ({ id, width: 0.4, height: 0.4, dirt: () => 1, ...(problem && { problem }) })
const pancakes = [{ id: 'pancake', kind: 'pancake', food: 0.3, pep: 0.3, breakfast: true }]
const problems = [
  { id: 'aunt attic', house: 'aunt', pays: 25, tasks: ['cobweb'] },
  { id: 'aunt cellar', house: 'aunt', pays: 25, tasks: ['jam'] },
  { id: 'uncle roof', house: 'uncle', pays: 30, tasks: ['moss'] },
]
const home = (pockets, more) => createSession({ surfaces: [], things: [], room: { bounds, solids: [], basket, bed }, snacks: pancakes, problems, pockets, ...more })
const aunt = (pockets, more) => createSession({
  surfaces: [patch('table'), patch('cobweb', 'aunt attic'), patch('jam', 'aunt cellar')],
  things: [], room: { bounds, solids: [], basket }, problems, pockets, job: { id: 'aunt', pays: 45, tasks: ['table'] }, ...more,
})
const scrub = (game, surface) => { for (let i = 0; i < 40 && game.cleanliness(surface) < 1; i++) for (let y = 0.04; y < 0.4; y += 0.08) {
  if (game.stroke({ surface, tool: 'rag', from: [0, y], to: [0.4, y], dt: 0.5 }).problem) return
  game.washRag()
  game.takeRag()
} }
const MINUTE = 60
const wait = (game, seconds, how) => { for (let t = 0; t < seconds; t += 0.25) game.pass(0.25, how) }
// Waits for a time of day, for a whole round at most. Says how many seconds that took.
const until = (game, phase, how) => {
  let t = 0
  while (game.clock().phase !== phase && t < 25 * MINUTE) (game.pass(0.25, how), t += 0.25)
  assert.equal(game.clock().phase, phase)
  return t
}
const known = { jobs: { aunt: 'done' }, day: 3 }

test('morning turns to noon, evening and night by itself, in 14 minutes of day and 10 of night', () => {
  const game = home(known)
  assert.equal(game.clock().phase, 'morning')
  const long = { morning: until(game, 'noon'), noon: until(game, 'evening'), evening: until(game, 'night'), night: until(game, 'morning') }
  assert.ok(Math.abs(long.morning + long.noon + long.evening - 14 * MINUTE) < 1, JSON.stringify(long))
  assert.ok(Math.abs(long.night - 10 * MINUTE) < 1, JSON.stringify(long))
  assert.ok(long.morning > 2 * MINUTE && long.noon > 2 * MINUTE && long.evening > 2 * MINUTE, JSON.stringify(long))
})

test('a pause or a conversation stops the sky', () => {
  const game = home(known)
  const { at } = game.clock()
  wait(game, 5 * MINUTE, { paused: true })
  assert.equal(game.clock().at, at)
})

test('until he has earned something the sun waits for him, and his first pay sends it down', () => {
  const game = aunt({ jobs: { aunt: 'accepted' } })
  wait(game, 60 * MINUTE)
  assert.equal(game.clock().phase, 'noon')
  assert.equal(game.day(), 1)
  scrub(game, 'table')
  wait(game, 1)
  assert.equal(game.money(), 45)
  assert.notEqual(game.clock().phase, 'evening', 'it goes down, it does not fall down')
  wait(game, 20)
  assert.equal(game.clock().phase, 'evening')
  const { at } = game.clock()
  wait(game, 10)
  assert.ok(Math.abs(game.clock().at - at - 10) < 0.6, 'and from there it takes its time again')
})

test('only the very first pay does that', () => {
  const game = aunt({ ...known, clock: { at: 10 } })
  scrub(game, 'jam')
  wait(game, 20)
  assert.equal(game.money(), 25)
  assert.equal(game.clock().phase, 'morning')
})

test('it is the same time wherever he goes, also after closing the game', () => {
  const game = home(known)
  wait(game, 11 * MINUTE)
  assert.equal(game.clock().phase, 'evening')
  assert.deepEqual(aunt(game.pockets()).clock(), game.clock())
  assert.deepEqual(home(undefined, { saved: game.save() }).clock(), game.clock())
})

test('a save from before there was a sky goes on at the time its jobs had brought it to', () => {
  assert.equal(home(known).clock().phase, 'morning')
  assert.equal(home({ ...known, today: { problem: null, done: 3 } }).clock().phase, 'evening')
  assert.equal(home({ ...known, today: { problem: null, over: true } }).day(), 3)
  for (const bad of [null, true, -5, NaN, 'soup', [], {}, { at: 'late' }, { at: -4 }, { at: 1e99 }, { at: null }]) {
    const game = home({ ...known, clock: bad })
    assert.ok(['morning', 'noon', 'evening', 'night'].includes(game.clock().phase), JSON.stringify(bad))
    wait(game, 1)
    assert.ok(Number.isFinite(game.clock().at), JSON.stringify(bad))
  }
})

const NIGHTFALL = { at: 14 * MINUTE + 1 }
const BEFORE_DAWN = { at: 24 * MINUTE - 5 }

test('the day goes up at dawn, whether he slept or not, and only once', () => {
  const game = aunt({ ...known, clock: BEFORE_DAWN })
  game.takeEvents()
  wait(game, 4)
  assert.equal(game.day(), 3)
  wait(game, 4)
  assert.equal(game.day(), 4)
  assert.equal(game.clock().phase, 'morning')
  assert.deepEqual(game.takeEvents(), [{ type: 'dawn', day: 4 }])
  wait(game, 5 * MINUTE)
  assert.equal(game.day(), 4)
})

test('sleep skips to morning at any hour, and that is a day of its own', () => {
  for (const at of [30, 7 * MINUTE, 13 * MINUTE, 20 * MINUTE]) {
    const game = home({ ...known, clock: { at } })
    assert.equal(game.sleep(), true)
    assert.equal(game.clock().phase, 'morning')
    assert.equal(game.day(), 4)
    wait(game, 10)
    assert.equal(game.day(), 4)
  }
})

test('dawn does not heal him, only sleep does, but nothing he had runs out', () => {
  const pockets = { ...known, bar: { left: 0.3, bruised: 0.5, hungry: 0.2 }, today: { problem: 'aunt attic', done: 2, fed: true }, clock: BEFORE_DAWN }
  const up = aunt(pockets)
  scrub(up, 'cobweb') // done, but nobody has paid him yet
  up.choose('aunt cellar')
  wait(up, 10)
  assert.equal(up.day(), 4)
  assert.equal(up.soap().bruised, 0.5)
  assert.equal(up.chosen(), 'aunt cellar', 'he is still on the same thing')
  assert.equal(up.fed(), false, 'there is a new breakfast')
  const slept = home(pockets)
  slept.sleep()
  assert.equal(slept.soap().bruised, 0)
})

test('there is breakfast at home every morning, also after a night on his feet', () => {
  const game = home({ ...known, clock: BEFORE_DAWN })
  game.eat('pancake')
  assert.deepEqual(game.snacks(), [])
  const saved = game.save()
  assert.deepEqual(home(game.pockets(), { saved }).snacks(), [], 'not twice on the same day')
  const out = aunt(game.pockets())
  wait(out, 10)
  assert.deepEqual(home(out.pockets(), { saved }).snacks(), ['pancake'])
  wait(game, 10)
  assert.deepEqual(game.snacks(), ['pancake'], 'and if he was there for it, too')
})

test('Cleaner has his nights either way, but never where Clean is standing', () => {
  const both = { jobs: { aunt: 'done', uncle: 'done' }, day: 5, solved: ['aunt attic', 'aunt cellar', 'uncle roof'] }
  const slept = home({ ...both, clock: NIGHTFALL })
  slept.sleep()
  assert.equal(slept.mischief().since, 6)
  const up = home({ ...both, clock: BEFORE_DAWN })
  wait(up, 10)
  assert.equal(up.mischief().since, 6)
  for (const day of [5, 6, 7, 8]) {
    const there = aunt({ ...both, day, clock: BEFORE_DAWN, rival: { went: { uncle: 4 } } })
    wait(there, 10)
    assert.equal(there.mischief()?.house, 'uncle', 'he would have liked the aunt better')
  }
})

test('nobody sneaks up on a house while Clean stands in the street. That waits until he goes in somewhere', () => {
  const both = { jobs: { aunt: 'done', uncle: 'done' }, day: 5, solved: ['aunt attic', 'aunt cellar', 'uncle roof'], clock: BEFORE_DAWN }
  const street = createSession({ surfaces: [], things: [], room: { bounds, solids: [], basket, street: true }, problems, pockets: both })
  wait(street, 10)
  assert.equal(street.day(), 6)
  assert.equal(street.mischief(), null)
  const later = home(street.pockets())
  assert.equal(later.mischief().since, 6)
  assert.equal(home(later.pockets()).mischief().since, 6)
  assert.equal(aunt(street.pockets()).mischief().house, 'uncle', 'not where he goes in, either')
})

test('one night on the street is one visit from Cleaner, also when Clean comes back to that street', () => {
  const both = { jobs: { aunt: 'done', uncle: 'done' }, day: 5, solved: ['aunt attic', 'aunt cellar', 'uncle roof'], clock: BEFORE_DAWN }
  const outside = (more) => createSession({ surfaces: [], things: [], room: { bounds, solids: [], basket, street: true }, problems, ...more })
  const street = outside({ pockets: both })
  wait(street, 10)
  const indoors = home(street.pockets())
  assert.ok(indoors.mischief())
  // The street was written down while he was still waiting for his chance.
  const back = outside({ saved: street.save(), pockets: indoors.pockets() })
  assert.equal(back.pockets().sneaks, false)
})

test('the night holds while something is going on that nobody should miss', () => {
  const game = aunt({ ...known, clock: BEFORE_DAWN })
  wait(game, MINUTE, { busy: true })
  assert.equal(game.day(), 3)
  assert.equal(game.clock().phase, 'night')
  wait(game, 1)
  assert.equal(game.day(), 4)
})

test('the light never jumps: not at dusk, not at dawn, and not while the sun rolls down', () => {
  const smooth = (game, seconds, step, most) => {
    let last = game.clock()
    for (let t = 0; t < seconds; t += step) {
      game.pass(step)
      const now = game.clock()
      for (const part of ['dark', 'gold', 'rosy']) {
        assert.ok(now[part] >= 0 && now[part] <= 1, `${part} ${now[part]} at ${now.at}`)
        assert.ok(Math.abs(now[part] - last[part]) <= most, `${part} jumps from ${last[part]} to ${now[part]} at ${now.at}`)
      }
      last = now
    }
  }
  smooth(home(known), 25 * MINUTE, 0.5, 0.02)
  const first = aunt({ jobs: { aunt: 'accepted' } })
  wait(first, 10 * MINUTE)
  scrub(first, 'table')
  smooth(first, 20, 1 / 60, 0.02)
})

test('noon is bright, the evening is golden, and the middle of the night is dark', () => {
  const at = (minutes) => home({ ...known, clock: { at: minutes * MINUTE } }).clock()
  assert.deepEqual([at(6).dark, at(6).gold, at(6).rosy], [0, 0, 0])
  assert.ok(at(12).gold > 0.9 && at(12).dark < 0.05)
  assert.ok(at(19).dark === 1 && at(19).gold === 0)
  assert.ok(at(0).rosy > 0.9 && at(0).dark < 0.05)
})

test('at night whoever he works for is asleep, and he can go on working', () => {
  const day = aunt({ ...known, clock: { at: 12 * MINUTE } })
  assert.equal(day.asleep('aunt'), false)
  const night = aunt({ ...known, clock: NIGHTFALL })
  assert.equal(night.asleep('aunt'), true)
  scrub(night, 'jam')
  assert.equal(night.asleep('aunt'), true, 'nothing wakes them as long as he is only cleaning')
  wait(night, 0.5)
  assert.equal(night.money(), 25, 'the pay is the same at every hour')
  assert.equal(night.asleep('aunt'), false, 'money wakes everybody')
  wait(night, 3 * MINUTE)
  assert.equal(night.asleep('aunt'), true)
})

test('he can wake somebody up, and after a while they doze off again', () => {
  const game = aunt({ ...known, clock: NIGHTFALL })
  assert.equal(game.wake('aunt'), true)
  assert.equal(game.asleep('aunt'), false)
  assert.equal(game.wake('aunt'), false, 'they are up already')
  wait(game, 20)
  assert.equal(game.asleep('aunt'), false)
  wait(game, 2 * MINUTE)
  assert.equal(game.asleep('aunt'), true)
})

test('nobody goes to bed while they wait for him, while they boil, or in the middle of something big', () => {
  const folks = { aunt: { side: 'kind', chats: { small: [], paid: [] } } }
  const houses = { aunt: { bonus: 50, treasure: 'spoon' } }
  const awake = (pockets) => !aunt({ clock: NIGHTFALL, ...pockets }, { folks, houses }).asleep('aunt')
  assert.equal(awake({ jobs: { aunt: 'accepted' } }), true, 'his first job there')
  assert.equal(awake({ ...known, friends: { aunt: { upset: { over: 'soup' } } } }), true)
  assert.equal(awake({ ...known, solved: ['aunt attic', 'aunt cellar'] }), true, 'there is a party to have')
  assert.equal(awake({ ...known, solved: ['aunt attic', 'aunt cellar'], parties: ['aunt'] }), false)
  assert.equal(awake(known), false)
})

test('nobody phones at night, and whoever wanted to phones in the morning', () => {
  const calls = [{ id: 'aunt', after: 0 }]
  const game = home({ jobs: { uncle: 'done' }, day: 2, clock: NIGHTFALL }, { calls })
  wait(game, 5 * MINUTE)
  assert.equal(game.phone(), null)
  assert.equal(game.missed(), null)
  until(game, 'morning')
  wait(game, 8)
  assert.equal(game.phone(), 'aunt')
})

test('his parents and the shop sleep, too, and nobody has to have a job for that', () => {
  const game = home({ ...known, clock: NIGHTFALL })
  assert.equal(game.asleep('family'), true)
  game.wake('family')
  assert.equal(game.asleep('family'), false)
})
