// What's under the four cabins: a knitted net that throws you back, three owls who give marks for it, four ways up, and a bucket that comes along.
import * as THREE from 'three'
import { ABEL, ANNETTE, ETTA, HOO, LINEN, OWLBERT, OWLIVIA, RHONDA, SCARF } from './treelines.js'
import { BASKET_AT, HATCH, LINES, TREE_HOUSE, TRUNK } from './treehouse.js'
import { Spring, clamp, ease, group, lumpy, mesh, painting, toon } from './look.js'
import { LOUD } from './sterile.js'
import { eyes, mouth } from './folks.js'
import { melt, moving, still } from './melt.js'
import { tube } from './slashertree.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const paint = (color, rim = 0.45, grain = 0.4) => toon(color, { rim, grain })
const ball = (r, x = 1, y = 1, z = 1) => new THREE.SphereGeometry(r, 22, 15).scale(x, y, z)
const FLAT = { cast: false, receive: false }
const { minX, maxX, minZ, maxZ } = TREE_HOUSE.bounds
const LOOPS = 1.15 // loops of the net per meter

// One stitch after the other, along any path.
const knit = (points, thick, colors, stripe = 0.42) => {
  const curve = new THREE.CatmullRomCurve3(points)
  const long = curve.getLength()
  const pieces = Math.max(1, Math.round(long / stripe))
  return Array.from({ length: pieces }, (_, i) => {
    const part = new THREE.CatmullRomCurve3(Array.from({ length: 5 }, (__, n) => curve.getPointAt(clamp((i + n / 4) / pieces))))
    return mesh(lumpy(new THREE.TubeGeometry(part, 6, thick, 8), thick * 0.16, 26), paint(colors[i % colors.length], 0.5, 0.7))
  })
}

