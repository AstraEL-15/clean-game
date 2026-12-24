// Tools too long to hold in one fist: the vacuum and the telescopic duster.
import * as THREE from 'three'
import { COLORS, GooglyEye, Spring, box, clamp, ease, group, lumpy, mesh, painting, toon } from './look.js'

const UP = new THREE.Vector3(0, 1, 0)
const TUFTS = 420
const along = new THREE.Vector3()
const flat = new THREE.Vector3()
const facing = new THREE.Quaternion()
const lying = new THREE.Quaternion()

// Stretches a one-meter pole between two points.
function span(pole, from, to) {
  along.copy(to).sub(from)
  const long = Math.max(0.01, along.length())
  pole.position.copy(from)
  pole.scale.y = long
  pole.quaternion.setFromUnitVectors(UP, along.divideScalar(long))
}
const pole = (radius, material) => mesh(new THREE.CylinderGeometry(radius, radius, 1, 16).translate(0, 0.5, 0), material)

// The spray bottle. Nozzle points along -Z.
export function createSprayBottle() {
  const plastic = toon(COLORS.pink, { rim: 0.6, grain: 0.06 })
  const white = toon(0xffffff, { grain: 0.06 })
  const outline = [[0, -0.235], [0.05, -0.235], [0.06, -0.222], [0.06, -0.13], [0.05, -0.1], [0.024, -0.075], [0.022, -0.045], [0, -0.045]]
  const trigger = group(mesh(box(0.018, 0.062, 0.016, 0.007), toon(COLORS.glove), [0, -0.032, 0]))
  trigger.position.set(0, -0.014, -0.05)
  const bottle = group(
    mesh(new THREE.LatheGeometry(outline.map(([x, y]) => new THREE.Vector2(x, y)), 26), plastic),
    mesh(new THREE.CylinderGeometry(0.0615, 0.0615, 0.05, 26, 1, true), white, [0, -0.175, 0]),
    mesh(box(0.046, 0.042, 0.115, 0.016), white, [0, -0.02, -0.03]),
    mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.03, 14), toon(COLORS.teal), [0, -0.016, -0.1], [Math.PI / 2, 0, 0]),
    trigger,
  )
  // Spritz Charming wears a crown and a sash.
  const gold = toon(0xffc21a, { rim: 0.8 })
  const finery = group(
    mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.018, 18), gold, [0, 0.009, 0]),
    ...[0, 1, 2, 3, 4].map((i) => mesh(new THREE.ConeGeometry(0.0095, 0.03, 8), gold, [Math.cos(i * 1.257) * 0.023, 0.03, Math.sin(i * 1.257) * 0.023])),
    mesh(new THREE.TorusGeometry(0.0625, 0.009, 8, 30).rotateX(Math.PI / 2 - 0.5), gold, [0, -0.17, 0]),
  )
  bottle.add(finery)
  return {
    bottle,
    trigger,
    dress(fancy) {
      finery.visible = fancy
      plastic.color.set(fancy ? 0x7a5cf0 : COLORS.pink)
    },
  }
}

