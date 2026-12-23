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
  const root = group(wand, head, bag)
  let stuffing = 0
  const gulp = new Spring(1, 320, 10)
  const neck = new THREE.Vector3()
  let yaw = 0
  let time = 0
  return {
    root,
    gulp: () => (gulp.speed = 3.4),
    place(dt, { hand, tip, camera, running, grounded, calm, full }) {
      time += dt
      flat.set(tip.x - hand.x, 0, tip.z - hand.z)
      if (flat.lengthSq() > 0.01) {
        const want = Math.atan2(-flat.x, -flat.z)
        yaw += Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw)) * (1 - Math.exp(-14 * dt))
      }
      const buzz = running && !calm ? 1 : 0
      head.position.copy(tip)
      head.position.y += Math.sin(time * 71) * 0.0025 * buzz
      head.rotation.set(grounded ? 0 : 0.5, yaw, Math.sin(time * 63) * 0.012 * buzz, 'YXZ')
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
  const head = group(tufts, floss)
  const root = group(...pipes, head)
  const bend = new Spring(0, 150, 9)
  const middle = new THREE.Vector3()
  let fluffy = 0
  let time = 0
  return {
    root,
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
