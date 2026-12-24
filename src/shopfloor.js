// The inside of Sir Plus's shop: far too much of everything, a tiny road, and one car behind the glass. Nobody talks in here; that's shop.js.
import * as THREE from 'three'
import { createDaylight } from './daylight.js'
import { COLORS, Spring, box, ease, group, mesh, painting, toon } from './look.js'
import { CAR, howFar, milestones } from './wares.js'
import { createDreamCar } from './dreamcar.js'
import { createWords } from './townland.js'
import { Heap, dice } from './stage.js'
import { melt, moving } from './melt.js'
import { porthole, repeat, sunlight, tiles, townView, wallWith } from './walls.js'
import { stripes } from './yard.js'

export const SHOP = { minX: -3.6, maxX: 3.6, minZ: -2.6, maxZ: 3, height: 3.3 }
const { minX, maxX, minZ, maxZ, height } = SHOP
const COUNTER = { minX: -3.6, maxX: -0.95, minZ: -2.6, maxZ: -1.15, top: 0.95 }
const GLASS = { from: -0.55, to: 3.45, sill: 0.8, top: 2.62 }
const ROAD = { from: -0.2, to: 3.2, z: -2.33, y: 0.8 }
const DOOR = { x: 0, width: 1.3, height: 2.15 }
const LAWN = { minX: 2.3, maxX: 3.6, minZ: 0.95, maxZ: 3, top: 0.12 }
const SHELF = { minX: -3.6, maxX: -3.05, minZ: -0.5, maxZ: 2.25, top: 1 }
const TOWERS = [{ x: -3.2, z: 2.68, size: 0.62 }, { x: 1.62, z: 2.68, size: 0.56 }]
const square = ({ x, z, size }, top) => ({ minX: x - size / 2, maxX: x + size / 2, minZ: z - size / 2, maxZ: z + size / 2, top })

// Where each thing stands: [x, y, z], how far it's turned, and how big it is. tag: where its price hangs, next to its middle.
export const DISPLAY = {
  'power washer': { at: [3.02, 0, -1.15], turn: -1.15, tag: [-0.42, 0.62, 0.3] },
  'long duster': { at: [3.2, 0.12, -0.12], turn: -1.5, tag: [-0.3, 0.1, 0.14] },
  mint: { at: [-2.75, 0.95, -1.38], turn: 0, size: 1.1, tag: [0.16, 0.2, 0.05] },
  'fresh rag': { at: [-2.2, 0.95, -1.36], turn: 0.1, size: 1, tag: [0.14, 0.22, 0.04] },
  plaster: { at: [-1.7, 0.95, -1.36], turn: 0.12, size: 1, tag: [0.15, 0.24, 0.04] },
  'bubble lamp': { at: [-3.3, 1, -0.12], turn: 1.35, tag: [0.24, 0.26, 0.16] },
  toaster: { at: [-3.3, 1, 0.72], turn: 1.4, tag: [0.2, 0.32, 0.1] },
  'whoopee cushion': { at: [-3.28, 1, 1.5], turn: 1.35, tag: [0.12, 0.3, 0.06] },
  trampoline: { at: [-3.46, 2.42, 1.15], turn: Math.PI / 2, tilt: 1.42, size: 0.72, tag: [0.35, -0.55, -0.5] },
  'mirror ball': { at: [0.95, 2.36, 0.65], turn: -0.5, tag: [0.02, -0.34, 0.12] },
  'lawn flamingo': { at: [2.95, 0.12, 1.42], turn: -1.5, tag: [-0.26, -0.42, -0.1] },
  'garden gnome': { at: [2.62, 0.12, 2.14], turn: -1.9, tag: [-0.3, 0.1, -0.16] },
  'magic plant': { at: [3.22, 0.12, 2.6], turn: -2.2, tag: [-0.32, 0.3, -0.22] },
}

export const SHOP_PLAN = {
  bounds: { minX, maxX, minZ, maxZ, height }, height, partitions: [],
  solids: [
    COUNTER, { minX: COUNTER.maxX, maxX, minZ, maxZ: -2.02, top: GLASS.sill },
    square({ x: 3.02, z: -1.15, size: 0.72 }, 1.1), square({ x: 3.2, z: -0.12, size: 0.44 }, 1.4),
    LAWN, SHELF, ...TOWERS.map((tower) => square(tower, 2.2)),
  ],
  basket: { x: 0, z: -40, radius: 0.1, rim: 0.1 }, // nothing gets thrown in here
}

