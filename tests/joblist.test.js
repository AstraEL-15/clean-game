// What the sticky note says, with the real jobs and the real rules.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createJobList } from '../src/joblist.js'
import { FOLKS, HOUSES, JOBS, PROBLEMS } from '../src/jobs.js'
import { createSession } from '../src/session.js'

const HER = JOBS.germaphobe
const ALL = HER.problems.map(({ id }) => id)
// at: where Clean is. extra: what Cleaner left behind there. remembers: what was done in the other places.
function town({ at = 'town', jobs = {}, extra = [], remembers = {}, talking = false, ...pockets } = {}) {
  const session = createSession({ surfaces: [], things: [], problems: PROBLEMS, houses: HOUSES, folks: FOLKS, pockets: { story: true, jobs, ...pockets } })
  const screen = { talking }
  const game = { screen, session: () => session, at: () => at, home: () => ({ chores: {} }), equipped: (id) => !JOBS[id].needs || session.tools().includes(JOBS[id].needs) }
  const list = createJobList(game, { aftermath: { list: () => extra, note: (house) => `Cleaner was at ${house}` }, remembers: (place) => remembers[place] })
  return { list, screen, session, note: (about = {}) => list.note({ onCall: null, wages: 0, owed: 0, mess: 0, ...about }) }
}
const ticked = ({ tasks }) => tasks.filter(({ done }) => done).length

test('nobody called yet, so there is no note, and none while somebody is on the phone', () => {
  assert.equal(town().note(), null)
  assert.equal(town({ jobs: { germaphobe: 'accepted' } }).note({ onCall: HER }), null)
})

test('a new job lists its chores, and ticks off what was done before he went out', () => {
  const note = town({ jobs: { germaphobe: 'accepted' }, remembers: { germaphobe: ['rug', 'table'] } }).note()
  assert.equal(note.title, "Ms. Germaphobe's list")
  assert.equal(note.pays, 45)
  assert.equal(note.paid, false)
  assert.deepEqual(note.tasks.map(({ words }) => words), HER.tasks.map(({ words }) => words))
  assert.equal(ticked(note), 2)
  assert.equal(note.note, '')
})

test('it says what he lacks for a job, until he has it', () => {
  const jobs = { floorunder: 'accepted' }
  assert.equal(town({ jobs }).note().note, 'You need a power washer')
  assert.equal(town({ jobs, kept: ['washer'] }).note().note, '')
})

test('after a job, the list stays until the money is his and they are done talking', () => {
  const { list, note, screen } = town({ at: 'germaphobe', jobs: { germaphobe: 'done' }, remembers: { germaphobe: HER.tasks.map(({ id }) => id) }, talking: true })
  list.settles()
  assert.equal(note({ wages: 45 }).paid, false)
  assert.equal(note({ owed: 45 }).paid, true)
  assert.equal(note().tasks.length, HER.tasks.length, 'she is still talking about it')
  screen.talking = false
  assert.equal(note().tasks.length, 1 + ALL.length, 'and then comes everything else that is wrong')
  screen.talking = true
  assert.equal(note().tasks.length, 1 + ALL.length, 'whatever she says next')
})

test('a house with problems lists them all, and opens up the one he picked', () => {
  const { note, session } = town({ at: 'germaphobe', jobs: { germaphobe: 'done' }, solved: ALL.slice(0, 2) })
  assert.equal(ticked(note()), 3, 'the job itself and two problems')
  assert.match(note().note, /pick one/)
  assert.equal(note().pays, 25)
  session.choose(ALL[2])
  const picked = note()
  assert.equal(picked.tasks.filter(({ kind }) => kind === 'picked').length, 1)
  assert.equal(picked.tasks.filter(({ kind }) => kind === 'task').length, HER.problems[2].tasks.length)
  assert.match(picked.note, /pick another/)
})

test('with one problem left there is nothing else to pick', () => {
  const { note, session } = town({ at: 'germaphobe', jobs: { germaphobe: 'done' }, solved: ALL.slice(1) })
  assert.match(note().note, /pick it/)
  session.choose(ALL[0])
  assert.equal(note().note, '')
})

test('whatever Cleaner did comes first, unless he already picked something', () => {
  const extra = [{ words: 'glitter', done: false }, { words: 'his car', done: false }]
  const { note, session } = town({ at: 'germaphobe', jobs: { germaphobe: 'done' }, extra })
  assert.equal(note(), 'Cleaner was at germaphobe')
  session.choose(ALL[0])
  assert.ok(note().tasks.some(({ words }) => words === 'glitter'))
  const chasing = town({ at: 'germaphobe', jobs: { germaphobe: 'done' }, extra: extra.map((one, i) => ({ ...one, done: !i })) })
  assert.equal(chasing.note().tasks.filter(({ words }) => words === 'his car').length, 1, 'only his car is left, and that is out in town')
})

test('a perfect house gets a party, then a prize, and then it has everything', () => {
  const perfect = { at: 'germaphobe', jobs: { germaphobe: 'done' }, solved: ALL }
  const last = (note) => note.tasks.at(-1).words
  assert.equal(last(town(perfect).note()), HER.perfect.party)
  assert.equal(town(perfect).note().sum, 'Pays a surprise')
  assert.equal(last(town({ ...perfect, parties: ['germaphobe'] }).note()), HER.perfect.prize)
  const over = town({ ...perfect, parties: ['germaphobe'], treasures: ['golden soap'] }).note()
  assert.equal(over.sum, HER.perfect.all)
  assert.equal(over.paid, true)
  assert.equal(over.tasks.length, 1 + ALL.length)
})

test('in town, a note on the board is all there is once every house is perfect', () => {
  const perfect = { jobs: { germaphobe: 'done' }, solved: ALL, parties: ['germaphobe'], treasures: ['golden soap'], day: 5 }
  assert.equal(town({ ...perfect, again: { germaphobe: { day: 5 } } }).note(), null, 'not on the day of the party')
  const { note, session } = town(perfect)
  const [{ problem }] = session.board()
  assert.equal(note().title, 'The job board')
  assert.deepEqual(note().tasks.map(({ words }) => words), [HER.problems.find(({ id }) => id === problem).words])
  assert.equal(note().sum, 'Pays $15')
})

test('once he messed a finished place up again, the old list is gone', () => {
  const { note } = town({ at: 'germaphobe', jobs: { germaphobe: 'done' }, remembers: { germaphobe: HER.tasks.map(({ id }) => id) } })
  assert.notEqual(note({ owed: 45 }), null)
  assert.equal(note({ owed: 45, mess: 1 }), null)
})
