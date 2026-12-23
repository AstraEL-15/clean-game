// Three dirty dishes with something on their conscience. One of them drops by the temple every day.
import * as THREE from 'three'
import { DISHES } from './templelines.js'
import { DISH_HABITS, DISH_SIZE, SLATE, TEA, TEMPLE } from './templehouse.js'
import { Someone, turned } from './cast.js'
import { box, group, lumpy, mesh, painting, toon } from './look.js'
import { LOUD } from './sterile.js'
import { createPaths } from './paths.js'
import { createResident } from './resident.js'
import { melt } from './melt.js'

const glaze = (color, more = {}) => toon(color, { rim: 0.8, grain: 0.08, ...more })
const [RIGHT, LEFT] = [0, 1]

// Every one of them has something on it that doesn't belong there. It's gone after a good confession.
function plate() {
  const [white, rim, egg, yolk] = [glaze(0xfdf8ff), glaze(0x6f9be8), toon(0xfff9e6, { rim: 0.3 }), toon(0xffc02e, { rim: 0.6 })]
  const dirt = group(
    mesh(lumpy(new THREE.SphereGeometry(0.1, 18, 12).scale(1.3, 1, 0.16), 0.012, 20), egg, [0.17, 0.62, 0.085]), mesh(new THREE.SphereGeometry(0.045, 14, 10).scale(1, 1, 0.5), yolk, [0.18, 0.62, 0.1]),
    ...[[-0.24, 0.55, 0.03], [-0.2, 0.2, 0.022], [0.22, 0.23, 0.026], [-0.12, 0.7, 0.018]].map(([x, y, r]) => mesh(new THREE.SphereGeometry(r, 10, 8).scale(1, 1, 0.4), toon(0x9a5a2e), [x, y, 0.082])),
  )
  const made = new Someone({
    body: [mesh(turned([[0, 0], [0.3, 0.012], [0.4, 0.045], [0.41, 0.065], [0.3, 0.05], [0, 0.045]], 44).rotateX(Math.PI / 2), white, [0, 0.44, 0]), mesh(new THREE.TorusGeometry(0.345, 0.014, 8, 48), rim, [0, 0.44, 0.058]), dirt],
    eyes: [[-0.1, 0.5, 0.075, 0.08], [0.1, 0.5, 0.075, 0.08]], lid: 0xd6e2ff, mouth: [0.34, 0.075, 0.1],
    shoulders: [0.36, 0.42], skin: glaze(0x6f9be8), thick: 0.026, hand: white, handSize: 0.85, reach: 0.45, hips: [0.1, 0.14], boots: glaze(0x6f9be8),
  })
  return { made, dirt }
}
function mug() {
  const face = painting(1024, 256, (g) => {
    g.fillStyle = '#ff8f5a'
    g.fillRect(0, 0, 1024, 256)
    g.fillStyle = '#fff6e6'
    g.textAlign = 'center'
    g.font = `400 54px ${LOUD}`
    g.fillText("WORLD'S BEST", 256, 200)
    g.font = `400 40px ${LOUD}`
    g.fillText('(allegedly)', 256, 240)
  })
  const dirt = group(
    mesh(new THREE.TorusGeometry(0.248, 0.016, 7, 40).rotateX(Math.PI / 2).scale(1, 1.6, 1), toon(0x6b3f22), [0, 0.6, 0]), ...[-0.4, 0.1, 0.8].map((a, i) => mesh(new THREE.CapsuleGeometry(0.014, 0.08 + i * 0.04, 4, 8), toon(0x6b3f22), [Math.sin(a) * 0.25, 0.54 - i * 0.02, Math.cos(a) * 0.25])),
    mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 16).scale(1.5, 1, 0.5), toon(0xff3b6b), [-0.17, 0.58, 0.19], [0, -0.7, 0.2]), // it isn't his
  )
  const made = new Someone({
    body: [
      mesh(new THREE.CylinderGeometry(0.245, 0.225, 0.54, 36, 1, true, -Math.PI / 2), toon(0xffffff, { map: face, rim: 0.4, side: THREE.DoubleSide }), [0, 0.33, 0]), mesh(new THREE.CylinderGeometry(0.225, 0.2, 0.05, 32), glaze(0xe87842), [0, 0.045, 0]),
      mesh(new THREE.TorusGeometry(0.242, 0.02, 9, 40).rotateX(Math.PI / 2), glaze(0xffb084), [0, 0.6, 0]), mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.01, 30), toon(0x4a2a18), [0, 0.53, 0]),
      mesh(new THREE.TorusGeometry(0.13, 0.034, 10, 26), glaze(0xff8f5a), [0.31, 0.34, 0]), dirt,
    ],
    eyes: [[-0.09, 0.45, 0.215, 0.076], [0.09, 0.45, 0.215, 0.076]], lid: 0xe87842, sleepy: 0.3, mouth: [0.32, 0.246, 0.09],
    shoulders: [0.23, 0.3], skin: glaze(0xffb084), thick: 0.028, hand: glaze(0xffe0c8), handSize: 0.9, reach: 0.44, hips: [0.09, 0.14], boots: glaze(0x7a4a2e),
  })
  return { made, dirt }
}
function pan() {
  const [iron, steel] = [glaze(0x3f3a55, { grain: 0.25 }), glaze(0xc4cede)]
  const dirt = group(...[[-0.2, 0.62, 0.05], [0.14, 0.25, 0.06], [0.25, 0.5, 0.036], [-0.26, 0.36, 0.034], [0.06, 0.7, 0.03]].map(([x, y, r], i) => mesh(lumpy(new THREE.SphereGeometry(r, 14, 10).scale(1.2, 1, 0.35), 0.01, 30), toon(i % 2 ? 0xffc93f : 0x1f1a2c), [x, y, 0.09])))
  const made = new Someone({
    body: [
      mesh(turned([[0, 0], [0.32, 0], [0.36, 0.03], [0.385, 0.13], [0.37, 0.13], [0.34, 0.05], [0, 0.045]], 40).rotateX(Math.PI / 2), iron, [0, 0.44, -0.02]), mesh(new THREE.TorusGeometry(0.375, 0.016, 8, 44), steel, [0, 0.44, 0.11]),
      mesh(box(0.09, 0.46, 0.05, 0.022), glaze(0xd8432f), [0, 1.03, 0.02], [-0.12, 0, 0]), mesh(new THREE.TorusGeometry(0.03, 0.009, 6, 16), steel, [0, 1.24, -0.005]), dirt,
    ],
    eyes: [[-0.1, 0.5, 0.05, 0.085], [0.1, 0.5, 0.05, 0.085]], lid: 0x55506e, mouth: [0.31, 0.045, 0.12, true], brow: toon(0xff8c33),
    shoulders: [0.34, 0.4], skin: iron, thick: 0.03, hand: glaze(0xd8432f), handSize: 1, reach: 0.46, hips: [0.11, 0.14], boots: iron, bootSize: 1.1,
  })
  return { made, dirt }
}