const flat = { cast: false, receive: false }
const NONE = [0, 0, 0]
const tube = (top, bottom, tall, sides = 20) => new THREE.CylinderGeometry(top, bottom, tall, sides)
const ball = (r, x = 1, y = 1, z = 1, round = 14) => new THREE.SphereGeometry(r, round, Math.ceil(round * 0.7)).scale(x, y, z)

function wallpaper() {
  const texture = painting(512, 512, (g) => {
    g.fillStyle = '#8460d0'
    g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 32; i++) {
      const [x, y] = [(i % 4) * 128 + (Math.floor(i / 4) % 2 ? 96 : 32), Math.floor(i / 4) * 64 + 32]
      const size = i % 3 === 0 ? 17 : 11
      g.fillStyle = i % 3 === 0 ? 'rgba(255, 210, 60, .5)' : 'rgba(255, 255, 255, .17)'
      for (const [w, h] of [[size, size * 0.32], [size * 0.32, size]]) {
        g.beginPath()
        g.roundRect(x - w, y - h, w * 2, h * 2, 3)
        g.fill()
      }
    }
  })
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}
// One rubber duck. There are more.
function duck() {
  const pieces = [[ball(0.055, 1, 0.8, 1.25, 10), 0xffd21f, [0, 0.045, 0]], [ball(0.037, 1, 1, 1, 9), 0xffd21f, [0, 0.112, 0.04]], [ball(0.02, 1.2, 0.5, 1.3, 6), 0xff8c33, [0, 0.105, 0.083]], [ball(0.02, 0.8, 0.7, 1.4, 5), 0xffd21f, [0, 0.07, -0.066]], [ball(0.008, 1, 1, 1, 4), 0x2b1745, [-0.018, 0.124, 0.07]], [ball(0.008, 1, 1, 1, 4), 0x2b1745, [0.018, 0.124, 0.07]]]
  const made = group(...pieces.map(([shape, color, at]) => mesh(shape, toon(color, { rim: 0.6 }), at)))
  melt(made)
  return made.children[0]
}
// How long the road is, on paper: with the signs along it, and a tiny Clean in a tiny wagon.
function createRoad(words) {
  const long = ROAD.to - ROAD.from
  const tarmac = toon(0xffffff, { map: painting(1024, 96, (g) => {
    g.fillStyle = '#4a4560'
    g.fillRect(0, 0, 1024, 96)
    g.fillStyle = '#ffe9a8'
    for (let x = 14; x < 1024; x += 58) g.fillRect(x, 43, 32, 9)
  }), rim: 0 })
  const along = (share) => ROAD.from + long * share
  const board = (share, text, i) => {
    const sign = words.board(0.3, 0.125, [[text, 100]], ['#fff6e0', '#ffe45c', '#ffd0e0', '#c4f1ff', '#ffd21f'][i], '#2b1745')
    sign.position.set(along(share), ROAD.y + 0.18, ROAD.z - 0.155)
    return group(sign, mesh(box(0.32, 0.145, 0.02, 0.008), toon(COLORS.wood), [along(share), ROAD.y + 0.18, ROAD.z - 0.168]), mesh(tube(0.012, 0.012, 0.12, 8), toon(COLORS.wood), [along(share), ROAD.y + 0.07, ROAD.z - 0.17]))
  }
  const paint = toon(0x18c8bd, { rim: 0.8 })
  const still3d = group(
    mesh(new THREE.BoxGeometry(long + 0.5, 0.05, 0.56), toon(0x7ed957, { grain: 0.4 }), [(ROAD.from + ROAD.to) / 2, ROAD.y + 0.02, ROAD.z]), mesh(new THREE.PlaneGeometry(long + 0.5, 0.17).rotateX(-Math.PI / 2), tarmac, [(ROAD.from + ROAD.to) / 2, ROAD.y + 0.049, ROAD.z + 0.04]),
    ...milestones.map((dollars, i) => board(howFar(dollars), `$${dollars.toLocaleString('en-US')}`, i)),
    // Home, at the one end. Her, at the other.
    mesh(box(0.13, 0.12, 0.11, 0.01), toon(0xdfa768), [along(0) - 0.12, ROAD.y + 0.1, ROAD.z - 0.13]), mesh(new THREE.ConeGeometry(0.09, 0.09, 12), toon(0xffe233, { rim: 0.5 }), [along(0) - 0.12, ROAD.y + 0.2, ROAD.z - 0.13]),
    mesh(box(0.16, 0.045, 0.085, 0.02), paint, [along(1) + 0.1, ROAD.y + 0.08, ROAD.z + 0.04]), mesh(ball(0.04, 1.1, 0.8, 1), toon(0xd8f6ff, { rim: 1 }), [along(1) + 0.09, ROAD.y + 0.105, ROAD.z + 0.04]), ...[-0.05, 0.05].map((x) => mesh(tube(0.02, 0.02, 0.095, 12).rotateX(Math.PI / 2), toon(0x2b1745), [along(1) + 0.1 + x, ROAD.y + 0.062, ROAD.z + 0.04])),
    ...Array.from({ length: 13 }, (_, i) => mesh(ball(0.035 + (i % 3) * 0.012), toon(i % 2 ? 0x57c465 : 0x3fae5a, { rim: 0.5 }), [along(-0.04 + i * 0.088), ROAD.y + 0.07, ROAD.z + 0.2 + (i % 2) * 0.03])),
  )
  const wood = toon(0xf0b765)
  const toy = moving(group(
    mesh(box(0.15, 0.05, 0.1, 0.012), wood, [0, 0.055, 0]), mesh(box(0.03, 0.075, 0.1, 0.01), toon(0x22a39f), [0.07, 0.07, 0]), ...[-0.05, 0.05].map((x) => mesh(tube(0.024, 0.024, 0.115, 14).rotateX(Math.PI / 2), toon(0x2b1745), [x, 0.026, 0])),
    mesh(ball(0.042, 1, 1.2, 1), toon(0x22a39f, { rim: 0.7 }), [-0.02, 0.125, 0]), ...[-1, 1].flatMap((side) => [mesh(ball(0.017), toon(COLORS.glove, { rim: 0.6 }), [0.035, 0.115, side * 0.045]), mesh(ball(0.013), toon(0xffffff), [0.014, 0.148, side * 0.016])]),
  ))
  toy.position.set(along(0), ROAD.y + 0.05, ROAD.z + 0.04)
  return { still3d, toy: melt(toy), along }
}

