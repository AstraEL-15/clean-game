// Scene two: the best summer anybody ever had. One bucket, one rag, one sign.
import * as THREE from 'three'
import { outdoors } from './daylight.js'
import { LITTLE_CLEAN, SMUDGE } from './story.js'
import { ball, createCleanKid, createSmudge, foam } from './cast.js'
import { Rag } from './clean.js'
import { COLORS, GooglyEye, box, group, mesh, mix, painting, toon } from './look.js'
import { Heap, bump, createSign, createStage, dice, eased, film, springy } from './stage.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

export const stripes = (a, b, count) => {
  const made = painting(512, 64, (g) => {
    for (let i = 0; i < count; i++) {
      g.fillStyle = i % 2 ? a : b
      g.fillRect((i * 512) / count, 0, 512 / count + 1, 64)
    }
  })
  made.wrapS = THREE.RepeatWrapping
  return made
}

export function createBucket() {
  const tin = toon(0x37b6ff, { rim: 0.6, side: THREE.DoubleSide })
  const suds = foam()
  const roll = dice(9)
  return group(
    mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 30, 1, true), tin, [0, 0.15, 0]),
    mesh(new THREE.CircleGeometry(0.15, 26).rotateX(-Math.PI / 2), tin, [0, 0.01, 0]),
    mesh(new THREE.TorusGeometry(0.2, 0.016, 10, 30).rotateX(Math.PI / 2), tin, [0, 0.3, 0]),
    mesh(new THREE.TorusGeometry(0.2, 0.011, 8, 26, Math.PI), toon(COLORS.chrome), [0, 0.3, 0], [0.9, 0, 0]),
    ...Array.from({ length: 13 }, (_, i) => mesh(ball(roll(0.05, 0.085)), suds, [Math.cos(i * 2.4) * Math.sqrt(i / 13) * 0.16, 0.29 + roll(0, 0.05), Math.sin(i * 2.4) * Math.sqrt(i / 13) * 0.16])),
  )
}

// Their first customer. Nobody told the snail there would be a wait.
export function createSnail() {
  const skin = toon(0xffb38a, { rim: 0.4 })
  const shell = toon(0xff9dc2, { rim: 0.5, grain: 0.3 })
  const swirl = toon(0xfff3d6, { rim: 0.3 })
  const root = group(
    mesh(new THREE.CapsuleGeometry(0.17, 1.0, 8, 22), skin, [0.08, 0.14, 0], [0, 0, Math.PI / 2]),
    mesh(new THREE.CapsuleGeometry(0.14, 0.36, 8, 20), skin, [0.62, 0.36, 0], [0, 0, -0.2]),
    mesh(ball(0.5, 1, 1, 0.72), shell, [-0.12, 0.62, 0]),
    ...[0.36, 0.235, 0.12].map((r, i) => mesh(new THREE.TorusGeometry(r, 0.035, 10, 34, i ? 6.283 : 5.4), swirl, [-0.12 + i * 0.015, 0.62, 0.25 + i * 0.055], [0, 0, 0.5])),
  )
  const eyes = [-1, 1].map((side) => {
    const eye = new GooglyEye(0.1, 0xff9a6b)
    eye.position.set(0.68, 0.86, side * 0.1 + 0.08)
    root.add(mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.3, 10), skin, [0.67, 0.7, side * 0.09 + 0.05]), eye)
    return eye
  })
  const mouth = mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 20, Math.PI), new THREE.MeshBasicMaterial({ color: 0x2b1745 }), [0.66, 0.42, 0.135], [0, 0.35, Math.PI], { cast: false })
  root.add(mouth)
  const roll = dice(21)
  const mud = new Heap(54, ball(1, 1, 1, 0.5), toon(0x6b4128, { grain: 0.7, rim: 0.1 }))
  const spots = Array.from({ length: 54 }, () => {
    const a = roll(0, 6.283)
    const r = Math.sqrt(roll()) * 0.47
    return [-0.12 + Math.cos(a) * r, 0.62 + Math.sin(a) * r, Math.sqrt(Math.max(0, 0.25 - r * r)) * 0.72 + 0.03, roll(0.07, 0.13)]
  }).sort((a, b) => a[0] - b[0])
  root.add(mud)
  return {
    root,
    look: V(0, 1, 3),
    // How much of the mud is off, from 0 to 1. It goes from one side to the other.
    clean: (k) => spots.forEach(([x, y, z, r], i) => mud.put(i, x, y, z, r * (1 - eased(k * 1.2, i / 54, i / 54 + 0.12)))),
    update(dt) {
      for (const eye of eyes) eye.update(dt, this.look)
      Object.assign(eyes[1], { nextBlink: eyes[0].nextBlink, blink: eyes[0].blink })
    },
  }
}

