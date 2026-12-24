// Who minds which tool, what they can see, and what all of that makes of Clean.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { GLANCE, couldSee, createGlance } from '../src/glance.js'
import { BECOMES, GLANCES } from '../src/glancelines.js'
import { FOLKS } from '../src/jobs.js'
import { createSession } from '../src/session.js'

const bounds = { minX: -2, maxX: 2, minZ: -2, maxZ: 2, height: 3 }
const basket = { x: 1.5, z: 1.5, radius: 0.3, rim: 0.5 }
const bed = { minX: -2, maxX: -1, minZ: -1, maxZ: 1, top: 0.5, made: true }
const chats = {
  small: [{ id: 'hat', ask: 'How is my hat?', replies: [{ say: 'Tall.', back: 'TALL!', feels: 1, tip: 3 }, { say: 'Dead.', back: 'DEAD?!', feels: -1 }] }],
  paid: [{ id: 'thanks', ask: 'Was it awful?', replies: [{ say: 'No.', back: 'Oh!', feels: 1, tip: 5 }] }],
}
const words = [{ replies: [{ say: 'Sorry.', back: 'Oh.', right: true }] }]
const folks = { aunt: { side: 'kind', chats, words }, nun: { side: 'kind', chats, words }, ghoul: { side: 'weird', chats, words }, shopper: { side: 'neutral', chats, words } }
const jobs = { aunt: 'done', nun: 'done', ghoul: 'done', shopper: 'done' }
const liked = (points) => Object.fromEntries(Object.entries(points).map(([id, each]) => [id, { points: each }]))
// both: he has found both special tools, and has them out.
const both = { kept: ['duster', 'washer'], specials: { owned: ['blessed duster', 'bloody washer'], out: ['blessed duster', 'bloody washer'] } }
const visit = (pockets = {}, more) => createSession({ surfaces: [], things: [], room: { bounds, solids: [], basket, bed }, folks, problems: [], pockets: { jobs, ...both, ...pockets }, ...more })
const respect = (game, id) => game.friend(id).points

test('a kind neighbor loses a little respect when they see an evil tool', () => {
  const game = visit({ friends: liked({ aunt: 5 }) })
  assert.deepEqual(game.sees('aunt', 'washer'), { kind: 'evil', minds: true, feels: -1 })
  assert.equal(respect(game, 'aunt'), 4)
})

test('a weird neighbor loses a little respect when they see a blessed tool', () => {
  const game = visit({ friends: liked({ ghoul: 5 }) })
  assert.deepEqual(game.sees('ghoul', 'duster'), { kind: 'blessed', minds: true, feels: -1 })
  assert.equal(respect(game, 'ghoul'), 4)
})

test('everybody likes to look at the tools of their own side, and it costs nothing', () => {
  const game = visit({ friends: liked({ aunt: 5, ghoul: 5 }) })
  assert.deepEqual(game.sees('aunt', 'duster'), { kind: 'blessed', minds: false, feels: 0 })
  assert.deepEqual(game.sees('ghoul', 'washer'), { kind: 'evil', minds: false, feels: 0 })
  assert.deepEqual([respect(game, 'aunt'), respect(game, 'ghoul')], [5, 5])
})

test('somebody in the middle has seen worse', () => {
  const game = visit({ friends: liked({ shopper: 5 }) })
  assert.equal(game.sees('shopper', 'washer').minds, false)
  assert.equal(game.sees('shopper', 'duster').minds, false)
  assert.equal(respect(game, 'shopper'), 5)
})

test('hidden or swapped, there is nothing to see', () => {
  const game = visit({ friends: liked({ aunt: 5 }) })
  assert.equal(game.sees('aunt', 'rag'), null, 'she is behind his back')
  game.swap('washer')
  assert.equal(game.sees('aunt', 'washer'), null, 'the normal one')
  assert.equal(respect(game, 'aunt'), 5)
})

test('somebody he never worked for has no opinion yet', () => {
  const game = visit({ jobs: { aunt: 'done' } })
  assert.equal(game.sees('ghoul', 'duster'), null)
  assert.equal(game.sees('nobody', 'duster'), null)
})

