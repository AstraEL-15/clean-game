// A robot for Mr. Slasher's tree house. See start.browser.js.
import * as H from './helpers.browser.js'

const T = window.testing
export const LINES = { den: [-1.75, 3.2, 1.57], kitchen: [1.75, 3.2, -1.57], bedroom: [-1.75, -3.2, 1.57], stage: [1.75, -3.2, -1.57] }
export const here = () => T.home.parts.here()
// Up a rope by hand. Says how many seconds it took.
export function climb(name, most = 900) {
  const [x, z, yaw] = LINES[name]
  H.stand(x + Math.sign(-x) * 0.25, z, yaw, 0.2, 0)
  H.key('keydown', 'KeyW')
  let frames = 0
  while (here() !== name && frames < most) {
    H.step()
    frames++
  }
  H.step(10)
  H.key('keyup', 'KeyW')
  H.step(20)
  return +(frames / 60).toFixed(1)
}
// Off the edge, through the gap in the ropes. spin: radians a second on the way down. Says what happened to his height.
export function fall(name, { spin = 0, space = false, wait = 150 } = {}) {
  const [x, z, yaw] = LINES[name]
  const from = { den: 2.2, kitchen: 4.1, bedroom: 6, stage: 7.9 }[name]
  H.stand(x * 1.5, z, yaw + Math.PI, 0, from)
  H.key('keydown', 'KeyW')
  let frames = 0
  while (T.clean.grounded && frames++ < 200) H.step()
  H.key('keyup', 'KeyW')
  if (space) H.key('keydown', 'Space')
  const seen = []
  let high = 0
  for (let i = 0; i < wait; i++) {
    T.clean.look.yaw += spin / 60
    H.step()
    const { y } = T.clean.body
    if (y < 0.05 && high > 0.05) (seen.push(+high.toFixed(2)), (high = 0))
    high = Math.max(high, y)
  }
  if (space) H.key('keyup', 'Space')
  return { seen, ends: here(), y: +T.clean.body.y.toFixed(2) }
}
// Everything he says until it's quiet.
export function wait(seconds) {
  const from = H.log.length
  H.step(Math.round(seconds * 60))
  return H.log.slice(from)
}
const round = (n) => +n.toFixed(2)
const FLOOR = { den: 2.2, kitchen: 4.1, bedroom: 6, stage: 7.9 }
const FROM = { fluff: [-4.5, 3, 'den'], string: [-5.3, 2.95, 'den'], jam: [3, 1.6, 'kitchen'], tiles: [4.45, 4.6, 'kitchen'], nibbles: [-3.8, -3.3, 'bedroom'], lace: [-4.6, -3, 'bedroom'], suds: [3.3, -3, 'stage'], bill: [5.4, -3.05, 'stage'] }
const TOOL = { crumbs: ['Digit3', 'vacuum', 0.2], grime: ['Digit5', 'washer', 0.24], dust: ['Digit1', 'rag', 0.13], cobwebs: ['Digit4', 'duster', 0.28] }
const lanes = (id, gap, edge = 0.06) => {
  const { width, height } = T.home.places[id].size
  const path = []
  for (let y = edge, i = 0; y <= height; y += gap, i++) path.push(...(i % 2 ? [[width - edge, y], [edge, y]] : [[edge, y], [width - edge, y]]))
  return path
}
export async function toBucket() {
  const cabin = here()
  const [x, z] = LINES[cabin]
  H.stand(Math.sign(x) * 2.6, Math.sign(z) * 2.1, 0, 0, FLOOR[cabin])
  H.step(60)
  const said = await H.click('Buck Etta')
  H.step(80)
  return said
}
// One mess, with whatever it needs.
export async function clear(id, { spray = true } = {}) {
  const [x, z, cabin] = FROM[id]
  const [code, tool, gap] = TOOL[T.home.places[id].mess ?? 'dust']
  const stand = () => H.stand(x, z, 0, 0, FLOOR[cabin])
  const from = H.step()
  if (tool === 'rag' && spray) {
    H.tap('Digit2')
    H.step(25)
    stand()
    H.mouse('mousedown', ...H.middle())
    H.sweep(id, lanes(id, 0.2), 1.6)
    await H.release()
  }
  let trips = 0
  const path = lanes(id, gap)
  for (let i = 0; i < 7 && H.cleanliness(id) < 1; i++) {
    H.tap(code)
    H.step(25)
    stand()
    H.lookAt(...T.home.places[id].toWorld(path[0]).toArray())
    H.mouse('mousedown', ...H.middle())
    const full = () => tool !== 'washer' && T.session().fullness(tool) === 1
    H.sweep(id, path, 1.5, () => H.cleanliness(id) >= 1 || full())
    await H.release()
    if (full() && H.cleanliness(id) < 1) {
      trips++
      await toBucket()
    }
  }
  const seconds = Math.round(H.step() - from)
  H.step(100)
  return { clean: H.cleanliness(id), trips, seconds }
}
// Pulls whatever plug is in this cabin.
export function pull() {
  const { at } = T.home.parts.rooms.plugs[here()]
  const [x, z] = LINES[here()]
  H.stand(at.x + (here() === 'stage' ? -0.2 : 0), at.z + (here() === 'stage' ? 1.3 : Math.sign(z) * 1.2), 0, 0, FLOOR[here()])
  H.lookAt(at.x, at.y, at.z)
  H.step(3)
  const offered = H.verb()
  H.tap('KeyE')
  H.step(3)
  return { offered, x, left: round(T.session().emergency('the noise room').size), pulled: T.home.parts.encore.parts.pulled.size }
}
// All four, on foot: down off the stage, and up again three times. Says how long it all took.
export function unplug(order = ['stage', 'den', 'kitchen', 'bedroom'], each = () => {}) {
  const from = H.step()
  const told = []
  for (const name of order) {
    if (here() !== name) {
      if (here() !== 'net') fall(here(), { wait: 80 })
      climb(name)
    }
    each(name)
    told.push({ name, ...pull() })
  }
  return { told, seconds: Math.round(H.step() - from) }
}
