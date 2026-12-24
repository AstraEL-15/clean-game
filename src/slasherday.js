// What Mr. Slasher looks like while he gets on with his day. When and where is decided in life.js.
import * as THREE from 'three'
import { LID, POND, SLASHER_HABITS, SLASHER_SIZE, STUMP, TREE, YARD } from './slasheryard.js'
import { MR_SLASHER } from './slasherlines.js'
import { box, group, lumpy, mesh, smooth, toon } from './look.js'
import { createPaths } from './paths.js'
import { createResident } from './resident.js'
import { createSlasher } from './oddfolk.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const [RIGHT, LEFT] = [0, 1]
const paint = (color, rim = 0.5, grain = 0.3) => toon(color, { rim, grain })
const ball = (r, x = 1, y = 1, z = 1) => new THREE.SphereGeometry(r, 18, 12).scale(x, y, z)

// A hat for a chimney, so far.
const knitting = () => group(
  ...[-1, 1].map((side) => mesh(new THREE.CapsuleGeometry(0.009, 0.42, 4, 8), paint(0xe8c493), [0.14 + side * 0.07, 0.07, 0.06], [0.5, 0, side * 0.75])),
  ...Array.from({ length: 5 }, (_, i) => mesh(lumpy(new THREE.TorusGeometry(0.115 - i * 0.004, 0.032, 8, 22).rotateX(Math.PI / 2), 0.006, 22), paint(i % 2 ? 0xfff3d6 : 0xff5f93, 0.5, 0.7), [0.14, -0.03 - i * 0.055, 0.08])),
)
const mug = () => group(mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.12, 20), paint(0xffffff, 0.7)), mesh(new THREE.TorusGeometry(0.035, 0.011, 7, 16), paint(0xffffff, 0.7), [0.085, 0, 0]), mesh(box(0.05, 0.045, 0.012, 0.01), paint(0xff5f93), [0, 0, 0.066]))
const loaf = () => mesh(lumpy(box(0.17, 0.12, 0.24, 0.05), 0.012, 14), paint(0xd9954a, 0.4, 0.6), [0, 0.03, 0.07])
// The biggest scissors in town. They're for ONE thread.
export function createShears() {
  const [steel, red] = [paint(0xd6deee, 1, 0.1), paint(0xe0304a, 0.8)]
  const half = (side) => {
    const blade = new THREE.Shape()
    ;[[-0.045, 0], [0.045, 0], [0.05, 0.4], [side * 0.05, 0.95]].forEach(([x, y], i) => blade[i ? 'lineTo' : 'moveTo'](x, y))
    const one = group(mesh(new THREE.ExtrudeGeometry(blade, { depth: 0.014, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 }), steel, [0, 0, side * 0.012]), mesh(new THREE.TorusGeometry(0.12, 0.03, 9, 26).scale(0.8, 1.2, 1), red, [side * -0.11, -0.2, 0]), mesh(new THREE.CapsuleGeometry(0.026, 0.1, 4, 8), red, [side * -0.03, -0.05, 0], [0, 0, side * -0.5]))
    return one
  }
  const [a, b] = [half(-1), half(1)]
  const root = group(a, b, mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.07, 14).rotateX(Math.PI / 2), paint(0xffc93f, 0.8)))
  return { root, open: (k) => ((a.rotation.z = 0.36 * k), (b.rotation.z = -0.36 * k)) }
}

