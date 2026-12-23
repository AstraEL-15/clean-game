// How each of Ms. Germaphobe's problems looks: what's lying around, who moved in, and what they brought along.
import * as THREE from 'three'
import { createBunnies } from './bunnies.js'
import { popcornShape } from './corncob.js'
import { createGerms } from './germs.js'
import { COLORS, box, group, lumpy, mesh, toon } from './look.js'
import { sign } from './sterile.js'

const each = (colors) => (_, i) => colors[i % colors.length]

// "Welcome to Underbed", which has a library.
function town() {
  const wood = toon(0xc98a4b, { rim: 0.5 })
  const board = sign(560, 330, '#fff3d6', '#4a2a7a', [['UNDERBED', 104], ['POP. 2 4 16 256 LOTS', 48]])
  const welcome = group(
    mesh(new THREE.CylinderGeometry(0.014, 0.017, 0.34, 10), wood, [-0.13, 0.17, 0]),
    mesh(new THREE.CylinderGeometry(0.014, 0.017, 0.34, 10), wood, [0.13, 0.17, 0]),
    mesh(box(0.46, 0.27, 0.03, 0.012, 0.004), wood, [0, 0.37, 0]),
    mesh(new THREE.PlaneGeometry(0.42, 0.235), toon(0xffffff, { map: board, rim: 0 }), [0, 0.37, 0.018], [0, 0, 0], { cast: false }),
  )
  welcome.position.set(-1.42, 0, -0.98)
  welcome.rotation.set(0, 0.35, 0.05)
  const library = group(
    mesh(box(0.3, 0.2, 0.2, 0.012, 0.004), toon(0xff9dbf, { rim: 0.4 }), [0, 0.1, 0]),
    // An open book makes a very good roof.
    ...[-1, 1].map((side) => mesh(box(0.22, 0.026, 0.28, 0.008), toon(0x8c5bd6, { rim: 0.5 }), [side * 0.088, 0.24, 0], [0, 0, -side * 0.62])),
    ...[-1, 1].map((side) => mesh(box(0.2, 0.02, 0.26, 0.006), toon(0xfffdf6), [side * 0.082, 0.222, 0], [0, 0, -side * 0.62])),
    mesh(new THREE.PlaneGeometry(0.2, 0.06), toon(0xffffff, { rim: 0, map: sign(400, 120, '#fffdf6', '#e0345f', [['LIBRARY', 88]]) }), [0, 0.165, 0.103], [0, 0, 0], { cast: false }),
    mesh(new THREE.CircleGeometry(0.042, 20), new THREE.MeshBasicMaterial({ color: 0x3a2260 }), [0, 0.066, 0.102], [0, 0, 0], { cast: false }),
    mesh(new THREE.CircleGeometry(0.02, 16), new THREE.MeshBasicMaterial({ color: 0xffe28a }), [-0.095, 0.08, 0.102], [0, 0, 0], { cast: false }),
    mesh(new THREE.CircleGeometry(0.02, 16), new THREE.MeshBasicMaterial({ color: 0xffe28a }), [0.095, 0.08, 0.102], [0, 0, 0], { cast: false }),
  )
  library.position.set(1.44, 0, -0.94)
  library.rotation.y = -0.4
  library.scale.setScalar(1.25)
  return group(welcome, library)
}

