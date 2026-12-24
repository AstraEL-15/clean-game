// Trunky Dory: three hundred years old, with four crooked cabins in his arms. The same tree at the end of the street as in the yard.
import * as THREE from 'three'
import { box, group, lumpy, mesh, toon } from './look.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
export const tube = (top, bottom, tall, sides = 14) => new THREE.CylinderGeometry(top, bottom, tall, sides)
const flat = { cast: false }
export const BARK = 0x7a5568
export const DARK = 0x3d2f55
export const LOG = 0x9a6a50
export const PINK = 0xff9dc8
export const GLOW = 0xffd98a

// Where they hang, seen from the middle of the trunk. at: the middle of the floor. The front looks south.
export const CABINS = {
  den: { at: [-3.1, 3.2, 0.9], wide: 2.8, deep: 2.3, tall: 1.75, lean: 0.05, roof: 0x5a3f7c },
  kitchen: { at: [3.2, 4.2, 0.75], wide: 2.6, deep: 2.2, tall: 1.6, lean: -0.06, roof: 0x3f5a7c },
  bedroom: { at: [-2.45, 6.5, 0.35], wide: 2.4, deep: 2, tall: 1.5, lean: -0.07, roof: 0x3f7c6a },
  stage: { at: [1.85, 7.85, 0.5], wide: 2.5, deep: 2, tall: 1.5, lean: 0.06, roof: 0x7c3f5a },
}

export const branch = (points, thick) => {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => V(...point)))
  const made = new THREE.TubeGeometry(curve, 14, 1, 9)
  const p = made.attributes.position
  for (let i = 0; i <= 14; i++) {
    const middle = curve.getPointAt(i / 14)
    const wide = thick * (1 - (i / 14) * 0.55)
    for (let j = 0; j <= 9; j++) {
      const n = i * 10 + j
      p.setXYZ(n, middle.x + (p.getX(n) - middle.x) * wide, middle.y + (p.getY(n) - middle.y) * wide, middle.z + (p.getZ(n) - middle.z) * wide)
    }
  }
  return lumpy(made, 0.03, 4)
}

// Looks like trouble. Look at the curtains, though.
function cabin({ at: [x, y, z], wide, deep, tall, lean, roof }) {
  const [log, dark, pink] = [toon(LOG, { grain: 0.6, rim: 0.35 }), toon(DARK, { grain: 0.4, rim: 0.3 }), toon(PINK, { rim: 0.5, grain: 0.2 })]
  const rows = Math.round(tall / 0.26)
  const thick = tall / rows
  const lit = new THREE.MeshBasicMaterial({ color: GLOW })
  const slope = (side) => mesh(lumpy(box(wide * 0.66, 0.13, deep + 0.55, 0.05, 0, 2), 0.022, 4), toon(roof, { grain: 0.7, rim: 0.4 }), [side * wide * 0.27, tall + wide * 0.17, 0], [0, 0, -side * 0.6])
  const gable = new THREE.Shape()
  gable.moveTo(-wide / 2, 0)
  gable.lineTo(wide / 2, 0)
  gable.lineTo(0, wide * 0.35)
  const window = (wx) => group(
    mesh(new THREE.CircleGeometry(0.29, 26), lit, [wx, tall * 0.52, deep / 2 + 0.09], [0, 0, 0], flat), mesh(new THREE.TorusGeometry(0.3, 0.05, 8, 26), dark, [wx, tall * 0.52, deep / 2 + 0.09]),
    mesh(box(0.56, 0.035, 0.05, 0.012), dark, [wx, tall * 0.52, deep / 2 + 0.11]), mesh(box(0.035, 0.56, 0.05, 0.012), dark, [wx, tall * 0.52, deep / 2 + 0.11]),
    ...[-1, 1].map((side) => mesh(lumpy(box(0.17, 0.5, 0.06, 0.03), 0.012, 14), pink, [wx + side * 0.23, tall * 0.54, deep / 2 + 0.13], [0, 0, side * 0.16])), mesh(box(0.66, 0.1, 0.07, 0.03), pink, [wx, tall * 0.52 + 0.3, deep / 2 + 0.13]),
    // One flower each. He waters them at night, so nobody sees.
    mesh(box(0.6, 0.13, 0.15, 0.03), log, [wx, tall * 0.52 - 0.42, deep / 2 + 0.16]), ...[-0.17, 0, 0.17].map((dx, i) => mesh(new THREE.SphereGeometry(0.066, 10, 8), toon([0xff5f93, 0xffd84a, 0xffffff][i], { rim: 0.6 }), [wx + dx, tall * 0.52 - 0.31, deep / 2 + 0.17])),
  )
  const made = group(
    mesh(box(wide - 0.12, tall, deep - 0.12, 0.03), dark, [0, tall / 2, 0]), mesh(lumpy(box(wide + 0.5, 0.14, deep + 0.7, 0.04, 0, 2), 0.02, 5), log, [0, -0.05, 0.1]),
    ...Array.from({ length: rows }, (_, i) => mesh(lumpy(tube(thick * 0.54, thick * 0.54, wide + 0.22 + (i % 2) * 0.1, 10).rotateZ(Math.PI / 2), 0.012, 6), log, [0, (i + 0.5) * thick, deep / 2])),
    ...Array.from({ length: rows }, (_, i) => [-1, 1].map((side) => mesh(lumpy(tube(thick * 0.52, thick * 0.52, deep + 0.16, 10).rotateX(Math.PI / 2), 0.012, 6), log, [side * (wide / 2 - 0.02), (i + 0.5) * thick, 0]))).flat(),
    mesh(new THREE.ShapeGeometry(gable), toon(LOG, { grain: 0.6, rim: 0.2, side: THREE.DoubleSide }), [0, tall - 0.02, deep / 2 + 0.02]), slope(-1), slope(1), mesh(lumpy(tube(0.07, 0.07, deep + 0.6, 10).rotateX(Math.PI / 2), 0.015, 5), dark, [0, tall + wide * 0.355, 0]),
    window(-wide * 0.24), window(wide * 0.24),
    // A railing, so nobody falls off. Everybody falls off.
    ...Array.from({ length: 5 }, (_, i) => mesh(tube(0.028, 0.028, 0.34, 7), log, [(i - 2) * wide * 0.24, 0.12, deep / 2 + 0.42])), mesh(tube(0.03, 0.03, wide + 0.4, 7).rotateZ(Math.PI / 2), log, [0, 0.3, deep / 2 + 0.42]),
  )
  made.position.set(x, y, z)
  made.rotation.z = lean
  return made
}

