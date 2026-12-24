// Muckingham, the town in the bathtub. Where everything is, how high up, and how to get there. Plain numbers, no graphics.
import { clearWay } from './bump.js'

export const TOWN = 'Muckingham'
const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value))
const mix = (a, b, t) => a + (b - a) * t
const smooth = (a, b, t) => {
  const k = clamp((t - a) / (b - a))
  return k * k * (3 - 2 * k)
}

// --- The tub -----------------------------------------------------------------

// x, z: from the middle to the wall. corner: how round it is. lip: how far out the bottom starts to curl up. rim: how high the wall goes.
export const TUB = { x: 66, z: 56, corner: 36, lip: 5, rim: 21 }
// How far from the wall. Below zero is inside.
export function inset(x, z) {
  const a = Math.abs(x) - (TUB.x - TUB.corner)
  const b = Math.abs(z) - (TUB.z - TUB.corner)
  return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - TUB.corner
}
// Which way the wall is from here.
function outward(x, z) {
  const a = Math.abs(x) - (TUB.x - TUB.corner)
  const b = Math.abs(z) - (TUB.z - TUB.corner)
  const [sx, sz] = [Math.sign(x) || 1, Math.sign(z) || 1]
  if (a > 0 && b > 0) {
    const long = Math.hypot(a, b)
    return [(sx * a) / long, (sz * b) / long]
  }
  return a > b ? [sx, 0] : [0, sz]
}
const HIGHEST = 1.6 // how close to the wall anybody can climb before it gets too steep
// Slides someone back down into the tub. body: { x, z }.
export function bounded(body) {
  const over = inset(body.x, body.z) + HIGHEST
  if (over <= 0) return body
  const [dx, dz] = outward(body.x, body.z)
  body.x -= dx * over
  body.z -= dz * over
  return body
}

// --- The street --------------------------------------------------------------

// One long street, folded up three times so it fits. [x, z, how high]
const BENDS = [
  [-50, -28, 12.6], [-38, -27, 12.5], [-24, -28, 12.1], [-6, -30, 11.3], [10, -29, 10.7], [26, -27, 10], [38, -21, 8.8], [44, -10, 7], [40, 0, 5.6], [28, 4, 5], [13, 2, 4.7],
  [-2, 1, 4.6], [-16, 3, 4.4], [-30, 2, 3.7], [-41, 6, 2.8], [-46, 16, 1.7], [-39, 27, 0.9], [-25, 30, 0.7], [-8, 28, 1.1], [10, 30, 0.6], [26, 29, 0.9], [38, 28, 1.3], [47, 28, 1.6],
]
export const ROAD = { half: 2.2, walk: 3.4 } // from the middle to the curb, and to the far side of the sidewalk
const PIECE = 1.5 // meters between two samples of it
export const STREET = (() => {
  const bend = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
  const list = []
  for (let i = 0; i < BENDS.length - 1; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => BENDS[clamp(i + k, 0, BENDS.length - 1)])
    const count = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / PIECE)
    for (let k = 0; k < count; k++) {
      const [x, z, y] = [0, 1, 2].map((n) => bend(a[n], b[n], c[n], d[n], k / count))
      list.push({ x, z, y })
    }
  }
  const [x, z, y] = BENDS.at(-1)
  list.push({ x, z, y })
  return list
})()
const nearest = (x, z) => {
  let best = STREET[0]
  let least = Infinity
  for (const each of STREET) {
    const d = (each.x - x) ** 2 + (each.z - z) ** 2
    if (d < least) [best, least] = [each, d]
  }
  return { ...best, away: Math.sqrt(least) }
}
const LANES = { 1: -28, 2: 2, 3: 29 } // roughly where each fold of it is

// --- Who lives where ---------------------------------------------------------

export const PLAZA = { x: -2, z: 9, radius: 8.4 }
export const POND = { x: -52, z: 34, radius: 6.6, deep: 0.8 }
export const FOUNTAIN = { x: -2, z: 10, radius: 1.75 }

