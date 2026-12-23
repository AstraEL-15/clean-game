// Plays Mr. Floorunder's job in a browser, the way a person would. Import from the console on localhost, once he's there.
import { cleanliness, grab, key, listen, lookAt, middle, mouse, stand, step, sweep, tap, thing, throwAt, verb } from './helpers.browser.js'

const T = window.testing
const parts = () => T.home.parts
const round = (n) => +n.toFixed(2)

// Walks in from the gate until something screams. Says how far he got and what was said.
export function stumble() {
  stand(0.2, 5.4, 0, -0.3)
  key('keydown', 'KeyW')
  let frames = 0
  while (!T.screen.talking && frames++ < 400) step()
  key('keyup', 'KeyW')
  return { at: [T.clean.body.x, T.clean.body.z].map(round), seconds: round(frames / 60), jumped: T.clean.body.y > 0 || T.screen.talking }
}
export const hearHimOut = () => ({ seconds: listen(), job: T.session().jobs().floorunder })

// Sweeps back and forth, strip by strip, at a comfortable pace. Says how many seconds it took and what was left.
export async function wash(id, { from, rows, apart = 0.4, pace = 2.6, each = () => {} }) {
  const { width } = T.home.places[id].size
  tap('Digit5')
  step(30)
  const start = step()
  let strips = 0
  for (const [spot, low, high] of rows.map((row, i) => [from[i], ...row])) {
    stand(...spot)
    const spots = []
    for (let y = high; y >= low - 0.01; y -= apart) spots.push(...(strips++ % 2 ? [[width - 0.05, y], [0.05, y]] : [[0.05, y], [width - 0.05, y]]))
    lookAt(...T.home.places[id].toWorld(spots[0]).toArray())
    mouse('mousedown', ...middle())
    for (let i = 1; i < spots.length && cleanliness(id) < 1; i++) {
      sweep(id, [spots[i - 1], spots[i]], pace)
      each(i)
    }
    mouse('mouseup', 0, 0)
    step(10)
    if (cleanliness(id) === 1) break
  }
  return { seconds: round(step() - start), strips, clean: cleanliness(id) }
}
export const washDrive = (more) => wash('drive', { from: [[0, 5.6, 0, -0.5], [0, 3.4, 0, -0.5], [0, 1.2, 0, -0.5]], rows: [[4.6, 6.8], [2.4, 4.6], [0.2, 2.4]], ...more })
export const washGlass = (more) => wash('glass', { from: [[-4, -1.6, 0, 0.1]], rows: [[0.15, 1.75]], ...more })
export function binPapers() {
  const tries = []
  for (const { id } of T.session().things()) {
    for (let i = 0; i < 4 && thing(id).state !== 'away'; i++) {
      if (thing(id).state !== 'held') tries.push(grab(id))
      tries.push(throwAt(4.3, 0.64, 1.9, [2.9, 2.2]))
      step(90)
    }
  }
  return tries
}
// Reaches into every hiding place. Says what it was called and what was in there.
export function dig() {
  return Object.entries({ clam: [[1.9, 5], [2.7, 1.14, 5.75]], mat: [[0.7, -2.6], [0, 0.1, -3.62]], coral: [[-4.7, 1.9], [-5.9, 0.72, 1.7]] }).map(([name, [[x, z], at]]) => {
    stand(x, z, 0, 0)
    lookAt(...at)
    const offered = verb()
    const had = T.session().money()
    tap('KeyE')
    step(80)
    return [name, offered, T.session().money() - had]
  })
}
export const where = () => ({ fish: [parts().fish.at.x, parts().fish.at.z].map(round), wears: parts().fish.wears, parked: parts().parked, up: round(parts().fish.up) })
