// The novel Smidge writes about Clean. Every page is about what really happened that day, more or less.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createNovel } from '../src/novel.js'

const day = (notes, about = {}) => {
  const it = createNovel()
  for (const [what, detail] of notes) it.note(what, detail)
  return it.write({ day: 4, ...about })
}

test('a page is about what he did that day', () => {
  const page = day([['job', 'Ms. Germaphobe'], ['sofa', 'pool'], ['tipped']])
  assert.match(page.lines.join(' '), /Germaphobe/)
  assert.match(page.lines.join(' '), /sofa/i)
  assert.equal(page.chapter, 1)
  assert.ok(page.lines.length >= 3 && page.lines.length <= 5)
  assert.ok(page.lines.every((line) => line.length < 170), 'short enough to read aloud')
})

test('a day without anything still makes a page, and never the same one twice in a row', () => {
  const it = createNovel()
  const [one, two] = [it.write({ day: 1 }), it.write({ day: 2 })]
  assert.ok(one.lines.length >= 2)
  assert.notDeepEqual(one.lines, two.lines)
  assert.deepEqual([one.chapter, two.chapter], [1, 2])
})

test('what happened yesterday isn\'t news today', () => {
  const it = createNovel()
  it.note('job', 'Ms. Germaphobe')
  it.write({ day: 1 })
  assert.doesNotMatch(it.write({ day: 2 }).lines.join(' '), /Germaphobe/)
})

test('with friends around he had to stay home, and he mentions it', () => {
  const page = day([['job', 'Auntie Septic']], { friends: ['Bubbles', 'Peachy'] })
  assert.match(page.lines.join(' '), /Bubbles/)
  assert.match(page.lines.join(' '), /Peachy/)
})

test('one night is one page, however often it\'s asked for', () => {
  const it = createNovel()
  it.note('job', 'Ms. Germaphobe')
  const page = it.write({ day: 3 })
  assert.deepEqual(it.write({ day: 3 }), page)
  assert.equal(it.pages, 1)
})

test('it says which page he hasn\'t read yet, and all of it survives a save', () => {
  const it = createNovel()
  it.note('job', 'Ms. Germaphobe')
  it.write({ day: 1 })
  it.note('sofa', 'pool')
  assert.equal(it.unread, true)
  const again = createNovel(JSON.parse(JSON.stringify(it.save())))
  assert.deepEqual([again.unread, again.pages, again.last], [true, 1, it.last])
  assert.equal(again.read(), again.last)
  assert.equal(again.unread, false)
  assert.match(again.write({ day: 2 }).lines.join(' '), /sofa/i, 'and what he saw since then')
  for (const saved of [null, 4, { chapter: 'x', notes: 7, last: [] }]) assert.deepEqual([createNovel(saved).pages, createNovel(saved).last], [0, null])
})
