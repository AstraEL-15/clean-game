// Clean's family house: a very big baking soda box with a lemon squeezer on top. Where everything is. Plain data, no rules.
import { createHouse } from './house.js'

export const STOREY = 2.7
export const UPSTAIRS = 2.9
// The big room in the middle is as tall as the whole box, with stairs along the wall and a balcony to the bedrooms.
const STAIRS = { minX: -2.8, maxX: -1.7, minZ: -1.1, maxZ: 1.9 }
const BALCONY = { minX: -2.8, maxX: 2.8, minZ: -2.2, maxZ: -1.1 }
export const LIVING = {
  minX: -2.8, maxX: 2.8, minZ: -2.2, maxZ: 2.6, tall: 5.6,
  flights: [
    { ...STAIRS, low: 0, high: UPSTAIRS, rises: '-z', steps: 13, hollow: true },
    { ...BALCONY, low: UPSTAIRS, high: UPSTAIRS, hollow: true },
  ],
  stairs: STAIRS, balcony: BALCONY,
  sofa: { x: -0.1, z: 2.08 },
  telly: { x: -0.5, z: -1.9 },
  bucket: { x: 0.45, z: 0.35, radius: 0.2 },
  den: { x: -2.25, z: -1.6, door: { minZ: -2, maxZ: -1.25 }, end: 0.1 }, // under the balcony, behind the drawing
  lamp: { x: 0.3, y: 3.4, z: 0.6 },
}
export const KITCHEN = {
  minX: -2.8, maxX: 2.8, minZ: -6, maxZ: -2.4,
  counter: 0.9,
  stove: { x: 0.85, z: -5.68 },
  sink: { x: 2, z: -5.7 },
  fridge: { x: -0.25, z: -5.68 },
  table: { x: -1.75, z: -3.75, radius: 0.55, top: 0.74 },
}
export const LAUNDRY = {
  minX: 3, maxX: 5.8, minZ: -5.6, maxZ: -2.4,
  washer: { x: 4.2, z: -5.22 },
  pile: { x: 5.2, z: -5.3, top: 0.62 },
  bin: { x: 5.42, z: -2.82 },
  line: { z: -3.1, y: 1.95 },
}
export const GARAGE = {
  minX: 3, maxX: 6.4, minZ: -2.2, maxZ: 2.4,
  car: { x: 5.2, z: -0.95 },
  shelf: { x: 3.24, z: -1.45 },
  chalk: { x: 4.7, z: 1.25 }, // where a real car goes, someday
}
export const PARENTS = {
  minX: -2.8, maxX: -0.3, minZ: -6, maxZ: -2.4, floor: UPSTAIRS,
  bed: { x: -1.95, z: -4.95 },
  dresser: { x: -0.53, z: -5 },
  clock: { x: -0.92, z: -5.78, top: 0.5 },
}
export const BEDROOM = {
  minX: -0.1, maxX: 2.8, minZ: -6, maxZ: -2.4, floor: UPSTAIRS,
  bed: { x: 0.55, z: -4.82, wide: 1.15, long: 2.25, top: 0.52 },
  mirror: { x: 2.79, z: -4.35, wide: 1.15, tall: 2.14 },
  shelf: { x: 2.05, z: -5.8 },
  chest: { x: 0.22, z: -2.74 },
  sign: { x: 0.55, y: 1.72, z: -5.97 },
}
export const OUTSIDE = {
  minX: -7.5, maxX: 11, minZ: -11, maxZ: 8.6,
  gate: { x: 1.3 }, // to town, in the south fence
  side: { z: 5.4 }, // to the laundromat, in the west fence
  path: { x: 1.3, wide: 1 },
  drive: { x: 4.7, wide: 2.7 },
  mailbox: { x: 2.35, z: 7.9 },
  tree: { x: -4.4, z: -7.6 },
  stand: { x: -5.2, z: 1.2 }, // where Clean & Smudge used to wash anything
  dumpster: { x: 8, z: 7.4 },
  snail: { x: -3.9, z: 3.4 }, // he saw it all, and he's still on his way to tell somebody
}

const { bed: carBed } = BEDROOM
// How high the stairs are somewhere along them.
const slope = (z) => (UPSTAIRS * (STAIRS.maxZ - z)) / (STAIRS.maxZ - STAIRS.minZ)
const [SIDE, RAIL] = [STAIRS.maxX, 0.06]
const LOW = Array.from({ length: 5 }, (_, i) => { // under the stairs, where there's no room for a head
  const z = LIVING.den.end + i * 0.25
  return { minX: STAIRS.minX, maxX: STAIRS.maxX, minZ: z, maxZ: z + 0.25, top: slope(z + 0.25) - 0.2, low: true }
}).filter(({ top }) => top > 0.42)
const { door: hole } = LIVING.den
// The drawing that hangs over the way into the den. It's only in the way until somebody looks behind it.
export const DRAWING = { minX: SIDE - RAIL, maxX: SIDE, minZ: hole.minZ, maxZ: hole.maxZ, top: 2.5, low: true }

