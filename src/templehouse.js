// The Temple of Ten Thousand Wipes: one tall hall with a very large light bulb, a garden, a bath house, a kitchen and a bell tower. Plain numbers, no graphics.
import { createHouse } from './house.js'

export const TALL = 6.8
export const HALL = { minX: -5, maxX: 5, minZ: -6, maxZ: 6 }
export const FRONT = { x: 0, wide: 1.7, tall: 2.4 } // the paper doors

// Where everything stands.
export const WATT = { x: 0, z: -4.75, plinth: 0.7, lap: 1.75, head: 4.55 }
export const TABLET = { x: 0, y: 1.28, z: -3.12, width: 2.2, height: 1.5 }
export const RUNNER = { x: 0, z: 1.35, width: 1.9, height: 5.4 }
export const WEBS = { x: 0.7, y: 5.7, z: -0.9, width: 4.4, height: 3.2 }
export const GONG = { x: 3.75, z: 3.5, high: 2.1 }
export const WELL = { x: -3.6, z: 3.7, radius: 0.52, rim: 0.74 }
export const SLATE = { x: 4.42, z: -1.1, wide: 1.5, deep: 1.1, high: 2.25 }
export const TEA = { x: -3.35, z: -0.7, high: 0.4 }
export const CUSHION = { x: -2.05, z: 2.2 }
export const TREE = { x: -4.35, z: -4.1, high: 0.78 }
export const BURNER = { x: 2.55, z: -3.15, high: 0.95 }
export const SLIPPER_RACK = { x: 2.05, z: 5.7, wide: 1.5 }
export const NEST = { x: 0, y: WATT.head + 0.12, z: WATT.z }
// What they stand on is foam, so he can come up through it.
export const CLOUDS = [
  { x: 2.65, y: 2.1, z: 1.1, wide: 1.8, deep: 1.4 },
  { x: -2.1, y: 3, z: -0.9, wide: 1.8, deep: 1.5 },
  { x: 0.9, y: 3.85, z: -1.75, wide: 2.1, deep: 1.9 },
]
// Through the four doors.
export const GARDEN = {
  minX: -10.8, maxX: -5.2, minZ: -2.4, maxZ: 4.4, tall: TALL,
  fence: 2.5, // high
  sand: { x: -8.15, z: -0.75, width: 3.4, height: 2.3 },
  moss: { x: -7.9, y: 1.25, width: 3.2, height: 1.5 }, // on the south wall
  pond: { x: -9.55, z: 2.95, radius: 0.85 },
  stones: { x: -5.95, z: -1.75, high: 1.3 },
  rake: { x: -6.05, z: 1.75 },
}
export const BATH = {
  minX: 5.2, maxX: 9.8, minZ: -2, maxZ: 3.8, tall: 3.2,
  tub: { x: 8.65, z: -0.8, radius: 0.88, high: 0.82 },
  mirror: { x: 6.55, y: 1.55, width: 1.9, height: 1.5 }, // on the north wall
  fizz: { x: 7.45, z: 2.05, width: 3, height: 2.5 },
  stool: { x: 5.65, z: -1.45 },
}
export const KITCHEN = {
  minX: -6, maxX: -0.8, minZ: -10.4, maxZ: -6.2, tall: 3,
  counter: 0.9, deep: 0.72,
  pot: { x: -3.4, z: -9.98 },
  table: { x: -1.55, z: -7.35, high: 0.72 },
  rice: { x: -3.75, z: -8.05, width: 2.9, height: 2.1 },
  tea: { y: 1.6, z: -8.1, width: 2.3, height: 1.4 }, // the west one
  sacks: { x: -5.55, z: -6.62 },
}
export const TOWER = {
  minX: 1, maxX: 5, minZ: -10.2, maxZ: -6.2, tall: 8.8,
  bell: { x: 3, z: -8.2, radius: 0.72, bottom: 2.75, top: 4.15 },
  popcorn: { x: 3, z: -8.45, width: 3.1, height: 2.5 },
  webs: { x: 3, y: 7.7, z: -8.2, width: 3.5, height: 3.4 },
}
export const TOWER_CLOUDS = [
  { x: 4.2, y: 2.1, z: -7.05, wide: 1.4, deep: 1.4 },
  { x: 1.8, y: 3.8, z: -7.05, wide: 1.4, deep: 1.4 },
  { x: 3.1, y: 5.6, z: -9.2, wide: 2, deep: 1.6 },
]
const PILLARS = [-4.8, 4.8].flatMap((x) => [-5.75, -2.6, 1.6, 5.3].map((z) => ({ x, z })))
export { PILLARS }

// low: whoever weighs nothing can float right over it.
const around = ({ x, z }, wide, deep, top) => ({ minX: x - wide / 2, maxX: x + wide / 2, minZ: z - deep / 2, maxZ: z + deep / 2, top, low: true })
const cloud = ({ x, y, z, wide, deep }) => ({ minX: x - wide / 2, maxX: x + wide / 2, minZ: z - deep / 2, maxZ: z + deep / 2, low: y, high: y, steps: 1, hollow: true })