// Which way you look when you stand at a door. North is -z, like everywhere else.
const TURNS = { north: 0, south: Math.PI, west: Math.PI / 2, east: -Math.PI / 2 }
const AHEAD = { north: [0, -1], south: [0, 1], west: [-1, 0], east: [1, 0] }
// side: which side of the street it's on. left, right: how far the lot goes from the gate, for somebody who looks at it. deep: how far back.
function plot({ x, z, lane, side, left, right, deep, back = 0.3 }) {
  if (lane) {
    const road = nearest(x, LANES[lane])
    z = road.z + AHEAD[side][1] * (ROAD.walk + back)
  }
  const [dx, dz] = AHEAD[side]
  const [rx, rz] = [-dz, dx] // his right hand
  const corners = [[-left, 0], [right, 0], [-left, deep], [right, deep]].map(([across, far]) => [x + rx * across + dx * far, z + rz * across + dz * far])
  const [xs, zs] = [corners.map(([value]) => value), corners.map(([, value]) => value)]
  const lot = { minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs) }
  return { x, z, y: nearest(x, z).y, side, turn: TURNS[side], lot }
}
// Everybody Clean can visit, now or one day. The gate is at x, z.
export const PLACES = {
  room: plot({ x: -48.3, lane: 1, side: 'north', left: 1.7, right: 7.5, deep: 7.4 }),
  family: plot({ x: -27, lane: 1, side: 'north', left: 8.8, right: 9.7, deep: 15 }),
  germaphobe: plot({ x: 22, lane: 1, side: 'north', left: 7.6, right: 12.2, deep: 16.4 }),
  shop: plot({ x: -10.8, z: 9, side: 'west', left: 4, right: 4, deep: 6.5 }),
  market: plot({ x: 6.6, z: 9.5, side: 'east', left: 3, right: 3, deep: 3.4 }),
  floorunder: plot({ x: 30, lane: 2, side: 'south', left: 6.5, right: 6.5, deep: 10.8 }),
  septic: plot({ x: -29, lane: 2, side: 'south', left: 7.5, right: 7.5, deep: 13 }),
  slasher: plot({ x: 50.4, z: 28, side: 'east', left: 9, right: 6, deep: 9 }),
}
// Where you end up when you come out of there, looking at the street. For somebody on the square, it's the spot right in front of them.
export function doorstep(id) {
  const { x, z, side, turn } = PLACES[id] ?? STANDS[id]
  const [dx, dz] = side ? AHEAD[side] : [-Math.sin(turn) * 1.4, -Math.cos(turn) * 1.4]
  return { x: x - dx * 1.25, z: z - dz * 1.25, yaw: turn + Math.PI }
}

// Everybody else. They're home, but they aren't opening the door.
const SIZES = { teapot: [6.4, 5.4], boot: [4, 6], carton: [4.6, 4.6], mug: [5.2, 5], soap: [7.6, 5], roll: [4.6, 4.6], toaster: [6.6, 4.4], jar: [4.6, 4.6], book: [6.4, 4.6], cup: [4.2, 4.2], cheese: [6.4, 5], tin: [7.6, 4.4] }
const house = (kind, x, lane, side, more = {}) => {
  const [wide, deep] = SIZES[kind]
  return { kind, wide, deep, ...plot({ x, lane, side, left: wide / 2, right: wide / 2, deep, back: 1.5, ...more }), ...more }
}
export const FILLERS = [
  house('teapot', -11.4, 1, 'north', { who: 'teapot' }), house('carton', -2.6, 1, 'north', { who: 'carton' }), house('boot', 6.6, 1, 'north', { who: 'boot' }),
  house('jar', 41, 1, 'north', { z: -28.5, lane: 0, who: 'jar' }), house('cup', 50, 0, 'east', { x: 50, z: -9 }),
  house('toaster', 21.4, 2, 'north', { who: 'toaster' }), house('mug', 12.4, 2, 'north', { tint: 1 }), house('cheese', -15.6, 2, 'north', { who: 'cheese' }), house('roll', -25.4, 2, 'north', { who: 'roll' }),
  house('cup', 17.4, 2, 'south', { tint: 1 }),
  house('soap', -29.4, 3, 'north', { who: 'soap' }), house('book', -12.6, 3, 'north', { who: 'book' }), house('mug', 1.6, 3, 'north', { who: 'mug' }), house('jar', 12.6, 3, 'north', { tint: 1 }), house('teapot', 23, 3, 'north', { tint: 1 }),
  house('tin', -31, 3, 'south', { who: 'tin' }), house('boot', -20.4, 3, 'south', { tint: 1 }), house('carton', -11.6, 3, 'south', { tint: 1 }), house('cheese', -2, 3, 'south', { tint: 1 }),
  house('toaster', 8.6, 3, 'south', { tint: 1 }), house('roll', 18.4, 3, 'south', { tint: 1 }), house('book', 28.4, 3, 'south', { tint: 1 }), house('soap', 39, 3, 'south', { tint: 1 }),
]

