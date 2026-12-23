import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'
import { JOBS } from '../src/jobs.js'
import { freshen, takeOut } from './hands.js'

const wait = (game, seconds) => { for (let i = 0; i < seconds * 60; i++) game.pass(1 / 60) }
const open = (job, seed) => createSession({ practice: 3, ...job.open(seed) })

// Goes over a whole surface in rows with one tool.
function goOver(game, { id, width, height }, tool) {
  for (let y = 0.05; y < height + 0.05; y += 0.09) {
    game.stroke({ surface: id, tool, from: [0, y], to: [width, y], dt: 1 })
    freshen(game, tool)
  }
}
function binEverything(game, { basket }) {
  for (const { id } of game.things()) {
    assert.ok(game.grab(id), `could not pick up the ${id}`)
    game.toss({ from: [basket.x - 0.9, 1.2, basket.z + 0.3], to: [basket.x, basket.rim, basket.z] })
    wait(game, 3)
  }
}

for (const [name, job] of Object.entries(JOBS)) {
  test(`${name}: the whole job can be done with a rag and what they lend, and then it pays`, () => {
    for (let seed = 0; seed < 3; seed++) {
      const game = open(job, seed)
      const { surfaces, room } = job.open(seed)
      game.borrow()
      binEverything(game, room)
      for (let pass = 0; pass < 12; pass++) {
        for (const surface of surfaces) {
          if (game.cleanliness(surface.id) === 1) continue
          if (surface.mess === 'crumbs') goOver(game, surface, 'vacuum')
          else {
            goOver(game, surface, 'spray')
            goOver(game, surface, 'rag')
          }
        }
      }
      takeOut(game)
      for (const { id } of job.tasks) assert.equal(game.cleanliness(id), 1, `${id}, mess ${seed}`)
      wait(game, 0.1)
      assert.equal(game.money(), job.pays)
      assert.equal(game.jobs()[name], 'done')
    }
  })

  test(`${name}: nothing on the list is done before Clean starts`, () => {
    for (let seed = 0; seed < 6; seed++) for (const { id } of job.tasks) assert.equal(open(job, seed).cleanliness(id), 0, `${id}, mess ${seed}`)
  })

  test(`${name}: every loose thing lies where Clean can get it, and each mess is different`, () => {
    const seen = new Set()
    for (let seed = 0; seed < 40; seed++) {
      const { things, room } = job.open(seed)
      seen.add(JSON.stringify(things))
      for (const { id, at: [x, y, z] } of things) {
        const { bounds, solids } = room
        assert.ok(x > bounds.minX && x < bounds.maxX && z > bounds.minZ && z < bounds.maxZ, `${id} is outside`)
        const inside = solids.find((s) => x > s.minX && x < s.maxX && z > s.minZ && z < s.maxZ && y < s.top - 0.001 && y >= (s.bottom ?? 0))
        assert.equal(inside, undefined, `${id} is inside furniture`)
      }
    }
    assert.equal(seen.size, 40)
  })

  test(`${name}: hidden cash is a small extra, never needed`, () => {
    const hidden = job.cash.reduce((sum, { amount }) => sum + amount, 0)
    assert.ok(hidden > 0 && hidden < job.pays / 2, `$${hidden} hidden`)
  })
}

test('her tissues fill Dustin up, and she wants him taken to the curb right after', () => {
  const ids = JOBS.germaphobe.tasks.map(({ id }) => id)
  assert.equal(ids.indexOf('curb'), ids.indexOf('laundry') + 1)
  const game = open(JOBS.germaphobe, 0)
  binEverything(game, JOBS.germaphobe.open(0).room)
  assert.equal(game.binFullness(), 1)
})

test('Ms. Germaphobe pays $45 and lends a spray bottle and a vacuum', () => {
  assert.equal(JOBS.germaphobe.pays, 45)
  assert.deepEqual(JOBS.germaphobe.lends, ['spray', 'vacuum'])
})
