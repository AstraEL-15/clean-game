// The one soap: food, stamina and work in a single piece. How much is left, and what takes how much of it away. No graphics.

const LASTS = 75 // seconds of solid cleaning in a whole piece
const LOW = 0.35 // from here on he slows down
const STAYS = 0.15 // by day it never gets smaller than this
const BREATHER = 1 // seconds without rubbing before he starts to recover
const FILLS_IN = 40 // seconds of rest from nothing to all of it
const PERKY = 0.6 // how much he needs back before he can complain of being tired again

const NOTICED = 0.1 // less trouble than this isn't worth doing anything about

// How much of a whole piece each trouble takes, at its worst.
const TAKES = { hungry: 0.6, dirty: 0.15, cold: 0.2, bruised: 0.3, loaded: 0.25 }
// How bad each of them is when he says something about it. Being loaded he can see for himself.
const SAYS_AT = { hungry: 0.4, dirty: 0.5, cold: 0.3, bruised: 0.15 }
// Seconds until he's starving: of anything at all, and of solid cleaning on top of that.
const STARVES_IN = { time: 1200, work: 480 }
const FILTHY_IN = 300 // seconds of dirty work until he's covered in hair
const FILTHIER = 2.5 // and how much faster that goes with a tool that's full of it
const SOAKS_IN = 9 // seconds under water until all of that is off again

const share = (value, otherwise = 0) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : otherwise)

// was: what save() gave last time. Anything that makes no sense in there is a whole, clean piece again.
export function createBar(was) {
  let left = share(was?.left, 1)
  const troubles = Object.fromEntries(Object.keys(TAKES).map((name) => [name, share(was?.[name])]))
  troubles.loaded = 0 // whatever that was, he put it down
  const said = new Set(Object.keys(SAYS_AT).filter((name) => troubles[name] >= SAYS_AT[name]))
  let news = [] // what started to bother him since the last time somebody asked
  let rested = 0 // seconds since he last rubbed at anything
  let tired = left < LOW

  // How big the soap could be right now. By day there's always a bit of it.
  const sizeOf = (wrong) => Math.max(STAYS, 1 - Object.entries(TAKES).reduce((sum, [name, takes]) => sum + takes * wrong[name], 0))
  const most = () => sizeOf(troubles)
  // Makes a trouble worse, or better if that's below 0. Says how much that changed.
  function worse(name, amount) {
    const before = troubles[name]
    troubles[name] = share(before + amount)
    if (troubles[name] < SAYS_AT[name] / 2) said.delete(name)
    if (troubles[name] >= SAYS_AT[name] && !said.has(name)) {
      said.add(name)
      news.push(name)
    }
    return Math.abs(troubles[name] - before)
  }
  const now = () => Math.min(left, most())
  function grow(amount) {
    left = Math.max(left, Math.min(most(), now() + amount)) // what a trouble covers up isn't gone yet
    if (now() >= PERKY) tired = false
  }

  // Whether a snack would do anything for him: see pocket.js.
  const helps = ({ food = 0, pep = 0, heals = 0 }) => (food > 0 && troubles.hungry > NOTICED) || (heals > 0 && troubles.bruised > NOTICED) || (pep > 0 && most() - now() > NOTICED)
  function after({ food = 0, pep = 0, heals = 0 }) {
    const rest = sizeOf({ ...troubles, hungry: share(troubles.hungry - food), bruised: share(troubles.bruised - heals) })
    // What a trouble was covering up comes back by itself.
    return { left: Math.min(rest, Math.max(left, Math.min(rest, Math.min(left, rest) + pep))), most: rest }
  }

  return {
    look: () => ({ left: now(), most: most(), ...troubles }),
    // 0 until he runs low, then up to 1.
    weariness: () => share((LOW - now()) / (LOW - STAYS)),
    // He rubs at something, which is no rest even if it isn't tiring. longer: how much longer a piece lasts him, thanks to everybody who helps with that.
    // messy: it's the kind of work that sticks to him. filthy: and so is his tool.
    // Says whether that made him tired just now.
    work(dt, { tiring = true, longer = 1, messy = false, filthy = false } = {}) {
      rested = 0
      if (!tiring) return false
      left = Math.max(STAYS, now() - dt / (LASTS * longer))
      worse('hungry', dt / (STARVES_IN.work * longer))
      if (messy) worse('dirty', (dt * (filthy ? FILTHIER : 1)) / FILTHY_IN)
      const justNow = left < LOW && !tired
      tired ||= justNow
      return justNow
    },
    // paused: nothing is going on but a talk or a cup of tea, and nobody gets hungry from those.
    // load: how heavy whatever he's carrying is, from 0 to 1. wet: he's under water.
    pass(dt, { paused = false, load = 0, wet = false } = {}) {
      rested += dt
      troubles.loaded = share(load)
      if (wet) worse('dirty', -dt / SOAKS_IN)
      if (!paused) worse('hungry', dt / STARVES_IN.time)
      if (rested > BREATHER) grow(dt / FILLS_IN)
    },
    // For how many seconds he hasn't rubbed at anything.
    rested: () => rested,
    helps,
    // What the soap would be like after a snack: { left, most }. Nothing happens yet.
    after,
    // How much good a snack would do, minus whatever is wasted on him. 0 if it does nothing.
    suits({ food = 0, pep = 0, heals = 0 }) {
      if (!helps({ food, pep, heals })) return 0
      const then = after({ food, pep, heals })
      const wasted = Math.max(0, food - troubles.hungry) * TAKES.hungry + Math.max(0, heals - troubles.bruised) * TAKES.bruised + Math.max(0, now() + pep - then.most)
      return Math.max(0.001, then.left - now() + then.most - most() - wasted)
    },
    eat({ food = 0, pep = 0, heals = 0 }) {
      worse('hungry', -food)
      worse('bruised', -heals)
      grow(pep)
    },
    // Water, from anywhere. Says how much came off.
    rinse: () => worse('dirty', -1),
    // The weather does this, and a warm place or a towel undoes it.
    chill: (much) => worse('cold', much),
    warm: (much) => worse('cold', -much),
    // A fall, and what helps with that: a plaster, a friend, or a night in bed.
    bruise: (much) => worse('bruised', much),
    // A friend rubbed him foamy again.
    foam: grow,
    heal: (much) => worse('bruised', -much),
    // A whole night of it. Nobody wakes up fed or washed, though.
    sleep() {
      troubles.bruised = troubles.cold = 0
      said.delete('bruised')
      said.delete('cold')
      grow(1)
    },
    // What started to bother him since the last time somebody asked: 'hungry', 'dirty', 'cold' or 'bruised'.
    news() {
      const some = news
      news = []
      return some
    },
    save() {
      const { loaded, ...stay } = troubles
      return { left, ...stay }
    },
  }
}