// --- What stands around ------------------------------------------------------

// Things with an opinion. radius: how close you can get.
export const STANDS = {
  bin: { x: -44.4, z: -23.9, radius: 0.34 },
  hydrant: { x: -13.6, z: -26, radius: 0.26 },
  billboard: { x: 38.4, z: -15.2, radius: 0.5, turn: -2.4 },
  busstop: { x: 45.4, z: 2.8, radius: 0.5, turn: -2.4 },
  lights: { x: 6.2, z: -1.7, radius: 0.22 },
  signpost: { x: -9.4, z: -0.9, radius: 0.24 },
  bench: { x: 2.6, z: 14.2, radius: 0.62, turn: -2.3 },
  board: { x: -8, z: 14.6, radius: 0.5, turn: 2.4, wide: true },
  tree: { x: -40.6, z: 17.4, radius: 0.5 },
}
// Giant doorstops, for whoever sits in something with wheels. x, z: where they start going up. turn: which way you go up them.
export const RAMPS = [{ x: -7.6, z: -10.6, turn: Math.PI }, { x: 30, z: -14.4, turn: Math.PI }, { x: -5.2, z: 18.4, turn: Math.PI }]
export const RAMP = { long: 2.5, wide: 2.7, high: 0.85 }
// Where a spot is on a ramp: how far up it, and how far from the middle.
const upRamp = ({ x, z, turn }, px, pz) => [-(px - x) * Math.sin(turn) - (pz - z) * Math.cos(turn), (px - x) * Math.cos(turn) - (pz - z) * Math.sin(turn)]
const lift = (x, z) => {
  for (const ramp of RAMPS) {
    const [along, across] = upRamp(ramp, x, z)
    if (along > 0 && along < RAMP.long && Math.abs(across) < RAMP.wide / 2) return RAMP.high * (along / RAMP.long) ** 1.3
  }
  return 0
}
// Whether something would stand on a ramp, or in the way of somebody who comes flying off it.
export const onRunway = (x, z, room = 0) => RAMPS.some((ramp) => {
  const [along, across] = upRamp(ramp, x, z)
  return along > -7 - room && along < 12 + room && Math.abs(across) < 1.3 + room
})
// The same scattered numbers every time.
function dice(seed) {
  let n = seed * 7919 + 17
  return (low = 0, high = 1) => {
    n = (n * 16807) % 2147483647
    return mix(low, high, n / 2147483647)
  }
}
const homes = [...Object.values(PLACES), ...FILLERS].map(({ lot }) => lot)
const beyond = ({ minX, maxX, minZ, maxZ }, x, z) => Math.hypot(Math.max(minX - x, 0, x - maxX), Math.max(minZ - z, 0, z - maxZ))
const inPlaza = (x, z, more = 0) => Math.hypot(x - PLAZA.x, z - PLAZA.z) < PLAZA.radius + more
const clearOf = (x, z, room) => nearest(x, z).away > ROAD.walk + room && !inPlaza(x, z, room) && homes.every((lot) => beyond(lot, x, z) > room)
  && Object.values(STANDS).every((each) => Math.hypot(each.x - x, each.z - z) > room + each.radius) && Math.hypot(x - POND.x, z - POND.z) > POND.radius + room + 0.4 && inset(x, z) < -TUB.lip - room
