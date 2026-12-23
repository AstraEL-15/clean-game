// Walking around Muckingham in a browser, the way a player would: eyes on the pink arrow, one hand on W.
import { click, goOut, key, listen, lookAt, step, tap, verb } from './helpers.browser.js'
import { PLACES, STANDS, doorstep, ground, inset, onStreet } from '/src/townmap.js'

const T = window.testing
const body = () => T.clean.body
const parts = () => T.home.parts
const aim = (x, z, down = 0) => {
  const eye = T.camera.position
  Object.assign(T.clean.look, { yaw: Math.atan2(eye.x - x, eye.z - z), pitch: down })
}
// Puts him somewhere in town, feet on the ground.
export function pose(x, z, yaw = 0, pitch = 0) {
  body().set(x, ground(x, z), z)
  Object.assign(T.clean.look, { yaw, pitch })
  T.run(0.4)
}
export const poseAt = (id) => {
  const { x, z, yaw } = doorstep(id)
  pose(x, z, yaw)
}
// Out of whatever place he's in. How depends on where that is.
const GATES = { room: [-0.9, 1.2, 2.5, 0.8], family: [1.3, 7.2, 8.6, 0.8], germaphobe: [11.6, 4, 4, 0.8, 12.9], shop: [0, 1.6, 3, 1], floorunder: [0, 5.2, 6.4, 0.7] }
export function leave() {
  const [x, z, toZ, up, toX = x] = GATES[T.at]
  body().set(x, 0, z)
  T.run(0.3)
  lookAt(toX, up, toZ)
  return goOut()
}
// Digs Gee P.S. out of the bin, wherever that bin is, and hears him out.
export function meet() {
  const bin = T.home.pokeables.find(({ id }) => id === 'bin')
  const { x, y, z } = bin.center
  const { x: fx, z: fz } = body()
  for (let i = 0; i < 900 && Math.hypot(body().x - x, body().z - z) > 1.3; i++) {
    aim(x, z)
    key('keydown', 'KeyW')
    step()
  }
  key('keyup', 'KeyW')
  lookAt(x, y, z)
  const offered = verb()
  tap('KeyE')
  listen()
  return { offered, met: parts().met, walked: +Math.hypot(body().x - fx, body().z - fz).toFixed(1) }
}
// Follows the arrow to wherever it leads. run: with shift held. Says how it went.
export function follow({ run = false, most = 240, each } = {}) {
  const from = { x: body().x, z: body().z }
  let [frames, meters, off, wrong, stuck] = [0, 0, 0, 0, 0]
  let last = { ...from }
  if (run) key('keydown', 'ShiftLeft')
  for (; frames < most * 60; frames++) {
    const { hop, left } = parts()
    if (!hop || left < 1.2) break
    aim(hop.x, hop.z)
    key('keydown', 'KeyW')
    step()
    const moved = Math.hypot(body().x - last.x, body().z - last.z)
    meters += moved
    stuck = moved < 0.004 ? stuck + 1 : 0
    if (stuck > 90) break
    if (!onStreet(body().x, body().z)) off++
    if (parts().left > left + 0.6) wrong++
    last = { x: body().x, z: body().z }
    each?.(frames)
  }
  key('keyup', 'KeyW')
  key('keyup', 'ShiftLeft')
  return { to: parts().goal, seconds: +(frames / 60).toFixed(1), meters: +meters.toFixed(1), left: +(parts().left ?? -1).toFixed(1), offStreet: +(off / 60).toFixed(1), wrongWay: wrong, stuck: stuck > 90, at: [+body().x.toFixed(1), +body().z.toFixed(1)] }
}
// Walks away from wherever the arrow points until Gee P.S. has had enough. Says what he said.
export function ignore(most = 70) {
  const { goal } = parts()
  const { x, z } = PLACES[goal]
  let seconds = 0
  while (!parts().feelings.sulking && seconds < most) {
    // Along the street, the long way round.
    const away = Math.atan2(body().x - x, body().z - z)
    Object.assign(T.clean.look, { yaw: away + Math.PI + Math.sin(seconds) * 0.4, pitch: 0 })
    key('keydown', 'KeyW')
    step()
    seconds += 1 / 60
  }
  key('keyup', 'KeyW')
  return +seconds.toFixed(1)
}
// Through the door he's standing at.
export function goIn(id = parts().goal) {
  const { x, y, z } = PLACES[id]
  lookAt(x, y + 1, z)
  const offered = verb()
  return { offered, now: goOut() }
}
// Leaves, walks and goes in, meeting Gee P.S. on the way if that never happened.
export function commute(options) {
  const out = { left: leave() }
  if (!parts().met) out.met = meet()
  out.walk = follow(options)
  out.in = goIn()
  return out
}
// Starts close to the wall, all the way round, and runs and jumps at it as hard as he can, a bit to the left and a bit to
// the right. Says how close he got to it each time (0 is touching it, below 0 is still inside), and where he got through.
export function climb(ways = 48, seconds = 5) {
  const closest = []
  const out = []
  for (let i = 0; i < ways; i++) {
    const angle = (i / ways) * Math.PI * 2
    let far = 0
    while (inset(-Math.sin(angle) * (far + 1), -Math.cos(angle) * (far + 1)) < -3) far += 0.5
    pose(-Math.sin(angle) * far, -Math.cos(angle) * far, angle)
    key('keydown', 'KeyW')
    key('keydown', 'ShiftLeft')
    let best = -99
    for (let n = 0; n < seconds * 60; n++) {
      T.clean.look.yaw = angle + Math.sin(n / 40) * 1.1
      if (n % 40 === 0) tap('Space')
      step()
      best = Math.max(best, inset(body().x, body().z))
    }
    key('keyup', 'KeyW')
    key('keyup', 'ShiftLeft')
    closest.push(+best.toFixed(2))
    if (best > 0 || Math.abs(body().y - ground(body().x, body().z)) > 1.5) out.push([i, body().toArray().map(Math.round)])
  }
  return { closest, out }
}
// Says hello to everybody in the street, from wherever there's room to stand. Says what they said back.
export async function hello() {
  const said = {}
  for (const one of T.home.pokeables) {
    const { name } = one.who
    said[name] = 'nowhere to stand'
    for (const far of [1.2, 1.7, 2.3, 3]) {
      for (let a = 0; a < 16 && /stand|missed/.test(said[name]); a++) {
        const { x, y, z } = one.center
        const [sx, sz] = [x + Math.sin(a * 0.3927) * far, z + Math.cos(a * 0.3927) * far]
        pose(sx, sz)
        if (Math.hypot(body().x - sx, body().z - sz) > 0.3) continue
        lookAt(x, y, z)
        said[name] = 'missed'
        if (T.aimed().someone !== name) continue
        T.screen.quiet?.()
        const offered = await click(name)
        step(20)
        said[name] = `${far} m, ${offered} | ${document.getElementById('says').innerText.replace('\n', ': ').slice(0, 90)}`
      }
    }
  }
  return said
}

