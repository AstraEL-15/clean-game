import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'
import { GOSSIP } from '../src/gossip.js'
import { CALLS, HOUSES, JOBS, PROBLEMS } from '../src/jobs.js'
import { freshen, takeOut } from './hands.js'

const wait = (game, seconds) => { for (let i = 0; i < seconds * 60; i++) game.pass(1 / 60) }
// Where everything but the first job is.
const within = (job) => ({ ...job, ...job.inside })
// Who he has already worked for by the time this job comes up, and what they let him keep.
const EARNED = { septic: ['spray', 'vacuum', 'washer'], slasher: ['spray', 'vacuum', 'duster'] }
const toolsFor = (job) => [...job.lends, ...(EARNED[job.id] ?? []), ...(job.inside ? ['spray', 'vacuum', job.needs] : [])]
const open = (job, seed, more) => createSession({ practice: 3, problems: PROBLEMS, houses: HOUSES, ...job.open(seed), ...more })

// Goes over a whole surface in rows with one tool.
function goOver(game, { id, width, height }, tool) {
  for (let y = 0.05; y < height + 0.05; y += 0.09) {
    game.stroke({ surface: id, tool, from: [0, y], to: [width, y], dt: 1 })
    freshen(game, tool)
  }
}
function cleanAll(game, surfaces) {
  for (let pass = 0; pass < 12; pass++) {
    for (const surface of surfaces) {
      if (game.cleanliness(surface.id) === 1) continue
      if (surface.mess === 'crumbs') goOver(game, surface, 'vacuum')
      else if (surface.mess === 'grime') goOver(game, surface, 'washer')
      else if (surface.mess === 'cobwebs') goOver(game, surface, 'duster')
      else {
        goOver(game, surface, 'spray')
        goOver(game, surface, 'rag')
      }
    }
  }
}
function binEverything(game, { basket }) {
  for (const { id } of game.things()) {
    assert.ok(game.grab(id), `could not pick up the ${id}`)
    game.toss({ from: [basket.x - 0.9, 1.2, basket.z + 0.3], to: [basket.x, basket.rim, basket.z] })
    wait(game, 3)
  }
}

test('in a new game the phone rings once Clean has finished a few chores', () => {
  const home = (practice) => createSession({ surfaces: [], things: [], practice, calls: CALLS, problems: PROBLEMS, houses: HOUSES })
  const beginner = home(2)
  wait(beginner, 60)
  assert.equal(beginner.phone(), null)
  const ready = home(3)
  wait(ready, 10)
  assert.equal(ready.phone(), 'germaphobe')
})

