// The houses of Muckingham, all made from whatever fell into the bathtub. Nobody ordered bricks.
// Every one of them stands with its front on z = 0, looking at +z.
import * as THREE from 'three'
import { COLORS, box as rounded, group, lumpy, mesh, painting, toon } from './look.js'
import { loud } from './chunky.js'
import { repeat, tiles } from './walls.js'
import { stripes } from './yard.js'

// There's a whole town of these, and most of it is far away: half as round is round enough.
const box = (w, h, d, radius, lump) => rounded(w, h, d, radius, lump, 2)

const paints = new Map()
// One pot of paint for every color, so whole houses can be fused into one.
export const paint = (color, more) => {
  const key = `${color} ${JSON.stringify(more)}`
  if (!paints.has(key)) paints.set(key, toon(color, { rim: 0.4, glows: color === LIT, ...more })) // nobody in Muckingham sleeps without a night-light
  return paints.get(key)
}
const [WHITE, INK, CREAM, LIT, GLASS, GOLD] = [0xffffff, 0x3a2360, 0xfff3d6, 0xfff2a0, 0x8fdcf5, 0xffc21a]
const tube = (top, bottom, tall, sides = top + bottom > 2 ? 34 : 16) => new THREE.CylinderGeometry(top, bottom, tall, sides)
const ball = (r, x = 1, y = 1, z = 1) => new THREE.SphereGeometry(r, r > 1 ? 28 : 16, r > 1 ? 18 : 10).scale(x, y, z)
const ring = (r, thick, arc) => new THREE.TorusGeometry(r, thick, 8, r > 1 ? 34 : 22, arc)
const NONE = [0, 0, 0]

function door(color, [x, y, z] = NONE, { wide = 1, high = 1.95, trim = WHITE } = {}) {
  const made = group(
    mesh(box(wide + 0.26, high + 0.16, 0.12, 0.06), paint(trim), [0, high / 2 + 0.05, 0]), mesh(box(wide, high, 0.12, 0.05), paint(color), [0, high / 2, 0.05]),
    mesh(ball(0.06), paint(GOLD, { rim: 0.8 }), [wide * 0.34, high * 0.46, 0.14]), mesh(new THREE.CircleGeometry(0.2, 22), paint(LIT), [0, high * 0.74, 0.115], NONE, { cast: false }), mesh(ring(0.2, 0.03), paint(trim), [0, high * 0.74, 0.115]),
    mesh(ball(0.055), paint(COLORS.pink, { rim: 0.8 }), [wide / 2 + 0.3, high * 0.55, 0.08]), mesh(box(1.5, 0.12, 0.6, 0.04), paint(CREAM), [0, 0.05, 0.36]),
  )
  made.position.set(x, y, z)
  return loud(made)
}
const pane = (r, [x, y, z], trim = WHITE, glass = LIT) => group(mesh(new THREE.CircleGeometry(r, 26), paint(glass), NONE, NONE, { cast: false }), mesh(ring(r, r * 0.16), paint(trim), [0, 0, 0.01]), mesh(box(r * 2, r * 0.12, 0.04, 0.01), paint(trim), [0, 0, 0.02])).translateX(x).translateY(y).translateZ(z)
const prism = (points, deep, color, more, bevel = 0.06) => {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))
  return mesh(new THREE.ExtrudeGeometry(shape, { depth: deep, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }).translate(0, 0, -deep), paint(color, more))
}
const flat = { cast: false }