// Lampposts, on both sides in turn. Trees, wherever there's room. More of them near Mr. Slasher's.
export const LAMPS = STREET.filter((_, i) => i % 11 === 5).map(({ x, z }, i, all) => {
  const next = all[i + 1] ?? all[i]
  const last = all[i - 1] ?? all[i]
  const [dx, dz] = [next.x - last.x, next.z - last.z]
  const long = Math.hypot(dx, dz) * (i % 2 ? 1 : -1)
  return { x: x - (dz / long) * 2.72, z: z + (dx / long) * 2.72, turn: Math.atan2(dz / long, -dx / long) }
}).filter(({ x, z }) => homes.every((lot) => beyond(lot, x, z) > 0.4) && Object.keys(PLACES).every((id) => Math.hypot(doorstep(id).x - x, doorstep(id).z - z) > 1.7) && !inPlaza(x, z, -1))
export const TREES = (() => {
  const roll = dice(5)
  const list = []
  for (let i = 0; i < 1400 && list.length < 74; i++) {
    const woods = list.length > 54 // the last ones all go to the corner by Mr. Slasher
    const [x, z] = woods ? [roll(36, 62), roll(6, 50)] : [roll(-TUB.x, TUB.x), roll(-TUB.z, TUB.z)]
    const size = roll(0.75, 1.35)
    if (clearOf(x, z, 0.9) && Object.values(STANDS).every((each) => Math.hypot(each.x - x, each.z - z) > 4.6) && !onRunway(x, z, 0.6) && list.every((tree) => Math.hypot(tree.x - x, tree.z - z) > (woods ? 2.4 : 3.4))) list.push({ x, z, size, kind: Math.floor(roll(0, 3)), spin: roll(0, 6) })
  }
  return list
})()

const around = ({ x, z }, radius, top = 3) => ({ minX: x - radius, maxX: x + radius, minZ: z - radius, maxZ: z + radius, top })
const SOLIDS = [
  ...Object.values(PLACES).map(({ lot, y }) => ({ ...lot, bottom: y - 3, top: y + 0.9 })),
  ...FILLERS.map(({ lot, y }) => ({ ...lot, bottom: y - 3, top: y + 4 })),
  ...[[0.72, 1], [1, 0.72]].map(([a, b]) => ({ minX: FOUNTAIN.x - FOUNTAIN.radius * a, maxX: FOUNTAIN.x + FOUNTAIN.radius * a, minZ: FOUNTAIN.z - FOUNTAIN.radius * b, maxZ: FOUNTAIN.z + FOUNTAIN.radius * b, top: 5.6 })),
  ...Object.values(STANDS).flatMap((each) => (each.wide ? [-0.9, 0, 0.9].map((side) => around({ x: each.x + Math.cos(each.turn) * side, z: each.z - Math.sin(each.turn) * side }, 0.36, 14)) : [around(each, each.radius, 14)])),
  ...LAMPS.map((each) => around(each, 0.09, 16)),
  ...TREES.map((each) => around(each, 0.24 * each.size, 16)),
]
export const toSolids = () => SOLIDS
// Two crates of coconuts, on either side of the market stall. They aren't always there, but nobody has to walk through where they go.
export const COCONUTS = [-2.84, 2.84].map((side) => {
  const { x, z, turn } = PLACES.market
  const [cx, cz] = [x + Math.cos(turn) * side + Math.sin(turn) * 0.62, z - Math.sin(turn) * side + Math.cos(turn) * 0.62]
  const [wide, deep] = [Math.abs(Math.cos(turn)) * 0.4 + Math.abs(Math.sin(turn)) * 0.32, Math.abs(Math.sin(turn)) * 0.4 + Math.abs(Math.cos(turn)) * 0.32]
  return { side, out: 0.62, x: cx, z: cz, minX: cx - wide, maxX: cx + wide, minZ: cz - deep, maxZ: cz + deep, top: PLACES.market.y + 0.6 }
})

