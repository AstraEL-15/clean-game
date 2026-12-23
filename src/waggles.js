// Waggles: a soap crate on four wheels that have never met. She thinks she's a puppy, and nobody has the heart to tell her.
import * as THREE from 'three'
import { COLORS, Spring, box as rounded, clamp, ease, group, mesh, toon } from './look.js'
import { eyes, mouth } from './folks.js'
import { NoodleArm } from './noodle.js'
import { RAMP, RAMPS, ground } from './townmap.js'
import { melt, moving, still } from './melt.js'
import { stripes } from './yard.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const box = (w, h, d, radius, lump) => rounded(w, h, d, radius, lump, 2)
const tube = (top, bottom, tall, sides = 20) => new THREE.CylinderGeometry(top, bottom, tall, sides)
const NONE = [0, 0, 0]
const TEAL = 0x22b8a8
const DARK = 0x3a2360
const wood = (color) => toon(color, { grain: 0.45, rim: 0.4 })

// Four wheels off four different things. Each lies on its side, so it rolls round x.
const flat = (...parts) => {
  const wheel = group(...parts)
  wheel.rotation.z = Math.PI / 2
  return group(wheel)
}
const WHEELS = [
  // Off a roller skate.
  { r: 0.1, at: [-0.27, -0.33], build: () => flat(mesh(tube(0.1, 0.1, 0.09, 22), toon(0xff4f7b, { rim: 0.6 })), mesh(tube(0.045, 0.045, 0.1, 14), toon(0xffffff)), ...[0, 1, 2].map((i) => mesh(box(0.02, 0.105, 0.05, 0.006), toon(0xffd6e2), [Math.sin(i * 2.1) * 0.07, 0, Math.cos(i * 2.1) * 0.07]))) },
  // The lid of a jam jar.
  { r: 0.13, at: [0.27, -0.33], build: () => flat(mesh(tube(0.13, 0.13, 0.05, 26), toon(0xffc21a, { rim: 0.7 })), mesh(tube(0.108, 0.108, 0.056, 26), toon(0xffe48a)), mesh(box(0.13, 0.06, 0.035, 0.008), toon(0xe0345f))) },
  // Off a tricycle.
  { r: 0.17, at: [-0.29, 0.33], build: () => flat(mesh(new THREE.TorusGeometry(0.145, 0.028, 10, 28).rotateX(Math.PI / 2), toon(DARK, { rim: 0.5 })), mesh(tube(0.035, 0.035, 0.09, 12), toon(COLORS.chrome, { rim: 0.8 })), ...[0, 1, 2].map((i) => mesh(box(0.28, 0.014, 0.018, 0.004), toon(COLORS.chrome, { rim: 0.8 }), NONE, [0, (i * Math.PI) / 3, 0]))) },
  // Off a trolley. It has always wanted to go somewhere else.
  { r: 0.12, at: [0.28, 0.33], wobbly: true, build: () => flat(mesh(tube(0.12, 0.12, 0.06, 22), toon(0x37b6ff, { rim: 0.6 })), mesh(tube(0.05, 0.05, 0.07, 12), toon(0xd9f1ff)), mesh(box(0.05, 0.065, 0.1, 0.01), toon(0x1f7fc4), [0.05, 0, 0])) },
]

