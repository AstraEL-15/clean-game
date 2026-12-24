// Outside Ms. Germaphobe's: a house in bubble wrap with a shower cap on, and a garden that has been thoroughly discouraged.
import * as THREE from 'three'
import { outdoors } from './daylight.js'
import { COLORS, box, group, lumpy, mesh, painting, toon } from './look.js'
import { createDumpster } from './curb.js'
import { createFlowers } from './flowers.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { GARAGE, HALLWAY, HER_HOUSE, KITCHEN, LAUNDRY, LIVING_ROOM, OUTSIDE, STAIRWELL, UPSTAIRS } from './herhouse.js'
import { WINDOW as KITCHEN_WINDOW } from './herkitchen.js'
import { DUMPLING, GNORBERT, MAILISSA, POOLINA } from './herlines.js'
import { POOL_MOODS } from './pooltrouble.js'
import { WINDOW as LIVING_WINDOW } from './livingroom.js'
import { melt, moving, still } from './melt.js'
import { Heap, dice } from './stage.js'
import { bubbleWrap, framed, plastic, sign } from './sterile.js'
import { repeat, wallWith } from './walls.js'

const WALL = 0.2
const SOIL = -0.02 // a finger below the floors indoors, so the grass never comes up through them
const ROOF = UPSTAIRS + HER_HOUSE.height + 0.1 // on top of upstairs
const LOW = UPSTAIRS // on top of what has nothing above it
const out = ({ minX, maxX, minZ, maxZ }) => ({ west: minX - WALL, east: maxX + WALL, north: minZ - WALL, south: maxZ + WALL })
const [LIVING, HALL, COOK, WASH, STAIRS, CAR] = [LIVING_ROOM.bounds, HALLWAY, KITCHEN, LAUNDRY, STAIRWELL, GARAGE].map(out)

