// Up by hand, down by accident. Plain numbers, no graphics.

const [UP, DOWN] = [2.1, 2.9] // meters a second
const RUNG = 0.33 // meters between two of them
const HANGS = 0.5 // how far his nose stays away from it
const NEAR = 0.5
const TURNED = 1.2 // radians: more than that, and he isn't looking at it
const AGAIN = 0.7 // seconds before he can grab something he just let go of

const around = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const ahead = ({ x, z, yaw }, far) => ({ x: x - Math.sin(yaw) * far, z: z - Math.cos(yaw) * far })

// lines: [{ id, x, z, low, high, yaw }]. yaw: which way he looks while he's on it.
export function createClimbing(lines) {
  let on = null
  let y = 0
  let at = null // where he is, for as long as it's this one's business
  let wait = 0
  return {
    lines,
    get on() { return on },
    get at() { return at },
    // How far his hands are along the rungs, and whose turn it is.
    get reach() { return y / RUNG },
    // Lets go. Says whether there was anything to let go of.
    leap() {
      if (!on) return false
      on = at = null
      wait = AGAIN
      return true
    },
    reset() {
      on = at = null
      wait = 0
    },
    // push: 1 is up, -1 is down. body: where his feet are. yaw: which way he looks.
    // Says what happened: 'grabs', 'rung', 'top' or 'bottom'.
    update(dt, { push, body, yaw }) {
      wait = Math.max(0, wait - dt)
      if (!on) {
        at = null
        if (push <= 0 || wait) return null
        on = lines.find((line) => {
          const spot = ahead(line, -HANGS)
          return Math.hypot(spot.x - body.x, spot.z - body.z) < NEAR && Math.abs(around(yaw - line.yaw)) < TURNED && body.y > line.low - 0.3 && body.y < line.high - 0.3
        }) ?? null
        if (!on) return null
        y = Math.max(on.low, body.y)
        at = { ...ahead(on, -HANGS), y }
        return 'grabs'
      }
      const before = Math.floor(y / RUNG)
      y += push * (push > 0 ? UP : DOWN) * dt
      if (y >= on.high) {
        at = { ...ahead(on, 0.55), y: on.high }
        on = null
        return 'top'
      }
      if (y <= on.low) {
        at = { ...at, y: on.low }
        on = null
        wait = AGAIN
        return 'bottom'
      }
      at = { ...ahead(on, -HANGS), y }
      return Math.floor(y / RUNG) !== before ? 'rung' : null
    },
  }
}

const HIGHEST = 5.2 // meters: into the kitchen, and not a bit further
// How high the net throws somebody who fell this far. eager: he's holding the space bar.
export function rebound(fell, eager = false) {
  if (eager) return Math.min(HIGHEST, fell * 1.12 + 0.55)
  const high = fell * 0.55
  return high < 0.3 ? 0 : high
}

// What three owls think of it. fell: meters. turned: radians, on the way down.
export function marks(fell, turned) {
  const good = 1 + fell * 0.92 + Math.min(1, Math.abs(turned) / 6.283) * 2.6
  const fair = (mark) => Math.min(10, Math.max(1, Math.round(mark * 2) / 2))
  return [fair(good), fair(good + 0.8), fair(good - 0.4)] // one who counts, one who's nice, and one who suspects something
}
