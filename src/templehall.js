// The main hall of the temple: everything in it that isn't somebody walking around.
import * as THREE from 'three'
import { BONSIGH, FRANKIE, CLOUDS as CLOUD_FOLKS, GONGRAD, RAFFERTY, RULES, RUNNER as RUG_WHO, SLATE as SLATE_WHO, SLIPPERS, TABLET as STONE_WHO, WATT as WATT_WHO } from './templelines.js'
import { BURNER, CLOUDS, FRONT, GONG, HALL, PILLARS, RUNNER, SLATE, SLIPPER_RACK, TABLET, TALL, TEA, TEMPLE, TREE, WATT, WEBS } from './templehouse.js'
import { CUSHION } from './templehouse.js'
import { GOLD, JADE, RED, V, WOOD, banner, createCloud, paint, pillar, plain, planks, plaster, screens } from './templelook.js'
import { Spring, box, clamp, group, lumpy, mesh, painting, toon } from './look.js'
import { LOUD } from './sterile.js'
import { createHennifer, createWatt } from './watt.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { melt, moving, still } from './melt.js'
import { porthole, shell, sunbeam, townView } from './walls.js'

// Whatever happens in here, the sun comes in from the same side.
export const SUN = V(0.62, -0.72, 0.1).normalize()
const WINDOWS = [-2.9, 0.2, 3.3]

function tablet(household) {
  const stone = paint(0xb7aecb, 0.45, 0.45)
  const { width: w, height: h, x, y, z } = TABLET
  const face = painting(1024, 698, (g) => {
    g.fillStyle = '#cfc7dd'
    g.fillRect(0, 0, 1024, 698)
    g.textAlign = 'center'
    RULES.forEach((rule, i) => {
      const at = 104 + i * 107
      g.font = `400 ${i === 4 ? 62 : 72}px ${LOUD}`
      g.fillStyle = 'rgba(255, 255, 255, .85)' // carved, so the lower edge catches the light
      g.fillText(rule, 514, at + 4, 960)
      g.fillStyle = '#5b4d85'
      g.fillText(rule, 512, at, 960)
    })
  })
  const slab = new THREE.Shape()
  const [half, low, high] = [w / 2 + 0.13, -h / 2 - 0.13, h / 2 + 0.08]
  slab.moveTo(-half, low)
  slab.lineTo(half, low)
  slab.lineTo(half, high)
  slab.quadraticCurveTo(half, high + 0.52, 0, high + 0.56)
  slab.quadraticCurveTo(-half, high + 0.52, -half, high)
  const block = new THREE.ExtrudeGeometry(slab, { depth: 0.16, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 24 }).translate(0, 0, -0.215)
  const look = eyes(0.095, 0xb7aecb, [[-0.2, high + 0.3, 0.02], [0.2, high + 0.3, 0.02]], { sleepy: 0.2 })
  const lips = mouth(0.045, [0, high + 0.11, 0.025], 0x3b2a5c, 1.9)
  const body = group(
    mesh(block, stone), mesh(new THREE.PlaneGeometry(w, h), toon(0xffffff, { map: face, grain: 0.12, rim: 0 }), [0, 0, -0.012], [0, 0, 0], { cast: false }),
    mesh(box(w + 0.7, 0.2, 0.6, 0.05, 0.006), paint(RED), [0, low - 0.1, -0.13]), mesh(box(w + 0.5, 0.12, 0.44, 0.04), paint(GOLD, 0.8), [0, low + 0.03, -0.13]),
    ...[-1, 1].map((side) => mesh(box(0.12, 0.42, 0.5, 0.04), paint(RED), [side * (w / 2 + 0.16), low - 0.3, -0.13])),
    ...look, lips,
  )
  body.position.set(x, y, z)
  household.add({ who: STONE_WHO, body: melt(body), look, say: [lips], center: V(x, y + h / 2 + 0.35, z), radius: 0.36, bounce: 300 })
}

