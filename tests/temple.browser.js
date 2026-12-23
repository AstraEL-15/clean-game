// Plays Auntie Septic's temple in a browser, the way a person would: with keys, a mouse and hardly any weight. Import from the console on localhost, once he's there.
import { cleanliness, click, grab, key, listen, lookAt, middle, mouse, release, stand, step, sweep, tap, thing, throwAt, verb } from './helpers.browser.js'
import { CLOUDS, GONG, NEST, WEBS, WELL } from '../src/templehouse.js'

const T = window.testing
const parts = () => T.home.parts
const round = (n) => +n.toFixed(2)
const feet = () => [T.clean.body.x, T.clean.body.y, T.clean.body.z].map(round)

export function ring() {
  stand(GONG.x - 1.9, GONG.z, 0, 0)
  lookAt(...parts().hall.gong.middle.toArray())
  const offered = verb()
  tap('KeyE')
  step(70)
  return { offered, light: T.clean.light.on, y: round(T.clean.body.y) }
}
// Hops and flaps from wherever he is to a spot, and lands there. Says how long it took.
export function fly(x, y, z, most = 25) {
  const from = step()
  let taps = 0
  let held = false
  while (step() - from < most) {
    const { body, grounded } = T.clean
    const far = Math.hypot(x - body.x, z - body.z)
    if (grounded && far < 0.55 && Math.abs(body.y - y) < 0.15) break
    T.clean.look.yaw = Math.atan2(body.x - x, body.z - z)
    // Up first, then over: nobody hops into the side of a cloud twice.
    const on = far > 0.25 && (body.y > y - 0.1 || far > 1.5)
    if (on !== held) key((held = on) ? 'keydown' : 'keyup', 'KeyW')
    if (grounded || body.y < y - 0.05) {
      tap('Space')
      taps++
    }
  }
  if (held) key('keyup', 'KeyW')
  step(20)
  return { at: feet(), seconds: round(step() - from), taps }
}
export const climb = () => CLOUDS.map(({ x, y, z }) => fly(x, y, z))
export function hatch() {
  lookAt(NEST.x, NEST.y + 0.3, NEST.z)
  step(5)
  const offered = verb()
  tap('KeyE')
  return { offered, seconds: listen(), tools: T.session().tools(), kind: T.session().kind('duster'), at: feet() }
}
const lanes = (id, gap, edge = 0.06) => {
  const { width, height } = T.home.places[id].size
  const path = []
  for (let y = edge, i = 0; y <= height; y += gap, i++) path.push(...(i % 2 ? [[width - edge, y], [edge, y]] : [[edge, y], [width - edge, y]]))
  return path
}
// Over the whole thing with one tool, with trips to the well whenever it's full.
async function goOver(id, code, tool, from, gap, pace, rounds = 6) {
  let trips = 0
  const path = lanes(id, gap)
  for (let round = 0; round < rounds && cleanliness(id) < 1; round++) {
    tap(code)
    step(25)
    stand(...from)
    lookAt(...T.home.places[id].toWorld(path[0]).toArray())
    mouse('mousedown', ...middle())
    const stopped = sweep(id, path, pace, () => cleanliness(id) >= 1 || T.session().fullness(tool) === 1)
    await release()
    if (stopped && cleanliness(id) < 1) {
      trips++
      await toWell()
    }
  }
  return { trips, clean: cleanliness(id) }
}
export async function toWell() {
  stand(WELL.x + 1.3, WELL.z, 1.57, -0.3)
  const said = await click('Wellington')
  step(80)
  return said
}
export async function tablet() {
  tap('Digit2')
  stand(0, -1.6, 0, 0.1)
  mouse('mousedown', ...middle())
  sweep('tablet', lanes('tablet', 0.2), 1.6)
  await release()
  return goOver('tablet', 'Digit1', 'rag', [0, -1.75, 0, 0.1], 0.13, 1.2)
}
export const mat = () => goOver('mat', 'Digit3', 'vacuum', [0, 1.4, 0, -0.8], 0.22, 1.7)
// From Cloud Nine, or wherever he is.
export async function rafters(pace = 1.4) {
  tap('Digit4')
  step(30)
  const { x, y, z } = T.clean.body
  const start = step()
  const path = lanes('rafters', 0.3)
  lookAt(...T.home.places.rafters.toWorld(path[0]).toArray())
  mouse('mousedown', ...middle())
  for (let i = 0; i < 5 && cleanliness('rafters') < 1; i++) sweep('rafters', path, pace, () => cleanliness('rafters') >= 1)
  await release()
  return { clean: cleanliness('rafters'), seconds: round(step() - start), from: [x, y, z].map(round), to: feet(), hint: WEBS.y }
}
export function wishes() {
  const tries = []
  for (const { id } of T.session().things()) {
    for (let i = 0; i < 4 && thing(id).state !== 'away'; i++) {
      if (thing(id).state !== 'held') tries.push(grab(id))
      if (thing(id).state !== 'held') continue
      tries.push(throwAt(WELL.x, WELL.rim, WELL.z, [WELL.x + 1.5, WELL.z + 0.3]))
      step(90)
    }
  }
  return tries
}
