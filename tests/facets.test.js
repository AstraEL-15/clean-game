// Shapes with flat faces you can see, and which colors are allowed to shout.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { block, fresh, loudness, quiet, shade } from '../src/facets.js'

const corners = (list) => Array.from({ length: list.length / 9 }, (_, i) => [0, 3, 6].map((k) => list.slice(i * 9 + k, i * 9 + k + 3)))

test('a block is as big as it should be, with cut-off edges and only a few faces', () => {
  const made = block(2, 1, 4, 0.1)
  for (const [axis, half] of [[0, 1], [1, 0.5], [2, 2]]) {
    const all = made.filter((_, i) => i % 3 === axis)
    assert.ok(Math.abs(Math.max(...all) - half) < 1e-9 && Math.abs(Math.min(...all) + half) < 1e-9)
  }
  assert.equal(corners(made).length, 44, 'a round one had 300')
})

test('it has no holes, and every face looks outward', () => {
  const edges = new Map()
  for (const [a, b, c] of corners(block(2, 1, 4, 0.1))) {
    const [u, v] = [b, c].map((p) => p.map((value, i) => value - a[i]))
    const out = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    assert.ok(out[0] * (a[0] + b[0] + c[0]) + out[1] * (a[1] + b[1] + c[1]) + out[2] * (a[2] + b[2] + c[2]) > 0)
    for (const [p, q] of [[a, b], [b, c], [c, a]]) {
      const key = [p, q].map((spot) => spot.map((value) => value.toFixed(4)).join()).sort().join(' ')
      edges.set(key, (edges.get(key) ?? 0) + 1)
    }
  }
  assert.ok([...edges.values()].every((times) => times === 2), 'every edge belongs to two faces')
})

test('the edges are never thicker than the block', () => {
  for (const value of block(0.04, 1, 1, 0.3)) assert.ok(Number.isFinite(value) && Math.abs(value) <= 0.5)
})

test('backgrounds go quiet, and stay the color they were', () => {
  for (const color of [0xff7aa8, 0x37b6ff, 0x8c5bd6, 0xff9d3c, 0x22a39f]) {
    assert.ok(loudness(quiet(color)) < loudness(color) * 0.75, color.toString(16))
    assert.ok(loudness(quiet(color)) > 0.1, 'but not gray')
  }
  assert.equal(quiet(0xffffff), 0xffffff)
})

test('whatever you can use is louder than any wall behind it', () => {
  const walls = [0xff7aa8, 0x37b6ff, 0x8c5bd6, 0xff9d3c, 0xd94a80, 0x22a39f].map((color) => loudness(quiet(color)))
  for (const door of [0xffd21f, 0xff5f93, 0x37b45e]) assert.ok(loudness(door) > Math.max(...walls))
})

test('things are a bit darker at the foot and lighter at the top, without a line anywhere', () => {
  const light = (up) => shade(up).reduce((sum, value) => sum + value)
  for (let up = 0; up < 1; up += 0.05) assert.ok(light(up + 0.05) > light(up) && light(up + 0.05) - light(up) < 0.15)
  assert.ok(shade(0)[2] > shade(0)[0], 'cool at the foot')
  assert.ok(shade(1)[0] >= shade(1)[2], 'warm at the top')
})

test('the first street is new, the others are old, and in between it changes slowly', () => {
  assert.equal(fresh(-28), 1)
  assert.equal(fresh(2), 0)
  assert.ok(fresh(-15.5) > 0.1 && fresh(-15.5) < 0.9)
})
