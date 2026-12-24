// Cleaner takes a customer, and Clean wins them back in front of their own gate.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'
import { nextStop, worksFor } from '../src/homes.js'
import { PLACES, ROAD, STREET, doorstep, ground, standsAt } from '../src/townmap.js'
import { SPOT, makeMud, stageAt } from '../src/contest.js'

const bounds = { minX: -2, maxX: 2, minZ: -2, maxZ: 2, height: 3 }
const basket = { x: 1.5, z: 1.5, radius: 0.3, rim: 0.5 }
const bed = { minX: -2, maxX: -1, minZ: -1, maxZ: 1, top: 0.5 }
const problems = [
  { id: 'attic', house: 'aunt', pays: 25, again: 15, tasks: ['jam'] },
  { id: 'roof', house: 'uncle', pays: 30, again: 15, tasks: ['moss'] },
  { id: 'cellar', house: 'uncle', pays: 30, again: 15, tasks: ['mold'] },
]
const wait = (game, seconds) => { for (let i = 0; i < seconds * 60; i++) game.pass(1 / 60) }
const bedroom = (pockets, more) => {
  const game = createSession({ surfaces: [], things: [], room: { bounds, solids: [], basket, bed }, problems, pockets, ...more })
  while (game.covers().blanket < 1) game.tug()
  wait(game, 0.1)
  return game
}
const sleep = (pockets, nights = 1, more) => {
  const game = bedroom(pockets, more)
  for (let i = 0; i < nights; i++) assert.equal(game.sleep(), true)
  return game
}
// He made a mess of somebody's job last time, so now it's somebody's turn to be stolen. Both of them still need Clean, and the uncle is the newest.
const both = { jobs: { aunt: 'done', uncle: 'done' }, day: 9, rival: { last: 2, peace: 9, did: 'dirties', went: { uncle: 5 } } }

test('after a mess it is a customer: somebody who still needs Clean, but never the one he is working for', () => {
  const game = sleep(both)
  assert.deepEqual(game.mischief(), { kind: 'steals', house: 'aunt', since: 10, soaped: false, tidy: false })
  assert.equal(game.stolen('aunt'), true)
  assert.equal(game.stolen('uncle'), false)
})

test('when only one customer still needs Clean he takes that one, unless Clean is in the middle of something there', () => {
  const last = { ...both, solved: ['attic'] } // only the uncle has anything left
  assert.deepEqual([sleep(last).mischief().kind, sleep(last).mischief().house], ['steals', 'uncle'])
  // Done for today, and the other one is for tomorrow.
  const solved = { ...last, solved: ['attic', 'roof'], today: { problem: 'roof', over: true } }
  assert.deepEqual([sleep(solved).mischief().kind, sleep(solved).mischief().house], ['steals', 'uncle'])
  // Half-way through.
  const halfway = { ...last, today: { problem: 'roof', over: false } }
  assert.deepEqual([sleep(halfway).mischief().kind, sleep(halfway).mischief().house], ['dirties', 'aunt'])
})

test('a stolen customer has nothing for Clean to do, does not call, and everybody else goes on as always', () => {
  const night = sleep(both)
  assert.equal(night.choose('attic'), false)
  assert.equal(night.choose('roof'), true)
  assert.equal(worksFor(sleep(both)), 'uncle')
  const only = sleep({ jobs: { aunt: 'done', uncle: 'done' }, solved: ['roof', 'cellar'], day: 9, rival: { ...both.rival, act: { kind: 'steals', house: 'aunt', since: 9 } } })
  assert.equal(worksFor(only), null)
  // She would have phoned about something new by now.
  const rings = (more) => {
    const game = createSession({ surfaces: [], things: [], room: { bounds, solids: [], basket }, problems, houses: { aunt: { bonus: 50, treasure: 'spoon' } }, calls: [{ id: 'aunt', after: 0 }], pockets: { jobs: { aunt: 'done', uncle: 'done' }, solved: ['attic', 'roof', 'cellar'], parties: ['aunt'], day: 9, ...more } })
    for (let i = 0; i < 90; i++) {
      wait(game, 1)
      if (game.phone()) return true
    }
    return false
  }
  assert.equal(rings(), true)
  assert.equal(rings({ rival: { act: { kind: 'steals', house: 'aunt', since: 9 } } }), false)
})

// Out on the street, in front of whoever was stolen: a muddy portrait of them.
const portrait = { id: 'portrait', width: 0.4, height: 0.4, dirt: () => 1, winsBack: true }
const street = (pockets, more) => createSession({ surfaces: [portrait], things: [], room: { bounds, solids: [], basket }, problems, pockets, ...more })
const scrub = (game, until = 1) => {
  for (let i = 0; i < 400 && game.cleanliness('portrait') < until; i++) for (let y = 0.04; y < 0.4 && game.cleanliness('portrait') < until; y += 0.08) game.stroke({ surface: 'portrait', tool: 'rag', from: [0, y], to: [0.4, y], dt: 0.03 })
}

