// Scene four: outside the laundromat, years later. There is a puddle. There is also a sports car.
import * as THREE from 'three'
import { CLEAN, CLEANER, FANS } from './story.js'
import { ball, createCleaner, createCleanKid, createFan, createGoldSponge } from './cast.js'
import { Rag } from './clean.js'
import { COLORS, GooglyEye, box, group, mesh, mix, painting, smooth, toon } from './look.js'
import { Heap, bump, createSign, createStage, dice, during, eased, film, springy } from './stage.js'
import { glowing, repeat, tiles } from './walls.js'
import { stripes } from './yard.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const WALL = -2.7
const MUD = new THREE.Color(0x6d4a33)

const lettering = (text, color, { width = 1024, height = 200, size = 150, back } = {}) => painting(width, height, (g) => {
  if (back) {
    g.fillStyle = back
    g.fillRect(0, 0, width, height)
  }
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `400 ${size}px "Darumadrop One", "Comic Sans MS", sans-serif`
  g.fillStyle = color
  g.fillText(text, width / 2, height / 2)
})

// It has a spoiler made of sponge, and an opinion of itself. It drives toward +X.
export function createCar() {
  const paint = toon(0xff2f74, { rim: 0.9, grain: 0.03 })
  const dark = toon(0x3a1f6b, { rim: 0.4 })
  const gold = toon(0xffc21a, { rim: 0.9 })
  const side = new THREE.Shape()
  side.moveTo(-1.95, 0.26)
  side.quadraticCurveTo(-2.12, 0.6, -1.9, 0.86)
  side.lineTo(-1.35, 0.92)
  side.lineTo(-1.2, 0.62)
  side.lineTo(0.42, 0.62)
  side.lineTo(0.52, 0.92)
  side.quadraticCurveTo(1.5, 0.86, 2.12, 0.5)
  side.quadraticCurveTo(2.22, 0.36, 2.1, 0.24)
  side.closePath()
  const shell = new THREE.ExtrudeGeometry(side, { depth: 1.3, bevelSize: 0.1, bevelThickness: 0.14, bevelSegments: 5, curveSegments: 18 }).translate(0, 0, -0.65)
  // The doors are higher than the seats.
  const door = new THREE.Shape()
  door.moveTo(-1.45, 0.3)
  door.lineTo(-1.42, 0.92)
  door.quadraticCurveTo(-0.5, 0.74, 0.6, 0.92)
  door.lineTo(0.6, 0.3)
  const panel = () => new THREE.ExtrudeGeometry(door, { depth: 0.06, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4 })
  const root = group(
    mesh(shell, paint), mesh(panel(), paint, [0, 0, 0.7]), mesh(panel(), paint, [0, 0, -0.76]),
    mesh(box(1.7, 0.1, 1.25, 0.04), dark, [-0.42, 0.66, 0]),
    mesh(box(0.22, 0.62, 1.2, 0.1), dark, [-1.18, 0.9, 0], [0, 0, 0.18]), mesh(box(0.2, 0.55, 0.52, 0.1), dark, [-0.42, 0.88, 0.32], [0, 0, 0.16]),
    mesh(box(0.035, 0.44, 1.3, 0.016), new THREE.MeshBasicMaterial({ color: 0xd8f6ff, transparent: true, opacity: 0.42, depthWrite: false }), [0.46, 1.12, 0], [0, 0, 0.62], { cast: false }),
    mesh(new THREE.TorusGeometry(0.16, 0.026, 10, 26), dark, [0.24, 1.02, 0.32], [0, Math.PI / 2 - 0.5, 0]),
    // The spoiler. It holds two liters.
    mesh(box(0.44, 0.13, 1.7, 0.05), toon(0xffd21f, { grain: 0.6 }), [-1.86, 1.28, 0], [0, 0, 0.1]), mesh(box(0.44, 0.05, 1.7, 0.02), toon(0x37b45e, { grain: 0.8 }), [-1.875, 1.37, 0], [0, 0, 0.1]),
    ...[-0.55, 0.55].map((z) => mesh(box(0.09, 0.42, 0.07, 0.02), dark, [-1.84, 1.05, z])),
    ...[-0.36, 0.36].map((z) => mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.24, 18), gold, [-2.1, 0.36, z], [0, 0, Math.PI / 2])),
    mesh(new THREE.PlaneGeometry(1.5, 0.36), toon(0xffffff, { map: lettering('110%', '#ffd21f', { width: 700, height: 170, size: 160 }), transparent: true, rim: 0 }), [-0.42, 0.52, 0.825], [0, 0, 0], { cast: false }),
    mesh(new THREE.PlaneGeometry(0.62, 0.19), toon(0xffffff, { map: lettering('CLEAN3R', '#2b1745', { width: 460, height: 140, size: 104, back: '#fff3d6' }), rim: 0 }), [2.225, 0.36, 0], [0, Math.PI / 2, 0.0], { cast: false }),
  )
  const wheels = [[-1.28, 0.8], [1.36, 0.8], [-1.28, -0.8], [1.36, -0.8]].map(([x, z]) => {
    const wheel = group(
      mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 30).rotateX(Math.PI / 2), toon(0x2b1745, { rim: 0.2 })),
      mesh(new THREE.TorusGeometry(0.22, 0.035, 10, 28), gold, [0, 0, Math.sign(z) * 0.12]),
      ...[0, 1, 2].map((i) => mesh(box(0.42, 0.05, 0.04, 0.015), gold, [0, 0, Math.sign(z) * 0.12], [0, 0, (i * Math.PI) / 3])),
    )
    wheel.position.set(x, 0.33, z)
    root.add(wheel)
    return wheel
  })
  const lamps = [-0.45, 0.45].map((z) => {
    const eye = new GooglyEye(0.17, 0xe0205f, { sleepy: 0.5 })
    eye.position.set(1.86, 0.66, z)
    eye.rotation.y = Math.PI / 2
    root.add(eye)
    return eye
  })
  return { root, wheels, lamps, look: V(9, 0.6, 0) }
}