// What Pierre Pressure's hose ends in. The nozzle points along -Z, and the fist goes round its middle.
export function createLance() {
  const [red, dark, gold] = [toon(0xe8324f, { rim: 0.8 }), toon(0x2b1745, { rim: 0.4 }), toon(0xffc21a, { rim: 0.9 })]
  const pipe = (top, bottom, long, sides = 18) => new THREE.CylinderGeometry(top, bottom, long, sides).rotateX(-Math.PI / 2)
  const needle = group(mesh(box(0.005, 0.026, 0.003, 0.001).translate(0, 0.011, 0), red))
  needle.position.set(0, 0.068, 0.076)
  const trigger = group(mesh(box(0.014, 0.05, 0.014, 0.006), gold, [0, -0.022, 0]))
  trigger.position.set(0, -0.03, -0.075)
  const lance = group(
    mesh(box(0.056, 0.08, 0.2, 0.024), red), trigger, needle,
    mesh(pipe(0.015, 0.015, 0.5), toon(COLORS.chrome, { rim: 0.8 }), [0, 0.01, -0.34]), mesh(pipe(0.024, 0.024, 0.12), dark, [0, 0.01, -0.17]),
    mesh(pipe(0.05, 0.016, 0.07, 22).scale(1, 0.42, 1), gold, [0, 0.01, -0.6]), mesh(pipe(0.022, 0.022, 0.03), gold, [0, 0.01, -0.56]),
    // How angry he is, so you can keep an eye on it.
    mesh(pipe(0.036, 0.036, 0.022, 26), gold, [0, 0.068, 0.058]), mesh(pipe(0.03, 0.03, 0.004, 26), toon(0xffffff), [0, 0.068, 0.072]),
  )
  // Bloody Merry's: the same thing, after a very good party.
  const [juice, celery, lemon] = [toon(0xd0122f, { rim: 1, grain: 0.05 }), toon(0x8fd64c, { rim: 0.7, grain: 0.4 }), toon(0xffe04a, { rim: 0.7 })]
  const drip = (x, y, z, r, long = 1) => mesh(new THREE.SphereGeometry(r, 14, 10).scale(1, long, 1.1), juice, [x, y, z])
  const party = group(
    ...[[0, 0.035, -0.02, 0.026, 0.5], [0.026, 0, -0.05, 0.02, 1.7], [-0.026, 0.012, 0.03, 0.022, 1.5], [0.012, 0.02, -0.24, 0.017, 1.1], [-0.008, -0.002, -0.33, 0.016, 1.8], [0.006, 0.004, -0.45, 0.015, 1.6], [0, -0.012, -0.53, 0.012, 2.2]].map((spot) => drip(...spot)),
    mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.012, 22).rotateX(Math.PI / 2), lemon, [0.03, 0.045, -0.5], [0, 0, 0.3]), mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.015, 8).rotateX(Math.PI / 2), toon(0xfff6b8), [0.03, 0.045, -0.5], [0, 0, 0.3]),
    mesh(box(0.024, 0.02, 0.24, 0.008, 0.002), celery, [-0.02, 0.05, -0.2], [0.13, 0.1, 0]), ...[-1, 0, 1].map((i) => mesh(new THREE.SphereGeometry(0.02, 10, 8), toon(0x57b03a, { rim: 0.6 }), [-0.034 + i * 0.016, 0.071, -0.32])),
    ...[-1, 1].map((side) => mesh(new THREE.ConeGeometry(0.012, 0.045, 10), juice, [side * 0.03, 0.12, 0.058], [0, 0, side * -0.4])),
  )
  party.visible = false
  lance.add(party)
  let pressure = 0
  return {
    lance,
    redden(on) {
      party.visible = on
      red.color.setHex(on ? 0x8f0f2c : 0xe8324f)
      gold.color.setHex(on ? 0xff6a3c : 0xffc21a)
    },
    nozzle: new THREE.Vector3(0, 0.01, -0.64),
    update(dt, { running, time, calm }) {
      pressure = ease(pressure, running ? 1 : 0, running ? 9 : 3, dt)
      needle.rotation.z = 1.9 - 3.3 * pressure + (calm ? 0 : Math.sin(time * 47) * 0.11 * pressure)
      trigger.rotation.x = 0.4 * pressure
    },
  }
}

