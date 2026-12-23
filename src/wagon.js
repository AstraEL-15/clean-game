// How a wagon rolls, slides, flies, floats and follows. Plain numbers, no graphics.
import { pushOut } from './bump.js'

const clamp = (value, low, high) => Math.min(high, Math.max(low, value))
const ease = (value, target, rate, dt) => target + (value - target) * Math.exp(-rate * dt)
// In meters and seconds. top: as fast as is fun. rope: how long her leash is. lost: how far behind she can get before she hops after him.
export const WAGON = { radius: 0.46, top: 13, rope: 1.45, lost: 4 }
const PULL = 14 // how hard a hill pulls. Twice as hard as in real life, because it's twice as fun
const PUSH = 7
const CRUISE = 5.6
const BACKWARDS = 1.6
const FALL = 11
const KICK = 2 // how suddenly the ground has to drop away before she takes off
const OFF = 0.27 // how much room he needs to get off

// ground(x, z): how high it is. solids(): boxes in the way. within(body): moves it back inside. water(x, z): how high the water is there, if any.
export function createWagon({ ground, solids, within, water }) {
  const wagon = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, heading: 0, mode: 'waits', afloat: false, flying: false }
  let climb = 0 // how fast the ground takes her up or down
  let air = 0 // seconds since she left the ground
  let leaving = false // he wants to get off
  let sore = 0 // seconds until the next bump counts
  let news = []

  const floorAt = (x, z) => Math.max(ground(x, z), water(x, z) - 0.1)
  const swims = (x, z) => ground(x, z) < water(x, z) - 0.14
  const free = (x, z, room) => {
    const [body, tub] = [pushOut({ x, z }, solids(), room), within({ x, z })]
    return Math.hypot(body.x - x, body.z - z) < 0.0001 && Math.hypot(tub.x - x, tub.z - z) < 0.0001
  }
  const settle = () => {
    wagon.vx = wagon.vy = wagon.vz = climb = air = 0
    wagon.flying = leaving = false
    wagon.y = floorAt(wagon.x, wagon.z)
    wagon.afloat = swims(wagon.x, wagon.z)
  }
  // The nearest dry spot beside her with room to stand on.
  function dry() {
    for (const far of [0.85, 1.15, 1.6, 2.1, 2.5]) for (const turn of [1, -1, 1.5, -1.5, 0.5, -0.5, 2, 0]) {
      const way = wagon.heading - (turn * Math.PI) / 2
      const [x, z] = [wagon.x - Math.sin(way) * far, wagon.z - Math.cos(way) * far]
      if (free(x, z, OFF + 0.01) && !swims(x, z) && ground(x, z) > water(x, z) - 0.04 && Math.abs(ground(x, z) - wagon.y) < 1.4) return { x, z }
    }
    return null
  }

  function roll(dt, { push = 0, look = wagon.heading }) {
    sore = Math.max(0, sore - dt)
    if (leaving && wagon.afloat) {
      leaving = false
      news.push({ what: 'wet' })
    }
    // She goes where you look.
    const fast = Math.hypot(wagon.vx, wagon.vz)
    const off = Math.atan2(Math.sin(look - wagon.heading), Math.cos(look - wagon.heading))
    wagon.heading += clamp(off, -1, 1) * Math.min(1, (3.6 - 0.1 * fast) * dt / Math.max(0.0001, Math.min(1, Math.abs(off)))) * (wagon.flying ? 0.4 : 1)
    const [fx, fz] = [-Math.sin(wagon.heading), -Math.cos(wagon.heading)]
    if (!wagon.flying) {
      let along = wagon.vx * fx + wagon.vz * fz
      let across = wagon.vx * -fz + wagon.vz * fx
      const step = 0.15
      const [gx, gz] = wagon.afloat ? [0, 0] : [(floorAt(wagon.x + step, wagon.z) - floorAt(wagon.x - step, wagon.z)) / (2 * step), (floorAt(wagon.x, wagon.z + step) - floorAt(wagon.x, wagon.z - step)) / (2 * step)]
      let hill = -PULL * clamp(gx * fx + gz * fz, -1, 1)
      if (push > 0) hill = Math.max(hill, -4.4) // he gets behind it
      if (push < 0 || leaving) hill = clamp(hill, -2, 1.5) // brakes
      const cruise = wagon.afloat ? 2.4 : CRUISE
      const want = leaving ? (along > 0 ? -12 : 12) : push > 0 ? PUSH * Math.max(0, 1 - along / cruise) : push < 0 ? (along > 0.2 ? -10 : -3 * Math.max(0, 1 + along / BACKWARDS)) : 0
      along += (want + hill) * dt
      const drag = ((wagon.afloat ? 1.2 * Math.abs(along) : 0.15) + 0.013 * along * along) * dt
      along = Math.abs(along) <= drag ? 0 : along - Math.sign(along) * drag
      across = (across - PULL * clamp(gx * -fz + gz * fx, -1, 1) * dt) * Math.exp(-(wagon.afloat ? 2 : 6.5) * dt)
      const quick = Math.hypot(along, across)
      if (quick > WAGON.top) [along, across] = [(along / quick) * WAGON.top, (across / quick) * WAGON.top]
      wagon.vx = fx * along - fz * across
      wagon.vz = fz * along + fx * across
    }
    const from = { x: wagon.x, z: wagon.z }
    wagon.x += wagon.vx * dt
    wagon.z += wagon.vz * dt
    // Houses bounce. The edge of the tub just sends her back down.
    const bounce = (soft) => {
      const [dx, dz] = [wagon.x - soft.x, wagon.z - soft.z]
      const long = Math.hypot(dx, dz)
      if (long < 1e-6) return
      const into = -(wagon.vx * dx + wagon.vz * dz) / long
      if (into <= 0) return
      const hard = !soft.edge && into > 1.6
      const back = into * (hard ? 1.5 : 1)
      wagon.vx += (dx / long) * back
      wagon.vz += (dz / long) * back
      if (hard && !sore) news.push({ what: 'bonk', hard: into })
      if (hard) sore = 0.45
    }
    const hit = { x: wagon.x, z: wagon.z }
    pushOut(wagon, solids(), WAGON.radius)
    bounce(hit)
    const edge = { x: wagon.x, z: wagon.z, edge: true }
    within(wagon)
    bounce(edge)
    let floor = floorAt(wagon.x, wagon.z)
    if (!wagon.flying && floor - wagon.y > 0.3) { // the high side of a ramp
      Object.assign(wagon, from)
      bounce({ x: from.x + wagon.vx, z: from.z + wagon.vz })
      floor = floorAt(wagon.x, wagon.z)
    }

    if (!wagon.flying) {
      const rise = (floor - wagon.y) / dt
      if (climb - rise > KICK) {
        wagon.flying = true
        wagon.vy = clamp(climb, -6, 5.5)
        air = 0
      } else {
        climb = ease(climb, rise, 12, dt)
        wagon.y = floor
      }
    }
    if (wagon.flying) {
      wagon.vy -= FALL * dt
      wagon.y += wagon.vy * dt
      air += dt
      if (wagon.y <= floor) {
        climb = wagon.vy > -3 ? wagon.vy : -3
        wagon.y = floor
        wagon.flying = false
        if (air > 0.3) news.push({ what: 'lands', air })
        air = 0
      }
    }
    const wet = !wagon.flying && swims(wagon.x, wagon.z)
    if (wet && !wagon.afloat && fast > 1.5) news.push({ what: 'splash', hard: fast })
    wagon.afloat = wet

    if (leaving && !wagon.flying && !wagon.afloat && Math.hypot(wagon.vx, wagon.vz) < 0.9) {
      leaving = false
      const to = dry()
      if (!to) return news.push({ what: 'cramped' })
      settle()
      wagon.mode = 'follows'
      news.push({ what: 'off', to })
    }
  }

  // On her leash, right behind him.
  function trot(dt, { x, z }) {
    const [dx, dz] = [x - wagon.x, z - wagon.z]
    const far = Math.hypot(dx, dz) || 0.001
    const pace = far > WAGON.rope ? Math.min(7, (far - WAGON.rope) * 7) : far < 0.95 ? -Math.min(4, (0.95 - far) * 9) : 0
    wagon.vx = ease(wagon.vx, (dx / far) * pace, 14, dt)
    wagon.vz = ease(wagon.vz, (dz / far) * pace, 14, dt)
    wagon.x += wagon.vx * dt
    wagon.z += wagon.vz * dt
    pushOut(wagon, solids(), 0.3)
    within(wagon)
    if (Math.hypot(x - wagon.x, z - wagon.z) > WAGON.lost) { // something's in the way. She hops over it
      const back = Math.atan2(-dx, -dz)
      const turn = [0, 0.6, -0.6, 1.2, -1.2, 2, -2, 3].find((more) => free(x + Math.sin(back + more) * 1.2, z + Math.cos(back + more) * 1.2, 0.3)) ?? 0
      wagon.x = x + Math.sin(back + turn) * 1.2
      wagon.z = z + Math.cos(back + turn) * 1.2
      wagon.vx = wagon.vz = 0
      wagon.heading = Math.atan2(wagon.x - x, wagon.z - z)
      news.push({ what: 'skips' })
    }
    const pointing = Math.atan2(wagon.x - x, wagon.z - z)
    wagon.heading += Math.atan2(Math.sin(pointing - wagon.heading), Math.cos(pointing - wagon.heading)) * (1 - Math.exp(-(pace > 0.3 ? 7 : 3) * dt)) // she wants to see him
    wagon.y = floorAt(wagon.x, wagon.z)
    wagon.afloat = swims(wagon.x, wagon.z)
  }

  return Object.defineProperties(wagon, Object.getOwnPropertyDescriptors({
    get speed() { return Math.hypot(wagon.vx, wagon.vz) },
    get leaving() { return leaving },
    get air() { return air },
    put({ x, z, heading = 0 }) {
      Object.assign(wagon, { x, z, heading })
      settle()
    },
    wait: () => (settle(), (wagon.mode = 'waits')),
    follow: () => (settle(), (wagon.mode = 'follows')),
    hopOn: () => (settle(), (wagon.mode = 'ridden')),
    // He gets off as soon as it's safe. Until then: brakes.
    hopOff: () => (leaving = wagon.mode === 'ridden'),
    hop() {
      if (wagon.mode !== 'ridden' || wagon.flying || wagon.afloat) return false
      wagon.vy = 3.6 + Math.max(0, climb)
      wagon.flying = true
      air = 0
      return true
    },
    // From a save, which could say anything. Nobody wakes up on a moving wagon.
    restore(saved) {
      if (!Number.isFinite(saved?.x) || !Number.isFinite(saved?.z) || !free(saved.x, saved.z, 0.3)) return false
      wagon.put({ x: saved.x, z: saved.z, heading: Number.isFinite(saved.heading) ? saved.heading : 0 })
      wagon.mode = saved.mode === 'waits' ? 'waits' : 'follows'
      return true
    },
    // Ridden: { push, look }: 1 is go, -1 is brake, and which way he looks. On her leash: { x, z }: where he is. Says what happened.
    update(dt, how) {
      news = []
      if (wagon.mode === 'waits') return news
      const steps = Math.max(1, Math.ceil(dt / 0.009))
      for (let i = 0; i < steps && wagon.mode !== 'waits'; i++) {
        if (wagon.mode === 'ridden') roll(dt / steps, how)
        else if (Number.isFinite(how.x)) trot(dt / steps, how)
      }
      return news
    },
  }))
}
