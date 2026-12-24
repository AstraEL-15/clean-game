// The ground Muckingham stands on: a bathtub nobody ever cleaned, with hills, one long street, a pond and a tap.
import * as THREE from 'three'
import { chunkyHeap, renewed, rocks } from './chunky.js'
import { fresh, quiet } from './facets.js'
import { UNIFORMS, outdoors } from './daylight.js'
import { GRID, PLAZA, POND, ROAD, STREET, TREES, TUB, WATER, ground, inset } from './townmap.js'
import { box as rounded, group, lumpy, mesh, mix, painting, smooth, toon } from './look.js'
import { melt, still } from './melt.js'
import { Heap, dice } from './stage.js'
import { repeat, tiles } from './walls.js'

// There's a whole town of these, and most of it is far away: half as round is round enough.
const box = (w, h, d, radius, lump) => rounded(w, h, d, radius, lump, 2)

const NONE = [0, 0, 0]
const FLAT = { cast: false }
const PURPLE = 0x7a6fa8
const PEACH = 0xffe1c4

// Any number of quads in one piece. each: four corners, counterclockwise from above.
function quads(list, material) {
  const spots = new Float32Array(list.length * 12)
  const order = []
  list.forEach((corners, i) => {
    corners.forEach(([x, y, z], k) => spots.set([x, y, z], i * 12 + k * 3))
    order.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(spots, 3))
  geometry.setIndex(order)
  geometry.computeVertexNormals()
  return mesh(geometry, material, NONE, NONE, FLAT)
}
// A strip along rows of points: rows[i][k] is point k of row i.
function strip(rows, material, colors, shut = false) {
  const wide = rows[0].length
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rows.flat(2)), 3))
  if (colors) geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(colors.flat(2)), 3))
  const order = []
  for (let i = 0; i < rows.length - (shut ? 0 : 1); i++) for (let k = 0; k < wide - 1; k++) {
    const [a, b] = [i * wide + k, ((i + 1) % rows.length) * wide + k]
    order.push(a, a + 1, b, b, a + 1, b + 1)
  }
  geometry.setIndex(order)
  geometry.computeVertexNormals()
  return mesh(geometry, material, NONE, NONE, FLAT)
}
const rgb = (hex) => new THREE.Color(hex)

// Which way the street runs at every sample, and what's to its right.
const RIGHT = STREET.map((_, i) => {
  const [a, b] = [STREET[Math.max(0, i - 1)], STREET[Math.min(STREET.length - 1, i + 1)]]
  const long = Math.hypot(b.x - a.x, b.z - a.z)
  return [-(b.z - a.z) / long, (b.x - a.x) / long]
})
// A spot on the street: which sample, how far to the right, how high above the ground.
const beside = (i, across, up) => {
  const [x, z] = [STREET[i].x + RIGHT[i][0] * across, STREET[i].z + RIGHT[i][1] * across]
  return [x, ground(x, z) + up, z]
}

