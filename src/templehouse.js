// The Temple of Ten Thousand Wipes: one tall hall, three clouds and a very large light bulb. Plain numbers, no graphics.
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
const PILLARS = [-4.8, 4.8].flatMap((x) => [-5.75, -2.6, 1.6, 5.3].map((z) => ({ x, z })))
export { PILLARS }

// low: whoever weighs nothing can float right over it.
const around = ({ x, z }, wide, deep, top) => ({ minX: x - wide / 2, maxX: x + wide / 2, minZ: z - deep / 2, maxZ: z + deep / 2, top, low: true })
const cloud = ({ x, y, z, wide, deep }) => ({ minX: x - wide / 2, maxX: x + wide / 2, minZ: z - deep / 2, maxZ: z + deep / 2, low: y, high: y, steps: 1, hollow: true })

export const TEMPLE = createHouse({
  height: TALL,
  top: () => 5.42, // as high as his head goes before there's a beam
  bottomless: true, // it's a well
  rooms: { hall: { ...HALL, flights: CLOUDS.map(cloud) } },
  doors: [],
  basket: { x: WELL.x, z: WELL.z, radius: WELL.radius, rim: WELL.rim },
  solids: [
    around(WATT, 3.1, 1.9, WATT.plinth), around(WATT, 2.5, 1.5, WATT.lap), around({ x: WATT.x, z: WATT.z - 0.05 }, 1.75, 1.5, WATT.head),
    around({ x: TABLET.x, z: TABLET.z - 0.14 }, TABLET.width + 0.3, 0.26, TABLET.y + TABLET.height / 2 + 0.12),
    around(GONG, 1.9, 0.5, GONG.high), around(SLATE, SLATE.deep, SLATE.wide, SLATE.high), around(TEA, 1.05, 1.05, TEA.high),
    around(TREE, 0.75, 0.75, 1.5), around(BURNER, 0.62, 0.62, BURNER.high), around(SLIPPER_RACK, SLIPPER_RACK.wide, 0.4, 0.5),
    ...PILLARS.map((pillar) => around(pillar, 0.44, 0.44, TALL)),
  ],
  // Where the money is hidden.
  nooks: {
    'in the slippers': [SLIPPER_RACK.x - 0.3, 0.42, SLIPPER_RACK.z - 0.15],
    'under Burnadette': [BURNER.x, 0.15, BURNER.z + 0.3],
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
]
// And whoever came to see her.
export const DISH_SIZE = { from: { x: 0, z: 4.6, y: 0 }, wide: 0.4, least: 0.26 }
export const DISH_HABITS = [
  { id: 'waits', at: [1.5, 3.9], turn: -0.6, lasts: [14, 22] },
  { id: 'tea', at: [-3.35, -1.75], turn: 0, lasts: [20, 30] },
  { id: 'confess', at: [3.4, -1.1], turn: Math.PI / 2, lasts: [15, 20] },
]
