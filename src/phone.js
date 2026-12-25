// The phone: who calls and when, and whose call he missed. No graphics.
import { plain } from './worker.js'

// In seconds.
const RINGS_AFTER = 4
const RINGS_FOR = 14
const CALLS_AGAIN_AFTER = 14 // days

// calls: who might call, and after how many chores ever: [{ id, after }]. was: what save() gave last time.
// today(): which day it is. practice(): how many chores they've done. taken(id): they have that job already. noted(id): there's a note from them on the board.
export function createPhone({ calls, was, today, practice, taken, noted, tell }) {
  let ringing = null // { id, left } while somebody is calling
  let quiet = RINGS_AFTER // seconds until it may ring
  // The day somebody last called, by who it was. One call is enough: whoever he missed, he can call back.
  const called = new Map(Object.entries(plain(was)).filter(([, when]) => Number.isInteger(when)).map(([id, when]) => [id, Math.min(when, today())]))
  const rested = (id) => !called.has(id) || today() - called.get(id) >= CALLS_AGAIN_AFTER
  // Whose call he missed, or null.
  const missed = () => calls.find(({ id }) => called.has(id) && !taken(id) && ringing?.id !== id)?.id ?? null
  // Somebody new comes first. After that, somebody who left him a note on the board, if it has been quiet for long enough.
  function caller() {
    const fresh = calls.find(({ id, after }) => practice() >= after && !taken(id))
    if (fresh) return rested(fresh.id) ? fresh.id : null
    if (![...called.keys()].every(rested)) return null
    return calls.map(({ id }) => id).filter(noted).sort((a, b) => (called.get(a) ?? 0) - (called.get(b) ?? 0))[0] ?? null
  }
  function rings(id) {
    called.set(id, today())
    ringing = { id, left: RINGS_FOR }
    tell({ type: 'ringing', call: id })
  }
  function stops() {
    if (ringing) tell({ type: 'missed', call: ringing.id })
    ringing = null
  }
  return {
    // Time goes by. decides: nobody else's computer does that. Says what happened, for everybody else's: ['rings', id], ['missed'], or null.
    pass(dt, { decides, night }) {
      if (ringing) {
        if ((ringing.left -= dt) > 0 || !decides) return null
        stops()
        return ['missed']
      }
      if (!decides || (quiet -= dt) > 0 || night) return null
      const id = caller()
      if (!id) return null
      rings(id)
      return ['rings', id]
    },
    rings,
    stops,
    missed,
    // Who is calling right now, or null.
    now: () => ringing?.id ?? null,
    // Somebody picks up, or calls back. Says who it is, or null.
    answer() {
      const id = ringing?.id ?? missed()
      ringing = null
      return id
    },
    // Who called when, the way somebody else remembers it.
    recalls: (theirs) => Object.entries(plain(theirs)).forEach(([id, when]) => called.set(id, when)),
    save: () => Object.fromEntries(called),
  }
}
