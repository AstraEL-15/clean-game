// The four cabins up close, the tree they hang in, and the evening around it. From far away, see slashertree.js: same tree.
import * as THREE from 'three'
import { outdoors } from './daylight.js'
import { AMPHONY, ANGELA, EVAN, JARVIS, KEITH, MIKE_S, PRICKOLAS, QUILTY, ROCKY, TEDDY, TOMTOM } from './treelines.js'
import { AMP, BED, BOARD, CABINS_IN, CACTUS, COUNTER, CRUMBS, DRUMS, GAP, JAM, LACE, LINES, MIKE, OVEN, PLUGS, POSTER, ROCKER, ROOMY, RUG, SHELF, SUDS, TABLE, TILES, TREE_HOUSE, TRIANGLE, TRUNK, VANITY } from './treehouse.js'
import { BARK, DARK, LOG, PINK, branch, tube } from './slashertree.js'
import { box, ease, group, lumpy, mesh, painting, toon } from './look.js'
import { LOUD } from './sterile.js'
import { WOOL, bat } from './treetrouble.js'
import { eyes, mouth } from './folks.js'
import { melt, moving, still } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const paint = (color, rim = 0.4, grain = 0.35, more) => toon(color, { rim, grain, ...more })
const ball = (r, x = 1, y = 1, z = 1) => new THREE.SphereGeometry(r, 20, 14).scale(x, y, z)
const FLAT = { cast: false, receive: false }
const LIES = { cast: false, receive: true }
const FONT = `${LOUD}`
const wrap = (map) => Object.assign(map, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping })

// Logs, one on top of the other. One picture is one meter.
const logs = (base, dark, light) => wrap(painting(256, 256, (g) => {
  for (let i = 0; i < 4; i++) {
    const shade = g.createLinearGradient(0, i * 64, 0, i * 64 + 64)
    shade.addColorStop(0, dark)
    shade.addColorStop(0.22, base)
    shade.addColorStop(0.5, light)
    shade.addColorStop(0.85, base)
    shade.addColorStop(1, dark)
    g.fillStyle = shade
    g.fillRect(0, i * 64, 256, 64)
    g.strokeStyle = dark
    g.globalAlpha = 0.3
    g.lineWidth = 2.5
    for (let n = 0; n < 3; n++) {
      const y = i * 64 + 18 + n * 13
      g.beginPath()
      g.moveTo(0, y)
      g.bezierCurveTo(80, y + 5 - n * 4, 170, y - 5 + n * 3, 256, y)
      g.stroke()
    }
    g.globalAlpha = 1
  }
}))
const boards = (tones, line) => wrap(painting(512, 512, (g) => {
  for (let i = 0; i < 8; i++) {
    g.fillStyle = tones[(i * 3) % tones.length]
    g.fillRect(0, i * 64, 512, 64)
    g.fillStyle = line
    g.fillRect(0, i * 64, 512, 4)
    const at = (i * 197) % 512
    g.fillRect(at, i * 64, 4, 64)
    g.globalAlpha = 0.22
    for (let n = 0; n < 4; n++) g.fillRect((i * 91 + n * 120) % 512, i * 64 + 14 + n * 11, 70, 2.5)
    g.globalAlpha = 1
    for (const dx of [12, -8]) for (const dy of [14, 48]) {
      g.beginPath()
      g.arc(at + dx, i * 64 + dy, 2.6, 0, 7)
      g.fill()
    }
  }
}))

// What makes every room different. walls: base, dark, light. roof: the color you see from above.
const STYLE = {
  den: { walls: ['#b9785c', '#7d4a3e', '#cf9270'], floor: [['#a76a4c', '#b17353', '#9d6146'], '#6f3f30'], roof: 0x5a3f7c, bulbs: [0xffd26a, 0xff9d7a] },
  kitchen: { walls: ['#f0d2a4', '#c79a68', '#fbe6c4'], floor: [['#e6bd88', '#edc795', '#ddb07a'], '#b5834f'], roof: 0x3f5a7c, bulbs: [0xffe9a8, 0x9be8d0] },
  bedroom: { walls: ['#7f8cd0', '#525c9c', '#97a4e2'], floor: [['#8d6fae', '#967ab6', '#8466a4'], '#5b4380'], roof: 0x3f7c6a, bulbs: [0xc9d8ff, 0xffc4e4] },
  stage: { walls: ['#5c3f74', '#38244e', '#705089'], floor: [['#7a4a5a', '#845264', '#704252'], '#432636'], roof: 0x7c3f5a, bulbs: [0xff7fb0, 0x8fe0ff] },
}

// A flat wall with round windows in it. holes: [x, y, r] from its lower left corner.
function panel(long, tall, holes, material) {
  const shape = new THREE.Shape([[0, 0], [long, 0], [long, tall], [0, tall]].map(([x, y]) => new THREE.Vector2(x, y)))
  for (const [x, y, r] of holes) shape.holes.push(new THREE.Path().absarc(x, y, r, 0, Math.PI * 2, true))
  return mesh(new THREE.ShapeGeometry(shape, 30), material)
}
// One wall: his side, and the side the owls see.
function wall({ from, turn, long, holes = [], inner, outer }) {
  const made = group(panel(long, ROOMY, holes, inner))
  const back = panel(long, ROOMY + 0.1, holes.map(([x, y, r]) => [long - x, y, r]), outer)
  back.position.set(long, 0, -0.13)
  back.rotation.y = Math.PI
  made.add(back)
  const dark = paint(DARK)
  const pink = paint(PINK, 0.5, 0.3)
  for (const [x, y, r] of holes) made.add(
    mesh(new THREE.TorusGeometry(r + 0.03, 0.075, 9, 34), paint(LOG, 0.4, 0.6), [x, y, -0.06]), mesh(box(r * 2, 0.045, 0.05, 0.015), dark, [x, y, -0.06]), mesh(box(0.045, r * 2, 0.05, 0.015), dark, [x, y, -0.06]),
    // Pink curtains on the inside too. Nobody can say he doesn't mean it.
    mesh(tube(0.018, 0.018, r * 2.9, 8).rotateZ(Math.PI / 2), paint(0xffc93f, 0.8), [x, y + r + 0.17, 0.07]),
    ...[-1, 1].map((side) => mesh(lumpy(box(r * 0.62, r * 2.15, 0.06, 0.03, 0, 3), 0.018, 13), pink, [x + side * (r + 0.02), y + 0.02, 0.07], [0, 0, side * 0.06])),
  )
  made.position.set(...from)
  made.rotation.y = turn
  return made
}

function cabin(name) {
  const { minX, maxX, minZ, maxZ, floor } = CABINS_IN[name]
  const { walls, floor: [tones, seam], roof, bulbs } = STYLE[name]
  const [wide, deep] = [maxX - minX, maxZ - minZ]
  const [west, north] = [minX < 0, minZ < 0]
  const inner = toon(0xffffff, { map: logs(...walls), rim: 0, grain: 0.15 })
  const outer = toon(0xffffff, { map: logs('#9a6a50', '#6b4538', '#ad7b5e'), rim: 0.1, grain: 0.3 })
  const wood = paint(LOG, 0.35, 0.6)
  const line = LINES.find(({ id }) => id === name)
  const planks = new THREE.PlaneGeometry(wide, deep).rotateX(-Math.PI / 2)
  const uv = planks.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * wide) / 2, (uv.getY(i) * deep) / 2)
  const above = planks.clone().rotateX(Math.PI)
  const [cx, cz] = [(minX + maxX) / 2, (minZ + maxZ) / 2]
  const open = west ? maxX : minX // the side without a wall
  const slope = (side) => mesh(lumpy(box(wide * 0.6, 0.14, deep + 0.7, 0.05, 0, 2), 0.03, 3), paint(roof, 0.45, 0.7), [cx + side * wide * 0.255, floor + ROOMY + 0.72, cz], [0, 0, -side * 0.42])
  const gable = new THREE.Shape([[-wide / 2 - 0.05, 0], [wide / 2 + 0.05, 0], [0, 1.27]].map(([x, y]) => new THREE.Vector2(x, y)))
  const solid = still(group(
    mesh(planks, toon(0xffffff, { map: boards(tones, seam), rim: 0, grain: 0.2 }), [cx, floor, cz], [0, 0, 0], LIES),
    mesh(above, toon(0xffffff, { map: boards(tones, seam), rim: 0, grain: 0.2, color: 0xd9c8d8 }), [cx, floor + ROOMY, cz], [0, 0, 0], FLAT),
    // What you see of it from below: a raft.
    mesh(above, paint(0x6b4538, 0.1, 0.5), [cx, floor - 0.04, cz], [0, 0, 0], FLAT),
    ...Array.from({ length: 11 }, (_, i) => mesh(lumpy(tube(0.135, 0.135, wide + 0.24 + (i % 3) * 0.09, 10, 4).rotateZ(Math.PI / 2), 0.02, 5), wood, [cx, floor - 0.155, minZ + 0.13 + (i * (deep - 0.26)) / 10])),
    ...[0.18, 0.82].map((k) => mesh(lumpy(tube(0.1, 0.1, deep + 0.1, 9, 4).rotateX(Math.PI / 2), 0.02, 5), paint(BARK, 0.3, 0.7), [minX + wide * k, floor - 0.33, cz])),
    slope(-1), slope(1), ...[-1, 1].map((side) => mesh(new THREE.ShapeGeometry(gable), toon(LOG, { grain: 0.6, rim: 0.2, side: THREE.DoubleSide }), [cx, floor + ROOMY + 0.02, cz + side * (deep / 2 + 0.03)])),
    mesh(lumpy(tube(0.09, 0.09, deep + 0.8, 10).rotateX(Math.PI / 2), 0.02, 5), paint(DARK), [cx, floor + ROOMY + 1.33, cz]), mesh(new THREE.PlaneGeometry(wide, deep).rotateX(-Math.PI / 2), wood, [cx, floor + ROOMY + 0.03, cz]),
    // Two posts and a beam, where there should have been a wall.
    ...[minZ + 0.09, maxZ - 0.09].map((z) => mesh(lumpy(tube(0.1, 0.11, ROOMY, 12, 5), 0.015, 5), wood, [open, floor + ROOMY / 2, z])), mesh(lumpy(tube(0.11, 0.11, deep, 12, 5).rotateX(Math.PI / 2), 0.015, 5), wood, [open, floor + ROOMY - 0.1, cz]),
  ))
  // Outside walls: one far away from the trunk, one along the front or the back. And one that keeps the trunk out.
  const window = [deep * 0.5, 1.62, 0.52]
  const has = { den: [[], [[1.7, 1.75, 0.5]]], kitchen: [[[2.6, 1.7, 0.55]], []], bedroom: [[window], [[3.3, 1.7, 0.5]]], stage: [[], [[3.1, 1.75, 0.45]]] }[name]
  solid.add(
    west ? wall({ from: [minX, floor, maxZ], turn: Math.PI / 2, long: deep, holes: has[0], inner, outer }) : wall({ from: [maxX, floor, minZ], turn: -Math.PI / 2, long: deep, holes: has[0], inner, outer }),
    north ? wall({ from: [minX, floor, minZ], turn: 0, long: wide, holes: has[1], inner, outer }) : wall({ from: [maxX, floor, maxZ], turn: Math.PI, long: wide, holes: has[1], inner, outer }),
    north ? wall({ from: [maxX, floor, maxZ], turn: Math.PI, long: wide, inner, outer }) : wall({ from: [minX, floor, minZ], turn: 0, long: wide, inner, outer }),
  )
  // Two ropes, so nobody falls out. It's the thought that counts.
  const rope = paint(0xe8d2a8, 0.4, 0.7)
  for (const [a, b] of [[minZ, line.z - GAP / 2], [line.z + GAP / 2, maxZ]]) {
    solid.add(mesh(lumpy(tube(0.055, 0.06, 0.98, 10), 0.01, 9), wood, [open, floor + 0.49, a === minZ ? b : a]), mesh(ball(0.085), paint(PINK, 0.6), [open, floor + 1.02, a === minZ ? b : a]))
    for (const high of [0.5, 0.86]) {
      const sag = new THREE.CatmullRomCurve3([V(open, floor + high, a), V(open, floor + high - 0.09, (a + b) / 2), V(open, floor + high, b)])
      solid.add(mesh(new THREE.TubeGeometry(sag, 12, 0.024, 7), rope))
    }
  }
  // Fairy lights. He says they are WARNING lights.
  const wire = new THREE.CatmullRomCurve3(Array.from({ length: 7 }, (_, i) => V(open, floor + ROOMY - (i % 2 ? 0.42 : 0.22), minZ + 0.1 + (i * (deep - 0.2)) / 6)))
  solid.add(mesh(new THREE.TubeGeometry(wire, 40, 0.01, 5), paint(DARK), [0, 0, 0], [0, 0, 0], FLAT))
  for (let i = 0; i < 13; i++) {
    const at = wire.getPointAt((i + 0.5) / 13)
    solid.add(mesh(ball(0.045, 1, 1.35, 1), new THREE.MeshBasicMaterial({ color: bulbs[i % 2] }), [at.x, at.y - 0.06, at.z], [0, 0, 0], FLAT))
  }
  return melt(solid)
}

