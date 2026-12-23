// Finds the way through a house: around the furniture, through the doors and up the stairs. No graphics.

const CELL = 0.2 // meters between two spots worth standing on
const CLIMB = 0.35 // how much higher or lower the next spot can be
const STOREY = 1.5 // spots this far apart in height are different spots
const AROUND = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]]

// from: { x, z, y } to start looking. wide: how much room somebody likes to have on every side. least: how little they can squeeze through.
// keepOut: rooms they never go to.
export function createPaths(house, { from, wide, least, keepOut = [] }) {
  const spots = []
  const byKey = new Map()
  const keyOf = (i, j, y) => ((i + 500) * 1000 + j + 500) * 20 + Math.round(y / STOREY) + 5
  // What's in the way around one square meter, at one height.
  const nearby = new Map()
  const blocks = (x, z, y) => {
    const [tileX, tileZ, level] = [Math.floor(x), Math.floor(z), Math.round(y * 5) / 5]
    const key = `${tileX} ${tileZ} ${level}`
    if (!nearby.has(key)) nearby.set(key, house.blocks(level).filter((it) => it.maxX > tileX - 1 && it.minX < tileX + 2 && it.maxZ > tileZ - 1 && it.minZ < tileZ + 2))
    return nearby.get(key)
  }
  const roomAround = (x, z, y) => blocks(x, z, y).reduce((room, it) => Math.min(room, Math.hypot(Math.max(it.minX - x, 0, x - it.maxX), Math.max(it.minZ - z, 0, z - it.maxZ))), wide)

  function visit(i, j, was) {
    const [x, z] = [i * CELL, j * CELL]
    const y = house.ground(x, z, was)
    if (Math.abs(y - was) > CLIMB) return null
    const key = keyOf(i, j, y)
    if (byKey.has(key)) return byKey.get(key)
    const name = house.roomAt(x, z, y)
    const room = name && !keepOut.includes(name) ? roomAround(x, z, y) : 0
    const spot = room >= least ? { i, j, x, y, z, room, next: [], index: spots.length } : null
    byKey.set(key, spot)
    if (spot) spots.push(spot)
    return spot
  }
  visit(Math.round(from.x / CELL), Math.round(from.z / CELL), from.y ?? 0)
  for (const spot of spots) {
    for (const [di, dj, far] of AROUND) {
      const other = visit(spot.i + di, spot.j + dj, spot.y)
      if (!other || (di && dj && !(visit(spot.i + di, spot.j, spot.y) && visit(spot.i, spot.j + dj, spot.y)))) continue // no cutting corners
      spot.next.push([other, far * CELL * (1 + 2.5 * (1 - other.room / wide))]) // rather through the middle
    }
  }

  // The spot nearest to somewhere, or null if nobody can stand around there.
  function near({ x, z, y }) {
    const [i, j] = [Math.round(x / CELL), Math.round(z / CELL)]
    const here = byKey.get(keyOf(i, j, y))
    if (here) return here
    let best = null
    for (let di = -2; di <= 2; di++) {
      for (let dj = -2; dj <= 2; dj++) {
        for (const up of [0, 0.4, -0.4]) {
          const spot = byKey.get(keyOf(i + di, j + dj, y + up))
          if (spot && Math.abs(spot.y - y) < 1 && (!best || Math.hypot(spot.x - x, spot.z - z) < Math.hypot(best.x - x, best.z - z))) best = spot
        }
      }
    }
    return best
  }

  // How far it is from every spot to this one. The way there is always downhill.
  function distancesTo(goal) {
    const far = new Float64Array(spots.length).fill(Infinity)
    const start = near(goal)
    if (!start) throw new Error(`Nobody can stand at ${goal.x}, ${goal.z}`)
    far[start.index] = 0
    const heap = [[0, start]]
    const less = (a, b) => heap[a][0] < heap[b][0]
    const swap = (a, b) => ([heap[a], heap[b]] = [heap[b], heap[a]])
    while (heap.length) {
      const [now, spot] = heap[0]
      const last = heap.pop()
      if (heap.length) {
        heap[0] = last
        for (let at = 0; ;) {
          let small = at
          for (const child of [at * 2 + 1, at * 2 + 2]) if (child < heap.length && less(child, small)) small = child
          if (small === at) break
          swap(at, small)
          at = small
        }
      }
      if (now > far[spot.index]) continue
      for (const [other, cost] of spot.next) {
        const total = now + cost
        if (total >= far[other.index]) continue
        far[other.index] = total
        heap.push([total, other])
        for (let at = heap.length - 1; at && less(at, (at - 1) >> 1); at = (at - 1) >> 1) swap(at, (at - 1) >> 1)
      }
    }
    return far
  }
  const known = new Map() // by where they lead

  return {
    spots, near,
    // Where to head for on the way to a goal, a few steps ahead, or the goal itself once it's close.
    ahead(from, goal, steps = 3) {
      const name = `${goal.x} ${goal.y} ${goal.z}`
      if (!known.has(name)) known.set(name, distancesTo(goal))
      const far = known.get(name)
      let spot = near(from)
      if (!spot) return null
      for (let step = 0; step < steps; step++) {
        if (far[spot.index] < CELL * 1.5) return goal
        spot = spot.next.reduce((best, [other]) => (far[other.index] < far[best.index] ? other : best), spot)
      }
      return spot
    },
  }
}