// A red carpet that takes itself very seriously.
function runner(household) {
  const { x, z, width: w, height: long } = RUNNER
  const weave = painting(512, 1454, (g) => {
    g.fillStyle = '#d8432f'
    g.fillRect(0, 0, 512, 1454)
    g.strokeStyle = '#ffc93f'
    g.lineWidth = 12
    g.strokeRect(30, 30, 452, 1394)
    g.lineWidth = 4
    g.strokeRect(52, 52, 408, 1350)
    // Lanes, and little clouds in them.
    g.setLineDash([34, 26])
    for (const lane of [188, 324]) {
      g.beginPath()
      g.moveTo(lane, 80)
      g.lineTo(lane, 1374)
      g.stroke()
    }
    g.setLineDash([])
    g.fillStyle = '#ffdf8a'
    g.textAlign = 'center'
    g.font = `400 74px ${LOUD}`
    ;['1', '2', '3'].forEach((lane, i) => g.fillText(lane, 120 + i * 136, 1360))
    g.fillStyle = 'rgba(255, 214, 120, .5)'
    for (let i = 0; i < 9; i++) for (const [dx, dy, r] of [[-20, 6, 16], [0, -4, 22], [21, 6, 15]]) {
      g.beginPath()
      g.arc(120 + (i % 3) * 136 + dx, 210 + i * 118 + dy, r, 0, 7)
      g.fill()
    }
  })
  const fringe = Array.from({ length: 27 }, (_, i) => mesh(new THREE.CapsuleGeometry(0.012, 0.1, 3, 6).rotateX(Math.PI / 2), paint(GOLD, 0.4), [(i / 26 - 0.5) * (w - 0.04), 0.012, long / 2 + 0.06], [0, Math.sin(i * 5) * 0.2, 0], { cast: false }))
  const mat = melt(group(mesh(new THREE.BoxGeometry(w, 0.014, long), toon(0xffffff, { map: weave, grain: 0.35, rim: 0 }), [0, 0.0, 0], [0, 0, 0], { cast: false }), ...fringe))
  mat.position.set(x, 0, z)
  // One end is always rolled up, ready to go.
  const look = eyes(0.075, 0xd8432f, [[-0.13, 0.17, 0.13], [0.13, 0.17, 0.13]])
  const lips = mouth(0.034, [0, 0.055, 0.155], 0x5a0f1c, 1.7)
  const roll = group(mesh(new THREE.CylinderGeometry(0.135, 0.135, w, 26).rotateZ(Math.PI / 2), paint(0xc63a28, 0.4, 0.4), [0, 0.135, 0]),
    ...[-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.075, 0.03, 8, 22).rotateY(Math.PI / 2), paint(GOLD), [side * w / 2, 0.135, 0])), mesh(box(w + 0.01, 0.045, 0.272, 0.02), paint(0xffffff, 0.3), [0, 0.215, 0], [0, 0, 0]), ...look, lips)
  roll.position.set(x, 0, z - long / 2 - 0.1)
  household.root.add(mat)
  household.add({ who: RUG_WHO, body: melt(roll), look, say: [lips], center: V(x, 0.18, z - long / 2), radius: 0.32 })
}

// He rings, therefore he is.
function gongrad(household, world, onRing) {
  const red = paint(RED, 0.6)
  const disc = moving(group())
  const brass = toon(0xe8b23c, { rim: 1, grain: 0.1 })
  const look = eyes(0.12, 0xd99c2a, [[-0.2, 0.16, 0.08], [0.2, 0.16, 0.08]])
  const lips = mouth(0.075, [0, -0.13, 0.075], 0x6a3410, 1.9)
  disc.add(...melt(group(
    mesh(new THREE.CylinderGeometry(0.72, 0.68, 0.09, 52).rotateX(Math.PI / 2), brass), mesh(new THREE.TorusGeometry(0.7, 0.05, 10, 56), paint(0xc98a22, 0.9)),
    mesh(new THREE.TorusGeometry(0.5, 0.014, 6, 48), paint(0xc98a22, 0.9), [0, 0, 0.048]), mesh(new THREE.SphereGeometry(0.4, 34, 10, 0, 6.283, 0, 0.5).rotateX(Math.PI / 2).translate(0, 0, -0.31), brass),
    ...[-0.38, 0.38].map((side) => mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.46, 6), paint(0xfff0cc), [side, 0.78, 0], [0, 0, side * 0.35])),
  )).children, ...look, lips)
  disc.position.set(0, -0.95, 0)
  const swing = moving(group(disc))
  swing.position.y = GONG.high - 0.05
  const mallet = moving(group(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 10), paint(WOOD), [0, -0.36, 0]), mesh(new THREE.SphereGeometry(0.095, 18, 14).scale(1, 0.85, 1), paint(0xff7db0, 0.6, 0.3), [0, -0.7, 0])))
  mallet.position.set(0.92, GONG.high - 0.36, 0.14)
  const body = group(
    ...[-1, 1].map((side) => mesh(new THREE.CylinderGeometry(0.06, 0.07, GONG.high, 16), red, [side * 0.86, GONG.high / 2, 0])), ...[-1, 1].map((side) => mesh(box(0.2, 0.12, 0.6, 0.04), red, [side * 0.86, 0.06, 0])),
    mesh(new THREE.CapsuleGeometry(0.07, 2.0, 6, 14).rotateZ(Math.PI / 2), red, [0, GONG.high, 0]),
    ...[-1, 1].map((side) => mesh(new THREE.SphereGeometry(0.095, 16, 12), paint(GOLD, 0.8), [side * 1.1, GONG.high, 0])), mesh(box(1.96, 0.05, 0.34, 0.02, 0.004), paint(JADE, 0.6), [0, GONG.high + 0.1, 0]), swing, mallet,
  )
  body.position.set(GONG.x, 0, GONG.z)
  body.rotation.y = -Math.PI / 2 - 0.25 // he faces the room
  const sway = new Spring(0, 26, 1.1)
  const hit = new Spring(0, 90, 7)
  let shiver = 0
  const middle = V(GONG.x, GONG.high - 1, GONG.z)
  // quiet: somebody else decides what that does.
  const ring = (quiet = false) => {
    sway.speed += 2.6
    hit.speed -= 15
    shiver = 1
    if (!quiet) onRing()
  }
  household.add({
    who: GONGRAD, body: melt(body), look, say: [lips], center: middle, radius: 0.72, top: GONG.high + 0.35, bounce: 300,
    onPoke: () => ring(),
    onUpdate(dt, t) {
      shiver = Math.max(0, shiver - dt * 0.55)
      const buzz = world.calm ? 0 : Math.sin(t * 95) * 0.012 * shiver
      swing.rotation.x = clamp(sway.update(dt), -0.5, 0.5) + (world.calm ? 0 : Math.sin(t * 0.9) * 0.012)
      disc.scale.setScalar(1 + buzz)
      mallet.rotation.set(hit.update(dt) * 0.25, 0, Math.sin(t * 1.1) * 0.03)
    },
  })
  return { ring, middle }
}

