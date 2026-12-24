// What a guest brings home to their own town, after working in somebody else's.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createSession } from '../src/session.js'
import { bringsHome, knowsNow } from '../src/souvenirs.js'

const surface = (id, more) => ({ id, width: 1, height: 1, fine: 40, dirt: () => 1, ...more })
const room = { bounds: { minX: -3, maxX: 3, minZ: -3, maxZ: 3, height: 3 }, solids: [], basket: { x: 2, z: 2, radius: 0.3, rim: 0.5 } }
const aunts = () => ({ surfaces: [surface('table'), surface('rug', { problem: 'attic', mess: 'crumbs' }), surface('stove', { problem: 'kitchen' })], things: [{ id: 'sock', goes: 'basket', at: [0, 0, 0] }], room,
  job: { id: 'aunt', pays: 45, lends: [], tasks: ['table', 'laundry'] }, houses: { aunt: { bonus: 50 } },
  problems: [{ id: 'attic', house: 'aunt', pays: 25, tasks: ['rug'] }, { id: 'kitchen', house: 'aunt', pays: 30, tasks: ['stove'] }] })
// His own town, after something was finished together. jobs, solved: how far he had got there. does: what happened in her town.
function after({ jobs, solved = [] }, does) {
  const hers = createSession({ ...aunts(), pockets: { practice: 99, jobs: { aunt: 'accepted' } } })
  const events = does(hers)
  const record = { version: 1, mess: 3, done: ['table'], room: hers.save({ sharp: true }) }
  let own = { records: { pockets: { version: 1, practice: 9, money: 70, jobs, solved }, aunt: { version: 1, mess: 0, done: [], room: { surfaces: {}, wet: 1 } } }, at: 'aunt' }
  for (const event of events) own = bringsHome(own, event, { place: 'aunt', record })
  const { room: saved } = own.records.aunt
  return createSession({ ...aunts(), saved, pockets: own.records.pockets })
}
const wash = (session) => {
  session.happened('ellie', ['finish', 'table'])
  session.happened('ellie', ['landed', 'sock'])
  return [{ type: 'paid', job: 'aunt', amount: 45 }]
}

test('a first job that was waiting for him at home is done there too, and the house is just as clean', () => {
  const home = after({ jobs: { aunt: 'accepted' } }, wash)
  assert.equal(home.jobs().aunt, 'done')
  assert.deepEqual([home.cleanliness('table'), home.cleanliness('laundry')], [1, 1])
  assert.equal(home.cleanliness('rug'), 0, 'the rest is still his to do')
  home.pass(1)
  assert.equal(home.money(), 70, 'he was paid when it happened')
})

test('somebody he never met at home still has to call him first', () => {
  const home = after({ jobs: {} }, wash)
  assert.equal(home.jobs().aunt, undefined)
  assert.equal(home.cleanliness('table'), 0)
})

test('a problem he could have had at home is solved there, and one that comes later is not', () => {
  const does = (hers) => (wash(hers), [{ type: 'solved', problem: 'attic', house: 'aunt', amount: 25 }])
  const home = after({ jobs: { aunt: 'done' } }, does)
  assert.deepEqual(home.problems('aunt').map(({ id, solved }) => [id, solved]), [['attic', true], ['kitchen', false]])
  assert.deepEqual([home.cleanliness('rug'), home.cleanliness('stove')], [1, 0])
  assert.deepEqual(after({ jobs: { aunt: 'accepted' } }, does).problems('aunt').filter(({ solved }) => solved), [])
})

test('nothing he had already done at home is done again', () => {
  const home = after({ jobs: { aunt: 'done' }, solved: ['attic'] }, (hers) => [...wash(hers), { type: 'solved', problem: 'attic', house: 'aunt', amount: 25 }])
  assert.deepEqual([home.jobs().aunt, home.problems('aunt').filter(({ solved }) => solved).length], ['done', 1])
})

test('a guest comes home knowing how things work, but the people at home still have to introduce themselves', () => {
  const before = [['Deskmond hello', 0], ['met Waggles', 0]]
  const now = new Map([['Deskmond hello', 3], ['met Waggles', 0], ['met Gee P.S.', 0], ['temple welcome', 0], ['Lemom welcome', 0], ['learned rub', 0], ['bothered by hungry', 0], ['sneezed', 0], ['first night', 0], ['flopped', 0]])
  const home = knowsNow(before, now)
  assert.deepEqual(home, [['Deskmond hello', 0], ['met Waggles', 0], ['learned rub', 0], ['bothered by hungry', 0], ['sneezed', 0], ['first night', 0], ['flopped', 0]])
  assert.deepEqual(knowsNow(home, now), home, 'and asking twice changes nothing')
  assert.deepEqual(knowsNow(undefined, new Map([['met Gee P.S.', 0]])), [])
})