// As high as his head goes before there's a beam, wherever he is.
const BEAMS = { hall: 5.42, garden: 6.2, bath: 2.95, kitchen: 2.75, tower: 7.42 }
const rooms = { hall: { ...HALL, flights: CLOUDS.map(cloud) }, garden: GARDEN, bath: BATH, kitchen: KITCHEN, tower: { ...TOWER, flights: TOWER_CLOUDS.map(cloud) } }
const door = (id, room, at) => ({ id, between: ['hall', room], at, width: 1.1, height: 2.15 })

export const TEMPLE = createHouse({
  height: TALL,
  top: (x, z) => BEAMS[TEMPLE.roomAt(x, z, 0)] ?? BEAMS.hall,
  bottomless: true, // it's a well
  rooms,
  doors: [door('garden', 'garden', 0.65), door('bath', 'bath', 0.65), door('kitchen', 'kitchen', -2.9), door('tower', 'tower', 2.9)],
  basket: { x: WELL.x, z: WELL.z, radius: WELL.radius, rim: WELL.rim },
  solids: [
    around(WATT, 3.1, 1.9, WATT.plinth), around(WATT, 2.5, 1.5, WATT.lap), around({ x: WATT.x, z: WATT.z - 0.05 }, 1.75, 1.5, WATT.head),
    around({ x: TABLET.x, z: TABLET.z - 0.14 }, TABLET.width + 0.3, 0.26, TABLET.y + TABLET.height / 2 + 0.12),
    around(GONG, 1.9, 0.5, GONG.high), around(SLATE, SLATE.deep, SLATE.wide, SLATE.high), around(TEA, 1.05, 1.05, TEA.high),
    around(TREE, 0.75, 0.75, 1.5), around(BURNER, 0.62, 0.62, BURNER.high), around(SLIPPER_RACK, SLIPPER_RACK.wide, 0.4, 0.5),
    ...PILLARS.map((pillar) => around(pillar, 0.44, 0.44, TALL)),
    around(GARDEN.pond, 1.6, 1.6, 0.3), around(GARDEN.stones, 0.6, 0.6, GARDEN.stones.high),
    around(BATH.tub, 1.7, 1.7, BATH.tub.high), around(BATH.stool, 0.45, 0.45, 0.42),
    { minX: KITCHEN.minX, maxX: KITCHEN.maxX, minZ: KITCHEN.minZ, maxZ: KITCHEN.minZ + KITCHEN.deep, top: KITCHEN.counter, low: true }, around(KITCHEN.table, 0.9, 0.9, KITCHEN.table.high), around(KITCHEN.sacks, 0.72, 0.6, 0.95),
    { ...around(TOWER.bell, 1.3, 1.3, TOWER.bell.top), bottom: TOWER.bell.bottom },
  ],
  // Where the money is hidden.
  nooks: {
    'in the slippers': [SLIPPER_RACK.x - 0.3, 0.42, SLIPPER_RACK.z - 0.15],
    'under Frankie': [BURNER.x, 0.15, BURNER.z + 0.3],
    'behind Bon-sigh': [TREE.x + 0.1, 0.95, TREE.z + 0.2],
    'on Cloud Eight': [CLOUDS[1].x - 0.45, CLOUDS[1].y + 0.1, CLOUDS[1].z - 0.3],
  },
})

// What she does all day. See life.js.
export const SEPTIC_SIZE = { from: { x: 0, z: 4.6, y: 0 }, wide: 0.5, least: 0.32 }
export const SEPTIC_HABITS = [
  { id: 'tea', at: [-3.35, 0.35], turn: Math.PI, lasts: [24, 36] },
  { id: 'meditate', at: [CUSHION.x, CUSHION.z], turn: 0.5, lasts: [24, 38] },
  { id: 'polish', at: [-1.95, -3.75], turn: 2.3, lasts: [16, 24] },
  { id: 'listen', at: [3.35, -0.15], turn: 2.3, lasts: [18, 28] },
  { id: 'trim', at: [-3.55, -3.55], turn: -2.2, lasts: [14, 22] },
  { id: 'incense', at: [2.65, -2.1], turn: Math.PI, lasts: [12, 18] },
  { id: 'wish', at: [-2.75, 4.55], turn: -2.4, lasts: [10, 16] },
  { id: 'rake', at: [-6.75, 1.05], turn: -2.3, lasts: [18, 28] },
  { id: 'soak', at: [8.65, 0.62], turn: Math.PI, lasts: [20, 30] },
  { id: 'cook', at: [KITCHEN.pot.x, -9.2], turn: Math.PI, lasts: [18, 26] },
  { id: 'echo', at: [3, -7.3], turn: Math.PI, lasts: [12, 18] },
]
// And whoever came to see her.
export const DISH_SIZE = { from: { x: 0, z: 4.6, y: 0 }, wide: 0.4, least: 0.26 }
export const DISH_HABITS = [
  { id: 'waits', at: [1.5, 3.9], turn: -0.6, lasts: [14, 22] },
  { id: 'tea', at: [-3.35, -1.75], turn: 0, lasts: [20, 30] },
  { id: 'confess', at: [3.4, -1.1], turn: Math.PI / 2, lasts: [15, 20] },
]