function hills() {
  const { cols, rows, heights } = GRID
  const geometry = new THREE.BufferGeometry()
  const spots = new Float32Array(cols * rows * 3)
  const colors = new Float32Array(cols * rows * 3)
  const [high, low, dark, scum, road, walk] = [0xa8e05a, 0x74d464, 0x4fb45c, 0xf3ead8, PURPLE, PEACH].map(rgb)
  const color = new THREE.Color()
  const away = (x, z) => Math.sqrt(Math.min(...STREET.map((each) => (each.x - x) ** 2 + (each.z - z) ** 2)))
  for (let i = 0; i < cols * rows; i++) {
    const [x, z] = [(i % cols) - TUB.x, Math.floor(i / cols) - TUB.z]
    const edge = inset(x, z)
    const y = heights[i]
    spots.set([x, edge > -TUB.lip + 0.7 ? y - 3 : y, z], i * 3)
    color.copy(low).lerp(high, smooth(1, 12, y))
    color.lerp(dark, 0.5 * smooth(0.1, 1, Math.sin(x * 0.19 + z * 0.13) * Math.sin(z * 0.17 - x * 0.07)) + 0.55 * smooth(22, 8, Math.hypot(x - 54, z - 30)))
    color.lerp(scum, smooth(-9, -5.4, edge + Math.sin(x * 0.9 + z * 0.7) * 0.8))
    const far = away(x, z)
    if (far < ROAD.walk - 0.9) {
      color.copy(far < ROAD.half ? road : walk) // only where the street covers it, or it shows at the edges
      spots[i * 3 + 1] -= 0.22 // and never through it
    }
    if (Math.hypot(x - POND.x, z - POND.z) < POND.radius) color.set(0xe9cf9a)
    color.toArray(colors, i * 3)
  }
  const order = []
  for (let row = 0; row < rows - 1; row++) for (let col = 0; col < cols - 1; col++) {
    if (inset(col + 0.5 - TUB.x, row + 0.5 - TUB.z) > -TUB.lip + 2.4) continue
    const a = row * cols + col
    order.push(a, a + cols, a + 1, a + 1, a + cols, a + cols + 1)
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(spots, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.setIndex(order)
  geometry.computeVertexNormals()
  return mesh(geometry, toon(0xffffff, { vertexColors: true, grain: 0.22, rim: 0, patch: renewed({ calm: 0.16, cut: 2.4 }) }), NONE, NONE, FLAT)
}

function street() {
  const on = (more) => ({ rim: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, ...more })
  const line = (from, to, up) => STREET.map((_, i) => [0, 1, 2, 3].map((k) => beside(i, mix(from, to, k / 3), up)))
  const { half, walk } = ROAD
  const edge = [[half - 0.02, 0], [half, 0.1], [half + 0.16, 0.11], [half + 0.17, 0.05]]
  const curb = (side) => STREET.map((_, i) => (side > 0 ? edge : [...edge].reverse()).map(([across, up]) => beside(i, across * side, up)))
  const root = group(
    strip(line(-half, half, 0.03), toon(PURPLE, on({ grain: 0.4, patch: renewed({ calm: 0.1, cut: 1.7 }) }))),
    strip(line(-walk, -half, 0.06), toon(PEACH, on({ grain: 0.3, patch: renewed({ calm: 0.1, cut: 1.3 }) }))), strip(line(half, walk, 0.06), toon(PEACH, on({ grain: 0.3, patch: renewed({ calm: 0.1, cut: 1.3 }) }))),
    strip(curb(-1), toon(0xffffff, { rim: 0.2 })), strip(curb(1), toon(0xffffff, { rim: 0.2 })),
  )
  // Dashes down the middle, joints in the sidewalk, and one zebra crossing. The zebra is not included.
  const [dashes, joints] = [[], []]
  for (let i = 2; i < STREET.length - 2; i++) {
    if (i % 3 === 0) dashes.push([beside(i, 0.08, 0.05), beside(i + 1, 0.08, 0.05), beside(i + 1, -0.08, 0.05), beside(i, -0.08, 0.05)])
    for (const side of [-1, 1]) {
      const [a, b] = [half + 0.2, walk].map((across) => [beside(i, across * side, 0.072), across])
      const [dx, dz] = [RIGHT[i][1] * 0.03, -RIGHT[i][0] * 0.03]
      const corners = [a[0], b[0], [b[0][0] + dx, b[0][1], b[0][2] + dz], [a[0][0] + dx, a[0][1], a[0][2] + dz]]
      joints.push(side > 0 ? corners : corners.reverse())
    }
  }
  const middle = STREET.findIndex(({ x, z }) => z > -4 && z < 6 && x < PLAZA.x + 5.4)
  for (let k = 0; k < 6; k++) {
    const across = -1.75 + k * 0.7
    dashes.push([beside(middle, across + 0.2, 0.051), beside(middle + 2, across + 0.2, 0.051), beside(middle + 2, across - 0.2, 0.051), beside(middle, across - 0.2, 0.051)])
  }
  root.add(quads(dashes, toon(0xffffff, on())), quads(joints, toon(0xe0b79a, on())))
  // The two ends of it, rounded off.
  for (const [i, turn] of [[0, 1], [STREET.length - 1, -1]]) {
    const [x, y, z] = beside(i, 0, 0)
    const angle = Math.atan2(-RIGHT[i][1], RIGHT[i][0])
    root.add(
      mesh(new THREE.CircleGeometry(walk, 28, 0, Math.PI).rotateX(-Math.PI / 2), toon(PEACH, on({ grain: 0.3 })), [x, y + 0.06, z], [0, angle + (turn > 0 ? Math.PI : 0), 0], FLAT),
      mesh(new THREE.RingGeometry(half, half + 0.17, 28, 1, 0, Math.PI).rotateX(-Math.PI / 2), toon(0xffffff, { rim: 0 }), [x, y + 0.11, z], [0, angle + (turn > 0 ? Math.PI : 0), 0], FLAT),
      mesh(new THREE.CircleGeometry(half, 28, 0, Math.PI).rotateX(-Math.PI / 2), toon(PURPLE, on({ grain: 0.4 })), [x, y + 0.075, z], [0, angle + (turn > 0 ? Math.PI : 0), 0], FLAT),
    )
  }
  // The middle of town has bathroom tiles.
  const y = ground(PLAZA.x, PLAZA.z)
  const floor = new THREE.CircleGeometry(PLAZA.radius, 60).rotateX(-Math.PI / 2)
  const [spots, uv] = [floor.attributes.position, floor.attributes.uv]
  for (let i = 0; i < uv.count; i++) uv.setXY(i, spots.getX(i) / 3.2, spots.getZ(i) / 3.2)
  root.add(
    mesh(floor, toon(0xffffff, on({ map: repeat(tiles(['#ffd3e2', '#fff3f7'], '#e79bb8'), 1, 1), grain: 0.08 })), [PLAZA.x, y + 0.085, PLAZA.z], NONE, FLAT),
    mesh(new THREE.TorusGeometry(PLAZA.radius, 0.12, 8, 80).rotateX(Math.PI / 2), toon(0xffffff, { rim: 0.3 }), [PLAZA.x, y + 0.05, PLAZA.z], NONE, FLAT),
  )
  return root
}

// Every spot along the wall, once around: where it is and which way is out.
const AROUND = (() => {
  const list = []
  const [a, b, r] = [TUB.x - TUB.corner, TUB.z - TUB.corner, TUB.corner]
  const corners = [[a, b, 0], [-a, b, 1], [-a, -b, 2], [a, -b, 3]]
  corners.forEach(([cx, cz, n], k) => {
    for (let i = 0; i <= 24; i++) {
      const angle = (n + i / 24) * (Math.PI / 2)
      list.push([cx, cz, Math.cos(angle), Math.sin(angle)])
    }
    const [nx, nz] = corners[(k + 1) % 4]
    const angle = (n + 1) * (Math.PI / 2)
    const long = Math.hypot(nx - cx, nz - cz)
    for (let d = 5; d < long - 2; d += 5) list.push([mix(cx, nx, d / long), mix(cz, nz, d / long), Math.cos(angle), Math.sin(angle)])
  })
  return list.map(([cx, cz, dx, dz]) => ({ dx, dz, at: (far) => [cx + dx * (r + far), cz + dz * (r + far)] }))
})()

function tub() {
  const { rim, lip } = TUB
  const low = [-lip - 0.3, -4.3, -3.4, -2.6, -1.9, -1.3, -0.8, -0.4, -0.12]
  const rows = AROUND.map(({ at }) => {
    const bottom = low.map((far) => {
      const [x, z] = at(far)
      return [x, ground(x, z) + (far < -lip ? -0.1 : 0.02), z]
    })
    const top = bottom.at(-1)[1]
    const wall = [0.3, 0.65, 1].map((k) => [at(0)[0], mix(top, rim, k), at(0)[1]])
    const roll = [[0.35, 0.75], [1.1, 1.25], [2.1, 1.3], [3, 0.8], [3.3, -0.2]].map(([far, up]) => [at(far)[0], rim + up, at(far)[1]])
    return [...bottom, ...wall, ...roll]
  })
  const root = group(strip(rows, toon(0xf7f4ff, { side: THREE.DoubleSide, grain: 0.06, rim: 0.25, emissive: 0xffe6d0, emissiveIntensity: 0.16, patch: renewed({ rock: 1.1 }) }), undefined, true))
  // THE RING. It has been there longer than the town.
  const wave = (i, k) => Math.sin(i * 0.9 + k) * 0.25 + Math.sin(i * 0.37 + k * 2) * 0.35
  const ring = (y, tall, color, k, drips) => strip(AROUND.map(({ at }, i) => {
    const [x, z] = at(-0.05 - k * 0.02)
    const drop = drips && i % 7 === 3 ? 1.6 + (i % 3) * 0.7 : 0
    return [[x, y - tall / 2 + wave(i, k) - drop, z], [x, y + tall / 2 + wave(i + 5, k), z]]
  }), toon(color, { side: THREE.DoubleSide, grain: 0.5, rim: 0, patch: renewed({ rock: 0.5, calm: 0.4 }) }), undefined, true)
  root.add(ring(rim - 2.9, 1.5, 0xd9c49a, 0, false), ring(rim - 3.1, 0.7, 0xb99b6b, 1, true), ring(rim - 1.8, 0.22, 0xe6d8b8, 2, false))
  return root
}

// What stands on the edge of the tub, as big as buildings.
function skyline(words) {
  const root = group()
  const y = TUB.rim + 1.1
  const put = (part, x, z, turn = 0) => {
    const edge = AROUND.reduce((best, each) => (Math.hypot(each.at(1.8)[0] - x, each.at(1.8)[1] - z) < Math.hypot(best.at(1.8)[0] - x, best.at(1.8)[1] - z) ? each : best))
    const [px, pz] = edge.at(1.9)
    part.position.set(px, y, pz)
    part.rotation.y = Math.atan2(-edge.dx, -edge.dz) + turn
    root.add(part)
  }
  const c = (color, more) => toon(color, { rim: 0.5, ...more })
  const label = (w, h, ...art) => words.board(w, h, ...art)
  const bottle = (body, cap, wide, tall, art) => group(
    mesh(box(wide, tall, wide * 0.6, 0.6, 0.02), c(body), [0, tall / 2, 0], NONE, FLAT), mesh(new THREE.CylinderGeometry(wide * 0.2, wide * 0.24, 1.4, 24), c(cap), [0, tall + 0.6, 0], NONE, FLAT),
    label(wide * 0.8, wide * 0.55, ...art).translateY(tall * 0.52).translateZ(wide * 0.3 + 0.03),
  )
  put(bottle(0xff7fb0, 0xffffff, 5, 9, [[['SHAMPOODLE', 90], ['for curly dogs', 52]], '#fffaf0', '#d1286a']), -14, -60, 0.1)
  put(bottle(0x6fd6c8, 0xffd21f, 3.8, 7, [[['NO MORE FEARS', 74], ['stings a bit', 50]], '#fffaf0', '#12707c']), -5, -60, -0.15)
  put(bottle(0xffb14a, 0x8c5bd6, 4.2, 8, [[['CONDITIONAL', 80], ['only if you ask', 52]], '#fffaf0', '#7a4fd0']), 40, -52, 0)
  // Toothbrushes in a cup. The town uses them as a weather vane.
  const cup = group(mesh(new THREE.CylinderGeometry(2.1, 1.8, 4.6, 34, 1, true), c(0x8c5bd6, { side: THREE.DoubleSide }), [0, 2.3, 0], NONE, FLAT))
  for (const [x, tilt, color] of [[-0.9, 0.24, 0xff5f93], [0.9, -0.2, 0x37b6ff]]) cup.add(group(
    mesh(box(0.5, 9, 0.34, 0.16), c(color), [0, 4.5, 0], NONE, FLAT), mesh(box(0.7, 2.2, 0.34, 0.16), c(color), [0, 9.6, 0], NONE, FLAT), mesh(box(0.62, 1.8, 0.7, 0.05), c(0xffffff), [0, 9.7, 0.45], NONE, FLAT),
  ).translateX(x).rotateZ(tilt))
  put(cup, 62, -14)
  // A sponge, resting. A loofah, thinking.
  put(group(mesh(box(6, 2.6, 3.4, 0.4, 0.05), c(0xffd21f, { grain: 0.7 }), [0, 1.4, 0], NONE, FLAT), mesh(box(6, 0.8, 3.4, 0.2, 0.04), c(0x37b45e, { grain: 0.8 }), [0, 3, 0], NONE, FLAT)), 66, 20, 0.2)
  put(group(mesh(lumpy(new THREE.SphereGeometry(2.7, 26, 18), 0.22, 3.1), c(0xc79bf2), [0, 2.4, 0], NONE, FLAT)), 14, 60)
  // A towel over the edge, drying since last summer.
  {
    const [wide, long] = [11, 9.5]
    const cloth = new THREE.PlaneGeometry(wide, long, 22, 12)
    const p = cloth.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 1.7) * 0.28 * (0.5 - p.getY(i) / long) + Math.sin(p.getX(i) * 0.6 + 1) * 0.2)
    cloth.computeVertexNormals()
    const art = painting(512, 512, (g) => {
      for (let i = 0; i < 10; i++) {
        g.fillStyle = i % 2 ? '#ffffff' : '#ff7fb0'
        g.fillRect(0, i * 51.2, 512, 52)
      }
      g.fillStyle = '#22a39f'
      g.font = '400 92px "Darumadrop One", "Comic Sans MS", sans-serif'
      g.textAlign = 'center'
      g.fillText('HERS', 256, 290)
    })
    const towel = group(mesh(cloth, toon(0xffffff, { map: art, side: THREE.DoubleSide, rim: 0.2, grain: 0.3 }), [0, -long / 2 + 0.1, 2.35], NONE, FLAT), mesh(box(wide, 0.4, 3.6, 0.18, 0.03), c(0xff7fb0), [0, 0.2, 0.6], NONE, FLAT))
    put(towel, 30, 60)
  }
  return root
}

