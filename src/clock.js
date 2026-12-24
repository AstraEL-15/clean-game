// What time it is: morning, noon, evening or night. Nothing ever runs out because of it. No graphics.

const DAY = 14 * 60 // seconds from sunrise to the moment everybody goes to bed
const NIGHT = 10 * 60
const ROUND = DAY + NIGHT
const EVENING = 640
// When each part of it starts, in seconds since sunrise.
const PHASES = [['night', DAY], ['evening', EVENING], ['noon', 280], ['morning', 0]]
const WAITS_AT = 420 // the sun goes no further than this until he has earned something
const ROLLS = 26 // how many times as fast it goes down after that
const SETS_AT = 690 // and where it takes its time again

const smooth = (from, to, at) => {
  const k = Math.min(1, Math.max(0, (at - from) / (to - from)))
  return k * k * (3 - 2 * k)
}
// How dark it is, how golden the evening is, and how pink the morning. All from 0 to 1, and they never jump, not even at sunrise.
const lightAt = (at) => ({
  dark: smooth(770, 910, at) * (1 - smooth(1320, 1435, at)),
  gold: smooth(590, 700, at) * (1 - smooth(800, 905, at)),
  rosy: smooth(1345, 1435, at) + 1 - smooth(0, 75, at),
})

// was: what save() gave last time. done: how many jobs he had finished that day, for a save that never heard of the sky.
export function createClock(was, done = 0) {
  let at = Number.isFinite(was?.at) && was.at >= 0 && was.at < ROUND ? was.at : (Math.min(3, done) / 3) * EVENING
  let rolls = was?.rolls === true && at < SETS_AT
  const phase = () => PHASES.find(([, from]) => at >= from)[0]
  return {
    // at: seconds since sunrise. phase: 'morning', 'noon', 'evening' or 'night'. day, night: how much of it is over, from 0 to 1.
    look: () => ({ at, phase: phase(), day: Math.min(1, at / DAY), night: Math.max(0, (at - DAY) / NIGHT), ...lightAt(at) }),
    // The sun has waited long enough.
    roll: () => void (rolls = at < SETS_AT),
    // earned: whether anybody ever paid him. holds: something is going on that the morning should wait for. Says whether the sun just came up.
    pass(dt, { earned = true, holds = false } = {}) {
      at += dt * (rolls ? ROLLS : 1)
      if (rolls && at >= SETS_AT) {
        at = SETS_AT
        rolls = false
      }
      if (!earned) at = Math.min(at, WAITS_AT)
      if (at < ROUND) return false
      if (holds) {
        at = ROUND - 0.001
        return false
      }
      at -= ROUND
      return true
    },
    // He sleeps through the rest of it.
    sleep() {
      at = 0
      rolls = false
    },
    save: () => ({ at, rolls }),
  }
}