test('cleaning the portrait wins them back, with a tip and a few quiet mornings', () => {
  const night = sleep({ ...both, money: 200, kept: ['spray'], solved: ['roof'] })
  const game = street(night.pockets())
  assert.equal(game.has('portrait'), true)
  scrub(game)
  assert.equal(game.cleanliness('portrait'), 1)
  assert.equal(game.mischief(), null)
  assert.equal(game.stolen('aunt'), false)
  assert.equal(game.money(), 215)
  assert.deepEqual(game.takeEvents().filter(({ type }) => type === 'won'), [{ type: 'won', house: 'aunt', amount: 15 }])
  assert.equal(game.doneForToday(), false, 'that was not the one problem of the day')
  assert.deepEqual(game.jobs(), { aunt: 'done', uncle: 'done' })
  assert.deepEqual(game.pockets().solved, ['roof'])
  assert.ok(game.tools().includes('spray'))
  assert.equal(game.choose('attic'), true, 'and she has work for him again')
  const home = bedroom(game.pockets())
  for (let i = 0; i < 3; i++) {
    home.sleep()
    assert.equal(home.mischief(), null)
  }
  home.sleep()
  assert.equal(home.mischief().kind, 'dirties', 'he likes to switch')
})

test('there is no portrait when nobody was stolen', () => {
  assert.equal(street({ jobs: { aunt: 'done', uncle: 'done' } }).has('portrait'), false)
  assert.equal(street({ jobs: { aunt: 'done', uncle: 'done' }, rival: { act: { kind: 'dirties', house: 'aunt', since: 3 } } }).has('portrait'), false)
})

test('the portrait has things to say, half of it is still half of it later, and another time it is all muddy again', () => {
  const chatty = { ...portrait, lines: [{ at: 0.3, text: 'That tickles!' }] }
  const night = sleep(both)
  const game = street(night.pockets(), { surfaces: [chatty] })
  scrub(game, 0.5)
  assert.deepEqual(game.takeEvents().filter(({ type }) => type === 'said').map(({ text }) => text), ['That tickles!'])
  const half = game.cleanliness('portrait')
  assert.ok(half >= 0.5 && half < 1, `${half}`)
  const reopened = street(game.pockets(), { saved: game.save() })
  assert.ok(Math.abs(reopened.cleanliness('portrait') - half) < 0.02)
  const { act, ...rest } = game.save().rival
  const later = street({ ...game.pockets(), rival: { ...rest, act: { ...act, since: act.since + 9 } } }, { saved: game.save() })
  assert.ok(later.cleanliness('portrait') < 0.01)
})

test('they can always be won back: with no breath left, a filthy rag, nothing else, and after a long day', () => {
  const night = sleep(both)
  const game = street({ ...night.pockets(), bar: { left: 0, hungry: 1, dirty: 1, bruised: 1 }, carried: { rag: 99 }, kept: [], practice: 0, money: 0, today: { problem: null, over: true } })
  scrub(game)
  assert.equal(game.cleanliness('portrait'), 1)
  assert.equal(game.stolen('aunt'), false)
  assert.equal(game.money(), 15)
})

test('it waits for as long as it takes, one at a time, also when the game is closed', () => {
  const game = sleep(both)
  const first = game.mischief()
  for (let i = 0; i < 12; i++) game.sleep()
  assert.deepEqual(game.mischief(), first)
  assert.deepEqual(bedroom(game.pockets()).mischief(), first)
})

test('soap on a car, or cleaning up somewhere, is not what wins them back', () => {
  const game = street(sleep(both).pockets())
  assert.equal(game.soapCar(), false)
  assert.equal(game.stolen('aunt'), true)
})

test('nobody to steal means he makes a mess again, and a blessed house is safe from both', () => {
  // Nobody has any work left.
  assert.deepEqual(sleep({ ...both, solved: ['attic', 'roof', 'cellar'] }).mischief(), { kind: 'dirties', house: 'aunt', since: 10, soaped: false, tidy: false })
  assert.equal(sleep({ ...both, blessings: { on: ['aunt', 'uncle'], day: 8 } }, 5).mischief(), null)
  assert.equal(sleep({ ...both, blessings: { on: ['aunt'], day: 8 } }).mischief().house, 'uncle')
  // The very first time it's always a mess. That one explains itself.
  assert.equal(sleep({ jobs: both.jobs, day: 9 }).mischief().kind, 'dirties')
})

