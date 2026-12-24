// Plays Auntie Septic's temple in a browser, the way a person would: with keys, a mouse and hardly any weight. Import from the console on localhost, once he's there.
import { cleanliness, click, grab, key, listen, lookAt, middle, mouse, release, stand, step, sweep, tap, thing, throwAt, verb } from './helpers.browser.js'
import { CLOUDS, GONG, NEST, TOWER_CLOUDS, WEBS, WELL } from '../src/templehouse.js'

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
// The one on the first cloud.
export function cloudWish() {
  const up = T.session().things().find(({ y, state }) => state !== 'away' && y > 1)
  if (!up) return null
  if (!T.clean.light.on) ring()
  fly(CLOUDS[0].x, CLOUDS[0].y, CLOUDS[0].z)
  lookAt(up.x, up.y, up.z)
  tap('KeyE')
  step(14)
  const offered = throwAt(WELL.x, WELL.rim, WELL.z, [WELL.x + 1.5, WELL.z + 0.3])
  step(90)
  return offered
}

// --- Behind the four doors ---
const LANES = { leaves: 0.24, moss: 0.17, steam: 0.13, fizz: 0.22, rice: 0.24, tea: 0.13, popcorn: 0.24 }
const FROM = {
  leaves: [-8.15, 0.75, 0, -0.7], moss: [-7.9, 2.9, 3.14, 0], steam: [6.55, -0.75, 0, 0.05], fizz: [7.45, 3.4, 0, -0.7],
  rice: [-3.75, -6.7, 0, -0.7], tea: [-4.6, -8.1, 1.57, 0.05], popcorn: [3, -6.75, 0, -0.7],
}
// One mess, with whatever it needs.
export async function clear(id) {
  const [code, tool] = { crumbs: ['Digit3', 'vacuum'], grime: ['Digit5', 'washer'], dust: ['Digit1', 'rag'] }[T.home.places[id].mess ?? 'dust']
  if (tool === 'rag') {
    tap('Digit2')
    step(25)
    stand(...FROM[id])
    mouse('mousedown', ...middle())
    sweep(id, lanes(id, 0.2), 1.6)
    await release()
  }
  const done = await goOver2(id, code, tool)
  step(120)
  return done
}
async function goOver2(id, code, tool) {
  let trips = 0
  const path = lanes(id, LANES[id])
  for (let round = 0; round < 7 && cleanliness(id) < 1; round++) {
    tap(code)
    step(25)
    stand(...FROM[id])
    lookAt(...T.home.places[id].toWorld(path[0]).toArray())
    mouse('mousedown', ...middle())
    const full = () => tool !== 'washer' && T.session().fullness(tool) === 1
    sweep(id, path, 1.5, () => cleanliness(id) >= 1 || full())
    await release()
    if (full() && cleanliness(id) < 1) {
      trips++
      await toWell()
    }
  }
  return { trips, clean: cleanliness(id) }
}
export const upTheTower = () => TOWER_CLOUDS.map(({ x, y, z }) => fly(x, y, z))
export async function balcony(pace = 1.4) {
  tap('Digit4')
  step(30)
  const path = lanes('balcony', 0.3)
  lookAt(...T.home.places.balcony.toWorld(path[0]).toArray())
  mouse('mousedown', ...middle())
  for (let i = 0; i < 5 && cleanliness('balcony') < 1; i++) sweep('balcony', path, pace, () => cleanliness('balcony') >= 1)
  await release()
  return { clean: cleanliness('balcony'), at: feet() }
}
// Walks around her to her back, and goes BOO. sneak: false goes straight at her.
export function boo(sneak = true, most = 20) {
  const { hics } = parts()
  const from = step()
  while (step() - from < most) {
    const { at, yaw, stage } = hics.parts
    if (stage !== 'hics') { step(6); if (stage === 'free' || stage === 'stops') break; continue }
    const { body } = T.clean
    const want = yaw + (sneak ? Math.PI : 0)
    // A spot a bit over a meter behind her, by way of her side.
    const now = Math.atan2(body.x - at.x, body.z - at.z)
    const off = Math.atan2(Math.sin(want - now), Math.cos(want - now))
    const next = now + Math.max(-0.5, Math.min(0.5, off))
    const [x, z] = [at.x + Math.sin(next) * 1.35, at.z + Math.cos(next) * 1.35]
    const far = Math.hypot(x - body.x, z - body.z)
    if (Math.abs(off) < 0.5 && far < 0.6) {
      lookAt(at.x, at.y + 0.8, at.z)
      step(2)
      const offered = verb()
      if (offered) {
        tap('KeyE')
        step(4)
        return { offered, size: round(T.session().emergency('the holy kitchen').size), seconds: round(step() - from) }
      }
    }
    T.clean.look.yaw = Math.atan2(body.x - x, body.z - z)
    key('keydown', 'KeyW')
    step(5)
    key('keyup', 'KeyW')
  }
  return { gaveUp: true, stage: hics.parts.stage }
}
