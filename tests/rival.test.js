// When Cleaner drives up to show off, what he picks on, and what makes him go quiet.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CLEANER, FANS } from '../src/cleanerlines.js'
import { createShow } from '../src/rival.js'
import { createSession } from '../src/session.js'

const DRIVE = { id: 'drive', width: 4, height: 6, mess: 'grime', fine: 10, dirt: () => 1, up: 0 }
const yard = ({ jobs = { floorunder: 'accepted' }, ...pockets } = {}, more = {}) => createSession({
  surfaces: [DRIVE], things: [], tools: [], job: { id: 'floorunder', pays: 70, tasks: [{ id: 'drive' }] },
  pockets: { jobs, practice: 20, bought: ['power washer'], ...pockets }, ...more,
})
// Washes the driveway up to this many meters from the front. All of it is 6.
const wash = (game, meters) => {
  for (let y = 0.2; y < meters; y += 0.35) for (let i = 0; i < 40; i++) game.stroke({ surface: 'drive', tool: 'washer', from: [i / 10, y], to: [(i + 1) / 10, y], dt: 1 / 30 })
}

test('he shows up once part of the driveway is washed, and not before', () => {
  const game = yard()
  assert.equal(game.showsUp('floorunder', 'drive'), null)
  wash(game, 2)
  assert.equal(game.showsUp('floorunder', 'drive'), 'working')
})

test('nobody drives up to a job Clean never took', () => {
  const game = yard({ jobs: { germaphobe: 'done' } })
  wash(game, 2)
  assert.equal(game.showsUp('floorunder', 'drive'), null)
})

test('he comes once a day, and still knows that after closing the game', () => {
  const game = yard()
  wash(game, 2)
  game.cameBy()
  assert.equal(game.showsUp('floorunder', 'drive'), null)
  const reopened = yard(game.pockets())
  wash(reopened, 2)
  assert.equal(reopened.showsUp('floorunder', 'drive'), null)
  const tomorrow = yard({ ...game.pockets(), day: 2 })
  wash(tomorrow, 2)
  assert.equal(tomorrow.showsUp('floorunder', 'drive'), 'working')
})

test('a driveway that was finished before he ever came makes him late, one single time', () => {
  const done = { jobs: { floorunder: 'done' } }
  const clean = { surfaces: { drive: { finished: true } } }
  const game = yard(done, { saved: clean })
  assert.equal(game.cleanliness('drive'), 1)
  assert.equal(game.showsUp('floorunder', 'drive'), 'late')
  game.cameBy()
  const later = yard({ ...game.pockets(), day: 9 }, { saved: clean })
  assert.equal(later.showsUp('floorunder', 'drive'), null)
})

test('he is not late for a job that still has something left to do', () => {
  const game = yard({}, { saved: { surfaces: { drive: { finished: true } } } })
  assert.equal(game.showsUp('floorunder', 'drive'), 'working')
})

test('a save with nonsense in it does not scare him off', () => {
  for (const rival of [null, 'x', [], { last: 'monday' }, { last: -3 }]) {
    const game = yard({ rival })
    wash(game, 2)
    assert.equal(game.showsUp('floorunder', 'drive'), 'working')
  }
})

// Plays his visit for this many seconds and says what happened, and when. now: what's going on around him.
const watch = (show, seconds, now = {}) => {
  const seen = []
  for (let i = 0; i < seconds * 10; i++) {
    const came = show.update(0.1, { working: true, hushed: false, ...(typeof now === 'function' ? now(i / 10) : now) })
    if (came) seen.push({ at: Math.round(i / 10), ...came })
  }
  return seen
}
const kinds = (seen) => seen.map(({ type }) => type)

test('first the car comes, then he yells', () => {
  const seen = watch(createShow(), 8)
  assert.deepEqual(kinds(seen).slice(0, 2), ['comes', 'yells'])
  assert.ok(seen[1].at >= 2, 'the car needs a moment to get there')
})

test('he waits for his turn: nothing is said over somebody else, and it still comes afterwards', () => {
  const seen = watch(createShow(), 12, (at) => ({ hushed: at < 9 }))
  assert.ok(seen.find(({ type }) => type === 'yells').at >= 9)
})

test('then he heckles every now and then, about what he sees', () => {
  const working = watch(createShow(), 40).filter(({ type }) => type === 'heckles')
  assert.ok(working.length >= 2 && working.length <= 5, `${working.length} times in 40 seconds`)
  assert.ok(working.every(({ about }) => about === 'working'))
  const lazy = watch(createShow(), 40, { working: false }).filter(({ type }) => type === 'heckles')
  assert.ok(lazy.length && lazy.every(({ about }) => about === 'resting'))
})

test('when somebody mentions the old days he goes quiet, and then he leaves', () => {
  const show = createShow()
  watch(show, 10)
  show.remember()
  const seen = watch(show, 40)
  assert.deepEqual(kinds(seen), ['quiet', 'leaves', 'gone'])
  assert.ok(seen[1].at - seen[0].at >= 5, 'long enough to notice')
  assert.equal(show.state, 'gone')
  assert.deepEqual(watch(show, 30), [])
})

test('if Clean never brings up the old days, somebody else does, and he lets them finish', () => {
  const show = createShow()
  let said = null // when they started
  const seen = []
  for (let i = 0; i < 900; i++) {
    const came = show.update(0.1, { working: true, hushed: said !== null && i < said + 40 })
    if (came) seen.push({ at: i / 10, ...came })
    if (came?.type === 'reminds') said = i
  }
  assert.ok(said > 250 && said < 600, `after ${said / 10} seconds`)
  assert.deepEqual(kinds(seen).slice(kinds(seen).indexOf('reminds')), ['reminds', 'quiet', 'leaves', 'gone'])
  assert.ok(seen.find(({ type }) => type === 'quiet').at >= said / 10 + 4)
})

test('he yells the one line he always yells, and everybody has something to say about everything', () => {
  assert.ok(CLEANER.yells.some((text) => text.startsWith('HEY, I CAN DO THIS JOB CLEANER!')))
  assert.ok(CLEANER.yells.every((text) => text.startsWith('HEY, I CAN DO THIS JOB CLEANER!')))
  assert.ok(CLEANER.late.every((text) => text.startsWith('HEY, I CAN DO THIS JOB CLEANER!')))
  for (const kind of ['working', 'resting', 'quiet', 'leaves', 'poked', 'washed']) assert.ok(CLEANER[kind].length, kind)
  for (const kind of ['swoons', 'leaves', 'poked', 'washed']) assert.ok(FANS[kind].length, kind)
})

test('whatever he asks, Clean can bring up the old days, and nothing else makes him go quiet', () => {
  for (const { ask, replies } of CLEANER.asks) {
    assert.equal(replies.length, 3, ask)
    assert.equal(replies.filter(({ oldDays }) => oldDays).length, 1, ask)
    assert.ok(replies.every(({ back, oldDays }) => Boolean(back) !== Boolean(oldDays)), ask)
  }
})