// tint: 0 or 1, because there are two of nearly everything. words: from createWords().
const BUILD = {
  teapot(tint, words) {
    const [pot, lid] = [[0xff7aa8, 0xd94a80], [0x37b6ff, 0x2a78d6]][tint]
    return group(
      mesh(ball(2.45, 1, 0.86, 0.95), paint(pot), [0, 2.05, -2.55]), mesh(tube(1.5, 1.7, 0.4), paint(lid), [0, 0.15, -2.55]), mesh(ball(1.25, 1, 0.42, 1), paint(lid), [0, 4.1, -2.55]), mesh(ball(0.32), paint(GOLD), [0, 4.75, -2.55]),
      mesh(ring(1.05, 0.26, 3.5), paint(pot), [-2.3, 2.2, -2.55], [0, 0, 1.45]), mesh(tube(0.24, 0.6, 2.4, 20), paint(pot), [2.65, 2.7, -2.55], [0, 0, -0.85]), mesh(ring(0.25, 0.08), paint(lid), [3.55, 3.5, -2.55], [Math.PI / 2, -0.85, 0]),
      mesh(box(1.7, 2.35, 1.1, 0.3), paint(lid), [0, 1.1, -0.65]), door(tint ? 0xffd21f : 0x8c5bd6, [0, 0, -0.1]), pane(0.42, [-1.35, 2.6, -0.62], CREAM), pane(0.42, [1.35, 2.6, -0.62], CREAM), pane(0.3, [0, 3.3, -0.5], CREAM),
      ...[-0.95, 0.95].map((x) => mesh(ball(0.3, 1, 0.8, 1), paint(0x57c465), [x * 1.5, 0.2, -0.3])),
    )
  },
  carton(tint, words) {
    const [side, band] = [[0xfdfbff, 0x37b6ff], [0xfff3d6, 0xff9d3c]][tint]
    const top = 5.1
    return group(
      mesh(box(4.3, top, 4.3, 0.12), paint(side), [0, top / 2, -2.25]), mesh(box(4.36, 1.5, 4.36, 0.12), paint(band), [0, 0.76, -2.25]), prism([[-2.15, 0], [2.15, 0], [0.12, 1.55], [-0.12, 1.55]], 4.3, band).translateY(top).translateZ(-0.1),
      mesh(box(0.2, 0.75, 4.4, 0.05), paint(side), [0, top + 1.8, -2.25]), mesh(box(2.4, 0.95, 0.06, 0.03), paint(band), [0, 4.35, -0.07], [0, 0, -0.05]),
      words.board(2.2, 0.8, [[tint ? 'OAT-ISH' : 'MILK-ISH', 100], ['apartments', 48]], tint ? '#ff9d3c' : '#37b6ff', '#ffffff').translateY(4.35).translateZ(-0.02).rotateZ(-0.05),
      door(COLORS.pink, [0, 0, -0.06]), pane(0.36, [-1.3, 2.75, -0.08], band), pane(0.36, [0, 2.95, -0.08], band), pane(0.36, [1.3, 2.75, -0.08], band), mesh(tube(0.13, 0.13, 2, 14), paint(WHITE), [1.2, top + 1.7, -3], [0.1, 0, -0.35]), mesh(ring(0.14, 0.05), paint(COLORS.pink), [1.53, top + 2.62, -3.1], [Math.PI / 2, 0.35, 0]),
    )
  },
  boot(tint) {
    const [skin, sole, sock] = [[0x8c5bd6, 0xffd21f, 0xff7fb0], [0xe0785f, 0x3a2360, 0x8fe3cf]][tint]
    return group(
      mesh(box(3.7, 0.5, 6, 0.24), paint(sole), [0, 0.2, -3]), mesh(box(3.4, 5, 2.9, 0.9, 0.03), paint(skin), [0, 2.7, -4.4]), mesh(box(3.4, 2.5, 5.4, 1.1, 0.03), paint(skin), [0, 1.5, -2.95]), mesh(ball(1.66, 1, 0.62, 0.7), paint(sole), [0, 1.25, -1.15]),
      mesh(box(3.8, 0.8, 3.3, 0.36, 0.03), paint(sock), [0, 5.15, -4.4]), mesh(box(1.5, 2.35, 0.9, 0.25), paint(skin), [0, 1.15, -0.5]), door(tint ? 0x22a39f : 0x37b45e, [0, 0, -0.04]),
      ...[0, 1, 2].map((i) => mesh(tube(0.07, 0.07, 1.9, 10), paint(WHITE), [0, 2.75 + i * 0.55, -2.35 - i * 0.24], [0, 0, Math.PI / 2 + (i % 2 ? 0.25 : -0.25)])), mesh(ring(0.32, 0.07), paint(WHITE), [-0.3, 2.7, -1.9], [-0.7, 0, 0.4]), mesh(ring(0.32, 0.07), paint(WHITE), [0.3, 2.7, -1.9], [-0.7, 0, -0.4]),
      pane(0.38, [0, 4.35, -2.9], CREAM), mesh(tube(0.3, 0.34, 1.2, 18), paint(0xff9d3c), [0.9, 6, -4.8]), mesh(tube(0.4, 0.4, 0.2, 18), paint(CREAM), [0.9, 6.6, -4.8]),
    )
  },
  jar(tint, words) {
    const [jam, cloth] = [[0xff5f6e, 0xffffff], [0xffb14a, 0xfff3d6]][tint]
    const frill = new THREE.CylinderGeometry(1.75, 2.35, 0.8, 40, 1, true)
    const p = frill.attributes.position
    for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setY(i, -0.4 + (i % 2 ? 0.12 : -0.06))
    return group(
      mesh(tube(2.05, 2.05, 3.7), paint(jam, { rim: 0.8 }), [0, 1.85, -2.3]), mesh(tube(1.75, 2.05, 0.5), paint(jam, { rim: 0.8 }), [0, 3.95, -2.3]), mesh(frill, paint(cloth, { side: THREE.DoubleSide }), [0, 4.3, -2.3]), mesh(ball(1.78, 1, 0.24, 1), paint(cloth), [0, 4.65, -2.3]),
      mesh(ring(1.8, 0.1), paint(tint ? 0x22a39f : COLORS.pink), [0, 4.55, -2.3], [Math.PI / 2, 0, 0]), mesh(box(1.55, 2.3, 0.9, 0.2), paint(CREAM), [0, 1.1, -0.55]), door(tint ? 0x8c5bd6 : 0x22a39f, [0, 0, -0.1]),
      mesh(box(2, 1, 0.16, 0.05), paint(CREAM), [0, 3, -0.38], [-0.02, 0, 0.04]), words.board(1.8, 0.85, [[tint ? 'APRICOTTAGE' : 'JAM & FAMILY', 84], ['best before Tuesday', 46]], '#fff3d6', '#d1286a').translateY(3).translateZ(-0.28).rotateZ(0.04),
      pane(0.3, [-1.25, 1.7, -0.62], CREAM), pane(0.3, [1.25, 1.7, -0.62], CREAM),
    )
  },
  cup(tint) {
    const [cup, one, two] = [[0x2bbfb3, 0xff5f93, 0xffd21f], [0xb69af5, 0x37b6ff, 0xff9d3c]][tint]
    const brush = (color, x, z, tilt) => group(mesh(box(0.34, 5.6, 0.24, 0.1), paint(color), [0, 2.8, 0]), mesh(box(0.46, 1.4, 0.24, 0.1), paint(color), [0, 6.1, 0]), mesh(box(0.4, 1.2, 0.46, 0.05), paint(WHITE), [0, 6.15, 0.3])).translateX(x).translateZ(z).rotateZ(tilt)
    return group(
      mesh(tube(2.05, 1.8, 3.6), paint(cup), [0, 1.8, -2.1]), mesh(ring(2.03, 0.14), paint(WHITE), [0, 3.6, -2.1], [Math.PI / 2, 0, 0]), mesh(tube(1.9, 1.9, 0.1), paint(0x2a8f9f), [0, 3.4, -2.1]), brush(one, -0.5, -2.4, 0.16), brush(two, 0.6, -1.8, -0.14),
      mesh(box(1.5, 2.3, 0.8, 0.2), paint(cup), [0, 1.1, -0.45]), door(COLORS.wood, [0, 0, -0.04]), pane(0.34, [-1.2, 2.4, -0.42], WHITE), pane(0.34, [1.2, 2.4, -0.42], WHITE), ...[0, 1, 2, 3, 4].map((i) => mesh(tube(0.08, 0.08, 3.2, 8), paint(WHITE), [Math.sin(1.7 + i * 0.7) * 1.96, 1.8, -2.1 + Math.cos(1.7 + i * 0.7) * 1.96])),
    )
  },
  toaster(tint) {
    const [metal, trim] = [[0xd4e3ef, 0xff5f93], [0x8fe3cf, 0xff9d3c]][tint]
    const slice = (x, up, tilt) => group(mesh(box(2.3, 2.1, 0.42, 0.2, 0.02), paint(0xf2b565), [0, 0, 0]), mesh(ball(0.72, 1, 0.8, 0.29), paint(0xf2b565), [-0.62, 0.95, 0]), mesh(ball(0.72, 1, 0.8, 0.29), paint(0xf2b565), [0.62, 0.95, 0]), mesh(box(1.8, 1.6, 0.46, 0.18, 0.02), paint(0xffe0a3), [0, 0, 0]), pane(0.34, [0, 0.35, 0.25], 0xa9683d)).translateX(x).translateY(up).translateZ(-2.1).rotateZ(tilt)
    return group(
      mesh(box(6.3, 3.3, 4.1, 0.8, 0.02), paint(metal, { rim: 0.8 }), [0, 1.8, -2.15]), mesh(box(6.4, 0.5, 4.2, 0.2), paint(trim), [0, 0.2, -2.15]), ...[-1.4, 1.4].map((x) => mesh(box(2.5, 0.08, 0.8, 0.03), paint(INK), [x, 3.43, -2.1])), slice(-1.4, 4.3, 0.05), slice(1.4, 3.85, -0.04),
      door(trim, [0, 0, -0.08]), pane(0.42, [-1.9, 1.95, -0.09], trim), pane(0.42, [1.9, 1.95, -0.09], trim), mesh(box(0.3, 0.5, 0.9, 0.12), paint(INK), [3.3, 2.3, -2.15]), mesh(ball(0.26), paint(trim), [3.25, 1.1, -1.3]),
    )
  },
  mug(tint, words) {
    const [cup, drink] = [[0xffd21f, 0xa9683d], [0xff8c6b, 0x8a4a2c]][tint]
    return group(
      mesh(tube(2.05, 1.95, 3.4), paint(cup), [0, 1.7, -2.4]), mesh(ring(1.98, 0.16), paint(cup), [0, 3.4, -2.4], [Math.PI / 2, 0, 0]), mesh(tube(1.86, 1.86, 0.1), paint(drink), [0, 3.22, -2.4]), mesh(ring(0.95, 0.24, 3.4), paint(cup), [1.95, 1.75, -2.4], [0, 0, -1.7]),
      mesh(lumpy(ball(1.3, 1.1, 0.42, 1), 0.08, 4), paint(CREAM), [-0.2, 3.4, -2.5]), mesh(tube(0.95, 0.95, 0.26, 26), paint(0xd9964a), [0.75, 4.1, -2.2], [0.5, 0, -0.95]), ...[[0.6, 4.3, -1.85], [0.95, 3.95, -1.72], [1, 4.4, -2.2]].map((at) => mesh(ball(0.12), paint(INK), at)),
      mesh(box(1.5, 2.3, 0.9, 0.2), paint(CREAM), [0, 1.1, -0.6]), door(0x22a39f, [0, 0, -0.14]), pane(0.32, [-1.2, 1.9, -0.65], WHITE), pane(0.32, [1.2, 1.9, -0.65], WHITE), mesh(box(1.5, 0.62, 0.14, 0.05), paint(CREAM), [0, 2.75, -0.36]), words.board(1.35, 0.5, [[tint ? 'DECAF INN' : "JOE'S PLACE", 90]], '#fff3d6', '#8a4a2c').translateY(2.75).translateZ(-0.28),
    )
  },
  cheese(tint) {
    const [rind, hole] = [[0xffcf3f, 0xe8a722], [0xffe9a8, 0xe8c46a]][tint]
    return group(
      prism([[-3, 0], [3, 0], [3, 1.2], [-3, 4.3]], 4.6, rind, { grain: 0.12 }, 0.14).translateZ(-0.14), ...[[-2.1, 2.9, 0.38], [-0.9, 1.35, 0.3], [2.35, 0.65, 0.24], [1.3, 1.35, 0.26], [-2.4, 0.7, 0.26]].map(([x, y, r]) => mesh(new THREE.CircleGeometry(r, 22), paint(hole), [x, y, 0.012], NONE, flat)),
      ...[[-1.5, 3.55, -1.4, 0.5], [0.6, 2.42, -3.2, 0.44], [1.6, 1.94, -1.2, 0.36]].map(([x, y, z, r]) => mesh(ball(r, 1, 0.22, 1), paint(hole), [x, y - 0.02, z], [0, 0, -0.478])),
      door(COLORS.pink, [0.15, 0, 0.02], { high: 1.7, wide: 0.9 }), pane(0.44, [-1.45, 2.3, 0.03], WHITE), mesh(tube(0.05, 0.05, 1.6, 8), paint(WHITE), [-2.6, 5, -2.2]), mesh(new THREE.ConeGeometry(0.34, 0.8, 3), paint(tint ? 0x37b6ff : COLORS.pink), [-2.24, 5.5, -2.2], [0, 0, -Math.PI / 2]),
      mesh(box(0.42, 0.5, 0.08, 0.03), paint(COLORS.wood), [2.75, 0.24, 0.03]), // the mouse door
    )
  },
  roll(tint) {
    const [sheet, trim] = [[0xfffcff, 0xff9dc8], [0xeaf6ff, 0x6fc3e8]][tint]
    const awning = new THREE.CylinderGeometry(1.15, 1.15, 1.9, 20, 1, true, 0, 1.45).rotateZ(Math.PI / 2)
    return group(
      mesh(tube(2.1, 2.1, 4.4), paint(sheet), [0, 2.2, -2.3]), ...[0.6, 1.25, 1.75].map((r) => mesh(ring(r, 0.04), paint(trim), [0, 4.41, -2.3], [Math.PI / 2, 0, 0])), mesh(tube(0.62, 0.62, 0.06), paint(INK), [0, 4.42, -2.3]), mesh(ring(0.62, 0.09), paint(0xc98f55), [0, 4.44, -2.3], [Math.PI / 2, 0, 0]),
      mesh(awning, paint(sheet, { side: THREE.DoubleSide }), [0, 2.55, -0.65], [-0.2, 0, 0]), mesh(box(1.9, 0.06, 0.05, 0.02), paint(trim), [0, 2.32, 0.46]),
      mesh(box(1.5, 2.3, 0.7, 0.2), paint(sheet), [0, 1.1, -0.45]), door(tint ? 0x8c5bd6 : 0x37b6ff, [0, 0, -0.08]), pane(0.34, [-1.25, 2.6, -0.55], trim), pane(0.34, [1.25, 2.6, -0.55], trim), pane(0.3, [0, 3.65, -0.18], trim), ...[1.1, 2.2, 3.3].map((y) => mesh(ring(2.105, 0.018), paint(trim), [0, y, -2.3], [Math.PI / 2, 0, 0])),
    )
  },
  soap(tint, words) {
    const [bar, trim] = [[0xffa8cf, 0xff5f93], [0x9be4e8, 0x22a39f]][tint]
    return group(
      mesh(box(7.2, 2.7, 4.5, 1.05, 0.02), paint(bar, { rim: 0.8 }), [0, 1.35, -2.4]), mesh(box(7.4, 0.3, 4.8, 0.12), paint(WHITE), [0, 0.08, -2.4]), ...[[-2.3, 2.9, -2, 0.62], [-1.5, 3, -2.9, 0.44], [-2.9, 2.75, -3, 0.4], [-1.9, 3.7, -2.3, 0.36], [2.7, 2.8, -2.6, 0.5], [2.1, 2.9, -3.2, 0.34]].map(([x, y, z, r]) => mesh(ball(r), paint(0xf4fdff, { rim: 1 }), [x, y, z])),
      mesh(box(3, 0.95, 0.4, 0.2), paint(bar), [0, 2.95, -1.4]), words.board(2.6, 0.75, [[tint ? 'SUDSBURY' : 'SOAP OPERA', 100]], tint ? '#9be4e8' : '#ffa8cf', '#ffffff').translateY(2.95).translateZ(-1.19), door(trim, [0, 0, -0.1]), pane(0.44, [-2, 1.45, -0.12], WHITE), pane(0.44, [2, 1.45, -0.12], WHITE),
    )
  },
  book(tint, words) {
    const [cover, spine] = [[0x3f6fe0, 0xffd21f], [0xd94a5f, 0x8fe3cf]][tint]
    const [tall, half] = [2.35, 3.25]
    const lean = 0.62
    const long = half / Math.cos(lean) + 0.1
    const page = (side) => group(mesh(box(long, 0.16, 4.5, 0.05), paint(cover), [(-side * long) / 2, 0, 0]), mesh(box(long - 0.3, 0.14, 4.3, 0.03), paint(CREAM, { grain: 0.1 }), [(-side * long) / 2, -0.14, 0])).translateY(tall + half * Math.tan(lean) + 0.12).translateZ(-2.3).rotateZ(side * lean)
    return group(
      mesh(box(5.4, tall, 3.8, 0.08), paint(CREAM), [0, tall / 2, -2.2]), prism([[-2.6, 0], [2.6, 0], [0, 1.86]], 3.7, CREAM, undefined, 0.02).translateY(tall).translateZ(-0.35), ...Array.from({ length: 7 }, (_, i) => mesh(box(5.44, 0.025, 3.84, 0.01), paint(0xe6d3b0), [0, 0.3 + i * 0.3, -2.2])), page(1), page(-1),
      mesh(tube(0.2, 0.2, 4.55, 14), paint(spine), [0, tall + half * Math.tan(lean) + 0.14, -2.3], [Math.PI / 2, 0, 0]), door(spine === 0xffd21f ? 0xff5f93 : 0x3f6fe0, [0, 0, -0.26]), pane(0.4, [-1.75, 1.3, -0.28], cover), pane(0.4, [1.75, 1.3, -0.28], cover), pane(0.4, [0, 3.15, -0.31], cover),
      mesh(box(0.42, 0.04, 1.7, 0.01), paint(0xff5f93), [1.6, 2.98, 0.1], [0.62, 0, 0]),
    )
  },
  tin(tint, words) {
    const tail = (x, tilt) => group(mesh(box(0.86, 1.4, 0.5, 0.24), paint(0x7fa6c9), [0, 0.2, 0]), ...[-1, 1].map((side) => mesh(new THREE.ConeGeometry(0.42, 1, 4).scale(1, 1, 0.35), paint(0x5f86ad), [side * 0.3, 1.2, 0], [0, 0, side * 2.5]))).translateX(x).translateY(2).translateZ(-2.2).rotateZ(tilt)
    return group(
      mesh(box(7.2, 2.1, 4.1, 0.7, 0.01), paint(0xc9dbea, { rim: 0.8 }), [0, 1.05, -2.2]), mesh(box(7.3, 0.2, 4.2, 0.1), paint(0xe6f1f8, { rim: 0.8 }), [0, 0.12, -2.2]), mesh(box(6.5, 0.1, 3.4, 0.04), paint(0xe8b24a), [0, 2.08, -2.2]), mesh(tube(0.5, 0.5, 6.4, 22), paint(0xe6f1f8, { rim: 0.8 }), [0, 2.65, -4], [0, 0, Math.PI / 2]), mesh(box(6.4, 0.08, 0.8, 0.02), paint(0xe6f1f8), [0, 2.2, -3.8], [0.4, 0, 0]),
      ...[-2.5, -1.45, -0.4, 0.7, 1.75, 2.7].map((x, i) => tail(x, Math.sin(i * 3.1) * 0.22)), door(COLORS.pink, [0, 0, -0.08], { high: 1.7 }), pane(0.36, [2.6, 1.1, -0.1], WHITE), mesh(box(1.9, 0.8, 0.1, 0.05), paint(0xffd21f), [-2.1, 1.15, -0.12], [0, 0, 0.03]),
      words.board(1.75, 0.68, [['SARDINE COURT', 84], ['NO VACANCY', 60]], '#ffd21f', '#2b1745').translateX(-2.1).translateY(1.15).translateZ(-0.06).rotateZ(0.03),
    )
  },
}
export function house(kind, tint, words) {
  const made = BUILD[kind](tint, words)
  made.add(mesh(box(4, 2, 3.4, 0.2), paint(0xd9c4a8), [0, -1.02, -2.4])) // so it never floats on a slope
  return made
}