test('they only take it badly once a day', () => {
  const game = visit({ friends: liked({ aunt: 5 }) })
  game.sees('aunt', 'washer')
  assert.equal(game.sees('aunt', 'washer'), null)
  assert.equal(respect(game, 'aunt'), 4)
  const later = visit(game.pockets())
  assert.equal(later.sees('aunt', 'washer'), null, 'also after going out and coming back')
  assert.equal(later.sleep(), true)
  assert.equal(later.sees('aunt', 'washer').feels, -1)
  assert.equal(respect(later, 'aunt'), 3)
})

test('one look at the good one does not use up the shock', () => {
  const game = visit({ friends: liked({ aunt: 5 }) })
  assert.equal(game.sees('aunt', 'duster').minds, false)
  assert.equal(game.sees('aunt', 'duster'), null, 'she has said so')
  assert.equal(game.sees('aunt', 'washer').minds, true)
})

test('it never gets worse than strangers, and a best friend stays one', () => {
  const game = visit({ friends: { aunt: { points: 0, best: true } } })
  assert.deepEqual(game.sees('aunt', 'washer'), { kind: 'evil', minds: true, feels: 0 })
  assert.equal(game.friend('aunt').best, 'yes')
})

test('somebody who is boiling already sees nothing but red', () => {
  const game = visit({ friends: { aunt: { points: 5, upset: { over: 'words', lost: 1 } } } })
  assert.equal(game.sees('aunt', 'washer'), null)
  assert.equal(respect(game, 'aunt'), 5)
})

test('after a shock like that they keep their tip, until tomorrow', () => {
  const game = visit({ friends: liked({ aunt: 5 }), money: 10 })
  game.sees('aunt', 'washer')
  const came = game.reply('aunt', 'small', 0)
  assert.deepEqual([came.tip, came.kept, came.feels], [0, 3, 1], 'she still likes what he says')
  assert.equal(game.money(), 10)
  game.sleep()
  const next = game.reply('aunt', 'small', 0)
  assert.deepEqual([next.tip, next.kept], [3, 0])
  assert.equal(game.money(), 13)
})

test('everything he does decides who he becomes: holy, weirdo or balanced', () => {
  const path = (points) => visit({ friends: liked(points) }).path()
  assert.deepEqual(path({}), { side: 'balanced', much: 0, stage: 0 }, 'nobody knows him yet')
  assert.equal(path({ aunt: 10 }).side, 'holy')
  assert.equal(path({ aunt: 10, nun: 10 }).much, 1)
  assert.equal(path({ ghoul: 10 }).side, 'weirdo')
  assert.equal(path({ ghoul: 10 }).much, 1)
  assert.deepEqual(path({ aunt: 10, nun: 10, ghoul: 10 }), { side: 'balanced', much: 1, stage: 3 }, 'everybody likes him')
  assert.equal(path({ shopper: 10 }).much, 0, 'the ones in the middle do not pull')
})

test('he changes a little at a time', () => {
  const much = (points) => visit({ friends: liked(points) }).path().much
  const steps = [6, 8, 10].map((aunt) => much({ aunt }))
  assert.ok(steps[0] > 0 && steps[0] < steps[1] && steps[1] < steps[2] && steps[2] < 1, String(steps))
  assert.equal(visit({ friends: liked({ aunt: 1, ghoul: 1 }) }).path().side, 'balanced')
})

test('showing the wrong tool pulls him over', () => {
  const game = visit({ friends: liked({ aunt: 9, nun: 9, ghoul: 6 }) })
  const before = game.path().much
  game.sees('aunt', 'washer')
  assert.ok(game.path().much < before)
})

test('a damaged save does not make anybody blind', () => {
  const game = visit({ friends: { aunt: { points: 5, saw: 'yes' }, ghoul: { points: 5, saw: { bad: -3 } } } })
  assert.equal(game.sees('aunt', 'washer').feels, -1)
  assert.equal(game.sees('ghoul', 'duster').feels, -1)
})

