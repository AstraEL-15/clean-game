// Watches Cleaner show off in Mr. Floorunder's yard, the way a person would. Import from the console on localhost, once he's there.
import { log, lookAt, release, stand, step } from './helpers.browser.js'

const T = window.testing
const visit = () => T.home.parts.visit
const round = (n) => +n.toFixed(2)

// Goes on until this is true, or for this many seconds. Says how long that took.
export function until(true_, seconds = 60, each = () => {}) {
  let frames = 0
  while (!true_() && frames < seconds * 60) {
    step(1)
    each(frames++)
  }
  return round(frames / 60)
}
export const state = () => visit().state
// Starts him all over again.
export const again = (why = 'working') => {
  visit().reset()
  visit().start(why)
}
// Keeps an eye on one of them: 0 is Cleaner, then the fans.
export const follow = (i = 0, up = 0.9) => {
  const { x, y, z } = [visit().parts.boss, ...visit().parts.club][i].one.position
  lookAt(x, y + up, z)
}
// The whole visit from one spot. Says what happened when.
export async function whole(x = 0.6, z = 1.2, each = () => {}) {
  await release()
  stand(x, z, 1.5, 0)
  const from = log.length
  const seen = []
  let was = null
  const took = until(() => was && was !== 'away' && state() === 'away', 120, (frame) => {
    if (state() !== was) seen.push([round(frame / 60), (was = state())])
    each(frame)
  })
  return { took, seen, said: log.slice(from) }
}