// The laundromat, from the outside. The purple door is at x = 0, and everything else is to the right of it.
export function laundromat(words) {
  const [left, right, high, deep] = [-1.6, 7.4, 4.5, 7]
  const [wide, middle] = [right - left, (left + right) / 2]
  const wall = toon(0xffffff, { map: repeat(tiles(['#22a39f', '#2bb3ac'], '#12707c'), wide / 2.4, high / 2.4), grain: 0.12, rim: 0 })
  const chrome = paint(COLORS.chrome, { rim: 0.6 })
  const washers = [3.1, 5.4].map((x) => {
    const drum = group(...[0xff5f93, 0x37b6ff, 0xffffff, 0x7fd957, 0x8c5bd6].map((color, i) => mesh(ball(0.26, 1.2, 0.85, 0.3), paint(color), [Math.cos(i * 1.257) * 0.36, Math.sin(i * 1.257) * 0.36, 0.03], [0, 0, i], flat)))
    drum.position.set(x, 1.5, 0.02)
    return drum
  })
  const awning = toon(0xffffff, { map: stripes('#ffffff', '#ff5f93', 14) })
  const neon = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: painting(1024, 200, (g) => {
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = '400 150px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.fillStyle = '#ff9dc8'
    g.fillText('LAUNDROMAT', 512, 100)
  }) })
  const root = group(
    mesh(box(wide, high + 1.5, deep, 0.12), paint(0x8c5bd6), [middle, high / 2 - 0.75, -deep / 2 - 0.02]), mesh(new THREE.PlaneGeometry(wide - 0.1, high), wall, [middle, high / 2, 0], NONE, flat),
    mesh(box(wide + 0.3, 0.35, deep + 0.3, 0.12), paint(WHITE), [middle, high + 0.1, -deep / 2]),
    loud(mesh(box(1.04, 2.05, 0.14, 0.05), paint(0x7a4fd0), [0, 1.05, 0.05])), mesh(ball(0.07), paint(COLORS.glove, { rim: 0.8 }), [0.36, 1, 0.16]), mesh(box(1.3, 0.14, 0.22, 0.05), paint(COLORS.pink), [0, 2.16, 0.06]), ...[-1, 1].map((side) => mesh(box(0.13, 2.16, 0.22, 0.05), paint(COLORS.pink), [side * 0.59, 1.08, 0.06])),
    ...[3.1, 5.4].flatMap((x) => [mesh(new THREE.CircleGeometry(0.78, 36), new THREE.MeshBasicMaterial({ color: 0xffe9a0 }), [x, 1.5, 0.012], NONE, { cast: false, receive: false }), mesh(ring(0.86, 0.13), chrome, [x, 1.5, 0.05])]),
    mesh(new THREE.BoxGeometry(5.4, 0.08, 1.1), awning, [4.25, 2.72, 0.5], [0.35, 0, 0]), mesh(box(5.2, 0.86, 0.16, 0.08), paint(INK), [4.25, 3.5, 0.08]), mesh(new THREE.PlaneGeometry(4.9, 0.96), neon, [4.25, 3.5, 0.18], NONE, { cast: false, receive: false }),
    mesh(tube(0.3, 0.3, 1.8, 20), chrome, [6, high + 0.9, -4.5]), mesh(tube(0.42, 0.42, 0.16, 20), chrome, [6, high + 1.8, -4.5]),
    words.board(0.8, 0.5, [['ROOM IN BACK', 76], ['no pets. one Clean', 50]], '#fffaf0', '#7a4fd0').translateX(-1.05).translateY(1.7).translateZ(0.03).rotateZ(0.05),
  )
  root.add(...washers)
  return { root, washers, steam: [6, high + 2, -4.5], walls: new Map([[wall, 0x2bb3ac]]) }
}
