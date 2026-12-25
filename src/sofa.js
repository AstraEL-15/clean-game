// The rules of carrying a sofa. She's as long as two people, and she's soft: her ends go where the two of them walk, so there's no door she can't get through. No graphics.

export const LONG = 1.9 // meters between her two ends
const ARMS = 0.85 // from the middle of somebody to the end they hold
const TUGS = 0.25 // meters too far apart, and she pulls
const TIPS = 1 // and this far, she tips over
const ALONE = { load: 0.9, pace: 0.45 }
const SHARED = { load: 0.35, pace: 0.85 }
const CRUMB = 0.06 // meters between two spots of the way behind her

const between = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
// From p a bit of the way to q.
const towards = (p, q, far) => {
  const whole = between(p, q)
  return whole < 1e-6 ? [...p] : [p[0] + ((q[0] - p[0]) / whole) * far, p[1] + ((q[1] - p[1]) / whole) * far]
}
const isSpot = (it) => Array.isArray(it) && it.length === 2 && it.every(Number.isFinite)

// Whether there's room for a bit of sofa on the ground floor of a house. She doesn't mind furniture, she's furniture herself.
export function opens(house) {
  const walls = house.blocks(0).filter(({ top }) => top > 1.9)
  return (x, z) => !walls.some(({ minX, maxX, minZ, maxZ }) => x > minX && x < maxX && z > minZ && z < maxZ)
}

