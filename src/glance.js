// Whether somebody noticed what Clean is holding: what they can see from there, and how long it takes them to be sure. No graphics.

// In seconds. takes: from the first look to being sure. forgets: how long it takes to stop thinking about it. wonders: how far along they say "hm?".
export const GLANCE = { takes: 2.6, forgets: 1.4, wonders: 0.22 }
const [FAR, CLOSE] = [7.5, 1.7] // meters
const SIDEWAYS = 1.25 // how far to the side they can look, as an angle

// from: { x, z, yaw } of whoever is looking. Walls are somebody else's business.
export function couldSee(from, at) {
  const [x, z] = [at.x - from.x, at.z - from.z]
  const apart = Math.hypot(x, z)
  if (apart < CLOSE) return true
  const turn = Math.atan2(x, z) - from.yaw
  return apart < FAR && Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) < SIDEWAYS
}

export function createGlance() {
  let open = 0 // from 0 to 1: how sure they are
  let about = null // what kind of tool it was
  let said = null
  return {
    get open() { return open },
    get about() { return about },
    // seen: the kind of tool they could be looking at now, or null. Says what's new: 'wonders', 'sees' or 'forgets'.
    update(dt, seen) {
      if (!seen) {
        if (!about) return null
        open = Math.max(0, open - dt / GLANCE.forgets)
        if (open) return null
        const was = said
        about = said = null
        return was === 'wonders' ? 'forgets' : null
      }
      if (seen !== about) [open, about, said] = [0, seen, null]
      open = Math.min(1, open + dt / GLANCE.takes)
      if (!said && open > GLANCE.wonders) return (said = 'wonders')
      if (said === 'wonders' && open === 1) return (said = 'sees')
      return null
    },
    // Never mind.
    reset: () => ([open, about, said] = [0, null, null]),
  }
}
