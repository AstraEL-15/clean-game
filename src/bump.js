// Bumping into things. Plain numbers, no graphics.
const clamp = (value, low, high) => Math.min(high, Math.max(low, value))

// Pushes someone round out of every box they're in. body: { x, z }. radius: how round.
export function pushOut(body, boxes, radius) {
  for (const c of boxes) {
    const x = clamp(body.x, c.minX, c.maxX)
    const z = clamp(body.z, c.minZ, c.maxZ)
    const dx = body.x - x
    const dz = body.z - z
    const d = Math.hypot(dx, dz)
    if (d >= radius) continue
    if (d > 0.0001) {
      body.x = x + (dx / d) * radius
      body.z = z + (dz / d) * radius
    } else {
      const ways = [[c.minX - radius, null], [c.maxX + radius, null], [null, c.minZ - radius], [null, c.maxZ + radius]]
      const [nx, nz] = ways.sort((a, b) => Math.abs((a[0] ?? a[1]) - (a[0] === null ? body.z : body.x)) - Math.abs((b[0] ?? b[1]) - (b[0] === null ? body.z : body.x)))[0]
      body.x = nx ?? body.x
      body.z = nz ?? body.z
    }
  }
  return body
}

// Whether somebody that round can go straight from one spot to another.
export function clearWay(from, to, boxes, radius) {
  const [dx, dz] = [to.x - from.x, to.z - from.z]
  return !boxes.some(({ minX, maxX, minZ, maxZ }) => {
    let [enter, leave] = [0, 1]
    for (const [at, d, low, high] of [[from.x, dx, minX - radius, maxX + radius], [from.z, dz, minZ - radius, maxZ + radius]]) {
      if (Math.abs(d) < 1e-9) {
        if (at <= low || at >= high) return false
        continue
      }
      const [one, other] = [(low - at) / d, (high - at) / d]
      enter = Math.max(enter, Math.min(one, other))
      leave = Math.min(leave, Math.max(one, other))
    }
    return enter < leave
  })
}
