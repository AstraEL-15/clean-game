// When Clean sways, tumbles and goes limp, and what gets him up again. What that looks like is up to flop.js. No graphics.

export const TUMBLES_FROM = 3.4 // meters he can drop without a scratch. That's over any railing in town
const SWAYS_UNDER = 0.55 // of a whole piece of soap
const RUBS = 2.4 // seconds a friend needs to get him foamy again
const FADES = 2.2 // how much slower that goes away again
const RISING = 0.8 // seconds it takes to get up
const GRACE = 9 // seconds after that before he can go limp again, however empty he is
const share = (value) => Math.min(1, Math.max(0, value))

// How badly he sways, from 0 to 1, with this much soap left.
export const unsteady = (left) => share((SWAYS_UNDER - left) / SWAYS_UNDER) ** 1.3

// He tries to stay up. roll: how far he hangs to one side, in radians. push: how fast his feet go that way, in meters per second.
export function createBalance(random = Math.random) {
  let time = 0
  let roll = 0
  let speed = 0
  let lurches = 3
  return {
    // off: see unsteady(). moving: 0 standing still, 1 walking, more if he runs.
    pass(dt, { off, moving }) {
      time += dt
      if (!off) {
        roll *= Math.exp(-6 * dt)
        speed = 0
        return { roll: Math.abs(roll) < 1e-4 ? (roll = 0) : roll, push: 0 }
      }
      const goes = 0.35 + 0.65 * Math.min(1.3, moving)
      const wants = off * goes * (0.075 * Math.sin(time * 1.7) + 0.05 * Math.sin(time * 2.9 + 1))
      // Every now and then his feet have a better idea.
      if ((lurches -= dt * goes) < 0) {
        lurches = 2.5 + 5 * random() * (1.4 - off)
        speed += (random() < 0.5 ? -1 : 1) * 0.55 * off
      }
      speed += ((wants - roll) * 30 - speed * 5.5) * dt
      roll = Math.min(0.28, Math.max(-0.28, roll + speed * dt))
      return { roll, push: roll * 4.2 * off * Math.min(1, moving) }
    },
  }
}

export function createLimp() {
  let state = 'up' // then 'tumbles' after a fall, 'limp', 'rises', and up again
  let left = 0 // seconds of tumbling or rising to go
  let joking = false // he did it on purpose
  let foamy = 0 // how far a friend got with rubbing him
  let grace = 0
  const rise = () => {
    state = 'rises'
    left = RISING
    foamy = 0
    joking = false
  }
  return {
    // He fell this far. Says how much that bruises him.
    falls(meters) {
      if (meters <= TUMBLES_FROM) return 0
      const over = meters - TUMBLES_FROM
      if (state !== 'limp') {
        state = 'tumbles'
        left = Math.min(3.2, 1.4 + over * 0.22)
      }
      return Math.min(0.6, 0.15 + over * 0.1)
    },
    // On purpose, because it's funny.
    flops() {
      if (state !== 'up') return false
      state = 'limp'
      joking = true
      return true
    },
    // And up again. False if it isn't up to him.
    stands() {
      if (state !== 'limp' || !joking) return false
      rise()
      return true
    },
    // left: how much soap there is, from 0 to 1. deep: he's in the Drain. rubbed: a friend is at it right now.
    // Says what happened: { type: 'limp', 'revived' or 'up' }.
    pass(dt, { left: soap, deep = false, rubbed = false }) {
      const news = []
      grace = Math.max(0, grace - dt)
      if (state === 'tumbles' || state === 'rises') {
        if ((left -= dt) <= 0) {
          if (state === 'tumbles') rise()
          else {
            state = 'up'
            news.push({ type: 'up' })
          }
        }
        return news
      }
      if (state === 'up') {
        if (deep && soap <= 0 && !grace) {
          state = 'limp'
          news.push({ type: 'limp' })
        }
        return news
      }
      foamy = share(foamy + (rubbed ? dt / RUBS : -dt / (RUBS * FADES)))
      if (foamy >= 1) {
        grace = GRACE
        news.push({ type: 'revived' })
        rise()
      } else if (!joking && !deep) rise() // out of there, everybody can stand
      return news
    },
    reset() {
      state = 'up'
      left = foamy = grace = 0
      joking = false
    },
    get state() { return state },
    get limp() { return state === 'limp' },
    // Whether physics has him.
    get down() { return state === 'limp' || state === 'tumbles' },
    get joking() { return joking },
    get foamy() { return foamy },
  }
}