// home: from createHousehold(). onBoing(up): how high she throws him.
export function createNet(home, add) {
  const map = painting(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256)
    g.lineCap = 'round'
    // Two thick threads crossing, with little v's all along them.
    for (const [ax, ay, bx, by, color, dark] of [[-20, -20, 276, 276, '#ff8dbb', '#d95f93'], [276, -20, -20, 276, '#c9a2ff', '#9570d8']]) {
      g.strokeStyle = dark
      g.lineWidth = 46
      g.beginPath()
      g.moveTo(ax, ay)
      g.lineTo(bx, by)
      g.stroke()
      g.strokeStyle = color
      g.lineWidth = 11
      const turn = Math.atan2(by - ay, bx - ax)
      for (let i = 0; i < 26; i++) {
        const [x, y] = [ax + ((bx - ax) * i) / 25, ay + ((by - ay) * i) / 25]
        g.save()
        g.translate(x, y)
        g.rotate(turn)
        g.beginPath()
        g.moveTo(-8, -14)
        g.lineTo(4, 0)
        g.lineTo(-8, 14)
        g.stroke()
        g.restore()
      }
    }
  })
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.repeat.set((maxX - minX) * LOOPS, (maxZ - minZ) * LOOPS)
  const plane = new THREE.PlaneGeometry(maxX - minX, maxZ - minZ, 56, 45).rotateX(-Math.PI / 2)
  const wool = toon(0xffffff, { map, alphaTest: 0.5, side: THREE.DoubleSide, rim: 0.2, grain: 0.3 })
  const net = moving(mesh(plane, wool, [0, 0, 0], [0, 0, 0], { cast: true, receive: true }))
  add(net)
  const at = plane.attributes.position
  const edge = [V(minX, 0, minZ), V(0, -0.05, minZ), V(maxX, 0, minZ), V(maxX, -0.05, 0), V(maxX, 0, maxZ), V(0, -0.05, maxZ), V(minX, 0, maxZ), V(minX, -0.05, 0)]
  add(melt(still(group(...edge.flatMap((from, i) => knit([from, edge[(i + 1) % 8]], 0.12, [0xff6fa5, 0xfff0d2, 0x9a72e0], 0.5))))))
  // The front door is in the floor. There was no other place for it.
  const hatch = group(
    mesh(new THREE.TorusGeometry(HATCH.radius, 0.09, 10, 40).rotateX(Math.PI / 2), paint(0xc98f55), [0, 0.04, 0]),
    mesh(lumpy(tube(HATCH.radius - 0.03, HATCH.radius - 0.03, 0.06, 34), 0.01, 7), paint(0xe0523c, 0.6), [0, 0.02, 0]),
    mesh(new THREE.TorusGeometry(0.1, 0.022, 8, 22), paint(0xffc93f, 0.9), [0, 0.1, -0.32], [1.2, 0, 0]),
    ...[-1, 1].map((side) => mesh(new THREE.CapsuleGeometry(0.026, 0.12, 4, 8), paint(0xc98f55), [side * 0.36, 0.09, 0.42])),
  )
  hatch.position.set(HATCH.x, 0, HATCH.z)
  hatch.rotation.y = Math.PI // he reads it on his way out
  const says = painting(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256)
    g.fillStyle = '#fff6da'
    g.textAlign = 'center'
    g.font = `400 62px ${LOUD}`
    g.fillText('DOWN', 128, 122)
    g.font = `400 26px ${LOUD}`
    g.fillText('sorry about the drop', 128, 160)
  })
  hatch.add(mesh(new THREE.PlaneGeometry(0.95, 0.95).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: says, transparent: true, depthWrite: false }), [0, 0.056, 0], [0, 0, 0], FLAT))
  add(melt(hatch))

  // Where she is tied to him. That's also where her face is.
  const look = eyes(0.13, 0xe86a9d, [[-0.17, 0.2, 0.2], [0.17, 0.2, 0.2]])
  const lips = mouth(0.075, [0, -0.02, 0.28], 0x7c1840, 1.7)
  const bow = [-1, 1].map((side) => mesh(lumpy(ball(0.2, 1.25, 0.75, 0.5), 0.018, 11), paint(0x9a72e0, 0.6, 0.6), [side * 0.34, 0.42, 0.02], [0, 0, side * 0.35]))
  const face = group(mesh(lumpy(ball(0.32, 1.15, 0.86, 0.8), 0.02, 12), paint(0xff8dbb, 0.6, 0.7)), ...bow, mesh(ball(0.09), paint(0xffcf4d, 0.6), [0, 0.42, 0.08]), ...look, lips)
  const center = V(0, 0.42, TRUNK.radius + 0.42)
  face.position.copy(center).setY(0.32)
  home.add({ who: ANNETTE, body: face, center, radius: 0.42, top: 0.98, look, say: [lips], onPoke: (world) => (world.sound.boing(), (ripple = 0.001), spot.copy(center)) })
  const collar = Array.from({ length: 4 }, (_, i) => mesh(lumpy(new THREE.TorusGeometry(TRUNK.radius + 0.16 - i * 0.03, 0.12, 9, 40).rotateX(Math.PI / 2), 0.02, 9), paint([0xff8dbb, 0xfff0d2, 0x9a72e0, 0xfff0d2][i], 0.5, 0.7), [0, 0.06 + i * 0.2, 0]))
  add(melt(still(group(...collar))))

  const spot = V()
  const sinks = new Spring(0, 95, 5)
  let ripple = 0
  let still_ = false
  return {
    // He hit her, this hard.
    catch(where, hard) {
      spot.copy(where)
      ripple = 0.001
      sinks.speed = 2.2 + hard * 1.1
      look.forEach((eye) => eye.kick(5 - Math.random() * 10, 9))
    },
    // body: where he is. stands: whether he's on her.
    update(dt, { body, stands, calm }) {
      if (stands) spot.copy(body)
      sinks.target = stands ? 0.16 : 0
      const deep = Math.max(-0.35, sinks.update(dt))
      if (ripple) ripple = ripple > 2.2 ? 0 : ripple + dt
      const wave = calm ? 0 : ripple ? 0.16 * Math.exp(-ripple * 2.2) : 0
      if (Math.abs(deep) < 0.002 && !wave && still_) return
      still_ = Math.abs(deep) < 0.002 && !wave
      for (let i = 0; i < at.count; i++) {
        const [x, z] = [at.getX(i), at.getZ(i)]
        const far = Math.hypot(x - spot.x, z - spot.z)
        const rim = clamp(Math.min(x - minX, maxX - x, z - minZ, maxZ - z) / 0.8)
        at.setY(i, -0.02 - rim * (deep * Math.exp(-far * far * 0.75) + deep * 0.3 * Math.exp(-far * 0.7) + wave * Math.sin(far * 3.4 - ripple * 13) * Math.exp(-far * 0.35)))
      }
      at.needsUpdate = true
      plane.computeVertexNormals()
    },
  }
}

