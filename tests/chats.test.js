// Everything people talk about in town: whether it all makes sense, and whether being kind is worth it.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FOLKS } from '../src/jobs.js'
import { TREATS } from '../src/pocket.js'

const LONGEST = 56 // letters that fit on one line of a reply
for (const [name, { chats, boils, words }] of Object.entries(FOLKS)) {
  const all = Object.entries(chats).flatMap(([kind, list]) => list.map((chat) => ({ ...chat, kind })))

  test(`${name}: every question has three answers, and each of them gets a reaction`, () => {
    assert.equal(new Set(all.map(({ id }) => id)).size, all.length, 'no two chats have the same name')
    for (const { id, ask, replies } of all) {
      assert.ok(ask, id)
      assert.equal(replies.length, 3, id)
      for (const { say, back, feels } of replies) {
        assert.ok(say && back && Number.isInteger(feels), `${id}: ${say}`)
        assert.ok(say.length <= LONGEST, `${id}: "${say}" is ${say.length} letters`)
      }
    }
  })

  test(`${name}: every question has a kind answer, and one that goes wrong`, () => {
    for (const { id, replies } of all) {
      assert.ok(replies.some(({ feels }) => feels > 0), id)
      assert.ok(replies.some(({ feels }) => feels < 0), id)
      for (const { say, feels, tip = 0, gives } of replies) {
        assert.ok(tip >= 0 && tip <= 8, `${say}: a tip is a tip, not a salary`)
        assert.ok(!gives || Object.hasOwn(TREATS, gives), `${say}: nobody knows what a ${gives} is`)
        if (feels < 0) assert.ok(!tip && !gives, `${say}: rude answers earn nothing`)
      }
    }
  })

  test(`${name}: which number is the rude one can not be learned by heart`, () => {
    const rude = all.map(({ replies }) => replies.findIndex(({ feels }) => feels < 0))
    for (const place of [0, 1, 2]) assert.ok(rude.filter((each) => each === place).length >= 2, `number ${place + 1}`)
  })

  test(`${name}: there is a tip, a snack and something free to be had`, () => {
    const extras = all.flatMap(({ replies }) => replies)
    assert.ok(extras.some(({ tip }) => tip))
    for (const treat of ['mint', 'fresh rag']) assert.ok(extras.some(({ gives }) => gives === treat), treat)
  })

  test(`${name}: of all the ways to say sorry, one is always right`, () => {
    assert.ok(words.length >= 2)
    for (const { replies } of words) {
      assert.equal(replies.filter(({ right }) => right).length, 1, replies[0].say)
      for (const { say, back } of replies) assert.ok(back && say.length <= LONGEST, `"${say}" is ${say.length} letters`)
    }
    assert.ok(boils.over.length && boils.from > 1 && boils.every > 1)
  })
}
