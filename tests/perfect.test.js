// A house where everything is solved: the party, the treasure, and the notes on the board after that.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'

const wait = (game, seconds) => { for (let i = 0; i < seconds * 60; i++) game.pass(1 / 60) }

const bounds = { minX: -2, maxX: 2, minZ: -2, maxZ: 2, height: 3 }
const basket = { x: 1.5, z: 1.5, radius: 0.3, rim: 0.5 }
const bed = { minX: -2, maxX: -1, minZ: -1, maxZ: 1, top: 0.5 }
const patch = (id, problem, after) => ({ id, width: 0.4, height: 0.4, dirt: () => 1, ...(problem && { problem }), ...(after && { after }) })
const problems = [
  { id: 'attic', house: 'aunt', pays: 25, again: 15, tasks: ['cobweb'] },
  { id: 'cellar', house: 'aunt', pays: 25, again: 15, tasks: ['jam'] },
  { id: 'chimney', house: 'aunt', pays: 25, again: 15, tasks: ['smoke', 'soot'], emergency: { task: 'smoke', starts: 0.5, grows: 60 } },
  { id: 'roof', house: 'uncle', pays: 30, again: 15, tasks: ['moss'] },
]
const houses = { aunt: { bonus: 50, treasure: 'golden soap' }, uncle: { bonus: 60, treasure: 'spare hat' } }
const calls = [{ id: 'aunt', after: 0 }, { id: 'cousin', after: 900 }]
const settings = { problems, houses, things: [] }
const start = (setup) => {
  const game = createSession({ ...settings, ...setup })
  wait(game, 0.1)
  game.takeEvents()
  return game
}
const home = (pockets, more) => {
  const game = start({ surfaces: [patch('desk')], room: { bounds, solids: [], basket, bed }, calls, pockets, ...more })
  while (game.covers().blanket < 1) game.tug()
  return game
}
const aunt = (pockets, more) => start({
  surfaces: [patch('table'), patch('cobweb', 'attic'), patch('jam', 'cellar'), patch('soot', 'chimney', 'smoke')], room: { bounds, solids: [], basket }, pockets,
  job: { id: 'aunt', pays: 45, lends: [], tasks: ['table'] }, ...more,
})
const scrub = (game, surface) => {
  for (let i = 0; i < 40 && game.cleanliness(surface) < 1; i++) {
    for (let y = 0.04; y < 0.4; y += 0.08) game.stroke({ surface, tool: 'rag', from: [0, y], to: [0.4, y], dt: 0.5 })
    game.washRag()
    game.takeRag()
  }
  wait(game, 0.1)
}
const sleep = (pockets) => {
  const game = home(pockets)
  assert.ok(game.sleep())
  return game.pockets()
}
// Everything but the last problem.
const nearly = { jobs: { aunt: 'done' }, day: 4, solved: ['attic', 'chimney'] }
const perfect = () => {
  const game = aunt(nearly)
  scrub(game, 'jam')
  return game
}
const partied = () => {
  const game = perfect()
  game.celebrate('aunt')
  return game.pockets()
}
const ring = (game) => {
  for (let i = 0; i < 600 && !game.phone(); i++) wait(game, 0.1)
  return game.phone()
}
const reopened = (game, house = 'aunt') => game.problems(house).filter(({ solved }) => !solved).map(({ id }) => id)
const notes = (game) => game.board().map(({ house }) => house)
// Home, to bed, and off to the board on the square in the morning.
const taken = (pockets) => {
  const game = home(sleep(pockets))
  assert.ok(game.takeNote('aunt'))
  return game
}