// Four ways up. None of them was made for it.
export function createWaysUp(home, add, words) {
  const by = Object.fromEntries(LINES.map((line) => [line.id, line]))
  const out = ({ x }) => -Math.sign(x) // which way is the middle
  const sign = ({ x, z }, name, small, color) => {
    const board = words.board(0.86, 0.43, [[name, 74], [small, 40]], color, '#ffffff')
    const made = group(board, mesh(lumpy(new THREE.BoxGeometry(0.96, 0.52, 0.05, 6, 4, 1), 0.012, 9), paint(0x9a6a50), [0, 0, -0.035]), mesh(tube(0.03, 0.035, 0.9, 8), paint(0x7a5568), [0, -0.52, -0.05]))
    made.position.set(x - Math.sign(x) * 0.02, 0.95, z + Math.sign(z) * 1.05)
    made.rotation.y = -Math.sign(x) * (z > 0 ? 1.15 : 0.45)
    return made
  }
  const face = (who, line, y, lid, body, color, reach = 0.3) => {
    const turn = -Math.sign(line.x) * Math.PI / 2 // toward the middle
    const look = eyes(0.085, lid, [[-0.11, 0.05, 0.1], [0.11, 0.05, 0.1]])
    const lips = mouth(0.045, [0, -0.1, 0.12], color, 1.6)
    const all = group(...body, ...look, lips)
    all.position.set(line.x + out(line) * 0.02, y, line.z)
    all.rotation.y = Math.PI / 2 * Math.sign(-line.x)
    home.add({ who, body: all, center: V(line.x + out(line) * 0.08, y, line.z), radius: reach, top: y + 0.4, look, say: [lips], turn })
  }
  // The den: an honest rope ladder.
  {
    const line = by.den
    const wood = paint(0xc98f55, 0.4, 0.6)
    const rope = paint(0xe8d2a8, 0.4, 0.6)
    const rungs = Array.from({ length: 7 }, (_, i) => mesh(lumpy(tube(0.035, 0.035, 0.66, 9).rotateX(Math.PI / 2), 0.008, 16), wood, [0, 0.16 + i * 0.33, 0], [Math.sin(i * 7) * 0.07, 0, 0]))
    const made = still(group(...rungs, ...[-1, 1].map((side) => mesh(lumpy(tube(0.022, 0.022, line.high + 0.5, 7, 1), 0.01, 8), rope, [0, line.high / 2 + 0.1, side * 0.3]))))
    made.position.set(line.x, 0, line.z)
    add(melt(made))
    face(RHONDA, line, 0.98, 0xb87a45, [mesh(lumpy(ball(0.17, 1.5, 0.8, 0.45), 0.012, 12), wood)], 0x5a2c1a)
  }
  // The kitchen: a scarf.
  {
    const line = by.kitchen
    const long = line.high + 0.5
    const stripes = Math.round(long / 0.3)
    const made = still(group(...Array.from({ length: stripes }, (_, i) => mesh(lumpy(new THREE.BoxGeometry(0.075, 0.31, 0.62, 1, 3, 5), 0.02, 9), paint([0xff6fa5, 0xfff0d2, 0x62d3c2, 0xfff0d2][i % 4], 0.5, 0.75), [Math.sin(i * 0.9) * 0.015, 0.2 + i * 0.3, 0])), ...Array.from({ length: 7 }, (_, i) => mesh(new THREE.CapsuleGeometry(0.016, 0.13, 3, 6), paint(0xff6fa5), [0, 0.0, (i - 3) * 0.09]))))
    made.position.set(line.x, 0.05, line.z)
    add(melt(made))
    face(SCARF, line, 1.0, 0xe05a90, [mesh(lumpy(ball(0.2, 1.3, 0.85, 0.42), 0.014, 12), paint(0xff6fa5, 0.6, 0.7))], 0x7c1840)
  }
  // The bedroom: bed sheets, knotted together. They were going to be used to get out.
  {
    const line = by.bedroom
    const tones = [0x8fd4f5, 0xffd9e8, 0xfff3b0, 0xc9f0c0, 0xd9c6ff, 0xffd3b0]
    const each = (line.high + 0.4) / 6
    const made = still(group(...tones.flatMap((tone, i) => [
      mesh(lumpy(new THREE.CylinderGeometry(0.07, 0.07, each, 12, 5).scale(1, 1, 2.1), 0.03, 7), paint(tone, 0.45, 0.35), [0, (i + 0.5) * each, 0]),
      mesh(lumpy(ball(0.125, 1, 0.8, 1.25), 0.03, 14), paint(tone, 0.5, 0.35), [0, (i + 1) * each, 0]),
      ...[-1, 1].map((side) => mesh(lumpy(new THREE.ConeGeometry(0.085, 0.24, 7), 0.012, 14), paint(tone, 0.5, 0.35), [0, (i + 1) * each + 0.03, side * 0.19], [side * -2.1, 0, 0])),
    ])))
    made.position.set(line.x, 0, line.z)
    add(melt(made))
    face(LINEN, line, 0.5, 0x7ab8dc, [mesh(lumpy(ball(0.17, 1.3, 0.95, 0.5), 0.014, 12), paint(0x8fd4f5, 0.6))], 0x2a4a72)
  }
  // The stage: the longest guitar cable in town.
  {
    const line = by.stage
    const spiral = Array.from({ length: 84 }, (_, i) => V(Math.cos(i * 0.85) * 0.055, 0.05 + (i / 83) * (line.high + 0.4), Math.sin(i * 0.85) * 0.12))
    const made = still(group(
      mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiral), 260, 0.045, 7), paint(0x3a2f5c, 0.9, 0.2)),
      ...Array.from({ length: 12 }, (_, i) => mesh(new THREE.TorusGeometry(0.17, 0.022, 7, 20).rotateX(Math.PI / 2), paint([0xffcf4d, 0xff6fa5][i % 2], 0.7), [0, 0.5 + i * 0.66, 0])),
    ))
    made.position.set(line.x, 0, line.z)
    add(melt(made))
    face(ABEL, line, 1.02, 0x574a86, [mesh(tube(0.13, 0.15, 0.34, 18), paint(0x4a3f72, 0.9)), mesh(tube(0.05, 0.05, 0.16, 12), paint(0xd6deee, 1), [0, -0.24, 0])], 0xff9dc8)
  }
  add(melt(still(group(
    sign(by.den, 'KNITTING', 'mind the needles', '#e0523c'), sign(by.kitchen, 'KITCHEN', 'it is only jam', '#2fae8f'),
    sign(by.bedroom, 'BED', 'say hi to Keith', '#4f7df0'), sign(by.stage, 'NOISE', 'noon. one second.', '#8c5bd6'),
  ))))
}