// words: from createWords(). Everything in here stays exactly where it is, except the pond.
export function createLand(words) {
  const roll = dice(9)
  const root = group(hills(), street(), tub(), melt(still(skyline(words))))
  const mown = ({ x, z }) => inset(x, z) < -TUB.lip - 1 && Math.hypot(x - POND.x, z - POND.z) > POND.radius + 0.6
  // Grass, flowers and bushes. There used to be fewer.
  const free = (clear) => {
    for (;;) {
      const at = { x: roll(-TUB.x, TUB.x), z: roll(-TUB.z, TUB.z) }
      if (mown(at) && clear(at)) return at
    }
  }
  return { root, free, roll }
}

// Trees: round ones, pointy ones, and ones like a stack of scoops.
export function trees(add) {
  grove(add, TREES.filter(({ z }) => !fresh(z)))
  grove(add, TREES.filter(({ z }) => fresh(z)), true)
}
// anew: with the new look.
function grove(add, all, anew = false) {
  const heaped = (count, geometry, color, more, bend) => (anew ? chunkyHeap(count, geometry, quiet(color), { bend }) : new Heap(count, geometry, toon(color, more)))
  const kinds = [0, 1, 2].map((kind) => all.filter((tree) => tree.kind === kind))
  const trunk = heaped(all.length, new THREE.CylinderGeometry(0.15, 0.26, 2, 9).translate(0, 0.6, 0), 0xa9683d, { grain: 0.4 }, 0.03)
  all.forEach(({ x, z, size, spin }, i) => trunk.put(i, x, ground(x, z), z, size, [0, spin, 0]))
  add(trunk)
  const tones = [[0x3fae54, 0x57c465, 0x2f9d5b], [0x2f9d6b, 0x38a876, 0x248a63], [0xff9dc8, 0xffb4a8, 0xffd36b]]
  const crown = (geometry, list, spots, colors, wobble) => {
    if (!list.length) return
    const heap = heaped(list.length * spots.length, anew ? geometry : lumpy(geometry, wobble, 3), 0xffffff, { grain: 0.3, rim: 0.25 }, 0.07)
    list.forEach(({ x, z, size, spin }, i) => spots.forEach(([dx, y, dz, r], n) => {
      const [cos, sin] = [Math.cos(spin), Math.sin(spin)]
      heap.put(i * spots.length + n, x + (dx * cos + dz * sin) * size, ground(x, z) + y * size, z + (dz * cos - dx * sin) * size, r * size, [0, spin + n, 0])
      heap.tint(i * spots.length + n, anew ? quiet(colors[i % colors.length]) : colors[i % colors.length])
    }))
    add(heap)
  }
  crown(new THREE.SphereGeometry(1, 14, 10), kinds[0], [[0, 2.5, 0, 1.15], [0.75, 2.1, 0.2, 0.75], [-0.7, 2.2, -0.2, 0.8], [0.1, 3.3, 0.1, 0.75]], tones[0], 0.05)
  crown(new THREE.ConeGeometry(1, 1.5, 12), kinds[1], [[0, 1.9, 0, 1.25], [0, 2.8, 0, 1], [0, 3.65, 0, 0.72]], tones[1], 0.03)
  crown(new THREE.SphereGeometry(1, 14, 10).scale(1, 0.72, 1), kinds[2], [[0, 1.9, 0, 1.2], [0, 2.75, 0, 0.92], [0, 3.42, 0, 0.62]], tones[2], 0.04)
}