// Light to heavy soiling. Everybody comes out the same.
function slate(household) {
  const steel = paint(0xdfe6f2, 0.9, 0.12)
  const { x, z, wide, deep, high } = SLATE
  const poster = banner(900, 210, '#5a3d9c', '#ffe07a', [['CLEAN SLATE', 104, 104], ['confessions. light to heavy soiling', 46, 172]])
  const look = eyes(0.1, 0xdfe6f2, [[-0.2, high - 0.24, deep / 2 + 0.02], [0.2, high - 0.24, deep / 2 + 0.02]], { sleepy: 0.25 })
  const lips = mouth(0.045, [0, high - 0.45, deep / 2 + 0.03], 0x3b4a68, 2)
  const lamp = moving(mesh(new THREE.SphereGeometry(0.055, 16, 12), new THREE.MeshBasicMaterial({ color: 0x6fe08a }), [wide / 2 - 0.17, high - 0.22, deep / 2 + 0.03], [0, 0, 0], plain))
  const cloth = moving(mesh(new THREE.PlaneGeometry(0.62, 1.42, 22, 2), toon(0x8f5bd6, { rim: 0.5, grain: 0.3, side: THREE.DoubleSide }), [0.3, 0.83, deep / 2 + 0.035]))
  const p = cloth.geometry.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 52) * 0.02)
  cloth.geometry.computeVertexNormals()
  const body = group(
    mesh(box(wide, high, deep, 0.09, 0.004), steel, [0, high / 2, 0]), mesh(box(wide + 0.06, 0.1, deep + 0.08, 0.04), paint(0x8f5bd6, 0.6), [0, 0.05, 0]),
    mesh(new THREE.PlaneGeometry(0.64, 1.46), new THREE.MeshBasicMaterial({ color: 0x3a2a5c }), [0.3, 0.83, deep / 2 + 0.004], [0, 0, 0], plain), // it's dark in there. It should be
    mesh(new THREE.TorusGeometry(0.17, 0.028, 10, 30), paint(GOLD, 0.8), [-0.38, 1.18, deep / 2 + 0.01]), mesh(new THREE.CircleGeometry(0.16, 28), new THREE.MeshBasicMaterial({ color: 0x9fe4f4 }), [-0.38, 1.18, deep / 2 + 0.006], [0, 0, 0], plain),
    ...[0, 1, 2].map((i) => mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 18).rotateX(Math.PI / 2), paint([0xff7db0, 0xffd21f, 0x63d6ef][i]), [-0.52 + i * 0.14, 0.78, deep / 2 + 0.02])),
    mesh(new THREE.CapsuleGeometry(0.02, 0.66, 5, 10).rotateZ(Math.PI / 2), paint(GOLD, 0.8), [0.3, 1.58, deep / 2 + 0.05]),
    mesh(new THREE.PlaneGeometry(1.36, 0.317), toon(0xffffff, { map: poster, rim: 0, grain: 0.05 }), [0, high + 0.2, deep / 2 - 0.1], [-0.08, 0, 0], { cast: false }), mesh(box(1.46, 0.4, 0.06, 0.03), paint(GOLD, 0.7), [0, high + 0.2, deep / 2 - 0.145], [-0.08, 0, 0]),
    ...look, lips, lamp, cloth,
  )
  body.position.set(x, 0, z)
  body.rotation.y = -Math.PI / 2
  let busy = false
  household.add({
    who: SLATE_WHO, body: melt(body), look, say: [lips], center: V(x - deep / 2, high - 0.42, z), radius: 0.5, bounce: 320,
    onUpdate(dt, t, world) {
      lamp.material.color.set(busy ? 0xff5f5f : 0x6fe08a)
      cloth.position.x = 0.3 + (world.calm ? 0 : Math.sin(t * (busy ? 6 : 1.2)) * (busy ? 0.012 : 0.004))
      if (busy && Math.random() < dt * 5) world.particles.bubbles(V(x - deep / 2 - 0.05, 1.75, z + (Math.random() - 0.5) * 0.5), 1, 0.4)
    },
  })
  return { set busy(on) { busy = on } }
}