// Trunky from up close, the lawn a long way down, and a town that's going to bed.
export function createSurroundings(add) {
  const bark = paint(BARK, 0.3, 0.8)
  const trunk = lumpy(new THREE.LatheGeometry([[2.3, -2.9], [1.62, -2.4], [1.28, -1.4], [TRUNK.radius, -0.2], [TRUNK.radius - 0.03, 3], [TRUNK.radius - 0.1, 7], [TRUNK.radius - 0.24, 10.5], [0.7, 13], [0, 14]].map(([x, y]) => new THREE.Vector2(x, y)), 34), 0.055, 3.1)
  const arms = Object.values(CABINS_IN).flatMap(({ minX, maxX, minZ, maxZ, floor }) => {
    const [x, z] = [(minX + maxX) / 2, (minZ + maxZ) / 2]
    const [sx, sz] = [Math.sign(x), Math.sign(z)]
    // The lowest one has to stay over everybody's head.
    if (floor < 3) return [mesh(branch([[-0.6, floor - 0.3, 0.35], [-1.9, floor - 0.27, 1], [-3.4, floor - 0.27, 2.4], [-5, floor - 0.27, 3.5]], 0.2), bark)]
    return [
      mesh(branch([[sx * 0.5, floor - 1.75, sz * 0.3], [x * 0.5, floor - 1.05, z * 0.55], [x * 1.02, floor - 0.42, z]], 0.4), bark),
      mesh(branch([[sx * 0.5, floor - 0.95, sz * 0.2], [x * 0.55, floor - 0.62, z * 0.25], [x + sx * 1.3, floor - 0.4, z - sz * 1.2]], 0.25), bark),
    ]
  })
  // His scarf goes around seven times by now.
  const scarf = Array.from({ length: 7 }, (_, i) => mesh(lumpy(new THREE.TorusGeometry(TRUNK.radius + 0.07 - i * 0.004, 0.11, 9, 40).rotateX(Math.PI / 2).scale(1, 1.15, 1), 0.02, 9), paint([0xff5f93, 0xfff3d6, 0x8c5bd6, 0xfff3d6][i % 4], 0.4, 0.7), [0, 4.5 + i * 0.235, 0], [0.03, 0, 0.02]))
  const tones = [0x5a7f6a, 0x4a6f66, 0x6c9270, 0x7a6f9c]
  const leaves = [[0, 14.6, 0, 3.6], [-4.4, 13.7, 1.8, 2.7], [4.6, 13.9, 1.6, 2.7], [-4.3, 13.6, -3.8, 2.6], [3.9, 14.6, -4.2, 2.5], [0, 14.2, 4.6, 2.5], [0.3, 13.8, -5, 2.6], [-10.4, 7.4, 3.8, 1.9], [10.4, 9.6, -2.2, 1.8], [-10.4, 11.4, -3.8, 1.9], [10.2, 4.6, 4.4, 1.7]].flatMap(([x, y, z, r], i) => [
    mesh(lumpy(new THREE.SphereGeometry(r, 18, 12).scale(1, 0.7, 1), 0.12, 2.6 / Math.sqrt(r)), paint(tones[i % 4], 0.35, 0.8), [x, y, z], [0, 0, 0], { cast: false }),
    ...Array.from({ length: 9 }, (_, n) => {
      const [a, up] = [n * 2.4 + i, -0.75 + (n / 8) * 1.2]
      const far = Math.sqrt(Math.max(0.05, 1 - up * up)) * r * 0.88
      return mesh(lumpy(new THREE.SphereGeometry(r * (0.3 + (n % 3) * 0.06), 10, 8), r * 0.03, 5 / r), paint(tones[(i + n) % 4], 0.45, 0.8), [x + Math.cos(a) * far, y + up * r * 0.66, z + Math.sin(a) * far], [0, 0, 0], { cast: false })
    }),
  ])
  add(melt(still(group(mesh(trunk, bark), ...arms, ...scarf, ...leaves))))
  // Down there: the lawn, and lots of little houses with the lights on.
  add(mesh(new THREE.CircleGeometry(85, 50).rotateX(-Math.PI / 2), toon(0x6fae72, { grain: 0.5, rim: 0 }), [0, -2.9, 0], [0, 0, 0], FLAT))
  const lit = new THREE.MeshBasicMaterial({ color: 0xffe08a })
  const houses = Array.from({ length: 26 }, (_, i) => {
    const [a, far] = [(i / 26) * 6.283 + 0.13, 19 + ((i * 7) % 5) * 4.4]
    const [w, h] = [3 + (i % 3) * 0.8, 2.6 + ((i * 5) % 4) * 0.9]
    const made = group(
      mesh(box(w, h, 2.8, 0.3, 0.05, 2), outdoors(new THREE.MeshBasicMaterial({ color: [0x9a78b8, 0xb8789c, 0x7d7cc0, 0xc08a90][i % 4] }), 0x5a63b4), [0, h / 2, 0], [0, 0, 0], FLAT),
      mesh(lumpy(new THREE.ConeGeometry(w * 0.84, 1.9, 4 + (i % 3) * 5, 2), 0.05, 2), outdoors(new THREE.MeshBasicMaterial({ color: [0x6b4a94, 0x8a4a78, 0x55539a][i % 3] }), 0x5a63b4), [0, h + 0.85, 0], [0, 0.78, (i % 3 - 1) * 0.05], FLAT),
      ...[-0.7, 0.7].map((x) => mesh(new THREE.CircleGeometry(0.32, 16), lit, [x, h * 0.58, 1.46], [0, 0, 0], FLAT)),
    )
    made.position.set(Math.cos(a) * far, -2.9, Math.sin(a) * far)
    made.rotation.y = -a - Math.PI / 2
    return made
  })
  const hills = Array.from({ length: 14 }, (_, i) => mesh(ball(1, 14 + (i % 3) * 3, 7 + ((i * 7) % 4) * 1.3, 5), outdoors(new THREE.MeshBasicMaterial({ color: [0x8a78b8, 0x9a82bc, 0x7d72b0][i % 3] }), 0x5a63b4), [Math.cos((i / 14) * 6.283) * 56, -4.5, Math.sin((i / 14) * 6.283) * 56], [0, Math.PI / 2 - (i / 14) * 6.283, 0], FLAT))
  add(melt(still(group(...houses, ...hills))))
}

