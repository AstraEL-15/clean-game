// How something flat gets about: it lies, it scoots, it slides, and it jumps out of its skin.
import { clamp, ease, smooth } from './look.js'

const ROUND = 0.42 // how far his middle stays away from everything
const turned = (a) => Math.atan2(Math.sin(a), Math.cos(a)) // the short way around

// fish: from createFlounder(). bounds: where he may go. solids: what he goes around. onBump(speed): he hit something.
export function createScoot(fish, { bounds, solids, onBump = () => {} }) {
  const { at } = fish
  const { minX, maxX, minZ, maxZ } = bounds
  let [vx, vz] = [0, 0]
  let goal = null // { x, z, speed, yaw, then } while he's on his way somewhere
  let up = 0 // what he's trying to be: 0 flat, 1 standing
  let rise = 0
  let hop = null // { t, long, high, turns }
  let watching = null // who he faces while he's standing
  let heading = 0

  function bump(axis, side) {
    if (axis === 'x' ? vx * side < 0 : vz * side < 0) return
    onBump(Math.abs(axis === 'x' ? vx : vz))
    axis === 'x' ? (vx *= -0.55) : (vz *= -0.55)
  }
  return {
    get speed() { return Math.hypot(vx, vz) },
    get going() { return Boolean(goal) },
    get flying() { return Boolean(hop) },
    get still() { return !goal && !hop && Math.hypot(vx, vz) < 0.05 },
    // Puts him down somewhere, as if he had always been there.
    put(x, z, yaw = 0) {
      Object.assign(at, { x, z, yaw })
      ;[vx, vz, goal, hop, up, rise, heading] = [0, 0, null, null, 0, 0, yaw]
      fish.stand(0)
      fish.leap(0, 0)
    },
    go: (x, z, { speed = 1.7, yaw = null, then } = {}) => (goal = { x, z, speed, yaw, then }),
    stop: () => (goal = null),
    // Something shoves him. He's wet, so he keeps going for a while.
    push(x, z, most = 4.2) {
      goal = null
      ;[vx, vz] = [vx + x, vz + z]
      const speed = Math.hypot(vx, vz)
      if (speed > most) [vx, vz] = [(vx * most) / speed, (vz * most) / speed]
    },
    jump: (high = 0.5, turns = 0, long = 0.6) => (hop = { t: 0, long, high, turns }),
    stand: (value) => (up = value ? 1 : 0),
    get up() { return rise },
    face: (spot) => (watching = spot),
    update(dt, { calm }) {
      if (goal) {
        const [dx, dz] = [goal.x - at.x, goal.z - at.z]
        const left = Math.hypot(dx, dz)
        const quick = Math.min(goal.speed, left * 5 + 0.12) / Math.max(left, 0.001)
        ;[vx, vz] = [ease(vx, dx * quick, 7, dt), ease(vz, dz * quick, 7, dt)]
        if (left < 0.05) {
          const { yaw, then } = goal
          ;[vx, vz, goal] = [0, 0, null]
          if (yaw !== null) heading = yaw
          then?.()
        }
      } else {
        const slow = Math.exp(-1.5 * dt)
        ;[vx, vz] = [vx * slow, vz * slow]
        if (Math.hypot(vx, vz) < 0.12) [vx, vz] = [0, 0]
      }
      at.x += vx * dt
      at.z += vz * dt
      if (at.x < minX + ROUND) (at.x = minX + ROUND, bump('x', -1))
      if (at.x > maxX - ROUND) (at.x = maxX - ROUND, bump('x', 1))
      if (at.z < minZ + ROUND) (at.z = minZ + ROUND, bump('z', -1))
      if (at.z > maxZ - ROUND) (at.z = maxZ - ROUND, bump('z', 1))
      for (const solid of solids) {
        const near = { x: clamp(at.x, solid.minX, solid.maxX), z: clamp(at.z, solid.minZ, solid.maxZ) }
        const [dx, dz] = [at.x - near.x, at.z - near.z]
        const off = Math.hypot(dx, dz)
        if (off >= ROUND) continue
        const [nx, nz] = off > 0.001 ? [dx / off, dz / off] : [0, 1]
        ;[at.x, at.z] = [near.x + nx * ROUND, near.z + nz * ROUND]
        const into = vx * nx + vz * nz
        if (into >= 0) continue
        onBump(-into)
        ;[vx, vz] = [vx - 1.5 * into * nx, vz - 1.5 * into * nz]
      }

      const speed = Math.hypot(vx, vz)
      if (up && watching) heading = Math.atan2(watching.x - at.x, watching.z - at.z)
      else if (speed > 0.2) heading = Math.atan2(-vx, -vz) // head first
      at.yaw += turned(heading - at.yaw) * (1 - Math.exp(-(up ? 7 : 9) * dt))
      rise = ease(rise, up, up ? 11 : 7, dt)
      if (Math.abs(rise - up) < 0.004) rise = up
      fish.stand(rise)
      fish.wriggling = goal ? clamp(speed / 1.3) : 0
      if (!hop) return
      hop.t += dt / hop.long
      const t = clamp(hop.t)
      fish.leap(hop.high * 4 * t * (1 - t), calm ? 0 : hop.turns * Math.PI * 2 * smooth(0, 1, t))
      if (hop.t < 1) return
      hop = null
      fish.leap(0, 0)
    },
  }
}
