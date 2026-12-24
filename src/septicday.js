// What Auntie Septic looks like while she gets on with her day. When and where is decided in life.js.
import * as THREE from 'three'
import { AUNTIE_SEPTIC } from './septiclines.js'
import { BATH, BURNER, GARDEN, KITCHEN, SEPTIC_HABITS, SEPTIC_SIZE, SLATE, TEA, TEMPLE, TOWER, TREE, WELL } from './templehouse.js'
import { GOLD, V, WOOD, paint } from './templelook.js'
import { box, group, lumpy, mesh, mix, smooth, toon } from './look.js'
import { createPaths } from './paths.js'
import { createResident } from './resident.js'
import { createSeptic } from './oddfolk.js'

const [RIGHT, LEFT] = [0, 1]
const cloth = () => mesh(lumpy(box(0.2, 0.16, 0.03, 0.013), 0.018, 18), toon(0xffffff, { rim: 0.5 }), [0, 0.02, 0.04])
const cup = () => group(mesh(new THREE.CylinderGeometry(0.05, 0.036, 0.07, 18), paint(0xffffff, 0.7)), mesh(new THREE.TorusGeometry(0.05, 0.006, 6, 20).rotateX(Math.PI / 2), paint(0x5a8fe0), [0, 0.035, 0]))
// One leaf a year. You want something precise for that.
function scissors() {
  const steel = paint(0xd6deee, 0.9)
  const half = (side) => {
    const one = group(mesh(box(0.012, 0.16, 0.02, 0.005), steel, [0, 0.1, 0]), mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 18), paint(0xff7db0), [side * 0.02, -0.02, 0]))
    one.rotation.z = side * 0.2
    return one
  }
  const made = group(half(-1), half(1))
  made.rotation.x = 0.9
  return made
}
const rake = () => group(
  mesh(new THREE.CapsuleGeometry(0.014, 0.95, 5, 10), paint(WOOD), [0, -0.12, 0.1], [0.55, 0, 0]), mesh(box(0.3, 0.03, 0.03, 0.012), paint(WOOD), [0, -0.53, -0.14]),
  ...Array.from({ length: 5 }, (_, i) => mesh(new THREE.CapsuleGeometry(0.007, 0.05, 3, 6), paint(WOOD), [(i - 2) * 0.062, -0.565, -0.14])),
)
const ladle = () => group(mesh(new THREE.CapsuleGeometry(0.011, 0.34, 5, 10), paint(0xd6deee, 0.9), [0, -0.1, 0.04], [0.25, 0, 0]), mesh(new THREE.SphereGeometry(0.05, 16, 10, 0, 6.283, 1.57, 1.57), toon(0xd6deee, { rim: 0.9, side: THREE.DoubleSide }), [0, -0.27, 0]))
const coin = () => mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.009, 20).rotateX(Math.PI / 2), paint(GOLD, 0.9), [0, 0.07, 0.03])