// --- The wagon ---

const wagon = () => parts().wagon
// Walks up to her and takes her home.
export function adopt() {
  const { x, z } = wagon()
  pose(x + 0.3, z + 1.5)
  const { center } = parts().puppy
  lookAt(center.x, center.y, center.z)
  const offered = verb()
  tap('KeyE')
  listen()
  step(20)
  return { offered, adopted: parts().adopted, mode: wagon().mode }
}
export function hopOn() {
  const offered = verb()
  tap('KeyE')
  step(30)
  return { offered, mode: wagon().mode }
}
// Presses E until he's out, like anybody would. Says how long that took and where he stands.
export function hopOff() {
  const offered = verb()
  tap('KeyE')
  const from = step(1)
  while (wagon().mode === 'ridden' && step() - from < 6) { /* brakes */ }
  return { offered, seconds: +(step() - from).toFixed(2), mode: wagon().mode, at: [+body().x.toFixed(1), +body().z.toFixed(1)] }
}
// Drives from where she is. how(seconds, wagon): { look, push } where push is 1 for W and -1 for S. Says how it went.
export function drive(seconds, how, each) {
  const out = { top: 0, air: 0, meters: 0 }
  for (let i = 0; i < seconds * 60; i++) {
    const { look, push = 1 } = how(i / 60, wagon()) ?? {}
    if (look === undefined) break
    Object.assign(T.clean.look, { yaw: look })
    key(push > 0 ? 'keydown' : 'keyup', 'KeyW')
    key(push < 0 ? 'keydown' : 'keyup', 'KeyS')
    step()
    out.top = Math.max(out.top, wagon().speed)
    out.air = Math.max(out.air, wagon().air)
    out.meters += wagon().speed / 60
    out.seconds = +(i / 60).toFixed(1)
    each?.(i, wagon())
  }
  key('keyup', 'KeyW')
  key('keyup', 'KeyS')
  return Object.fromEntries(Object.entries(out).map(([name, value]) => [name, +value.toFixed(2)]))
}
// Rides after the pink arrow.
export const rideThere = (each, most = 120) => drive(most, () => {
  const { hop, left } = parts()
  return hop && left > 2.5 ? { look: Math.atan2(wagon().x - hop.x, wagon().z - hop.z) } : null
}, each)
