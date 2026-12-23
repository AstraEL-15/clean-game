// Swimming: he goes wherever he looks, and the water never lets go of him all at once. Plain numbers, no graphics.
import { pushOut } from './bump.js'

export const BODY = { above: 0.2, below: 0.36, radius: 0.27 } // meters from his eyes. He's lying flat, more or less.
const PADDLE = 2.5 // meters a second
const KICK = 4 // the same, with his legs
const GRIPS = 3.4 // how quickly the water gets him going, and
const DRIFTS = 2.5 // how quickly it lets him stop
const CLIMBS = 0.34 // he glides over anything that's only this much in the way
const NEAR = 1 // how close to a doorway it starts helping him through
const LEEWAY = 0.24 // how far off he can be
const PULLS = 6

const clamp = (value, low, high) => Math.min(high, Math.max(low, value))
const ease = (value, target, rate, dt) => target + (value - target) * Math.exp(-rate * dt)

// house: see house.js. Everybody in here is { x, y, z, vx, vy, vz }, with y where the eyes are.
export function createWater({ rooms, solids, doors, roomAt }) {
  const over = (him, { minX, maxX, minZ, maxZ }) => Math.hypot(him.x - clamp(him.x, minX, maxX), him.z - clamp(him.z, minZ, maxZ)) < BODY.radius - 0.004
  const level = (him, { bottom = 0, top }) => bottom < him.y + BODY.above - 0.004 && top > him.y - BODY.below + 0.004

  // Whoever swims at a doorway, and only just misses it, gets a little help.
  function guide(him, h) {
    for (const { across, x, z, at, floor, width, height } of doors) {
      const [along, through, speed] = across === 'x' ? ['z', x - him.x, him.vx] : ['x', z - him.z, him.vz]
      if (Math.abs(through) > NEAR || Math.sign(through) !== Math.sign(speed) || Math.abs(speed) < 0.4) continue
      if (Math.abs(him[along] - at) > width / 2 + LEEWAY || him.y < floor - LEEWAY || him.y > floor + height + LEEWAY) continue
      const room = width / 2 - BODY.radius - 0.03
      him[along] = ease(him[along], clamp(him[along], at - room, at + room), PULLS, h)
      him.y = ease(him.y, clamp(him.y, floor + BODY.below + 0.03, floor + height - BODY.above - 0.03), PULLS, h)
    }
  }

  return {
    // walk: { x, z } like on dry land, up: 1 or -1, run, drag. look: { yaw, pitch }. Forward is wherever that points.
    step(him, { walk, look }, dt) {
      const [sin, cos] = [Math.sin(look.yaw), Math.cos(look.yaw)]
      const [level_, steep] = [Math.cos(look.pitch), Math.sin(look.pitch)]
      let x = walk.x * cos + walk.z * sin * level_
      let y = -walk.z * steep + (walk.up ?? 0)
      let z = -walk.x * sin + walk.z * cos * level_
      const length = Math.max(1, Math.hypot(x, y, z))
      const speed = (walk.run ? KICK : PADDLE) * (1 - (walk.drag ?? 0))
      const wants = Boolean(walk.x || walk.z || walk.up)
      ;[x, y, z] = [x, y, z].map((way) => (way / length) * speed)
      const steps = Math.max(1, Math.ceil(dt / 0.012))
      const h = dt / steps
      const rate = wants ? GRIPS : DRIFTS
      for (let i = 0; i < steps; i++) {
        him.vx = ease(him.vx, x, rate, h)
        him.vy = ease(him.vy, y, rate, h)
        him.vz = ease(him.vz, z, rate, h)
        guide(him, h)
        // Sideways first, then up or down.
        him.x += him.vx * h
        him.z += him.vz * h
        const beside = solids.filter((it) => level(him, it))
        const [wasX, wasZ] = [him.x, him.z]
        pushOut(him, beside, BODY.radius)
        const bumped = Math.hypot(him.x - wasX, him.z - wasZ) > 0.0005
        if (bumped && wants) {
          for (const it of beside) {
            if (Math.hypot(wasX - clamp(wasX, it.minX, it.maxX), wasZ - clamp(wasZ, it.minZ, it.maxZ)) >= BODY.radius) continue
            const lift = it.top - (him.y - BODY.below)
            const duck = him.y + BODY.above - (it.bottom ?? 0)
            if (lift < CLIMBS && y > -0.6) him.vy = Math.max(him.vy, 1.1)
            else if (duck < CLIMBS && y < 0.6) him.vy = Math.min(him.vy, -1.1)
          }
        }
        him.y += him.vy * h
        for (const it of solids) {
          if (!level(him, it) || !over(him, it)) continue
          const middle = ((it.bottom ?? 0) + it.top) / 2
          if (him.y > middle) him.y = it.top + BODY.below
          else him.y = (it.bottom ?? 0) - BODY.above
          him.vy *= 0.4
        }
        const room = rooms[roomAt(him.x, him.z, him.y)]
        if (!room) continue
        const { floor = 0 } = room
        him.y = clamp(him.y, floor + BODY.below, floor + room.tall - BODY.above)
      }
    },
    push(him, x, y, z) {
      him.vx += x
      him.vy += y
      him.vz += z
    },
  }
}
