// Cleaner comes at night and "helps" with a job that was finished: whose, when, and what makes him stop.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { JOBS } from '../src/jobs.js'
import { PLACES, doorstep, onRunway, onStreet, standsAt } from '../src/townmap.js'
import { SPOILS } from '../src/glitter.js'
import { createSession } from '../src/session.js'
import { getaway } from '../src/getaway.js'
import { nextStop } from '../src/homes.js'

const bounds = { minX: -2, maxX: 2, minZ: -2, maxZ: 2, height: 3 }
const basket = { x: 1.5, z: 1.5, radius: 0.3, rim: 0.5 }
const bed = { minX: -2, maxX: -1, minZ: -1, maxZ: 1, top: 0.5 }
const problems = [
  { id: 'attic', house: 'aunt', pays: 25, again: 15, tasks: ['jam'] },
  { id: 'roof', house: 'uncle', pays: 30, again: 15, tasks: ['moss'] },
]
const wait = (game, seconds) => { for (let i = 0; i < seconds * 60; i++) game.pass(1 / 60) }
// His own bed. Every night in it is another chance for somebody with a sports car.
const bedroom = (pockets, more) => {
  const game = createSession({ surfaces: [], things: [], room: { bounds, solids: [], basket, bed }, problems, pockets, ...more })
  while (game.covers().blanket < 1) game.tug()
  wait(game, 0.1)
  return game
}
const sleep = (pockets, nights = 1) => {
  const game = bedroom(pockets)
  for (let i = 0; i < nights; i++) assert.equal(game.sleep(), true)
  return game
}
// The aunt's house. He'd do her table: that's where the glitter goes, on one half of it.
const table = { id: 'table', width: 0.4, height: 0.4, dirt: () => 1, spoiled: { dirt: (x) => (x < 0.2 ? 1 : 0), sticky: () => false } }
const aunt = (pockets, more) => createSession({
  surfaces: [table, { id: 'jam', width: 0.4, height: 0.4, dirt: () => 1, problem: 'attic' }], things: [], room: { bounds, solids: [], basket },
  job: { id: 'aunt', pays: 45, lends: [], tasks: ['table'] }, problems, pockets, saved: { surfaces: { table: { finished: true }, jam: { finished: true } } }, ...more,
})
const scrub = (game, surface, until = 1) => {
  for (let i = 0; i < 60 && game.cleanliness(surface) < until; i++) for (let y = 0.04; y < 0.4; y += 0.08) {
    game.stroke({ surface, tool: 'rag', from: [0, y], to: [0.4, y], dt: 0.03 })
    game.washRag()
    game.takeRag()
  }
}
// Two houses where Clean finished the first job. The uncle still has something left to do, so that's where he works now.
const both = { jobs: { aunt: 'done', uncle: 'done' }, solved: ['attic'], day: 5 }

test('one morning, a job that was finished is dirty again', () => {
  const game = bedroom(both)
  assert.equal(game.mischief(), null)
  game.sleep()
  assert.deepEqual(game.mischief(), { kind: 'dirties', house: 'aunt', since: 6, soaped: false, tidy: false })
})

test('he never touches the job Clean is working on', () => {
  const busy = { jobs: { aunt: 'done', uncle: 'done' }, solved: ['roof'], day: 5 }
  assert.equal(sleep(busy).mischief().house, 'uncle', 'the aunt still needs him')
  const picked = bedroom({ ...both, solved: [] })
  picked.choose('attic')
  picked.sleep()
  assert.equal(picked.mischief().house, 'uncle')
})

test('a blessed job is safe, and if all of them are, there is nothing he can do', () => {
  const one = sleep({ jobs: { aunt: 'done', uncle: 'done' }, solved: ['attic', 'roof'], day: 5, blessings: { on: ['aunt'], day: 4 } })
  assert.equal(one.mischief().house, 'uncle')
  const all = sleep({ jobs: { aunt: 'done', uncle: 'done' }, solved: ['attic', 'roof'], day: 5, blessings: { on: ['aunt', 'uncle'], day: 4 } }, 9)
  assert.equal(all.mischief(), null)
})

test('somebody with only one finished job is left alone', () => {
  assert.equal(sleep({ jobs: { aunt: 'done' }, solved: ['attic'], day: 2 }, 6).mischief(), null)
  assert.equal(sleep({ jobs: { aunt: 'done', uncle: 'accepted' }, solved: ['attic'], day: 2 }, 6).mischief(), null)
})

test('there is only ever one of these at a time, and it waits for Clean', () => {
  const game = sleep(both)
  const first = game.mischief()
  for (let i = 0; i < 8; i++) game.sleep()
  assert.deepEqual(game.mischief(), first)
  const later = bedroom(game.pockets())
  assert.deepEqual(later.mischief(), first, 'closing the game does not help either')
})