// A vacuum with a face. He loves his job.
export function createVacuum() {
  const shell = toon(COLORS.teal, { rim: 0.6 })
  const wand = pole(0.02, toon(COLORS.chrome, { rim: 0.7 }))
  const eyes = [-0.062, 0.062].map((x) => {
    const eye = new GooglyEye(0.052, COLORS.teal)
    eye.position.set(x, 0.1, 0.02)
    eye.rotation.x = -0.45
    return eye
  })
  const head = group(
    mesh(box(0.36, 0.075, 0.17, 0.034, 0.003), shell, [0, 0.044, 0]),
    mesh(box(0.375, 0.034, 0.185, 0.016), toon(COLORS.pink), [0, 0.026, 0]),
    mesh(new THREE.SphereGeometry(0.036, 18, 14), toon(COLORS.glove), [0, 0.07, 0.085]),
    ...[-0.19, 0.19].map((x) => mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.022, 18), toon(COLORS.ink), [x, 0.032, 0.03], [0, 0, Math.PI / 2])),
    ...eyes,
  )
  // Cheeks and a dust bag that swell up as he fills.
  const cheeks = [-1, 1].map((side) => mesh(new THREE.SphereGeometry(0.05, 18, 14), shell, [side * 0.135, 0.062, 0.05]))
  head.add(...cheeks)
  const stripes = painting(64, 64, (g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? '#ffd21f' : '#ff5f93'
      g.fillRect(i * 8, 0, 8, 64)
    }
  })
  const bag = mesh(lumpy(new THREE.SphereGeometry(0.1, 26, 20).scale(1, 1.5, 1), 0.006, 30), toon(0xffffff, { map: stripes, rim: 0.5 }))
  // Vlad the Inhaler has fangs, bat ears and a very high collar.
  const night = toon(0x3a2160, { rim: 0.8 })
  const finery = group(
    ...[-1, 1].map((side) => mesh(new THREE.ConeGeometry(0.03, 0.1, 4).scale(1, 1, 0.45), night, [side * 0.145, 0.115, 0], [0, 0, -side * 0.35])),
    ...[-1, 1].map((side) => mesh(new THREE.ConeGeometry(0.011, 0.042, 10).rotateX(Math.PI), toon(0xffffff), [side * 0.04, 0.024, 0.096])),
    mesh(new THREE.CylinderGeometry(0.2, 0.13, 0.11, 24, 1, true, Math.PI * 0.62, Math.PI * 0.76), toon(0xe0234f, { side: THREE.DoubleSide, rim: 0.5 }), [0, 0.1, 0.02]),
  )
  head.add(finery)
  const root = group(wand, head, bag)
  let stuffing = 0
  const gulp = new Spring(1, 320, 10)
  const neck = new THREE.Vector3()
  let yaw = 0
  let time = 0
  return {
    root,
    head,
    dress(fancy) {
      finery.visible = fancy
      shell.color.set(fancy ? 0x5b3a94 : COLORS.teal)
    },
    gulp: () => (gulp.speed = 3.4),
    place(dt, { hand, tip, camera, running, grounded, above, calm, full }) {
      time += dt
      flat.set(tip.x - hand.x, 0, tip.z - hand.z)
      if (flat.lengthSq() > 0.01) {
        const want = Math.atan2(-flat.x, -flat.z)
        yaw += Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw)) * (1 - Math.exp(-14 * dt))
      }
      const buzz = running && !calm ? 1 : 0
      head.position.copy(tip)
      head.position.y += Math.sin(time * 71) * 0.0025 * buzz
      head.rotation.set(grounded ? 0 : 0.5, yaw, (above ? Math.PI : 0) + Math.sin(time * 63) * 0.012 * buzz, 'YXZ') // above: on a ceiling
      const tall = clamp(gulp.update(dt), 0.6, 1.5)
      head.scale.set(1 + (tall - 1) * 0.35, tall, 1 + (tall - 1) * 0.35)
      head.updateMatrixWorld()
      span(wand, neck.set(0, 0.075, 0.09).applyMatrix4(head.matrixWorld), hand)
      stuffing = ease(stuffing, full, 5, dt)
      const strain = full === 1 && !calm ? 0.05 * Math.sin(time * 31) : 0 // about to burst
      cheeks.forEach((cheek) => cheek.scale.setScalar(Math.max(0.01, stuffing * 1.35 + strain)))
      bag.position.copy(wand.position).lerp(hand, 0.62)
      bag.quaternion.copy(wand.quaternion)
      const plump = 0.34 + 0.86 * stuffing + strain
      bag.scale.set(plump, 0.72 + 0.4 * stuffing, plump)
      for (const eye of eyes) {
        eye.happy = running && tall > 1.04 && full < 1
        eye.squint = full === 1 ? 0.42 : 0
        eye.update(dt, camera.position)
        if (buzz) eye.kick((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3)
      }
    },
  }
}