// A ladder made of whatever was around.
function ladder(from, to) {
  const wood = toon(0xc98f55, { grain: 0.5, rim: 0.3 })
  const [a, b] = [V(...from), V(...to)]
  const long = a.distanceTo(b)
  const count = Math.round(long / 0.32)
  const made = group(...[-1, 1].map((side) => mesh(tube(0.03, 0.03, long, 7), wood, [side * 0.21, long / 2, 0])), ...Array.from({ length: count }, (_, i) => mesh(tube(0.024, 0.024, 0.46, 7).rotateZ(Math.PI / 2 + Math.sin(i * 7) * 0.09), wood, [0, (i + 0.5) * (long / count), 0])))
  made.position.copy(a)
  made.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())
  return made
}

// Everything stays exactly where it is, so it can all be one piece.
export function createSlasherTree() {
  const bark = toon(BARK, { grain: 0.75, rim: 0.3 })
  const outline = [[1.85, 0], [1.45, 0.22], [1.2, 0.7], [1.05, 1.5], [1, 3], [0.94, 5], [0.86, 7], [0.7, 9], [0.42, 11], [0, 11.6]]
  const trunk = lumpy(new THREE.LatheGeometry(outline.map(([x, y]) => new THREE.Vector2(x, y)), 26), 0.07, 2.2)
  const roots = Array.from({ length: 7 }, (_, i) => {
    const a = i * 0.9 + 0.35
    const far = 1.9 + (i % 3) * 0.35
    return mesh(branch([[Math.cos(a) * 0.7, 0.6, Math.sin(a) * 0.7], [Math.cos(a) * 1.35, 0.2, Math.sin(a) * 1.35], [Math.cos(a) * far, -0.06, Math.sin(a) * far]], 0.3), bark)
  })
  // One arm under every cabin.
  const arms = Object.values(CABINS).flatMap(({ at: [x, y, z], wide }) => [
    mesh(branch([[Math.sign(x) * 0.5, y - 1.5, 0], [x * 0.55, y - 0.75, z * 0.6], [x * 1.02, y - 0.16, z]], 0.42), bark),
    mesh(branch([[Math.sign(x) * 0.5, y - 0.6, -0.2], [x * 0.6, y - 0.3, -0.1], [x + Math.sign(x) * wide * 0.2, y - 0.12, z - 0.7]], 0.26), bark),
  ])
  const tones = [0x5a7f6a, 0x4a6f66, 0x6c9270, 0x7a6f9c]
  const leaves = [
    [0, 11.4, -0.4, 2.7], [-2.6, 10.4, -1, 2.1], [2.9, 11, -0.9, 2.1], [-4.3, 9, -1.4, 1.6], [4.7, 8.5, -1.2, 1.7], [0.4, 9.4, -2.6, 2.6], [-4.9, 5.7, -1.4, 1.2], [5.1, 6.6, -1.5, 1.15], [-1.3, 13, -0.9, 1.8], [1.9, 12.9, -1.1, 1.6],
  ].flatMap(([x, y, z, r], i) => [
    mesh(lumpy(new THREE.SphereGeometry(r, 22, 16).scale(1, 0.78, 1), 0.12, 2.6 / Math.sqrt(r)), toon(tones[i % 4], { grain: 0.8, rim: 0.35 }), [x, y, z]),
    // And curls all over it, so it isn't a green potato.
    ...Array.from({ length: 13 }, (_, n) => {
      const [a, up] = [n * 2.4 + i, -0.55 + (n / 12) * 1.45]
      const far = Math.sqrt(Math.max(0.05, 1 - up * up)) * r * 0.9
      return mesh(lumpy(new THREE.SphereGeometry(r * (0.3 + (n % 3) * 0.05), 12, 9), r * 0.03, 5 / r), toon(tones[(i + n) % 4], { grain: 0.8, rim: 0.45 }), [x + Math.cos(a) * far, y + up * r * 0.72, z + Math.sin(a) * far])
    }),
  ])
  const lamps = [[-1.45, 3, 1.95], [1.7, 3.6, 1.7], [-1.1, 5.9, 1.4], [3.4, 7.4, 1.6]].flatMap(([x, y, z], i) => [
    mesh(tube(0.012, 0.012, 0.6, 5), toon(DARK), [x, y + 0.42, z]), mesh(tube(0.13, 0.1, 0.22, 10), new THREE.MeshBasicMaterial({ color: [0xffd26a, 0xffb0d0, 0xffd26a, 0xb8f0c0][i] }), [x, y, z], [0, 0, 0], flat), mesh(new THREE.ConeGeometry(0.17, 0.12, 10), toon(DARK), [x, y + 0.16, z]), mesh(tube(0.1, 0.12, 0.03, 10), toon(DARK), [x, y - 0.12, z]),
  ])
  return group(
    mesh(trunk, bark), ...roots, ...arms, ...leaves, ...Object.values(CABINS).map(cabin), ...lamps,
    ladder([-1.35, 3.5, 1.55], [-1.5, 6.4, 1.2]), ladder([1.35, 3.1, 1.25], [1.72, 4.25, 1.35]), ladder([1.05, 5.5, 1.15], [0.75, 7.8, 1.1]),
    // The scarf he is knitting for him. It goes around four times by now.
    ...Array.from({ length: 5 }, (_, i) => mesh(lumpy(new THREE.TorusGeometry(1.03 - i * 0.012, 0.12, 9, 34).rotateX(Math.PI / 2).scale(1, 1.15, 1), 0.02, 9), toon([0xff5f93, 0xfff3d6, 0x8c5bd6, 0xfff3d6, 0xff5f93][i], { grain: 0.7, rim: 0.4 }), [0, 3 + i * 0.22, 0], [0.05, 0, 0.04])),
    // His chimney smokes cocoa.
    mesh(lumpy(tube(0.17, 0.2, 0.9, 10), 0.02, 9), toon(0x8b7b8f, { grain: 0.6 }), [4.05, 6.35, 0.5]),
  )
}

// Everything on the ground that says KEEP OUT, and means "please come in".
export const skull = () => { // it's an egg. It says EGG on the back
  const [bone, dark] = [toon(0xf4efe6, { rim: 0.5 }), new THREE.MeshBasicMaterial({ color: DARK })]
  return group(mesh(new THREE.SphereGeometry(0.17, 18, 14).scale(1, 1.12, 1), bone), ...[-1, 1].map((side) => mesh(new THREE.SphereGeometry(0.045, 10, 8).scale(1, 1.2, 0.4), dark, [side * 0.062, 0.03, 0.15], [0, 0, 0], flat)), mesh(box(0.1, 0.02, 0.02, 0.005), dark, [0, -0.075, 0.15], [0, 0, 0], flat))
}