// --- How high it is ----------------------------------------------------------

const [COLS, ROWS] = [TUB.x * 2 + 1, TUB.z * 2 + 1] // one spot every meter
const HEIGHTS = (() => {
  const known = [...STREET.filter((_, i) => i % 2 === 0)]
  for (const { lot, y } of [...Object.values(PLACES), ...FILLERS]) for (const a of [0.1, 0.5, 0.9]) for (const b of [0.1, 0.5, 0.9]) known.push({ x: mix(lot.minX, lot.maxX, a), z: mix(lot.minZ, lot.maxZ, b), y })
  const square = nearest(PLAZA.x, PLAZA.z).y
  const pond = nearest(POND.x, POND.z).y - 0.3
  for (let a = 0; a < 6.2; a += 0.7) known.push({ x: PLAZA.x + Math.cos(a) * 5, z: PLAZA.z + Math.sin(a) * 5, y: square }, { x: POND.x + Math.cos(a) * 6, z: POND.z + Math.sin(a) * 6, y: pond })
  const lots = [...Object.values(PLACES), ...FILLERS]
  const heights = new Float32Array(COLS * ROWS)
  for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
    const [x, z] = [col - TUB.x, row - TUB.z]
    if (inset(x, z) > 3) continue
    let [sum, weight] = [0, 0]
    for (const each of known) {
      const d = (each.x - x) ** 2 + (each.z - z) ** 2 + 1
      const w = 1 / (d * d)
      sum += each.y * w
      weight += w
    }
    const road = nearest(x, z)
    let y = sum / weight
    // A bit of a wobble, where nobody built anything.
    const wild = Math.min(road.away - 5, ...lots.map(({ lot }) => beyond(lot, x, z) - 1), Math.hypot(x - PLAZA.x, z - PLAZA.z) - PLAZA.radius - 1, Math.hypot(x - POND.x, z - POND.z) - POND.radius - 1)
    y += smooth(0, 5, wild) * (Math.sin(x * 0.37 + z * 0.21) * 0.3 + Math.sin(z * 0.43 - x * 0.16) * 0.26)
    for (const lot of lots) y = mix(lot.y, y, smooth(0.2, 2.6, beyond(lot.lot, x, z)))
    y = mix(square, y, smooth(PLAZA.radius, PLAZA.radius + 3, Math.hypot(x - PLAZA.x, z - PLAZA.z)))
    const shore = Math.hypot(x - POND.x, z - POND.z)
    y = mix(pond, y, smooth(POND.radius, POND.radius + 3.5, shore)) - POND.deep * smooth(POND.radius + 0.6, POND.radius - 2.4, shore)
    heights[row * COLS + col] = mix(road.y, y, smooth(ROAD.walk + 0.1, ROAD.walk + 2.2, road.away))
  }
  return heights
})()
export const GRID = { cols: COLS, rows: ROWS, heights: HEIGHTS }
export const WATER = nearest(POND.x, POND.z).y - 0.3 - 0.16 // how high the pond is