// Everything you see of the house from the garden. Only this is drawn when you're outside, never the rooms behind it.
export function facade() {
  const wrap = toon(0xffffff, { map: repeat(bubbleWrap(), 1 / 1.5, 1 / 1.5), grain: 0.05, rim: 0.1 })
  const frame = toon(0xffffff, { rim: 0.5 })
  const pane = outdoors(new THREE.MeshBasicMaterial({
    map: painting(128, 128, (g) => {
      g.fillStyle = '#8fdcf5'
      g.fillRect(0, 0, 128, 128)
      g.fillStyle = '#ffd9ec'
      g.fillRect(0, 0, 34, 128)
      g.fillRect(94, 0, 34, 128)
      g.fillStyle = 'rgba(255, 255, 255, .7)'
      g.beginPath()
      g.moveTo(50, 104)
      g.lineTo(80, 20)
      g.lineTo(90, 20)
      g.lineTo(60, 104)
      g.fill()
    }),
  }), 0xffd08a, { lamp: true })
  const house = group()
  // side: which way it faces. at: where that is. from, to: along it. gap: a piece left out at the bottom, where another room is.
  const face = (side, at, from, to, high, { gap, windows = [] } = {}) => {
    const alongX = side === 'south' || side === 'north'
    const middle = (from + to) / 2
    const flip = side === 'south' || side === 'west' ? 1 : -1
    const local = (value) => (value - middle) * flip
    const doors = HER_HOUSE.doors.filter((door) => door.side === side && door.across === (alongX ? 'z' : 'x') && Math.abs(door[door.across] - at) < 0.2 && door.at > from && door.at < to)
      .map((door) => ({ x: local(door.at), width: door.width, height: door.height }))
    if (gap) doors.push({ x: local((gap[0] + gap[1]) / 2), width: gap[1] - gap[0], height: LOW })
    const panes = windows.map(([along, up]) => ({ x: local(along), up }))
    const wall = group(mesh(wallWith(to - from, high, 0.03, { doors, windows: panes }), wrap))
    for (const { x, up } of panes) wall.add(
      mesh(new THREE.CircleGeometry(0.5, 32), pane, [x, up, -0.02], [0, 0, 0], { cast: false }),
      mesh(new THREE.TorusGeometry(0.53, 0.07, 12, 40), frame, [x, up, 0.02]),
      mesh(box(1.1, 0.07, 0.2, 0.03, 0.004), frame, [x, up - 0.62, 0.08]),
    )
    const push = side === 'south' || side === 'east' ? 0.035 : -0.035
    wall.position.set(alongX ? middle : at + push, 0, alongX ? at + push : middle)
    wall.rotation.y = { south: 0, east: Math.PI / 2, north: Math.PI, west: -Math.PI / 2 }[side]
    house.add(wall)
  }
  face('east', LIVING.east, LIVING.north, COOK.south, ROOF, { windows: [[LIVING_WINDOW.z, LIVING_WINDOW.y], [KITCHEN_WINDOW.z, KITCHEN_WINDOW.y], [0, 4.75], [4, 4.75], [8, 4.75]] })
  face('south', COOK.south, COOK.west, COOK.east, ROOF, { windows: [[-0.35, UPSTAIRS + 1.65], [1.9, 1.6]] })
  face('west', COOK.west, HALL.south, COOK.south, ROOF, { gap: [HALL.south, WASH.south] })
  face('south', WASH.south, WASH.west, COOK.west, LOW, { windows: [[-3.6, 1.6]] })
  face('west', WASH.west, HALL.south, WASH.south, LOW, { windows: [[7, 1.6]] })
  face('south', HALL.south, STAIRS.west, COOK.west, ROOF, { gap: [WASH.west, COOK.west] })
  face('west', STAIRS.west, STAIRS.north, STAIRS.south, ROOF, { windows: [[4, 3.3]] })
  face('north', STAIRS.north, STAIRS.west, LIVING.west, ROOF)
  face('west', LIVING.west, LIVING.north, STAIRS.north, ROOF, { windows: [[1.35, UPSTAIRS + 1.55], [-0.8, 1.6]] })
  face('north', LIVING.north, LIVING.west, LIVING.east, ROOF, { gap: [CAR.west, CAR.east], windows: [[1, 4.75]] })
  face('north', CAR.north, CAR.west, CAR.east, LOW)
  face('west', CAR.west, CAR.north, LIVING.north, LOW)

  // A shower cap for every bit of roof, elastic included.
  const caps = [
    [LIVING.west, LIVING.east, LIVING.north, HALL.south, ROOF, 2.7, 0xff8fb5], [COOK.west, COOK.east, HALL.south, COOK.south, ROOF, 2, 0xff8fb5],
    [STAIRS.west, STAIRS.east, STAIRS.north, STAIRS.south, ROOF, 1.9, 0x8fe3cf],
    [CAR.west, CAR.east, CAR.north, LIVING.north, LOW, 1.3, 0xffd15c], [WASH.west, COOK.west, HALL.south, WASH.south, LOW, 1.2, 0x7fd0f7],
  ]
  for (const [west, east, north, south, y, puff, color] of caps) {
    const [w, d, x, z] = [east - west, south - north, (west + east) / 2, (north + south) / 2]
    house.add(
      mesh(lumpy(new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), 0.02, 9).scale(1, 1, 1), toon(color, { rim: 0.5 }), [x, y + 0.1, z]),
      mesh(box(w + 0.5, 0.26, d + 0.5, 0.12, 0.03), frame, [x, y + 0.05, z]),
    )
    // Squared off, so it reaches the corners.
    const dome = house.children.at(-2)
    const p = dome.geometry.attributes.position
    for (let i = 0; i < p.count; i++) {
      const [a, b] = [p.getX(i), p.getZ(i)]
      const far = Math.max(Math.abs(a), Math.abs(b)) || 1
      const stretch = Math.hypot(a, b) / far
      p.setXYZ(i, a * (1 + (stretch - 1) * 0.86) * (w / 2 + 0.16), p.getY(i) * puff, b * (1 + (stretch - 1) * 0.86) * (d / 2 + 0.16))
    }
    dome.geometry.computeVertexNormals()
  }

  // Things she wants the neighbors to know.
  const notice = (lines, w, h, x, y, z, turn, edge, tilt = 0) => {
    const board = framed(sign(720, 400, '#fffdf6', edge === 0xffc21a ? '#e0345f' : '#12707c', lines), w, h, edge)
    board.position.set(x, y, z)
    board.rotation.set(0, turn, tilt)
    house.add(board)
  }
  notice([['PLEASE DO NOT', 82], ['LEAN ON THE HOUSE', 70]], 2.2, 1.22, (CAR.west + CAR.east) / 2, 1.7, CAR.north - 0.08, Math.PI, 0xffc21a, 0.03)
  notice([['YOU ARE NOW', 82], ['BREATHING MY AIR', 74]], 2, 1.11, 0.2, 1.7, COOK.south + 0.08, 0, 0x8fe3cf, -0.03)
  notice([['THE BACK DOOR', 80], ['IS THE FRONT DOOR', 70]], 1.8, 1, CAR.west - 0.08, 1.6, -5.1, -Math.PI / 2, 0xffc21a, -0.02)
  return still(house)
}

