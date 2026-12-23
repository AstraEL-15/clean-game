// Plays Clean's own house in the browser: the way a kid would, from the front gate to breakfast. Call it on a page where the game was started there.
import { click, listen, lookAt, stand, step, tap, verb } from './helpers.browser.js'
import { walk } from './house.browser.js'
import { BEDROOM, FAMILY_HOUSE, KITCHEN, UPSTAIRS } from '../src/familyhouse.js'

const T = window.testing
const s = () => T.session()
const text = (id) => document.getElementById(id).innerText
const { folks, hatch, breakfast } = T.home.parts

// Into the living room, and through everything they have to say.
export function welcome() {
  stand(0.9, 1.3, 0.2, 0)
  step(4)
  return listen(90)
}
// Upstairs, and into the car. Works when he's done for today, or asks twice.
export function sleep() {
  const { bed } = BEDROOM
  stand(bed.x + 0.95, bed.z + 0.4, 0, 0, UPSTAIRS)
  lookAt(bed.x, UPSTAIRS + bed.top, bed.z)
  step(4)
  const offered = [verb()]
  const day = s().day()
  tap('KeyE')
  step(4)
  if (!T.trip) {
    offered.push(verb())
    tap('KeyE')
  }
  step(620)
  return { offered, went: `${day} to ${s().day()}`, hint: text('hint') }
}
// All three of them, from the top down.
export function eat() {
  const { table } = KITCHEN
  stand(table.x + 0.3, table.z - 1.15, Math.PI, 0)
  const verbs = []
  for (let i = 0; i < 3; i++) {
    lookAt(table.x, table.top + 0.1, table.z)
    step(3)
    verbs.push(verb())
    tap('KeyE')
    step(130)
  }
  return { verbs, left: s().snacks().length, energy: +(s().energy?.() ?? s().stamina?.() ?? 0).toFixed(2), hint: text('hint') }
}
// Behind the drawing.
export function secret() {
  const { x, y, z } = hatch.center
  stand(x + 1, z, Math.PI / 2, 0)
  lookAt(x, y, z)
  step(3)
  const verbs = [verb()]
  tap('KeyE')
  step(40)
  const [tx, ty, tz] = FAMILY_HOUSE.nooks['in the tin']
  stand(tx, tz - 1, Math.PI, 0)
  lookAt(tx, ty, tz)
  step(4)
  verbs.push(verb())
  const before = s().money()
  tap('KeyE')
  step(60)
  return { verbs, found: s().money() - before, open: hatch.isOpen }
}
// Ways through the house, as spots to walk to.
export const WAYS = {
  in: [[1.3, 4], [1.3, 1.6], [1.4, 0]],
  kitchen: [[1.25, -1.8], [1.25, -3.6]],
  laundry: [[3.6, -3.6], [4.6, -4]],
  back: [[3.4, -3.6], [1.25, -3.6], [1.25, -1.8], [1.6, 0.5]],
  garage: [[3.6, 0.6], [4.3, 1.4]],
  drive: [[4.7, 2], [4.7, 5]],
  again: [[4.7, 1.6], [3.6, 0.6], [1.6, 0.6], [1.2, 1.2]],
  up: [[-0.9, 0.9], [-1.3, 2.2], [-2.25, 2.2], [-2.25, -1.6], [-1, -1.7]],
  parents: [[-1, -3]],
  bedroom: [[-1, -1.7], [2.12, -1.7], [2.12, -3.2]],
  down: [[2.12, -1.7], [-2.25, -1.6], [-2.25, 2.2], [-1.3, 2.2], [-0.9, 0.9]],
  'back door': [[1.2, -0.5], [1.25, -3.4], [-0.9, -4.3], [-1.6, -5.4], [-1.6, -7.4]],
  around: [[-2.6, -9.3], [-6.4, -9.3], [-6.4, 0], [-5.8, 4], [1.3, 6]],
}
// Through every door, up and down the stairs and around the house, watching which rooms are drawn.
export function tour(each = () => {}) {
  const seen = new Set()
  const { plan, parts } = T.home
  const look = () => {
    const { x, y, z } = T.clean.body
    seen.add(`${plan.roomAt(x, z, y)}: ${Object.entries(parts.roots).filter(([, root]) => root.visible).map(([name]) => name).join('+')}`)
    each()
  }
  stand(1.3, 7.3, 0, 0)
  return { ...Object.fromEntries(Object.entries(WAYS).map(([name, spots]) => [name, walk(spots, look)])), seen: [...seen] }
}
// Everybody in the house, one by one: walks up to them, pokes them, and says what the crosshair offered and what they said.
// Whoever can't be reached comes out as 'nowhere to stand' or 'missed'.
export async function poke(only) {
  const said = {}
  for (const one of T.home.pokeables) {
    const { name } = one.who
    if (one.gone || (only && !only.includes(name))) continue
    const { x, y, z } = one.center
    const floor = y > UPSTAIRS && FAMILY_HOUSE.roomAt(x, z, UPSTAIRS) ? UPSTAIRS : 0
    const spots = []
    for (const far of [0.9, 1.15, 1.45]) for (let a = 0; a < 16; a++) spots.push([x + Math.sin(a * 0.3927) * far * 1.1, z + Math.cos(a * 0.3927) * far * 1.1])
    let result = 'nowhere to stand'
    for (const [sx, sz] of spots) {
      if (!FAMILY_HOUSE.roomAt(sx, sz, floor)) continue
      stand(sx, sz, 0, 0, floor)
      const { body } = T.clean
      if (Math.hypot(body.x - sx, body.z - sz) > 0.05 || Math.abs(body.y - floor) > 0.4) continue
      lookAt(one.center.x, one.center.y, one.center.z)
      const seen = T.aimed()
      result = 'missed'
      if (seen.someone !== name) continue
      T.screen.quiet?.()
      const offered = await click(name)
      step(20)
      result = `${offered} | ${text('says').replace('\n', ': ').slice(0, 60)}`
      break
    }
    said[name] = result
  }
  return said
}
export { breakfast, folks }
