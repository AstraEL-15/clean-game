// Plays Mr. Slasher's yard in a browser, the way a person would. Import from the console on localhost, once he's there.
import { cleanliness, click, grab, key, listen, lookAt, middle, mouse, release, stand, step, sweep, tap, thing, throwAt, verb } from './helpers.browser.js'
import { BED, LID, POND, SECRET, WALL, YARD } from '../src/slasheryard.js'

const T = window.testing
const parts = () => T.home.parts
const lanes = (id, gap, edge = 0.06) => {
  const { width, height } = T.home.places[id].size
  const path = []
  for (let y = edge, i = 0; y <= height; y += gap, i++) path.push(...(i % 2 ? [[width - edge, y], [edge, y]] : [[edge, y], [width - edge, y]]))
  return path
}
async function over(id, code, from, gap, pace, rounds = 5, rinse) {
  const began = step()
  let trips = 0
  for (let round = 0; round < rounds && cleanliness(id) < 1; round++) {
    tap(code)
    step(25)
    stand(...from)
    const path = lanes(id, gap)
    lookAt(...T.home.places[id].toWorld(path[0]).toArray())
    mouse('mousedown', ...middle())
    const stopped = sweep(id, path, pace, () => cleanliness(id) >= 1 || (rinse && T.session().fullness('rag') === 1))
    await release()
    if (stopped && rinse && cleanliness(id) < 1) {
      trips++
      await rinse()
    }
  }
  return { clean: cleanliness(id), trips, seconds: Math.round(step() - began) }
}
export async function toBert() {
  stand(POND.x + 1.25, POND.z - 0.5, 1.2, -0.4)
  lookAt(POND.x, 0.36, POND.z)
  const said = await click('Bert Bath')
  step(80)
  return said
}
// gap: Bloody Merry needs fewer strokes.
export async function slabs(gap = 0.4, pace = 2.4) {
  const said = [await over('slabs', 'Digit5', [0, 4.6, 0, -0.4], gap, pace, 1)]
  for (const from of [[-2.6, 1, 0, 0], [2.6, 1, 0, 0], [0, 4.6, 0, 0]]) if (cleanliness('slabs') < 1) said.push(await over('slabs', 'Digit5', from, gap, pace, 1))
  return said
}
export const shed = (gap = 0.36, pace = 1.8) => over('shed', 'Digit5', [WALL.x + 2.8, WALL.z, Math.PI / 2, 0], gap, pace)
export async function lid() {
  tap('Digit2')
  stand(LID.x, LID.z + 1.15, 0, 0)
  mouse('mousedown', ...middle())
  sweep('lid', lanes('lid', 0.24), 1.4)
  await release()
  return over('lid', 'Digit1', [LID.x, LID.z + 1, 0, 0], 0.12, 1.1, 6, toBert)
}
export function wool() {
  const offers = []
  const { x, z, rim } = YARD.basket
  for (const { id, state } of T.session().things()) {
    if (state === 'away') continue
    for (let i = 0; i < 4 && thing(id).state !== 'away'; i++) {
      if (thing(id).state !== 'held') offers.push(grab(id))
      offers.push(throwAt(x, rim + 0.08, z, [x - 1.15, z - 1]))
      step(90)
    }
  }
  return { offers, clean: cleanliness('laundry') }
}
export function dig(each = () => {}) {
  const offers = []
  for (let i = 0; i < 3; i++) {
    stand(SECRET.x + 0.9, SECRET.z + 0.75, 0.9, -0.5)
    lookAt(SECRET.x, 0.25, SECRET.z)
    step(i ? 70 : 5)
    offers.push(verb())
    tap('KeyE')
    each(i)
  }
  return offers
}
export { BED, key, listen, parts }