function frankie(household) {
  const jade = paint(JADE, 0.7, 0.15)
  const { x, z, high } = BURNER
  const look = eyes(0.07, 0x2a9c80, [[-0.095, 0.66, 0.245], [0.095, 0.66, 0.245]], { sleepy: 0.42 })
  const lips = mouth(0.032, [0, 0.525, 0.262], 0x0f4a3c, 1.8)
  const lid = moving(group(mesh(new THREE.SphereGeometry(0.22, 26, 12, 0, 6.283, 0, 1.45).scale(1, 0.72, 1), jade), mesh(new THREE.SphereGeometry(0.05, 14, 10), paint(GOLD, 0.8), [0, 0.18, 0])))
  lid.position.y = high - 0.19
  const body = group(
    mesh(new THREE.LatheGeometry([[0, 0.38], [0.14, 0.39], [0.25, 0.48], [0.275, 0.6], [0.24, 0.72], [0.22, 0.76]].map(([r, y]) => new THREE.Vector2(r, y)), 32), jade),
    ...[0, 1, 2].map((i) => mesh(new THREE.CapsuleGeometry(0.035, 0.36, 5, 10), paint(GOLD, 0.7), [Math.sin(i * 2.094) * 0.18, 0.2, Math.cos(i * 2.094) * 0.18], [Math.cos(i * 2.094) * -0.2, 0, Math.sin(i * 2.094) * 0.2])),
    ...[-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.075, 0.02, 8, 20), paint(GOLD, 0.7), [side * 0.31, 0.64, 0])), ...look, lips, lid,
  )
  body.position.set(x, 0, z)
  body.rotation.y = -0.45
  const lift = new Spring(0, 120, 7)
  let puff = 1
  household.add({
    who: FRANKIE, body: melt(body), look, say: [lips], center: V(x, 0.62, z), radius: 0.34, bounce: 240,
    onPoke(world) {
      lift.speed = 3
      world.sound.fwump()
      world.particles.steam(V(x, high, z), 10, 0.7)
    },
    onUpdate(dt, t, world, talking) {
      lid.position.y = high - 0.19 + Math.max(0, lift.update(dt)) * 0.4 + talking * 0.03
      if ((puff -= dt) < 0) {
        puff = world.calm ? 2.5 : 0.7 + Math.random() * 0.7
        world.particles.steam(V(x, high + 0.02, z), 1, 0.35)
      }
    },
    hides: {
      id: 'under Frankie', words: 'look under Frankie', center: V(x, 0.2, z + 0.1), radius: 0.24, from: V(x, 0.2, z + 0.3),
      open: () => (lift.speed = 4),
    },
  })
}

