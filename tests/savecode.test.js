// A whole game in one piece of text, for another computer.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { needsComputer, pack, unpack } from '../src/savecode.js'

const game = { pockets: { version: 1, money: 240, jobs: { family: 'done' }, told: [['met Smidge', 0]] }, room: { version: 1, mess: 2, room: { surfaces: { desk: 'x'.repeat(4000) } } }, settings: { volume: 0.3 } }

test('what goes in comes out, and it stays short enough to send', async () => {
  const code = await pack(game)
  assert.match(code, /^CLEAN1\.[\w-]+\.[0-9a-f]{8}$/)
  assert.ok(code.length < 500, `${code.length}`)
  assert.deepEqual(await unpack(code), { all: game })
})

test('an email that breaks it into lines doesn\'t matter', async () => {
  const code = await pack(game)
  assert.deepEqual((await unpack(`  ${code.match(/.{1,40}/g).join('\n> ').replaceAll('> ', ' ')}\n`)).all, game)
})

test('a broken code says what is wrong with it, and never gives half a game', async () => {
  const code = await pack(game)
  const says = async (text) => (await unpack(text)).why
  assert.equal(await says(''), 'empty')
  assert.equal(await says(undefined), 'empty')
  assert.equal(await says('fluffy-pink-sock-794'), 'friend', 'that one is for joining somebody')
  assert.equal(await says('hello there'), 'nonsense')
  assert.equal(await says(code.slice(0, -30)), 'cut')
  assert.equal(await says(code.slice(20)), 'nonsense')
  assert.equal(await says(code.replace('CLEAN1', 'CLEAN9')), 'newer')
  const at = 40
  assert.equal(await says(code.slice(0, at) + (code[at] === 'A' ? 'B' : 'A') + code.slice(at + 1)), 'typo')
})

test('only a real game counts, however well it\'s packed', async () => {
  for (const wrong of [{}, { room: {} }, { pockets: 7 }, { pockets: [] }, [], 'x', null]) assert.equal((await unpack(await pack(wrong))).why, 'nonsense', JSON.stringify(wrong))
  const sneaky = JSON.parse('{"pockets":{"money":1},"somebody else\'s":{"a":1},"room":"text","__proto__":{"a":1}}')
  assert.deepEqual((await unpack(await pack(sneaky))).all, { pockets: { money: 1 } })
  assert.equal((await unpack(await pack({ pockets: { junk: '0'.repeat(3e7) } }))).why, 'nonsense', 'a small code can be a huge one')
})

// --- Putting it in this browser ----------------------------------------------

const shelf = (room = Infinity) => {
  const has = new Map()
  return {
    room,
    get length() { return has.size },
    key: (i) => [...has.keys()][i] ?? null,
    getItem: (name) => has.get(name) ?? null,
    removeItem: (name) => void has.delete(name),
    setItem(name, text) {
      if ([...has].reduce((sum, [each, was]) => sum + (each === name ? 0 : was.length), text.length) > this.room) throw new Error('full')
      has.set(name, String(text))
    },
  }
}
globalThis.localStorage = shelf()
const { memory } = await import('../src/memory.js')
const fresh = (about) => {
  globalThis.localStorage = shelf()
  for (const [what, data] of Object.entries(about)) memory.write(what, data)
}

test('a new game replaces the old one completely, and the old one can come back', () => {
  fresh({ pockets: { money: 5 }, slasher: { mess: 1 } })
  assert.equal(memory.replace({ pockets: { money: 240 }, room: { mess: 2 } }), true)
  assert.deepEqual(memory.all(), { pockets: { money: 240 }, room: { mess: 2 } })
  memory.write('pockets', { money: 0 })
  assert.deepEqual(memory.read('pockets'), { money: 240 }, 'the game that is still open doesn\'t get to write over it')
  memory.thaw()
  assert.equal(memory.hasOld, true)
  assert.equal(memory.back(), true)
  assert.deepEqual(memory.all(), { pockets: { money: 5 }, slasher: { mess: 1 } })
  memory.thaw()
})

test('if it doesn\'t fit in this browser, everything stays the way it was', () => {
  fresh({ pockets: { money: 5 }, slasher: { mess: 1 } })
  globalThis.localStorage.room = 200
  assert.equal(memory.replace({ pockets: { money: 1 }, room: { big: 'x'.repeat(400) } }), false)
  assert.deepEqual(memory.all(), { pockets: { money: 5 }, slasher: { mess: 1 } })
  memory.write('pockets', { money: 6 })
  assert.deepEqual(memory.read('pockets'), { money: 6 }, 'and it goes on saving')
})

test('a phone needs a computer, a laptop with a touch screen doesn\'t', () => {
  assert.equal(needsComputer({ fine: false, touch: 5 }), true)
  assert.equal(needsComputer({ fine: true, touch: 10 }), false)
  assert.equal(needsComputer({ fine: false, touch: 0 }), false, 'nothing plugged in yet')
})
