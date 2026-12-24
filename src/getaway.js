// How Cleaner got away: where he parked, and every step he took from the door to his car. Plain numbers, no graphics.
import { PLACES, ROAD, STREET, doorstep, onRunway, onStreet, standsAt } from './townmap.js'
import { wayFrom } from './oddplaces.js'

const STRIDE = 0.66 // meters
const WIDE = 0.17 // from the middle to each foot
const FAR = [23, 48] // meters he bothered to walk
const LONG = [-2.4, -1.2, 0, 1.2, 2.4] // spots along the car that need room
const BY_THE_CURB = ROAD.half - 1.05
const DOORSTEP = 4.7 // nobody parks in front of a door

const spots = new Map()
// Where he'd park near this bit of the way, or null.
function parking(x, z) {
  const i = STREET.reduce((best, each, k) => (Math.hypot(each.x - x, each.z - z) < Math.hypot(STREET[best].x - x, STREET[best].z - z) ? k : best), 0)
  const [a, b] = [STREET[Math.max(0, i - 1)], STREET[Math.min(STREET.length - 1, i + 1)]]
  const long = Math.hypot(b.x - a.x, b.z - a.z)
  const [dx, dz] = [(b.x - a.x) / long, (b.z - a.z) / long] // down the street
  for (const side of [1, -1]) {
    const car = { x: STREET[i].x - dz * BY_THE_CURB * side, z: STREET[i].z + dx * BY_THE_CURB * side, turn: Math.atan2(-dz, dx), side }
    const fits = LONG.every((along) => [-0.95, 0, 0.95].every((across) => {
      const [px, pz] = [car.x + dx * along - dz * across, car.z + dz * along + dx * across]
      return standsAt({ x: px, z: pz }) && onStreet(px, pz) && !onRunway(px, pz, 0.5)
    }))
    if (fits && Object.keys(PLACES).every((id) => Math.hypot(doorstep(id).x - car.x, doorstep(id).z - car.z) > DOORSTEP)) return car
  }
  return null
}

// house: where he was. Says { car: { x, z, turn }, prints: [{ x, z, turn }] }. turn: which way the car or the foot points.
export function getaway(house) {
  if (spots.has(house)) return spots.get(house)
  for (const to of Object.keys(PLACES).filter((id) => id !== house)) {
    const way = wayFrom(house, to)
    let far = 0
    for (let i = 1; i < way.length; i++) {
      far += Math.hypot(way[i].x - way[i - 1].x, way[i].z - way[i - 1].z)
      if (far < FAR[0]) continue
      if (far > FAR[1]) break
      const car = parking(way[i].x, way[i].z)
      if (!car) continue
      const made = { car, prints: walk(way.slice(0, i + 1), car) }
      spots.set(house, made)
      return made
    }
  }
  return null
}

// Left, right, left, right, all the way to the car door.
function walk(way, car) {
  const near = way.findIndex(({ x, z }) => Math.hypot(x - car.x, z - car.z) < 3)
  const line = near < 0 ? way : way.slice(0, near + 1)
  const last = line.at(-1)
  const away = Math.hypot(last.x - car.x, last.z - car.z)
  if (away > 1.5) line.push({ x: car.x + ((last.x - car.x) / away) * 1.5, z: car.z + ((last.z - car.z) / away) * 1.5 })
  const prints = []
  let left = 0
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]]
    const long = Math.hypot(b.x - a.x, b.z - a.z)
    if (!long) continue
    const [dx, dz] = [(b.x - a.x) / long, (b.z - a.z) / long]
    for (let at = left; at < long; at += STRIDE) {
      const side = prints.length % 2 ? WIDE : -WIDE
      prints.push({ x: a.x + dx * at - dz * side, z: a.z + dz * at + dx * side, turn: Math.atan2(-dz, dx) })
    }
    left = (left - long) % STRIDE
    if (left < 0) left += STRIDE
  }
  return prints
}