// Other houses have a chimney. Hers is a soap pump, and it's always on.
export function pump() {
  const pink = toon(COLORS.pink, { rim: 0.6 })
  const white = toon(0xffffff, { rim: 0.5 })
  const top = group(
    mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.7, 16), white, [0, 0.2, 0]),
    mesh(box(0.42, 0.2, 0.36, 0.09, 0.01), pink, [0, 0.6, 0]),
    mesh(box(0.8, 0.14, 0.18, 0.06, 0.01), pink, [0.45, 0.62, 0]),
    mesh(box(0.14, 0.24, 0.16, 0.05, 0.01), pink, [0.8, 0.54, 0]),
  )
  top.position.y = 1.62
  const root = group(
    mesh(new THREE.CylinderGeometry(0.62, 0.72, 2.6, 34), toon(0x8fe3cf, { rim: 0.6 }), [0, -0.1, 0]),
    mesh(new THREE.SphereGeometry(0.62, 34, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.4, 1), toon(0x8fe3cf, { rim: 0.6 }), [0, 1.2, 0]),
    mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.26, 26), pink, [0, 1.52, 0]),
    top,
  )
  const badge = mesh(new THREE.CylinderGeometry(0.69, 0.71, 0.62, 30, 1, true, Math.PI / 2 - 0.75, 1.5), toon(0xffffff, { rim: 0, map: sign(512, 256, '#fffdf6', '#22a39f', [['SOAP', 120], ['(HOUSE SIZE)', 50]]) }), [0, 0.62, 0], [0, 0, 0], { cast: false })
  root.add(badge)
  const bubbles = new Heap(14, new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false }), { cast: false, receive: false })
  root.add(bubbles)
  return {
    root,
    update(t, calm) {
      const beat = (t * 0.42) % 1
      top.position.y = 1.62 - (calm ? 0 : Math.sin(Math.min(1, beat * 3) * Math.PI) * 0.22)
      for (let i = 0; i < 14; i++) {
        const age = calm ? i / 14 : (t * 0.09 + i / 14) % 1
        bubbles.put(i, 0.85 + age * 1.4 + Math.sin(i * 3 + age * 9) * 0.35, 2.1 + age * 5, Math.cos(i * 5 + age * 7) * 0.5, (0.08 + (i % 4) * 0.045) * Math.min(1, age * 8) * Math.min(1, (1 - age) * 6))
      }
    },
  }
}

