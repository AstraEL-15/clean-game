// Something long and stretchy, with one end stuck and somebody walking off with the other. It's always pulled tight. No graphics.

const SLACK = 0.05 // meters it stays away from corners
const NEAR = 4 // meters: a corner farther off than this isn't the one he just walked around
const TOO_STEEP = 0.4 // meters: any more up or down than this, and it lies on the stairs instead

// from: where it's stuck, { x, y, z }. blocks(y): what's in the way for somebody standing at that height, as boxes from above.
export function createLeash(from, blocks) {
  const start = { ...from }
  let corners = [start] // where it bends, from the stuck end on
  let end = { ...from }

  // Whether you could pull it straight between two spots.
  function clear(a, b) {
    if (Math.abs(a.y - b.y) > TOO_STEEP) return false
    const [dx, dz] = [b.x - a.x, b.z - a.z]
    return !blocks(b.y).some(({ minX, maxX, minZ, maxZ }) => {
      let [enter, leave] = [0, 1]
      for (const [at, d, low, high] of [[a.x, dx, minX - SLACK, maxX + SLACK], [a.z, dz, minZ - SLACK, maxZ + SLACK]]) {
        if (Math.abs(d) < 1e-9) {
          if (at <= low || at >= high) return false
          continue
        }
        const [one, other] = [(low - at) / d, (high - at) / d]
        enter = Math.max(enter, Math.min(one, other))
        leave = Math.min(leave, Math.max(one, other))
      }
      return enter < leave - 1e-6
    })
  }
  // Where it would bend around whatever is in between. The corner of that thing, or else the last spot that was fine.
  function bend(a, b, fine) {
    const spots = blocks(b.y).flatMap(({ minX, maxX, minZ, maxZ }) => [minX - SLACK - 0.01, maxX + SLACK + 0.01].flatMap((x) => [minZ - SLACK - 0.01, maxZ + SLACK + 0.01].map((z) => ({ x, y: b.y, z }))))
    const longer = (spot) => apart(a, spot) + apart(spot, b)
    return spots.filter((spot) => apart(spot, fine) < NEAR && longer(spot) < longer(fine) && clear(a, spot) && clear(spot, b)).sort((one, other) => longer(one) - longer(other))[0] ?? fine
  }
  const apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)

  return {
    // The loose end is here now.
    pull({ x, y, z }) {
      const now = { x, y, z }
      if (!clear(corners.at(-1), now) && apart(corners.at(-1), end) > 0.02) corners.push(bend(corners.at(-1), now, end))
      while (corners.length > 1 && clear(corners.at(-2), now)) corners.pop()
      end = now
    },
    length: () => [...corners.slice(1), end].reduce((sum, point, i) => sum + apart(corners[i], point), 0),
    points: () => [...corners, end],
    // The same as a row of spots, all the same way apart.
    spread(count, out = Array.from({ length: count }, () => ({ x: 0, y: 0, z: 0 }))) {
      const points = this.points()
      const gap = this.length() / (count - 1)
      let [at, passed] = [0, 0]
      for (let i = 0; i < count; i++) {
        while (at < points.length - 2 && passed + apart(points[at], points[at + 1]) < gap * i) passed += apart(points[at], points[++at])
        const [a, b] = [points[at], points[at + 1]]
        const k = Math.min(1, (gap * i - passed) / (apart(a, b) || 1))
        out[i].x = a.x + (b.x - a.x) * k
        out[i].y = a.y + (b.y - a.y) * k
        out[i].z = a.z + (b.z - a.z) * k
      }
      return out
    },
  }
}