test('what he did is only there where he did it, and nothing Clean earned is gone', () => {
  const before = bedroom({ ...both, money: 200, kept: ['spray'] })
  assert.equal(aunt(before.pockets()).cleanliness('table'), 1)
  before.sleep()
  const game = aunt(before.pockets())
  assert.ok(game.cleanliness('table') < 0.01)
  assert.equal(game.dirtAt('table', 0.3, 0.2), 0, 'he only got as far as half of it')
  assert.equal(game.cleanliness('jam'), 1, 'the other things in her house are fine')
  assert.equal(game.money(), 200)
  assert.deepEqual(game.jobs(), { aunt: 'done', uncle: 'done' })
  assert.equal(game.problems('aunt')[0].solved, true)
  assert.ok(game.tools().includes('spray'))
})

test('cleaning it up again earns a tip, once, and does not count as the one problem of the day', () => {
  const night = sleep({ ...both, money: 200 })
  const game = aunt({ ...night.pockets(), today: { problem: null, over: true } })
  scrub(game, 'table')
  game.pass(0.1)
  assert.equal(game.cleanliness('table'), 1)
  assert.equal(game.mischief().tidy, true)
  assert.equal(game.money(), 215)
  assert.deepEqual(game.takeEvents().filter(({ type }) => type === 'restored'), [{ type: 'restored', house: 'aunt', amount: 15 }])
  const fresh = aunt({ ...night.pockets() })
  scrub(fresh, 'table')
  fresh.pass(0.1)
  assert.equal(fresh.doneForToday(), false)
  const again = aunt(game.pockets(), { saved: game.save() })
  again.pass(0.1)
  assert.equal(again.cleanliness('table'), 1)
  assert.equal(again.money(), 215)
})

test('half of the glitter is still half of it after closing the game, and last time does not count for this time', () => {
  const night = sleep(both)
  const game = aunt(night.pockets())
  scrub(game, 'table', 0.4)
  const half = game.cleanliness('table')
  assert.ok(half > 0.3 && half < 1, `${half}`)
  const reopened = aunt(game.pockets(), { saved: game.save() })
  assert.ok(Math.abs(reopened.cleanliness('table') - half) < 0.02)
  // Another time, all of it is there again.
  const { act, ...rest } = game.save().rival
  const later = aunt({ ...game.pockets(), rival: { ...rest, act: { ...act, since: act.since + 9 } } }, { saved: game.save() })
  assert.ok(later.cleanliness('table') < 0.01)
})

test('soap on his car sends him away, and buys more peace than just cleaning up', () => {
  const tidy = (game) => {
    const there = aunt(game.pockets())
    scrub(there, 'table')
    return bedroom(there.pockets())
  }
  const soap = (game) => {
    assert.equal(game.soapCar(), true)
    assert.equal(game.mischief()?.soaped ?? true, true)
    assert.equal(game.soapCar(), false, 'he is gone already')
    return game
  }
  // How many nights it stays quiet.
  const quiet = (game) => {
    for (let nights = 1; nights < 30; nights++) if (game.sleep() && game.mischief()) return nights
  }
  const only = tidy(sleep(both))
  assert.equal(only.mischief().tidy, true, 'he is still standing there, looking pleased')
  const [one, other] = [soap(tidy(sleep(both))), tidy(soap(sleep(both)))]
  assert.equal(one.mischief(), null, 'both done, so it is over')
  assert.equal(other.mischief(), null, 'whichever comes first')
  const [short, long, longer] = [only, one, other].map(quiet)
  assert.ok(short >= 2 && long >= short + 2, `${long} and ${short} nights`)
  assert.equal(longer, long)
})

test('nobody to soap, nothing happens', () => assert.equal(bedroom(both).soapCar(), false))

test('he does not go to the same house twice in a row, if there is another one', () => {
  let pockets = { jobs: { aunt: 'done', uncle: 'done', cousin: 'done' }, solved: ['attic', 'roof'], day: 5 }
  const visited = []
  for (let i = 0; i < 6; i++) {
    const game = sleep(pockets)
    visited.push(game.mischief().house)
    pockets = { ...game.pockets(), rival: { ...game.pockets().rival, act: null, peace: 0 } } // some days later
  }
  for (let i = 1; i < visited.length; i++) assert.notEqual(visited[i], visited[i - 1], visited.join())
  assert.equal(new Set(visited).size, 3, 'everybody gets a turn')
})

test('a job he spoiled cannot be blessed before it is clean again', () => {
  const night = sleep(both)
  const { act } = night.pockets().rival
  assert.equal(act.house, 'aunt')
  const blesses = { folks: { aunt: { side: 'kind', chats: { small: [], paid: [] }, power: { name: 'Blessing', blesses: true } } } }
  const friends = { aunt: { best: true, points: 10 } }
  const game = aunt({ ...night.pockets(), friends }, blesses)
  assert.equal(game.bless('aunt'), false)
  scrub(game, 'table')
  assert.equal(game.bless('aunt'), true)
})

