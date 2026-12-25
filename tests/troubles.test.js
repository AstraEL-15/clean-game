// Houses with more than one thing wrong: what comes next, what it looks like, and what they say when it's done.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HOUSES, JOBS, PROBLEMS } from '../src/jobs.js'
import { createSession } from '../src/session.js'
import { createSoil, createTroubles } from '../src/troubles.js'
import { createThanks } from '../src/thanks.js'

const HER = JOBS.germaphobe
function start({ solved = [], ...saved } = {}) {
  const session = createSession({ ...HER.open(1), problems: PROBLEMS, houses: HOUSES, pockets: { jobs: { germaphobe: 'done' }, solved, ...saved } })
  return { session, troubles: createTroubles({ session: () => session }, HER) }
}

test('nothing comes next until he picks something, and then it is the first thing of it that is still dirty', () => {
  const { session, troubles } = start()
  assert.equal(troubles.next(), undefined)
  const [bedroom] = HER.problems
  session.choose(bedroom.id)
  assert.equal(troubles.next(), bedroom.tasks[0].id)
  session.happened('sam', ['finish', bedroom.tasks[0].id])
  assert.equal(troubles.next(), bedroom.tasks[1].id)
})

test('what is still open gets shorter, and before the first job there is nothing open at all', () => {
  const { troubles } = start({ solved: ['her bedroom', 'her garage'] })
  assert.deepEqual(troubles.stillOpen().map(({ id }) => id), ['her laundry', 'her kitchen', 'her pool'])
  const { troubles: early } = start({ jobs: { germaphobe: 'accepted' } })
  assert.deepEqual(early.stillOpen(), [])
})

test('every mess knows what problem it is part of, and every task which one it belongs to', () => {
  const { troubles } = start()
  assert.equal(troubles.messes.slime.problem, 'her pool')
  assert.equal(troubles.withTask('slime').id, 'her pool')
  assert.equal(troubles.withTask('curb'), undefined, 'that is the first job')
  assert.equal(troubles.perMess(({ mess }) => mess).bunnies, troubles.messes.bunnies.mess)
})

test('she says something else when it is not the first time', () => {
  const { troubles } = start()
  const pool = troubles.problem('her pool')
  assert.equal(troubles.pickLine(pool), pool.pick)
  const session = { trouble: () => ({ problem: 'her pool', round: 2 }) }
  const back = createTroubles({ session: () => session }, HER)
  assert.equal(back.pickLine(pool), pool.picks[1 % pool.picks.length])
  assert.equal(back.pickLine(back.problem('her garage')), back.problem('her garage').pick, 'that one is still the first time')
})

// A room with two places in it, and rules that say what they're told.
function room({ ruined = [], grew = false, there = ['tide', 'rug'], clean = [] } = {}) {
  const looks = {}
  const place = (id) => ({ soil: (picture, look, done) => (looks[id] = [look, done]), clear: () => (looks[id] = 'gone') })
  const session = { dirtPicture: (id) => id, ruined: (id) => ruined.includes(id), cleanliness: (id) => Number(clean.includes(id)), has: (id) => there.includes(id), emergency: (problem) => (problem === 'her laundry' ? { grew } : null) }
  const soil = createSoil({ session: () => session }, { tide: place('tide'), rug: place('rug') }, { tide: { problem: 'her laundry' } })
  soil.made({ tide: 'foam', rug: 'confetti', glitter: 'glitter' }, { tide: 'a sea of foam' })
  soil.show()
  return looks
}

test('a mess looks the way it was made, and what is not there yet is not there', () => {
  assert.deepEqual(room({ clean: ['rug'] }), { tide: ['foam', false], rug: ['confetti', true] })
  assert.deepEqual(room({ there: ['rug'] }), { tide: 'gone', rug: ['confetti', false] })
})

test('what got out of hand leaves more behind, and Cleaner leaves glitter', () => {
  assert.deepEqual(room({ grew: true }).tide, ['a sea of foam', false])
  assert.deepEqual(room({ grew: true, ruined: ['rug'] }).rug, ['glitter', false])
})

const SHE = { cooled: ['I am CALM!'], solvedAgain: [['Again!', 'pay', 'Bye'], ['It came BACK!', 'pay', 'Bye']], more: ['There is more.', 'And more.'] }
function talking({ invited = false, celebrated = false, late = false, open = 1, day = 0, asks = [] } = {}) {
  const heard = []
  const session = { celebrated: () => celebrated, emergency: () => (late ? { turned: true } : null), trouble: () => null, doneToday: () => day, problems: () => Array(open).fill({ solved: false }) }
  let ends
  const game = { session: () => session, screen: { converse(steps, { now, onEnd }) {
    assert.equal(now, false, 'whoever is talking may finish')
    heard.push(...steps.map((step) => (typeof step === 'function' ? step() : `${step.speaker === SHE ? 'she' : step.speaker}: ${step.text}`)))
    ends = onEnd
  } } }
  const troubles = createTroubles(game, { id: 'her', problems: [{ id: 'mud', tasks: [], solved: ['Wow!', 'pay', 'Thanks!', 'Bye'], solvedLate: ['At last!', 'pay', 'Phew'] }] })
  const thanks = createThanks(game, { who: SHE, troubles, talk: { asking: () => asks }, best: { news: ['It is PERFECT!'], invited: () => invited, invite: () => heard.push('invites') }, pays: () => 'pays', after: () => heard.push('after') })
  return { ends: () => ends(), heard, thanks }
}

test('she thanks him, pays, asks what she wants to know, and mentions the rest', () => {
  const { ends, heard, thanks } = talking({ asks: [{ speaker: 'she', text: 'Did it bite?' }] })
  thanks.solved('mud')
  assert.deepEqual(heard, [0.8, 'she: Wow!', 'pays', 'she: Thanks!', 'she: Did it bite?', 'she: Bye', 'she: There is more.'])
  ends()
  assert.equal(heard.at(-1), 'after')
})

test('if it got out of hand she says so, and the last one of all is news', () => {
  const { ends, heard, thanks } = talking({ late: true, open: 0, invited: true })
  thanks.solved('mud')
  assert.deepEqual(heard, [0.8, 'she: At last!', 'pays', 'she: Phew', 'she: It is PERFECT!'])
  ends()
  assert.equal(heard.at(-1), 'invites')
})

test('his good work can calm her down, and she only says that once', () => {
  const { heard, thanks } = talking()
  thanks.calmed()
  thanks.thank(['Hm.', 'pay'])
  assert.deepEqual(heard, [0.8, 'she: I am CALM!', 'she: Hm.', 'pays'])
  heard.length = 0
  thanks.thank(['Hm.', 'pay'], [() => 'comes over'])
  assert.deepEqual(heard, ['comes over', 'she: Hm.', 'pays'])
})

test('after the party she has something else to say every time', () => {
  const { heard, thanks } = talking({ celebrated: true })
  for (let i = 0; i < 3; i++) thanks.solved('mud')
  assert.deepEqual(heard.filter((each) => /!$/.test(each)), ['she: Again!', 'she: It came BACK!', 'she: Again!'])
  assert.equal(heard.filter((each) => each === 'pays').length, 3)
})
