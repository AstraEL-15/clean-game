// Pulp Friction at the market. On a page that was only just loaded: await (await import('/tests/pulp.browser.js')).meet(), wait 9 seconds, play({ F: 'pulp' }).
import { jump } from './start.browser.js'

export const meet = (more = {}) => jump({ at: 'town', jobs: { germaphobe: 'done', floorunder: 'done', septic: 'done', slasher: 'done' }, ...more })
const stall = () => testing.home.parts.stall
const parts = () => stall().parts
// Seen from the stall: side, and out into the street. Looks at a spot that's given the same way.
export function stand(side = 0, out = 4, [toSide, toOut] = [side * 0.5, -1.8], pitch = -0.08, wait = 30) {
  if (testing.home.riding) M.hopOff()
  const { x, z } = parts().spotAt(side, out)
  const to = parts().spotAt(toSide, toOut)
  H.stand(x, z, Math.atan2(x - to.x, z - to.z), pitch)
  if (wait) H.step(wait)
}
export const atHim = () => H.lookAt(...parts().center.toArray())
export const now = () => ({ state: stall().state, health: +(parts().seen?.health ?? 0).toFixed(3), covered: +(parts().seen?.covered ?? 0).toFixed(3), money: s().money(), verb: H.verb(), hint: document.getElementById('hint')?.innerText, bar: document.getElementById('boss').hidden ? null : text('boss') })
// Presses E at him, and listens to all of it.
export function begin(seconds = 40) {
  stand(0, 3.2)
  atHim()
  H.step(4)
  const verb = H.verb()
  H.tap('KeyE')
  for (let i = 0; i < seconds * 10 && stall().state === 'waits'; i++) H.step(6)
  return [verb, stall().state]
}
export function grab() {
  const crate = parts().crates.filter(({ left }) => left).sort((a, b) => a.middle.distanceTo(H.eye?.() ?? a.middle) - b.middle.distanceTo(H.eye?.() ?? b.middle))[0]
  const side = Math.sign(crate.root.position.x)
  stand(side * 2.5, 2.3, [side * 2.84, 0.62], -0.4, 6)
  H.lookAt(...crate.middle.toArray())
  H.step(4)
  const verb = H.verb()
  H.tap('KeyE')
  H.step(14)
  return verb
}
export function bonk() {
  const first = grab()
  atHim()
  H.step(3)
  const verb = H.verb()
  H.tap('KeyE')
  H.step(30)
  return [first, verb, stall().state]
}
// Cleans whatever is worst for a while, like somebody who looks where the fruit is. pace: meters per second.
export async function clean(seconds = 4, pace = 3) {
  const dirt = (id) => {
    const { width, height } = testing.home.places[id].size
    const spots = []
    for (let x = 0.25; x < width; x += 0.25) for (let y = 0.15; y < height; y += 0.25) if (s().dirtAt(id, x, y) > 0.4) spots.push([x, y])
    return spots
  }
  const start = testing.time?.() ?? 0
  let left = seconds
  while (left > 0 && stall().fighting) {
    const [street, counter] = ['stall street', 'stall counter'].map(dirt)
    const id = counter.length * 2.2 > street.length ? 'stall counter' : 'stall street'
    const spots = id === 'stall counter' ? counter : street
    if (!spots.length) {
      H.step(12)
      left -= 0.2
      continue
    }
    const middle = spots.reduce((sum, [x]) => sum + x, 0) / spots.length
    H.tap(id === 'stall counter' ? 'Digit1' : 'Digit5')
    if (id === 'stall counter') stand(Math.max(-1.7, Math.min(1.7, spots[0][0] - 2.5)), 0.55, undefined, -0.5, 10)
    else stand(middle - 2.4, 4.4, [middle - 2.4, 1], -0.4, 10)
    // Through the nearest ones, one after another.
    const path = [spots[0]]
    const todo = spots.slice(1)
    while (todo.length && path.length < 14) {
      const [px, py] = path.at(-1)
      todo.sort((a, b) => Math.hypot(a[0] - px, a[1] - py) - Math.hypot(b[0] - px, b[1] - py))
      path.push(todo.shift())
    }
    H.lookAt(...testing.home.places[id].toWorld(path[0]).toArray())
    H.mouse('mousedown', ...H.middle())
    H.step(6)
    const long = path.reduce((sum, [x, y], i) => (i ? sum + Math.hypot(x - path[i - 1][0], y - path[i - 1][1]) : 0), 0)
    H.sweep(id, path, pace, () => !stall().fighting)
    await H.release()
    left -= 0.3 + long / pace
  }
  return now()
}
// The whole fight. each(i): called after every round.
export async function fight({ bonks = true, pace = 3, seconds = 5, rounds = 40, each = () => {} } = {}) {
  const from = parts().t
  let i = 0
  for (; i < rounds && stall().fighting; i++) {
    if (bonks && stall().state === 'frenzy') bonk()
    await clean(seconds, pace)
    each(i)
  }
  return { rounds: i, ...now() }
}