const from = { x: 0, z: 0, yaw: 0 } // looks toward +z
test('they see what is in front of them, and what is right under their nose', () => {
  assert.equal(couldSee(from, { x: 0, z: 4 }), true)
  assert.equal(couldSee(from, { x: 0, z: 20 }), false, 'too far to tell')
  assert.equal(couldSee(from, { x: 0, z: -4 }), false, 'behind them')
  assert.equal(couldSee(from, { x: 0, z: -1 }), true, 'nobody misses something that close')
  assert.equal(couldSee({ x: 0, z: 0, yaw: Math.PI }, { x: 0, z: -4 }), true)
  assert.equal(couldSee({ x: 0, z: 0, yaw: Math.PI * 2 - 0.1 }, { x: 0, z: 4 }), true, 'all the way around')
})

const stare = (glance, seconds, about) => {
  const said = []
  for (let i = 0; i < seconds * 60; i++) {
    const news = glance.update(1 / 60, about)
    if (news) said.push(news)
  }
  return said
}
test('first they wonder, and only then they are sure', () => {
  const glance = createGlance()
  assert.deepEqual(stare(glance, GLANCE.takes * 0.5, 'evil'), ['wonders'])
  assert.ok(glance.open > 0.4 && glance.open < 0.6)
  assert.deepEqual(stare(glance, GLANCE.takes * 0.6, 'evil'), ['sees'])
  assert.deepEqual(stare(glance, 20, 'evil'), [], 'and that was that')
})

test('there is time to put it away', () => {
  assert.ok(GLANCE.takes >= 2, 'enough to find the right key')
  const glance = createGlance()
  stare(glance, GLANCE.takes * 0.8, 'evil')
  assert.deepEqual(stare(glance, GLANCE.forgets + 0.1, null), ['forgets'])
  assert.equal(glance.open, 0)
  assert.deepEqual(stare(glance, GLANCE.takes * 0.9, 'evil'), ['wonders'], 'from the start again')
})

test('swapping one odd tool for the other is no way out, but it buys time', () => {
  const glance = createGlance()
  stare(glance, GLANCE.takes * 0.9, 'evil')
  assert.deepEqual(stare(glance, GLANCE.takes * 0.5, 'blessed'), ['wonders'])
})

test('everybody in town has a side, and something to say about it', () => {
  const sides = Object.values(FOLKS).map(({ side }) => side)
  for (const side of ['kind', 'neutral', 'weird']) assert.ok(sides.includes(side), side)
  for (const [id, { side }] of Object.entries(FOLKS)) {
    const lines = GLANCES[id]
    assert.ok(['kind', 'neutral', 'weird'].includes(side), id)
    for (const kind of ['wonders', 'evil', 'blessed', 'forgets', ...(side === 'neutral' ? [] : ['keeps'])]) assert.ok(lines[kind].length, `${id}: ${kind}`)
    for (const text of Object.values(lines).flat()) assert.ok(text.length <= 112, `${id}: ${text.length} letters: ${text}`)
  }
  for (const side of ['holy', 'weirdo', 'balanced']) assert.equal(BECOMES[side].length, 3)
})

test('the game can ask who would mind, who saw something, and who is still shocked', () => {
  const game = visit({ friends: liked({ aunt: 5 }) })
  assert.deepEqual([game.minds('aunt', 'evil'), game.minds('aunt', 'blessed'), game.minds('shopper', 'evil')], [true, false, false])
  assert.deepEqual([game.looked('aunt', 'evil'), game.shocked('aunt')], [false, false])
  game.sees('aunt', 'washer')
  assert.deepEqual([game.looked('aunt', 'evil'), game.looked('aunt', 'blessed'), game.shocked('aunt')], [true, false, true])
  game.sleep()
  assert.deepEqual([game.looked('aunt', 'evil'), game.shocked('aunt')], [false, false])
})

test('it shows in three steps', () => {
  const stage = (points) => visit({ friends: liked(points) }).path().stage
  assert.deepEqual([stage({ aunt: 4 }), stage({ aunt: 6 }), stage({ aunt: 10, nun: 1 }), stage({ aunt: 10, nun: 9 })], [0, 1, 2, 3])
})
