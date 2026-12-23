// Scene three: the night before the town fair, and the morning after.
import * as THREE from 'three'
import { GOLD_SPONGE, LITTLE_CLEAN, MAYOR, SMUDGE } from './story.js'
import { ball, createCleanKid, createGoldSponge, createLocal, createMayor, createSmudge } from './cast.js'
import { Rag } from './clean.js'
import { COLORS, box, group, mesh, mix, painting, toon } from './look.js'
import { Heap, bump, createSign, createStage, dice, during, eased, film, springy } from './stage.js'
import { glowing } from './walls.js'
import { countryside, createBucket, stripes } from './yard.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const NIGHT = [0x0c0b33, 0x1f1c60, 0x44358a]
const DAWN = [0x5a62c4, 0xff9f8a, 0xffd98c]
const DAY = [0x3db4f2, 0x8fdcf5, 0xfff0c2]
const STAGE = { y: 0.42, z: -2.3 }

export function createFair({ sound }) {
  const stage = createStage({ sky: NIGHT, ground: 0xe8d9a0, area: 8 })
  const { scene, add, particles, sun, fill } = stage
  const { clouds } = countryside(add, { grass: 0x86d45c, seed: 8, clear: (x, z) => Math.abs(x) < 6.4 && z > -5 && z < 3.4 })
  // The square, which could use a wipe.
  add(mesh(new THREE.CylinderGeometry(6.2, 6.3, 0.06, 60).scale(1, 1, 0.66), toon(0xffe0a8, { grain: 0.25, rim: 0 }), [0, 0.0, -0.4], [0, 0, 0], { cast: false }))

  // Stage, curtain, banner.
  const red = toon(0xff5f93, { grain: 0.15 })
  add(
    mesh(box(5.4, 0.4, 1.9, 0.05), toon(0xe9a45c, { grain: 0.4 }), [0, 0.22, STAGE.z]),
    mesh(new THREE.PlaneGeometry(5.3, 0.34), toon(0xffffff, { map: stripes('#ffffff', '#ff5f93', 22) }), [0, 0.21, STAGE.z + 0.956], [0, 0, 0], { cast: false }),
    mesh(box(5.2, 2.3, 0.1, 0.04), toon(0x5a2bd9, { grain: 0.2 }), [0, 1.5, STAGE.z - 0.85]),
    ...[-1, 1].map((side) => mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.1, 14), toon(COLORS.glove), [side * 2.66, 1.55, STAGE.z - 0.75])),
    ...[-1, 1].map((side) => mesh(ball(0.14), toon(COLORS.glove), [side * 2.66, 3.15, STAGE.z - 0.75])),
    ...[-1, 1].flatMap((side) => [0, 1, 2].map((i) => mesh(new THREE.CylinderGeometry(0.16, 0.19, 2.2, 14), red, [side * (1.75 + i * 0.27), 1.5, STAGE.z - 0.72 + (i % 2) * 0.07]))),
  )
  add(mesh(new THREE.PlaneGeometry(3.7, 0.86), toon(0xffffff, {
    grain: 0.08, rim: 0,
    map: painting(1100, 256, (g) => {
      g.fillStyle = '#fff3d6'
      g.fillRect(0, 0, 1100, 256)
      g.strokeStyle = '#ff5f93'
      g.lineWidth = 18
      g.strokeRect(14, 14, 1072, 228)
      g.textAlign = 'center'
      g.fillStyle = '#2b1745'
      g.font = '400 112px "Darumadrop One", "Comic Sans MS", sans-serif'
      g.fillText('THE TOWN FAIR', 550, 132)
      g.fillStyle = '#12707c'
      g.font = '400 60px "Darumadrop One", "Comic Sans MS", sans-serif'
      g.fillText('prize for the best cleaner', 550, 208)
    }),
  }), [0, 2.32, STAGE.z - 0.77], [0, 0, 0], { cast: false }))
  const podium = mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.5, 34), toon(0xffffff, { rim: 0.4 }), [0, STAGE.y + 0.25, STAGE.z])
  add(podium)

  // A big wheel, a tent and flags on strings.
  const wheel = group(...[1.95, 2.15].map((r) => mesh(new THREE.TorusGeometry(r, 0.05, 8, 50), toon(0xffffff))))
  const seats = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4
    wheel.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 4.1, 8), toon(0xffffff), [0, 0, 0], [0, 0, a]))
    const seat = mesh(box(0.55, 0.42, 0.4, 0.12), toon([0xff5f93, 0xffd21f, 0x22a39f, 0x8c5bd6][i % 4]), [Math.cos(a) * 2.05, Math.sin(a) * 2.05, 0.1])
    wheel.add(seat)
    return seat
  })
  wheel.position.set(-5.4, 2.7, -7)
  const tent = group(
    mesh(new THREE.CylinderGeometry(1.7, 1.9, 1.7, 12, 1, true), toon(0xffffff, { map: stripes('#ffffff', '#37b6ff', 12), side: THREE.DoubleSide }), [0, 0.85, 0]),
    mesh(new THREE.ConeGeometry(2.15, 1.5, 12), toon(0xffffff, { map: stripes('#ffffff', '#37b6ff', 12) }), [0, 2.4, 0]), mesh(ball(0.15), toon(COLORS.glove), [0, 3.2, 0]),
  )
  tent.position.set(5.6, 0, -6)
  add(wheel, mesh(new THREE.CylinderGeometry(0.08, 0.14, 2.7, 10), toon(0xffffff), [-5.4, 1.35, -7.2]), tent)
  const flags = new Heap(44, new THREE.ConeGeometry(0.11, 0.24, 3).rotateX(Math.PI).scale(1, 1, 0.15), toon(0xffffff, { rim: 0.2 }))
  for (let i = 0; i < 44; i++) {
    const k = (i % 22) / 21
    const side = i < 22 ? -1 : 1
    flags.put(i, side * mix(2.66, 6.6, k), 3.05 - Math.sin(k * Math.PI) * 0.62 + k * 0.4, mix(STAGE.z - 0.75, 1.6, k), 1, [0, side * 0.7, 0])
    flags.tint(i, [0xff5f93, 0xffd21f, 0x37b6ff, 0x7fd957][i % 4])
  }
  add(flags)
  const lights = [-1, 1].map((side) => {
    const glow = glowing()
    glow.position.set(side * 2.66, 3.18, STAGE.z - 0.6)
    glow.scale.setScalar(1.5)
    return add(glow)
  })
  const moon = add(mesh(new THREE.CircleGeometry(1.15, 40), new THREE.MeshBasicMaterial({ color: 0xfff6cf }), [0, 0, 0], [0, 0, 0], { cast: false, receive: false }))
  const sunny = add(mesh(new THREE.CircleGeometry(1.7, 40), new THREE.MeshBasicMaterial({ color: 0xffe07a }), [0, 0, 0], [0, 0, 0], { cast: false, receive: false }))
  const stars = new Heap(70, new THREE.CircleGeometry(0.075, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }), { cast: false, receive: false })
  const roll = dice(12)
  for (let i = 0; i < 70; i++) stars.put(i, roll(-24, 24), roll(5, 20), -30, roll(0.5, 1.4))
  add(stars)

  // Everything the fair left on the floor, in the order he gets to it.
  const mess = Array.from({ length: 130 }, () => {
    const a = roll(0, 6.283)
    const r = Math.sqrt(roll()) * 0.96
    return { x: Math.cos(a) * r * 5.8, z: Math.sin(a) * r * 3.7 - 0.4, r: roll(0.05, 0.17), turn: roll(0, 3) }
  }).filter(({ x, z }) => z > STAGE.z + 1.1 || Math.abs(x) > 2.9).sort((a, b) => a.x - b.x)
  const muck = new Heap(mess.length, ball(1, 1, 0.32, 0.8), toon(0x7a4a2e, { grain: 0.7, rim: 0.1 }), { cast: false })
  const cups = new Heap(mess.length, new THREE.CylinderGeometry(0.055, 0.04, 0.13, 12), toon(0xffffff, { rim: 0.2 }))
  mess.forEach((_, i) => cups.tint(i, [0xff5f93, 0xffd21f, 0x37b6ff][i % 3]))
  add(muck, cups)
  const tidy = (k) => mess.forEach(({ x, z, r, turn }, i) => {
    const left = 1 - eased(k * 1.1, i / mess.length, i / mess.length + 0.08)
    muck.put(i, x, 0.03, z, r * left, [0, turn, 0])
    cups.put(i, x + 0.12, 0.07, z + 0.08, i % 3 ? 0 : left, [1.5, turn, 0.2])
  })
  const confetti = new Heap(150, new THREE.PlaneGeometry(0.05, 0.075), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), { cast: false, receive: false })
  const bits = Array.from({ length: 150 }, (_, i) => {
    confetti.tint(i, [0xff5f93, 0xffd21f, 0x37b6ff, 0x7fd957, 0xffffff][i % 5])
    return { x: roll(-3.4, 4.4), z: roll(-3.6, 1.6), top: roll(2.8, 5.2), wait: roll(0, 1.8), spin: roll(1, 5) }
  })
  const rain = (time) => {
    confetti.visible = time > 0
    bits.forEach(({ x, z, top, wait, spin }, i) => {
      const t = Math.max(0, time - wait)
      const y = Math.max(0.045, top - t * 1.05)
      const flying = y > 0.05
      confetti.put(i, x + (flying ? Math.sin(t * spin) * 0.12 : 0), y, z, t ? 1 : 0, flying ? [t * spin, t * 2, 0] : [Math.PI / 2, 0, spin])
    })
  }

  const clean = createCleanKid('kid')
  const smudge = createSmudge()
  const mayor = createMayor()
  const sponge = createGoldSponge()
  const crowd = ['onion', 'carrot', 'pear', 'egg', 'jar', 'pepper'].map(createLocal)
  const rag = new Rag()
  const bucket = createBucket()
  const sign = createSign()
  sign.root.scale.setScalar(0.62)
  const bench = group(mesh(box(1.5, 0.09, 0.45, 0.03), toon(0xe9a45c, { grain: 0.4 }), [0, 0.32, 0]), mesh(box(1.5, 0.3, 0.07, 0.03), toon(0xe9a45c, { grain: 0.4 }), [0, 0.6, -0.22]), ...[-0.6, 0.6].map((x) => mesh(box(0.09, 0.32, 0.4, 0.02), toon(COLORS.tealDark), [x, 0.16, 0])))
  bench.position.set(1.75, 0.03, -0.75)
  bench.rotation.y = -0.3
  const snore = mesh(ball(1), new THREE.MeshBasicMaterial({ color: 0xd8f6ff, transparent: true, opacity: 0.6 }), [0, 0, 0], [0, 0, 0], { cast: false, receive: false })
  add(clean, smudge, mayor, sponge.root, ...crowd, rag, bucket, sign.left, sign.right, bench, snore)
  sign.left.scale.setScalar(0.62)
  sign.right.scale.setScalar(0.62)

  const everyone = [clean, smudge, mayor, ...crowd]
  const put = (who, x, z, turn = 0, y = 0.03) => {
    who.position.set(x, y, z)
    who.rotation.set(0, turn, 0)
  }
  const inHand = (who, i) => who.arms[i].at.clone().applyMatrix4(who.matrixWorld)

  // 0 is the middle of the night, 1 is the morning.
  function light(k) {
    stage.sky(k < 0.5 ? NIGHT : DAWN, k < 0.5 ? DAWN : DAY, k < 0.5 ? k * 2 : k * 2 - 1)
    sun.color.set(0x9fb4ff).lerp(new THREE.Color(0xffe2b0), eased(k, 0.2, 0.7))
    sun.intensity = mix(1.5, 3.4, k)
    sun.position.set(mix(-5, 4, k), 7, 5)
    fill.intensity = mix(0.95, 2.1, k)
    fill.color.set(0x9c94ff).lerp(new THREE.Color(0xf4fbff), k)
    moon.position.set(mix(-1, 13, k), mix(8.6, -3, k * k), -31)
    sunny.position.set(mix(-15, -7.5, k), mix(-6, 10.5, eased(k, 0.25, 1)), -32)
    clouds.material.color.set(0x3f3685).lerp(new THREE.Color(0xffffff), eased(k, 0.15, 0.8))
    stars.material.opacity = 1 - eased(k, 0.1, 0.5)
    for (const glow of lights) glow.material.opacity = 1 - 0.8 * k
  }

  // The whole town in front of the stage. joy: 0 to 1.
  function gather(clock, joy, at = (i) => [-1.75 + i * 0.7, 0.15 + (i % 2) * 0.5], turn = Math.PI) {
    crowd.forEach((one, i) => {
      const [x, z] = at(i)
      put(one, x, z, turn + Math.sin(i * 4) * 0.2)
      one.position.y += Math.max(0, Math.sin(clock * 9 + i * 1.7)) * 0.16 * joy
      one.look.set(1.1, 1.2, STAGE.z)
      if (joy > 0.05) one.hands.forEach((hand, h) => hand.lerp(V((h ? 1 : -1) * 0.28, 0.95 + Math.sin(clock * 14 + i + h) * 0.07, 0.1), joy))
      one.open = joy * (0.5 + 0.4 * Math.sin(clock * 11 + i * 2))
      one.smile = 1
    })
  }
  const trophy = (x, y, z, turn = 0, tip = 0, size = 0.95) => {
    sponge.root.position.set(x, y, z)
    sponge.root.rotation.set(0, turn, tip)
    sponge.root.scale.setScalar(size)
  }

  const beats = {
    night({ time, k, clock }) {
      light(k * 0.07)
      film(this.camera, { from: [-1.7, 1.35, 4.9], to: [-0.4, 1.1, 4.3], at: [-0.7, 0.75, -0.6], then: [0.2, 0.68, -0.4], fov: 36 }, k, this.lens)
      tidy(0.2 + k * 0.42)
      // On his knees, working his way across.
      const rub = clock * 13
      const x = mix(-1.35, -0.25, k)
      put(clean, x, 1.15, 0.95)
      clean.body.rotation.x = 0.55
      clean.body.position.y -= 0.03
      clean.touch(0, [x + 0.42 + Math.sin(rub) * 0.14, 0.09, 1.55 + Math.cos(rub) * 0.09]).touch(1, [x + 0.62 + Math.sin(rub) * 0.14, 0.09, 1.32 + Math.cos(rub) * 0.09])
      clean.look.set(x + 0.6, 0.1, 1.6)
      clean.smile = -0.1
      clean.brow = -0.5
      clean.sleep = 0.2
      rag.position.copy(inHand(clean, 0)).add(V(0.06, 0.02, 0))
      rag.rotation.set(0, 0.4, 0)
      rag.drape(1, clock, Math.cos(rub) * 0.1, 0, 0)
      bucket.position.set(x - 0.55, 0.03, 1.45)
      if (Math.random() < 0.35) particles.bubbles(V(x + 0.5, 0.1, 1.45), 1, 0.7)
      // Best friends. One of them.
      put(smudge, 1.62, -0.72, -0.25, 0.23)
      smudge.body.rotation.z = -0.2
      smudge.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.13, -0.02, 0.36))
      smudge.hands[0].set(-0.12, 0.33, 0.3)
      smudge.hands[1].set(0.12, 0.33, 0.3)
      smudge.sleep = 1
      smudge.smile = 0.5
      const breath = 0.5 + 0.5 * Math.sin(clock * 2)
      smudge.body.scale.y += breath * 0.02
      snore.visible = true
      snore.scale.setScalar(0.03 + breath * 0.085)
      snore.position.copy(smudge.localToWorld(V(0.14, 0.33, 0.3)))
      trophy(0, STAGE.y + 0.56, STAGE.z)
    },
    dawn({ time, k, clock }) {
      light(0.07 + 0.93 * eased(k, 0, 0.92))
      film(this.camera, { from: [-0.4, 1.1, 4.6], to: [0, 1.75, 5.2], at: [0.2, 0.75, -0.6], then: [0, 1.6, -2], fov: 38 }, k, this.lens)
      tidy(0.62 + 0.45 * eased(k, 0, 0.5))
      // Done. Asleep where he finished.
      put(clean, -0.95, 1.1, 0.5)
      const flop = eased(time, 0.3, 0.9)
      clean.body.rotation.z = 0.32 * flop
      clean.body.position.y -= 0.12 * flop
      clean.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.16, 0, 0.26 * flop))
      clean.sleep = flop
      clean.smile = 0.6
      bucket.position.set(-1.35, 0.03, 1.05)
      rag.position.set(-0.55, 0.07, 1.6)
      rag.rotation.set(0, 0.4, 0)
      rag.drape(1, clock, 0, 0, 0)
      smudge.visible = bench.visible = false
      trophy(0, STAGE.y + 0.56, STAGE.z)
      if (time > 1.1 && Math.random() < 0.3) particles.stars(V((Math.random() - 0.5) * 6, 0.1, Math.random() * 2), 1, 0.4)
    },
    prize({ time, k, since, step }) {
      light(1)
      film(this.camera, { from: [0.2, 1.55, 1.7], to: [0, 1.4, -0.1], at: [0, 1.35, STAGE.z], then: [0, 1.2, STAGE.z], fov: 34 }, eased(k, 0, 0.62), this.lens)
      trophy(0, STAGE.y + 0.56, STAGE.z)
      const up = step < 0 ? 0 : eased(since, 1.35, 1.6)
      sponge.awake = up
      sponge.top.rotation.z = Math.sin(time * 9) * 0.1 * bump(since, 2.4, 0.8)
      sponge.look.set(0, 1.4, 4)
      if (Math.random() < 0.06) particles.stars(V((Math.random() - 0.5) * 0.6, 1.4, STAGE.z + 0.25), 1, 0.4)
    },
    credit({ step, since, time, clock }) {
      light(1)
      sponge.awake = 1
      trophy(0, STAGE.y + 0.56, STAGE.z)
      sponge.look.set(1, 1.2, 1)
      put(mayor, -0.95, STAGE.z + 0.15, 0.35, STAGE.y)
      put(smudge, 1.05, STAGE.z + 0.15, -0.15, STAGE.y)
      put(clean, -0.2, 0.95, Math.PI - 0.35)
      mayor.look.set(0.6, 1, 1)
      mayor.hands[1].set(0.52, 0.82, 0.3)
      const cheer = step >= 1 ? springy(since, 1.0, 0.5) : 0
      gather(clock, step === 1 ? cheer : step > 1 ? 0.7 : 0)
      if (step <= 0) {
        film(this.camera, { from: [1.5, 1.75, 3.9], to: [1.1, 1.6, 3.3], at: [0, 0.98, STAGE.z], fov: 36 }, during(time, 0, 2.4), this.lens)
        smudge.look.set(-0.5, 0.9, 1)
        smudge.lift = 0.5
      } else if (step === 1) {
        // A look at the prize. A look at his friend. A small, terrible idea.
        film(this.camera, { from: [1.2, 1.1, 0.35], to: [1.12, 1.06, -0.25], at: [1.02, STAGE.y + 0.5, STAGE.z + 0.1], fov: 34 }, during(since, 0, 1.4), this.lens)
        smudge.look.set(...(since < 0.3 ? [0, 1.4, STAGE.z + 0.4] : since < 0.62 ? [-0.4, 0.5, 0.9] : [1.1, 1.1, 2]))
        smudge.hands[1].lerp(V(0.36, 0.86, 0.2), springy(since, 0.55, 0.5))
        smudge.smile = since < 0.6 ? -0.2 : 0.6
        smudge.brow = since < 0.6 ? -0.8 : 0.35
        smudge.lift = 0.7
        crowd.forEach((one) => (one.visible = one.position.x < -0.4 || one.position.x > 2))
      } else {
        film(this.camera, { from: [-0.15, 0.95, 3.2], to: [-0.2, 0.85, 2.7], at: [-0.2, 0.52, 0.95], fov: 34 }, during(since, 0, 1.8), this.lens)
        put(clean, -0.2, 0.95, 0.12)
        clean.look.set(0.9, 1.5, 3)
        clean.brow = -1
        clean.lift = 0.9
        clean.smile = since < 0.7 ? 0.5 : -0.6
        clean.hands[1].lerp(V(0.2, 0.42, 0.42), eased(since, 0, 0.3) * (1 - eased(since, 1.0, 1.5)))
        rag.visible = true
        rag.rotation.set(0, 0, 0)
        rag.position.copy(inHand(clean, 0))
        rag.drape(0, clock, 0, 0, 0)
      }
    },
    snap({ time, clock, step, since }) {
      light(1)
      sponge.awake = 1
      const close = step < 1
      film(this.camera, close ? { from: [1.05, 0.98, 0.5], to: [1.05, 1.0, 0.05], at: [1.05, STAGE.y + 0.46, STAGE.z + 0.2], fov: 34 } : { from: [0.62, 0.78, 0.35], to: [0.72, 0.74, 0.0], at: [1.05, STAGE.y + 0.58, STAGE.z + 0.2], fov: 34 }, close ? during(time, 0, 4.4) : during(since, 0, 2.6), this.lens)
      put(smudge, 1.05, STAGE.z + 0.2, 0, STAGE.y)
      put(mayor, -1.5, STAGE.z, 0.5, STAGE.y)
      put(clean, -0.2, 0.95, Math.PI - 0.6)
      trophy(0.36, STAGE.y + 0.06, STAGE.z + 0.5, 0.35, 0, 0.8)
      sponge.look.set(1.05, 0.9, STAGE.z + 0.6)
      sponge.smile = -0.4
      const snapped = time > 0.95
      const apart = snapped ? springy(time, 0.95, 0.5) : 0
      const strain = snapped ? 0 : eased(time, 0.4, 0.95)
      const shake = Math.sin(clock * 46) * 0.012 * strain
      smudge.brow = mix(0, 1, eased(time, 0.3, 0.8))
      smudge.smile = step >= 1 ? 0.9 : snapped ? -0.2 : -0.7
      smudge.look.set(1.05, 1.0, 3)
      const spread = 0.42 + strain * 0.03 + apart * 0.2
      const high = 0.2 + apart * 0.22
      smudge.hands[0].set(-spread + shake, high, 0.4)
      smudge.hands[1].set(spread + shake, high, 0.4)
      if (step >= 1) smudge.hands[0].lerp(V(-0.42, 0.72, 0.28), springy(since, 0.1, 0.5))
      sign.left.visible = sign.right.visible = true
      const at = [inHand(smudge, 0), inHand(smudge, 1)]
      const drop = step >= 1 ? since - 0.35 : -1
      if (drop < 0) {
        if (snapped) sign.left.position.set(at[0].x + 0.32, at[0].y - 0.17, at[0].z)
        else sign.left.position.set(1.05 + shake, at[0].y - 0.17, at[0].z - 0.05)
        sign.left.rotation.set(0, 0, apart * 0.4)
      } else {
        // One half goes over the edge.
        sign.left.position.set(at[0].x + 0.2 - drop * 1.4, STAGE.y + 0.75 + drop * 1.1 - drop * drop * 5, at[0].z + drop * 1.2)
        sign.left.rotation.set(drop * 2, 0, drop * 5)
      }
      if (snapped) sign.right.position.set(at[1].x - 0.32, at[1].y - 0.17, at[1].z)
      else sign.right.position.copy(sign.left.position)
      sign.right.rotation.set(0, 0, -apart * 0.4)
      gather(clock, 0)
      crowd.forEach((one) => (one.visible = false))
      clean.visible = false
    },
    alone({ time, k, clock, length }) {
      light(1)
      film(this.camera, { from: [-0.55, 0.92, 4.4], to: [-0.3, 1.25, 6.1], at: [-0.35, 0.62, 1.3], then: [0.05, 0.72, 0.8], fov: 34 }, k, this.lens)
      rain(time + 0.6)
      // Off they go, with the wrong hero.
      const gone = time * 0.62
      const lead = [1.35 + gone * 0.75, -0.3 - gone]
      gather(clock, 0.85, (i) => [lead[0] - 0.55 + (i % 3) * 0.55, lead[1] - 0.35 + Math.floor(i / 3) * 0.65], Math.PI - 0.64)
      crowd.forEach((one) => one.look.set(lead[0] + 4, 1, lead[1] - 6))
      const bounce = Math.abs(Math.sin(clock * 5)) * 0.1
      put(smudge, lead[0], lead[1], 0.35, 0.82 + bounce)
      smudge.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.13, 0.04, 0.3))
      smudge.body.position.y -= 0.08
      smudge.hands[1].set(0.34, 1.12, 0.05)
      smudge.hands[0].set(-0.5, 0.82, 0.1)
      smudge.smile = 1
      smudge.brow = 0.5
      smudge.open = 0.5
      smudge.look.set(lead[0] + 2, 2, lead[1] + 1)
      const hold = inHand(smudge, 1)
      trophy(hold.x, hold.y + 0.02, hold.z, -0.2, Math.sin(clock * 5) * 0.12, 0.8)
      sponge.awake = 1
      sponge.smile = -0.8
      sponge.look.set(-0.5, 0.4, 1.4)
      sign.right.visible = false
      // And one drop of soap, holding half a sign.
      put(clean, -0.5, 1.45, 0.22)
      clean.body.rotation.x = 0.1
      clean.body.position.y -= 0.03
      clean.smile = -0.9
      clean.brow = -1
      clean.lift = 0.4
      clean.sleep = 0.25
      clean.look.set(...(time < 1.4 ? [1.4, 1, -0.6] : time < length - 1.4 ? [-0.4, 0.3, 2.2] : [-0.3, 0.9, 6]))
      clean.touch(0, [-0.72, 0.24, 1.86]).touch(1, [-0.18, 0.24, 1.8])
      sign.left.visible = true
      sign.left.position.set(-0.18, 0.07, 1.84)
      sign.left.rotation.set(-0.22, 0.2, 0)
      sign.left.scale.setScalar(0.66)
      mayor.visible = false
    },
  }

  return {
    scene,
    voices: [[LITTLE_CLEAN, clean], [SMUDGE, smudge], [MAYOR, mayor], [GOLD_SPONGE, sponge]],
    cues: {
      night: [0.3, 1.1, 1.9, 2.7, 3.5].map((at) => [at, () => sound.snore()]).concat([[0.7, () => sound.wash()], [2.3, () => sound.wash()]]),
      dawn: [[0.2, () => sound.dawn()], [0.5, () => sound.flop(0.5)]],
      prize: [[1.75, () => sound.chime()]],
      credit: [[3.4, () => sound.crowd(1)]],
      snap: [[0.45, () => sound.creak()], [0.95, () => { sound.crack(); smudge.kick(6); particles.dust(V(1.05, STAGE.y + 0.4, STAGE.z + 0.6), V(0, 0.6, 0), 26) }]],
      alone: [[0.05, () => sound.crowd(0.55)], [2.2, () => sound.crowd(0.3)]],
    },
    act(now) {
      for (const who of everyone) {
        who.visible = !['night', 'dawn', 'prize'].includes(now.beat) || who === clean || who === smudge
        who.rest()
      }
      if (now.beat === 'prize') clean.visible = smudge.visible = false
      bench.visible = now.beat === 'night'
      snore.visible = sign.left.visible = sign.right.visible = confetti.visible = false
      sign.left.scale.setScalar(0.62)
      rag.visible = bucket.visible = now.beat === 'night' || now.beat === 'dawn'
      sponge.awake = 0
      sponge.smile = 0.7
      sponge.open = 0
      sponge.top.rotation.z = 0
      sponge.look.set(0, 1.3, 6)
      if (!['night', 'dawn'].includes(now.beat)) tidy(2)
      wheel.rotation.z = now.clock * 0.12
      for (const seat of seats) seat.rotation.z = -wheel.rotation.z
      beats[now.beat].call(now, now)
      for (const who of everyone) who.speak(now.mouth)
      if (now.mouth.speaker === sponge.voice) sponge.open = now.mouth.open
      for (const who of everyone) if (who.visible) who.update(now.dt, now.clock)
      sponge.update(now.dt)
      particles.update(now.dt, now.camera)
    },
  }
}
