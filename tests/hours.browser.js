// Turns the sky by hand, to see every place at every hour. In the console, after start.browser.js: window.T = await import('/tests/hours.browser.js')
import { createClock } from '/src/clock.js'
import { MOON_AT, SUN_AT } from '/src/daylight.js'

// at: seconds since sunrise. 420 is noon, 690 a golden evening, 1100 the middle of the night and 1400 dawn. The clock stands still until off().
const real = new WeakMap()
export function set(at) {
  const session = testing.session()
  if (!real.has(session)) real.set(session, session.clock)
  session.clock = createClock({ at }).look
  H.step(1)
}
// And lets it go on where it really was.
export const off = () => (testing.session().clock = real.get(testing.session()) ?? testing.session().clock)
// Which way to look to have the sun or the moon in front of you: [yaw, pitch].
export function toward(what = 'sun', lower = 0.14) {
  const { value } = what === 'sun' ? SUN_AT : MOON_AT
  return [Math.atan2(-value.x, -value.z), Math.min(1.1, Math.asin(value.y) - lower)]
}
// The same spot at every hour that matters, on one sheet.
export function day(x, z, yaw, pitch, y, hours = [30, 420, 690, 800, 1100, 1390]) {
  for (const at of hours) {
    set(at)
    H.stand(x, z, yaw, pitch, y)
    H.step(25)
    snapNow(`at ${at}`)
  }
  C.snaps(3)
}