// She brought the beach home.
function beach() {
  const sand = toon(0xf3cf86, { rim: 0.4, grain: 0.5 })
  const pail = toon(0xff5f93, { rim: 0.6 })
  const tower = (x, z, tall) => group(...[
    mesh(lumpy(new THREE.CylinderGeometry(0.07, 0.085, tall, 18), 0.005, 40), sand, [0, tall / 2, 0]),
    ...[0, 1, 2, 3, 4].map((i) => mesh(box(0.032, 0.035, 0.032, 0.006), sand, [Math.cos(i * 1.257) * 0.055, tall + 0.012, Math.sin(i * 1.257) * 0.055], [0, -i * 1.257, 0])),
  ].map((part) => (part.position.x += x, part.position.z += z, part)))
  const castle = group(
    mesh(lumpy(new THREE.SphereGeometry(0.3, 26, 14).scale(1, 0.2, 0.8), 0.012, 14), sand),
    mesh(box(0.26, 0.15, 0.16, 0.02, 0.006), sand, [0, 0.1, 0]),
    tower(-0.15, 0, 0.21), tower(0.15, 0, 0.21), tower(0, -0.07, 0.3),
    mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 6), toon(0xffffff), [0, 0.38, -0.07]),
    mesh(new THREE.CircleGeometry(0.05, 3), toon(0x37b6ff, { rim: 0, side: THREE.DoubleSide }), [0.036, 0.43, -0.07]),
  )
  castle.position.set(-1.5, 0, -0.02)
  castle.rotation.y = 0.3
  const bucket = group(
    mesh(new THREE.CylinderGeometry(0.09, 0.068, 0.15, 24, 1, true), toon(0xff5f93, { rim: 0.6, side: THREE.DoubleSide }), [0, 0.075, 0]),
    mesh(new THREE.CylinderGeometry(0.084, 0.07, 0.11, 20), sand, [0, 0.07, 0]),
    mesh(new THREE.TorusGeometry(0.09, 0.008, 8, 28), pail, [0, 0.15, 0], [Math.PI / 2, 0, 0]),
    mesh(new THREE.TorusGeometry(0.088, 0.005, 6, 20, Math.PI), toon(0xffffff), [0, 0.15, 0], [0.5, 0, 0]),
    mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.22, 8), toon(0xffc21a), [0.03, 0.19, 0.01], [0.2, 0, -0.4]),
    mesh(box(0.05, 0.012, 0.03, 0.005), toon(0xffc21a), [0.074, 0.29, 0.03], [0.2, 0, -0.4]),
  )
  bucket.position.set(1.62, 0, 0.36)
  // A starfish. It wants to go home too.
  const star = group(
    ...Array.from({ length: 5 }, (_, i) => mesh(new THREE.CapsuleGeometry(0.022, 0.06, 4, 10), toon(0xff8c33, { rim: 0.6 }), [Math.cos(i * 1.257) * 0.045, 0.016, Math.sin(i * 1.257) * 0.045], [Math.PI / 2, 0, Math.PI / 2 + i * 1.257])),
    ...[-0.014, 0.014].flatMap((x) => [
      mesh(new THREE.SphereGeometry(0.013, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), [x, 0.043, 0], [0, 0, 0], { cast: false }),
      mesh(new THREE.SphereGeometry(0.007, 8, 6), new THREE.MeshBasicMaterial({ color: COLORS.ink }), [x, 0.053, 0.004], [0, 0, 0], { cast: false }),
    ]),
  )
  star.position.set(0.35, 0, 0.42)
  star.rotation.y = 0.8
  return group(castle, bucket, star)
}

const germy = (root, { width, height }) => createGerms(root, { width, height }, (seat, [x, y]) => seat.position.set(x - width / 2, 0, y - height / 2))

// By the name of the patch.
export const TROUBLE = {
  bunnies: () => ({
    critters: createBunnies, extras: town(),
    bits: {
      fluff: [lumpy(new THREE.IcosahedronGeometry(0.026, 2), 0.008, 90), 110, each([0xc9b8dc, 0xb7a4cf, 0xe2d5ee])],
      carrot: [new THREE.ConeGeometry(0.012, 0.045, 10).rotateX(Math.PI / 2), 60, each([0xff8c33, 0xff7a1a])],
      raisin: [lumpy(new THREE.SphereGeometry(0.012, 10, 8).scale(1.2, 0.8, 1), 0.002, 200), 60, each([0x5a3420, 0x472717])],
    },
  }),
  prints: () => ({ giggle: 340 }),
  splats: () => ({ giggle: 275, critters: germy }),
  skids: () => ({
    extras: beach(),
    bits: {
      clod: [lumpy(new THREE.IcosahedronGeometry(0.024, 2), 0.007, 70), 90, each([0x7a4d2a, 0x8f5f36, 0x66401f])],
      leaf: [lumpy(new THREE.CircleGeometry(0.034, 7).scale(1, 0.6, 1).rotateX(-Math.PI / 2), 0.005, 40), 90, each([0x5fb548, 0xf4a020, 0xe0502f, 0x8fce4a])],
      gravel: [new THREE.IcosahedronGeometry(0.014, 0), 50, each([0x9a96a8, 0xb9b5c6])],
      shell: [new THREE.SphereGeometry(0.022, 14, 8, 0, 6.3, 0, 1.6).scale(1, 0.7, 1.2), 50, each([0xffc9d8, 0xfff3d6, 0xffb48a])],
    },
  }),
  // What a small flame, an old extinguisher and a corn can do together.
  soot: () => ({ giggle: 300, bits: { popcorn: [popcornShape(0.036), 30, each([0xfffaf0, 0xffe9ac, 0xfff3d2])] } }),
  foam: () => ({
    bits: {
      foam: [new THREE.IcosahedronGeometry(0.034, 2).scale(1, 0.7, 1), 150, each([0xf4fcff, 0xffffff, 0xe2f6ff])],
      kernel: [box(0.03, 0.022, 0.036, 0.009), 60, each([0xffd21f, 0xffbe12])],
      popcorn: [popcornShape(0.04), 170, each([0xfffaf0, 0xffe9ac, 0xffffff, 0xfff3d2])],
    },
  }),
}