export function greenery(add, { free, roll }, clear) {
  const tufts = Array.from({ length: 1500 }, () => ({ ...free(clear), size: roll(0.7, 1.7), lean: [roll(-0.3, 0.3), roll(0, 3), roll(-0.3, 0.3)] }))
  const [old, cut] = [tufts.filter(({ z }) => !fresh(z)), tufts.filter(({ z }) => fresh(z))]
  const blades = new Heap(old.length, new THREE.ConeGeometry(0.035, 0.26, 4).translate(0, 0.1, 0), toon(0x5cc455, { rim: 0 }), { cast: false })
  old.forEach(({ x, z, size, lean }, i) => blades.put(i, x, ground(x, z) - 0.02, z, size, lean))
  // Three fat blades each, and fewer of them.
  const fat = chunkyHeap(cut.length, new THREE.ConeGeometry(0.075, 0.3, 3).translate(0, 0.1, 0), 0x6fcf5e, { cast: false })
  cut.forEach(({ x, z, size, lean }, i) => {
    const near = cut[i - (i % 3)]
    const [px, pz] = [near.x + Math.cos(i * 2.1) * 0.09, near.z + Math.sin(i * 2.1) * 0.09]
    fat.put(i, px, ground(px, pz) - 0.02, pz, size, [Math.sin(i * 2.1) * 0.35, lean[1], -Math.cos(i * 2.1) * 0.35])
  })
  const blooms = new Heap(320, new THREE.SphereGeometry(0.085, 6, 4).scale(1, 0.55, 1).translate(0, 0.2, 0), toon(0xffffff, { rim: 0.4 }), { cast: false })
  const colors = [0xff5f93, 0xffffff, 0xffd21f, 0xb69af5, 0xff9d3c]
  for (let i = 0; i < 320; ) {
    const spot = free(clear)
    for (let k = 0; k < 8 && i < 320; k++, i++) {
      const [x, z] = [spot.x + roll(-1.1, 1.1), spot.z + roll(-1.1, 1.1)]
      blooms.put(i, x, ground(x, z), z, clear({ x, z }) ? roll(0.7, 1.4) : 0, [roll(-0.3, 0.3), 0, roll(-0.3, 0.3)])
      blooms.tint(i, colors[(i >> 3) % 5])
    }
  }
  const spots = Array.from({ length: 90 }, () => ({ ...free((at) => clear(at, 1)), size: roll(0.6, 1.25), spin: roll(0, 6) }))
  const ball = () => new THREE.SphereGeometry(0.6, 12, 9).scale(1, 0.78, 1)
  for (const anew of [false, true]) {
    const list = spots.map((each, i) => ({ ...each, color: [0x46b85a, 0x5cc96a, 0x3aa564][i % 3] })).filter(({ z }) => Boolean(fresh(z)) === anew)
    const bushes = anew ? chunkyHeap(list.length, ball(), 0xffffff, { bend: 0.06 }) : new Heap(list.length, lumpy(ball(), 0.04, 5), toon(0xffffff, { grain: 0.3, rim: 0.25 }))
    list.forEach(({ x, z, size, spin, color }, i) => {
      bushes.put(i, x, ground(x, z) + 0.18, z, size, [0, spin, 0])
      bushes.tint(i, anew ? quiet(color) : color)
    })
    add(bushes)
  }
  // And rocks: small ones in the grass, big ones at the foot of the wall. That's what falls off it.
  const stones = Array.from({ length: 260 }, () => ({ ...free((at) => clear(at, 0.6)), size: roll(0.12, 0.42), spin: roll(0, 6) })).filter(({ z }) => fresh(z) === 1).map((each) => (inset(each.x, each.z) > -5 ? { ...each, size: each.size * 3.4 } : each))
  add(rocks(stones.map((each) => ({ ...each, y: ground(each.x, each.z) + each.size * 0.2 })), toon))
  add(blades, fat, blooms)
}