const poses = {
  // Up and down on the spot. It has been a long week.
  waits(body, s, dt, { t, world, noise }) {
    body.hands.forEach((hand, i) => hand.set((i ? 1 : -1) * 0.07, 0.36 + (world.calm ? 0 : Math.sin(t * 7 + i * 2) * 0.012), 0.3))
    if (!world.calm) body.feet[Math.floor(s * 2.4) % 2].y = Math.max(0, Math.sin(s * 2.4 * Math.PI)) * 0.06
    body.smile = -0.2
    body.brow = -1
    body.look.set(SLATE.x - 0.5, 1.4, SLATE.z)
    noise(2.6, () => world.sound.clink())
  },
  tea(body, s, dt, { world, t }) {
    const sip = Math.max(0, Math.sin(s * 0.9)) ** 3
    body.body.position.y -= 0.1
    body.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.14, 0.04, 0.22))
    body.touch(RIGHT, [TEA.x + 0.04, TEA.high + 0.12 + sip * 0.3, TEA.z - 0.34 - sip * 0.42])
    body.hands[LEFT].set(0.2, 0.3, 0.24)
    body.look.set(TEA.x, 0.6 + (world.calm ? 0 : Math.sin(t) * 0.1), TEA.z + 1.1)
    body.happy = sip > 0.5
  },
  confess(body, s, dt, { t, world, noise }) {
    body.hands.forEach((hand, i) => hand.set((i ? 1 : -1) * 0.06, 0.4, 0.3))
    body.smile = -0.5
    body.brow = -1
    body.body.rotation.x = 0.16
    body.body.rotation.z = world.calm ? 0 : Math.sin(t * 2.4) * 0.05
    body.look.set(SLATE.x - 0.4, 0.9, SLATE.z)
    noise(3.4, () => world.sound.mumble())
  },
}

export function createDishes(root) {
  const paths = createPaths(TEMPLE, DISH_SIZE)
  const all = [plate, mug, pan].map((make, i) => {
    const { made, dirt } = make()
    melt(dirt)
    const one = createResident({ who: DISHES[i], body: made, size: 1.05, house: TEMPLE, habits: DISH_HABITS, paths, poses, middle: 0.5, radius: 0.42 })
    root.add(one.root)
    return Object.assign(one, { dirt, clean: false })
  })
  return {
    all,
    today: all[0],
    // Who it is today. They come in dirty, every time.
    show(day) {
      this.today = all[day % all.length]
      for (const one of all) one.root.visible = one === this.today
      this.today.clean = false
      this.today.dirt.visible = true
      this.today.life.settle('waits')
      this.today.jump()
    },
  }
}
