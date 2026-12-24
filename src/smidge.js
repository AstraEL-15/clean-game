// The rules of Smidge, a living stain who helps when there's nobody else. He does what he's told, eats dirt until he's full, and leaves the last wipe to Clean. No graphics.

export const LEAVES = 0.9 // how clean something is when he stops: the good part isn't his
const NEAR = [1.1, 1.7] // how close he stays, in meters: not underfoot, and not lost
const FAST = 3.4 // meters per second, a bit more than Clean walks
const SLOWEST = 0.55 // of that, when he's full
const THERE = 0.16
const SCARED = 2.2 // meters from a sponge
const WARY = 0.35 // more than that, and he'd rather wait here
const CALM_AGAIN = 1.2 // seconds
const SWELLS = 0.85

const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

// at: { x, z }. saved: what save() gave.
export function createSmidge({ at, saved }) {
  const spot = { x: at.x, z: at.z }
  let full = Number.isFinite(saved?.full) ? Math.min(1, Math.max(0, saved.full)) : 0
  let doing = 'comes' // 'comes', 'holds', 'fetches' or 'cleans'
  let target = null
  let arrived = false
  let carries = null
  let scared = 0
  let flees = [1, 0]
  let seen = false // whether he has already screamed about this one
  let flat = false
  let pace = 0
  let turn = 0
  let news = []
  const say = (type, about) => news.push({ type, ...about })

  function walk(dt, to, way, stop = THERE) {
    const whole = far(spot, to)
    if (whole <= stop) return (pace = 0), true
    const next = way?.(spot, to) ?? to
    const left = next === to ? whole - stop : far(spot, next)
    const long = far(spot, next)
    pace = FAST * (1 - (1 - SLOWEST) * full) * (flat ? 0.7 : 1)
    const step = Math.min(left, pace * dt)
    if (long > 1e-6) {
      turn = Math.atan2(next.x - spot.x, next.z - spot.z)
      spot.x += ((next.x - spot.x) / long) * step
      spot.z += ((next.z - spot.z) / long) * step
    }
    return far(spot, to) <= stop + 1e-6
  }
  function notices() {
    if (!seen) say('panics')
    seen = true
  }
  function back() {
    doing = 'comes'
    target = null
    arrived = false
  }

  return {
    // what: 'comes', 'holds', 'fetches' or 'cleans'. it: { x, z, id, clean }. False if he won't.
    tell(what, it = null) {
      if (what === 'cleans' && (full >= 1 || (it.clean ?? 0) >= LEAVES)) return false
      if (what === 'fetches' && carries) return false
      doing = what
      target = it && { ...it }
      arrived = false
      return true
    },
    // boss: where Clean is. way(from, to): the next spot on the way there, or null for straight on. clean: how clean whatever he eats is by now.
    // sponges: where they are. door: whether he's right at one that's closed. Says what happened: { type, id }.
    pass(dt, { boss, way, clean = 0, sponges = [], door = false }) {
      news = news.filter(({ type }) => type === 'full')
      flat = door
      const sponge = sponges.find((each) => far(each, spot) < SCARED)
      if (sponge && !scared) notices()
      if (!sponges.some((each) => far(each, spot) < SCARED * 2)) seen = false
      if (sponge) scared = CALM_AGAIN
      if (scared > 0) {
        scared = Math.max(0, scared - dt)
        if (sponge) {
          const long = far(sponge, spot)
          flees = long ? [(spot.x - sponge.x) / long, (spot.z - sponge.z) / long] : [1, 0]
        }
        // He doesn't look back until he's well away.
        pace = scared > CALM_AGAIN - 0.45 ? FAST * 1.5 : 0
        if (pace) turn = Math.atan2(...flees)
        spot.x += flees[0] * pace * dt
        spot.z += flees[1] * pace * dt
        arrived = false
      } else if (doing === 'comes') {
        const closer = sponges.some((each) => far(each, spot) < SCARED + WARY && far(each, boss) < far(each, spot))
        if (closer) {
          pace = 0
          notices()
        }
        else if (far(spot, boss) > NEAR[1] || pace > 0) walk(dt, boss, way, NEAR[0])
      } else if (doing === 'fetches') {
        if (!carries) {
          if (walk(dt, target, way)) {
            carries = target.id
            say('picks up', { id: carries })
          }
        } else if (walk(dt, boss, way, NEAR[0])) {
          say('brings', { id: carries })
          carries = null
          back()
        }
      } else if (walk(dt, target, way)) {
        if (!arrived && doing === 'holds') say('there', { id: target.id })
        arrived = true
        if (doing === 'cleans' && clean >= LEAVES) {
          say('leaves the rest', { id: target.id })
          back()
        }
      }
      const some = news
      news = []
      return some
    },
    // Moves what he holds or eats: whatever he has a grip on can move, too.
    drag(x, z) {
      if (target) Object.assign(target, { x, z })
    },
    // much: how much of himself that fills, from 0 to 1.
    eats(much) {
      full = Math.min(1, full + much)
      if (full < 1) return
      say('full')
      if (doing === 'cleans') back()
    },
    // Says how much came out.
    wring() {
      const much = full
      full = 0
      return much
    },
    // Where he's put down, when he comes into a place.
    put({ x, z }) {
      Object.assign(spot, { x, z })
      carries = null
      back()
    },
    get at() { return spot },
    get turn() { return turn },
    get pace() { return pace },
    get doing() { return doing },
    get target() { return target },
    get carries() { return carries },
    // What he has his mouth on.
    get eating() { return doing === 'cleans' && arrived && !scared ? target.id : null },
    get scared() { return scared > 0 },
    get flat() { return flat },
    get full() { return full },
    get size() { return 1 + SWELLS * full },
    save: () => ({ full: Math.round(full * 100) / 100 }),
  }
}