export function createShopFloor(scene) {
  const words = createWords()
  const fixed = group()
  const add = (...things) => (fixed.add(...things), things[0])
  const [wide, deep, midZ] = [maxX - minX, maxZ - minZ, (minZ + maxZ) / 2]
  const paper = wallpaper()
  const wall = (scale = 1 / 1.7) => toon(0xffffff, { map: repeat(paper, scale, scale), grain: 0.05, rim: 0 })
  const plain = wall()
  const oak = toon(0xc9722e, { rim: 0.4, grain: 0.5 })
  const pine = toon(0xffd99a, { rim: 0.4, grain: 0.4 })
  const gold = toon(0xffc21a, { rim: 0.8 })
  const chrome = toon(COLORS.chrome, { rim: 0.8 })

  // --- The room ---
  add(
    mesh(new THREE.BoxGeometry(wide + 0.4, 0.2, deep + 0.4), toon(0xffffff, { map: repeat(tiles(['#ffd873', '#fff1cf'], '#e0a34a'), 4, 3.2), grain: 0.12, rim: 0 }), [0, -0.1, midZ]),
    mesh(new THREE.BoxGeometry(wide + 0.4, 0.2, deep + 0.4), toon(0x5d3da6, { rim: 0 }), [0, height + 0.1, midZ]),
    mesh(wallWith(wide + 0.4, height, 0.2, { doors: [{ x: (GLASS.from + GLASS.to) / 2, width: GLASS.to - GLASS.from, height: GLASS.top - GLASS.sill, sill: GLASS.sill }] }), plain, [0, 0, minZ]),
    mesh(wallWith(wide + 0.4, height, 0.2, { doors: [{ x: -DOOR.x, width: DOOR.width, height: DOOR.height }], windows: [{ x: 2.55, up: 1.85 }] }), plain, [0, 0, maxZ], [0, Math.PI, 0]),
    mesh(wallWith(deep, height, 0.2), plain, [minX, 0, midZ], [0, Math.PI / 2, 0]), mesh(wallWith(deep, height, 0.2), plain, [maxX, 0, midZ], [0, -Math.PI / 2, 0]),
  )
  const skirt = toon(0xffd21f, { rim: 0.4 })
  add(
    mesh(box(wide, 0.16, 0.05, 0.02), skirt, [0, 0.08, minZ + 0.02]), ...[-1, 1].map((side) => mesh(box(0.05, 0.16, deep, 0.02), skirt, [side * (maxX - 0.02), 0.08, midZ])),
    ...[-1, 1].map((side) => mesh(box(wide / 2 - DOOR.width / 2, 0.16, 0.05, 0.02), skirt, [side * (wide / 4 + DOOR.width / 4), 0.08, maxZ - 0.02])),
    ...[minX, maxX].flatMap((x) => [minZ, maxZ].map((z) => mesh(tube(0.08, 0.08, height, 14), toon(0xe0345f, { rim: 0.4 }), [x, height / 2, z]))),
    mesh(box(wide, 0.12, 0.12, 0.05), toon(0xe0345f, { rim: 0.4 }), [0, height - 0.06, minZ + 0.03]), mesh(box(wide, 0.12, 0.12, 0.05), toon(0xe0345f, { rim: 0.4 }), [0, height - 0.06, maxZ - 0.03]),
  )
  // The way out. It's the same door as outside, from the back.
  const exit = words.board(0.84, 0.46, [['WAY OUT', 82], ['(why??)', 60]], '#fffaf0', '#e0345f')
  exit.position.set(DOOR.x, 1.52, maxZ - 0.075)
  exit.rotation.y = Math.PI
  add(mesh(box(DOOR.width, DOOR.height, 0.1, 0.03), toon(0xe0345f, { rim: 0.4 }), [DOOR.x, DOOR.height / 2, maxZ]), mesh(ball(0.055), gold, [DOOR.x + 0.48, 1, maxZ - 0.09]), exit)
  for (const side of [-1, 1]) add(mesh(box(0.11, DOOR.height + 0.08, 0.16, 0.04), gold, [DOOR.x + side * (DOOR.width / 2 + 0.03), DOOR.height / 2, maxZ - 0.02]))
  add(mesh(box(DOOR.width + 0.2, 0.11, 0.16, 0.04), gold, [DOOR.x, DOOR.height + 0.05, maxZ - 0.02]))
  const window = porthole([-2.55, 1.85, maxZ], Math.PI, townView(), 0xffd21f)
  add(window)

  // --- The counter ---
  const top = COUNTER.maxX - COUNTER.minX
  const mid = (COUNTER.minX + COUNTER.maxX) / 2
  add(
    mesh(box(top, 0.08, 0.62, 0.03), pine, [mid, COUNTER.top - 0.04, COUNTER.maxZ - 0.29]), mesh(box(top - 0.08, 0.86, 0.46, 0.04), toon(0xe0345f, { rim: 0.4 }), [mid, 0.44, COUNTER.maxZ - 0.32]),
    ...[0, 1, 2, 3, 4].map((i) => mesh(box(0.05, 0.8, 0.03, 0.012), gold, [COUNTER.minX + 0.24 + i * 0.54, 0.45, COUNTER.maxZ - 0.09])), mesh(box(0.08, 0.86, 1.1, 0.03), toon(0xe0345f, { rim: 0.4 }), [COUNTER.maxX - 0.06, 0.44, minZ + 0.62]), mesh(box(0.14, 0.06, 1.2, 0.025), pine, [COUNTER.maxX - 0.06, COUNTER.top - 0.03, minZ + 0.6]),
  )
  const slogan = words.board(1.5, 0.42, [['BUY ONE', 84], ['get another one', 58]], '#fff6e0', '#e0345f')
  slogan.position.set(-2.5, 0.5, COUNTER.maxZ - 0.075)
  add(slogan)

  // Eleven thousand clocks, minus the ones that didn't fit. Every one of them is sure.
  const faces = 15
  const dials = new Heap(faces, tube(0.15, 0.15, 0.05, 24).rotateX(Math.PI / 2), toon(0xffffff, { rim: 0.4 }))
  const rims = new Heap(faces, new THREE.TorusGeometry(0.15, 0.026, 8, 26), toon(0xffffff, { rim: 0.6 }), flat)
  const hands = new Heap(faces * 2, box(0.018, 0.1, 0.012, 0.004, 0, 1).translate(0, 0.045, 0), toon(0x2b1745, { rim: 0 }), flat)
  const clock = (i) => [-3.28 + (i % 5) * 0.55 + (Math.floor(i / 5) % 2) * 0.13, 3.0 - Math.floor(i / 5) * 0.4, minZ + 0.05]
  for (let i = 0; i < faces; i++) {
    const [x, y, z] = clock(i)
    dials.put(i, x, y, z, 1)
    rims.put(i, x, y, z + 0.024, 1)
    rims.tint(i, [0xff5f93, 0xffd21f, 0x37b6ff, 0x57d46a, 0xff8c33][(i * 3) % 5])
  }
  scene.add(dials, rims, hands)

  // --- Ducks ---
  const roll = dice(22)
  const [shape, count] = [duck(), 150]
  const ducks = new Heap(count, shape.geometry, shape.material)
  const flock = Array.from({ length: count }, (_, i) => {
    if (i < 34) return [-3.44 + (i % 2) * 0.17, 0.47, -0.4 + Math.floor(i / 2) * 0.158, 1.1] // the lower shelf, in line
    if (i < 58) return [1.35 + ((i - 34) % 6) * 0.11, 0.05 + Math.floor((i - 34) / 6) * 0.09, 2.2 + roll(-0.05, 0.05), 1]
    const a = roll(0, 6.3)
    const r = Math.sqrt(roll()) * 0.42
    return [1.62 + Math.cos(a) * r * 0.95, 0.02 + (0.44 - r) * roll(0.2, 0.8), 2.2 + Math.sin(a) * r * 0.55, 1] // one heap, for the whole family
  })
  const aim = flock.map(([x]) => (x < -3 ? Math.PI / 2 + roll(-0.25, 0.25) : roll(0, 6.3)))
  const place = (i, up = 0, turn = 0) => ducks.put(i, flock[i][0], flock[i][1] + up, flock[i][2], flock[i][3], [0, aim[i] + turn, 0])
  flock.forEach((_, i) => place(i))
  scene.add(ducks)

  // --- Shelves, a plastic lawn, and hammers for a hundred years ---
  add(
    ...[0.44, 0.97].map((y) => mesh(box(0.56, 0.06, SHELF.maxZ - SHELF.minZ, 0.02), pine, [-3.32, y, (SHELF.minZ + SHELF.maxZ) / 2])), ...[SHELF.minZ, 0.88, SHELF.maxZ].map((z) => mesh(box(0.54, 1, 0.06, 0.02), oak, [-3.32, 0.5, z])),
    mesh(box(LAWN.maxX - LAWN.minX, LAWN.top, LAWN.maxZ - LAWN.minZ, 0.04), toon(0x63cf5a, { grain: 0.6, rim: 0.3 }), [(LAWN.minX + LAWN.maxX) / 2, LAWN.top / 2, (LAWN.minZ + LAWN.maxZ) / 2]),
    ...Array.from({ length: 7 }, (_, i) => mesh(box(0.05, 0.34, 0.16, 0.02), toon(0xffffff), [LAWN.minX + 0.02, 0.17, LAWN.minZ + 0.14 + i * 0.29])), mesh(box(0.03, 0.05, LAWN.maxZ - LAWN.minZ, 0.012), toon(0xffffff), [LAWN.minX + 0.05, 0.2, (LAWN.minZ + LAWN.maxZ) / 2]),
    // The washer has a pallet of his own. The duster lives in a bucket.
    mesh(box(0.76, 0.05, 0.7, 0.015), oak, [3.12, 0.025, -1.15]), mesh(tube(0.2, 0.15, 0.36, 26), toon(0x37b6ff, { rim: 0.6 }), [3.2, 0.18, -0.12]), mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 26).rotateX(Math.PI / 2), chrome, [3.2, 0.36, -0.12]),
    mesh(box(0.05, 1.1, 2.5, 0.02), oak, [maxX - 0.03, 2, -0.72]),
  )
  const hammers = new Heap(14, box(0.035, 0.34, 0.035, 0.01, 0, 1), toon(0xffd99a, { rim: 0.4 }))
  const heads = new Heap(14, box(0.06, 0.07, 0.17, 0.02, 0, 1), toon(0x8a98b5, { rim: 0.8 }))
  for (let i = 0; i < 14; i++) {
    const [y, z] = [2.3 - Math.floor(i / 7) * 0.5, -1.78 + (i % 7) * 0.35]
    hammers.put(i, maxX - 0.09, y - 0.1, z, 1, [i === 9 ? 0.5 : 0, 0, 0])
    heads.put(i, maxX - 0.09, y + 0.1, z + (i === 9 ? 0.1 : 0), 1, [i === 9 ? 0.5 : 0, 0, 0])
  }
  scene.add(hammers, heads)
  const signs = [
    [words.board(1.5, 0.36, [['TOOLS', 100], ['you will need these', 44]], '#ffd21f', '#2b1745'), [maxX - 0.08, 2.78, -0.62], -Math.PI / 2],
    [words.board(1.3, 0.34, [['GARDEN', 96], ['100% plastic', 48]], '#c9f5a8', '#1f6b34'), [maxX - 0.03, 2.35, 1.95], -Math.PI / 2],
    [words.board(1.1, 0.26, [['FUN AND JUNK', 80]], '#ffd0e0', '#b01f55'), [minX + 0.03, 2.42, -0.42], Math.PI / 2],
    [words.board(2.5, 0.36, [['ONLY ONE OF THESE', 78], [`$${CAR.toLocaleString('en-US')}`, 92]], '#2b1745', '#ffd21f'), [1.45, 2.92, minZ + 0.1], 0],
  ]
  for (const [sign, at, turn] of signs) {
    sign.position.set(...at)
    sign.rotation.y = turn
    add(sign)
  }
  // Boxes. Nobody knows what's in them. Mostly smaller boxes.
  const crates = [0x37b6ff, 0xff8c33, 0x57d46a, 0xff8fb5, 0xffd21f]
  TOWERS.forEach(({ x, z, size }, t) => [0, 1, 2, 3].forEach((i) => {
    const side = size * (0.94 - i * 0.1)
    const y = [0, 1, 2, 3].slice(0, i).reduce((sum, j) => sum + size * (0.94 - j * 0.1) * 0.92, 0)
    add(mesh(box(side, side * 0.92, side, 0.03, 0.006), toon(crates[(i * 2 + t) % 5], { grain: 0.3 }), [x, y + side * 0.46, z], [0, Math.sin(i * 2 + t) * 0.16, 0]), mesh(box(side * 0.2, side * 0.93, side * 1.01, 0.01), toon(0xfff3d6), [x, y + side * 0.46, z], [0, Math.sin(i * 2 + t) * 0.16, 0]))
  }))
  // It has never rained here. We live in a tub.
  const brollies = [[-2.3, 0.9, 0], [-1.3, -0.5, 1], [-0.7, 1.5, 2], [2.3, 0.1, 3], [2.5, 1.6, 4], [0.1, -1.1, 5], [-2.6, 2.2, 6], [1.9, -1.4, 7]]
  for (const [x, z, i] of brollies) {
    const cloth = toon(0xffffff, { map: stripes(['#ff5f93', '#37b6ff', '#ffd21f', '#57d46a'][i % 4], '#fff6e0', 8), rim: 0.5, side: THREE.DoubleSide })
    const open = group(mesh(new THREE.ConeGeometry(0.44, 0.2, 8, 1, true), cloth, [0, 0.05, 0]), mesh(tube(0.012, 0.012, 0.42, 6), oak, [0, -0.1, 0]), mesh(new THREE.TorusGeometry(0.035, 0.011, 6, 12, Math.PI), oak, [0.035, -0.31, 0], [Math.PI, 0, 0]))
    open.position.set(x, height - 0.2, z)
    open.rotation.set(Math.sin(i * 3) * 0.12, i, Math.cos(i * 5) * 0.12)
    add(open)
  }

  // --- Behind the glass ---
  const booth = group()
  const back = toon(0xffffff, { map: painting(1024, 512, (g) => {
    const glow = g.createRadialGradient(512, 330, 40, 512, 330, 620)
    glow.addColorStop(0, '#ff8fc0')
    glow.addColorStop(0.45, '#b0509f')
    glow.addColorStop(1, '#472a86')
    g.fillStyle = glow
    g.fillRect(0, 0, 1024, 512)
    g.translate(512, 330)
    g.fillStyle = 'rgba(255, 226, 150, .2)'
    for (let i = 0; i < 20; i++) {
      g.rotate(Math.PI / 10)
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(-44, -900)
      g.lineTo(44, -900)
      g.fill()
    }
  }), rim: 0, grain: 0 })
  booth.add(
    mesh(new THREE.PlaneGeometry(9, 4.5), back, [1.45, 1.75, -7.6], NONE, flat), mesh(new THREE.PlaneGeometry(9, 5.4).rotateX(-Math.PI / 2), toon(0x3a2360, { rim: 0, grain: 0.1 }), [1.45, 0, -5.2], NONE, { cast: false }),
    ...[-1, 1].map((side) => mesh(new THREE.PlaneGeometry(5.2, 4.5), toon(0x6a3fa8, { rim: 0 }), [1.45 + side * 3.6, 1.75, -5.1], [0, side * -Math.PI / 2, 0], flat)), mesh(new THREE.PlaneGeometry(9, 5.4).rotateX(Math.PI / 2), toon(0x4c2f8a, { rim: 0 }), [1.45, 3.4, -5.2], NONE, flat),
    mesh(tube(2.35, 2.45, 0.66, 56), toon(0xffc21a, { rim: 0.5 }), [1.5, 0.33, -4.85]), mesh(tube(2.36, 2.36, 0.08, 56), toon(0xe0345f, { rim: 0.4 }), [1.5, 0.6, -4.85]), mesh(tube(2.2, 2.2, 0.02, 56), toon(0x3a2360, { rim: 0.6 }), [1.5, 0.67, -4.85]),
    ...[-0.9, 3.8].map((x) => group(...[-6.4, -3.6].map((z) => group(mesh(tube(0.045, 0.045, 1.3, 12), gold, [x, 0.65, z]), mesh(ball(0.075), gold, [x, 1.35, z]))), mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x, 1.26, -6.4], [x, 1, -5], [x, 1.26, -3.6]].map((point) => new THREE.Vector3(...point))), 20, 0.035, 8), toon(0xe0345f, { rim: 0.4 })))),
  )
  // Real beams of light. They weren't surplus. She insisted.
  const beam = new THREE.MeshBasicMaterial({ color: 0xfff2b8, transparent: true, opacity: 0.075, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
  for (const [x, lean] of [[-0.3, 0.34], [3.3, -0.34]]) booth.add(mesh(new THREE.ConeGeometry(1.15, 3.7, 36, 1, true), beam, [x + lean * 2, 2.1, -4.8], [0, 0, lean], flat))
  melt(booth)
  const car = createDreamCar()
  car.root.position.set(1.5, 0.68, -4.85)
  const shine = new Heap(7, new THREE.OctahedronGeometry(0.07).scale(0.32, 1, 0.32), new THREE.MeshBasicMaterial({ color: 0xffffff }), flat)
  scene.add(booth, car.root, shine)
  const glass = mesh(new THREE.PlaneGeometry(GLASS.to - GLASS.from, GLASS.top - GLASS.sill), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: painting(512, 256, (g) => {
    g.fillStyle = 'rgba(214, 246, 255, .07)'
    g.fillRect(0, 0, 512, 256)
    g.fillStyle = 'rgba(255, 255, 255, .13)'
    for (const [x, w] of [[60, 46], [128, 16], [360, 60]]) {
      g.beginPath()
      g.moveTo(x, 0)
      g.lineTo(x + w, 0)
      g.lineTo(x + w - 90, 256)
      g.lineTo(x - 90, 256)
      g.fill()
    }
  }) }), [(GLASS.from + GLASS.to) / 2, (GLASS.sill + GLASS.top) / 2, minZ - 0.06], NONE, flat)
  scene.add(glass)
  const [span, middle] = [GLASS.to - GLASS.from, (GLASS.from + GLASS.to) / 2]
  add(...[GLASS.sill, GLASS.top].map((y) => mesh(box(span + 0.24, 0.12, 0.16, 0.05), gold, [middle, y, minZ + 0.01])), ...[GLASS.from, GLASS.to].map((x) => mesh(box(0.12, GLASS.top - GLASS.sill, 0.16, 0.05), gold, [x, (GLASS.sill + GLASS.top) / 2, minZ + 0.01])))
  // Light bulbs all around it. One of them is always the last to know.
  const bulbs = new Heap(26, ball(0.042), new THREE.MeshBasicMaterial({ color: 0xffffff }), flat)
  const spots = Array.from({ length: 26 }, (_, i) => (i < 11 ? [GLASS.from + (span * i) / 10, GLASS.top + 0.02] : i < 13 ? [GLASS.to, GLASS.top - 0.52 * (i - 10)] : i < 24 ? [GLASS.to - (span * (i - 13)) / 10, GLASS.sill + 0.02] : [GLASS.from, GLASS.sill + 0.52 * (i - 23)]))
  spots.forEach(([x, y], i) => bulbs.put(i, x, y, minZ + 0.105, 1).tint(i, 0xfff2b8))
  scene.add(bulbs)

  // --- The road ---
  const road = createRoad(words)
  add(mesh(box(maxX - COUNTER.maxX, ROAD.y - 0.02, 0.56, 0.03), oak, [(maxX + COUNTER.maxX) / 2, (ROAD.y - 0.02) / 2, ROAD.z + 0.02]), road.still3d)
  const how = words.board(1.7, 0.26, [['HOW FAR IS SHE?', 84]], '#fff6e0', '#2b1745')
  how.position.set(1.5, 0.46, -2.02)
  add(how)
  scene.add(road.toy)
  let driven = null
  const hum = new Spring(0, 160, 10)

  // --- Light: as many lamps as in every other house, so nothing has to be worked out again ---
  const lamp = (color, power, far, at) => {
    const light = new THREE.PointLight(color, power, far, 1.6)
    light.position.set(...at)
    return light
  }
  const day = sunlight({ from: new THREE.Vector3(-2.55, 1.85, maxZ), toward: new THREE.Vector3(0.62, -0.62, -0.95).normalize(), length: 3 })
  const fill = new THREE.HemisphereLight(0xfff2e2, 0xc78fd0, 1.95)
  const hour = createDaylight({ sun: day.parts[0], fill, night: { shines: 0.3, fills: 0.74 }, much: 0.6 })
  scene.add(fill, ...day.parts, lamp(0xffe0b0, 6, 9, [0.2, 2.7, 0.7]), lamp(0xffe6b0, 3, 6, [-2.1, 2.5, -1.2]), lamp(0xfff2d0, 4.2, 7, [0.9, 3, -3.1]))
  melt(fixed)
  scene.add(fixed)

  let quacked = 0
  const mood = { proud: 0 }
  return {
    car, ducks, words, door: new THREE.Box3(new THREE.Vector3(DOOR.x - DOOR.width / 2, 0, maxZ - 0.25), new THREE.Vector3(DOOR.x + DOOR.width / 2, DOOR.height, maxZ + 0.1)), exit: new THREE.Vector3(DOOR.x, 1.75, maxZ - 0.35),
    toy: road.toy,
    quack: () => (quacked = 1),
    flirt: () => (mood.proud = 1),
    // money: how much he has. The little wagon rolls to where that gets him.
    update(dt, t, { money, calm, talking }) {
      const goal = howFar(money)
      driven = driven === null ? goal : ease(driven, goal, 1.6, dt)
      const going = goal - driven
      road.toy.position.x = road.along(driven)
      road.toy.rotation.y = going < -0.004 ? Math.PI : 0
      hum.speed += Math.abs(going) > 0.004 ? Math.sin(t * 40) * 0.4 : 0
      road.toy.position.y = ROAD.y + 0.05 + Math.abs(hum.update(dt)) * 0.05
      for (let i = 0; i < faces; i++) {
        const [x, y, z] = clock(i)
        const pace = (i % 4 === 3 ? -1 : 1) * (0.05 + (i % 5) * 0.04)
        hands.put(i * 2, x, y, z + 0.034, 1, [0, 0, -(i * 1.7 + t * pace)])
        hands.put(i * 2 + 1, x, y, z + 0.038, 0.68, [0, 0, -(i * 2.9 + (t * pace) / 12)])
      }
      if (quacked > 0) {
        quacked = Math.max(0, quacked - dt * 0.7)
        flock.forEach((_, i) => place(i, quacked ? Math.abs(Math.sin(t * 13 + i * 0.7)) * 0.07 * quacked : 0, quacked ? Math.sin(t * 17 + i) * 0.4 * quacked : 0))
      }
      if (!calm) spots.forEach((_, i) => bulbs.tint(i, Math.floor(t * 5 + i) % 3 ? 0xffd76a : 0xffffff))
      mood.proud = Math.max(0, mood.proud - dt * 0.5)
      car.root.rotation.y = -1.98 + Math.sin(t * 0.32) * 0.13
      car.root.position.y = 0.68 + (calm ? 0 : Math.abs(Math.sin(t * 9)) * 0.035 * mood.proud)
      car.root.rotation.z = calm ? 0 : Math.sin(t * 9) * 0.02 * mood.proud
      car.lips.scale.y = 0.25 + talking * 0.9
      for (let i = 0; i < 7; i++) {
        const beat = (t * 0.45 + i * 0.37) % 1
        const a = i * 2.1 + Math.floor(t * 0.45 + i * 0.37) * 1.9
        shine.put(i, 1.5 + Math.cos(a) * 1.5, 1.25 + (i % 3) * 0.36, -4.6 + Math.sin(a) * 0.9, Math.sin(beat * Math.PI) ** 6 * 1.7, [0, 0, 0])
      }
      hour()
      day.update(t)
    },
  }
}
