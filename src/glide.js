// How somebody flat gets around under water: up, over the furniture, and through the middle of the doors. Plain numbers, no graphics.
const CRUISES = 2.2 // meters above the floor, over nearly everything
const BESIDE = 0.62 // how far from a door he lines up with it
const NEAR = 0.2 // that's close enough to turn for the next bit
const TURNS = 3.6 // how quickly he changes his mind about where he's going

const ease = (value, target, rate, dt) => target + (value - target) * Math.exp(-rate * dt)
const turned = (a) => Math.atan2(Math.sin(a), Math.cos(a)) // the short way around

export function createSwimmer({ rooms, way, roomAt }) {
  const at = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }
  const speed = { x: 0, y: 0, z: 0 }
  let route = []
  let pace = 0
  let then = null

  function over(points, a, b) {
    const far = Math.hypot(b.x - a.x, b.z - a.z)
    if (far < 1.3) return
    for (const share of [0.12, 0.3, 0.72, 0.88]) points.push({ x: a.x + (b.x - a.x) * share, y: Math.max(CRUISES, Math.min(a.y, b.y)), z: a.z + (b.z - a.z) * share })
  }
  function plan(from, to) {
    const points = []
    let here = from
    let room = roomAt(from.x, from.z, from.y)
    const goal = roomAt(to.x, to.z, to.y)
    while (room !== goal) {
      const door = way(room, goal)
      const next = door.between.find((name) => name !== room)
      const side = door.across === 'x' ? Math.sign(rooms[next].minX + rooms[next].maxX - 2 * door.x) : Math.sign(rooms[next].minZ + rooms[next].maxZ - 2 * door.z)
      const beside = (way) => ({ x: door.x + (door.across === 'x' ? way * side * BESIDE : 0), y: door.floor + door.height / 2, z: door.z + (door.across === 'z' ? way * side * BESIDE : 0) })
      over(points, here, beside(-1))
      points.push(beside(-1), here = beside(1))
      room = next
    }
    over(points, here, to)
    return [...points, to]
  }

  return {
    at,
    get going() { return route.length > 0 },
    get speed() { return Math.hypot(speed.x, speed.y, speed.z) },
    put({ x, y, z, yaw = at.yaw }) {
      Object.assign(at, { x, y, z, yaw, pitch: 0 })
      Object.assign(speed, { x: 0, y: 0, z: 0 })
      ;[route, then] = [[], null]
    },
    // to: a spot in the open water, in any room.
    go(to, { speed: how = 1.25, then: next } = {}) {
      route = plan(at, to)
      ;[pace, then] = [how, next]
    },
    stop: () => ([route, then] = [[], null]),
    update(dt) {
      const steps = Math.max(1, Math.ceil(dt / 0.02))
      const h = dt / steps
      for (let i = 0; i < steps; i++) {
        const [goal] = route
        const [dx, dy, dz] = goal ? [goal.x - at.x, goal.y - at.y, goal.z - at.z] : [0, 0, 0]
        const left = Math.hypot(dx, dy, dz)
        // He only slows down for the last bit.
        const quick = goal ? (route.length > 1 ? pace : Math.min(pace, left * 3 + 0.06)) / Math.max(left, 0.001) : 0
        speed.x = ease(speed.x, dx * quick, TURNS * 2, h)
        speed.y = ease(speed.y, dy * quick, TURNS * 2, h)
        speed.z = ease(speed.z, dz * quick, TURNS * 2, h)
        for (const axis of ['x', 'y', 'z']) at[axis] += speed[axis] * h
        if (!goal || left > (route.length > 1 ? NEAR : 0.05)) continue
        route.shift()
        if (route.length) continue
        const done = then
        then = null
        done?.()
      }
      const flat = Math.hypot(speed.x, speed.z)
      if (flat > 0.15) at.yaw += turned(Math.atan2(-speed.x, -speed.z) - at.yaw) * (1 - Math.exp(-TURNS * dt)) // head first
      at.pitch = ease(at.pitch, flat > 0.15 ? Math.max(-0.9, Math.min(0.9, Math.atan2(speed.y, flat))) : 0, 4, dt)
    },
  }
}
