// Mr. Floorunder's driveway: a job nobody phones about, and the tool that cleans it strip by strip.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'
import { CALLS, FOLKS, HOUSES, JOBS, PROBLEMS } from '../src/jobs.js'
import { DRIVEWAY, PARKING } from '../src/driveway.js'
import { FLOUNDER_HOUSE } from '../src/flounderhouse.js'
import { checkHouse } from './explore.js'

const PAID = { jobs: { germaphobe: 'done' } }
const DRIVE = { id: 'drive', width: 4, height: 6, mess: 'grime', fine: 40, dirt: () => 1, up: 0 }
const outside = (pockets = {}, more = {}) => createSession({ surfaces: [DRIVE, { id: 'desk', width: 1, height: 1, dirt: () => 1 }], things: [], tools: [], pockets: { ...PAID, practice: 20, ...pockets }, ...more })
const WASHER = { bought: ['power washer'] }

test('a job can be taken in person, once, without anybody phoning about it', () => {
  const game = outside()
  assert.equal(game.accept('floorunder'), true)
  assert.equal(game.jobs().floorunder, 'accepted')
  assert.equal(game.accept('floorunder'), false)
  assert.equal(game.accept('germaphobe'), false)
  assert.deepEqual(game.jobs(), { germaphobe: 'done', floorunder: 'accepted' })
})

test('the power washer he bought comes along to every job', () => {
  assert.equal(outside().tools().includes('washer'), false)
  assert.ok(outside(WASHER).tools().includes('washer'))
})

test('it blasts grime off a driveway, and nothing else does', () => {
  const game = outside({ ...WASHER, kept: ['spray', 'vacuum', 'duster'] })
  for (const tool of ['rag', 'spray', 'vacuum', 'duster']) assert.equal(game.stroke({ surface: 'drive', tool, from: [1, 1], to: [2, 1], dt: 0.5 }).problem, 'wrong tool', tool)
  assert.equal(game.stroke({ surface: 'desk', tool: 'washer', from: [0.2, 0.2], to: [0.6, 0.2], dt: 0.5 }).problem, 'wrong tool')
  assert.equal(game.stroke({ surface: 'drive', tool: 'washer', from: [1, 1], to: [2, 1], dt: 0.5 }).problem, null)
  assert.ok(game.cleanliness('drive') > 0)
})

// One pass straight across the driveway at two meters a second, a little bit at a time like the game does it.
function stripe(game, y = 3) {
  for (let i = 0; i < 120; i++) game.stroke({ surface: 'drive', tool: 'washer', from: [i / 30, y], to: [(i + 1) / 30, y], dt: 1 / 60 })
}
const dirtAcross = (game, y) => [0.5, 1, 1.5, 2, 2.5, 3, 3.5].reduce((sum, x) => sum + game.dirtAt('drive', x, y), 0) / 7

test('one pass leaves a clean stripe with sharp edges, half a meter wide', () => {
  const game = outside(WASHER)
  stripe(game)
  for (const y of [2.8, 2.9, 3, 3.1, 3.2]) assert.equal(dirtAcross(game, y), 0, `still dirty at ${y}`)
  for (const y of [2.68, 3.32]) assert.equal(dirtAcross(game, y), 1, `too wide at ${y}`)
})

test('a beginner needs to go a little slower, but not twice', () => {
  const game = outside({ ...WASHER, practice: 7 })
  stripe(game)
  assert.ok(dirtAcross(game, 3) < 0.05)
})

test('the whole driveway is stripe by stripe, and the last bits finish by themselves', () => {
  const game = outside(WASHER)
  let stripes = 0
  while (game.cleanliness('drive') < 1 && stripes < 30) stripe(game, 0.22 + stripes++ * 0.46)
  assert.ok(stripes >= 12 && stripes <= 14, `${stripes} stripes`)
  assert.ok(game.takeEvents().some(({ type, surface }) => type === 'finished' && surface === 'drive'))
})

test('the washer never gets full, however much it cleans', () => {
  const game = outside(WASHER)
  for (let y = 0.2; y < 6; y += 0.4) stripe(game, y)
  assert.equal(game.fullness('washer'), 0)
  assert.equal(createSession({ surfaces: [], things: [], pockets: JSON.parse(JSON.stringify(game.pockets())) }).fullness('washer'), 0)
})

const wait = (game, seconds) => { for (let i = 0; i < seconds * 10; i++) game.pass(0.1) }

test('his driveway pays $70, takes a power washer, and is three chores', () => {
  const { pays, needs, tasks, after } = JOBS.floorunder
  assert.equal(pays, 70)
  assert.equal(needs, 'washer')
  assert.deepEqual(tasks.map(({ id }) => id), ['drive', 'glass', 'laundry'])
  assert.equal(after, Infinity)
})

test('he never phones for it, however good Clean gets', () => {
  const game = createSession({ surfaces: [], things: [], calls: CALLS, problems: PROBLEMS, houses: HOUSES, folks: FOLKS, practice: 500, pockets: PAID })
  wait(game, 200)
  assert.equal(game.phone(), null)
  assert.equal(game.jobs().floorunder, undefined)
})

test('a first job can start on a day when he already solved a problem somewhere else', () => {
  const game = createSession({ ...JOBS.floorunder.open(0), problems: PROBLEMS, houses: HOUSES, folks: FOLKS, pockets: { ...PAID, ...WASHER, today: { over: true } } })
  assert.ok(game.accept('floorunder'))
  assert.equal(game.stroke({ surface: 'drive', tool: 'washer', from: [1, 1], to: [2, 1], dt: 0.5 }).problem, null)
})

test('there is a picture under the grime: his parking spot, in the middle of the driveway', () => {
  const { minX, maxX, minZ, maxZ } = PARKING
  const [left, top] = [DRIVEWAY.x - DRIVEWAY.width / 2, DRIVEWAY.z - DRIVEWAY.height / 2]
  assert.ok(minX > left + 0.5 && maxX < left + DRIVEWAY.width - 0.5 && minZ > top + 0.5 && maxZ < top + DRIVEWAY.height - 0.5)
  for (let seed = 0; seed < 4; seed++) {
    const { dirt } = JOBS.floorunder.open(seed).mess.drive
    for (let x = 0.05; x < DRIVEWAY.width; x += 0.1) for (let y = 0.05; y < DRIVEWAY.height; y += 0.1) assert.ok(dirt(x, y) > 0.04 && dirt(x, y) < 2.4, `${x}, ${y}: ${dirt(x, y)}`)
  }
})

checkHouse("Mr. Floorunder's front garden", FLOUNDER_HOUSE, { from: [0, 5.6], cash: JOBS.floorunder.cash, setup: () => JOBS.floorunder.open(1) })