function bonsigh(household) {
  const { x, z, high } = TREE
  const [bark, green, lime] = [paint(0x9a5f38, 0.4, 0.5), paint(0x4fae52, 0.5, 0.35), paint(0x7ccf5c, 0.5, 0.35)]
  const branch = (points, r) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => V(...p))), 18, r, 9), bark)
  const look = eyes(0.062, 0x4d7fd0, [[-0.08, 0.12, 0.215], [0.08, 0.12, 0.215]], { sleepy: 0.5 })
  const lips = mouth(0.026, [0, 0.02, 0.235], 0x1d3a7a, 1.7)
  const crown = moving(melt(group(
    branch([[0, 0.16, 0], [0.1, 0.32, 0.02], [-0.06, 0.46, 0], [0.04, 0.62, -0.02]], 0.04), branch([[0.02, 0.37, 0], [0.18, 0.43, 0.04], [0.29, 0.42, 0.02]], 0.022), branch([[-0.04, 0.46, 0], [-0.17, 0.49, -0.02], [-0.27, 0.47, 0.03]], 0.02),
    ...[[0.05, 0.7, -0.02, 0.17], [0.3, 0.48, 0.02, 0.125], [-0.28, 0.53, 0.03, 0.12], [0.17, 0.63, 0.06, 0.09], [-0.1, 0.65, 0.05, 0.1]].map(([a, b, c, r], i) => mesh(lumpy(new THREE.SphereGeometry(r, 20, 14).scale(1.25, 0.62, 1.05), 0.012, 26), i % 2 ? lime : green, [a, b, c])),
  )))
  const pot = group(mesh(box(0.56, 0.24, 0.4, 0.07, 0.004), paint(0x5a8fe0, 0.7, 0.15), [0, 0.07, 0]), mesh(box(0.6, 0.05, 0.44, 0.022), paint(0x7faaf0, 0.7), [0, 0.18, 0]), mesh(box(0.5, 0.03, 0.34, 0.014, 0.008), paint(0x6f8f3c, 0.2, 0.6), [0, 0.195, 0]), ...look, lips, crown)
  pot.position.set(x, high + 0.06, z)
  pot.rotation.y = 0.75
  household.root.add(melt(still(group(
    mesh(box(0.72, 0.06, 0.6, 0.025, 0.003), paint(WOOD, 0.4, 0.4), [x, high - 0.03, z], [0, 0.75, 0]),
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => mesh(box(0.06, high - 0.05, 0.06, 0.02), paint(0x8a4b26, 0.4), [x + (a * 0.28 * Math.cos(0.75) + b * 0.22 * Math.sin(0.75)), (high - 0.05) / 2, z + (b * 0.22 * Math.cos(0.75) - a * 0.28 * Math.sin(0.75))], [0, 0.75, 0])),
  ))))
  let sigh = 4
  let sad = 0
  household.add({
    who: BONSIGH, body: melt(pot), look, say: [lips], center: V(x, high + 0.3, z), radius: 0.4, bounce: 150,
    onPoke(world) {
      sad = 1
      world.sound.sigh()
    },
    onUpdate(dt, t, world) {
      if ((sigh -= dt) < 0) [sigh, sad] = [9 + Math.random() * 8, 1]
      sad = Math.max(0, sad - dt * 0.4)
      const droop = Math.sin(sad * Math.PI)
      crown.scale.set(1 + droop * 0.05, 1 - droop * 0.13, 1 + droop * 0.05)
      crown.rotation.z = world.calm ? 0 : Math.sin(t * 0.8) * 0.018 - droop * 0.06
    },
    hides: { id: 'behind Bon-sigh', words: 'look behind Bon-sigh', center: V(x + 0.12, high + 0.2, z + 0.12), radius: 0.26, from: V(x + 0.3, high + 0.4, z + 0.3), open: () => (sad = 1) },
  })
}

function slippers(household) {
  const { x, z, wide } = SLIPPER_RACK
  const wood = paint(WOOD, 0.4, 0.4)
  const rack = still(group(...[0.13, 0.36].map((y) => mesh(box(wide, 0.045, 0.34, 0.02, 0.003), wood, [x, y, z])), ...[-1, 1].map((side) => mesh(box(0.05, 0.48, 0.36, 0.02), paint(0x8a4b26, 0.4), [x + side * wide / 2, 0.24, z]))))
  const shoe = (color, at, turn) => {
    const fluff = paint(color, 0.6, 0.35)
    const made = group(
      mesh(new THREE.CapsuleGeometry(0.062, 0.14, 5, 14).rotateX(Math.PI / 2).scale(1, 0.3, 1), paint(0xfff0d8), [0, 0.02, 0]),
      mesh(lumpy(new THREE.SphereGeometry(0.078, 20, 14, 0, 6.283, 0, 1.6).scale(1, 0.95, 1.12), 0.005, 40), fluff, [0, 0.022, -0.055]),
      mesh(new THREE.SphereGeometry(0.026, 12, 10), paint(0xffffff), [0, 0.095, -0.075]),
    )
    made.position.set(...at)
    made.rotation.y = turn
    return made
  }
  const pairs = [[0x63d6ef, -0.5, 0.385], [0xffd21f, 0.18, 0.385], [0xb58bff, 0.52, 0.385], [0xffb27a, -0.42, 0.155], [0x8fe3a8, 0.4, 0.155]]
  household.root.add(melt(rack), melt(still(group(...pairs.flatMap(([color, dx, y]) => [-0.075, 0.075].map((side) => shoe(color, [x + dx + side, y, z], side * 1.2)))))))
  // The ones that talk.
  const look = eyes(0.036, 0xff7db0, [[-0.075, 0.1, -0.115], [0.075, 0.1, -0.115]]).map((eye) => ((eye.rotation.y = Math.PI), eye))
  const lips = mouth(0.02, [0, 0.042, -0.137], 0x7a1236, 1.8)
  const pair = group(shoe(0xff7db0, [-0.076, 0, 0], 0), shoe(0xff7db0, [0.076, 0, 0], 0), ...look, lips)
  pair.position.set(x - 0.16, 0.385, z)
  household.add({
    who: SLIPPERS, body: melt(pair), look, say: [lips], center: V(x - 0.16, 0.46, z - 0.05), radius: 0.24, bounce: 260,
    hides: { id: 'in the slippers', words: 'feel inside the slippers', center: V(x - 0.16, 0.45, z - 0.05), radius: 0.24, from: V(x - 0.16, 0.5, z - 0.2), open: () => (pair.rotation.z = 0) },
  })
}