test('a house is perfect exactly when the first job and every problem in it are done', () => {
  assert.equal(aunt().perfect('aunt'), false)
  assert.equal(aunt({ jobs: { aunt: 'accepted' }, solved: ['attic', 'cellar', 'chimney'] }).perfect('aunt'), false)
  const game = aunt(nearly)
  assert.equal(game.perfect('aunt'), false)
  scrub(game, 'jam')
  assert.equal(game.perfect('aunt'), true)
  assert.equal(game.perfect('uncle'), false)
  assert.equal(game.perfect('nobody'), false)
  assert.deepEqual(game.takeEvents().filter(({ type }) => ['solved', 'perfect'].includes(type)), [{ type: 'solved', problem: 'cellar', amount: 25 }, { type: 'perfect', house: 'aunt' }])
  assert.equal(home(game.pockets()).perfect('aunt'), true)
  assert.equal(aunt(undefined, { saved: game.save() }).perfect('aunt'), true)
})

test('a perfect house pays its bonus once, and waits until Clean is there to celebrate', () => {
  assert.equal(aunt(nearly).celebrate('aunt'), 0, 'not perfect yet')
  const game = perfect()
  assert.equal(game.money(), 25, 'the bonus comes with the party')
  assert.equal(game.celebrated('aunt'), false)
  const later = aunt(sleep(game.pockets()))
  assert.equal(later.celebrated('aunt'), false)
  assert.equal(later.celebrate('aunt'), 50)
  assert.equal(later.money(), 75)
  assert.equal(later.celebrated('aunt'), true)
  for (const after of [later, aunt(later.pockets()), aunt(undefined, { saved: later.save() })]) {
    assert.equal(after.celebrate('aunt'), 0)
    assert.equal(after.money(), 75)
  }
})

test('the best treasure stays locked until the party, and is there until Clean takes it', () => {
  const game = perfect()
  assert.equal(game.treasure('aunt'), 'locked')
  assert.equal(game.claim('aunt'), null)
  game.celebrate('aunt')
  assert.equal(game.treasure('aunt'), 'open')
  const later = aunt(sleep(game.pockets()))
  assert.equal(later.treasure('aunt'), 'open')
  assert.equal(later.claim('aunt'), 'golden soap')
  assert.equal(later.treasure('aunt'), 'taken')
  assert.equal(later.claim('aunt'), null)
  assert.deepEqual(later.treasures(), ['golden soap'])
  assert.deepEqual(home(later.pockets()).treasures(), ['golden soap'])
  assert.deepEqual(aunt(undefined, { saved: later.save() }).treasures(), ['golden soap'])
})

test('with the golden soap, Clean lasts half as long again', () => {
  const lasts = (treasures) => {
    const game = createSession({ surfaces: [{ id: 'floor', width: 6, height: 6, fine: 40, dirt: () => 90 }], houses, pockets: { treasures } })
    let seconds = 0
    for (; game.weariness() < 1 && seconds < 200; seconds += 0.1) game.stroke({ surface: 'floor', tool: 'rag', from: [1 + (seconds % 4), 1], to: [1.2 + (seconds % 4), 3], dt: 0.1 })
    return seconds
  }
  // 85 percent of a piece that lasts 75 seconds. The rest always stays.
  assert.ok(Math.abs(lasts([]) - 63.75) < 0.5)
  assert.ok(Math.abs(lasts(['golden soap']) - 95.6) < 0.5)
})

test('new trouble hangs on the board, but only after the party, and only from another day on', () => {
  assert.deepEqual(notes(home(sleep(perfect().pockets()))), [], 'the party comes first')
  assert.deepEqual(notes(home(partied())), [], 'not on the same day')
  const morning = home(sleep(partied()))
  assert.deepEqual(notes(morning), ['aunt'])
  const [{ problem, pays }] = morning.board()
  assert.ok(problems.some(({ id, house }) => id === problem && house === 'aunt'))
  assert.equal(pays, 15)
  assert.deepEqual(reopened(morning), [], 'her house is fine until he takes it')
  assert.deepEqual(notes(home(sleep(sleep(morning.pockets())))), ['aunt'], 'and it never piles up')
})