// Loch Mess. Somebody's bathwater.
export function createPond() {
  const uniforms = { uTime: { value: 0 }, uDrop: { value: 9 } }
  const water = new THREE.MeshBasicMaterial({ color: 0x55c6ee, transparent: true, opacity: 0.86 })
  water.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, UNIFORMS)
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSpot;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSpot = position.xz;')
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vSpot;\nuniform float uTime;\nuniform float uDrop;\nuniform float uDark;\nuniform float uGold;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float far = length(vSpot);
        float wave = sin(vSpot.x * 2.1 + uTime * .9 + sin(vSpot.y * 1.7 + uTime * .6) * 1.3) * sin(vSpot.y * 2.6 - uTime * .7 + sin(vSpot.x * 1.3) * 1.1);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), .5 * smoothstep(.72, .8, wave));
        float ring = abs(far - uDrop * 2.3);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), smoothstep(.14, .06, ring) * smoothstep(2.6, .4, uDrop));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), .85 * smoothstep(.36, .22, abs(far - ${(POND.radius - 0.25).toFixed(2)} - .12 * sin(atan(vSpot.y, vSpot.x) * 9. + uTime))));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.1, .72, .66), uGold * .7);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.16, .2, .5) + vec3(1., .94, .7) * .8 * smoothstep(.62, .8, wave) * smoothstep(2.4, .3, abs(vSpot.x - .5)), uDark);`)
  }
  const surface = mesh(new THREE.CircleGeometry(POND.radius + 0.1, 48).rotateX(-Math.PI / 2), water, [POND.x, WATER, POND.z], NONE, { cast: false, receive: false })
  // A beach. It's grout.
  const beach = strip(Array.from({ length: 72 }, (_, i) => {
    const angle = (i / 72) * Math.PI * 2
    return [-1.6, -0.6, 0.1, 0.55, 0.95 + Math.sin(i * 1.1) * 0.12].map((out, k) => {
      const [x, z] = [POND.x + Math.cos(angle) * (POND.radius + out), POND.z + Math.sin(angle) * (POND.radius + out)]
      return [x, ground(x, z) + (k === 4 ? 0.015 : 0.05), z]
    })
  }), toon(0xf3dcab, { grain: 0.35, rim: 0, side: THREE.DoubleSide }), undefined, true)
  const root = group(surface, beach)
  return { root, uniforms }
}

// Whatever floats in the sky.
export function createClouds() {
  const clouds = new Heap(70, new THREE.SphereGeometry(1, 12, 8), outdoors(new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), 0x474c98), { cast: false, receive: false })
  const puff = (t) => {
    for (let i = 0; i < 70; i++) {
      const c = Math.floor(i / 5)
      const angle = c * 0.449 + t * 0.004
      const far = 96 + (c % 3) * 14
      clouds.put(i, Math.cos(angle) * far - (i % 5) * 3.1 * Math.sin(angle), 40 + Math.sin(c * 2.3) * 9 + Math.sin((i % 5) * 0.8) * 1.4, Math.sin(angle) * far + (i % 5) * 3.1 * Math.cos(angle), [2.4, 3.6, 4.4, 3.4, 2.1][i % 5])
    }
  }
  puff(0)
  return { root: clouds, puff }
}

// Every sign in town on one big sheet, so they can all be drawn at once.
export function createWords() {
  const [COLS, ROWS, W, H] = [8, 16, 256, 128]
  const canvas = document.createElement('canvas')
  Object.assign(canvas, { width: COLS * W, height: ROWS * H })
  const g = canvas.getContext('2d')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  const material = toon(0xffffff, { map: texture, rim: 0, grain: 0 })
  let used = 0
  return {
    // lines: [[text, size]]. draw(g, W, H): anything else, before the words.
    board(w, h, lines, paper = '#fffaf0', ink = '#2b1745', draw) {
      const [col, row] = [used % COLS, Math.floor(used / COLS)]
      used++
      if (row >= ROWS) throw new Error('There is no room for more signs')
      g.save()
      g.translate(col * W, row * H)
      g.beginPath()
      g.rect(0, 0, W, H)
      g.clip()
      g.fillStyle = paper
      g.fillRect(0, 0, W, H)
      draw?.(g, W, H)
      g.fillStyle = ink
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const all = lines.reduce((sum, [, size]) => sum + size, 0)
      const shrink = Math.min(1.1, (H * 0.86) / all)
      const squeeze = Math.max(0.25, (W * h) / (H * w)) // letters keep their shape on wide and tall boards
      let y = H / 2 - (all * shrink) / 2
      for (const [text, size] of lines) {
        g.font = `400 ${size * shrink * 0.92}px "Darumadrop One", "Comic Sans MS", sans-serif`
        g.save()
        g.translate(W / 2, y + (size * shrink) / 2)
        g.scale(squeeze, 1)
        g.fillText(text, 0, 0, (W * 0.92) / squeeze)
        g.restore()
        y += size * shrink
      }
      g.restore()
      texture.needsUpdate = true
      const plane = new THREE.PlaneGeometry(w, h)
      const uv = plane.attributes.uv
      const edge = 0.004
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (col + mix(edge, 1 - edge, uv.getX(i))) / COLS, 1 - (row + mix(1 - edge, edge, uv.getY(i))) / ROWS)
      return mesh(plane, material, NONE, NONE, FLAT)
    },
  }
}
