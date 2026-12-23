// Mr. Floorunder's: a fish tank the size of a house, with a driveway he can't find himself on. Plain numbers, no graphics.
import { createHouse } from './house.js'

export const TANK = { minX: -7, maxX: 7, minZ: -12, maxZ: -4.4, high: 4.7 } // the house itself
export const OUTSIDE = {
  minX: -7.4, maxX: 7.4, minZ: -4.2, maxZ: 6.4,
  gate: { x: 0, wide: 2.6 },
  bin: { x: 4.3, z: 1.9 },
  clam: { x: 2.7, z: 5.75 },
  mat: { x: 0, z: -3.62 },
  coral: { x: -6, z: 1.7 },
  filter: { x: 5.3, z: -3.86 },
  tub: { x: -4.7, z: 4.1 }, // how he goes shopping
  weeds: [{ x: 6.6, z: 5.4 }, { x: -6.7, z: -2.9 }, { x: 6.7, z: 0.2 }],
}
const around = ({ x, z }, wide, deep, top) => ({ minX: x - wide / 2, maxX: x + wide / 2, minZ: z - deep / 2, maxZ: z + deep / 2, top })

export const FLOUNDER_HOUSE = createHouse({
  height: 9,
  rooms: {},
  outside: OUTSIDE,
  doors: [],
  basket: { ...OUTSIDE.bin, radius: 0.3, rim: 0.62 },
  solids: [
    around(OUTSIDE.clam, 0.4, 0.4, 1.3),
    around(OUTSIDE.coral, 1, 0.8, 1),
    around(OUTSIDE.filter, 1.5, 0.7, 3),
    around(OUTSIDE.tub, 1.9, 1, 0.75),
    ...OUTSIDE.weeds.map((spot) => around(spot, 0.4, 0.4, 2)),
  ],
  // Where the money is hidden.
  nooks: {
    'in Clam-entine': [OUTSIDE.clam.x, 1.12, OUTSIDE.clam.z],
    'under Matt': [OUTSIDE.mat.x, 0.08, OUTSIDE.mat.z],
    'in Barry': [OUTSIDE.coral.x + 0.1, 0.8, OUTSIDE.coral.z],
  },
})