test('a save with nonsense in it brings nobody to the wrong house', () => {
  for (const rival of [null, 'x', [], { act: 'x' }, { act: { kind: 'dirties', house: 'nobody' } }, { act: { kind: 'eats', house: 'aunt' } }, { peace: 'soon', act: null }]) {
    const game = bedroom({ ...both, rival })
    assert.equal(game.mischief(), null)
    game.sleep()
    assert.equal(game.mischief().house, 'aunt')
  }
})

// --- The trail ---

test('from every house in town, his footprints lead to wherever he parked', () => {
  for (const house of Object.keys(JOBS)) {
    const { prints, car } = getaway(house)
    const door = doorstep(house)
    const [first, last] = [prints[0], prints.at(-1)]
    assert.ok(Math.hypot(first.x - door.x, first.z - door.z) < 1.2, `${house}: they start at the door`)
    assert.ok(Math.hypot(last.x - car.x, last.z - car.z) < 2.6, `${house}: they end at the car`)
    for (let i = 1; i < prints.length; i++) assert.ok(Math.hypot(prints[i].x - prints[i - 1].x, prints[i].z - prints[i - 1].z) < 1.1, `${house}: no holes in it`)
    for (const { x, z } of prints) assert.ok(standsAt({ x, z }), `${house}: nobody walks through a wall`)
    assert.ok(prints.length > 20 && prints.length < 75, `${house}: far enough to be a trail, not far enough to be a chore: ${prints.length}`)
  }
})

test('his car stands on the street, out of the way of doors, ramps and whoever stands around', () => {
  for (const house of Object.keys(JOBS)) {
    const { car } = getaway(house)
    const [ax, az] = [Math.cos(car.turn), -Math.sin(car.turn)] // along the car
    for (const along of [-1.9, -1, 0, 1, 1.9]) {
      const [x, z] = [car.x + ax * along, car.z + az * along]
      assert.ok(onStreet(x, z) && standsAt({ x, z }), `${house}: on the street, and not in anything`)
      assert.ok(!onRunway(x, z, 0.3), `${house}: not where somebody lands`)
    }
    for (const id of Object.keys(PLACES)) assert.ok(Math.hypot(doorstep(id).x - car.x, doorstep(id).z - car.z) > 4, `${house}: not in front of ${id}`)
  }
})

test('every house has one job he would touch, and it is part of the first one', () => {
  for (const [house, job] of Object.entries(JOBS)) {
    const { surface, words, steps } = SPOILS[house]
    assert.ok(job.tasks.some(({ id }) => id === surface), house)
    assert.ok(words.length > 8)
    const made = job.open(0)
    const there = made.surfaces.find(({ id }) => id === surface)
    const cells = Array.from({ length: 900 }, (_, i) => there.spoiled.dirt(((i % 30) + 0.5) / 30 * there.width, (Math.floor(i / 30) + 0.5) / 30 * there.height))
    const dirty = cells.filter((cell) => cell > 0.1).length / cells.length
    const area = dirty * there.width * there.height
    assert.ok(area > 1 && area < 7.5, `${house}: enough to see, quick to clean: ${area} square meters`)
    assert.ok(cells.every((cell) => cell >= 0 && cell <= 2))
    assert.ok(steps.length >= 2, `${house}: and his prints go to the door`)
  }
})

// --- Noticing it ---

test('the arrow leads to the house he was at, unless Clean has something else to do', () => {
  const game = sleep({ ...both, solved: ['attic', 'roof'] })
  assert.equal(nextStop(game), 'aunt')
  assert.equal(nextStop(game, { tired: true }), 'family', 'bed comes first')
  const helping = sleep({ jobs: { aunt: 'done', uncle: 'done', cousin: 'accepted' }, solved: ['attic', 'roof'], day: 5 })
  assert.equal(nextStop(helping), 'cousin')
  const picked = sleep(both)
  picked.choose('roof')
  assert.equal(nextStop(picked), 'uncle')
  const tidied = aunt(game.pockets())
  scrub(tidied, 'table')
  assert.notEqual(nextStop(tidied), 'aunt', 'nothing left to do there')
})

test('a house can tell which part of it he ruined', () => {
  const night = sleep(both)
  const game = aunt(night.pockets())
  assert.equal(game.ruined('table'), true)
  assert.equal(game.ruined('jam'), false)
  scrub(game, 'table')
  assert.equal(game.ruined('table'), false)
  assert.equal(aunt(both).ruined('table'), false)
})

test('he does not come to show off while he is hiding in his car', () => {
  const night = sleep(both)
  const game = aunt(night.pockets())
  scrub(game, 'table', 0.4)
  assert.equal(game.showsUp('aunt', 'table'), null)
  game.soapCar()
  assert.equal(game.showsUp('aunt', 'table'), null, 'or while he is up in the air')
})