export function createSlasherDay({ world, particles, sound }) {
  const body = createSlasher()
  const shears = createShears()
  shears.root.visible = false
  body.add(shears.root)
  // What the last ripe one does.
  const red = toon(0xf0402f, { rim: 0.9, grain: 0.1 })
  const pulp = group(
    mesh(lumpy(ball(0.27, 1, 0.92, 0.34), 0.035, 13), red, [0, 0, 0]), ...Array.from({ length: 7 }, (_, i) => mesh(lumpy(ball(0.07 + (i % 3) * 0.025, 1, 1.3, 0.45), 0.012, 20), red, [Math.cos(i * 0.9) * 0.28, Math.sin(i * 0.9) * 0.26, -0.06], [0, 0, i * 0.9])),
    ...Array.from({ length: 9 }, (_, i) => mesh(ball(0.02, 1, 1.4, 0.5), toon(0xffe27a, { rim: 0.6 }), [Math.cos(i * 2.4) * 0.04 * Math.sqrt(i + 1) * 1.6, Math.sin(i * 2.4) * 0.04 * Math.sqrt(i + 1) * 1.5, 0.085])), ...Array.from({ length: 5 }, (_, i) => mesh(new THREE.ConeGeometry(0.035, 0.16, 4).scale(1, 1, 0.3).translate(0, 0.07, 0), paint(0x4fae5a), [0.05, 0.16, 0.07], [0.6, 0, i * 1.257])),
  )
  pulp.position.set(0, 1.46, 0.37)
  pulp.visible = false
  body.body.add(pulp)

  const resident = createResident({
    who: MR_SLASHER, body, size: 1, house: YARD, habits: SLASHER_HABITS, paths: createPaths(YARD, SLASHER_SIZE), middle: 1.1, radius: 0.62, stride: 0.62,
    holds: { knit: { [RIGHT]: knitting() }, ducks: { [LEFT]: loaf() }, coffee: { [RIGHT]: mug() } },
    snores: () => sound.snore({ pitch: 0.72 }),
    poses: {
      knit(one, s, dt, { t, noise }) {
        const click = world.calm ? 0 : Math.sin(s * 11) * 0.02
        one.body.position.set(0, STUMP.high + 0.02, -0.52)
        one.body.rotation.x = 0.06
        one.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.27, 0, 0.12))
        one.hands[RIGHT].set(-0.16, 1.16 + click, 0.2)
        one.hands[LEFT].set(0.16, 1.16 - click, 0.2)
        one.look.set(0, 0.7, 0.7).applyAxisAngle(V(0, 1, 0), one.rotation.y).add(one.position)
        one.brow = Math.sin(t * 0.7) > 0.8 ? 0.6 : 0
        noise(1.5, () => sound.tick())
      },
      // Low ones only. He promised.
      sing(one, s, dt, { t, noise, loud }) {
        const sway = world.calm ? 0 : Math.sin(t * 1.5)
        one.body.rotation.z = sway * 0.07
        one.hands[RIGHT].set(-0.12, 1.28, 0.42)
        one.hands[LEFT].set(0.62 + sway * 0.05, 1.42, 0.42)
        one.sleep = 0.72
        one.lift = 0.6 + sway * 0.3
        noise(5.2, () => sound.croon())
        if (loud && !world.calm && Math.random() < dt * 1.2) particles.notes(V(one.position.x, 1.7, one.position.z), V(-0.3, 0.5, 0), 1)
      },
      ducks(one, s, dt, { noise }) {
        const toss = Math.max(0, Math.sin(s * 1.9)) ** 3
        one.body.position.y -= 0.2
        one.body.rotation.x = 0.2
        one.hands[RIGHT].set(-0.28, 0.86 + toss * 0.25, 0.5 + toss * 0.24)
        one.hands[LEFT].set(0.3, 0.92, 0.42)
        one.look.set(POND.x, 0.4, POND.z)
        noise(2.7, () => sound.quack())
      },
      // As far around as they go.
      hug(one, s, dt, { t, noise }) {
        const pat = world.calm ? 0 : Math.max(0, Math.sin(s * 4)) * 0.05
        one.body.position.z += 0.05
        one.body.rotation.x = 0.07
        one.touch(RIGHT, [TREE.x + 0.86, 1.62 + pat, TREE.z + 0.86])
        one.touch(LEFT, [TREE.x - 0.86, 1.5 - pat, TREE.z + 0.86])
        one.sleep = 0.88
        one.body.rotation.z = 0.05 + (world.calm ? 0 : Math.sin(t * 1.1) * 0.02)
        noise(6, () => particles.hearts(V(TREE.x, 2.3, TREE.z + 1.5), 2))
      },
      coffee(one, s, dt, { noise }) {
        const sip = smooth(1.8, 2.8, s % 6) * (1 - smooth(4, 4.6, s % 6))
        one.hands[RIGHT].set(-0.3 + sip * 0.22, 1.02 + sip * 0.62, 0.46 - sip * 0.02)
        one.hands[LEFT].set(0.5, 0.66, 0.16)
        one.sleep = sip > 0.5 ? 0.8 : 0.08
        one.look.set(LID.x, 1.6, LID.z)
        if (sip > 0.5) noise(5, () => sound.slurp())
      },
    },
  })
  return Object.assign(resident, { shears, pulp })
}
