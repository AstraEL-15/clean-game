// Pulp Friction, who can't stop slicing: when he starts, what lands where, and what stops him. No graphics.

const AFTER = 'slasher' // whose first job has to be paid before he opens his stall
const EVERY = 0.8 // seconds between two slices
const PANICS = { below: 0.3, every: 0.56 } // and with this little health left
const FLIES = 0.7 // seconds a slice is in the air
const LOOKS = 5 // how many spots he considers before he picks the cleanest one
const WIPED = 0.0175 // how much of his health a square meter of clean stall is
const DIZZY = 2 // times that while he sees stars
const BONKED = 0.06 // and a coconut on his head
const STARS = 7.5 // seconds he sees them, after that
const SWAMPED = 0.85 // how much of his stall is under fruit when Clean has to start over
export const PRIZE = 60 // dollars, for whoever gets him to stop
const FRUIT = ['melon', 'orange', 'kiwi', 'berry', 'pineapple']

// Everything his fruit can land on, seen by somebody who stands in front of it.
export const STALL = [
  { id: 'stall counter', width: 4.6, height: 0.86, mess: 'dust', up: 0.95, fine: 40, deep: 1.5, dirt: () => 0 },
  { id: 'stall street', width: 4.8, height: 2.5, mess: 'grime', fine: 40, deep: 1.5, dirt: () => 0 },
]
const [COUNTER, STREET] = STALL
// How far a splat reaches, in meters.
const SPLATS = { [COUNTER.id]: 0.23, [STREET.id]: 0.42 }

// How much of a splat is at a spot, when it landed around the middle: a blot with a few arms, as thick as it gets.
export function pulpAt([x, y], [mx, my], reach) {
  const far = Math.hypot(x - mx, y - my) / reach
  if (far >= 1) return 0
  const [way, seed] = [Math.atan2(y - my, x - mx), mx * 31 + my * 17]
  const arms = 5 + (Math.floor(seed) % 4)
  const rim = 0.74 + 0.14 * Math.sin(way * arms + seed) + 0.12 * Math.sin(way * 3 - seed * 2.3)
  return Math.max(0, Math.min(1, (rim - far) * 7)) * 1.5
}

// was: what save() gave last time. random: a number from 0 up to 1.
export function createBoss(was, random = Math.random) {
  let tried = was?.tried === true || was?.beaten === true
  let state = was?.beaten === true ? 'beaten' : 'waits'
  let health = state === 'beaten' ? 0 : 1
  let next = 0 // seconds until the next slice
  let slices = 0
  let dizzy = 0 // seconds until he's himself again
  let flying = [] // { surface, spot, fruit, left }

  // The cleanest of a few spots. dirtAt: how much is there already.
  function aim(dirtAt) {
    const { id, width, height } = slices % 3 ? STREET : COUNTER
    const spots = Array.from({ length: LOOKS }, () => [random() * width, random() * height])
    return { surface: id, spot: spots.reduce((best, spot) => (dirtAt(id, ...spot) < dirtAt(id, ...best) ? spot : best)) }
  }

  const panics = () => health > 0 && health < PANICS.below

  // Back to how it was before anybody said anything.
  function start() {
    state = 'waits'
    health = 1
    slices = 0
    flying = []
  }

  function hurt(amount, { tell, rinse, win }) {
    health = Math.max(0, health - amount)
    if (health) return
    state = 'beaten'
    flying = []
    rinse()
    win()
    tell({ type: 'beaten', amount: PRIZE })
  }

  return {
    look: (jobs, covered) => (jobs[AFTER] === 'done' ? { state, health, covered, panics: panics(), tried } : null),
    // Clean says he's ready. Says whether that's news.
    fight() {
      if (state !== 'waits') return false
      state = 'frenzy'
      tried = true
      next = 0
      return true
    },
    retreat({ rinse }) {
      if (state !== 'frenzy' && state !== 'stunned') return false
      start()
      rinse()
      return true
    },
    // Half a fight isn't worth remembering.
    save: () => ({ tried, beaten: state === 'beaten' }),
    // Clean got this many square meters of fruit off his stall.
    wiped(amount, stall) {
      if (amount > 0 && (state === 'frenzy' || state === 'stunned')) hurt(amount * WIPED * (state === 'stunned' ? DIZZY : 1), stall)
    },
    bonk(stall) {
      if (state !== 'frenzy') return false
      state = 'stunned'
      dizzy = STARS
      stall.tell({ type: 'stunned' })
      hurt(BONKED, stall)
      return true
    },
    // Time goes by. tell: what everybody sees. splat(surface, spot, reach): something lands.
    // covered(): how much of the stall is under fruit. rinse(): it's all gone. led: what he slices is decided at another computer.
    pass(dt, { dirtAt, splat, tell, covered, rinse }, led = false) {
      if (state === 'stunned' && (dizzy -= dt) <= 0) {
        state = 'frenzy'
        next = 0.6
        tell({ type: 'recovers' })
      }
      if (state === 'frenzy' && !led && (next -= dt) <= 0) {
        next += panics() ? PANICS.every : EVERY
        const slice = { ...aim(dirtAt), fruit: FRUIT[slices++ % FRUIT.length] }
        flying.push({ slice, left: FLIES })
        tell({ type: 'sliced', ...slice, flies: FLIES })
      }
      for (const each of flying) {
        if ((each.left -= dt) > 0) continue
        splat(each.slice.surface, each.slice.spot, SPLATS[each.slice.surface])
        tell({ type: 'splat', ...each.slice })
      }
      flying = flying.filter(({ left }) => left > 0)
      if (state === 'waits' || state === 'beaten' || led || covered() < SWAMPED) return
      this.swamp({ rinse, tell })
    },
    // For whatever was decided somewhere else.
    slice(slice, { tell }) {
      flying.push({ slice, left: FLIES })
      tell({ type: 'sliced', ...slice, flies: FLIES })
    },
    // How the fight goes, and how it goes according to somebody else.
    how: () => ({ state, health, dizzy }),
    now: (is) => void (['waits', 'frenzy', 'stunned'].includes(is.state) && state !== 'beaten' && ([state, health, dizzy] = [is.state, is.health, is.dizzy])),
    swamp({ rinse, tell }) {
      start()
      rinse()
      tell({ type: 'swamped' })
    },
    beat: (stall) => void (state !== 'beaten' && state !== 'waits' && hurt(1, stall)),
  }
}
