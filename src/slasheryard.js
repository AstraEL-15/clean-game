// Mr. Slasher's yard, at the very end of the street: a tree with a house in it, a shed, a coffin that makes coffee, and one grave too many. Plain numbers, no graphics.
import { createHouse } from './house.js'

export const TREE = { x: 0, z: -3.5, radius: 1.3 }
export const PATIO = { x: 0, z: 1.4, width: 4.6, height: 3.8 }
export const SHED = { minX: -7.2, maxX: -5.1, minZ: -4, maxZ: -0.2, high: 2.3 }
export const WALL = { x: SHED.maxX, y: 1.2, z: -2.1, width: 3.3, height: 1.9 } // of the shed. It looks east
export const LID = { x: 3.55, y: 1.16, z: -3.25, width: 1.04, height: 1.6 }
export const BED = { x: -5.45, z: 2.15, wide: 2.3, deep: 2.5 } // for tomatoes
export const SCARECROW = { x: -6.75, z: 4.35 }
export const POND = { x: -4, z: 5, radius: 0.72 }
export const STUMP = { x: 3.95, z: 3.85, high: 0.5 }
export const GRAVES = [{ x: 6.5, z: -1.5 }, { x: 6.65, z: 0.35 }, { x: 6.45, z: 2.2 }]
export const SHOVEL = { x: 1.75, z: -5.35 }
// Nobody. Really, nobody.
export const SECRET = { x: -0.2, z: -5.5 }
export const OUTSIDE = {
  minX: -7.6, maxX: 7.6, minZ: -6.3, maxZ: 6.2,
  gate: { x: 0, wide: 2.4 },
  basket: { x: 2.75, z: 5.1 },
}
const around = ({ x, z }, wide, deep, top) => ({ minX: x - wide / 2, maxX: x + wide / 2, minZ: z - deep / 2, maxZ: z + deep / 2, top })

export const YARD = createHouse({
  height: 9,
  rooms: {},
  outside: OUTSIDE,
  doors: [],
  basket: { ...OUTSIDE.basket, radius: 0.36, rim: 0.56 },
  solids: [
    around(TREE, TREE.radius * 1.75, TREE.radius * 1.75, 9),
    { minX: SHED.minX, maxX: SHED.maxX, minZ: SHED.minZ, maxZ: SHED.maxZ, top: SHED.high },
    around({ x: LID.x, z: LID.z - 0.36 }, 1.2, 0.7, 2.1),
    around(BED, BED.wide, BED.deep, 1.1),
    around(SCARECROW, 0.5, 0.5, 1.9),
    around(POND, 1.2, 1.2, 0.2),
    around(STUMP, 0.75, 0.75, STUMP.high),
    around(SHOVEL, 0.3, 0.3, 1.2),
    ...GRAVES.map((spot) => around(spot, 0.34, 0.8, 0.95)),
  ],
  // Where the money is hidden.
  nooks: {
    'in the coin slot': [LID.x + 0.52, 1.1, LID.z + 0.05],
    'under Graham': [GRAVES[1].x - 0.3, 0.12, GRAVES[1].z],
    "under Hayden's hat": [SCARECROW.x, 1.95, SCARECROW.z],
  },
})

// What Mr. Slasher does all day. He needs a lot of room, and he goes around things on purpose.
export const SLASHER_SIZE = { from: { x: 0, z: 5.2, y: 0 }, wide: 0.8, least: 0.45 }
export const SLASHER_HABITS = [
  { id: 'knit', at: [STUMP.x, 3.2], turn: Math.PI + 0.5, lasts: [26, 40] },
  { id: 'sing', at: [-3.6, 2.3], turn: -Math.PI / 2, lasts: [20, 30] },
  { id: 'ducks', at: [-2.85, 4.75], turn: -Math.PI / 2 + 0.2, lasts: [18, 28] },
  { id: 'hug', at: [0.1, -1.72], turn: Math.PI, lasts: [14, 20] },
  { id: 'coffee', at: [3.45, -1.95], turn: Math.PI, lasts: [14, 22] },
]