// Rolling hills, clouds and more grass than anyone could count.
export function countryside(add, { grass = 0x7fd957, far = 0x5cc46a, seed = 3, clear = () => false } = {}) {
  const lawn = toon(grass, { grain: 0.25, rim: 0 })
  add(mesh(new THREE.CircleGeometry(46, 60).rotateX(-Math.PI / 2), lawn, [0, 0, 0], [0, 0, 0], { cast: false }))
  for (const [x, z, r, h, color] of [[-13, -20, 12, 3.4, far], [9, -23, 15, 4.4, far], [24, -14, 12, 3, grass], [-27, -10, 11, 3, grass]]) {
    add(mesh(new THREE.SphereGeometry(1, 40, 20).scale(r, h, r * 0.6), toon(color, { grain: 0.25, rim: 0.2 }), [x, -0.3, z], [0, 0, 0], { cast: false }))
  }
  const roll = dice(seed)
  const blades = new Heap(620, new THREE.ConeGeometry(0.02, 0.17, 4).translate(0, 0.08, 0), toon(0x57bd45, { rim: 0 }), { cast: false })
  for (let i = 0; i < 620; i++) {
    let x
    let z
    do {
      x = roll(-9, 9)
      z = roll(-6.5, 4)
    } while (clear(x, z))
    blades.put(i, x, 0, z, roll(0.6, 1.3), [roll(-0.3, 0.3), roll(0, 3), roll(-0.3, 0.3)])
  }
  add(blades)
  const clouds = new Heap(40, ball(1), outdoors(new THREE.MeshBasicMaterial({ color: 0xffffff }), 0x4a4f96), { cast: false, receive: false })
  for (let i = 0; i < 40; i++) {
    const c = Math.floor(i / 5)
    clouds.put(i, -22 + c * 6.4 + (i % 5) * 0.95, 8.4 + Math.sin(c * 2.3) * 2.4 + Math.sin((i % 5) * 0.8) * 0.45, -26, [0.7, 1.05, 1.25, 1, 0.65][i % 5])
  }
  add(clouds)
  return { lawn, clouds }
}