// A duster on a pole that is as long as it needs to be. Cobwebs turn it into candyfloss.
export function createDuster() {
  const pipes = [pole(0.013, toon(COLORS.chrome, { rim: 0.7 })), pole(0.018, toon(COLORS.wood, { rim: 0.5 }))]
  const tufts = new THREE.InstancedMesh(new THREE.ConeGeometry(0.014, 0.13, 6).translate(0, 0.06, 0), toon(0xffffff, { rim: 0.5, grain: 0.3 }), TUFTS)
  tufts.castShadow = true
  tufts.frustumCulled = false
  const colors = [0x37b6ff, 0xff5f93, 0xffd21f, 0x8c5bd6].map((hex) => new THREE.Color(hex))
  const holy = [0xffc93f, 0xffffff, 0xffe07a, 0xfff4d0].map((hex) => new THREE.Color(hex))
  const matrix = new THREE.Matrix4()
  const turn = new THREE.Quaternion()
  const out = new THREE.Vector3()
  const spot = new THREE.Vector3()
  const size = new THREE.Vector3(1, 1, 1)
  for (let i = 0; i < TUFTS; i++) {
    const t = i / (TUFTS - 1)
    const a = i * 2.4
    out.set(Math.cos(a), (t - 0.4) * 1.1, Math.sin(a)).normalize()
    turn.setFromUnitVectors(UP, out)
    spot.set(0, t * 0.3, 0)
    size.setScalar(0.65 + 0.5 * Math.sin(Math.min(1, t * 1.15) * Math.PI) + 0.1 * Math.sin(i * 9.1))
    tufts.setMatrixAt(i, matrix.compose(spot, turn, size))
    tufts.setColorAt(i, colors[Math.floor(t * 3.99)])
  }
  // Collected cobweb: a cloud of puffs that swells up around the head.
  const PUFFS = 34
  const floss = new THREE.InstancedMesh(lumpy(new THREE.SphereGeometry(0.075, 22, 16), 0.005, 28), toon(0xf3e6fa, { rim: 0.5, grain: 0.35 }), PUFFS)
  floss.castShadow = true
  floss.frustumCulled = false
  const flossColors = [0xfbeeff, 0xe6d3f2, 0xffe3f0].map((hex) => new THREE.Color(hex))
  for (let i = 0; i < PUFFS; i++) floss.setColorAt(i, flossColors[i % 3])
  function puff(amount, time) {
    turn.identity()
    for (let i = 0; i < PUFFS; i++) {
      const t = i / (PUFFS - 1)
      const a = i * 2.4
      const round = (0.055 + 0.085 * Math.sin((0.12 + 0.8 * t) * Math.PI)) * (0.6 + 0.4 * amount)
      // Puffs appear one after another, not all at once.
      const grown = clamp(amount * 2.2 - ((i * 7) % PUFFS) / PUFFS * 1.2)
      spot.set(Math.cos(a) * round, 0.02 + t * 0.29, Math.sin(a) * round)
      size.setScalar(Math.max(0.001, grown * (0.72 + 0.28 * Math.sin(i * 5.3) + 0.03 * Math.sin(time * 5 + i))))
      floss.setMatrixAt(i, matrix.compose(spot, turn, size))
    }
    floss.instanceMatrix.needsUpdate = true
  }
  const halo = mesh(new THREE.TorusGeometry(0.15, 0.011, 8, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe07a }), [0, 0.42, 0], [0.16, 0, 0.1], { cast: false, receive: false })
  halo.visible = false
  const head = group(tufts, floss, halo)
  const root = group(...pipes, head)
  const bend = new Spring(0, 150, 9)
  const middle = new THREE.Vector3()
  let fluffy = 0
  let time = 0
  return {
    root,
    // The one Hennifer hatched is gold, a good deal bigger, and has something floating over it.
    bless(on) {
      if (halo.visible === on) return
      halo.visible = on
      for (let i = 0; i < TUFTS; i++) tufts.setColorAt(i, (on ? holy : colors)[on ? i % 4 : Math.floor((i / (TUFTS - 1)) * 3.99)])
      tufts.instanceColor.needsUpdate = true
      tufts.scale.set(on ? 1.35 : 1, on ? 1.12 : 1, on ? 1.35 : 1)
    },
    // drag: how fast the duster is moving, so its fluff can trail behind. full: 0 to 1, how much cobweb it has collected.
    place(dt, { hand, tip, pressed, drag, full }) {
      along.copy(tip).sub(hand).normalize()
      facing.setFromUnitVectors(UP, along)
      // Flat against the ceiling while dusting, straight up the pole otherwise.
      flat.set(along.x, 0.12, along.z).normalize()
      lying.setFromUnitVectors(UP, flat)
      head.quaternion.copy(facing).slerp(lying, pressed * 0.8)
      bend.target = clamp(drag.x * 6, -0.7, 0.7)
      head.rotateZ(-bend.update(dt))
      head.position.copy(tip).addScaledVector(along, -0.14)
      head.position.y -= 0.075 * pressed
      span(pipes[0], hand, head.position)
      span(pipes[1], hand, middle.copy(hand).lerp(head.position, 0.55))
      fluffy = ease(fluffy, full, 5, dt)
      floss.visible = fluffy > 0.01
      if (floss.visible) puff(fluffy, (time += dt))
    },
  }
}
