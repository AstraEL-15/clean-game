// Where Clean lives, what every way out leads to, and when his parents fizz. No graphics.

// The room behind the laundromat is where he starts. Once he has earned something, he can look his parents in the eye again.
export const homeOf = (jobs) => (Object.values(jobs).includes('done') ? 'family' : 'room')

// Where you end up if you leave a place. way: which way out, if there's more than one. Null: that way is shut.
export function leadsTo(from, jobs, way) {
  const caller = Object.keys(jobs).at(-1) ?? null // whoever called last
  if (way === 'side') return 'room'
  if (from === 'family') return caller
  if (from === 'room' && homeOf(jobs) === 'room') return caller
  return homeOf(jobs)
}

// Where he carries on, if this is where he was. A damaged save could say anything.
export const wakesUpAt = (was, jobs, places) => (places.includes(was) && (jobs[was] || was === homeOf(jobs)) ? was : 'room')

// All in seconds. first: before the first one. again: between two. misses: how long until they go looking for each other. looks: when they give up.
export const HUG = { first: 5, again: 50, misses: 25, looks: 30, lasts: 5.2, reach: 1.45 }

export function createHugs() {
  let on = 0 // seconds into it, plus a bit
  let wait = HUG.first
  let missed = 0 // seconds they could have hugged by now
  return {
    get on() { return on > 0 },
    // How far along it is, in seconds.
    get age() { return on },
    get looking() { return missed > HUG.misses && missed < HUG.misses + HUG.looks },
    now: () => (on = 0.001),
    // apart: meters between them. free: neither of them is busy with something else. seen: whether Clean is around.
    update(dt, { apart, free, seen }) {
      if (on) {
        on += dt
        if (on < HUG.lasts) return null
        on = missed = 0
        wait = HUG.again
        return 'ends'
      }
      wait = Math.max(0, wait - dt)
      if (wait || !seen) return null
      missed = missed < HUG.misses + HUG.looks ? missed + dt : 0
      if (!free || apart > HUG.reach) return null
      on = 0.001
      return 'starts'
    },
  }
}