test('he keeps his hands off a house where something is going wrong right now', () => {
  const trouble = [{ id: 'fire', house: 'aunt', pays: 45, tasks: ['flames'], emergency: { task: 'flames', starts: 0.3, grows: 60 } }, { id: 'roof', house: 'uncle', pays: 30, tasks: ['moss'] }]
  const more = { problems: trouble }
  const game = bedroom(both, more)
  assert.equal(game.begin('fire'), true)
  game.sleep()
  const open = game.mischief()
  assert.ok(!open || open.kind === 'dirties' || open.house !== 'aunt', JSON.stringify(open))
})

test('the arrow goes to whoever was stolen, unless he already picked something', () => {
  const game = sleep(both)
  assert.equal(nextStop(game), 'aunt')
  game.choose('roof')
  assert.equal(nextStop(game), 'uncle')
})

test('a save full of nonsense steals nobody', () => {
  for (const act of [{ kind: 'steals', house: 'mayor', since: 3 }, { kind: 'steals' }, { kind: 'eats', house: 'aunt', since: 3 }, 'steals', 7]) {
    const game = street({ jobs: { aunt: 'done', uncle: 'accepted' }, day: 4, rival: { did: 12, act } })
    assert.equal(game.mischief(), null)
    assert.equal(game.has('portrait'), false)
  }
  const game = street({ jobs: { aunt: 'done', uncle: 'accepted' }, day: 4, rival: { act: { kind: 'steals', house: 'uncle', since: 3 } } })
  assert.equal(game.mischief(), null, 'he can only take somebody Clean has worked for')
})

const HOUSES = ['germaphobe', 'floorunder', 'septic', 'slasher']
const inside = ({ minX, maxX, minZ, maxZ }, { x, z }, room = 0) => x > minX - room && x < maxX + room && z > minZ - room && z < maxZ + room

test('there is room for the whole show in front of every gate, and the street stays open', () => {
  for (const house of HOUSES) {
    const stage = stageAt(house)
    const { x, z, turn } = PLACES[house]
    const out = (spot) => (spot.x - x) * Math.sin(turn) + (spot.z - z) * Math.cos(turn)
    for (const [name, spot] of Object.entries({ ...stage.spots, 'in front of mine': stage.stand })) {
      assert.ok(standsAt(spot), `${house}: ${name} is free`)
      assert.ok(out(spot) > 0.3 && out(spot) < 4, `${house}: ${name} is right outside`)
      assert.ok(Math.abs(spot.y - ground(spot.x, spot.z)) < 1e-9 && Math.abs(spot.y - PLACES[house].y) < 0.4, `${house}: ${name} stands on the street`)
    }
    for (const solid of stage.solids) {
      assert.ok(!inside(solid, stage.stand, 0.27), `${house}: he can stand in front of his painting`)
      for (const other of Object.keys(PLACES).filter((id) => id !== house)) assert.ok(!inside(solid, doorstep(other), 0.4), `${house} blocks ${other}`)
    }
    // Somewhere across the street there's still a way past all of it.
    const near = STREET.reduce((best, each) => (Math.hypot(each.x - x, each.z - z) < Math.hypot(best.x - x, best.z - z) ? each : best))
    const far = { x: near.x + (near.x - x) * 0.3, z: near.z + (near.z - z) * 0.3 }
    assert.ok(stage.solids.every((solid) => !inside(solid, near, 0.5) && !inside(solid, far, 0.5)), `${house}: the street`)
    assert.ok(ROAD.half > 0)
  }
})

test('the mud covers the whole painting, and it comes off with a plain rag', () => {
  for (const seed of [0, 1, 2, 3]) {
    const mud = makeMud(seed, SPOT)
    let [thin, all] = [1, 0]
    for (let y = 0.02; y < SPOT.height; y += 0.04) for (let x = 0.02; x < SPOT.width; x += 0.04) {
      const dirt = mud.dirt(x, y)
      assert.ok(Number.isFinite(dirt) && dirt <= 2.2)
      assert.equal(mud.sticky(x, y), false)
      assert.ok(mud.color(x, y).every((c) => c >= 0 && c < 330))
      if (dirt > 0.1) all++
      thin = Math.min(thin, dirt)
    }
    assert.ok(all * 0.0016 > SPOT.width * SPOT.height * 0.9, `seed ${seed}: ${(all * 0.0016).toFixed(2)} square meters`)
  }
  assert.deepEqual([makeMud(2, SPOT).dirt(0.4, 0.5)], [makeMud(2, SPOT).dirt(0.4, 0.5)])
})
