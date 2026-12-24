// Up in Trunky Dory: four open cabins around a very old trunk, a line up to each of them, and a net under everything. Plain numbers, no graphics.
import { createHouse } from './house.js'

export const TRUNK = { x: 0, z: 0, radius: 1.12 }
const [EDGE, FAR, NEAR, SIDE] = [2.2, 7, 0.9, 5.6] // where the floors stop, and where the walls are
export const ROOMY = 3 // meters from every floor to its ceiling
const left = { minX: -FAR, maxX: -EDGE }
const right = { minX: EDGE, maxX: FAR }
const front = { minZ: NEAR, maxZ: SIDE }
const back = { minZ: -SIDE, maxZ: -NEAR }
// From low to high, the way they hang when you look up from the yard.
export const CABINS_IN = {
  den: { ...left, ...front, floor: 2.2 },
  kitchen: { ...right, ...front, floor: 4.1 },
  bedroom: { ...left, ...back, floor: 6 },
  stage: { ...right, ...back, floor: 7.9 },
}
const [WEST, EAST] = [Math.PI / 2, -Math.PI / 2]
const line = (id, x, z) => ({ id, x, z, low: 0, high: CABINS_IN[id].floor, yaw: x < 0 ? WEST : EAST })
export const LINES = [line('den', -EDGE, 3.2), line('kitchen', EDGE, 3.2), line('bedroom', -EDGE, -3.2), line('stage', EDGE, -3.2)]
export const GAP = 1.2 // meters without a railing, right where the line comes up
export const HATCH = { x: 0, z: 5.05, radius: 0.6 } // the way out: down through the front door, which is in the floor

// Where everything stands.
export const ROCKER = { x: -6.05, z: 4.7, high: 0.62 }
export const SHELF = { x: -5.6, z: 1.12, wide: 2.2, deep: 0.42, high: 1.9 }
export const CACTUS = { x: -2.75, z: 5.15, high: 0.7 }
export const RUG = { x: -4.55, z: 3.05, width: 3, height: 2.6 }
export const BOARD = { x: -FAR + 0.07, y: 1.55, z: 2.95, width: 2.3, height: 1.45 }
export const COUNTER = { minX: 2.9, maxX: FAR, minZ: SIDE - 0.68, maxZ: SIDE, high: 0.92 }
export const OVEN = { x: 6.2, z: SIDE - 0.36 }
export const TILES = { x: 4.45, y: 1.62, z: SIDE - 0.05, width: 2.6, height: 1.1 }
export const JAM = { x: 4.35, z: 2.95, width: 2.8, height: 2.6 }
export const TABLE = { x: 6.25, z: 1.75, radius: 0.42, high: 0.62 }
export const BED = { minX: -6.95, maxX: -5.05, minZ: -5.45, maxZ: -2.2, high: 0.62 }
export const CRUMBS = { x: -3.8, z: -3.3, width: 2.1, height: 2.7 }
export const LACE = { x: -4.7, y: ROOMY - 0.16, z: -3.4, width: 2.8, height: 2.6 }
export const VANITY = { x: -3.15, z: -1.14, wide: 1.2, deep: 0.42, high: 0.78 }
export const AMP = { x: 6.2, z: -4.95, wide: 1.3, deep: 0.8, high: 1.9 }
export const DRUMS = { x: 3.35, z: -4.85, radius: 0.62, high: 0.95 }
export const MIKE = { x: 3.05, z: -1.95, high: 1.7 }
export const TRIANGLE = { x: 5.65, z: -1.35, high: 1.75 }
export const SUDS = { x: 4.6, z: -3.05, width: 2.8, height: 2.3 }
export const POSTER = { x: FAR - 0.07, y: 1.55, z: -3.05, width: 1.9, height: 1.45 }
// Four plugs for one amplifier. He didn't have a socket with room for all of them.
export const PLUGS = {
  den: { x: -3.6, y: CABINS_IN.den.floor + 0.55, z: NEAR + 0.12 },
  kitchen: { x: 3.4, y: CABINS_IN.kitchen.floor + 0.55, z: NEAR + 0.12 },
  bedroom: { x: -4.7, y: CABINS_IN.bedroom.floor + 0.55, z: -NEAR - 0.12 },
  stage: { x: AMP.x - 0.25, y: CABINS_IN.stage.floor + 0.55, z: AMP.z + 0.48 },
}
// The bucket on a rope. It goes wherever he goes.
export const BASKET_AT = {
  net: { x: 1.35, y: 0.62, z: 2.35 },
  den: { x: -1.72, y: CABINS_IN.den.floor + 0.72, z: 2.1 },
  kitchen: { x: 1.72, y: CABINS_IN.kitchen.floor + 0.72, z: 2.1 },
  bedroom: { x: -1.72, y: CABINS_IN.bedroom.floor + 0.72, z: -2.1 },
  stage: { x: 1.72, y: CABINS_IN.stage.floor + 0.72, z: -2.1 },
}

const inCabin = ({ minX, maxX, minZ, maxZ }, x, z) => x >= minX && x <= maxX && z >= minZ && z <= maxZ
const overhead = (x, z) => Object.values(CABINS_IN).find((cabin) => inCabin(cabin, x, z))
// Which cabin somebody is in, or 'net'.
export const cabinAt = ({ x, y, z }) => Object.keys(CABINS_IN).find((name) => inCabin(CABINS_IN[name], x, z) && y > CABINS_IN[name].floor - 0.25) ?? 'net'
// Where to go first if you want to be at some spot: the spot itself, the line that leads up to it, or the edge you can fall off.
export function wayUp(from, to) {
  const [here, there] = [cabinAt(from), cabinAt(to)]
  if (here === there) return to
  if (here !== 'net') {
    const { x, z, high } = LINES.find(({ id }) => id === here)
    return { x, y: high + 1.1, z }
  }
  const { x, z } = LINES.find(({ id }) => id === there)
  return { x, y: 1.9, z }
}

