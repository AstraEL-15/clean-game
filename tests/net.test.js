import test from 'node:test'
import assert from 'node:assert/strict'
import { newCode, readCode } from '../src/net.js'

test('a code is easy to say, never the same twice, and readable however somebody types it', () => {
  const some = Array.from({ length: 300 }, newCode)
  assert.equal(new Set(some).size, 300)
  for (const code of some) assert.equal(readCode(code), code)
  assert.equal(readCode('  Soapy Pink DUCK 123 '), 'soapy-pink-duck-123')
  assert.equal(readCode('https://example.com/game/#crew=soapy-pink-duck-123'), 'soapy-pink-duck-123')
  for (const nonsense of ['', 'hello', 'soapy-pink-duck', '<b>x</b>-a-b-123', null]) assert.equal(readCode(nonsense), null)
})
