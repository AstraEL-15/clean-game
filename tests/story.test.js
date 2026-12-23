import { test } from 'node:test'
import assert from 'node:assert/strict'
import { STORY, tell } from '../src/story.js'

// Watches a story from start to end, twenty looks a second.
function watch(telling) {
  const looks = []
  for (let time = 0; time < telling.length; time += 0.05) looks.push({ time, ...telling.at(time) })
  return looks
}
const spoken = (looks) => looks.filter(({ line }, i) => line && line !== looks[i - 1]?.line).map(({ line }) => line)

const aunt = { name: 'Aunt' }
const tiny = [
  { scene: 'yard', beats: [{ beat: 'hello', before: 1, after: 0.5, lines: [[aunt, 'Hello there.'], [aunt, 'Goodbye.']] }, { beat: 'wave', before: 2 }] },
  { scene: 'moon', card: ['Later', 'Much later.'], beats: [{ beat: 'float', before: 1, lines: [[aunt, 'Oh no.']] }] },
]

test('a story goes through its scenes and lines in order', () => {
  const looks = watch(tell(tiny))
  assert.deepEqual([...new Set(looks.map(({ scene, beat }) => `${scene} ${beat}`))], ['yard hello', 'yard wave', 'moon float'])
  assert.deepEqual(spoken(looks).map(({ text }) => text), ['Hello there.', 'Goodbye.', 'Oh no.'])
})

test('scenes only change behind the suds, which say what comes next for long enough to read it', () => {
  const telling = tell(tiny)
  const looks = watch(telling)
  const change = looks.findIndex(({ scene }) => scene === 'moon')
  for (const { suds } of [looks[change - 1], looks[change]]) assert.ok(suds > 0.9, `the suds were at ${suds}`)
  const closed = looks.filter(({ suds, card }) => suds === 1 && card)
  assert.deepEqual(closed[0].card, ['Later', 'Much later.'])
  assert.ok(closed.length * 0.05 >= 1.5, 'the card was gone too soon')
  for (const { line, suds } of looks) if (line) assert.equal(suds, 0, `suds in front of "${line.text}"`)
  assert.equal(telling.at(3).suds, 0)
})

test('moving on goes to the next thing said, then the next beat, and the story always ends', () => {
  const telling = tell(tiny)
  const heard = []
  let time = 0
  let steps = 0
  while (time < telling.length) {
    const next = telling.next(time)
    assert.ok(next > time, `stuck at ${time}`)
    time = next
    const { line } = telling.at(time)
    if (line && time < telling.length) heard.push(line.text)
    assert.ok(++steps < 20)
  }
  assert.deepEqual(heard, ['Hello there.', 'Goodbye.', 'Oh no.'])
  assert.equal(time, telling.length)
})

test("Clean's story takes about a minute and a half", () => {
  const { length } = tell(STORY)
  assert.ok(length > 75 && length < 110, `it takes ${length} seconds`)
})

test('every line can be read in time, and nobody talks over anybody', () => {
  const looks = watch(tell(STORY))
  const lines = spoken(looks)
  assert.equal(lines.length, STORY.flatMap(({ beats }) => beats.flatMap(({ lines: said = [] }) => said)).length)
  for (const line of lines) {
    const seconds = looks.filter((look) => look.line === line).length * 0.05
    assert.ok(seconds >= Math.max(1.3, line.text.length / 17), `${seconds.toFixed(1)} seconds for "${line.text}"`)
  }
})

test('it tells the whole story: the fizz, the friendship, the snapped sign, the splash and the promise', () => {
  const looks = watch(tell(STORY))
  assert.deepEqual([...new Set(looks.map(({ scene }) => scene))], ['kitchen', 'yard', 'fair', 'street'])
  const last = spoken(looks).at(-1)
  assert.equal(last.text, "I'll show you how clean I can be.")
  assert.equal(last.who.name, 'Clean')
})

test('the last scene closes without showing its own card again', () => {
  const story = tell(STORY)
  const last = story.at(story.length - 0.05)
  assert.ok(last.suds > 0.8)
  assert.equal(last.card, null)
})

test('moving on past the end of a scene stops at the card first, while the next scene gets ready', () => {
  const story = tell(STORY)
  const stops = [0]
  while (stops.at(-1) < story.length) stops.push(story.next(stops.at(-1)))
  const cards = stops.map((stop) => story.at(stop)).filter(({ suds, card }) => suds === 1 && card)
  assert.deepEqual(cards.map(({ scene, card }) => [scene, card[0]]).filter(([scene], i, all) => scene !== all[i - 1]?.[0] || i === 0).map(([scene]) => scene), ['kitchen', 'yard', 'fair', 'street'])
})

test('moving on never needs two presses for one line', () => {
  const story = tell(STORY)
  for (let time = 0; time < story.length; ) {
    const next = story.next(time)
    assert.ok(next - time > 0.7, `only ${(next - time).toFixed(2)} seconds between stops at ${time.toFixed(1)}`)
    time = next
  }
})