for (const [name, job] of Object.entries(JOBS)) {
  test(`${name}: the whole job can be done with a rag, what they lend, what they say it needs and what is hidden there, and then it pays`, () => {
    for (let seed = 0; seed < 3; seed++) {
      const game = open(job, seed, { pockets: { jobs: { [name]: 'accepted' }, kept: [...(job.needs ? [job.needs] : []), ...(EARNED[name] ?? [])] } })
      if (job.hides) game.uncover(job.hides)
      const { room, ...mess } = job.open(seed)
      const surfaces = mess.surfaces.filter(({ problem }) => !problem)
      game.borrow()
      binEverything(game, room)
      cleanAll(game, surfaces)
      takeOut(game)
      for (const { id } of job.tasks) assert.equal(game.cleanliness(id), 1, `${id}, mess ${seed}`)
      wait(game, 0.1)
      assert.equal(game.money(), job.pays)
      assert.equal(game.jobs()[name], 'done')
    }
  })

  test(`${name}: every other problem in the house can be solved with the same tools, one a day, and each pays once`, () => {
    const { surfaces } = within(job).open(0)
    let pockets = { jobs: { [name]: 'done' }, kept: toolsFor(job), specials: { owned: job.hides ? [job.hides] : [] } }
    let earned = 0
    for (const { id, pays, tasks } of job.problems) {
      const game = open(within(job), 0, { pockets })
      for (const { id: task } of tasks) assert.equal(game.cleanliness(task), 0, `${task} is not dirty yet`)
      assert.ok(game.choose(id), id)
      if (game.emergency(id)) {
        assert.ok(game.begin(id))
        game.soothe(1)
      }
      cleanAll(game, surfaces.filter(({ problem }) => problem === id))
      wait(game, 0.1)
      assert.equal(game.money(), earned += pays, id)
      // Home, to bed, and back again.
      const home = createSession({ surfaces: [], things: [], problems: PROBLEMS, room: { bounds: { minX: -2, maxX: 2, minZ: -2, maxZ: 2, height: 3 }, solids: [], bed: { minX: -1, maxX: 1, minZ: -1, maxZ: 1, top: 0.5 } }, pockets: game.pockets() })
      while (home.covers().blanket < 1) home.tug()
      assert.ok(home.sleep())
      pockets = home.pockets()
    }
    assert.ok(open(within(job), 0, { pockets }).problems(name).every(({ solved }) => solved))
  })

  test(`${name}: an emergency that grows can be left until it is as big as it gets, and pays the same`, () => {
    for (const { id, pays, tasks, patches, emergency } of job.problems.filter((problem) => problem.emergency?.grows)) {
      const { surfaces } = within(job).open(0)
      const mess = (late) => {
        const game = open(within(job), 0, { pockets: { jobs: { [name]: 'done' }, kept: toolsFor(job) } })
        game.begin(id)
        if (late) wait(game, emergency.grows + 5)
        assert.equal(game.emergency(id).turned, late)
        for (const patch of patches.filter(({ after }) => after)) assert.equal(game.has(patch.id), false, `${patch.id} is there too early`)
        game.soothe(1)
        const dirt = patches.map((patch) => JSON.stringify([...game.dirtPicture(patch.id).cells].filter((_, i) => i % 7 === 0)))
        cleanAll(game, surfaces.filter(({ problem }) => problem === id))
        wait(game, 0.1)
        for (const { id: task } of tasks) assert.equal(game.cleanliness(task), 1, task)
        assert.equal(game.money(), pays)
        return dirt
      }
      const [quick, slow] = [mess(false), mess(true)]
      quick.forEach((dirt, i) => assert.notEqual(dirt, slow[i], `${patches[i].id} looks the same`))
      assert.ok(emergency.grows >= 60, 'nobody has to hurry')
      const { anyone, ...named } = GOSSIP[emergency.gossip]
      assert.ok(anyone.length >= 6 && Object.keys(named).length >= 12, 'everybody has something to say about it')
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
    const hidden = [...job.cash, ...(job.inside?.cash ?? [])].reduce((sum, { amount }) => sum + amount, 0)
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

test('her five other problems pay $25 each, and two of them are real emergencies', () => {
  const { problems, pays } = JOBS.germaphobe
  assert.deepEqual(problems.map(({ id }) => id).sort(), ['her bedroom', 'her garage', 'her kitchen', 'her laundry', 'her pool'])
  assert.equal(problems.filter(({ emergency }) => emergency?.grows).length, 2)
  assert.equal(problems.reduce((sum, problem) => sum + problem.pays, pays), 170)
  for (const { pays, again } of problems) assert.deepEqual([pays, again], [25, 15])
})

test('every problem has its own kind of mess, and a new one every time it comes back', () => {
  for (const { problems, house } of Object.values(JOBS).filter(({ problems: some }) => some.length)) {
    assert.ok(house.bonus > 0 && house.treasure)
    for (const { again, patches, picks, words } of problems) {
      assert.ok(again > 0 && again < 25, words)
      assert.ok(picks.length >= 2, `${words}: something new to say about it`)
      for (const { id, make, size } of patches) {
        const looks = [0, 1, 2].map((seed) => {
          const { dirt } = make(seed, size)
          return Array.from({ length: 300 }, (_, i) => dirt(((i * 0.618) % 1) * size.width, (i / 300) * size.height).toFixed(2)).join()
        })
        assert.equal(new Set(looks).size, 3, id)
      }
    }
  }
})