// Something on the floor of a cabin. You can walk under it, if you're under that floor.
const on = (name, { minX, maxX, minZ, maxZ }, high) => ({ minX, maxX, minZ, maxZ, bottom: CABINS_IN[name].floor, top: CABINS_IN[name].floor + high, low: true })
const around = ({ x, z }, wide, deep = wide) => ({ minX: x - wide / 2, maxX: x + wide / 2, minZ: z - deep / 2, maxZ: z + deep / 2 })
// The wall on the side of the trunk, and a railing with a gap in it.
const sides = Object.entries(CABINS_IN).flatMap(([name, { minX, maxX, minZ, maxZ }]) => {
  const inner = minZ > 0 ? { minX, maxX, minZ: minZ - 0.12, maxZ: minZ } : { minX, maxX, minZ: maxZ, maxZ: maxZ + 0.12 }
  const { x, z } = LINES.find(({ id }) => id === name)
  const rail = { minX: x - 0.05, maxX: x + 0.05 }
  return [on(name, inner, ROOMY), on(name, { ...rail, minZ, maxZ: z - GAP / 2 }, 0.9), on(name, { ...rail, minZ: z + GAP / 2, maxZ }, 0.9)]
})

// The edge of every floor: nobody rises straight through it.
const edges = Object.values(CABINS_IN).map(({ minX, maxX, minZ, maxZ, floor }) => ({ minX, maxX, minZ, maxZ, bottom: floor - 0.3, top: floor, low: true }))

export const TREE_HOUSE = createHouse({
  height: 11.4,
  bottomless: true, // the bucket goes all the way down
  // From below there are floors in the way, and from above there are roofs.
  top(x, z, y = 0) {
    const cabin = overhead(x, z)
    return !cabin ? 11.2 : y < cabin.floor - 0.3 ? cabin.floor - 0.46 : cabin.floor + ROOMY - 0.12
  },
  rooms: { tree: { minX: -FAR, maxX: FAR, minZ: -SIDE, maxZ: SIDE, flights: Object.values(CABINS_IN).map(({ minX, maxX, minZ, maxZ, floor }) => ({ minX, maxX, minZ, maxZ, low: floor, high: floor, steps: 1, hollow: true })) } },
  doors: [],
  basket: { ...BASKET_AT.net, radius: 0.28, rim: 0.8 },
  solids: [
    { ...around(TRUNK, TRUNK.radius * 1.8), top: 12 },
    ...sides, ...edges,
    on('den', around(ROCKER, 0.95), ROCKER.high + 0.6), on('den', around(SHELF, SHELF.wide, SHELF.deep), SHELF.high), on('den', around(CACTUS, 0.5), 1.4),
    on('kitchen', COUNTER, COUNTER.high), on('kitchen', around(TABLE, TABLE.radius * 1.8), TABLE.high),
    on('bedroom', BED, BED.high), on('bedroom', around(VANITY, VANITY.wide, VANITY.deep), VANITY.high),
    on('stage', around(AMP, AMP.wide, AMP.deep), AMP.high), on('stage', around(DRUMS, DRUMS.radius * 2), DRUMS.high), on('stage', around(MIKE, 0.24), MIKE.high), on('stage', around(TRIANGLE, 0.9, 0.2), TRIANGLE.high),
  ],
  // Where the money is hidden. He says he doesn't know how it got there.
  nooks: {
    'in the jar of left socks': [SHELF.x + 0.55, CABINS_IN.den.floor + 1.12, SHELF.z],
    'in the tooth mug': [VANITY.x + 0.4, CABINS_IN.bedroom.floor + VANITY.high + 0.1, VANITY.z],
    'inside the gingerbread house': [3.45, CABINS_IN.kitchen.floor + COUNTER.high + 0.2, SIDE - 0.34],
    'in the drum': [DRUMS.x, CABINS_IN.stage.floor + 0.35, DRUMS.z + 0.4],
  },
})

// What he does all day. Surprisingly gentle, all of it. See life.js.
const habit = (id, cabin, x, z, turn, lasts) => ({ id, at: [x, z], floor: CABINS_IN[cabin].floor, turn, lasts })
export const HIS_HABITS = [
  habit('rock', 'den', -5.35, 4.15, 2.3, [26, 40]),
  habit('sorry', 'den', -3.35, 4.65, 0.85, [16, 24]),
  habit('bake', 'kitchen', 5.7, 4.4, 0, [22, 32]),
  habit('tea', 'kitchen', 5.25, 1.95, 1.75, [22, 34]),
  habit('story', 'bedroom', -4.45, -3.9, -Math.PI / 2, [26, 40]),
  habit('comb', 'bedroom', -3.15, -1.95, 0, [16, 26]),
  habit('ting', 'stage', 5.45, -2.2, 0.25, [18, 28]),
  habit('hush', 'stage', 3.75, -2.35, -1.05, [18, 28]),
]
// He never takes the stairs. There are no stairs. Straight across the floor is always free.
export const HIS_PATHS = {
  near: ({ x, y, z }) => (cabinAt({ x, y, z }) === 'net' || TREE_HOUSE.blocks(y).some((it) => x > it.minX - 0.12 && x < it.maxX + 0.12 && z > it.minZ - 0.12 && z < it.maxZ + 0.12) ? null : { x, z, room: 1 }),
  ahead: (from, to) => (cabinAt(from) === cabinAt(to) ? to : null),
}
