// When Cleaner drives up to show off, what he picks on, and what makes him go quiet. No graphics.

const SMELLS_IT = 0.14 // how much of a job has to be clean before he hears about it

export const THANKS = 15 // for getting his glitter off
const ENOUGH = 2 // finished jobs, before Clean is worth the trouble
// How many mornings he leaves Clean alone.
const SOAKED = 3 // with his car full of soap, or beaten in front of his fans
const BORED = 0 // if somebody just cleaned up after him: only this one

const day = (some) => (Number.isInteger(some) && some > 0 ? some : 0)

const KINDS = ['dirties', 'steals']

// was: what save() gave last time. finished: the houses with a finished job. A damaged save could name anybody.
export function createRival(was, finished = []) {
  let last = day(was?.last) // the day he came by. 0: never
  let peace = day(was?.peace) // the last day he leaves Clean alone
  // Whose house he was at when. The one that was longest ago is next.
  const went = Object.fromEntries(Object.entries(was?.went ?? {}).filter(([house, when]) => finished.includes(house) && day(when)))
  // The kind of thing he did last. He likes to switch.
  let did = KINDS.includes(was?.did) ? was.did : null
  // What he's up to: { kind, house, since, soaped, tidy }. Only ever one thing. kind: he 'dirties' a finished job, or 'steals' a customer.
  const then = was?.act
  let act = KINDS.includes(then?.kind) && finished.includes(then.house) ? { kind: then.kind, house: then.house, since: day(then.since), soaped: then.soaped === true, tidy: then.tidy === true } : null
  // Both done, or nothing left to look pleased about: that's the end of it.
  function over(today, mornings) {
    act = null
    peace = today + mornings
  }
  return {
    // Whether something that was written down is about what he's up to now, and not about some earlier time.
    sameAs: (before) => Boolean(act) && before?.act?.since === act.since,
    act: () => act && { kind: act.kind, house: act.house, since: act.since, soaped: act.soaped, tidy: act.tidy },
    // It's night. finished: the same houses, by now. needy: the ones that still need Clean. busy: the one he's working for. midway: the one with a problem he started and didn't finish. blessed: where nobody can do a thing.
    creeps({ finished, needy = [], busy, midway, blessed, today }) {
      if (act?.tidy) over(today, BORED)
      if (act || today <= peace || finished.length < ENOUGH) return
      const pick = (houses, not) => houses.filter((id) => id !== not && !blessed.includes(id)).sort((a, b) => (went[a] ?? 0) - (went[b] ?? 0))[0]
      const wanted = finished.filter((id) => needy.includes(id))
      const taken = did === 'dirties' ? pick(wanted, busy) ?? pick(wanted, midway) : undefined
      const house = taken ?? pick(finished, busy)
      if (!house) return
      did = taken ? 'steals' : 'dirties'
      went[house] = today
      act = { kind: did, house, since: today, soaped: false, tidy: false }
    },
    // Whether he drives up now: 'working', 'late' for a job that was over before he ever heard about it, or null.
    // job: how far Clean got with it: undefined, 'accepted' or 'done'. washed: from 0 to 1.
    showsUp({ job, washed, today }) {
      if (act || !job || last === today || washed < SMELLS_IT) return null
      if (job === 'done' && washed === 1) return last ? null : 'late'
      return 'working'
    },
    cameBy: (today) => void (last = today),
    // Clean got all of it off again. Says whether there was anything to get off.
    tidied(today) {
      if (act?.kind !== 'dirties' || act.tidy) return false
      if (act.soaped) over(today, SOAKED)
      else act.tidy = true
      return true
    },
    // Clean did it better, in front of everybody. Says whether there was anybody to win back.
    beaten(today) {
      if (act?.kind !== 'steals') return false
      over(today, SOAKED)
      return true
    },
    // Enough soap on his car, and he's gone. Says whether he was there.
    soaped(today) {
      if (act?.kind !== 'dirties' || act.soaped) return false
      if (act.tidy) over(today, SOAKED)
      else act.soaped = true
      return true
    },
    save: () => ({ last, peace, did, went: { ...went }, act: act && { ...act } }),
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
