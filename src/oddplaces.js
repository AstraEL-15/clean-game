// Where in town somebody could be up to something odd: on Clean's way, but never in it. No graphics.
import { FILLERS, PLACES, PLAZA, POND, RAMPS, STANDS, createGuide, doorstep, ground, onRunway, standsAt } from './townmap.js'

const STEP = 0.5 // meters between two spots on the way
// How far from the middle of the way they are.
const ASIDE = { street: [2.8, 3.2], grass: [4.2, 6.2] }
const ROOM = 0.85 // how much of it they need for themselves

const ways = new Map()
// Every half meter of the way from one door to another.
export function wayFrom(from, to) {
  const key = `${from} ${to}`
  if (ways.has(key)) return ways.get(key)
  const guide = createGuide(to)
  const end = doorstep(to)
  let { x, z } = doorstep(from)
  const way = [{ x, z }]
  for (let i = 0; i < 900 && Math.hypot(end.x - x, end.z - z) > STEP; i++) {
    const next = guide.next(x, z)
    const far = Math.hypot(next.x - x, next.z - z)
    if (far < 0.01) break
    const part = Math.min(1, STEP / far)
    x += (next.x - x) * part
    z += (next.z - z) * part
    way.push({ x, z })
  }
  ways.set(key, way)
  return way
}

const doors = Object.keys(PLACES).map(doorstep)
const far = (some, x, z, away) => some.every((each) => Math.hypot(each.x - x, each.z - z) > away)
function fits(x, z, not) {
  for (const [dx, dz] of [[0, 0], [ROOM, 0], [-ROOM, 0], [0, ROOM], [0, -ROOM]]) if (!standsAt({ x: x + dx, z: z + dz })) return false
  if (Math.abs(ground(x + ROOM, z) - ground(x - ROOM, z)) > 0.3 || Math.abs(ground(x, z + ROOM) - ground(x, z - ROOM)) > 0.3) return false
  return !onRunway(x, z, 1) && far(doors, x, z, 6) && far(FILLERS, x, z, 2.6) && far(Object.values(STANDS), x, z, 2.4) && far(RAMPS, x, z, 3.4)
    && Math.hypot(POND.x - x, POND.z - z) > POND.radius + 1.6 && Math.hypot(PLAZA.x - x, PLAZA.z - z) > 3.4 && (!not || Math.hypot(not.x - x, not.z - z) > 8)
}

// kind: 'street' or 'grass'. from, to: whose doors he's walking between. not: where somebody was the last time.
// Says { x, z, turn }, facing the way he'll come by, or null if there's no room for that.
export function oddPlace(kind, { from, to, not }, random = Math.random) {
  const start = PLACES[from] ? from : 'room'
  const others = ['market', 'slasher', 'family'].filter((id) => id !== start)
  const way = wayFrom(start, to && to !== start ? to : others[Math.floor(random() * others.length)])
  const [low, high] = ASIDE[kind]
  const first = Math.min(way.length * 0.3, 14 / STEP) // not the very moment he comes out
  for (let i = 0; i < 90; i++) {
    const at = Math.floor(first + random() * (way.length - first - Math.min(way.length * 0.2, 7 / STEP)))
    const [a, b] = [way[at - 2], way[at + 2]]
    if (!a || !b) continue
    const long = Math.hypot(b.x - a.x, b.z - a.z)
    if (long < STEP) continue
    const side = random() < 0.5 ? 1 : -1
    const out = side * (low + random() * (high - low))
    const [ox, oz] = [(-(b.z - a.z) / long) * out, ((b.x - a.x) / long) * out]
    const [x, z] = [way[at].x + ox, way[at].z + oz]
    if (!fits(x, z, not) || way.some((spot) => Math.hypot(spot.x - x, spot.z - z) < 1.5)) continue
    return { x, z, turn: Math.atan2(-ox, -oz) }
  }
  return null
}

// Whose doors he'll pass on that way.
export function doorsAlong(from, to) {
  const way = wayFrom(PLACES[from] ? from : 'room', PLACES[to] && to !== from ? to : 'market')
  return FILLERS.filter(({ who, x, z }) => who && way.some((spot) => Math.hypot(spot.x - x, spot.z - z) < 9)).map(({ who }) => who)
}