export function createStreet({ sound }) {
  const stage = createStage({ sky: [0x3a2f94, 0xe5649a, 0xffc070], ambient: 1.75, above: 0xe9d4ff, ground: 0xff9f7a, sun: [0xffc58a, 3.3, [-4, 6, 6]], area: 7 })
  const { scene, add, particles } = stage

  // Road, curb and one very good puddle.
  add(
    mesh(new THREE.PlaneGeometry(60, 9).rotateX(-Math.PI / 2), toon(0x6a5a94, { grain: 0.4, rim: 0 }), [0, 0, 3.4], [0, 0, 0], { cast: false }),
    mesh(new THREE.BoxGeometry(60, 0.14, 1.9), toon(0xe8c6b0, { grain: 0.3, rim: 0 }), [0, 0.07, -1.8]),
    mesh(new THREE.BoxGeometry(60, 0.16, 0.16), toon(0xfff3d6, { grain: 0.2 }), [0, 0.08, -0.83]),
    ...Array.from({ length: 14 }, (_, i) => mesh(new THREE.PlaneGeometry(1.3, 0.13).rotateX(-Math.PI / 2), toon(0xffe9a8, { rim: 0 }), [-15 + i * 2.4, 0.006, 3.1], [0, 0, 0], { cast: false })),
    ...Array.from({ length: 24 }, (_, i) => mesh(new THREE.BoxGeometry(0.02, 0.005, 1.9), toon(0xb98f86), [-12 + i * 1.05, 0.143, -1.8], [0, 0, 0], { cast: false })),
  )
  const puddleShape = new THREE.Shape()
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2
    const r = 1 + Math.sin(a * 3 + 1) * 0.09 + Math.sin(a * 5) * 0.05
    puddleShape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 1.15, Math.sin(a) * r * 0.55)
  }
  const puddle = (color, size, y) => add(mesh(new THREE.ShapeGeometry(puddleShape, 40).rotateX(-Math.PI / 2).scale(size, 1, size), new THREE.MeshBasicMaterial({ color }), [0.15, y, 0.05], [0, 0, 0], { cast: false, receive: false }))
  puddle(0x6b4a38, 1.12, 0.008)
  puddle(0x9a6b4c, 1, 0.012)
  const glints = [0, 1, 2].map((i) => {
    const one = puddle(0xe7a98a, 0.2 + i * 0.05, 0.016 + i * 0.002)
    one.position.x += -0.5 + i * 0.5
    one.position.z += (i - 1) * 0.12
    one.scale.z = 0.35
    return one
  })

  // The laundromat, and the purple door at the end of it.
  const wall = (w, x, map) => add(mesh(new THREE.BoxGeometry(w, 5, 0.3), toon(0xffffff, { map, grain: 0.12, rim: 0 }), [x, 2.5, WALL - 0.15]))
  wall(6.6, 0.4, repeat(tiles(['#22a39f', '#2bb3ac'], '#12707c'), 2.7, 2.05))
  wall(5.4, 6.6, repeat(tiles(['#ff8a5c', '#ff976b'], '#d9603a'), 2.2, 2.05))
  wall(5.6, -5.9, repeat(tiles(['#8c5bd6', '#9767df'], '#5c36a8'), 2.2, 2.05))
  const chrome = toon(COLORS.chrome, { rim: 0.6 })
  const drums = [0.55, 2.05].map((x) => {
    const inside = mesh(new THREE.CircleGeometry(0.5, 40), new THREE.MeshBasicMaterial({ color: 0xffe9a0 }), [x, 1.35, WALL + 0.012], [0, 0, 0], { cast: false, receive: false })
    const drum = group(...[0xff5f93, 0x37b6ff, 0xffffff, 0x7fd957, 0x8c5bd6].map((color, i) => mesh(ball(0.17, 1.2, 0.85, 0.3), toon(color), [Math.cos(i * 1.257) * 0.25, Math.sin(i * 1.257) * 0.25, 0.02], [0, 0, i], { cast: false })))
    drum.position.set(x, 1.35, WALL + 0.02)
    add(inside, drum, mesh(new THREE.TorusGeometry(0.55, 0.08, 14, 44), chrome, [x, 1.35, WALL + 0.04]))
    return drum
  })
  const purple = toon(0x7a4fd0, { rim: 0.4 })
  add(
    mesh(box(1.0, 2.05, 0.14, 0.05), purple, [-1.75, 1.15, WALL + 0.05]), mesh(ball(0.06), toon(COLORS.glove, { rim: 0.8 }), [-1.4, 1.1, WALL + 0.17]),
    mesh(box(1.22, 0.12, 0.2, 0.04), toon(COLORS.pink), [-1.75, 2.24, WALL + 0.06]), ...[-1, 1].map((s) => mesh(box(0.12, 2.15, 0.2, 0.04), toon(COLORS.pink), [-1.75 + s * 0.56, 1.18, WALL + 0.06])),
    mesh(box(3.6, 0.6, 0.12, 0.06), toon(0x2b1745), [1.25, 2.55, WALL + 0.08]),
    mesh(new THREE.PlaneGeometry(3.4, 0.66), new THREE.MeshBasicMaterial({ map: lettering('LAUNDROMAT', '#ff9dc8'), transparent: true, toneMapped: false }), [1.25, 2.55, WALL + 0.16], [0, 0, 0], { cast: false, receive: false }),
    mesh(new THREE.BoxGeometry(3.7, 0.07, 0.85), toon(0xffffff, { map: stripes('#ffffff', '#ff5f93', 14) }), [1.25, 2.12, WALL + 0.42], [0.35, 0, 0]),
  )
  const post = group(mesh(new THREE.CylinderGeometry(0.05, 0.09, 3, 14), toon(0x3a1f6b), [0, 1.5, 0]), mesh(ball(0.19), new THREE.MeshBasicMaterial({ color: 0xffe9a0 }), [0, 3.1, 0], [0, 0, 0], { cast: false }))
  post.position.set(3.5, 0.1, -1.15)
  const glow = glowing()
  glow.position.y = 3.1
  glow.scale.setScalar(2.2)
  post.add(glow)
  add(post)
  // The rest of town, minding its own business.
  const roll = dice(31)
  const blocks = new Heap(34, box(1, 1, 1, 0.12).translate(0, 0.5, 0), toon(0xffffff, { grain: 0.2, rim: 0.1 }), { cast: false })
  const panes = new Heap(68, new THREE.PlaneGeometry(0.34, 0.44), new THREE.MeshBasicMaterial({ color: 0xffe08a, side: THREE.DoubleSide }), { cast: false, receive: false })
  const matrix = new THREE.Matrix4()
  for (let i = 0; i < 34; i++) {
    const a = -0.35 + (i / 33) * (Math.PI + 0.7) // everywhere the laundromat isn't
    const x = Math.cos(a) * 19
    const z = 3 + Math.sin(a) * 15
    const h = roll(2.2, 5.6)
    blocks.setMatrixAt(i, matrix.compose(V(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -a + Math.PI / 2 + Math.PI, 0)), V(roll(2.2, 3.2), h, 2)))
    blocks.tint(i, [0x8a5cc9, 0xc9588f, 0x5f6cc9, 0xe0785f, 0x4f9aa8][i % 5])
    const inward = V(-Math.cos(a), 0, -Math.sin(a))
    for (let w = 0; w < 2; w++) panes.put(i * 2 + w, x + inward.x * 1.08 - inward.z * (w - 0.5) * 1.1, h * roll(0.45, 0.8), z + inward.z * 1.08 + inward.x * (w - 0.5) * 1.1, 1, [0, Math.atan2(inward.x, inward.z), 0])
  }
  add(blocks, panes)

  const clean = createCleanKid('teen')
  const cleaner = createCleaner()
  const fans = [0xff9dc8, 0xffe066, 0xa6f0d0].map(createFan)
  const sponge = createGoldSponge()
  const car = createCar()
  const rag = new Rag()
  // His half of the sign, over his shoulder on a stick.
  const half = createSign().left
  half.scale.setScalar(0.86)
  const stick = mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 10).translate(0, 0.5, 0), toon(0xa9683d, { grain: 0.4 }))
  car.root.add(cleaner, ...fans, sponge.root)
  sponge.root.position.set(1.42, 0.88, 0)
  sponge.root.rotation.y = Math.PI / 2 - 0.25
  sponge.root.scale.setScalar(0.62)
  add(clean, car.root, rag, half, stick)

  // What a puddle does when it meets a sports car.
  const drops = new Heap(260, new THREE.SphereGeometry(1, 18, 12), toon(0xa9775a, { rim: 0.5, grain: 0.3 }), { receive: false })
  const flying = Array.from({ length: 260 }, () => ({ x: roll(-0.9, 1.0), z: roll(-0.4, 0.4), vx: roll(-1.1, 1.0), vy: roll(1.4, 4.3), vz: roll(-4.4, -0.8), r: roll(0.018, 0.07), wait: roll(0, 0.28) }))
  add(drops)
  // some: how much of it. Lots of dark drops against a bright sky would flicker, so there's a limit.
  function splash(t, some) {
    drops.visible = t > 0 && t < 1.8
    if (!drops.visible) return
    flying.forEach(({ x, z, vx, vy, vz, r, wait }, i) => {
      const s = i < flying.length * some ? Math.max(0, t - wait) : 0
      const y = 0.03 + vy * s - 4.6 * s * s
      drops.put(i, 0.1 + x + vx * s, Math.max(0.02, y), 0.05 + Math.max(WALL + 0.1 - z, vz * s) + z, s > 0 && y > 0 && 0.1 + x + vx * s < 1.15 ? r * (1 + Math.min(0.5, s * 2)) : 0)
    })
  }
  // Mud on Clean himself. It covers all of him except his eyes, which have seen enough.
  const spots = Array.from({ length: 34 }, () => {
    const a = roll(-1.7, 1.7)
    const y = roll(0.04, 0.6)
    const r = 0.325 * Math.sqrt(Math.max(0.05, 1 - ((y - 0.24) / 0.46) ** 2))
    return { at: [Math.sin(a) * r, y, Math.cos(a) * r], r: roll(0.02, 0.055), face: Math.abs(a) < 0.62 && y > 0.17 && y < 0.54 }
  }).filter(({ face }) => !face)
  const goo = toon(0x54382a, { grain: 0.6, rim: 0.5 })
  const blobs = spots.map(({ at, r }) => mesh(ball(r, 1.15, 1, 0.8), goo, at, [0, 0, 0], { receive: false }))
  clean.body.add(...blobs)
  const skin = clean.skin.color.clone()
  const curls = clean.hair.children
  const suds = curls[0].material
  const white = suds.color.clone()
  const shine = suds.emissive.clone()
  const leafy = clean.sprig.children[1].material
  const leafGreen = leafy.color.clone()
  const homes = curls.map((curl) => curl.position.clone())
  function muddy(k) {
    clean.skin.color.copy(skin).lerp(MUD, k * 0.72)
    suds.color.copy(white).lerp(MUD, k * 0.8)
    suds.emissive.copy(shine).multiplyScalar(1 - k)
    leafy.color.copy(leafGreen).lerp(MUD, k * 0.7)
    blobs.forEach((blob) => blob.scale.setScalar(Math.max(0.001, k)))
    // Wet foam gives up.
    curls.forEach((curl, i) => {
      const { x, y, z } = homes[i]
      curl.position.set(x * (1 + 0.18 * k), y - (y - 0.5) * 0.42 * k, z * (1 + 0.18 * k))
    })
    clean.sprig.rotation.z = -1.5 * k
    clean.sprig.position.y = 0.814 - 0.16 * k
  }
  // One curl of foam that doesn't.
  const comeback = mesh(ball(0.105), suds.clone(), [0.02, 0.72, 0.1])
  comeback.material.color.copy(white)
  comeback.material.emissive.copy(shine)
  clean.body.add(comeback)
  const drips = Array.from({ length: 5 }, () => add(mesh(ball(0.028, 0.8, 1.25, 0.8), goo, [0, 0, 0], [0, 0, 0], { receive: false })))

  let drive = 0
  // Where the car is, and which way everything in it leans.
  function park(x, lean = 0) {
    drive = x
    car.root.position.set(x, Math.abs(Math.sin(x * 7)) * 0.012, 1.5)
    car.root.rotation.z = lean
    for (const wheel of car.wheels) wheel.rotation.z = -x / 0.33
  }
  function ride(clock, joy = 0) {
    cleaner.position.set(-0.34, 0.33, 0.3)
    cleaner.rotation.set(0, Math.PI / 2, 0)
    cleaner.feet.forEach((foot) => foot.set(foot.x, 0.1, 0.42))
    cleaner.hands[0].set(-0.16, 0.72, 0.5)
    cleaner.hands[1].set(0.16, 0.72, 0.5)
    cleaner.smile = 0.9
    fans.forEach((fan, i) => {
      fan.position.set(-1.0 + (i === 1 ? 0.06 : 0), 0.72 + Math.max(0, Math.sin(clock * 10 + i * 2)) * 0.13 * joy, (i - 1) * 0.46)
      fan.rotation.set(0, Math.PI / 2, 0)
      fan.look.copy(cleaner.getWorldPosition(V())).setY(1.6)
      fan.smile = 1
      if (joy > 0) fan.hands.forEach((hand, h) => hand.set((h ? 1 : -1) * 0.2, 0.62 + Math.sin(clock * 16 + i + h) * 0.06, 0.24))
    })
    sponge.awake = 1
  }
  const walkOn = { x: -0.15, z: -1.5 }
  const HERE = [walkOn.x, walkOn.z]
  const put = (x, z, turn) => {
    clean.position.set(x, 0.145, z)
    clean.rotation.set(0, turn, 0)
  }

  const beats = {
    walk({ time, k, length, clock }) {
      film(this.camera, { from: [-1.5, 1.35, 4.6], to: [0.1, 1.2, 4.6], at: [-1.7, 0.95, -1.5], then: [0.15, 0.85, -1.2], fov: 36 }, k, this.lens)
      muddy(0)
      const x = mix(-3.1, walkOn.x, during(time, 0, length))
      put(x, walkOn.z, Math.PI / 2 - 0.45)
      clean.walk(x * 3.1, 1)
      clean.look.set(x + 3, 1.2, 1)
      clean.smile = 1
      clean.hands[1].z += 0.05
      park(-15)
      ride(clock)
    },
    splash({ time: real, clock }) {
      // The bad bit takes its time.
      const time = real < 0.72 ? real : real < 1.7 ? 0.72 + (real - 0.72) * 0.42 : real - 0.5684
      const zoom = mix(-15, 2.35, 1 - (1 - during(time, 0, 1.5)) ** 2.1)
      film(this.camera, { from: [2.5, 1.05, -1.9], to: [2.1, 0.98, -1.75], at: [-0.7, 0.85, -0.45], then: [-0.35, 0.78, -1.1], fov: 42 }, during(real, 0, 2.6), this.lens)
      const hit = time - 0.72
      const drenched = eased(hit, 0.32, 0.6)
      muddy(drenched)
      const here = eased(time, 0, 0.4)
      put(walkOn.x, walkOn.z, mix(Math.PI / 2 - 0.45, 1.0, here))
      const shock = bump(hit, 0.32, 0.5)
      clean.look.set(time < 0.5 ? -6 : 0.8, 0.8, 1.4)
      clean.smile = time < 0.4 ? 0.8 : -0.4
      clean.lift = 1 - drenched
      clean.open = shock
      clean.hands.forEach((hand, i) => hand.lerp(V((i ? 1 : -1) * 0.62, 0.72, 0.3), Math.max(shock, 0.35 * drenched)))
      clean.body.position.x = -0.05 * shock
      clean.sleep = 0.45 * drenched
      park(zoom, 0.035 * bump(time, 1.35, 0.4))
      ride(clock, eased(time, 1.6, 1.9))
      splash(hit, this.calm ? 0.2 : 0.6)
    },
    taunt({ step, since, time, clock }) {
      muddy(1)
      put(...HERE, 0.75)
      clean.sleep = 0.45
      clean.smile = -0.3
      clean.look.set(2, 1.4, 1.5)
      park(2.35)
      ride(clock, step === 1 ? 1 : 0.35)
      cleaner.rotation.y = Math.PI + 0.42
      cleaner.position.set(-0.34, 0.35, 0.02)
      cleaner.look.set(-0.2, 0.75, -1.4)
      cleaner.body.rotation.x = 0.16
      cleaner.hands[0].set(-0.46, 0.75, 0.42)
      if (step <= 0) {
        // Leaning over the door, chin on fist.
        film(this.camera, { from: [2.6, 1.22, -1.75], to: [2.45, 1.3, -1.3], at: [2.02, 1.3, 1.5], fov: 34 }, during(time, 0, 3.8), this.lens)
        cleaner.hands[1].set(0.42, 0.62 + 0.08 * Math.sin(clock * 3), 0.5)
        cleaner.lift = bump(since, 0.35, 0.7)
      } else if (step === 1) {
        film(this.camera, { from: [0.0, 1.55, -1.0], to: [0.15, 1.5, -0.8], at: [1.42, 1.2, 1.45], fov: 36 }, during(since, 0, 1.7), this.lens)
        fans.forEach((fan, i) => {
          fan.rotation.y = Math.PI / 2 + 1.9
          fan.happy = i !== 1 || Math.sin(clock * 5) > 0
        })
      } else {
        film(this.camera, { from: [2.3, 1.4, -0.95], to: [2.2, 1.42, -0.55], at: [2.0, 1.38, 1.5], fov: 34 }, during(since, 0, 2.8), this.lens)
        cleaner.hands[1].set(0.56, 0.78, 0.36)
        cleaner.body.rotation.z = Math.sin(clock * 2.4) * 0.05
        cleaner.brow = 0.35
        cleaner.smile = 1
      }
    },
    leave({ time, k, clock }) {
      muddy(1)
      film(this.camera, { from: [-0.6, 1.05, 3.6], to: [-0.4, 0.98, 3.1], at: [0.7, 0.75, -0.6], then: [0.1, 0.68, -1.4], fov: 38 }, k, this.lens)
      put(...HERE, 0.5)
      const x = 2.35 + 17 * during(time, 0.12, 1.7) ** 1.9
      clean.look.set(Math.min(x, 9), 1, 1)
      clean.sleep = 0.4
      clean.smile = -0.5
      clean.body.rotation.x = 0.06
      park(x, -0.05 * bump(time, 0.35, 0.4))
      ride(clock, 1)
      cleaner.hands[0].set(-0.5, 1.35, 0.1)
      if (time > 0.15 && time < 0.9) particles.dust(V(x - 1.9, 0.12, 1.5), V(-1.6, 0.5, 0), 3)
    },
    vow({ time, k, length, clock, step, since }) {
      const [x, z] = HERE
      film(this.camera, { from: [x + 0.12, 0.98, z + 3.3], to: [x, 0.94, z + 2.15], at: [x, 0.66, z], then: [x, 0.76, z], fov: 34 }, during(time, 0, length - 1.6), this.lens)
      park(60)
      ride(clock)
      const rise = eased(time, 1.15, 1.75) // looks up
      const back = springy(time, length - 1.75, 0.8) // and something white pops out
      muddy(1)
      put(x, z, 0.08 * (1 - rise))
      clean.body.rotation.x = 0.13 * (1 - rise)
      clean.look.set(...(rise < 0.5 ? [x - 0.1, 0.2, z + 1] : [x, 0.95, z + 3]))
      clean.sleep = 0.4 * (1 - rise)
      clean.smile = mix(-0.7, step >= 0 && since > 1.2 ? 0.75 : 0.1, rise)
      clean.brow = mix(-0.8, 0.85, rise)
      // Wringing out the rag, quite hard.
      const wring = Math.sin(clock * 9) * 0.05 * (1 - eased(time, 1.0, 1.4))
      clean.hands[0].set(-0.13 - wring, 0.4 + wring, 0.45)
      clean.hands[1].set(0.13 + wring, 0.44 - wring, 0.45)
      const fist = springy(since, 0.2, 0.5) * (step >= 0 ? 1 : 0)
      clean.hands[1].lerp(V(0.4, 0.62, 0.42), fist)
      clean.curl = 1.1
      comeback.visible = back > 0
      comeback.scale.setScalar(Math.max(0.001, back))
      comeback.position.y = 0.6 + 0.12 * back
      clean.sprig.rotation.z = -1.5 + 1.6 * back
      clean.sprig.position.y = 0.654 + 0.16 * back
      drips.forEach((drip, i) => {
        const t = (time * 0.7 + i * 0.37) % 1.25
        const from = [[-0.2, 0.62], [0.24, 0.5], [-0.05, 0.3], [0.13, 0.28], [-0.32, 0.4]][i]
        const grown = Math.min(1, t * 2.4)
        const fall = Math.max(0, t - 0.45)
        drip.visible = true
        drip.scale.setScalar(grown)
        drip.position.set(x + from[0], Math.max(0.15, 0.3 + from[1] - fall * fall * 4), z + 0.38)
        if (drip.position.y <= 0.151) drip.visible = false
      })
    },
  }

  return {
    scene,
    voices: [[CLEAN, clean], [CLEANER, cleaner], [FANS, fans[0]]],
    cues: {
      walk: [0.1, 0.55, 1.0, 1.45, 1.9, 2.35].map((at) => [at, () => sound.footstep()]).concat([[2.4, () => sound.engine(1)]]),
      splash: [[0.72, () => sound.splash()], [1.5, () => clean.kick(-4)], [1.75, () => sound.screech()]],
      taunt: [[0.05, () => sound.engine(0)], [3.8, () => sound.crowd(0.3)]],
      leave: [[0.1, () => sound.engine(1)]],
      vow: [[0.3, () => sound.squeaky()], [0.75, () => sound.squeaky()], [4.65, () => { sound.pop(); sound.chime(); clean.kick(3); particles.stars(V(HERE[0], 1.1, HERE[1] + 0.3), 10, 0.5); particles.bubbles(V(HERE[0], 1.1, HERE[1] + 0.2), 10, 0.6) }]],
    },
    act(now) {
      const people = [clean, cleaner, ...fans]
      for (const who of people) who.rest()
      comeback.visible = drops.visible = false
      for (const drip of drips) drip.visible = false
      for (const drum of drums) drum.rotation.z = now.clock * 1.4
      glints.forEach((one, i) => (one.position.x = 0.15 - 0.5 + i * 0.5 + Math.sin(now.clock * 1.3 + i) * 0.05))
      beats[now.beat].call(now, now)
      for (const who of people) who.speak(now.mouth)
      if (now.mouth.speaker === FANS) fans.forEach((fan, i) => (fan.open = now.mouth.open * (0.7 + 0.3 * Math.sin(now.clock * 20 + i))))
      car.root.updateMatrixWorld()
      for (const who of people) who.update(now.dt, now.clock)
      sponge.look.set(now.beat === 'leave' ? clean.position.x : drive + 6, 0.8, 0)
      sponge.update(now.dt)
      car.look.set(drive + 9, 0.7, 1.5)
      for (const lamp of car.lamps) lamp.update(now.dt, car.look)
      // His half of the sign goes everywhere he goes.
      stick.visible = now.beat !== 'vow'
      if (stick.visible) {
        const grip = clean.arms[0].at.clone().applyMatrix4(clean.matrixWorld)
        const top = clean.localToWorld(V(-0.4, 1.12, -0.5))
        const way = top.clone().sub(grip)
        stick.position.copy(grip).addScaledVector(way, -0.12)
        stick.scale.y = way.length() * 1.2
        stick.quaternion.setFromUnitVectors(V(0, 1, 0), way.normalize())
        half.position.copy(top).add(V(0.33, 0, 0.03))
        half.rotation.set(0, 0, 0.12 + Math.sin(now.clock * 6) * 0.04)
        if (now.beat === 'splash') half.rotation.y = 0.9
      } else {
        half.position.set(HERE[0] - 0.42, 0.42, WALL + 0.42) // propped up behind him
        half.rotation.set(-0.16, 0.1, 0.05)
      }
      rag.position.copy(clean.arms[1].at).applyMatrix4(clean.matrixWorld)
      rag.grime.value = now.beat === 'walk' ? 0 : now.beat === 'splash' ? smooth(0.8, 1.2, now.time) : 1
      rag.scale.setScalar(0.95)
      rag.drape(0, now.clock, 0, 0, Math.sin(now.clock * 3) * 0.25)
      particles.update(now.dt, now.camera)
    },
  }
}
