// A sofa that can bend around a corner. Her long parts are bent point by point, and everything on them comes along in one piece.
import * as THREE from 'three'

const ROUND = 3 // steps around every edge
const ALONG = 14 // and along her, or she'd bend like a ruler

// A box with round edges, with enough points along x to bend it.
export function longBox(w, h, d, radius) {
  const steps = [ALONG + ROUND * 2, ROUND * 2 + 1, ROUND * 2 + 1]
  const geometry = new THREE.BoxGeometry(1, 1, 1, ...steps)
  const { position, normal, uv } = geometry.attributes
  const size = [w, h, d]
  const at = [0, 0, 0]
  const way = new THREE.Vector3()
  for (let i = 0; i < position.count; i++) {
    const out = [position.getX(i), position.getY(i), position.getZ(i)].map((value, axis) => {
      const step = Math.round((value + 0.5) * steps[axis])
      const flat = size[axis] / 2 - radius
      const last = steps[axis] - ROUND
      if (step <= ROUND) return (at[axis] = -flat), step / ROUND - 1
      if (step >= last) return (at[axis] = flat), (step - last) / ROUND
      at[axis] = -flat + (2 * flat * (step - ROUND)) / (last - ROUND)
      return 0
    })
    way.set(...out).normalize()
    position.setXYZ(i, at[0] + way.x * radius, at[1] + way.y * radius, at[2] + way.z * radius)
    const [side, top] = [Math.abs(normal.getX(i)) > 0.5, Math.abs(normal.getY(i)) > 0.5]
    normal.setXYZ(i, way.x, way.y, way.z)
    uv.setXY(i, (side ? position.getZ(i) / d : position.getX(i) / w) + 0.5, (top ? position.getZ(i) / d : position.getY(i) / h) + 0.5)
  }
  return geometry
}

// long: her long parts, as meshes. along: everything that sits on them.
export function createBend(long, along) {
  const soft = long.map(({ geometry, position }) => ({
    geometry, off: position.clone(), points: geometry.attributes.position.array.slice(), ways: geometry.attributes.normal.array.slice(),
  }))
  const firm = along.map((part) => {
    part.rotation.order = 'YXZ'
    return { part, at: part.position.clone(), turn: part.rotation.y }
  })
  let was = [0, 0, 0]
  const spot = { x: 0, z: 0, tx: 1, tz: 0 }
  // Where something at x along her and z in front of her ends up. half: from her middle to where she's held. mx, mz: how far off her middle is.
  function bent(x, z, half, straight, mx, mz) {
    const t = (x / half + 1) / 2
    const k = 2 * t * (1 - t) * 2
    const [px, pz] = [(2 * t - 1) * straight + k * mx, k * mz]
    let [tx, tz] = [2 * straight + 4 * (1 - 2 * t) * mx, 4 * (1 - 2 * t) * mz]
    const size = Math.hypot(tx, tz) || 1
    tx /= size
    tz /= size
    return Object.assign(spot, { x: px - tz * z, z: pz + tx * z, tx, tz })
  }
  // straight: half of how far her ends are apart now.
  return function bend(half, straight, mx, mz) {
    const now = [straight, mx, mz]
    if (now.every((value, i) => Math.abs(value - was[i]) < 0.002)) return
    was = now
    for (const { geometry, off, points, ways } of soft) {
      const { position, normal } = geometry.attributes
      for (let i = 0; i < points.length; i += 3) {
        const { x, z, tx, tz } = bent(points[i] + off.x, points[i + 2] + off.z, half, straight, mx, mz)
        position.array[i] = x - off.x
        position.array[i + 2] = z - off.z
        normal.array[i] = ways[i] * tx - ways[i + 2] * tz
        normal.array[i + 2] = ways[i] * tz + ways[i + 2] * tx
      }
      position.needsUpdate = normal.needsUpdate = true
    }
    for (const { part, at, turn } of firm) {
      const { x, z, tx, tz } = bent(at.x, at.z, half, straight, mx, mz)
      part.position.x = x
      part.position.z = z
      part.rotation.y = turn - Math.atan2(tz, tx)
    }
  }
}
