// The inside of Mr. Floorunder's: four rooms full of water. It's much bigger than it looks from the driveway. Plain numbers, no graphics.
import { createHouse } from './house.js'

export const HIGH = 3.6
export const PARLOR = { minX: -3.6, maxX: 3.6, minZ: 0, maxZ: 5.4 }
export const KITCHEN = { minX: 3.8, maxX: 8.6, minZ: 0, maxZ: 4.8 }
export const BEDROOM = { minX: -3.6, maxX: 1.2, minZ: -5.2, maxZ: -0.2 }
export const BATHROOM = { minX: 1.4, maxX: 6.4, minZ: -5.2, maxZ: -0.2 }

// The front door is a plug, on the inside too.
export const HATCH = { x: 2, y: 1.25, z: PARLOR.maxZ, radius: 0.8 }
export const WINDOW = { x: -1.5, y: 1.6, width: 3.4, height: 1.9 }
export const ENTRY = { x: HATCH.x, y: 1.5, z: PARLOR.maxZ - 0.75 }

// Where everything stands. Nothing in here had to be carried in. It sank.
export const ARMCHAIR = { x: -1.5, z: 1.45 }
export const CASTLE = { x: 2, z: 1.35, high: 1.75 }
export const CHEST = { x: -2.95, z: 0.6 }
export const BIRD = { x: -3.1, z: 2.75, up: 1.1 }
export const ENID = { x: 3.1, z: 4.75 }
export const LAMP = { x: 0.2, y: 3.05, z: 2.9 }
export const FRAME = { x: PARLOR.minX, y: 1.85, z: 4.35 } // a picture frame with nobody in it. Most of the time
export const VOLCANO = { x: 7.85, z: 0.8, high: 1.05 }
export const COUNTER = { x: 8.28, z: 3.05, high: 0.92 }
export const TABLE = { x: 6, z: 2.7, high: 0.78 }
export const SHELF = { x: 4.1, y: 1.5, z: 4.45 }
export const BED = { x: -2.3, z: -4.1, wide: 2, deep: 1.7, high: 0.42 }
export const TY = { x: 0.5, z: -4.92, high: 1.9 }
export const PUMP = { x: 2.2, z: -4.55, high: 0.8 }
export const TUB = { x: 5.25, z: -4.2, low: 2.75 } // it hangs from the ceiling, upside down, or the air would fall out
export const BASIN = { x: 6.12, z: -1.35, high: 0.9 }
export const SCALE = { x: 5.55, z: -0.62 }
export const WEEDS = { x: 4.2, z: 0.45, high: 0.5 } // he waters them. With air
export const LEAK = { x: 2.75, y: 1.15, z: -4.1 } // where the hose has its hole

// What he gets up to in here. at: where he does it, tail first. up: 0 lying flat, 1 on his tail. yaw: which way he faces.
// from: the open water next to it, where he comes from and leaves to.
export const HIS_SPOTS = {
  telly: { at: { x: ARMCHAIR.x, y: 0.5, z: ARMCHAIR.z + 0.12 }, up: 1, yaw: 0, from: { x: ARMCHAIR.x, y: 1.6, z: 2.35 } },
  portrait: { at: { x: FRAME.x + 0.09, y: FRAME.y - 0.68, z: FRAME.z }, up: 1, yaw: Math.PI / 2, from: { x: -2.6, y: 1.85, z: 4.35 } },
  watering: { at: { x: 4.72, y: 0.85, z: 1.05 }, up: 1, yaw: Math.atan2(WEEDS.x - 4.72, WEEDS.z - 1.05), from: { x: 5.1, y: 1.5, z: 1.4 } },
  iron: { at: { x: COUNTER.x - 0.02, y: COUNTER.high + 0.02, z: 2.75 }, up: 0, yaw: 0, from: { x: 7.3, y: 1.7, z: 3.05 } },
  sand: { at: { x: BED.x, y: 0.33, z: BED.z - 0.05 }, up: 0, yaw: 0, from: { x: BED.x, y: 1.3, z: -3.6 } },
  bath: { at: { x: TUB.x, y: 2.37, z: TUB.z }, up: 1, yaw: 0, from: { x: 4.5, y: 1.9, z: -3.2 } },
  // Only on the day there is one.
  leak: { at: { x: LEAK.x + 0.5, y: 0.7, z: LEAK.z + 0.6 }, up: 1, yaw: Math.atan2(-0.5, -0.6), from: { x: 3.6, y: 1.6, z: -3.1 } },
}

const around = ({ x, z }, wide, deep, top, bottom) => ({ minX: x - wide / 2, maxX: x + wide / 2, minZ: z - deep / 2, maxZ: z + deep / 2, top, ...(bottom && { bottom }) })
const ring = (id, between, at, sill, wide) => ({ id, between, at, sill, width: wide, height: wide, arch: true, round: true })

export const AQUARIUM = createHouse({
  height: HIGH,
  water: true,
  bottomless: true, // nobody in here has ever seen Enid full
  rooms: { parlor: PARLOR, kitchen: KITCHEN, bedroom: BEDROOM, bathroom: BATHROOM },
  // Nobody in here needs a floor, so the doors are wherever there was room for a hole.
  doors: [
    ring('kitchen ring', ['parlor', 'kitchen'], 2.5, 0.45, 1.6),
    ring('bedroom ring', ['bedroom', 'parlor'], -1.7, 1.75, 1.5),
    ring('bathroom ring', ['bathroom', 'kitchen'], 5.1, 1.55, 1.5),
    ring('back ring', ['bedroom', 'bathroom'], -2.4, 0.55, 1.5),
  ],
  basket: { ...ENID, radius: 0.3, rim: 0.6 },
  solids: [
    around(ARMCHAIR, 1.1, 0.95, 0.95),
    around(CASTLE, 1.1, 1.1, CASTLE.high),
    around(CHEST, 0.95, 0.62, 0.72),
    around(BIRD, 0.5, 0.5, 1.5),
    around(ENID, 0.6, 0.6, 0.66),
    around(LAMP, 0.5, 0.5, HIGH, LAMP.y - 0.35),
    around(VOLCANO, 1.2, 1.2, VOLCANO.high),
    around(COUNTER, 0.64, 2.4, COUNTER.high),
    around(TABLE, 1, 1, TABLE.high),
    around(WEEDS, 0.5, 0.5, WEEDS.high),
    around(BED, BED.wide, BED.deep, BED.high),
    around(TY, 1.05, 0.5, TY.high),
    around(PUMP, 0.75, 0.7, PUMP.high),
    around(TUB, 2, 0.95, HIGH, TUB.low),
    around(BASIN, 0.52, 0.9, BASIN.high),
  ],
  // Where the money is hidden.
  nooks: {
    'in the castle': [CASTLE.x, 1.2, CASTLE.z + 0.45],
    'behind the soup cans': [SHELF.x, SHELF.y + 0.12, SHELF.z],
    'up his sleeve': [TY.x - 0.3, 1.15, TY.z + 0.25],
    'under Wayne': [SCALE.x, 0.1, SCALE.z],
  },
})