test('taking a note opens that problem up again, with a new mess and a little extra pay, and the house stays perfect', () => {
  const morning = taken(partied())
  assert.equal(morning.takeNote('aunt'), null, 'he has that one already')
  assert.equal(morning.takeNote('uncle'), null)
  assert.equal(morning.chosen(), morning.trouble('aunt').problem)
  const [problem] = reopened(morning)
  assert.equal(reopened(morning).length, 1)
  assert.equal(morning.trouble('aunt').problem, problem)
  assert.equal(morning.perfect('aunt'), true)
  const game = aunt(morning.pockets(), { saved: aunt(partied()).save() })
  const { tasks, pays, again } = game.problems('aunt').find(({ id }) => id === problem)
  assert.equal(pays, 15)
  assert.equal(again, true)
  for (const task of tasks) assert.equal(game.cleanliness(task), 0, `${task} is dirty again`)
  for (const clean of ['jam', 'cobweb'].filter((task) => !tasks.includes(task))) assert.equal(game.cleanliness(clean), 1)
  const before = game.money()
  scrub(game, tasks[0])
  assert.equal(game.money(), before + 15)
  assert.deepEqual(reopened(game), [])
  assert.equal(game.trouble('aunt'), null)
  assert.deepEqual(notes(game), [], 'the next one comes on a new day')
  assert.deepEqual(notes(home(sleep(game.pockets()))), ['aunt'])
  assert.equal(game.celebrate('aunt'), 0, 'one party is enough')
  assert.deepEqual(game.takeEvents().filter(({ type }) => type === 'perfect'), [])
  wait(game, 1)
  assert.equal(game.money(), before + 15)
})

test('half of it stays done when Clean leaves and comes back', () => {
  let morning = taken(partied())
  while (morning.trouble('aunt').problem !== 'cellar') morning = taken(finish(morning).pockets())
  const game = aunt(morning.pockets())
  game.stroke({ surface: 'jam', tool: 'rag', from: [0, 0.2], to: [0.4, 0.2], dt: 0.1 })
  const half = game.cleanliness('jam')
  assert.ok(half > 0 && half < 0.9)
  const back = aunt(sleep(game.pockets()), { saved: game.save() })
  assert.ok(Math.abs(back.cleanliness('jam') - half) < 0.02)
  assert.deepEqual(reopened(back), ['cellar'])
  const messy = aunt(game.pockets(), { saved: game.keep() })
  assert.ok(Math.abs(messy.cleanliness('jam') - half) < 0.02, 'also when the first room is messed up again for fun')
})

// Solves whatever she called about.
function finish(morning, saved) {
  const game = aunt(morning.pockets(), { saved })
  const { problem } = game.trouble('aunt')
  if (game.emergency(problem)) {
    assert.ok(game.begin(problem), 'it starts from the beginning')
    game.soothe(1)
  }
  for (const surface of ['cobweb', 'jam', 'soot']) if (game.has(surface) && game.cleanliness(surface) < 1) scrub(game, surface)
  assert.equal(game.trouble('aunt'), null, `${problem} is solved`)
  return game
}

test('everything gets its turn, never the same thing twice in a row, and each time it is a new mess', () => {
  let pockets = partied()
  let saved
  const seen = []
  const rounds = []
  for (let i = 0; i < 7; i++) {
    const morning = taken(pockets)
    seen.push(morning.trouble('aunt').problem)
    rounds.push(morning.trouble('aunt').round)
    const game = finish(morning, saved)
    pockets = game.pockets()
    saved = game.save()
  }
  assert.equal(new Set(seen.slice(0, 3)).size, 3)
  seen.forEach((problem, i) => i && assert.notEqual(problem, seen[i - 1]))
  assert.equal(new Set(rounds).size, 7)
})