export function createGarden(root) {
  const home = createHousehold(root)
  const add = (...things) => (root.add(...things), things[0])
  const { minX, maxX, minZ, maxZ, gate, path, drive, pool, lounger, mailbox, gnome, trees } = OUTSIDE
  const white = toon(0xffffff, { rim: 0.4 })
  const gold = toon(0xffc21a, { rim: 0.8 })
  const flat = { cast: false }
  const roll = dice(12)
  add(facade())
  const chimney = pump()
  chimney.root.position.set(2.2, ROOF + 1.6, 1.1)
  chimney.root.scale.setScalar(1.3)
  add(chimney.root)

  // --- The ground, the street, and what's behind the fence ---
  const [wide, deep, midX, midZ] = [maxX - minX, maxZ - minZ, (minX + maxX) / 2, (minZ + maxZ) / 2]
  add(
    mesh(new THREE.CircleGeometry(60, 48).rotateX(-Math.PI / 2), toon(0x6fcf55, { grain: 0.25, rim: 0 }), [midX, -0.07, midZ], [0, 0, 0], flat),
    mesh(new THREE.PlaneGeometry(wide, deep).rotateX(-Math.PI / 2), toon(0x86e060, { grain: 0.25, rim: 0 }), [midX, SOIL, midZ], [0, 0, 0], flat),
    mesh(new THREE.PlaneGeometry(5, 90).rotateX(-Math.PI / 2), toon(0x7a6fa8, { grain: 0.4, rim: 0 }), [maxX + 4.2, SOIL - 0.02, midZ], [0, 0, 0], flat),
    mesh(new THREE.PlaneGeometry(1.5, 90).rotateX(-Math.PI / 2), toon(0xffe1c4, { grain: 0.3, rim: 0 }), [maxX + 0.9, SOIL - 0.01, midZ], [0, 0, 0], flat),
    mesh(new THREE.PlaneGeometry(maxX + 1 - LIVING.east, drive.wide).rotateX(-Math.PI / 2), toon(0xf3d9ff, { grain: 0.3, rim: 0 }), [(maxX + 1 + LIVING.east) / 2, SOIL + 0.012, drive.z], [0, 0, 0], flat),
  )
  const dashes = new Heap(16, new THREE.PlaneGeometry(0.16, 1.6).rotateX(-Math.PI / 2), white, { cast: false })
  for (let i = 0; i < 16; i++) dashes.put(i, maxX + 4.2, SOIL, midZ - 40 + i * 5, 1)
  const slabs = new Heap(9, box(0.86, 0.05, path.wide, 0.024, 0.01), toon(0xffc9a6, { rim: 0.3 }))
  for (let i = 0; i < 9; i++) slabs.put(i, LIVING.east + 0.62 + i * 1.04, 0.01, path.z, 1, [0, roll(-0.05, 0.05), 0])
  const blades = new Heap(420, new THREE.ConeGeometry(0.02, 0.16, 4).translate(0, 0.07, 0), toon(0x57bd45, { rim: 0 }), { cast: false })
  const bare = (x, z) => HER_HOUSE.roomAt(x, z) !== 'outside' || HER_HOUSE.roomAt(x - 0.4, z) !== 'outside' || (x > 3 && (Math.abs(z - path.z) < 0.9 || Math.abs(z - drive.z) < 1.7)) || (Math.abs(x - pool.x) < 2.7 && Math.abs(z - pool.z) < 2)
  for (let i = 0; i < 420; i++) {
    let [x, z] = [0, 0]
    do [x, z] = [roll(minX + 0.3, maxX - 0.3), roll(minZ + 0.3, maxZ - 0.3)]
    while (bare(x, z))
    blades.put(i, x, 0, z, roll(0.6, 1.3), [roll(-0.3, 0.3), roll(0, 3), roll(-0.3, 0.3)])
  }
  // A picket fence all the way around, except at the gate and the driveway.
  const spots = []
  for (let x = minX; x <= maxX; x += 0.5) spots.push([x, minZ - 0.05, 0], [x, maxZ + 0.05, 0])
  for (let z = minZ; z <= maxZ; z += 0.5) {
    spots.push([minX - 0.05, z, 1])
    if (Math.abs(z - gate.z) > 0.7) spots.push([maxX + 0.05, z, 1])
  }
  const pickets = new Heap(spots.length, box(0.24, 0.95, 0.06, 0.028, 0, 1).translate(0, 0.47, 0), white)
  spots.forEach(([x, z, turned], i) => pickets.put(i, x, 0, z, 1, [0, turned * (Math.PI / 2), Math.sin(i * 5.1) * 0.04]))
  const bar = (long, x, z, turn) => [0.3, 0.7].map((y) => mesh(box(long, 0.09, 0.05, 0.02), white, [x, y, z], [0, turn, 0]))
  const [above, below] = [gate.z - 0.65 - minZ, maxZ - gate.z - 0.65]
  add(
    dashes, slabs, blades, pickets, ...bar(wide, midX, minZ - 0.1, 0), ...bar(wide, midX, maxZ + 0.1, 0), ...bar(deep, minX - 0.1, midZ, Math.PI / 2),
    ...bar(above, maxX + 0.1, minZ + above / 2, Math.PI / 2), ...bar(below, maxX + 0.1, maxZ - below / 2, Math.PI / 2),
  )
  // The gate, which is the way home.
  const post = (z) => [mesh(box(0.2, 1.5, 0.2, 0.05), toon(COLORS.pink, { rim: 0.5 }), [maxX, 0.75, z]), mesh(new THREE.SphereGeometry(0.15, 20, 14), gold, [maxX, 1.6, z])]
  const wayOut = mesh(new THREE.PlaneGeometry(1.05, 0.42), toon(0xffffff, { rim: 0, map: sign(640, 256, '#fffdf6', '#e0345f', [['WAY OUT', 92], ['THANK GOODNESS', 58]]) }), [maxX - 0.075, 0.72, gate.z], [0, -Math.PI / 2, 0], flat)
  add(...post(gate.z - 0.7), ...post(gate.z + 0.7), mesh(box(0.08, 0.86, 1.2, 0.035, 0.005), toon(0xff8fb5, { rim: 0.5 }), [maxX, 0.62, gate.z]), wayOut)

  const clouds = new Heap(50, new THREE.SphereGeometry(1, 14, 10), outdoors(new THREE.MeshBasicMaterial({ color: 0xffffff }), 0x4a4f96), { cast: false, receive: false })
  for (let i = 0; i < 50; i++) {
    const c = Math.floor(i / 5)
    const angle = c * 0.63
    clouds.put(i, midX + Math.cos(angle) * 44 + (i % 5) * 1.5 * -Math.sin(angle), 15 + Math.sin(c * 2.3) * 3 + Math.sin((i % 5) * 0.8) * 0.7, midZ + Math.sin(angle) * 44 + (i % 5) * 1.5 * Math.cos(angle), [1.1, 1.7, 2, 1.6, 1][i % 5])
  }
  const hills = new Heap(9, new THREE.SphereGeometry(1, 26, 12), toon(0x5cc46a, { grain: 0.25, rim: 0.2 }), { cast: false })
  for (let i = 0; i < 9; i++) hills.put(i, midX + Math.cos(i * 0.7) * 48, -3, midZ + Math.sin(i * 0.7) * 48, 8 + (i % 3) * 2)
  // The neighbors: a teapot and a boot, across the street.
  const pot = toon(0xff7aa8, { rim: 0.5 })
  const boot = toon(0x8c5bd6, { rim: 0.5 })
  const lit = toon(0xfff2a0)
  add(clouds, hills)
  const teapot = add(group(
    mesh(new THREE.SphereGeometry(2.6, 30, 20).scale(1, 0.85, 1.1), pot, [0, 2.2, 0]), mesh(new THREE.SphereGeometry(1.3, 24, 14).scale(1, 0.4, 1), toon(0xd94a80), [0, 4.4, 0]),
    mesh(new THREE.TorusGeometry(1.15, 0.3, 12, 26, 3.6).rotateY(Math.PI / 2), pot, [0, 2.3, -2.8], [0.2, 0, 0]), mesh(new THREE.CylinderGeometry(0.28, 0.62, 2.6, 18), pot, [0, 2.9, 3.2], [0.85, 0, 0]),
    ...[-0.9, 0.9].map((z) => mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.2, 22).rotateZ(Math.PI / 2), lit, [-2.35, 2.5, z])),
  ))
  teapot.position.set(maxX + 13, 0, -5)
  add(
    mesh(box(2.6, 5, 2.8, 0.7, 0.03), boot, [maxX + 13, 2.5, 9]), mesh(box(2.6, 2, 3, 0.9, 0.03), boot, [maxX + 13, 1, 11.4]),
    mesh(box(2.9, 0.6, 3.1, 0.28, 0.03), white, [maxX + 13, 5, 9]), ...[2.2, 3.7].map((y) => mesh(box(0.1, 0.7, 0.7, 0.04), lit, [maxX + 11.68, y, 9])),
  )

  // --- Trees, bagged so nothing falls off ---
  const trunks = new Heap(trees.length, new THREE.CylinderGeometry(0.17, 0.25, 2.2, 14).translate(0, 1.1, 0), toon(0xa9683d, { grain: 0.4 }))
  const crowns = new Heap(trees.length * 4, new THREE.SphereGeometry(1, 20, 14), toon(0x3fae54, { grain: 0.3 }))
  const bags = new Heap(trees.length, lumpy(new THREE.SphereGeometry(1.75, 22, 16), 0.05, 3), plastic(), { cast: false, receive: false })
  trees.forEach(({ x, z }, i) => {
    trunks.put(i, x, 0, z, 1)
    ;[[0, 2.9, 0, 1.05], [0.7, 2.6, 0.2, 0.75], [-0.7, 2.55, 0.1, 0.8], [0.1, 3.5, 0, 0.75]].forEach(([dx, y, dz, r], n) => crowns.put(i * 4 + n, x + dx, y, z + dz, r))
    bags.put(i, x, 3, z, 1)
  })
  add(trunks, crowns, bags)

  // --- Poolina. The water is purely decorative ---
  const basin = { level: 1, green: 0, mood: null, wave: 0 } // level: how much water there is. green: what's underneath it. mood: one of POOL_MOODS
  {
    const [w, d] = [pool.wide, pool.deep]
    const wall = toon(0x37b6ff, { rim: 0.5 })
    const tube = toon(COLORS.pink, { rim: 0.7 })
    const water = outdoors(new THREE.MeshBasicMaterial({
      map: painting(256, 256, (g) => {
        g.fillStyle = '#5fd4f7'
        g.fillRect(0, 0, 256, 256)
        g.strokeStyle = 'rgba(255, 255, 255, .55)'
        g.lineWidth = 6
        g.lineCap = 'round'
        for (let i = 0; i < 9; i++) for (const wrap of [-256, 0, 256]) {
          g.beginPath()
          g.arc(((i * 83) % 256) + wrap, (i * 59) % 256, 20 + (i % 3) * 7, 0.4, 2.5)
          g.stroke()
        }
      }),
    }), 0x6a78d0)
    water.map.wrapS = water.map.wrapT = THREE.RepeatWrapping
    water.map.repeat.set(2.2, 1.6)
    const look = eyes(0.13, 0x37b6ff, [[-0.28, 0.56, d / 2 + 0.05], [0.28, 0.56, d / 2 + 0.05]])
    const lips = mouth(0.07, [0, 0.24, d / 2 + 0.05], 0x0b2f63, 2)
    const long = (z) => mesh(new THREE.CapsuleGeometry(0.11, w - 0.1, 8, 16).rotateZ(Math.PI / 2), tube, [0, 0.44, z])
    const short = (x) => mesh(new THREE.CapsuleGeometry(0.11, d - 0.1, 8, 16).rotateX(Math.PI / 2), tube, [x, 0.44, 0])
    // She looks at the house, so her long side is turned.
    const body = group(
      ...[-1, 1].flatMap((side) => [mesh(box(w, 0.42, 0.1, 0.04), wall, [0, 0.21, side * (d / 2 - 0.05)]), mesh(box(0.1, 0.42, d, 0.04), wall, [side * (w / 2 - 0.05), 0.21, 0]), long(side * (d / 2 - 0.06)), short(side * (w / 2 - 0.06))]),
      ...look, lips,
    )
    const surface = moving(mesh(new THREE.PlaneGeometry(w - 0.1, d - 0.1).rotateX(-Math.PI / 2), water, [0, pool.water - 0.02, 0], [0, 0, 0], flat))
    const [blue, green] = [new THREE.Color(0x8fe0ff), new THREE.Color(0x9ad14e)]
    const bottom = moving(mesh(new THREE.PlaneGeometry(w - 0.1, d - 0.1).rotateX(-Math.PI / 2), toon(0x8fe0ff, { rim: 0, grain: 0.16 }), [0, 0.02, 0], [0, 0, 0], flat))
    body.add(surface, bottom)
    // A plug, for emergencies. It has a face, but nobody asked it anything yet.
    body.add(mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.03, 22), toon(0x2b1745, { rim: 0.7 }), [w / 2 - 0.4, 0.034, d / 2 - 0.36]), mesh(new THREE.TorusGeometry(0.035, 0.01, 8, 18), toon(COLORS.chrome, { rim: 0.8 }), [w / 2 - 0.4, 0.07, d / 2 - 0.36]))
    body.position.set(pool.x, 0, pool.z)
    const rules = add(group(
      mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 12), white, [0, 0.75, 0]),
      mesh(box(1.1, 0.75, 0.05, 0.022), white, [0, 1.5, 0.03]),
      mesh(new THREE.PlaneGeometry(1.02, 0.68), toon(0xffffff, { rim: 0, map: sign(600, 400, '#ffd21f', '#2b1745', [['NO SWIMMING', 72], ['NO SPLASHING', 72], ['NO WATER', 88]]) }), [0, 1.5, 0.0565], [0, 0, 0], flat),
    ))
    rules.position.set(pool.x + 1.5, 0, pool.z - d / 2 - 0.3)
    rules.rotation.y = 0.3
    home.add({
      who: { ...POOLINA, get poked() { return POOL_MOODS[basin.mood] ?? POOLINA.poked } }, body, look, say: [lips], bounce: 90, center: new THREE.Vector3(pool.x, 0.44, pool.z + d / 2 + 0.12), radius: 0.36,
      onPoke(world) {
        basin.wave = 1
        world.sound.sploort()
      },
      onUpdate(dt, t, world) {
        const { wave, level } = basin
        basin.wave = Math.max(0, wave - dt * 0.7)
        surface.visible = level > 0.03
        bottom.material.color.lerpColors(blue, green, basin.green)
        surface.position.y = 0.03 + (pool.water - 0.05) * level + (world.calm ? 0 : Math.sin(t * 7) * 0.022 * wave)
        if (!world.calm) water.map.offset.set(Math.sin(t * 0.3) * 0.08, t * 0.02 + Math.sin(t * 6) * 0.03 * wave)
      },
    })
  }
  // Somewhere to lie in the sun, under an umbrella, under a sheet.
  const chair = add(group(
    mesh(box(1.25, 0.1, 0.64, 0.045, 0.01), toon(0xffd21f, { rim: 0.5 }), [0.25, 0.32, 0]), mesh(box(0.7, 0.1, 0.64, 0.045, 0.01), toon(0xffd21f, { rim: 0.5 }), [-0.62, 0.5, 0], [0, 0, -0.6]),
    ...[-0.3, 0.75].flatMap((x) => [-0.25, 0.25].map((z) => mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 10), white, [x, 0.15, z]))),
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.3, 12), white, [-0.95, 1.15, 0]), mesh(new THREE.ConeGeometry(1.15, 0.5, 10), toon(COLORS.pink, { rim: 0.5 }), [-0.75, 2.4, 0], [0, 0, -0.12]),
  ))
  chair.position.set(lounger.x, 0, lounger.z)

  // --- Mailissa ---
  {
    const look = eyes(0.085, 0xff8c33, [[-0.1, 1.2, 0.17], [0.1, 1.2, 0.17]])
    const lips = mouth(0.045, [0, 1.02, 0.2], 0x6b2a00, 1.9)
    const flag = moving(mesh(box(0.03, 0.2, 0.12, 0.012), toon(COLORS.pink, { rim: 0.6 }), [0.19, 1.2, 0]))
    const body = group(
      mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.9, 14), white, [0, 0.45, 0]), mesh(box(0.34, 0.26, 0.38, 0.05, 0.005), toon(0xff8c33, { rim: 0.5 }), [0, 1, 0]),
      mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.38, 26, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), toon(0xff8c33, { rim: 0.5 }), [0, 1.12, 0]), flag, ...look, lips,
    )
    body.position.set(mailbox.x, 0, mailbox.z)
    body.rotation.y = -Math.PI / 2 - 0.5
    home.add({ who: MAILISSA, body, look, say: [lips], center: new THREE.Vector3(mailbox.x, 1.1, mailbox.z), radius: 0.36, onPoke: (world) => (world.sound.creak(), world.sound.pop()), onUpdate: (dt, t, world) => (flag.rotation.x = world.calm ? 0 : Math.sin(t * 2) * 0.2) })
  }
  // --- Gnorbert, garden security ---
  {
    const suit = toon(0xffd21f, { rim: 0.6 })
    const look = eyes(0.05, 0xffb38a, [[-0.055, 0.44, 0.13], [0.055, 0.44, 0.13]])
    const lips = mouth(0.022, [0, 0.35, 0.165], 0x7a1240)
    const beard = toon(0xffffff, { rim: 0.6 })
    const body = group(
      mesh(new THREE.CapsuleGeometry(0.15, 0.16, 8, 20), suit, [0, 0.22, 0]), mesh(new THREE.SphereGeometry(0.135, 22, 16), toon(0xffb38a, { rim: 0.4 }), [0, 0.43, 0.01]),
      mesh(new THREE.ConeGeometry(0.15, 0.32, 22), toon(0xe0345f, { rim: 0.5 }), [0, 0.67, -0.01], [-0.12, 0, 0]), mesh(new THREE.SphereGeometry(0.03, 14, 10), toon(0xff8f7a), [0, 0.405, 0.15]),
      ...[-0.07, 0, 0.07].map((x) => mesh(new THREE.SphereGeometry(0.06, 14, 10), beard, [x, 0.31 - (x ? 0 : 0.035), 0.12])), ...[-0.08, 0.08].map((x) => mesh(new THREE.SphereGeometry(0.07, 16, 10).scale(1, 0.7, 1.4), toon(0x2b1745), [x, 0.05, 0.04])),
      mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.7, 8), toon(0xa9683d), [0.2, 0.48, 0.2], [0.9, 0, -0.2]), ...look, lips,
    )
    body.position.set(gnome.x, 0, gnome.z)
    body.rotation.y = Math.PI * 0.72
    home.add({ who: GNORBERT, body, look, say: [lips], center: new THREE.Vector3(gnome.x, 0.42, gnome.z), radius: 0.32, bounce: 300 })
  }
  // --- Dumpling, at the curb. Always at the curb ---
  const curb = createDumpster({ who: DUMPLING, at: OUTSIDE.dumpster, warning: [['TRASH GOES HERE', 64], ['9 METERS FROM MY HOUSE', 48], ['MINIMUM', 84]] })
  root.add(curb.root)
  home.pokeables.push(curb)
  melt(root)
  const flowers = createFlowers(root)
  home.pokeables.push(...flowers.pokeables)
  return {
    ...home, curb, basin, flowers,
    talk(speaker, open) {
      home.talk(speaker, open)
      flowers.talk(speaker, open)
      curb.talking = speaker === DUMPLING ? open : 0
    },
    update(dt, t, world) {
      home.update(dt, t, world)
      curb.update(dt, t, world)
      chimney.update(t, world.calm)
    },
  }
}