const around = ({ x, z }, wide, deep, top, more) => ({ minX: x - wide / 2, maxX: x + wide / 2, minZ: z - deep / 2, maxZ: z + deep / 2, top, ...more })
const SOLIDS = [
  // The stairs and the balcony: a railing on the open side, and a cardboard wall below.
  { minX: SIDE - RAIL, maxX: SIDE, minZ: BALCONY.maxZ, maxZ: 1.55, top: UPSTAIRS + 0.95 },
  { minX: SIDE - RAIL, maxX: BALCONY.maxX, minZ: BALCONY.maxZ, maxZ: BALCONY.maxZ + RAIL, bottom: UPSTAIRS - 0.3, top: UPSTAIRS + 0.95 },
  { minX: SIDE - RAIL, maxX: SIDE, minZ: BALCONY.minZ, maxZ: hole.minZ, top: 2.5, low: true },
  { minX: SIDE - RAIL, maxX: SIDE, minZ: hole.maxZ, maxZ: BALCONY.maxZ, top: 2.5, low: true },
  ...LOW,
  // The living room.
  around(LIVING.sofa, 1.5, 0.92, 0.46), // Tatertot
  around({ x: LIVING.sofa.x, z: 2.44 }, 1.5, 0.3, 0.98),
  around(LIVING.telly, 0.8, 0.5, 0.95),
  around(LIVING.bucket, 0.4, 0.4, 0.36),
  // The kitchen.
  around(KITCHEN.stove, 0.74, 0.64, 0.92),
  { minX: 1.24, maxX: 2.8, minZ: -6, maxZ: -5.38, top: KITCHEN.counter },
  around(KITCHEN.fridge, 0.74, 0.64, 1.72),
  around(KITCHEN.table, 1, 1, KITCHEN.table.top),
  // The laundry room.
  around(LAUNDRY.washer, 0.84, 0.74, 0.98),
  around(LAUNDRY.pile, 0.6, 0.56, LAUNDRY.pile.top),
  // The garage.
  around(GARAGE.car, 1.24, 2.1, 1.1),
  around(GARAGE.shelf, 0.46, 1.4, 1.5),
  // Upstairs.
  around(PARENTS.bed, 1.6, 2.06, UPSTAIRS + 0.5, { bottom: UPSTAIRS }),
  around(PARENTS.dresser, 0.46, 1.2, UPSTAIRS + 0.82, { bottom: UPSTAIRS }),
  around(PARENTS.clock, 0.36, 0.4, UPSTAIRS + PARENTS.clock.top, { bottom: UPSTAIRS }),
  around(carBed, carBed.wide, carBed.long, UPSTAIRS + carBed.top, { bottom: UPSTAIRS }),
  around(BEDROOM.shelf, 1.4, 0.36, UPSTAIRS + 0.8, { bottom: UPSTAIRS }),
  around(BEDROOM.chest, 0.6, 0.6, UPSTAIRS + 0.44, { bottom: UPSTAIRS }),
  // Outside.
  around(OUTSIDE.tree, 0.7, 0.7, 3.4),
  around(OUTSIDE.stand, 0.7, 1.7, 0.9),
  around(OUTSIDE.mailbox, 0.3, 0.3, 1.3),
  around(OUTSIDE.dumpster, 1.5, 1.2, 1.2),
  around(OUTSIDE.snail, 1.5, 0.7, 1.1),
]

export const FAMILY_HOUSE = createHouse({
  height: STOREY,
  rooms: { living: LIVING, kitchen: KITCHEN, laundry: LAUNDRY, garage: GARAGE, parents: PARENTS, bedroom: BEDROOM },
  outside: OUTSIDE,
  doors: [
    { id: 'Doorbella', between: ['living', 'outside'], side: 'south', at: 1.3, width: 1.15, height: 2.1 },
    { id: 'kitchen arch', between: ['living', 'kitchen'], at: 1.2, width: 1.3, height: 2.15, arch: true },
    { id: 'Eudoora', between: ['kitchen', 'laundry'], at: -3.6, width: 1.1, height: 2.05 },
    { id: 'Matadoor', between: ['living', 'garage'], at: 0.6, width: 1.1, height: 2.05 },
    { id: 'Rolf', between: ['garage', 'outside'], side: 'south', at: 4.7, width: 2.4, height: 2.2, rolls: true },
    { id: 'Bach', between: ['kitchen', 'outside'], side: 'north', at: -1.6, width: 1.05, height: 2.05 },
    { id: 'Theodoor', between: ['living', 'parents'], at: -1, width: 1, height: 2.05 },
    { id: 'Knockolas', between: ['living', 'bedroom'], at: 2.12, width: 1, height: 2.05 },
  ],
  solids: SOLIDS,
  basket: { ...LAUNDRY.bin, radius: 0.26, rim: 0.6, swallows: true },
  bed: { ...around(carBed, carBed.wide, carBed.long, UPSTAIRS + carBed.top + 0.1), bottom: UPSTAIRS, made: true },
  // Where money turned up missing.
  nooks: {
    'in the tin': [-2.4, 0.5, -0.25],
    'in the sofa': [-0.55, 0.5, 1.8],
    'in Boxwell': [4.75, 0.55, -0.1],
    'under the lemon tree': [-3.9, 0.15, -6.9],
  },
})
export const FAMILY_CASH = [{ id: 'in the tin', amount: 20 }, { id: 'in the sofa', amount: 1 }, { id: 'in Boxwell', amount: 4 }, { id: 'under the lemon tree', amount: 5 }]