// She hangs around with everybody.
export function createEtta(add, scene) {
  const tin = paint(0x8fc4e8, 0.8, 0.2)
  const look = eyes(0.085, 0x6fa3c8, [[-0.1, 0.03, 0.27], [0.1, 0.03, 0.27]])
  const lips = mouth(0.045, [0, -0.13, 0.255], 0x24426a, 1.7)
  const water = moving(mesh(new THREE.CircleGeometry(0.24, 30).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7fe3f5 }), [0, 0.15, 0], [0, 0, 0], FLAT))
  const body = group(
    mesh(tube(0.29, 0.22, 0.5, 30).translate(0, -0.03, 0), tin), mesh(new THREE.TorusGeometry(0.29, 0.024, 8, 34).rotateX(Math.PI / 2), paint(0xffc93f, 0.9), [0, 0.22, 0]),
    mesh(new THREE.TorusGeometry(0.255, 0.014, 6, 34).rotateX(Math.PI / 2), paint(0xffc93f, 0.9), [0, -0.08, 0]), mesh(new THREE.TorusGeometry(0.29, 0.014, 7, 26, Math.PI), paint(0x6a7f9c, 0.8), [0, 0.22, 0], [0, Math.PI / 2, 0]),
    ...look, lips, water,
  )
  const rope = moving(mesh(tube(0.016, 0.016, 1, 6).translate(0, 0.5, 0), paint(0xe8d2a8), [0, 0, 0], [0, 0, 0], { cast: true }))
  const wheel = moving(mesh(new THREE.TorusGeometry(0.16, 0.05, 10, 26), paint(0xc98f55), [0, 0, 0]))
  const root = moving(group(body))
  melt(body)
  scene.add(root, rope, wheel)
  const at = V(BASKET_AT.net.x, BASKET_AT.net.y, BASKET_AT.net.z)
  const center = at.clone()
  const over = at.clone()
  const squash = new Spring(1, 190, 8)
  const swing = new Spring(0, 26, 1.8)
  let gulp = 0
  let where = 'net'
  let wait = 0
  return {
    root, who: ETTA, talking: 0, center, mouth: over, radius: 0.36, cleans: ['rag', 'vacuum', 'duster'], rinses: true,
    get top() { return at.y + 0.62 },
    react(world) {
      squash.speed = -3
      swing.speed += 3
      look.forEach((eye) => eye.kick(5 - Math.random() * 10, 7))
      world.sound.clink()
    },
    take(world, seconds) {
      gulp = seconds
      world.sound.sploort()
      world.particles.bubbles(over.clone(), 26, 0.9)
    },
    swallow: () => (squash.speed = -4),
    // Right there, without the way.
    jump(cabin) {
      where = cabin
      at.set(BASKET_AT[cabin].x, BASKET_AT[cabin].y, BASKET_AT[cabin].z)
    },
    // cabin: where he is.
    update(dt, t, { calm, lookAt, hungry, cabin, sound }) {
      gulp = Math.max(0, gulp - dt)
      if (cabin !== where && (wait += dt) > 0.35) {
        where = cabin
        wait = 0
        sound.creak()
      } else if (cabin === where) wait = 0
      const to = BASKET_AT[where]
      const before = at.y
      const far = Math.hypot(to.x - at.x, to.y - at.y, to.z - at.z)
      if (far > 0.004) {
        const step = Math.min(1, (Math.min(5.5, 0.5 + far * 2.6) * dt) / far)
        at.set(at.x + (to.x - at.x) * step, at.y + (to.y - at.y) * step, at.z + (to.z - at.z) * step)
        // Around him, not through him.
        const near = Math.hypot(at.x, at.z)
        if (near < TRUNK.radius + 0.45) (at.x *= (TRUNK.radius + 0.45) / near, at.z *= (TRUNK.radius + 0.45) / near)
      }
      swing.target = calm ? 0 : clamp((to.x - at.x) * 0.25, -0.35, 0.35) + Math.sin(t * 1.3) * 0.035
      const tilt = swing.update(dt)
      root.position.copy(at)
      root.rotation.set(0, Math.atan2(lookAt.x - at.x, lookAt.z - at.z), calm ? 0 : tilt)
      const tall = clamp(squash.update(dt), 0.75, 1.3)
      const fat = 1 + (1 - tall) * 0.4
      body.scale.set(fat, tall, fat)
      wheel.position.set(at.x, 11.1, at.z)
      wheel.rotation.z = -at.y * 5
      rope.position.set(at.x, at.y + 0.5, at.z)
      rope.scale.y = 10.6 - at.y
      center.copy(at)
      over.set(at.x, at.y + 0.2, at.z)
      water.position.y = 0.15 + (hungry || gulp ? 0.04 : 0) + (calm ? 0 : Math.sin(t * 2.2) * 0.006 + (at.y - before) * 0.3)
      lips.scale.y = ease(lips.scale.y, 0.28 + Math.max(this.talking, hungry ? 0.8 : 0, gulp ? 1 : 0) * 1.1, 18, dt)
      look.forEach((eye) => eye.update(dt, lookAt))
    },
  }
}