// Tea for two and a half.
function tea() {
  const { x, z, high } = TEA
  const [wood, white, blue] = [paint(0xc98246, 0.5, 0.35), paint(0xffffff, 0.7), paint(0x5a8fe0, 0.6)]
  const cup = (cx, cz) => group(...[mesh(new THREE.CylinderGeometry(0.05, 0.036, 0.07, 18, 1, true), toon(0xffffff, { rim: 0.6, side: THREE.DoubleSide })), mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.006, 18), paint(0xb8d86a), [0, 0.014, 0]), mesh(new THREE.TorusGeometry(0.05, 0.006, 6, 20).rotateX(Math.PI / 2), blue, [0, 0.035, 0])]).translateX(cx).translateY(high + 0.036).translateZ(cz)
  const cushion = (cx, cz, color) => mesh(lumpy(new THREE.SphereGeometry(0.36, 26, 16).scale(1, 0.24, 1), 0.008, 12), paint(color, 0.5, 0.3), [cx, 0.08, cz])
  const pot = group(mesh(new THREE.SphereGeometry(0.115, 22, 16).scale(1, 0.85, 1), white, [0, 0.1, 0]), mesh(new THREE.TorusGeometry(0.114, 0.011, 7, 28).rotateX(Math.PI / 2), blue, [0, 0.1, 0]), mesh(new THREE.SphereGeometry(0.022, 10, 8), blue, [0, 0.21, 0]),
    mesh(new THREE.ConeGeometry(0.026, 0.13, 10), white, [0.135, 0.13, 0], [0, 0, -0.95]), mesh(new THREE.TorusGeometry(0.055, 0.012, 7, 18), white, [-0.12, 0.11, 0]))
  pot.position.set(0.05, high, 0.02)
  const made = group(mesh(new THREE.CylinderGeometry(0.52, 0.5, 0.06, 40), wood, [0, high - 0.03, 0]), mesh(new THREE.CylinderGeometry(0.2, 0.3, high - 0.06, 20), paint(0x8a4b26, 0.4), [0, (high - 0.06) / 2, 0]), pot, cup(0.02, 0.32), cup(-0.04, -0.33), cushion(0, 1.05, 0x8f5bd6), cushion(0, -1.05, 0xff7db0))
  made.position.set(x, 0, z)
  return melt(still(made))
}

function doorway() {
  const red = paint(RED, 0.6)
  const { x, wide, tall } = FRONT
  const leaf = (side) => group(
    mesh(box(wide / 2 - 0.015, tall, 0.08, 0.025), red, [side * wide / 4, tall / 2, 0]),
    ...Array.from({ length: 15 }, (_, i) => mesh(new THREE.SphereGeometry(0.036, 12, 8), paint(GOLD, 0.8), [side * (0.16 + (i % 3) * 0.24), 0.42 + Math.floor(i / 3) * 0.4, 0.045])),
    mesh(new THREE.TorusGeometry(0.075, 0.014, 8, 24), paint(GOLD, 0.8), [side * 0.085, 1.08, 0.06]),
  )
  const made = group(leaf(-1), leaf(1), ...[-1, 1].map((side) => mesh(box(0.18, tall + 0.2, 0.2, 0.04), paint(0x8a4b26, 0.4), [side * (wide / 2 + 0.09), (tall + 0.2) / 2, 0])), mesh(box(wide + 0.75, 0.2, 0.24, 0.05), paint(0x8a4b26, 0.4), [0, tall + 0.16, 0]), mesh(box(wide + 1.1, 0.09, 0.36, 0.04), paint(JADE, 0.6), [0, tall + 0.3, 0]))
  made.position.set(x, 0, HALL.maxZ - 0.05)
  made.rotation.y = Math.PI
  return melt(still(made))
}

