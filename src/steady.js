// A line to one other computer that never forgets a word: whatever gets lost is said again, and everything arrives in order. No network in here, only the rules.

const AGAIN_AFTER = 0.8 // seconds without an answer, before it says something again
const STILL_HERE = 1 // seconds between two signs of life
const AT_ONCE = 60 // how many things may be on their way at the same time

// send(raw, fast): puts something on the wire, and maybe it arrives. fast: it's old news in a moment, so nobody should wait for it.
// heard(message): the next thing they said. glimpsed(message): something fast, and newer than the last one.
export function createLine({ send, heard, glimpsed }) {
  let said = 0 // how many things so far
  let got = 0
  const unanswered = [] // { n, m, ago }
  const early = new Map() // what came before something else that got lost
  let sinceTalk = 0
  let silent = 0
  let owes = false // whether they should know what arrived
  let glances = 0
  let seen = 0

  const put = (each) => {
    each.ago = 0
    sinceTalk = 0
    owes = false
    send({ n: each.n, m: each.m, a: got }, false)
  }
  return {
    say(m) {
      const each = { n: ++said, m, ago: 0 }
      unanswered.push(each)
      if (unanswered.length <= AT_ONCE) put(each)
    },
    flash: (m) => send({ f: ++glances, m }, true),
    // Something came in.
    hears(raw) {
      silent = 0
      if (raw.f) {
        if (raw.f <= seen) return
        seen = raw.f
        return glimpsed(raw.m)
      }
      if (Number.isInteger(raw.a)) while (unanswered[0]?.n <= raw.a) {
        unanswered.shift()
        const next = unanswered[AT_ONCE - 1]
        if (next) put(next)
      }
      if (!raw.n) return
      owes = true
      if (raw.n > got) early.set(raw.n, raw.m)
      while (early.has(got + 1)) {
        const m = early.get(++got)
        early.delete(got)
        heard(m)
      }
    },
    pass(dt) {
      silent += dt
      sinceTalk += dt
      for (const each of unanswered.slice(0, AT_ONCE)) if ((each.ago += dt) > AGAIN_AFTER) put(each)
      if (sinceTalk > STILL_HERE || (owes && sinceTalk > 0.15)) {
        sinceTalk = 0
        owes = false
        send({ a: got }, false)
      }
    },
    // Seconds since the last sign of life.
    silent: () => silent,
    waiting: () => unanswered.length,
  }
}