// How high the ground is anywhere, the tub's curled edge included. Matches the triangles it's drawn with.
export function ground(x, z) {
  const [a, b] = [clamp(x + TUB.x, 0, COLS - 1.001), clamp(z + TUB.z, 0, ROWS - 1.001)]
  const [col, row] = [Math.floor(a), Math.floor(b)]
  const [u, v] = [a - col, b - row]
  const at = (c, r) => HEIGHTS[(row + r) * COLS + col + c]
  const flat = u + v < 1 ? at(0, 0) + (at(1, 0) - at(0, 0)) * u + (at(0, 1) - at(0, 0)) * v : at(1, 1) + (at(0, 1) - at(1, 1)) * (1 - u) + (at(1, 0) - at(1, 1)) * (1 - v)
  const up = clamp(inset(x, z) + TUB.lip, 0, TUB.lip)
  return flat + (TUB.lip - Math.sqrt(TUB.lip ** 2 - up ** 2)) + lift(x, z)
}

// --- Finding the way ---------------------------------------------------------

export const onStreet = (x, z) => nearest(x, z).away <= ROAD.walk + 0.35 || inPlaza(x, z)
const ELBOW = 0.48 // how much room there has to be on every side
const hits = (x, z, room) => SOLIDS.some((lot) => beyond(lot, x, z) < room)
// Whether somebody could be standing there. A damaged save could say anything.
export const standsAt = (spot) => Number.isFinite(spot?.x) && Number.isFinite(spot?.z) && inset(spot.x, spot.z) <= -HIGHEST + 0.001 && !hits(spot.x, spot.z, 0.27)

const inTheWay = [...SOLIDS, ...COCONUTS]
// How far every spot is from the middle of the street and from the nearest solid thing. Measured once, looked up ever after.
let measured
const measures = () => (measured ??= Array.from({ length: COLS * ROWS }, (_, i) => [(i % COLS) - TUB.x, Math.floor(i / COLS) - TUB.z]).reduce((all, [x, z], i) => {
  all.away[i] = nearest(x, z).away
  all.room[i] = Math.min(...inTheWay.map((lot) => beyond(lot, x, z)))
  if (all.room[i] < 1.6) all.small[i] = inTheWay.filter((lot) => lot.maxX - lot.minX < 2 && beyond(lot, x, z) < 1.6) // a tree fits between two spots
  return all
}, { away: new Float32Array(COLS * ROWS), room: new Float32Array(COLS * ROWS), small: [] }))
function look(list, x, z) {
  const [a, b] = [clamp(x + TUB.x, 0, COLS - 1.001), clamp(z + TUB.z, 0, ROWS - 1.001)]
  const [col, row] = [Math.floor(a), Math.floor(b)]
  const i = row * COLS + col
  return mix(mix(list[i], list[i + 1], a - col), mix(list[i + COLS], list[i + COLS + 1], a - col), b - row)
}

const LAWN = 30 // a meter of somebody's lawn counts for this many meters of street. He's a street snob
let costs // what every spot costs to cross. Worked out once, when somebody first asks for the way
const cells = () => (costs ??= Float32Array.from({ length: COLS * ROWS }, (_, i) => {
  const [x, z] = [(i % COLS) - TUB.x, Math.floor(i / COLS) - TUB.z]
  const { away, room } = measures()
  if (inset(x, z) > -HIGHEST - 0.2 || room[i] < ELBOW) return Infinity
  return inPlaza(x, z) || away[i] < ROAD.half ? 1 : away[i] < ROAD.walk + 0.35 ? 1.7 : LAWN
}))
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]