// home: from createHousehold(). words: from createWords().
export function createRooms(home, add, words) {
  for (const name of Object.keys(CABINS_IN)) add(cabin(name))
  const parts = {}
  const at = (name, x, y, z) => [x, CABINS_IN[name].floor + y, z]
  const place = (thing, name, { x, z }, turn = 0, y = 0) => {
    thing.position.set(x, CABINS_IN[name].floor + y, z)
    thing.rotation.y = turn
    return thing
  }
  const shadow = (wide, deep, spot) => add(mesh(new THREE.PlaneGeometry(wide, deep).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x2b1745, transparent: true, opacity: 0.16, depthWrite: false }), spot, [0, 0, 0], FLAT))

  // --- The den ---
  {
    // A rug with a face. It's a sun. It's his favorite thing to knit.
    const map = painting(512, 444, (g, w, h) => {
      g.fillStyle = '#7d5bc0'
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 5; i++) {
        g.strokeStyle = ['#ff8dbb', '#fff0d2', '#62d3c2', '#ffcf4d', '#9a72e0'][i]
        g.lineWidth = 13
        g.strokeRect(12 + i * 15, 12 + i * 15, w - 24 - i * 30, h - 24 - i * 30)
      }
      g.translate(w / 2, h / 2)
      g.fillStyle = '#ffcf4d'
      for (let i = 0; i < 14; i++) {
        g.save()
        g.rotate((i / 14) * 6.283)
        g.beginPath()
        g.moveTo(-15, -78)
        g.lineTo(0, -122)
        g.lineTo(15, -78)
        g.fill()
        g.restore()
      }
      g.beginPath()
      g.arc(0, 0, 80, 0, 7)
      g.fill()
      g.strokeStyle = '#2b1745'
      g.lineCap = 'round'
      g.lineWidth = 9
      for (const side of [-1, 1]) {
        g.beginPath()
        g.arc(side * 30, -12, 13, Math.PI, 0)
        g.stroke()
      }
      g.beginPath()
      g.arc(0, 8, 36, 0.35, Math.PI - 0.35)
      g.stroke()
      g.fillStyle = 'rgba(224, 48, 74, .4)'
      for (const side of [-1, 1]) {
        g.beginPath()
        g.arc(side * 52, 16, 13, 0, 7)
        g.fill()
      }
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.globalAlpha = 0.13
      g.fillStyle = '#2b1745'
      for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 ? 5 : 0; x < w; x += 10) g.fillRect(x, y, 5, 3)
      g.globalAlpha = 1
    })
    add(mesh(new THREE.BoxGeometry(RUG.width, 0.03, RUG.height).translate(0, 0.015, 0), [0, 1, 2, 3, 4, 5].map((side) => (side === 2 ? toon(0xffffff, { map, rim: 0.1, grain: 0.7 }) : paint(0xff8dbb))), at('den', RUG.x, 0, RUG.z), [0, 0, 0], LIES))

    // The rocking chair, and it had to be a big one.
    const wood = paint(0xa8643e, 0.45, 0.6)
    const look = eyes(0.085, 0x8a4c2c, [[-0.13, 1.62, 0.02 - 0.3], [0.13, 1.62, 0.02 - 0.3]])
    const lips = mouth(0.045, [0, 1.45, -0.27], 0x4a1f12, 1.8)
    const rails = [-1, 1].map((side) => {
      const curve = new THREE.CatmullRomCurve3([V(side * 0.42, 0.2, -0.72), V(side * 0.42, 0.045, -0.3), V(side * 0.42, 0.03, 0.05), V(side * 0.42, 0.07, 0.42), V(side * 0.42, 0.18, 0.7)])
      return mesh(new THREE.TubeGeometry(curve, 24, 0.04, 8), wood)
    })
    const seat = group(
      ...rails, mesh(lumpy(box(0.98, 0.1, 0.8, 0.04, 0, 3), 0.012, 9), wood, [0, 0.55, 0]), mesh(lumpy(box(0.84, 0.1, 0.7, 0.05, 0, 3), 0.015, 12), paint(0xff8dbb, 0.5, 0.7), [0, 0.625, 0.01]),
      ...[-1, 1].flatMap((side) => [mesh(tube(0.035, 0.04, 0.52, 9), wood, [side * 0.42, 0.3, 0.28]), mesh(tube(0.04, 0.045, 1.72, 9), wood, [side * 0.42, 0.9, -0.4], [-0.08, 0, 0]), mesh(box(0.1, 0.06, 0.72, 0.03), wood, [side * 0.46, 0.95, 0]), mesh(tube(0.028, 0.03, 0.42, 8), wood, [side * 0.44, 0.75, 0.28])]),
      ...[-0.24, -0.08, 0.08, 0.24].map((x) => mesh(tube(0.02, 0.022, 0.8, 7), wood, [x, 1, -0.4], [-0.08, 0, 0])), mesh(lumpy(box(1.02, 0.46, 0.08, 0.05, 0, 3), 0.014, 8), wood, [0, 1.56, -0.42], [-0.08, 0, 0]), ...look, lips,
    )
    parts.rocker = moving(group(seat))
    melt(seat)
    place(parts.rocker, 'den', ROCKER, 2.3)
    home.add({ who: ROCKY, body: parts.rocker, center: V(...at('den', ROCKER.x, 1.35, ROCKER.z)), radius: 0.5, top: CABINS_IN.den.floor + 2.05, look, say: [lips], onPoke: (world) => (world.sound.creak(), (parts.rocks = 1)), onUpdate(dt, t, world) {
      parts.rocks = Math.max(parts.rocks ?? 0, 0) * Math.exp(-dt * 0.8)
      parts.rock = world.calm ? 0 : (parts.sat ? 0.075 : parts.rocks * 0.12) * Math.sin(t * 2)
      seat.rotation.x = parts.rock
    } })

    // Wool, wool, and one jar that isn't wool.
    const shelf = group(
      ...[0.06, 0.62, 1.05, 1.86].map((y) => mesh(lumpy(box(SHELF.wide, 0.06, SHELF.deep, 0.02, 0, 2), 0.008, 7), wood, [0, y, 0])), ...[-1, 1].map((side) => mesh(lumpy(box(0.07, 1.9, SHELF.deep, 0.02, 0, 2), 0.008, 7), wood, [side * (SHELF.wide / 2 - 0.03), 0.95, 0])),
      ...Array.from({ length: 15 }, (_, i) => {
        const [row, n] = [i < 6 ? 0 : i < 11 ? 1 : 2, i < 6 ? i : i < 11 ? i - 6 : i - 11]
        const r = 0.14 + ((i * 7) % 4) * 0.013
        const spot = [[-0.85 + n * 0.34, 0.09 + r, 0.02], [-0.85 + n * 0.33, 0.65 + r, 0.02], [-0.8 + n * 0.32, 1.08 + r, 0.02]][row]
        return group(mesh(lumpy(ball(r), 0.007, 30), paint(WOOL[(i * 3) % 5], 0.55, 0.8), spot), ...[0.2, 1.1, 2].map((turn) => mesh(new THREE.TorusGeometry(r * 0.99, 0.013, 5, 26), paint(WOOL[(i * 3) % 5], 0.7, 0.5), spot, [turn, turn * 1.7, 0])))
      }),
    )
    // A scarf that has been trying to get off the shelf for years.
    shelf.add(...Array.from({ length: 11 }, (_, i) => mesh(lumpy(box(0.4, 0.05, 0.17, 0.02, 0, 2), 0.01, 13), paint(WOOL[i % 5], 0.5, 0.8), [-0.55, i < 7 ? 1.9 - i * 0.16 : 0.84 - (i - 6) * 0.1, SHELF.deep / 2 + (i < 7 ? 0.05 : 0.04 + (i - 6) * 0.05)], [i ? Math.PI / 2 : 0, 0, 0])))
    add(melt(still(place(shelf, 'den', SHELF))))
    const lid = moving(mesh(tube(0.115, 0.115, 0.04, 20), paint(0xe0523c, 0.7), [0, 0.32, 0]))
    const jar = group(mesh(tube(0.12, 0.13, 0.3, 22), new THREE.MeshBasicMaterial({ color: 0xd9f4ff, transparent: true, opacity: 0.3, depthWrite: false }), [0, 0.15, 0]), ...[0, 1, 2, 3].map((i) => mesh(new THREE.CapsuleGeometry(0.035, 0.09, 4, 9), paint(WOOL[i], 0.5, 0.7), [Math.cos(i * 1.7) * 0.045, 0.07 + i * 0.045, Math.sin(i * 1.7) * 0.045], [i, 0, 1 + i * 0.5])), lid)
    jar.position.set(...at('den', SHELF.x + 0.55, 1.08, SHELF.z + 0.02))
    add(jar)
    const [jx, jy, jz] = TREE_HOUSE.nooks['in the jar of left socks']
    home.nooks.push({ id: 'in the jar of left socks', who: ROCKY, words: 'look in the jar of left socks', center: V(jx, jy + 0.12, jz), radius: 0.24, from: V(jx, jy + 0.25, jz + 0.2), open: () => (parts.jar = 1), restless: (full) => (parts.jarFull = full) })
    parts.lid = lid

    // Prickolas has eleven hats. This one is for weekdays.
    const pot = paint(0xe07a4a, 0.5, 0.4)
    const green = paint(0x5fae6a, 0.6, 0.4)
    const cEyes = eyes(0.062, 0x4c9458, [[-0.075, 0.98, 0.155], [0.075, 0.98, 0.155]])
    const cLips = mouth(0.03, [0, 0.86, 0.175], 0x1d4a2a, 1.5)
    const spikes = Array.from({ length: 26 }, (_, i) => {
      const [a, y] = [i * 2.4, 0.74 + (i / 26) * 0.36]
      return mesh(new THREE.ConeGeometry(0.008, 0.05, 4), paint(0xfff3d6), [Math.sin(a) * 0.18, y, Math.cos(a) * 0.18], [Math.PI / 2 * Math.cos(a), 0, -Math.PI / 2 * Math.sin(a)])
    })
    const cactus = group(
      mesh(tube(0.24, 0.17, 0.34, 20), pot, [0, 0.17 + 0.3, 0]), mesh(tube(0.265, 0.255, 0.08, 20), pot, [0, 0.62, 0]), mesh(lumpy(tube(0.2, 0.22, 0.3, 14), 0.012, 9), paint(0xa8643e, 0.4, 0.6), [0, 0.15, 0]),
      mesh(lumpy(new THREE.CapsuleGeometry(0.17, 0.32, 8, 20), 0.008, 18), green, [0, 0.9, 0]), ...[-1, 1].flatMap((side) => [mesh(new THREE.CapsuleGeometry(0.06, 0.12, 6, 12).rotateZ(Math.PI / 2), green, [side * 0.22, 0.87 + side * 0.05, 0]), mesh(new THREE.CapsuleGeometry(0.06, 0.13, 6, 12), green, [side * 0.31, 0.95 + side * 0.05, 0])]),
      ...spikes.filter((_, i) => i % 9 > 1), ...cEyes, cLips,
      mesh(lumpy(new THREE.SphereGeometry(0.17, 18, 9, 0, 6.283, 0, 1.5).scale(1, 0.8, 1), 0.008, 20), paint(0xff6fa5, 0.5, 0.8), [0, 1.16, -0.01], [-0.08, 0, 0.12]), mesh(ball(0.05), paint(0xfff0d2, 0.6, 0.8), [-0.02, 1.32, -0.02]),
    )
    melt(cactus)
    place(cactus, 'den', CACTUS, -2.45)
    home.add({ who: PRICKOLAS, body: cactus, center: V(...at('den', CACTUS.x, 0.92, CACTUS.z)), radius: 0.34, top: CABINS_IN.den.floor + 1.5, look: cEyes, say: [cLips], bounce: 320, onPoke: (world) => world.sound.pop() })

    // It looks like a case. It's a birthday calendar.
    const board = painting(736, 464, (g, w, h) => {
      g.fillStyle = '#d9a66a'
      g.fillRect(0, 0, w, h)
      g.fillStyle = 'rgba(120, 70, 30, .3)'
      for (let i = 0; i < 700; i++) g.fillRect((i * 97) % w, (i * 53) % h, 3, 2)
      const cards = [[80, 92, '#bfe3ff', 'BANANO', 'a hat'], [226, 62, '#ffd3e4', 'BAKER', 'socks'], [390, 86, '#fff3b0', 'GERMA', 'mittens (12)'], [570, 60, '#cfefc6', 'FRIDGET', 'a scarf'], [120, 268, '#ffe0c2', 'KEITH', 'a night light'], [312, 252, '#e2d3ff', 'GARY', 'a tiny hat'], [500, 262, '#c9f2ea', 'MOTHER', 'new scissors'], [650, 230, '#ffd3e4', 'YOU?', '???']]
      cards.forEach(([x, y, paper, name, gift], i) => {
        g.save()
        g.translate(x, y + 44)
        g.rotate(Math.sin(i * 5) * 0.09)
        g.fillStyle = 'rgba(60, 30, 20, .3)'
        g.fillRect(-55, -39, 118, 104)
        g.fillStyle = paper
        g.fillRect(-60, -46, 118, 104)
        g.fillStyle = '#2b1745'
        g.beginPath()
        g.arc(0, -10, 21, 0, 7)
        g.fill()
        g.fillStyle = paper
        for (const side of [-1, 1]) {
          g.beginPath()
          g.arc(side * 7, -13, 4, 0, 7)
          g.fill()
        }
        g.fillStyle = '#2b1745'
        g.textAlign = 'center'
        g.font = `400 21px ${FONT}`
        g.fillText(name, 0, 32, 108)
        g.font = `400 15px ${FONT}`
        g.fillText(gift, 0, 50, 108)
        g.restore()
      })
      g.strokeStyle = '#e0304a'
      g.lineWidth = 4
      g.beginPath()
      ;[0, 2, 1, 5, 3, 7, 6, 4, 0, 5].forEach((i, n) => g[n ? 'lineTo' : 'moveTo'](cards[i][0], cards[i][1] + 2))
      g.stroke()
      g.fillStyle = '#e0304a'
      for (const [x, y] of cards) {
        g.beginPath()
        g.arc(x, y + 2, 8, 0, 7)
        g.fill()
      }
      g.font = `400 50px ${FONT}`
      g.textAlign = 'center'
      g.fillStyle = '#2b1745'
      g.fillText('BIRTHDAYS', w / 2 - 10, h - 20)
    })
    const [bx, by, bz] = at('den', BOARD.x, BOARD.y, BOARD.z)
    add(mesh(new THREE.PlaneGeometry(BOARD.width, BOARD.height), toon(0xffffff, { map: board, rim: 0, grain: 0.1 }), [bx - 0.012, by, bz], [0, Math.PI / 2, 0], LIES), melt(still(group(
      ...[-1, 1].map((side) => mesh(box(0.08, 0.09, BOARD.width + 0.18, 0.03), wood, [bx - 0.02, by + side * (BOARD.height / 2 + 0.045), bz])), ...[-1, 1].map((side) => mesh(box(0.08, BOARD.height, 0.09, 0.03), wood, [bx - 0.02, by, bz + side * (BOARD.width / 2 + 0.045)])),
    ))))
    shadow(1.3, 1.2, at('den', ROCKER.x, 0.006, ROCKER.z))
  }

  // --- The kitchen ---
  {
    const [mint, cream, steel] = [paint(0x7fd0bc, 0.5, 0.25), paint(0xfff3dc, 0.4, 0.2), paint(0xcfd8e8, 0.9, 0.12)]
    const [cx, cz] = [(COUNTER.minX + COUNTER.maxX) / 2, (COUNTER.minZ + COUNTER.maxZ) / 2]
    const [wide, deep] = [COUNTER.maxX - COUNTER.minX, COUNTER.maxZ - COUNTER.minZ]
    const counter = still(group(
      mesh(box(wide, 0.8, deep - 0.08, 0.03), mint, [0, 0.42, 0.03]), mesh(lumpy(box(wide + 0.04, 0.09, deep + 0.05, 0.03, 0, 2), 0.006, 6), cream, [0, COUNTER.high - 0.045, 0]),
      ...[-1.55, -0.85, -0.15].flatMap((x) => [mesh(box(0.62, 0.62, 0.04, 0.03), paint(0x95ddca, 0.5), [x, 0.42, -deep / 2 + 0.05]), mesh(ball(0.032), paint(0xffc93f, 0.9), [x + 0.22, 0.5, -deep / 2 + 0.02])]),
      mesh(tube(0.24, 0.2, 0.08, 26), steel, [-1.5, COUNTER.high + 0.005, -0.02]), mesh(new THREE.TorusGeometry(0.1, 0.02, 8, 18, Math.PI), steel, [-1.5, COUNTER.high + 0.17, 0.14], [0, Math.PI / 2, 0]), mesh(tube(0.02, 0.02, 0.17, 8), steel, [-1.5, COUNTER.high + 0.08, 0.24]),
    ))
    counter.position.set(...at('kitchen', cx, 0, cz))
    add(melt(counter))
    const map = painting(520, 220, (g, w, h) => {
      g.fillStyle = '#fbf6ff'
      g.fillRect(0, 0, w, h)
      for (let x = 0; x < 13; x++) for (let y = 0; y < 5.5; y++) {
        g.fillStyle = ['#ffffff', '#f6efff', '#fff7f2'][(x * 5 + y * 3) % 3]
        g.fillRect(x * 40 + 2, y * 40 + 2, 36, 36)
        if ((x * 7 + y * 4) % 11) continue
        g.fillStyle = '#ff8dbb'
        g.save()
        g.translate(x * 40 + 20, y * 40 + 20)
        g.beginPath()
        for (const [px, py] of [[-13, -5], [-6, 2], [0, -4], [6, 2], [13, -5], [8, 9], [0, 5], [-8, 9]]) g.lineTo(px, py)
        g.fill()
        g.restore()
      }
    })
    const [tx, ty, tz] = at('kitchen', TILES.x, TILES.y, TILES.z)
    add(mesh(new THREE.PlaneGeometry(TILES.width, TILES.height), toon(0xffffff, { map, rim: 0.1, grain: 0 }), [tx, ty, tz + 0.012], [0, Math.PI, 0], LIES))
    // Lino has flowers. Small ones. One of them is a skull with a bow.
    const lino = painting(560, 520, (g, w, h) => {
      g.fillStyle = '#fbeac8'
      g.fillRect(0, 0, w, h)
      g.strokeStyle = '#7fd0bc'
      g.lineWidth = 12
      g.strokeRect(12, 12, w - 24, h - 24)
      for (let i = 0; i < 42; i++) {
        const [x, y] = [55 + (i % 7) * 75 + (Math.floor(i / 7) % 2) * 32, 55 + Math.floor(i / 7) * 82]
        if (x > w - 40) continue
        g.fillStyle = ['#ff9dbb', '#ffc93f', '#9ad8f0'][i % 3]
        for (let n = 0; n < 5; n++) {
          g.beginPath()
          g.arc(x + Math.cos(n * 1.257) * 9, y + Math.sin(n * 1.257) * 9, 6.5, 0, 7)
          g.fill()
        }
        g.fillStyle = '#fffaf0'
        g.beginPath()
        g.arc(x, y, 5, 0, 7)
        g.fill()
      }
    })
    add(mesh(new THREE.PlaneGeometry(JAM.width + 0.3, JAM.height + 0.3).rotateX(-Math.PI / 2), toon(0xffffff, { map: lino, rim: 0, grain: 0.12 }), at('kitchen', JAM.x, 0.006, JAM.z), [0, 0, 0], LIES))

    // Evan. He's warm, he's shy, and there are bats in him.
    const eEyes = eyes(0.1, 0xd9574a, [[-0.17, 0.98, -0.34], [0.17, 0.98, -0.34]].map(([x, y, z]) => [x, y, -z]))
    const eLips = mouth(0.05, [0, 0.82, 0.365], 0x5c1a14, 1.9)
    const red = paint(0xe8685a, 0.6, 0.2)
    const door = moving(mesh(box(0.62, 0.42, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0xffa04a }), [0, 0.38, 0.35]))
    const oven = group(
      mesh(box(0.9, 1.12, 0.68, 0.08), red, [0, 0.56, 0]), mesh(new THREE.TorusGeometry(0.02, 0.02, 6, 12), red), mesh(box(0.74, 0.54, 0.04, 0.06), paint(0x7c2a24, 0.5), [0, 0.38, 0.33]), door,
      ...[-0.18, 0, 0.18].map((x) => mesh(bat(1.9), paint(0x6a3418, 0.2), [x, 0.34 + Math.abs(x) * 0.2, 0.385], [Math.PI / 2, 0, 0], FLAT)), mesh(tube(0.024, 0.024, 0.6, 9).rotateZ(Math.PI / 2), steel, [0, 0.67, 0.4]),
      ...[-0.3, -0.1, 0.1, 0.3].map((x) => mesh(tube(0.045, 0.045, 0.04, 14).rotateX(Math.PI / 2), cream, [x, 0.74, 0.36])), mesh(tube(0.18, 0.2, 0.18, 20), steel, [-0.18, 1.21, 0]), mesh(tube(0.012, 0.012, 0.3, 6).rotateX(Math.PI / 2), steel, [-0.18, 1.25, 0.28]), ...eEyes, eLips,
    )
    melt(oven)
    place(oven, 'kitchen', OVEN, Math.PI)
    parts.oven = V(...at('kitchen', OVEN.x, 0.5, OVEN.z - 0.4))
    home.add({ who: EVAN, body: oven, center: V(...at('kitchen', OVEN.x, 0.75, OVEN.z - 0.15)), radius: 0.5, top: CABINS_IN.kitchen.floor + 1.55, look: eEyes, say: [eLips], onUpdate: (dt, t, world) => door.material.color.setRGB(1, 0.55 + (world.calm ? 0 : Math.sin(t * 3.1) * 0.06), 0.2) })

    // Cookie Jarred: a jar who gets robbed at night.
    const glaze = paint(0x6fb8f0, 0.7, 0.15)
    const jEyes = eyes(0.05, 0x5aa0d8, [[-0.06, 0.24, 0.13], [0.06, 0.24, 0.13]])
    const jLips = mouth(0.024, [0, 0.14, 0.155], 0x1f4a72, 1.7)
    const jar = group(mesh(lumpy(ball(0.16, 1, 1.08, 1), 0.004, 20), glaze, [0, 0.18, 0]), mesh(tube(0.115, 0.12, 0.05, 22), cream, [0, 0.35, 0]), mesh(ball(0.04), paint(0xffc93f, 0.8), [0, 0.4, 0]), ...jEyes, jLips)
    melt(jar)
    place(jar, 'kitchen', { x: 5.35, z: COUNTER.minZ + 0.3 }, Math.PI, COUNTER.high)
    home.add({ who: JARVIS, body: jar, center: V(...at('kitchen', 5.35, COUNTER.high + 0.2, COUNTER.minZ + 0.3)), radius: 0.22, top: CABINS_IN.kitchen.floor + COUNTER.high + 0.62, look: jEyes, say: [jLips], bounce: 300, onPoke: (world) => world.sound.clink() })

    // Gingerbread, with a real roof. Of cookies.
    const [ginger, icing] = [paint(0xc07a3e, 0.4, 0.6), paint(0xffffff, 0.4, 0.1)]
    const house = moving(group(
      mesh(box(0.32, 0.24, 0.26, 0.02), ginger, [0, 0.12, 0]), ...[-1, 1].map((side) => mesh(box(0.25, 0.03, 0.32, 0.01), ginger, [side * 0.09, 0.3, 0], [0, 0, side * -0.72])), ...[-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.035, 0.009, 6, 16), icing, [side * 0.09, 0.15, -0.135])),
      mesh(box(0.08, 0.13, 0.02, 0.01), paint(0x7c4a24), [0, 0.07, -0.133]), ...Array.from({ length: 7 }, (_, i) => mesh(ball(0.02), paint([0xff5f93, 0x62d3c2, 0xffd84a][i % 3], 0.8), [(i - 3) * 0.055, 0.265 + (3 - Math.abs(i - 3)) * 0.04, -0.165])),
      mesh(box(0.42, 0.015, 0.34, 0.006), icing, [0, 0, 0]),
    ))
    melt(house)
    const [gx, gy, gz] = TREE_HOUSE.nooks['inside the gingerbread house']
    house.position.set(gx, CABINS_IN.kitchen.floor + COUNTER.high + 0.01, gz)
    add(house)
    parts.ginger = house
    home.nooks.push({ id: 'inside the gingerbread house', who: JARVIS, words: 'look inside the gingerbread house', center: V(gx, gy, gz), radius: 0.26, from: V(gx, gy + 0.25, gz - 0.2), open: () => (parts.gingerHop = 1), restless: (full) => (parts.gingerFull = full) })

    // Tea for two, plus one owl.
    const wood = paint(0xc98f55, 0.4, 0.5)
    const tea = still(group(
      mesh(lumpy(tube(TABLE.radius, TABLE.radius, 0.06, 28), 0.006, 9), wood, [0, TABLE.high - 0.03, 0]), mesh(lumpy(tube(0.06, 0.09, TABLE.high, 10), 0.01, 9), wood, [0, TABLE.high / 2, 0]), mesh(tube(0.24, 0.27, 0.05, 18), wood, [0, 0.025, 0]),
      mesh(ball(0.1, 1.1, 0.85, 1), paint(0xff8dbb, 0.7), [0.02, TABLE.high + 0.09, 0.08]), mesh(tube(0.012, 0.024, 0.12, 8), paint(0xff8dbb, 0.7), [0.13, TABLE.high + 0.12, 0.08], [0, 0, -0.9]), mesh(ball(0.02), paint(0xffc93f), [0.02, TABLE.high + 0.18, 0.08]),
      ...[[-0.2, -0.12], [0.12, -0.2]].flatMap(([x, z]) => [mesh(tube(0.045, 0.03, 0.055, 16), cream, [x, TABLE.high + 0.035, z]), mesh(tube(0.07, 0.06, 0.01, 18), cream, [x, TABLE.high + 0.006, z])]),
      mesh(tube(0.14, 0.12, 0.02, 20), paint(0x62d3c2, 0.6), [-0.16, TABLE.high + 0.01, 0.16]), ...[0, 1, 2].map((i) => mesh(bat(1.5), paint(0xb87a3e, 0.4), [-0.16 + (i - 1) * 0.03, TABLE.high + 0.025 + i * 0.022, 0.16], [0, i * 1.1, 0])),
    ))
    add(melt(place(tea, 'kitchen', TABLE)))
    shadow(1.05, 1.05, at('kitchen', TABLE.x, 0.009, TABLE.z))
    // Things that hang, and look like they shouldn't.
    const rack = still(group(
      mesh(tube(0.022, 0.022, 2, 8).rotateZ(Math.PI / 2), steel, [0, 0, 0]),
      ...[-0.8, -0.35, 0.1, 0.55].flatMap((x, i) => [mesh(tube(0.008, 0.008, 0.14, 5), steel, [x, -0.08, 0]), mesh(tube(0.13 + (i % 2) * 0.03, 0.11 + (i % 2) * 0.03, 0.07, 20).rotateX(Math.PI / 2), paint([0xe0523c, 0x4f9df0, 0xffc93f, 0x57c465][i], 0.7), [x, -0.28, 0]), mesh(box(0.03, 0.16, 0.02, 0.008), paint(0x4a3f62), [x, -0.13, 0])]),
      mesh(new THREE.SphereGeometry(0.08, 14, 10).scale(0.7, 1.5, 0.7), paint(0xfff3dc), [0.88, -0.24, 0]), mesh(tube(0.012, 0.012, 0.2, 6), steel, [0.88, -0.08, 0]),
    ))
    rack.position.set(...at('kitchen', 4.6, 2.62, COUNTER.minZ + 0.1))
    add(melt(rack))
    const kiss = words.board(0.95, 0.48, [['HUG THE COOK', 60], ['(ask first)', 44]], '#ff8dbb', '#ffffff')
    kiss.position.set(...at('kitchen', 5.6, 1.85, CABINS_IN.kitchen.minZ + 0.02))
    add(kiss)
  }

  // --- The bedroom ---
  {
    const [cx, cz] = [(BED.minX + BED.maxX) / 2, (BED.minZ + BED.maxZ) / 2]
    const [wide, deep] = [BED.maxX - BED.minX, BED.maxZ - BED.minZ]
    const wood = paint(0x6a5a9c, 0.45, 0.5)
    const frame = still(group(
      ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => mesh(lumpy(tube(0.07, 0.08, sz < 0 ? 1.5 : 0.95, 12), 0.01, 9), wood, [sx * (wide / 2 - 0.05), sz < 0 ? 0.75 : 0.47, sz * (deep / 2 - 0.05)]))), ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => mesh(ball(0.1), paint(0xffc93f, 0.8), [sx * (wide / 2 - 0.05), sz < 0 ? 1.55 : 1, sz * (deep / 2 - 0.05)]))),
      mesh(lumpy(box(wide - 0.1, 0.75, 0.08, 0.05, 0, 3), 0.012, 7), wood, [0, 1.02, -deep / 2 + 0.05]), mesh(lumpy(box(wide - 0.1, 0.34, 0.07, 0.04, 0, 3), 0.012, 7), wood, [0, 0.62, deep / 2 - 0.05]), ...[-1, 1].map((sx) => mesh(box(0.07, 0.16, deep - 0.1, 0.03), wood, [sx * (wide / 2 - 0.05), 0.46, 0])),
      // It's very dark under there.
      mesh(new THREE.PlaneGeometry(deep - 0.2, 0.4), new THREE.MeshBasicMaterial({ color: 0x1c1236 }), [wide / 2 - 0.12, 0.2, 0], [0, Math.PI / 2, 0], FLAT), mesh(new THREE.PlaneGeometry(wide - 0.2, 0.4), new THREE.MeshBasicMaterial({ color: 0x1c1236 }), [0, 0.2, deep / 2 - 0.14], [0, 0, 0], FLAT),
    ))
    frame.position.set(...at('bedroom', cx, 0, cz))
    add(melt(frame))
    const patchwork = painting(512, 768, (g) => {
      const tones = ['#ff9dc8', '#8fd4f5', '#fff3b0', '#c9f0c0', '#d9c6ff', '#ffc79a', '#ff8f8f']
      for (let x = 0; x < 6; x++) for (let y = 0; y < 8; y++) {
        g.fillStyle = tones[(x * 3 + y * 5 + ((x * y) % 4)) % 7]
        g.fillRect(x * 86, y * 96, 86, 96)
        g.fillStyle = 'rgba(255, 255, 255, .55)'
        if ((x + y) % 2) for (let n = 0; n < 9; n++) {
          g.beginPath()
          g.arc(x * 86 + 18 + (n % 3) * 25, y * 96 + 22 + Math.floor(n / 3) * 26, 4.5, 0, 7)
          g.fill()
        }
        g.strokeStyle = 'rgba(43, 23, 69, .4)'
        g.lineWidth = 3
        g.setLineDash([9, 7])
        g.strokeRect(x * 86 + 5, y * 96 + 5, 76, 86)
      }
    })
    const cloth = lumpy(new THREE.BoxGeometry(wide - 0.06, 0.24, deep * 0.72, 14, 3, 18), 0.024, 5)
    const qEyes = eyes(0.09, 0xe89ac0, [[-0.14, 0.22, 0.52], [0.14, 0.22, 0.52]], { sleepy: 0.3 })
    qEyes.forEach((eye) => (eye.rotation.x = -0.9))
    const qLips = mouth(0.045, [0, 0.15, 0.74], 0x6a2448, 1.8)
    qLips.rotation.x = -1.1
    const quilt = group(mesh(cloth, toon(0xffffff, { map: patchwork, rim: 0.3, grain: 0.3 })), ...qEyes, qLips)
    quilt.position.set(...at('bedroom', cx, 0.62, cz + deep * 0.12))
    home.add({ who: QUILTY, body: quilt, center: V(...at('bedroom', cx + 0.3, 0.72, cz + 0.6)), radius: 0.5, top: CABINS_IN.bedroom.floor + 1.3, look: qEyes, say: [qLips], onPoke: (world) => world.sound.fwump() })
    add(melt(still(group(
      mesh(lumpy(box(wide - 0.3, 0.2, 0.52, 0.1, 0, 4), 0.02, 9), paint(0xffffff, 0.5, 0.2), at('bedroom', cx, 0.74, BED.minZ + 0.42), [0.2, 0, 0]), mesh(lumpy(box(wide - 0.12, 0.2, deep - 0.2, 0.06, 0, 3), 0.012, 6), paint(0xfff6ea, 0.3, 0.2), at('bedroom', cx, 0.52, cz)),
    ))))
    // Loved bald.
    const fur = paint(0xd9a878, 0.5, 0.25)
    const tEyes = eyes(0.045, 0xc79566, [[-0.055, 0.33, 0.1], [0.055, 0.33, 0.1]])
    const tLips = mouth(0.02, [0, 0.25, 0.135], 0x5a3018, 1.5)
    const teddy = group(
      mesh(ball(0.12, 1, 1.05, 0.9), fur, [0, 0.12, 0]), mesh(ball(0.115), fur, [0, 0.31, 0]), ...[-1, 1].map((side) => mesh(ball(0.045, 1, 1, 0.5), fur, [side * 0.09, 0.41, 0])), mesh(ball(0.05, 1, 0.8, 0.7), paint(0xf2d3ae, 0.4), [0, 0.28, 0.09]),
      ...[-1, 1].flatMap((side) => [mesh(new THREE.CapsuleGeometry(0.04, 0.09, 4, 10), fur, [side * 0.14, 0.17, 0.03], [0, 0, side * 0.9]), mesh(new THREE.CapsuleGeometry(0.045, 0.08, 4, 10).rotateX(Math.PI / 2), fur, [side * 0.07, 0.03, 0.12])]),
      mesh(box(0.09, 0.08, 0.02, 0.008), paint(0xff8dbb, 0.5, 0.7), [0.04, 0.12, 0.105]), ...tEyes, tLips,
    )
    melt(teddy)
    teddy.scale.setScalar(1.25)
    place(teddy, 'bedroom', { x: cx + 0.5, z: BED.minZ + 0.5 }, 0.9, 0.82)
    home.add({ who: TEDDY, body: teddy, center: V(...at('bedroom', cx + 0.5, 1.1, BED.minZ + 0.5)), radius: 0.28, top: CABINS_IN.bedroom.floor + 1.55, look: tEyes, say: [tLips], bounce: 260, onPoke: (world) => world.sound.squeaky() })

    // Two eyes, four paws, and a night light, because it's dark where he lives.
    const purple = paint(0x8a62c8, 0.7, 0.6)
    const kEyes = eyes(0.085, 0x7450b0, [[0, 0.2, -0.13], [0, 0.23, 0.13]])
    kEyes.forEach((eye) => (eye.rotation.y = Math.PI / 2))
    const teeth = mesh(new THREE.ConeGeometry(0.024, 0.06, 6), paint(0xffffff, 0.3, 0), [0.05, 0.045, 0.06], [Math.PI, 0, 0])
    const kLips = mouth(0.04, [0.06, 0.07, 0], 0x3a1a66, 0.6)
    kLips.rotation.y = Math.PI / 2
    const furry = lumpy(new THREE.SphereGeometry(0.27, 20, 14).scale(0.6, 0.62, 1.25), 0.02, 24)
    const keith = group(mesh(furry, purple, [-0.18, 0.16, 0]), ...kEyes, kLips, teeth, ...[-1, 1].flatMap((side) => [mesh(lumpy(ball(0.08, 1.3, 0.6, 1), 0.008, 26), purple, [0.09, 0.05, side * 0.36]), ...[-1, 0, 1].map((n) => mesh(new THREE.ConeGeometry(0.013, 0.04, 6), paint(0xfff3d6), [0.19, 0.04, side * 0.36 + n * 0.045], [0, 0, -Math.PI / 2]))]))
    melt(keith)
    const spot = V(...at('bedroom', BED.maxX - 0.14, 0, BED.minZ + 2.2))
    keith.position.copy(spot)
    parts.keith = keith
    home.add({ who: KEITH, body: keith, center: V(spot.x + 0.05, spot.y + 0.18, spot.z), radius: 0.36, top: spot.y + 0.55, look: kEyes, say: [kLips], onPoke: (world) => (world.sound.boo(), (parts.boo = 1)), onUpdate(dt, t, world) {
      // Further under when somebody comes too close, and out again when it's quiet.
      parts.boo = Math.max(0, (parts.boo ?? 0) - dt * 0.9)
      const shy = world.near(spot, 1.2) && !parts.boo ? 0.12 : 0
      keith.position.x = ease(keith.position.x, spot.x - shy + parts.boo * 0.16, 7, dt)
    } })
    const moonlight = mesh(ball(0.07), new THREE.MeshBasicMaterial({ color: 0xffe9a0 }), at('bedroom', BED.maxX + 0.12, 0.12, BED.maxZ - 0.35), [0, 0, 0], FLAT)
    add(moonlight, mesh(tube(0.05, 0.065, 0.06, 12), paint(0xffffff), at('bedroom', BED.maxX + 0.12, 0.03, BED.maxZ - 0.35)))

    // He drew stars on the ceiling, for Keith. They look a bit like potatoes.
    const sky = painting(560, 520, (g, w, h) => {
      g.fillStyle = '#31357c'
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 17; i++) {
        const [x, y, r] = [40 + ((i * 173) % 490), 40 + ((i * 127) % 440), 17 + (i % 4) * 6]
        g.fillStyle = ['#ffe07a', '#fff6c9', '#ffd3a0'][i % 3]
        g.beginPath()
        for (let n = 0; n <= 20; n++) {
          const a = (n / 20) * 6.283
          const far = r * (1 + 0.2 * Math.sin(a * 5 + i) + 0.1 * Math.sin(a * 2 + i * 3))
          g.lineTo(x + Math.cos(a) * far, y + Math.sin(a) * far)
        }
        g.fill()
        g.fillStyle = '#31357c'
        for (const side of [-1, 1]) {
          g.beginPath()
          g.arc(x + side * r * 0.3, y - r * 0.1, 2.4, 0, 7)
          g.fill()
        }
        g.strokeStyle = '#31357c'
        g.lineWidth = 2
        g.beginPath()
        g.arc(x, y + r * 0.12, r * 0.26, 0.2, 2.94)
        g.stroke()
      }
      g.fillStyle = '#ffffff'
      g.font = `400 26px ${FONT}`
      g.textAlign = 'center'
      g.fillText('good night Keith', w / 2, h - 22)
    })
    add(mesh(new THREE.PlaneGeometry(LACE.width, LACE.height).rotateX(Math.PI / 2), outdoors(new THREE.MeshBasicMaterial({ map: sky }), 0x6a6cc4), at('bedroom', LACE.x, ROOMY - 0.02, LACE.z), [0, 0, 0], FLAT))

    // Where he combs all of that. The comb is very small.
    const vanity = still(group(
      mesh(lumpy(box(VANITY.wide, 0.07, VANITY.deep, 0.03, 0, 2), 0.006, 8), wood, [0, VANITY.high - 0.035, 0]), ...[-1, 1].map((side) => mesh(box(0.08, VANITY.high, VANITY.deep - 0.06, 0.03), wood, [side * (VANITY.wide / 2 - 0.08), VANITY.high / 2, 0])), mesh(box(VANITY.wide - 0.2, 0.18, 0.04, 0.02), paint(0x8c7cc0), [0, VANITY.high - 0.16, -VANITY.deep / 2 + 0.03]),
      mesh(new THREE.CircleGeometry(0.36, 34), paint(0xcfe9ff, 0.5, 0.06), [0, 1.42, 0.12], [0, Math.PI, 0]), mesh(new THREE.TorusGeometry(0.38, 0.05, 10, 36), paint(0xffc93f, 0.9, 0.2), [0, 1.42, 0.13]), ...[-0.16, 0.05].map((x) => mesh(new THREE.PlaneGeometry(0.05, 0.4), new THREE.MeshBasicMaterial({ color: 0xffffff }), [x, 1.44, 0.112], [0, Math.PI, 0.6], FLAT)),
      mesh(box(0.13, 0.02, 0.03, 0.006), paint(0xff5f93, 0.7), [-0.2, VANITY.high + 0.012, -0.06]), ...Array.from({ length: 6 }, (_, i) => mesh(box(0.008, 0.01, 0.045, 0.002), paint(0xff5f93), [-0.25 + i * 0.02, VANITY.high + 0.01, -0.09])),
      ...[0, 1, 2].map((i) => mesh(tube(0.03, 0.035, 0.1 + i * 0.03, 12), paint([0x62d3c2, 0xffd84a, 0xff9dc8][i], 0.7), [-0.45 + i * 0.09, VANITY.high + 0.06, 0.06])),
    ))
    add(melt(place(vanity, 'bedroom', VANITY)))
    const [mx, my, mz] = TREE_HOUSE.nooks['in the tooth mug']
    const mug = moving(group(mesh(tube(0.055, 0.05, 0.13, 18), paint(0x8fd4f5, 0.7)), mesh(new THREE.TorusGeometry(0.035, 0.01, 7, 16), paint(0x8fd4f5, 0.7), [0.075, 0, 0]), ...[0xff5f93, 0x57c465].map((tone, i) => mesh(box(0.016, 0.19, 0.016, 0.006), paint(tone, 0.7), [i * 0.03 - 0.015, 0.1, 0], [0, 0, i ? -0.25 : 0.25])), ...[0, 1].map((i) => mesh(box(0.024, 0.045, 0.028, 0.006), paint(0xffffff), [i * 0.07 - 0.035, 0.18, 0], [0, 0, i ? -0.25 : 0.25]))))
    mug.position.set(mx, CABINS_IN.bedroom.floor + VANITY.high + 0.07, mz)
    add(mug)
    parts.mug = mug
    home.nooks.push({ id: 'in the tooth mug', who: KEITH, words: 'look in the tooth mug', center: V(mx, my + 0.03, mz), radius: 0.2, from: V(mx, my + 0.2, mz - 0.1), open: () => (parts.mugHop = 1), restless: (full) => (parts.mugFull = full) })
    const rag = words.board(0.9, 0.45, [['SHHH', 90], ['Keith works nights', 40]], '#31357c', '#fff6c9')
    rag.position.set(...at('bedroom', -5.7, 1.75, CABINS_IN.bedroom.maxZ - 0.02))
    rag.rotation.y = Math.PI
    add(rag)
  }

  // --- The stage ---
  {
    const black = paint(0x2c2440, 0.7, 0.25)
    const boardsUp = boards(['#a8606a', '#b26a72', '#9e5862'], '#6a3440')
    boardsUp.repeat.set(1.5, 1.25)
    add(mesh(new THREE.PlaneGeometry(SUDS.width + 0.35, SUDS.height + 0.35).rotateX(-Math.PI / 2), toon(0xffffff, { map: boardsUp, rim: 0.1, grain: 0.2 }), at('stage', SUDS.x, 0.006, SUDS.z), [0, 0, 0], LIES))
    // Ampthony, who has been waiting for this his whole life.
    const cloth = painting(256, 256, (g) => {
      g.fillStyle = '#4a3f66'
      g.fillRect(0, 0, 256, 256)
      g.fillStyle = '#5d5180'
      for (let x = 0; x < 32; x++) for (let y = 0; y < 32; y++) if ((x + y) % 2) g.fillRect(x * 8, y * 8, 6, 6)
    })
    const aEyes = eyes(0.14, 0x3a3056, [[-0.24, 0.98, 0.42], [0.24, 0.98, 0.42]])
    const aLips = mouth(0.12, [0, 0.58, 0.41], 0x140c24, 1.9)
    const amp = group(
      mesh(box(AMP.wide, AMP.high - 0.1, AMP.deep, 0.09), black, [0, (AMP.high - 0.1) / 2 + 0.05, 0]), mesh(box(AMP.wide - 0.16, 1.24, 0.04, 0.05), toon(0xffffff, { map: cloth, rim: 0, grain: 0.1 }), [0, 0.74, AMP.deep / 2]),
      mesh(box(AMP.wide - 0.16, 0.24, 0.04, 0.03), paint(0xffc93f, 0.8, 0.15), [0, 1.55, AMP.deep / 2]), ...Array.from({ length: 6 }, (_, i) => group(mesh(tube(0.045, 0.05, 0.05, 14).rotateX(Math.PI / 2), black, [-0.42 + i * 0.17, 1.55, AMP.deep / 2 + 0.04]), mesh(box(0.01, 0.04, 0.01, 0.003), paint(0xffffff), [-0.42 + i * 0.17, 1.565, AMP.deep / 2 + 0.068]))),
      ...[-1, 1].flatMap((side) => [mesh(ball(0.08), paint(0xcfd8e8, 0.9), [side * (AMP.wide / 2 - 0.06), 0.08, AMP.deep / 2 - 0.06]), mesh(ball(0.08), paint(0xcfd8e8, 0.9), [side * (AMP.wide / 2 - 0.06), AMP.high - 0.1, AMP.deep / 2 - 0.06])]), mesh(new THREE.TorusGeometry(0.16, 0.026, 8, 20, Math.PI), black, [0, AMP.high - 0.06, 0]), ...aEyes, aLips,
    )
    melt(amp)
    place(amp, 'stage', AMP, 0)
    parts.amp = home.add({ who: AMPHONY, body: amp, center: V(...at('stage', AMP.x, 0.85, AMP.z + 0.1)), radius: 0.68, top: CABINS_IN.stage.floor + 2.15, look: aEyes, say: [aLips], onPoke: (world) => world.sound.thud(0.5) })
    parts.cone = aLips
    shadow(1.6, 1.2, at('stage', AMP.x, 0.008, AMP.z + 0.05))

    // Tom Tom.
    const skin = paint(0xfff3dc, 0.4, 0.1)
    const [redd, gold] = [paint(0xe0304a, 0.7), paint(0xffc93f, 0.9)]
    const dEyes = eyes(0.075, 0xc02840, [[-0.1, 0.42, 0.37], [0.1, 0.42, 0.37]])
    const dLips = mouth(0.04, [0, 0.26, 0.385], 0x5c0c1c, 1.7)
    const drums = group(
      mesh(tube(0.37, 0.37, 0.34, 30).rotateX(Math.PI / 2), redd, [0, 0.38, 0.17]), mesh(new THREE.CircleGeometry(0.35, 30), skin, [0, 0.38, 0.345]), mesh(new THREE.TorusGeometry(0.37, 0.022, 8, 34), gold, [0, 0.38, 0.34]),
      ...[-1, 1].flatMap((side) => [mesh(tube(0.17, 0.17, 0.2, 22), redd, [side * 0.27, 0.82, 0.05], [0.25, 0, side * -0.2]), mesh(tube(0.16, 0.16, 0.012, 22), skin, [side * 0.27 + side * 0.02, 0.925, 0.075], [0.25, 0, side * -0.2])]),
      mesh(tube(0.014, 0.014, 1.25, 6), gold, [-0.5, 0.62, -0.12]), mesh(tube(0.24, 0.24, 0.01, 26), gold, [-0.5, 1.26, -0.12], [0.2, 0, 0.15]), ...dEyes, dLips,
    )
    melt(drums)
    place(drums, 'stage', DRUMS, 0.35)
    home.add({ who: TOMTOM, body: drums, center: V(...at('stage', DRUMS.x + 0.1, 0.5, DRUMS.z + 0.15)), radius: 0.46, top: CABINS_IN.stage.floor + 1.45, look: dEyes, say: [dLips], onPoke: (world) => (world.sound.thud(0.4), (parts.drumHop = 1)) })
    parts.drums = drums
    const [nx, ny, nz] = TREE_HOUSE.nooks['in the drum']
    home.nooks.push({ id: 'in the drum', who: TOMTOM, words: 'look in the big drum', center: V(nx + 0.12, ny + 0.02, nz), radius: 0.3, from: V(nx + 0.2, ny + 0.3, nz + 0.3), open: () => (parts.drumHop = 1), restless: (full) => (parts.drumFull = full) })

    // Mike Stand: tall, thin, always on.
    const chrome = paint(0xcfd8e8, 1, 0.1)
    const mEyes = eyes(0.05, 0xa8b4c8, [[-0.05, 1.6, 0.06], [0.05, 1.6, 0.06]])
    const mLips = mouth(0.024, [0, 1.52, 0.08], 0x2a2a44, 1.5)
    const mike = group(mesh(tube(0.2, 0.22, 0.04, 24), black, [0, 0.02, 0]), mesh(tube(0.018, 0.022, 1.42, 9), chrome, [0, 0.74, 0]), mesh(tube(0.045, 0.03, 0.14, 14), black, [0, 1.46, 0]), mesh(ball(0.085, 1, 1.1, 1), chrome, [0, 1.58, 0]), mesh(new THREE.TorusGeometry(0.082, 0.012, 6, 20).rotateX(Math.PI / 2), redd, [0, 1.52, 0]), ...mEyes, mLips)
    melt(mike)
    place(mike, 'stage', MIKE, 2.1)
    home.add({ who: MIKE_S, body: mike, center: V(...at('stage', MIKE.x, 1.45, MIKE.z)), radius: 0.26, top: CABINS_IN.stage.floor + 1.95, look: mEyes, say: [mLips], bounce: 120, onPoke: (world) => world.sound.pop() })

    // And the star: Tri Angela.
    const tEyes = eyes(0.045, 0xd8b84a, [[-0.06, 1.22, 0.03], [0.06, 1.22, 0.03]])
    const tLips = mouth(0.02, [0, 1.15, 0.04], 0x6a4a10, 1.5)
    const bar = (a, b) => {
      const [from, to] = [V(...a), V(...b)]
      const made = mesh(tube(0.022, 0.022, from.distanceTo(to), 10), gold, from.clone().add(to).multiplyScalar(0.5).toArray())
      made.quaternion.setFromUnitVectors(V(0, 1, 0), to.clone().sub(from).normalize())
      return made
    }
    parts.ting = moving(group(bar([0, 1.52, 0], [-0.27, 1.06, 0]), bar([-0.27, 1.06, 0], [0.27, 1.06, 0]), bar([0.27, 1.06, 0], [0.05, 1.44, 0]), ...[[0, 1.52], [-0.27, 1.06], [0.27, 1.06]].map(([x, y]) => mesh(ball(0.024), gold, [x, y, 0])), mesh(new THREE.CircleGeometry(0.1, 24), paint(0xffe27a, 0.6, 0.1), [0, 1.2, 0.008]), ...tEyes, tLips))
    const stand = group(...[-1, 1].map((side) => mesh(tube(0.022, 0.026, TRIANGLE.high, 9), black, [side * 0.42, TRIANGLE.high / 2, 0])), mesh(tube(0.022, 0.022, 0.88, 9).rotateZ(Math.PI / 2), black, [0, TRIANGLE.high, 0]), ...[-1, 1].map((side) => mesh(box(0.06, 0.05, 0.36, 0.02), black, [side * 0.42, 0.025, 0])), mesh(tube(0.005, 0.005, 0.24, 5), paint(0xffffff), [0, TRIANGLE.high - 0.12, 0]), parts.ting)
    melt(stand)
    place(stand, 'stage', TRIANGLE, Math.PI)
    home.add({ who: ANGELA, body: stand, center: V(...at('stage', TRIANGLE.x, 1.22, TRIANGLE.z - 0.03)), radius: 0.34, top: CABINS_IN.stage.floor + 1.95, look: tEyes, say: [tLips], bounce: 340, onPoke: (world) => (world.sound.ting(), (parts.tinged = 1)) })

    // One night only. It was a Tuesday.
    const bill = painting(608, 464, (g, w, h) => {
      const sky = g.createLinearGradient(0, 0, 0, h)
      sky.addColorStop(0, '#3a1a5c')
      sky.addColorStop(1, '#e0304a')
      g.fillStyle = sky
      g.fillRect(0, 0, w, h)
      g.fillStyle = 'rgba(255, 210, 90, .22)'
      for (let i = 0; i < 9; i++) {
        g.beginPath()
        g.moveTo(w / 2, h)
        g.lineTo(i * 76, 0)
        g.lineTo(i * 76 + 36, 0)
        g.fill()
      }
      g.textAlign = 'center'
      g.fillStyle = '#ffe45c'
      g.font = `400 92px ${FONT}`
      g.fillText('MOP TOP DOOM', w / 2, 100, w - 40)
      g.fillStyle = '#ffffff'
      g.font = `400 30px ${FONT}`
      g.fillText('ONE NIGHT ONLY. (it was a Tuesday)', w / 2, 142, w - 60)
      // The band: a broom, a bucket, a plunger, a plant, and somebody behind the plant.
      const base = 412
      g.fillStyle = '#ffcf6a'
      g.fillRect(118, 250, 12, base - 250)
      g.fillRect(94, 220, 60, 46)
      g.fillStyle = '#8fc4e8'
      g.beginPath()
      g.moveTo(208, 318)
      g.lineTo(292, 318)
      g.lineTo(278, base)
      g.lineTo(222, base)
      g.fill()
      g.fillStyle = '#e0683c'
      g.beginPath()
      g.arc(362, base, 40, Math.PI, 0)
      g.fill()
      g.fillRect(357, 262, 10, 120)
      g.fillStyle = '#ffffff'
      for (let i = 0; i < 11; i++) {
        g.beginPath()
        g.ellipse(500 + (i - 5) * 9, 300 + Math.abs(i - 5) * 5, 7, 40, 0, 0, 7)
        g.fill()
      }
      g.fillStyle = '#a9b8d8'
      g.beginPath()
      g.arc(500, 300, 24, 0, 7)
      g.fill()
      g.fillStyle = '#4fae5a'
      for (let i = 0; i < 9; i++) {
        g.beginPath()
        g.ellipse(476 + i * 6, 362 - (i % 3) * 14, 9, 36, (i - 4) * 0.28, 0, 7)
        g.fill()
      }
      g.fillStyle = '#c9683a'
      g.fillRect(466, 384, 68, 34)
      g.fillStyle = '#ffffff'
      for (const [x, y] of [[112, 240], [136, 240], [236, 348], [264, 348], [350, 398], [374, 398], [492, 298], [510, 298]]) {
        g.beginPath()
        g.arc(x, y, 7, 0, 7)
        g.fill()
      }
      g.fillStyle = '#1a0d2b'
      for (const [x, y] of [[113, 241], [135, 241], [237, 349], [263, 349], [351, 399], [373, 399], [493, 299], [509, 299]]) {
        g.beginPath()
        g.arc(x, y, 3.4, 0, 7)
        g.fill()
      }
      g.font = `400 21px ${FONT}`
      g.fillStyle = '#ffe45c'
      g.fillText('triangle: me (behind the plant)', w / 2 + 120, 446)
    })
    const [px, py, pz] = at('stage', POSTER.x, POSTER.y, POSTER.z)
    add(mesh(new THREE.PlaneGeometry(POSTER.width, POSTER.height), toon(0xffffff, { map: bill, rim: 0, grain: 0.1 }), [px + 0.012, py, pz], [0, -Math.PI / 2, 0], LIES))
    add(melt(still(group(...[-1, 1].flatMap((sy) => [-1, 1].map((sz) => mesh(ball(0.03), redd, [px - 0.005, py + sy * (POSTER.height / 2 - 0.05), pz + sz * (POSTER.width / 2 - 0.05)])))))))
    // A red curtain along the back, and two lamps that have seen better shows.
    const back = CABINS_IN.stage.maxZ
    add(melt(still(group(
      ...Array.from({ length: 15 }, (_, i) => mesh(lumpy(tube(0.12, 0.15, 2.5, 10, 6), 0.02, 4), paint([0xc02848, 0xa81f3f][i % 2], 0.5, 0.4), at('stage', 2.75 + i * 0.29, 1.3, back - 0.08))),
      mesh(lumpy(box(4.5, 0.34, 0.2, 0.06, 0, 3), 0.02, 5), paint(0xffc93f, 0.6), at('stage', 4.75, 2.62, back - 0.12)),
      ...[3.6, 5.9].flatMap((x, i) => [mesh(tube(0.13, 0.2, 0.34, 18), black, at('stage', x, 2.62, -4.3), [i ? -0.5 : -0.5, 0, i ? -0.3 : 0.3]), mesh(new THREE.CircleGeometry(0.17, 22), new THREE.MeshBasicMaterial({ color: [0xffd0e4, 0xcff2ff][i] }), at('stage', x + (i ? 0.05 : -0.05) * -1, 2.465, -4.215), [Math.PI / 2 - 0.5, 0, 0], FLAT)]),
    ))))
  }

  // --- Four plugs ---
  parts.plugs = Object.fromEntries(Object.entries(PLUGS).map(([name, { x, y, z }], i) => {
    const tone = [0xffcf4d, 0x62d3c2, 0xff8dbb, 0x8fd4f5][i]
    const glow = new THREE.MeshBasicMaterial({ color: tone })
    const plug = moving(group(mesh(box(0.13, 0.17, 0.14, 0.04), paint(tone, 0.8, 0.1), [0, 0, 0.13]), mesh(tube(0.035, 0.045, 0.08, 10).rotateX(Math.PI / 2), paint(DARK), [0, 0, 0.24]), ...[-1, 1].map((side) => mesh(box(0.02, 0.05, 0.09, 0.006), paint(0xcfd8e8, 1), [side * 0.032, 0, 0.03]))))
    melt(plug)
    const ring = moving(mesh(new THREE.TorusGeometry(0.2, 0.02, 7, 30), glow, [0, 0, 0.05], [0, 0, 0], FLAT))
    const cable = [V(0, 0, 0.26), V(0.02, -0.12, 0.42), V(0.12, -0.5, 0.3), V(0.45, -0.535, 0.22), V(1, -0.535, 0.16)]
    const socket = group(mesh(box(0.26, 0.3, 0.035, 0.03), paint(0xfff6ea, 0.4), [0, 0, 0.012]), ...[-1, 1].map((side) => mesh(ball(0.014), paint(DARK), [side * 0.032, 0.0, 0.03])), mesh(new THREE.TorusGeometry(0.03, 0.007, 5, 12, Math.PI), paint(DARK), [0, -0.075, 0.032], [0, 0, Math.PI]), mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cable), 24, 0.02, 6), paint(DARK, 0.8), [0, 0, 0]), plug, ring)
    socket.position.set(x, y, z)
    socket.rotation.y = name === 'stage' ? 0 : z > 0 ? 0 : Math.PI
    melt(socket)
    add(socket)
    return [name, { plug, ring, at: V(x, y, z).add(V(0, 0, 0.16).applyAxisAngle(V(0, 1, 0), socket.rotation.y)) }]
  }))

  const hop = (key, dt, rate = 1.6) => (parts[key] = Math.max(0, (parts[key] ?? 0) - dt * rate))
  return Object.assign(parts, {
    crumbs: CRUMBS,
    update(dt, t, { calm }) {
      const rattle = (full, seed) => (full && !calm && Math.sin(t * 0.9 + seed) > 0.93 ? Math.sin(t * 42) * 0.08 : 0)
      parts.lid.position.y = 0.32 + Math.sin(hop('jar', dt) * Math.PI) * 0.25
      parts.lid.rotation.z = rattle(parts.jarFull, 0) + (parts.jar ?? 0) * 0.8
      parts.ginger.position.y = CABINS_IN.kitchen.floor + COUNTER.high + 0.01 + Math.sin(hop('gingerHop', dt) * Math.PI) * 0.14
      parts.ginger.rotation.z = rattle(parts.gingerFull, 2)
      parts.mug.rotation.z = rattle(parts.mugFull, 4) + Math.sin(hop('mugHop', dt) * 9) * 0.25 * (parts.mugHop ?? 0)
      parts.drums.position.y = CABINS_IN.stage.floor + Math.sin(hop('drumHop', dt, 2.4) * Math.PI) * 0.1
      parts.ting.rotation.z = Math.sin(t * 13) * hop('tinged', dt, 0.7) * 0.16
    },
  })
}