function roof() {
  const [beam, end, wood] = [paint(RED, 0.5), paint(JADE, 0.6), paint(0x9c5a30, 0.35, 0.4)]
  const made = group()
  for (const z of [-5.75, -2.6, 1.6, 5.3]) {
    made.add(mesh(box(9.96, 0.3, 0.24, 0.05, 0.005), beam, [0, 6.22, z]))
    for (const side of [-1, 1]) made.add(mesh(box(0.14, 0.32, 0.26, 0.03), end, [side * 4.35, 6.22, z]), mesh(new THREE.BoxGeometry(0.16, 0.7, 0.14), wood, [side * 3.6, 6.24, z]))
  }
  for (const x of [-3.6, -1.8, 0, 1.8, 3.6]) made.add(mesh(box(0.2, 0.2, 11.9, 0.04, 0.004), wood, [x, 6.48, 0]))
  for (let i = 0; i < 17; i++) made.add(mesh(new THREE.BoxGeometry(9.96, 0.07, 0.09), wood, [0, 6.63, -5.6 + i * 0.7], [0, 0, 0], { cast: false }))
  return melt(still(made))
}

// root: where it goes. onRing(): somebody hit the gong. here: { head, body } where he is.
export function createTempleHall(root, { world, onRing, clean, particles, sound }) {
  const household = Object.assign(createHousehold(root), { root })
  root.add(shell(TEMPLE.rooms.hall, TALL, {
    house: TEMPLE, thin: ['west', 'east', 'north'], windows: { west: WINDOWS.map((at) => ({ at, up: 4.75, radius: 0.5 })) },
    wall: plaster(), floor: planks(), tile: 3.4, ceiling: 0xd99a5e, board: 0x9c5a30, rail: 0xc98246, post: RED,
  }))
  const view = townView()
  root.add(...WINDOWS.map((at) => {
    const one = porthole([HALL.minX, 4.75, at], Math.PI / 2, view, RED)
    // The garden is right behind them, so what's painted out there has to be small, and close.
    one.children[1].scale.setScalar(0.34)
    one.children[1].position.set(0, 0, -0.17)
    return one
  }))
  root.add(melt(still(group(...PILLARS.map(({ x, z }) => {
    const one = pillar(TALL - 0.4)
    one.position.set(x, 0, z)
    return one
  })))), roof(), doorway(), tea())
  const papers = [[HALL.maxX - 0.01, 2.3, 3.45, -Math.PI / 2], [HALL.minX + 0.01, 2.3, -4.35, Math.PI / 2]]
  for (const [x, y, z, turn] of papers) {
    const one = screens(1.5, 1.9)
    one.position.set(x, y, z)
    one.rotation.y = turn
    root.add(one)
  }
  // Somebody's cushion, and somebody's score.
  root.add(mesh(lumpy(new THREE.SphereGeometry(0.44, 28, 16).scale(1, 0.26, 1), 0.01, 12), paint(0x8f5bd6, 0.5, 0.3), [CUSHION.x, 0.1, CUSHION.z]))
  // tea: whether somebody spilled some, right after the number.
  const scroll = (wipes, size = 210) => new THREE.MeshToonMaterial({
    map: painting(420, 1100, (g) => {
      g.drawImage(banner(420, 1100, '#fff2d2', '#d8432f', [['THE', 90, 150], ['TEMPLE', 104, 262], ['OF', 80, 360], ['10,000', 124, 500], ['WIPES', 116, 624], ['so far:', 62, 770]]).image, 0, 0)
      const all = wipes.includes(',')
      g.textAlign = all ? 'center' : 'right'
      g.font = `400 ${size}px ${LOUD}`
      g.fillStyle = '#d8432f'
      g.fillText(wipes, all ? 210 : 214, all ? 950 : 980, 370)
      const tea = (alpha) => {
        g.fillStyle = `rgba(150, 92, 40, ${alpha})`
        for (const [x, y, r] of all ? [[318, 1020, 22], [350, 1046, 10]] : [[300, 918, 66], [246, 968, 26], [362, 958, 34], [352, 860, 20], [300, 1012, 15]]) {
          g.beginPath()
          for (let i = 0; i <= 40; i++) g.lineTo(x + Math.cos(i * 0.157) * r * (1 + 0.1 * Math.sin(i * 1.1 + r)), y + Math.sin(i * 0.157) * r * (1 + 0.1 * Math.sin(i * 0.8)))
          g.fill()
        }
      }
      tea(all ? 0.35 : 0.8)
      if (!all) tea(0.55)
    }),
  })
  const [nine, ten, all] = [scroll('9'), scroll('10'), scroll('10,000', 124)]
  const UP = 0.62 // over the doors
  const tally = mesh(new THREE.PlaneGeometry(1.05, 2.75), nine, [-2.95, 3.2 + UP, HALL.minZ + 0.06], [0, 0, 0], { cast: false })
  const motto = mesh(new THREE.PlaneGeometry(1.05, 2.75), new THREE.MeshToonMaterial({ map: banner(420, 1100, '#fff2d2', '#5a3d9c', [['BREATHE', 86, 160], ['IN.', 110, 290], ['BREATHE', 86, 470], ['OUT.', 110, 600], ['WIPE', 110, 790], ['YOUR', 100, 910], ['FEET.', 110, 1030]]) }), [2.95, 3.2 + UP, HALL.minZ + 0.06], [0, 0, 0], { cast: false })
  root.add(tally, motto, melt(still(group(...[-2.95, 2.95].flatMap((x) => [4.62, 1.79].map((y) => mesh(new THREE.CapsuleGeometry(0.045, 1.14, 5, 12).rotateZ(Math.PI / 2), paint(GOLD, 0.7), [x, y + UP, HALL.minZ + 0.07])))))))

  tablet(household)
  runner(household)
  const gong = gongrad(household, world, onRing)
  const booth = slate(household)
  frankie(household)
  bonsigh(household)
  slippers(household)

  // The one who holds up the roof.
  const beamed = eyes(0.15, 0xc94a34, [[-0.3, 0.06, 0.13], [0.3, 0.06, 0.13]])
  const grin = mouth(0.07, [0, -0.11, 0.135], 0x5a0f1c, 2.2)
  const rafferty = group(...beamed, grin)
  rafferty.position.set(WEBS.x, 6.22, 1.6)
  household.add({ who: RAFFERTY, body: rafferty, look: beamed, say: [grin], center: V(WEBS.x, 6.15, 1.75), radius: 0.7 })

  const watt = createWatt()
  const hen = createHennifer()
  const clouds = CLOUDS.map((at, i) => createCloud(CLOUD_FOLKS[i], at, 7 + i))
  root.add(watt.root, hen.root, ...clouds.map((cloud) => cloud.root))
  const beams = WINDOWS.slice(0, 2).map((at) => sunbeam({ from: V(HALL.minX + 0.1, 4.75, at), toward: SUN, length: 6.2 }))
  root.add(...beams.flatMap(({ parts }) => parts))

  const talking = new Map()
  const loud = (who) => talking.get(who.name) ?? 0
  const eight = clouds[1]
  let counted = false
  return {
    root, watt, hen, clouds, gong, booth, household,
    pokeables: [
      ...household.pokeables, hen, ...clouds.map(({ pokeable }) => pokeable),
      { who: WATT_WHO, center: V(WATT.x, 3.1, WATT.z + 0.5), radius: 0.95, react(w) { watt.react(); w.sound.bong() } },
    ],
    nooks: [...household.nooks, { id: 'on Cloud Eight', who: CLOUD_FOLKS[1], words: 'look under the lost wish', restless() {}, center: V(CLOUDS[1].x - 0.4, CLOUDS[1].y + 0.05, CLOUDS[1].z - 0.3), radius: 0.4, from: V(CLOUDS[1].x - 0.4, CLOUDS[1].y + 0.15, CLOUDS[1].z - 0.3), ready: () => eight.stood, open() {} }],
    lit(on, atOnce) {
      if (atOnce) watt.now(on)
      watt.lit = on
      tally.material = counted ? all : on ? ten : nine
    },
    // Whether anybody has looked under the tea.
    count(on) {
      counted = on
      tally.material = on ? all : watt.lit ? ten : nine
    },
    showAll() {
      hen.egg.visible = true
      clouds.forEach((cloud) => (cloud.root.visible = true))
    },
    talk(speaker, open) {
      household.talk(speaker, open)
      talking.clear()
      if (speaker) talking.set(speaker.name, open)
    },
    update(dt, t) {
      household.update(dt, t, world)
      const { calm, lookAt } = world
      watt.update(dt, t, { calm, lookAt, talking: loud(WATT_WHO) })
      hen.update(dt, t, { calm, lookAt, talking: loud(hen.who), mine: world.session().specials().includes('blessed duster') })
      beams.forEach((beam) => beam.update(calm ? 0 : t))
      for (const cloud of clouds) if (cloud.update(dt, t, { body: clean.body, head: world.camera.position, calm, lookAt, talking: loud(cloud.who), particles, sound }) === 'on') this.landed?.(cloud)
    },
  }
}