// open(x, z): whether there's no wall there, for her middle. lies: { a, b }, where her ends are when nobody ever touched her, each [x, z]. goal: { x, z, radius }. saved: what save() gave last time.
export function createSofa({ lies, goal, saved, open = () => true }) {
  const good = isSpot(saved?.a) && isSpot(saved?.b) && Math.abs(between(saved.a, saved.b) - LONG) < 0.6
  const ends = [good ? saved.a : lies.a, good ? saved.b : lies.b].map((at) => ({ at: [...at], by: null, from: null }))
  let way = null // where the end he drags went, the oldest spot first, as long as only one of them has her
  let target = goal
  let middle = halfway()
  let there = inGoal()

  function inGoal() {
    return Boolean(target) && ends.every(({ at }) => between(at, [target.x, target.z]) <= target.radius)
  }
  function halfway() {
    return [(ends[0].at[0] + ends[1].at[0]) / 2, (ends[0].at[1] + ends[1].at[1]) / 2]
  }
  // Her middle wants to hang straight between her ends, but it can't go through a wall. It slides along until there's a way.
  function sags() {
    const to = halfway()
    for (let i = 0; i < 12 && between(middle, to) > 1e-3; i++) {
      const next = towards(middle, to, Math.min(0.05, between(middle, to)))
      const ways = [next, [next[0], middle[1]], [middle[0], next[1]]].filter((spot) => between(spot, middle) > 1e-3 && open(...spot))
      if (!ways.length) break
      middle = ways[0]
    }
    if (ends.some(({ at }) => between(at, middle) > LONG)) middle = to // she's soft, not made of rope
  }
  const endOf = (who) => ends.findIndex(({ by }) => by === who)
  const held = () => ends.filter(({ by }) => by !== null).length
  // Everything straight again, as long as she should be.
  function straighten() {
    const [a, b] = ends
    middle = halfway()
    a.at = between(a.at, b.at) > 0.05 ? towards(middle, a.at, LONG / 2) : [middle[0] - LONG / 2, middle[1]]
    b.at = [2 * middle[0] - a.at[0], 2 * middle[1] - a.at[1]]
  }
  function drop(end) {
    end.by = end.from = null
    way = null
  }
  // The other end comes along behind, exactly where the first one went.
  function follows(front, back) {
    way ??= [[...back.at], [...front.at]]
    if (between(way.at(-1), front.at) > CRUMB) way.push([...front.at])
    let long = between(way.at(-1), front.at)
    let half = null
    for (let i = way.length - 1; i > 0; i--) {
      const piece = between(way[i], way[i - 1])
      if (!half && long + piece >= LONG / 2) half = middle = towards(way[i], way[i - 1], LONG / 2 - long)
      if (long + piece >= LONG) {
        back.at = towards(way[i], way[i - 1], LONG - long)
        way.splice(0, i - 1, back.at)
        way.splice(1, 1)
        return
      }
      long += piece
    }
  }

  return {
    // end: 0 or 1. False if somebody has it already, or if he has the other one.
    take(who, end) {
      if (!ends[end] || ends[end].by !== null || endOf(who) >= 0) return false
      ends[end].by = who
      way = null
      return true
    },
    letGo(who) {
      const end = ends[endOf(who)]
      if (!end) return false
      drop(end)
      return true
    },
    // Where somebody who carries her stands.
    at(who, x, z) {
      const end = ends[endOf(who)]
      if (end) end.from = [x, z]
    },
    // decides: whether this is the computer that says when she tips and when she's there.
    pass(dt, { decides = true } = {}) {
      const events = []
      const [a, b] = ends
      for (const [end, other] of [[a, b], [b, a]]) {
        if (!end.from) continue
        // She's right in front of whoever holds her, on the side where the rest of her is.
        const hands = towards(end.from, other.from ?? other.at, ARMS)
        const near = 1 - Math.exp(-14 * dt)
        end.at = [end.at[0] + (hands[0] - end.at[0]) * near, end.at[1] + (hands[1] - end.at[1]) * near]
      }
      // Somebody nobody ever sees walk only hangs on, and gets pulled along.
      const hangs = ends.filter(({ by, from }) => by !== null && !from)
      const one = held() === 1 ? ends.find(({ by }) => by !== null) : hangs.length === 1 ? ends.find((end) => end !== hangs[0]) : null
      if (one?.from) follows(one, one === a ? b : a)
      else sags()
      if (!decides) return events
      if (held() === 2 && between(a.at, b.at) > LONG + TIPS) {
        this.tip()
        events.push({ type: 'tips' })
      }
      const now = inGoal()
      if (now && !there) events.push({ type: 'arrives' })
      there = now
      return events
    },
    // Nobody has her anymore, and she lands in one piece.
    tip() {
      ends.forEach(drop)
      straighten()
    },
    // Which way she pulls somebody, and how hard: 0 is not at all, 1 is just before she tips.
    tugs(who) {
      const mine = ends[endOf(who)]
      const hard = mine && held() === 2 ? Math.min(1, Math.max(0, (between(ends[0].at, ends[1].at) - LONG - TUGS) / (TIPS - TUGS))) : 0
      if (!hard) return { x: 0, z: 0, hard: 0 }
      const other = ends[1 - endOf(who)]
      const [x, z] = towards([0, 0], [other.at[0] - mine.at[0], other.at[1] - mine.at[1]], 1)
      return { x, z, hard }
    },
    holds: (who) => (endOf(who) < 0 ? null : endOf(who)),
    by: (end) => ends[end].by,
    carried: held,
    // How much of his soap it squashes, and how fast he still walks.
    load: (who) => (endOf(who) < 0 ? 0 : held() === 2 ? SHARED.load : ALONE.load),
    pace: (who) => (endOf(who) < 0 ? 1 : held() === 2 ? SHARED.pace : ALONE.pace),
    now: () => ({ a: [...ends[0].at], b: [...ends[1].at], middle: [...middle] }),
    // Where somebody else's computer says she is.
    put({ a, b }) {
      if (!isSpot(a) || !isSpot(b)) return
      ends[0].at = [...a]
      ends[1].at = [...b]
      middle = halfway()
      way = null
      there = inGoal()
    },
    aim(at) {
      target = at
      there = inGoal()
    },
    save: () => Object.fromEntries(Object.entries({ a: ends[0].at, b: ends[1].at }).map(([name, at]) => [name, at.map((value) => Math.round(value * 100) / 100)])),
  }
}
