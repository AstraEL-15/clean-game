// When Cleaner drives up to show off, what he picks on, and what makes him go quiet. No graphics.

const SMELLS_IT = 0.14 // how much of a job has to be clean before he hears about it

const day = (some) => (Number.isInteger(some) && some > 0 ? some : 0)

// was: what save() gave last time.
export function createRival(was) {
  let last = day(was?.last) // the day he came by. 0: never
  return {
    // Whether he drives up now: 'working', 'late' for a job that was over before he ever heard about it, or null.
    // job: how far Clean got with it: undefined, 'accepted' or 'done'. washed: from 0 to 1.
    showsUp({ job, washed, today }) {
      if (!job || last === today || washed < SMELLS_IT) return null
      if (job === 'done' && washed === 1) return last ? null : 'late'
      return 'working'
    },
    cameBy: (today) => void (last = today),
    save: () => ({ last }),
  }
}

// In seconds.
const DRIVES_UP = 3.4 // until the car stands still
const HOLDS_BACK = 9 // between two things he shouts
const TAKES_FIVE = 6 // without working, and he calls it a break
const HEARD_ENOUGH = 34 // of him showing off, before somebody else brings up the old days
const GOES_QUIET = 7.5
const DRIVES_OFF = 9 // and that's everybody, the slow one too

// One visit, from the first honk to the last bit of exhaust.
export function createShow() {
  let state = 'away' // then 'comes', 'struts', 'quiet', 'leaves' and 'gone'
  let t = 0
  let quiet = 0 // since he last shouted
  let idle = 0 // since Clean last did anything
  let reminded = false
  const go = (next, type = next) => {
    ;[state, t, quiet] = [next, 0, 0]
    return { type }
  }
  return {
    get state() { return state },
    // Somebody brought up the old days.
    remember: () => void (reminded = state === 'struts'),
    // Says what happens now, or null. working: whether Clean is. hushed: somebody is talking already.
    update(dt, { working, hushed }) {
      t += dt
      quiet += dt
      idle = working ? 0 : idle + dt
      if (state === 'away') return go('comes')
      if (state === 'leaves') return t >= DRIVES_OFF ? go('gone') : null
      if (state === 'gone' || hushed) return null
      if (reminded) {
        reminded = false
        return go('quiet')
      }
      if (state === 'quiet') return t >= GOES_QUIET ? go('leaves') : null
      if (state === 'comes') return t >= DRIVES_UP ? go('struts', 'yells') : null
      if (t >= HEARD_ENOUGH) {
        reminded = true // he hears it as soon as they've said it
        return { type: 'reminds' }
      }
      if (quiet < HOLDS_BACK) return null
      quiet = 0
      return { type: 'heckles', about: idle >= TAKES_FIVE ? 'resting' : 'working' }
    },
  }
}