export function createYard({ sound }) {
  const stage = createStage({ sky: [0x3db4f2, 0x8fdcf5, 0xfff0c2], ground: 0xd6f0a0 })
  const { scene, add, particles } = stage
  countryside(add, { clear: (x, z) => Math.abs(x) < 2.6 && z > -2 && z < 1.6 && Math.abs(x) + Math.abs(z) < 3 })
  add(mesh(new THREE.CircleGeometry(1.3, 40), new THREE.MeshBasicMaterial({ color: 0xfff6c9 }), [-9, 11.5, -30], [0, 0, 0], { cast: false, receive: false }))
  // A picket fence, a tree and the neighbors' teapot.
  const white = toon(0xffffff, { rim: 0.3 })
  const pickets = new Heap(34, box(0.2, 0.85, 0.06, 0.03).translate(0, 0.42, 0), white)
  for (let i = 0; i < 34; i++) pickets.put(i, -8 + i * 0.49, 0, -3.4, 1, [0, 0, Math.sin(i * 5.1) * 0.05])
  add(pickets, mesh(box(17, 0.1, 0.05, 0.02), white, [0, 0.3, -3.45]), mesh(box(17, 0.1, 0.05, 0.02), white, [0, 0.62, -3.45]))
  const crown = toon(0x3fae54, { grain: 0.3 })
  add(group(
    mesh(new THREE.CylinderGeometry(0.22, 0.32, 2, 14), toon(0xa9683d, { grain: 0.4 }), [0, 1, 0]),
    ...[[0, 2.7, 0, 1.05], [0.75, 2.4, 0.2, 0.75], [-0.8, 2.35, 0.1, 0.8], [0.2, 3.3, 0, 0.75]].map(([x, y, z, r]) => mesh(ball(r), crown, [x, y, z])),
  )).position.set(4.6, 0, -4.6)
  const pot = toon(0xff7aa8, { rim: 0.5 })
  const glass = toon(0xfff2a0)
  const teapot = add(group(
    mesh(ball(1.6, 1.15, 0.95, 1), pot, [0, 1.4, 0]), mesh(ball(0.8, 1.1, 0.4, 1.1), toon(0xd94a80), [0, 2.85, 0]), mesh(ball(0.2), toon(COLORS.glove), [0, 3.25, 0]),
    mesh(new THREE.TorusGeometry(0.75, 0.2, 14, 30, 3.6), pot, [-1.75, 1.5, 0], [0, 0, 1.35]), mesh(new THREE.CylinderGeometry(0.18, 0.4, 1.7, 18), pot, [2.05, 1.85, 0], [0, 0, -0.85]),
    mesh(box(0.7, 1.15, 0.2, 0.3), toon(0x7a4fd0), [0, 0.6, 1.52]), mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 26), glass, [-0.8, 1.7, 1.33], [Math.PI / 2, 0, 0.4]), mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 26), glass, [0.8, 1.7, 1.33], [Math.PI / 2, 0, -0.4]),
  ))
  teapot.position.set(-5.4, 0, -7.2)

  // The stand, and the sign they painted together.
  const plank = toon(0xe9a45c, { grain: 0.4 })
  const awning = mesh(new THREE.BoxGeometry(2.5, 0.06, 1.1), toon(0xffffff, { map: stripes('#ffffff', '#22a39f', 10) }), [0, 2.02, -1.15], [0.24, 0, 0])
  add(
    mesh(box(2.1, 0.1, 0.62, 0.03), plank, [0, 0.72, -1.25]), mesh(box(1.96, 0.66, 0.5, 0.03), toon(0xffd48a, { grain: 0.4 }), [0, 0.35, -1.25]),
    ...[-1, 1].map((side) => mesh(new THREE.CylinderGeometry(0.045, 0.045, 2, 12), plank, [side * 1.02, 1, -1.35])), awning,
  )
  const sign = createSign()
  sign.root.position.set(0, 1.28, -0.93)
  sign.root.scale.setScalar(1.12)
  add(sign.root)

  const clean = createCleanKid('kid')
  const smudge = createSmudge()
  const bucket = createBucket()
  const rag = new Rag()
  const snail = createSnail()
  const crate = group(mesh(box(0.6, 0.42, 0.5, 0.03), plank, [0, 0.21, 0]), mesh(box(0.62, 0.07, 0.52, 0.02), toon(COLORS.woodDark), [0, 0.12, 0]), mesh(box(0.62, 0.07, 0.52, 0.02), toon(COLORS.woodDark), [0, 0.32, 0]))
  crate.position.set(-1.25, 0, 0.05)
  const drink = group(mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.17, 20), toon(0xffe233, { rim: 0.6 })), mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.24, 8), toon(COLORS.pink), [0.02, 0.1, 0], [0, 0, -0.25]))
  add(clean, smudge, bucket, rag, snail.root, crate, drink)
  snail.root.position.set(1.15, 0, -0.35)

  const put = (who, x, z, turn = 0, y = 0) => {
    who.position.set(x, y, z)
    who.rotation.set(0, turn, 0)
  }
  // The rag, in somebody's hand.
  const held = V()
  const carryRag = (who, i, clock, flat = 0, swing = 0) => {
    held.copy(who.arms[i].at).applyMatrix4(who.matrixWorld)
    rag.position.copy(held)
    rag.scale.setScalar(0.86 + flat * 0.3)
    rag.rotation.x = flat * 1.5
    rag.drape(flat, clock, swing, 0, Math.sin(clock * 3) * 0.2)
  }

  const beats = {
    friends({ time, k, clock }) {
      film(this.camera, { from: [0.9, 2.5, 8.4], to: [0.1, 1.15, 5.0], at: [0, 1.3, -1], then: [0, 0.75, -0.4], fov: 36 }, k, this.lens)
      const sway = Math.sin(clock * 5)
      put(clean, -0.36, 0.1, 0.12)
      put(smudge, 0.36, 0.1, -0.12)
      for (const [who, side] of [[clean, 1], [smudge, -1]]) {
        who.rotation.z = sway * 0.09
        who.body.position.y += Math.abs(sway) * 0.05
        who.smile = 1
        who.look.set(0, 0.9, 6)
        // An arm round each other's shoulders, and a wave with the other.
        const inner = side > 0 ? 1 : 0
        who.touch(inner, [side * 0.34, 0.62, 0.22])
        who.hands[1 - inner].set(side * -0.52, 0.95 + Math.sin(clock * 12) * 0.05, 0.12)
        who.open = time > 0.6 && time < 1.7 ? 0.7 : 0
      }
      bucket.position.set(1.1, 0, 0.35)
      rag.visible = false
    },
    sign({ time, k, clock }) {
      film(this.camera, { from: [0, 1.15, 4.5], to: [0, 1.25, 3.9], at: [0, 0.86, -0.9], then: [0, 0.92, -0.9], fov: 36 }, k, this.lens)
      put(clean, -0.62, 0.05, 0.1)
      put(smudge, 0.62, 0.05, -0.1)
      // Bucket! Rag! Sign!
      const up = [springy(time, 0.75, 0.6), springy(time, 1.15, 0.6)]
      smudge.touch(0, [0.42, mix(0.4, 1.02, up[0]), 0.34]).touch(1, [0.82, mix(0.4, 1.02, up[0]), 0.34])
      bucket.position.set(0.62, mix(0.1, 0.74, up[0]), 0.38)
      clean.touch(1, [-0.55, mix(0.35, 1.2, up[1]), 0.3])
      const there = springy(time, 1.75, 0.5)
      clean.touch(0, [-0.72, 1.24, -0.4], there)
      for (const who of [clean, smudge]) {
        who.smile = 1
        who.look.set(0, time > 1.7 ? 1.7 : 0.9, time > 1.7 ? -1 : 6)
        who.lift = 0.6
      }
      carryRag(clean, 1, clock, 0, 0)
    },
    work({ time, clock }) {
      const pan = eased(time, 1.25, 2.3)
      film(this.camera, { from: [1.25, 0.95, 3.6], to: [-0.85, 0.85, 2.9], at: [0.95, 0.5, 0], then: [-1.0, 0.52, 0], fov: 34 }, pan, this.lens)
      const rub = clock * 15
      put(clean, 0.72, 0.42, 2.6)
      clean.body.rotation.x = 0.28
      clean.touch(1, [1.16 + Math.sin(rub) * 0.17, 0.72 + Math.cos(rub * 0.5) * 0.13, 0.2]).touch(0, [0.62, 0.52, 0.22])
      clean.body.position.x = Math.sin(rub) * 0.02
      clean.look.set(1.0, 0.6, 0)
      clean.brow = 0.5
      clean.smile = 0.3
      snail.clean(0.25 + time * 0.14)
      snail.look.set(0.6, 0.9, 1)
      bucket.position.set(0.25, 0, 0.75)
      if (Math.random() < 0.4) particles.bubbles(V(1.16, 0.72, 0.28), 1, 0.8)
      // Supervising takes a lot out of a bottle.
      put(smudge, -1.25, 0.1, 0.25, 0.27)
      smudge.body.rotation.x = -0.32
      smudge.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.12, 0.0 + (i ? Math.max(0, Math.sin(clock * 4)) * 0.06 : 0), 0.4))
      smudge.hands[0].set(-0.2, 0.86, -0.2)
      const sip = bump(time, 3.2, 0.9)
      smudge.hands[1].set(mix(0.46, 0.14, sip), mix(0.42, 0.42, sip), mix(0.3, 0.38, sip))
      smudge.sleep = 0.42
      smudge.smile = 0.8
      smudge.look.set(1, 0.6, 1.4)
      carryRag(clean, 1, clock, 0.95, Math.cos(rub) * 0.1)
    },
    swear({ time, k, length, clock }) {
      film(this.camera, { from: [0.15, 1.0, 3.3], to: [0, 0.92, 2.65], at: [0, 0.5, 0], fov: 34 }, k, this.lens)
      put(clean, -0.52, 0.1, 1.05)
      put(smudge, 0.52, 0.1, -1.05)
      clean.look.set(0.6, 0.55, 0.3)
      smudge.look.set(-0.6, 0.55, 0.3)
      clean.smile = smudge.smile = 1
      bucket.position.set(-1.5, 0, -0.2)
      rag.visible = false
      const t = time - (length - 1.9)
      if (t < -1.4) smudge.touch(0, [0.12, 0.52, 0.32], eased(time, 0.5, 0.9))
      else {
        smudge.touch(0, [0.1, 0.52, 0.32])
        if (t < 0) clean.touch(1, [-0.02, 0.52, 0.32], springy(t, -1.2, 0.5))
      }
      snail.clean(1)
      if (t >= 0) {
        // High, low, and the squeaky bit.
        const [y, z] = t < 0.36 ? [mix(0.52, 0.92, bump(t, 0.2, 0.22)), 0.3] : t < 0.72 ? [mix(0.52, 0.2, bump(t, 0.54, 0.2)), 0.36] : [0.54, 0.32]
        const rub = t > 0.72 && t < 1.35 ? Math.sin(t * 34) * 0.05 : 0
        clean.touch(1, [-0.03 + rub, y, z])
        smudge.touch(0, [0.07 - rub, y, z])
        const jump = bump(t, 1.62, 0.3)
        for (const who of [clean, smudge]) {
          who.position.y = jump * 0.32
          who.hands[0].y += jump * 0.5
          who.hands[1].y += jump * 0.5
          who.happy = t > 1.3
          who.open = t > 1.3 ? 0.8 : who.open
        }
      }
    },
  }
  const middle = V(0.02, 0.54, 0.36)
  return {
    scene,
    voices: [[LITTLE_CLEAN, clean], [SMUDGE, smudge]],
    cues: {
      friends: [[0.7, () => sound.giggle(470)]],
      sign: [[0.75, () => { sound.boing(); smudge.kick(3) }], [1.15, () => { sound.boing(); clean.kick(3) }], [1.8, () => sound.chime()]],
      work: [[0.3, () => sound.wash()], [1.2, () => sound.wash()], [2.9, () => sound.glug(1)], [3.3, () => sound.glug(2)]],
      swear: [[4.55, () => sound.pop()], [4.9, () => sound.pop()], [5.1, () => sound.squeaky()], [5.35, () => { sound.squeaky(); particles.stars(middle, 8, 0.4) }], [5.7, () => { sound.finished(); particles.bubbles(middle, 24, 1.2); particles.stars(middle, 12, 0.9); clean.kick(4); smudge.kick(4) }]],
    },
    act(now) {
      rag.visible = true
      snail.clean(0)
      snail.look.set(0, 0.6, 3)
      drink.visible = now.beat === 'work'
      crate.visible = now.beat === 'work'
      for (const who of [clean, smudge]) who.rest()
      beats[now.beat].call(now, now)
      for (const who of [clean, smudge]) who.speak(now.mouth)
      for (const who of [clean, smudge, snail]) who.update(now.dt, now.clock)
      drink.position.copy(smudge.arms[1].at).add(V(0, 0.1, 0.05)).applyMatrix4(smudge.matrixWorld)
      particles.update(now.dt, now.camera)
    },
  }
}