// words: from createWords().
export function createWaggles(words) {
  const [pine, teal] = [wood(0xf0b765), wood(TEAL)]
  const label = (turn, x) => {
    const sign = words.board(0.62, 0.2, [['SOAP', 92], ['none left', 40]], '#fff6e0', '#e0345f')
    sign.position.set(x, 0.42, 0.02)
    sign.rotation.y = turn
    return sign
  }
  const towel = toon(0xffffff, { map: stripes('#ff8fb5', '#fff3f7', 6), rim: 0.3 })
  const crate = group(
    mesh(box(0.56, 0.05, 0.94, 0.015), pine, [0, 0.24, 0]),
    ...[-1, 1].flatMap((side) => [0.32, 0.47].map((y, i) => mesh(box(0.04, 0.125, 0.98, 0.014, 0.004), i ? teal : pine, [side * 0.29, y, 0]))),
    ...[0.32, 0.47].map((y, i) => mesh(box(0.56, 0.125, 0.04, 0.014, 0.004), i ? teal : pine, [0, y, 0.47])),
    ...[-1, 1].flatMap((side) => [-0.44, 0.44].map((z) => mesh(box(0.05, 0.34, 0.05, 0.012), wood(0xc98a3c), [side * 0.26, 0.4, z]))),
    mesh(box(0.6, 0.46, 0.06, 0.05), teal, [0, 0.46, -0.48]), // her face
    label(Math.PI / 2, 0.313), label(-Math.PI / 2, -0.313),
    mesh(box(0.44, 0.09, 0.4, 0.04, 0.008), towel, [0, 0.31, 0.2]), // the good seat
    mesh(tube(0.012, 0.012, 0.56, 8).rotateZ(Math.PI / 2), toon(COLORS.chrome), [0, 0.12, -0.33]), mesh(tube(0.012, 0.012, 0.58, 8).rotateZ(Math.PI / 2), toon(COLORS.chrome), [0, 0.15, 0.33]),
    mesh(new THREE.TorusGeometry(0.035, 0.01, 8, 18), toon(COLORS.chrome, { rim: 0.8 }), [0, 0.3, -0.53]),
    // Freckles, or woodworm. She says freckles.
    ...[[-0.19, 0.47], [-0.23, 0.42], [0.19, 0.47], [0.23, 0.42]].map(([x, y]) => mesh(new THREE.SphereGeometry(0.013, 8, 6), toon(0x137a70), [x, y, -0.512])),
  )
  // A mouth that faces forward, with a tongue that catches the wind.
  const lips = mouth(0.075, [0, 0.42, -0.515])
  const tongue = moving(group(mesh(box(0.085, 0.17, 0.022, 0.011), toon(0xff7d9d, { rim: 0.4 }), [0, -0.075, 0])))
  tongue.position.set(0.02, 0.4, -0.53)
  // Two eyes that look over the edge, and two socks for ears.
  const look = eyes(0.092, TEAL, [[-0.1, 0, 0], [0.1, 0, 0]])
  const ears = [-1, 1].map((side) => {
    const ear = moving(group(mesh(box(0.1, 0.24, 0.035, 0.017, 0.004), toon(side < 0 ? 0xff8fb5 : 0xffd83d, { rim: 0.3 }), [0, -0.1, 0]), mesh(box(0.105, 0.05, 0.04, 0.018), toon(0xffffff), [0, -0.2, 0])))
    ear.position.set(side * 0.27, 0.05, 0.01)
    return ear
  })
  const head = moving(group(...look, ...ears))
  head.position.set(0, 0.7, -0.47)
  head.rotation.y = Math.PI
  // Her tail used to clean bottles.
  const bristle = [0xff8fb5, 0xffffff, 0xff8fb5, 0xffffff].map((color, i) => mesh(new THREE.TorusGeometry(0.034 + 0.004 * (i % 2), 0.022, 7, 16).rotateX(Math.PI / 2), toon(color, { grain: 0.5 }), [0, 0.17 + i * 0.035, 0]))
  const tail = moving(group(mesh(tube(0.009, 0.009, 0.3, 8), toon(COLORS.chrome), [0, 0.15, 0]), ...bristle))
  tail.position.set(0, 0.5, 0.49)
  // You steer her with a plunger. It's stuck. It has always been stuck.
  const stick = moving(group(mesh(tube(0.016, 0.018, 0.46, 12), wood(0xe8b070), [0, 0.25, 0]), mesh(new THREE.SphereGeometry(0.085, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(0xe0345f, { rim: 0.6 })), mesh(new THREE.SphereGeometry(0.026, 14, 10), toon(0xffc21a, { rim: 0.7 }), [0, 0.48, 0])))
  stick.position.set(0.215, 0.265, -0.27)
  const wheels = WHEELS.map(({ r, at: [x, z], build, wobbly }) => {
    const spin = moving(build())
    const steer = moving(group(spin))
    steer.position.set(x, r, z)
    return { r, spin, steer, wobbly, front: z < 0, turned: 0 }
  })
  const sale = moving(group(mesh(tube(0.012, 0.012, 0.7, 8), wood(0xc98a3c), [0, 0.35, 0]), mesh(box(0.46, 0.26, 0.03, 0.012), pine, [0, 0.72, 0])))
  const [front, back] = [0, 1].map(() => words.board(0.42, 0.22, [['FREE', 90], ['to a good hill', 52]], '#fffaf0', '#e0345f'))
  front.position.set(0, 0.72, 0.017)
  back.position.set(0, 0.72, -0.017)
  back.rotation.y = Math.PI
  sale.add(front, back)
  sale.position.set(-0.2, 0.26, 0.36)
  const inner = group(crate, lips, tongue, head, tail, stick, sale, ...wheels.map(({ steer }) => steer))
  const root = group(moving(inner))
  root.rotation.order = 'YXZ'
  melt(root)
  const rope = new NoodleArm(toon(0xff8fb5, { rim: 0.4 }), 0.017)

  const tilt = { x: 0, z: 0 }
  const facing = new Spring(Math.PI, 60, 9) // which way her eyes are: PI is ahead, 0 is at whoever sits in her
  const bounce = new Spring(0, 190, 9)
  const spinning = new Spring(0, 40, 7)
  const slip = V()
  const was = V(NaN)
  const hitch = V()
  const sag = V()
  let steering = 0
  let wag = 0
  let joy = 0
  let skipping = 0 // from 1 to 0, while she hops over something
  let blown = 0
  let ahead = true
  return {
    root, rope, look, lips,
    faces: [...look, lips, tongue],
    // Where whoever steers puts his hand.
    grip(out, { x, y, z, heading }) {
      root.position.set(x, y, z) // where she'll be when this is drawn
      root.rotation.y = heading
      return stick.localToWorld(out.set(0, 0.475, 0))
    },
    bump: (push = 4) => (bounce.speed -= push),
    // All the way round, because that's how good that was.
    twirl: () => (spinning.value -= Math.PI * 2),
    cheer: (seconds = 2.5) => (joy = Math.max(joy, seconds)),
    skip: () => (skipping = 1),
    get sale() { return sale.visible },
    set sale(on) { sale.visible = on },
    // wagon: from createWagon(). him: where Clean's hip is, while she's on her leash. talking: how open her mouth is.
    update(dt, wagon, { him, calm, time, talking }) {
      const { x, y, z, heading, vx, vz, mode, flying } = wagon
      const speed = Math.hypot(vx, vz)
      const [fx, fz] = [-Math.sin(heading), -Math.cos(heading)]
      const along = vx * fx + vz * fz
      if (skipping === 1) slip.set(was.x - x, was.y - y, was.z - z) // she's there already. This is what it looks like
      if (Number.isNaN(was.x) || slip.lengthSq() > 60) slip.set(0, 0, 0)
      skipping = Math.max(0, skipping - dt * 2.6)
      root.position.set(x + slip.x * skipping, y + slip.y * skipping + Math.sin(skipping * Math.PI) * 0.9, z + slip.z * skipping)
      was.copy(root.position)
      // Leans with the hill, and leans back in the air.
      const e = 0.3
      const up = (ax, az) => ground(x + ax * e, z + az * e)
      const pitch = flying ? clamp(wagon.vy * 0.07, -0.3, 0.3) : wagon.afloat ? (calm ? 0 : Math.sin(time * 1.9) * 0.05) : Math.atan2(up(fx, fz) - up(-fx, -fz), 2 * e)
      const roll = flying ? 0 : wagon.afloat ? (calm ? 0 : Math.sin(time * 1.4) * 0.06) : Math.atan2(up(-fz, fx) - up(fz, -fx), 2 * e)
      tilt.x = ease(tilt.x, clamp(pitch, -0.8, 0.8), flying ? 5 : 14, dt)
      tilt.z = ease(tilt.z, clamp(roll, -0.7, 0.7), flying ? 5 : 14, dt)
      root.rotation.set(tilt.x, heading, tilt.z)
      const turning = Number.isFinite(wagon.was) ? Math.atan2(Math.sin(heading - wagon.was), Math.cos(heading - wagon.was)) / Math.max(dt, 0.001) : 0
      wagon.was = heading
      steering = ease(steering, clamp(turning * 0.3, -1, 1), 9, dt)
      const squash = clamp(bounce.update(dt), -0.35, 0.35)
      const rattle = calm ? 0 : Math.sin(time * 47) * Math.min(1, speed / 9) * 0.008
      inner.scale.set(1 - squash * 0.35, 1 + squash, 1 - squash * 0.35)
      inner.position.y = (flying ? 0 : Math.abs(rattle)) + (mode === 'ridden' || calm ? 0 : Math.abs(Math.sin(time * 9)) * 0.03 * Math.min(1, joy))
      inner.rotation.y = calm ? 0 : spinning.update(dt)
      inner.rotation.z = -steering * 0.06 * Math.min(1, speed / 4)
      stick.rotation.set(-0.12 - clamp(along * 0.02, -0.1, 0.16), 0, -0.16 + steering * 0.4) // leans out, so she can still see him
      for (const wheel of wheels) {
        wheel.turned -= (along * dt) / wheel.r
        wheel.spin.rotation.x = wheel.turned
        wheel.steer.rotation.y = (wheel.front ? steering * 0.5 : 0) + (wheel.wobbly && !calm ? Math.sin(time * 19) * 0.3 * Math.min(1, speed / 2) : 0)
      }
      // --- The puppy part ---
      joy = Math.max(0, joy - dt)
      const happy = joy > 0 ? 1 : mode === 'waits' ? 0.75 : clamp(0.35 + speed * 0.1, 0, 1)
      wag += dt * (calm ? 4 : 7 + 15 * happy)
      tail.rotation.set(0.35 + 0.25 * Math.min(1, speed / 8), 0, Math.sin(wag) * (0.25 + 0.45 * happy))
      blown = ease(blown, clamp((along - 1) / 9, 0, 1) + (flying ? 0.35 : 0), 8, dt)
      const flap = calm ? 0 : Math.sin(time * 23) * 0.12 * blown
      ahead = mode !== 'ridden' || flying || speed > (ahead ? 3 : 4.3) // eyes on the road, unless there's time for him
      facing.target = ahead ? Math.PI : 0
      head.rotation.y = facing.update(dt)
      head.position.y = 0.7 + (calm ? 0 : Math.sin(wag * 0.5) * 0.008 * happy)
      const back = Math.cos(head.rotation.y) // the ears blow back, whichever way she looks
      ears.forEach((ear, i) => ear.rotation.set(-back * (blown * 1.5 + flap), 0, (i ? 1 : -1) * (0.16 + 0.35 * (flying ? 1 : 0))))
      tongue.rotation.set(-0.12 - blown * 1.15 - flap * 1.4, 0, calm ? 0 : Math.sin(wag * 0.7) * 0.12)
      tongue.scale.y = 1 + 0.45 * blown
      tongue.visible = talking < 0.05
      rope.visible = Boolean(him) && mode === 'follows'
      if (rope.visible) {
        root.updateMatrixWorld()
        root.localToWorld(hitch.set(0, 0.3, -0.56))
        const far = hitch.distanceTo(him)
        sag.copy(hitch).lerp(him, 0.5)
        sag.y -= clamp(1.5 - far, 0.03, 0.6)
        rope.stretch(hitch, sag, him)
      }
    },
  }
}

// The giant doorstops. Nobody knows where the doors are.
export function createRamps(words) {
  return RAMPS.map(({ x, z, turn }, i) => {
    const { long, wide, high } = RAMP
    const steps = 9
    const outline = new THREE.Shape()
    outline.moveTo(0, -0.7)
    for (let k = 0; k <= steps; k++) outline.lineTo((k / steps) * long, high * (k / steps) ** 1.3)
    outline.lineTo(long, -0.7)
    const rubber = toon([0xff8c33, 0x8c5bd6, 0xff5c9a][i % 3], { grain: 0.25, rim: 0.5 })
    const wedge = mesh(new THREE.ExtrudeGeometry(outline, { depth: wide, bevelEnabled: false }).translate(0, 0, -wide / 2).rotateY(Math.PI / 2), rubber)
    const ribs = Array.from({ length: 6 }, (_, k) => {
      const along = 0.3 + k * 0.36
      return mesh(box(wide - 0.24, 0.05, 0.1, 0.024), toon([0xffb566, 0xb58cf0, 0xff9dc4][i % 3], { rim: 0.4 }), [0, high * (along / long) ** 1.3 + 0.012, -along], [Math.atan((high * 1.3 * (along / long) ** 0.3) / long), 0, 0])
    })
    const back = words.board(1.5, 0.5, [[['DOORSTOP', 'THIS WAY UP', 'WHEEEEE'][i % 3], 70], [['wide load', 'then this way down', 'mind the ducks'][i % 3], 40]], '#fffaf0', '#2b1745')
    back.position.set(0, 0.34, -long - 0.012)
    back.rotation.y = Math.PI
    const root = still(group(wedge, ...ribs, back))
    // It leans with the hill it lies on.
    const [ax, az] = [-Math.sin(turn), -Math.cos(turn)]
    const low = ground(x - ax * 0.05, z - az * 0.05)
    const top = ground(x + ax * (long + 0.05), z + az * (long + 0.05))
    root.position.set(x, low, z)
    root.rotation.order = 'YXZ'
    root.rotation.set(Math.atan2(top - low, long), turn, 0)
    return melt(root)
  })
}