// Where everything goes that he can buy, except for the tools he carries around. wide, tall: how much of a spot it takes up. hangs: it's never in his way.
export const GOODS = {
  'whoopee cushion': { room: 'living', x: LIVING.sofa.x + 0.42, z: 1.88, y: 0.47, wide: 0.3, tall: 0.1, hangs: true },
  'garden gnome': { room: 'outside', x: 0.1, z: 3.5, turn: 0.35, wide: 0.36, tall: 0.95 },
  'lawn flamingo': { room: 'outside', x: -1.3, z: 6.7, turn: 0.5, wide: 0.4, tall: 1.5 },
  'magic plant': { room: 'living', x: 2.36, z: 2.2, turn: -2.3, wide: 0.5, tall: 1.3 },
  toaster: { room: 'kitchen', x: 2.5, z: -5.66, y: KITCHEN.counter, wide: 0.36, tall: 0.4, hangs: true },
  'bubble lamp': { room: 'bedroom', x: 1.2, z: -2.7, y: UPSTAIRS, floor: UPSTAIRS, turn: Math.PI, wide: 0.36, tall: 1.2 },
  'mirror ball': { room: 'living', x: -0.95, z: 0.3, y: 2.35, wide: 0.5, tall: 0.5, hangs: true },
  trampoline: { room: 'outside', x: 2.5, z: -8.7, wide: 2.1, tall: 0.3, hangs: true }, // he goes on it, not around it
}
// What's in his way because of it.
export const goodsBox = (id) => {
  const { x, z, y = 0, wide, tall } = GOODS[id]
  return { ...around({ x, z }, wide, wide, y + tall), bottom: y }
}

// --- What his parents do all day ---

const [NORTH, EAST, WEST] = [Math.PI, Math.PI / 2, -Math.PI / 2]
// How much room they like, and how little they can squeeze through. Nobody goes out in the rain gutter years.
const WIDE = { wide: 0.6, least: 0.34, keepOut: ['outside'] }
export const HER_WAY = { from: { x: 0.6, z: -0.6, y: 0 }, ...WIDE }
export const HIS_WAY = HER_WAY
// at: where they stop. turn: which way they look. sits: where they end up, if that's on something, and how high. lies: on their back.
// night: only when it's dark. The middle of the bed is a science experiment, so they each have a side.
export const LEMOM_HABITS = [
  { id: 'flip', at: [KITCHEN.stove.x, -4.85], turn: NORTH, lasts: [16, 24] },
  { id: 'serve', at: [-0.72, KITCHEN.table.z], turn: WEST, lasts: [10, 14] },
  { id: 'stretch', at: [LIVING.telly.x, -0.62], turn: NORTH, lasts: [16, 22] },
  { id: 'fold', at: [LAUNDRY.pile.x - 0.15, -4.45], turn: NORTH, lasts: [14, 20] },
  { id: 'dust', at: [BEDROOM.shelf.x - 0.1, -5.05], floor: UPSTAIRS, turn: NORTH, lasts: [12, 18] },
  { id: 'sleep', at: [-1.75, -3.2], floor: UPSTAIRS, turn: NORTH, sits: [PARENTS.bed.x - 0.38, 0.78, -4.3], lies: true, night: true },
]
export const SODA_HABITS = [
  { id: 'paper', at: [LIVING.sofa.x, 1.18], turn: NORTH, sits: [LIVING.sofa.x, 0.4, 1.86], lasts: [22, 32] },
  { id: 'tinker', at: [4.12, GARAGE.car.z + 0.35], turn: EAST, lasts: [16, 24] },
  { id: 'tape', at: [2.18, -0.5], turn: EAST, lasts: [12, 18] },
  { id: 'peek', at: [KITCHEN.fridge.x, -4.85], turn: NORTH, lasts: [10, 14] },
  { id: 'nap', at: [-0.82, -3.35], floor: UPSTAIRS, turn: WEST, sits: [PARENTS.bed.x, 0.78, -4.3], lies: true, lasts: [22, 30] },
  { id: 'sleep', at: [-0.82, -3.35], floor: UPSTAIRS, turn: WEST, sits: [PARENTS.bed.x + 0.38, 0.78, -4.3], lies: true, night: true },
]
// Where they wait for him the first time he comes home.
export const WELCOME = { lemom: 'stretch', soda: 'tape' }

// --- It gets nicer as he earns ---

// What's fixed so far, in the order things get fixed: one for every job that's paid and every problem he solves.
export const FIXES = ['lights', 'roof', 'flowers', 'rug', 'telly', 'paint']
export function fixed({ jobs = {}, solved = [] }) {
  const earned = Object.values(jobs).filter((state) => state === 'done').length + solved.length
  return FIXES.slice(0, earned)
}