export function createSepticDay({ world, particles, sound, toe }) {
  const snip = scissors()
  return createResident({
    who: AUNTIE_SEPTIC, body: createSeptic(), size: 1.3, house: TEMPLE, habits: SEPTIC_HABITS, paths: createPaths(TEMPLE, SEPTIC_SIZE), middle: 0.62, radius: 0.46,
    holds: { rake: { [RIGHT]: rake() }, cook: { [RIGHT]: ladle() }, tea: { [RIGHT]: cup() }, polish: { [RIGHT]: cloth() }, trim: { [RIGHT]: snip }, wish: { [RIGHT]: coin() }, incense: { [RIGHT]: mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.3, 6), paint(WOOD), [0, 0.1, 0.05], [0.5, 0, 0]) } },
    snores: () => sound.snore({ loud: 0.7, pitch: 1.35 }),
    poses: {
      tea(body, s, dt, { noise }) {
        const sip = Math.max(0, Math.sin(s * 0.8)) ** 4
        body.body.position.y -= 0.1
        body.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.15, 0.05, 0.22))
        body.touch(RIGHT, [TEA.x - 0.05, TEA.high + 0.09 + sip * 0.38, TEA.z + 0.36 + sip * 0.28])
        body.hands[LEFT].set(0.16, 0.34, 0.27)
        body.look.set(TEA.x, mix(0.9, 0.6, sip), TEA.z - 1)
        body.sleep = sip > 0.4 ? 0.8 : 0.34
        noise(4.6, () => sound.slurp())
      },
      // Not one single thought. Except for the dumplings.
      meditate(body, s, dt, { t, noise }) {
        body.hands.forEach((hand, i) => hand.set((i ? 1 : -1) * 0.37, 0.4 + (world.calm ? 0 : Math.sin(t * 1.3) * 0.015), 0.2))
        body.feet.forEach((foot, i) => foot.set((i ? -1 : 1) * 0.1, 0.09, 0.15))
        body.sleep = 0.86
        body.halo.rotation.z = 0.1 + (world.calm ? 0 : Math.sin(t * 1.3) * 0.08)
        noise(5.5, () => sound.om())
      },
      polish(body, s, dt, { noise }) {
        const rub = world.calm ? 0 : Math.sin(s * 9) * 0.07
        body.touch(RIGHT, [toe.x + rub, toe.y + 0.05, toe.z + 0.16])
        body.touch(LEFT, [toe.x - 0.3, toe.y - 0.1, toe.z + 0.2])
        body.body.rotation.x = 0.1
        body.look.copy(toe)
        noise(1.1, () => (sound.squeaky(), particles.stars(V(toe.x, toe.y + 0.12, toe.z + 0.12), 1, 0.15)))
      },
      // Everybody's gravy, in one ear.
      listen(body, s, dt, { t }) {
        body.hands[RIGHT].set(-0.3, 0.66, 0.12)
        body.hands[LEFT].set(0.12, 0.42, 0.3)
        body.body.rotation.z = -0.13
        body.sleep = 0.6
        body.look.set(SLATE.x - 0.5, 1.2, SLATE.z)
        if (s % 5 > 4.2 && !world.calm) body.body.rotation.x = Math.sin((s % 5 - 4.2) * 12) * 0.09 // she nods. She has done worse
        body.lift = Math.sin(t * 0.8) > 0.7 ? 0.8 : 0
      },
      trim(body, s, dt, { noise }) {
        const near = smooth(0.4, 3.4, s % 5) * (1 - smooth(3.7, 4.2, s % 5))
        const cut = s % 5 > 3.4 && s % 5 < 3.6
        body.touch(RIGHT, [mix(TREE.x + 0.62, TREE.x + 0.3, near), TREE.high + 0.5, mix(TREE.z + 0.4, TREE.z + 0.18, near)])
        body.hands[LEFT].set(0.24, 0.46, 0.24)
        snip.children.forEach((half, i) => (half.rotation.z = (i ? 1 : -1) * (cut ? 0.02 : 0.2 + near * 0.12)))
        body.look.set(TREE.x + 0.1, TREE.high + 0.55, TREE.z)
        body.brow = near
        if (cut) noise(3, () => sound.tick())
      },
      incense(body, s, dt, { t }) {
        body.touch(RIGHT, [BURNER.x, BURNER.high + 0.12 + (world.calm ? 0 : Math.sin(t * 2) * 0.03), BURNER.z + 0.42])
        body.hands[LEFT].set(0.22 + (world.calm ? 0 : Math.sin(t * 6) * 0.07), 0.55, 0.26) // to her, a little, please
        body.sleep = 0.62
        body.look.set(BURNER.x, 1, BURNER.z)
      },
      // One long line, and then a good look at it.
      rake(body, s, dt, { noise }) {
        const pull = world.calm ? 0.5 : 0.5 + 0.5 * Math.sin(s * 1.1)
        body.hands[RIGHT].set(-0.12, 0.62, mix(0.46, 0.2, pull))
        body.hands[LEFT].set(0.1, 0.46, mix(0.42, 0.18, pull))
        body.body.rotation.x = mix(0.14, -0.04, pull)
        body.sleep = 0.4
        body.look.set(GARDEN.sand.x, 0, GARDEN.sand.z)
        if (Math.cos(s * 1.1) < -0.5) noise(5.6, () => sound.swish())
      },
      // Only her toes. She floats up, and lets them hang over the edge.
      soak(body, s, dt, { t }) {
        body.body.position.y += 0.02
        body.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.1, 0.05 + (world.calm ? 0 : Math.sin(t * 2.4 + i * 3) * 0.05), 0.3))
        body.hands.forEach((hand, i) => hand.set((i ? 1 : -1) * 0.3, 0.36, 0.02))
        body.sleep = 0.8
        body.look.set(BATH.tub.x, 1, BATH.tub.z)
      },
      cook(body, s, dt, { t, noise }) {
        const a = world.calm ? 0 : t * 2.6
        body.touch(RIGHT, [KITCHEN.pot.x + Math.cos(a) * 0.09, KITCHEN.counter + 0.68, KITCHEN.pot.z + 0.14 + Math.sin(a) * 0.09])
        body.hands[LEFT].set(0.26, 0.42, 0.2)
        body.look.set(KITCHEN.pot.x, 1.1, KITCHEN.pot.z)
        body.sleep = 0.3
        noise(3.4, () => sound.clink())
      },
      // "Hello, up there!" And then a hand behind the ear.
      echo(body, s) {
        const calls = s % 6 < 1.8
        body.hands[LEFT].set(calls ? 0.12 : 0.3, calls ? 0.5 : 0.66, calls ? 0.34 : 0.1)
        body.hands[RIGHT].set(calls ? -0.12 : -0.2, calls ? 0.5 : 0.36, calls ? 0.34 : 0.22)
        body.open = calls ? 0.5 + 0.4 * Math.sin(s * 9) : body.open
        body.body.rotation.x = -0.12
        body.look.set(TOWER.bell.x, 6, TOWER.bell.z)
      },
      wish(body, s, dt, { noise }) {
        const toss = smooth(1.4, 2, s % 5)
        body.hands[RIGHT].set(-0.1, mix(0.5, 0.72, Math.sin(toss * Math.PI)), mix(0.3, 0.5, toss))
        body.hands[LEFT].set(0.1, 0.45, 0.3)
        body.sleep = s % 5 < 1.4 ? 1 : 0.3
        body.look.set(WELL.x, WELL.rim, WELL.z)
        if (s % 5 > 1.9) noise(4, () => sound.plink())
      },
    },
  })
}