const guides = {}
// The way to somebody's door, from anywhere. next(x, z): the spot to walk to now. left(x, z): how many meters it still is.
export function createGuide(id) {
  if (guides[id]) return guides[id]
  const cost = cells()
  const goal = doorstep(id)
  const total = new Float64Array(COLS * ROWS).fill(Infinity) // rounding these would lose people
  const meters = new Float32Array(COLS * ROWS).fill(Infinity)
  const parent = new Int32Array(COLS * ROWS).fill(-1)
  const heap = []
  const push = (key, cell) => {
    let i = heap.push([key, cell]) - 1
    while (i && heap[(i - 1) >> 1][0] > key) {
      heap[i] = heap[(i - 1) >> 1]
      i = (i - 1) >> 1
    }
    heap[i] = [key, cell]
  }
  const pop = () => {
    const [first] = heap
    const last = heap.pop()
    for (let i = 0; heap.length; ) {
      let k = i * 2 + 1
      if (k + 1 < heap.length && heap[k + 1][0] < heap[k][0]) k++
      if (k >= heap.length || heap[k][0] >= last[0]) {
        heap[i] = last
        break
      }
      heap[i] = heap[k]
      i = k
    }
    return first
  }
  const spot = (cell) => ({ x: (cell % COLS) - TUB.x, z: Math.floor(cell / COLS) - TUB.z })
  const cellAt = (x, z) => (Math.round(z) + TUB.z) * COLS + Math.round(x) + TUB.x
  // The nearest cell you can walk on from which there's a way.
  const start = (x, z, known) => {
    let best = -1
    let least = Infinity
    for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) {
      const [cx, cz] = [Math.round(x) + dx, Math.round(z) + dz]
      if (Math.abs(cx) > TUB.x || Math.abs(cz) > TUB.z) continue
      const cell = cellAt(cx, cz)
      const d = (cx - x) ** 2 + (cz - z) ** 2
      if (d < least && cost[cell] < Infinity && (!known || total[cell] < Infinity)) [best, least] = [cell, d]
    }
    return best
  }
  const first = start(goal.x, goal.z, false)
  total[first] = meters[first] = 0
  push(0, first)
  while (heap.length) {
    const [key, cell] = pop()
    if (key > total[cell]) continue
    const { x, z } = spot(cell)
    for (const [dx, dz] of STEPS) {
      if (Math.abs(x + dx) > TUB.x || Math.abs(z + dz) > TUB.z) continue
      const next = cell + dz * COLS + dx
      if (cost[next] === Infinity || (dx && dz && (cost[cell + dx] === Infinity || cost[cell + dz * COLS] === Infinity))) continue
      const far = dx && dz ? Math.SQRT2 : 1
      const sum = key + far * (cost[cell] + cost[next]) * 0.5
      if (sum >= total[next] - 0.0001) continue
      total[next] = sum
      meters[next] = meters[cell] + far
      parent[next] = cell
      push(sum, next)
    }
  }
  // Whether you can walk there in a straight line, without cutting across a lawn you weren't on already.
  const open = (x, z, to, most) => {
    const { away, room, small } = measures()
    const long = Math.hypot(to.x - x, to.z - z)
    for (let d = 0.4; d < long; d += 0.4) {
      const [px, pz] = [mix(x, to.x, d / long), mix(z, to.z, d / long)]
      if (look(room, px, pz) < 0.4 || small[cellAt(px, pz)]?.some((lot) => beyond(lot, px, pz) < 0.4) || (most === 1 && !inPlaza(px, pz) && look(away, px, pz) > ROAD.half + 0.5)) return false
    }
    return true
  }
  return (guides[id] = {
    next(x, z) {
      let cell = start(x, z, true)
      if (cell < 0) return goal
      const most = inPlaza(x, z) || look(measures().away, x, z) < ROAD.walk + 0.35 ? 1 : LAWN
      let best = spot(cell)
      for (let i = 0; i < 9; i++) {
        if (parent[cell] < 0) return open(x, z, goal, most) ? goal : best
        cell = parent[cell]
        const to = spot(cell)
        if (i && !open(x, z, to, most)) break // the very next step is always all right
        best = to
      }
      return best
    },
    // Where to point: a few steps further on, but never through somebody's house.
    ahead(x, z) {
      let to = this.next(x, z)
      for (let i = 0; i < 3; i++) {
        const further = this.next(to.x, to.z)
        if (!clearWay({ x, z }, further, inTheWay, 0.6)) break
        to = further
      }
      return to
    },
    left(x, z) {
      const cell = start(x, z, true)
      return cell < 0 ? Math.hypot(goal.x - x, goal.z - z) : meters[cell]
    },
  })
}