// Three judges on a branch. They take it very seriously.
export function createJury(home, scene) {
  const branchAt = V(0, 2.72, TRUNK.radius + 0.55)
  const log = mesh(lumpy(tube(0.085, 0.1, 2.5, 12).rotateZ(Math.PI / 2), 0.02, 7), paint(0x7a5568, 0.35, 0.8), branchAt.toArray())
  const arm = mesh(lumpy(tube(0.09, 0.14, 0.9, 10).rotateX(Math.PI / 2 - 0.35), 0.02, 7), paint(0x7a5568, 0.35, 0.8), [0, 2.56, TRUNK.radius + 0.12])
  scene.add(melt(still(group(log, arm))))
  const birds = [
    { who: OWLBERT, x: -0.78, fur: 0x8a6fb0, belly: 0xd9c6f0, size: 1.04, wears: 'glasses' },
    { who: OWLIVIA, x: 0, fur: 0xe08ab0, belly: 0xffe0ec, size: 0.94, wears: 'cardigan' },
    { who: HOO, x: 0.78, fur: 0x5f6f8f, belly: 0xb8c4da, size: 1, wears: 'hat' },
  ].map(({ who, x, fur, belly, size, wears }) => {
    const coat = paint(fur, 0.6, 0.7)
    const look = eyes(0.098, fur, [[-0.1, 0.42, 0.15], [0.1, 0.42, 0.15]], { sleepy: wears === 'hat' ? 0.35 : 0.05 })
    const beak = moving(mesh(new THREE.ConeGeometry(0.036, 0.09, 8), paint(0xffb52e, 0.7), [0, 0.33, 0.215], [2.7, 0, 0]))
    const extras = {
      glasses: [...[-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.115, 0.013, 7, 26), paint(0x2b1745, 0.9), [side * 0.105, 0.42, 0.225])), mesh(tube(0.008, 0.008, 0.05, 6).rotateZ(Math.PI / 2), paint(0x2b1745), [0, 0.43, 0.24])],
      cardigan: [mesh(lumpy(new THREE.CylinderGeometry(0.215, 0.235, 0.22, 20, 3, true, 0.35, 5.6), 0.01, 20), toon(0x62d3c2, { grain: 0.8, rim: 0.5, side: THREE.DoubleSide }), [0, 0.15, 0]), ...[0.1, 0.18].map((y) => mesh(ball(0.016), paint(0xffcf4d), [0.075, y, 0.222]))],
      hat: [mesh(tube(0.125, 0.15, 0.13, 20), paint(0x7a6a58, 0.5), [0, 0.6, -0.01]), mesh(tube(0.21, 0.22, 0.02, 26), paint(0x7a6a58, 0.5), [0, 0.535, 0.01], [0.12, 0, 0]), mesh(tube(0.128, 0.151, 0.03, 20), paint(0x3a2f4c), [0, 0.555, -0.01])],
    }[wears]
    const body = group(
      mesh(lumpy(ball(0.21, 1, 1.28, 0.92), 0.012, 14), coat, [0, 0.25, 0]), mesh(ball(0.15, 1, 1.15, 0.5), paint(belly, 0.4, 0.6), [0, 0.2, 0.125]),
      ...[-1, 1].map((side) => mesh(new THREE.ConeGeometry(0.05, 0.13, 7), coat, [side * 0.12, 0.555, 0.02], [0, 0, side * -0.45])), ...[-1, 1].map((side) => mesh(new THREE.CapsuleGeometry(0.02, 0.05, 3, 6).rotateX(Math.PI / 2), paint(0xffb52e), [side * 0.07, 0.005, 0.1])),
      ...extras, ...look, beak,
    )
    // One wing holds up the card.
    const canvas = document.createElement('canvas')
    Object.assign(canvas, { width: 128, height: 128 })
    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    const card = moving(group(mesh(new THREE.BoxGeometry(0.36, 0.36, 0.02), paint(0xffffff, 0.2, 0), [0, 0.22, 0]), mesh(new THREE.PlaneGeometry(0.35, 0.35), new THREE.MeshBasicMaterial({ map }), [0, 0.22, 0.0115], [0, 0, 0], FLAT), mesh(tube(0.012, 0.012, 0.3, 6), paint(0xc98f55), [0, 0, -0.005])))
    const wing = moving(mesh(lumpy(ball(0.15, 0.42, 1.2, 0.8), 0.008, 16), coat, [0, 0, 0]))
    const other = moving(mesh(lumpy(ball(0.15, 0.42, 1.2, 0.8), 0.008, 16), coat, [-0.2, 0.24, 0]))
    body.add(card, wing, other)
    melt(body)
    const root = moving(group(body))
    root.position.set(x, branchAt.y + 0.08, branchAt.z)
    root.scale.setScalar(size)
    const hop = new Spring(0, 160, 7)
    const center = V(x, branchAt.y + 0.36, branchAt.z)
    let raised = 0
    let up = 0
    const bird = {
      who, center,
      // mark: 1 to 10. seconds: how long the card stays up.
      show(mark, seconds) {
        const g = canvas.getContext('2d')
        g.fillStyle = mark === 10 ? '#ffd84a' : '#ffffff'
        g.fillRect(0, 0, 128, 128)
        g.strokeStyle = '#2b1745'
        g.lineWidth = 7
        g.strokeRect(4, 4, 120, 120)
        g.fillStyle = mark >= 8 ? '#e0304a' : '#2b1745'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        const text = String(mark)
        g.font = `400 ${text.length > 2 ? 66 : 92}px ${LOUD}`
        g.fillText(text, 64, 69, 108)
        map.needsUpdate = true
        raised = seconds
        hop.speed = 1.6 + mark * 0.12
      },
      hop: (hard) => (hop.speed = Math.max(hop.speed, hard)),
      hush: () => (raised = 0),
    }
    home.add({
      who, body: root, center, radius: 0.34, top: center.y + 0.42, look, onPoke: (world) => (world.sound.hoot(wears === 'cardigan' ? 1 : wears === 'hat' ? 0 : 0.5), (hop.speed = 1.6)),
      onUpdate(dt, t, world, talking) {
        raised = Math.max(0, raised - dt)
        up = ease(up, raised ? 1 : 0, 11, dt)
        const high = Math.max(0, hop.update(dt))
        body.position.y = high * 0.35
        body.rotation.z = world.calm ? 0 : Math.sin(t * 1.1 + x * 3) * 0.035
        const flap = world.calm ? 0 : Math.min(1, high * 2.4) * Math.sin(t * 34) * 0.7
        wing.position.set(0.2 + up * 0.05, 0.24 + up * 0.13, up * 0.06)
        wing.rotation.set(-up * 0.4, 0, 0.12 + up * 2.3 + flap)
        other.rotation.z = -0.12 - flap
        card.visible = up > 0.02
        card.position.set(0.26, 0.34 + up * 0.2, 0.12)
        card.rotation.z = -0.1 + (1 - up) * -1.4
        card.scale.setScalar(Math.max(0.01, up))
        beak.scale.y = 1 + talking * 0.5
        beak.rotation.x = 2.7 - talking * 0.35
      },
    })
    return bird
  })
  return { birds, at: branchAt }
}