test('somebody phones to say there is a note on the board, but nobody calls again within two weeks', () => {
  assert.equal(ring(home(partied())), null, 'there is no note yet')
  let pockets = sleep(partied())
  const game = home(pockets)
  assert.equal(ring(game), 'aunt')
  assert.equal(game.answer(), 'aunt')
  assert.deepEqual(reopened(game), [], 'taking the note is up to him')
  assert.deepEqual(notes(game), ['aunt'])
  pockets = game.pockets()
  const days = []
  for (let i = 0; i < 30; i++) {
    pockets = sleep(pockets)
    const next = home(pockets)
    if (ring(next)) days.push(next.day())
    pockets = next.pockets()
  }
  assert.deepEqual(days, [game.day() + 14, game.day() + 28])
})

test('two perfect houses do not phone twice as often', () => {
  const both = { jobs: { aunt: 'done', uncle: 'done' }, solved: problems.map(({ id }) => id), parties: ['aunt', 'uncle'], day: 20, called: { aunt: 1 } }
  const lines = [{ id: 'aunt', after: 0 }, { id: 'uncle', after: 0 }]
  const game = home(both, { calls: lines })
  assert.equal(ring(game), 'uncle', 'who has waited the longest')
  game.answer()
  assert.equal(ring(game), null)
  assert.equal(ring(home(sleep(game.pockets()), { calls: lines })), null)
})

test('somebody with a first job goes before somebody with a note', () => {
  const game = home(sleep(partied()), { calls: [{ id: 'aunt', after: 0 }, { id: 'cousin', after: 0 }] })
  assert.equal(ring(game), 'cousin')
})

test('every perfect house has a note of its own, and never two', () => {
  const both = { jobs: { aunt: 'done', uncle: 'done' }, solved: problems.map(({ id }) => id), parties: ['aunt', 'uncle'], day: 9 }
  const game = home(both)
  assert.deepEqual(notes(game).sort(), ['aunt', 'uncle'])
  game.takeNote('uncle')
  assert.deepEqual(notes(game), ['aunt'])
  assert.deepEqual(notes(home(sleep(game.pockets()))), ['aunt'], 'he still has the other one to do')
  assert.ok(game.takeNote('aunt'))
  assert.deepEqual([reopened(game).length, reopened(game, 'uncle').length], [1, 1])
})

test('an older save finds its notes on the board: not on a day that was finished, and trouble she phoned about is still there', () => {
  const older = { jobs: { aunt: 'done' }, solved: ['attic', 'cellar', 'chimney'], parties: ['aunt'], day: 20 }
  assert.deepEqual(notes(home(older)), ['aunt'])
  assert.deepEqual(notes(home({ ...older, today: { problem: null, over: true } })), [])
  assert.deepEqual(notes(home(sleep({ ...older, today: { problem: null, over: true } }))), ['aunt'])
  const phoned = home({ ...older, again: { aunt: { problem: 'cellar', round: 3, open: true } } })
  assert.deepEqual(notes(home({ ...older, solved: ['attic'] })), [], 'first the rest of the house')
  assert.deepEqual(notes(phoned), [])
  assert.deepEqual(reopened(phoned), ['cellar'])
})

test('damaged parties, treasures or trouble never stop the game', () => {
  const junk = [null, true, -5, 'soup', [], {}, [null], { aunt: 7 }, { aunt: { problem: 'roof', round: 1, open: true } }, { aunt: { problem: 'jam', open: 'yes' } }, { aunt: { problem: 'attic', round: 'soup', open: true } }, { nobody: { problem: 'attic', open: true } }]
  for (const part of ['parties', 'treasures', 'again']) {
    for (const bad of junk) {
      const what = `${part}: ${JSON.stringify(bad)}`
      const game = aunt({ ...nearly, [part]: bad })
      scrub(game, 'jam')
      assert.equal(game.perfect('aunt'), true, what)
      game.celebrate('aunt')
      assert.ok(['open', 'taken'].includes(game.treasure('aunt')), what)
      const next = home(sleep(game.pockets()))
      wait(next, 6)
      assert.ok(Number.isFinite(next.money()), what)
      assert.ok(reopened(next).length <= 1, what)
    }
  }
})
