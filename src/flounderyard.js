// Mr. Floorunder's front yard: what he painted on his driveway, who lives around it, and the street behind the gate.
import * as THREE from 'three'
import { outdoors } from './daylight.js'
import { Heap, dice } from './stage.js'
import { BARRY, CLEMENTINE, CONNIE, MATT, OPHELIA, PHIL } from './flounderlines.js'
import { Spring, box, clamp, group, lumpy, mesh, painting, toon } from './look.js'
import { DRIVEWAY, GLASS, PARKING } from './driveway.js'
import { FRONT } from './fishtank.js'
import { OUTSIDE } from './flounderhouse.js'
import { countryside } from './yard.js'
import { eyes, mouth } from './folks.js'
import { house } from './townhouses.js'
import { melt, moving, still } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const flat = { cast: false }
const tube = (top, bottom, tall, sides = 24) => new THREE.CylinderGeometry(top, bottom, tall, sides)
const ball = (r, x = 1, y = 1, z = 1) => new THREE.SphereGeometry(r, 26, 18).scale(x, y, z)
const FONT = '"Darumadrop One", "Comic Sans MS", sans-serif'

// Everything he painted so that nobody would ever step on him again. Then it all disappeared under the gunk.
const DOTS = 200 // to the meter
const painted = () => painting(DRIVEWAY.width * DOTS, DRIVEWAY.height * DOTS, (g, w, h) => {
  const roll = dice(7)
  g.fillStyle = '#d3c2e8'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = ['rgba(255, 255, 255, .22)', 'rgba(120, 90, 160, .16)', 'rgba(255, 190, 220, .2)'][i % 3]
    g.beginPath()
    g.arc(roll(0, w), roll(0, h), roll(1, 5), 0, 7)
    g.fill()
  }
  const line = (color, wide, ...points) => {
    g.strokeStyle = color
    g.lineWidth = wide
    g.lineCap = g.lineJoin = 'round'
    g.beginPath()
    points.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y))
    g.stroke()
  }
  for (const y of [1.75, 3.5, 5.25]) {
    line('#a18cc0', 9, [0, y * DOTS], [w, y * DOTS])
    line('rgba(255, 255, 255, .5)', 4, [0, y * DOTS + 7], [w, y * DOTS + 7])
  }
  line('#9a84bb', 4, [w, 1.1 * DOTS], [w - 70, 1.2 * DOTS], [w - 120, 1.14 * DOTS], [w - 190, 1.3 * DOTS])
  line('#9a84bb', 4, [0, 5.5 * DOTS], [60, 5.62 * DOTS], [96, 5.58 * DOTS], [150, 5.8 * DOTS])
  // Yellow stripes along both sides, for danger.
  for (const x of [0, w - 46]) {
    g.save()
    g.beginPath()
    g.rect(x, 0, 46, h)
    g.clip()
    g.fillStyle = '#ffd21f'
    g.fillRect(x, 0, 46, h)
    for (let y = -60; y < h; y += 96) line('#3a2560', 26, [x - 20, y + 66], [x + 66, y])
    g.restore()
  }
  const say = (text, y, tall, color, wide = 3.4) => {
    g.save()
    g.translate(w / 2, y * DOTS)
    g.font = `400 ${tall * DOTS}px ${FONT}`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const across = g.measureText(text).width
    g.scale(Math.min(1.25, (wide * DOTS) / across), 1.18)
    g.lineWidth = tall * 22
    g.lineJoin = 'round'
    g.strokeStyle = 'rgba(90, 60, 130, .55)'
    g.strokeText(text, 3, 5)
    g.fillStyle = color
    g.fillText(text, 0, 0)
    g.restore()
  }
  say('LOOK DOWN', 0.62, 0.62, '#ffffff')
  say('NO, FURTHER DOWN', 1.28, 0.3, '#ffffff', 3)
  // The spot. It fits exactly one of him.
  const [left, right] = [PARKING.minX, PARKING.maxX].map((x) => (x - DRIVEWAY.x + DRIVEWAY.width / 2) * DOTS)
  const [top, bottom] = [PARKING.minZ, PARKING.maxZ].map((z) => (z - DRIVEWAY.z + DRIVEWAY.height / 2) * DOTS)
  g.fillStyle = '#8a6fd1'
  g.beginPath()
  g.roundRect(left, top, right - left, bottom - top, 34)
  g.fill()
  g.strokeStyle = '#ffd21f'
  g.lineWidth = 20
  g.stroke()
  const middle = [(left + right) / 2, (top + bottom) / 2 - 8]
  const fish = (grow) => {
    g.beginPath()
    g.ellipse(middle[0], middle[1] - 14, 84 + grow, 104 + grow, 0, 0, 7)
    g.fill()
    g.beginPath()
    g.moveTo(middle[0] - 16 - grow / 2, middle[1] + 70)
    g.lineTo(middle[0] - 54 - grow, middle[1] + 138 + grow)
    g.lineTo(middle[0] + 54 + grow, middle[1] + 138 + grow)
    g.lineTo(middle[0] + 16 + grow / 2, middle[1] + 70)
    g.fill()
  }
  g.fillStyle = '#ffffff'
  fish(13)
  g.fillStyle = '#ffd21f'
  fish(0)
  say('RESERVED', 2.18, 0.34, '#ffd21f', 1.75)
  say('(FLAT PEOPLE ONLY)', 4.56, 0.24, '#ffd21f', 2)
  // No feet. On either side, in case somebody only looks at one.
  for (const x of [0.92, DRIVEWAY.width - 0.92]) {
    const [cx, cy, r] = [x * DOTS, 3.3 * DOTS, 0.42 * DOTS]
    g.fillStyle = '#ffffff'
    g.beginPath()
    g.arc(cx, cy, r, 0, 7)
    g.fill()
    g.fillStyle = '#3a2560'
    for (const side of [-1, 1]) {
      g.beginPath()
      g.ellipse(cx + side * 20, cy - 12 + side * 8, 14, 25, side * 0.12, 0, 7)
      g.ellipse(cx + side * 19, cy + 26 + side * 8, 11, 12, 0, 0, 7)
      g.fill()
    }
    line('#f0345f', 15, [cx - r * 0.66, cy - r * 0.66], [cx + r * 0.66, cy + r * 0.66])
    g.strokeStyle = '#f0345f'
    g.beginPath()
    g.arc(cx, cy, r - 3, 0, 7)
    g.stroke()
  }
  say('MIND THE', 5.62, 0.42, '#ffffff', 2.6)
  say('FISH', 6.32, 0.78, '#ffffff', 2.9)
})

// A shell with ridges, open side down.
function shell(size, high) {
  const geometry = new THREE.SphereGeometry(size, 84, 14, 0, Math.PI * 2, 0, Math.PI / 2)
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]
    const ridge = 1 + 0.055 * Math.cos(Math.atan2(x, z + size * 0.9) * 26) * clamp((z + size) / size)
    p.setXYZ(i, x * ridge, y * high * ridge, z * ridge)
  }
  geometry.computeVertexNormals()
  return geometry
}

// She's the mailbox. Whatever goes in, she thinks it's a pearl.
function clam(home, { x, z }) {
  const pearly = toon(0xffa8d8, { rim: 0.6 })
  const lining = toon(0xfff0f8, { rim: 0.4 })
  const lid = moving(group(mesh(shell(0.33, 0.62).translate(0, 0, 0.3), pearly), mesh(new THREE.CircleGeometry(0.3, 40).rotateX(Math.PI / 2), lining, [0, 0.005, 0.3], [0, 0, 0], flat)))
  const look = eyes(0.085, 0xffa8d8, [[-0.12, 0.2, 0.44], [0.12, 0.2, 0.44]])
  lid.add(...look)
  lid.position.set(0, 1.1, -0.3)
  const flag = moving(group(mesh(box(0.03, 0.3, 0.03, 0.01), toon(0xffffff), [0, 0.15, 0]), mesh(box(0.03, 0.13, 0.2, 0.02), toon(0xf0345f, { rim: 0.6 }), [0, 0.25, 0.09])))
  flag.position.set(0.32, 1.02, 0)
  const body = group(
    mesh(tube(0.055, 0.07, 1, 16), toon(0x2fb3a6, { rim: 0.4 }), [0, 0.45, 0]), mesh(ball(0.2, 1, 0.35, 1), toon(0xb9aecb, { grain: 0.5 }), [0, 0.02, 0]),
    mesh(shell(0.33, 0.55).rotateZ(Math.PI), pearly, [0, 1.08, 0]), mesh(ball(0.2, 1.1, 0.3, 0.9), toon(0xff6fae, { rim: 0.6 }), [0, 1.08, 0.06]), lid, flag,
  )
  body.position.set(x, 0, z)
  body.rotation.y = -2.2
  const hinge = new Spring(0.16, 120, 7)
  let open = 0
  let full = false
  home.add({
    who: CLEMENTINE, body, center: V(x, 1.2, z), radius: 0.42, top: 1.75, look,
    onPoke: ({ sound }) => (hinge.speed = 9, sound.clonk(1.4)),
    onUpdate(dt, t, world, talking) {
      open = Math.max(0, open - dt)
      hinge.target = open ? 1.1 : 0.12 + talking * 0.4 + (full && !world.calm ? 0.05 * Math.max(0, Math.sin(t * 5)) : 0)
      lid.rotation.x = -clamp(hinge.update(dt), 0, 1.5)
      flag.rotation.x = full ? 0 : -1.4
    },
    hides: { id: 'in Clam-entine', words: 'look in Clam-entine', center: V(x, 1.14, z), radius: 0.4, from: V(x - 0.1, 1.2, z - 0.1), open: () => (open = 1.6), restless: (yes) => (full = yes) },
  })
}

// The real doormat. Nobody ever noticed him, because of the other one.
function mat(home, words, { x, z }) {
  const look = eyes(0.085, 0xd08a45, [[-0.13, 0.075, -0.17, -0.7], [0.13, 0.075, -0.17, -0.7]])
  const lips = mouth(0.05, [0, 0.055, 0.2], 0x5a1238, 1.7)
  lips.rotation.x = -Math.PI / 2 + 0.2
  const bristles = new Heap(90, new THREE.ConeGeometry(0.014, 0.05, 5).translate(0, 0.02, 0), toon(0xe3a860, { rim: 0.2 }), flat)
  for (let i = 0; i < 90; i++) {
    const [side, along] = [Math.floor(i / 45) * 2 - 1, (i % 45) / 44 - 0.5]
    bristles.put(i, side * 0.53, 0.025, along * 0.54, 1, [0, 0, -side * 1.5])
  }
  bristles.computeBoundingSphere()
  bristles.frustumCulled = true
  const board = words.board(0.92, 0.3, [['WELCOME', 84], ['(NOT THE FISH. ME.)', 40]], '#c97f3b', '#5a2d14')
  board.rotation.x = -Math.PI / 2
  board.position.set(0, 0.047, 0.04)
  const flap = group(mesh(box(1.06, 0.045, 0.56, 0.02, 0.004), toon(0xc97f3b, { grain: 0.7 }), [0, 0.022, 0]), board, bristles, ...look, lips)
  flap.position.z = 0.28
  const body = group(flap)
  body.position.set(x, 0.004, z - 0.28)
  const lift = new Spring(0, 90, 8)
  let open = 0
  let full = false
  home.add({
    who: MATT, body, center: V(x, 0.12, z), radius: 0.5, top: 0.6, look, onPoke: ({ sound }) => (lift.speed = 5, sound.flop(0.5)),
    onUpdate(dt, t, world, talking) {
      open = Math.max(0, open - dt)
      lift.target = open ? 0.9 : full && !world.calm && Math.sin(t * 0.9) > 0.93 ? 0.1 : 0
      flap.rotation.x = -clamp(lift.update(dt), 0, 1.3)
      flap.position.set(0, Math.sin(-flap.rotation.x) * 0.28, Math.cos(flap.rotation.x) * 0.28)
      lips.scale.y = 0.3 + talking * 1.1
    },
    hides: { id: 'under Matt', words: 'look under the doormat', center: V(x, 0.1, z), radius: 0.46, from: V(x, 0.14, z), open: () => (open = 1.4), restless: (yes) => (full = yes) },
  })
}

// An ecosystem. The crab is behind on his rent.
function coral(home, { x, z }) {
  const [pink, orange, violet, gold] = [0xff6f91, 0xff9a4a, 0x9a6ff0, 0xffd34a].map((color) => toon(color, { rim: 0.5, grain: 0.3 }))
  const roll = dice(4)
  const body = group(mesh(lumpy(ball(0.52, 1.1, 0.42, 0.85), 0.03, 6), toon(0xb9aecb, { grain: 0.5 }), [0, 0.1, 0]), mesh(lumpy(ball(0.33, 1, 0.9, 1), 0.02, 16), violet, [-0.06, 0.45, 0.12]))
  for (let i = 0; i < 9; i++) {
    const [a, lean] = [i * 0.7, 0.3 + (i % 3) * 0.16]
    const branch = group(mesh(new THREE.CapsuleGeometry(0.05, 0.5, 6, 12).translate(0, 0.25, 0), pink), mesh(new THREE.CapsuleGeometry(0.036, 0.24, 6, 10).translate(0, 0.12, 0), pink, [0, 0.3, 0], [0.7, 0, 0.4]), mesh(new THREE.CapsuleGeometry(0.032, 0.2, 6, 10).translate(0, 0.1, 0), pink, [0, 0.4, 0], [-0.7, 0, -0.5]))
    branch.position.set(Math.cos(a) * 0.3, 0.2, Math.sin(a) * 0.2 - 0.14)
    branch.rotation.set(Math.sin(a) * lean, 0, -Math.cos(a) * lean)
    branch.scale.setScalar(roll(0.75, 1.1))
    body.add(branch)
  }
  for (const [px, pz, tall] of [[0.4, 0.2, 0.42], [0.5, 0.02, 0.3], [0.3, 0.32, 0.26]]) body.add(mesh(tube(0.085, 0.06, tall, 18), gold, [px, tall / 2 + 0.1, pz]), mesh(new THREE.TorusGeometry(0.07, 0.022, 8, 20).rotateX(Math.PI / 2), orange, [px, tall + 0.1, pz]))
  const look = eyes(0.095, 0x9a6ff0, [[-0.18, 0.62, 0.36], [0.06, 0.62, 0.36]])
  const lips = mouth(0.045, [-0.06, 0.42, 0.45])
  const claws = [-1, 1].map((side) => moving(mesh(new THREE.TorusGeometry(0.05, 0.024, 8, 16, 4.6), orange, [side * 0.12, 0.1, 0.05], [0, 0, side > 0 ? 0.2 : 2.2])))
  const crab = moving(group(mesh(ball(0.1, 1.2, 0.7, 0.9), orange, [0, 0.05, 0]), ...claws, ...[-1, 1].map((side) => mesh(ball(0.026), toon(0xffffff), [side * 0.04, 0.15, 0.05])), ...[-1, 1].map((side) => mesh(ball(0.013), new THREE.MeshBasicMaterial({ color: 0x1a0d2b }), [side * 0.04, 0.153, 0.073]))))
  body.add(...look, lips, crab)
  body.position.set(x, 0, z)
  body.rotation.y = Math.PI / 2 - 0.35
  let out = 0
  let peek = 0
  let full = false
  home.add({
    who: BARRY, body, center: V(x + 0.1, 0.55, z), radius: 0.6, top: 1.25, look, say: [lips], onPoke: ({ sound }) => (out = 1.4, sound.squelch()),
    onUpdate(dt, t, { calm }) {
      out = Math.max(0, out - dt)
      peek += ((out || (full && Math.sin(t * 0.6) > 0.55) ? 1 : 0) - peek) * (1 - Math.exp(-7 * dt))
      crab.position.set(0.34 + (calm ? 0 : Math.sin(t * 2.4) * 0.05 * peek), 0.3 + peek * 0.27, 0.16)
      claws.forEach((claw, i) => (claw.rotation.x = calm ? 0 : Math.sin(t * 11 + i * 2) * 0.35 * peek))
    },
    hides: { id: 'in Barry', words: 'reach into the coral', center: V(x + 0.1, 0.72, z), radius: 0.5, from: V(x + 0.25, 0.85, z), open: () => (out = 2), restless: (yes) => (full = yes) },
  })
}

// He hangs on the side of the house and drinks it, all day long.
function filter(home, words, { x, z }) {
  const [shellPaint, dark, pipe] = [toon(0x3f6fd8, { rim: 0.6 }), toon(0x24407f, { rim: 0.4 }), toon(0xbfe6f5, { rim: 0.6 })]
  const look = eyes(0.13, 0x3f6fd8, [[-0.21, 1.62, 0.33], [0.21, 1.62, 0.33]], { sleepy: 0.3 })
  const lips = mouth(0.1, [0, 1.3, 0.34], 0x12233f, 1.8)
  const wheel = moving(group(...[0, 1, 2, 3].map((i) => mesh(box(0.06, 0.34, 0.04, 0.02), toon(0xffd21f, { rim: 0.6 }), [0, 0, 0], [0, 0, (i * Math.PI) / 4]))))
  wheel.position.set(0.42, 0.72, 0.33)
  const plate = words.board(0.6, 0.36, [['PHIL', 86], ['PLEASE DO NOT DRINK', 34]], '#fffaf0', '#24407f')
  plate.position.set(-0.28, 0.74, 0.315)
  const stand = group(
    mesh(box(1.3, 1.7, 0.6, 0.16, 0.008), shellPaint, [0, 1.12, 0]), mesh(box(1.4, 0.18, 0.7, 0.08, 0.004), dark, [0, 2.02, 0]), mesh(box(1.4, 0.2, 0.7, 0.08, 0.004), dark, [0, 0.2, 0]), mesh(tube(0.23, 0.23, 0.06, 30).rotateX(Math.PI / 2), dark, [0.42, 0.72, 0.29]),
    // Up, over the edge, and back in.
    ...[[-0.36, 0], [0.36, 0.3]].flatMap(([px, more]) => [mesh(tube(0.11, 0.11, 2.9 + more, 18), pipe, [px, 3.5 + more / 2, -0.06]), mesh(new THREE.TorusGeometry(0.24, 0.11, 12, 20, Math.PI).rotateY(Math.PI / 2), pipe, [px, 4.95 + more, -0.3])]), plate, wheel,
  )
  const body = group(stand, ...look, lips)
  body.position.set(x, 0, z)
  home.add({
    who: PHIL, body, center: V(x, 1.35, z + 0.1), radius: 0.75, top: 2.4, look, say: [lips], onPoke: ({ sound }) => sound.gurgle(),
    onUpdate(dt, t, { calm }) {
      wheel.rotation.z -= dt * (calm ? 0.6 : 3.4)
      stand.position.x = calm ? 0 : Math.sin(t * 40) * 0.0025
    },
  })
}

// The driveway's own face, on the bit of curb that stops the cars.
function curb(home) {
  const concrete = toon(0xd3c2e8, { grain: 0.5, rim: 0.3 })
  const yellow = toon(0xffd21f, { rim: 0.4 })
  const look = eyes(0.12, 0xd3c2e8, [[-0.22, 0.27, 0.05, -0.25], [0.22, 0.27, 0.05, -0.25]], { sleepy: 0.2 })
  const lips = mouth(0.05, [0, 0.1, 0.152], 0x4a3560, 2.2)
  const body = group(mesh(box(2.1, 0.22, 0.28, 0.08, 0.01), concrete, [0, 0.11, 0]), ...[-0.85, 0.85].map((x) => mesh(box(0.2, 0.235, 0.295, 0.08), yellow, [x, 0.11, 0])), ...look, lips)
  body.position.set(DRIVEWAY.x, 0, DRIVEWAY.z - DRIVEWAY.height / 2 + 0.17)
  home.add({ who: CONNIE, body, center: V(DRIVEWAY.x, 0.24, body.position.z), radius: 0.42, top: 0.75, look, say: [lips], onPoke: ({ sound }) => sound.thud(0.3) })
}
function pane(home) {
  const look = eyes(0.15, 0xffb52e, [[-0.24, 0.13, 0.06], [0.24, 0.13, 0.06]])
  const lips = mouth(0.055, [0, -0.02, 0.16], 0x5a1238, 1.8)
  const body = group(mesh(ball(0.3, 1.6, 0.75, 0.42), toon(0xffb52e, { rim: 0.6 }), [0, 0.02, 0]), ...look, lips)
  const at = V(GLASS.x, GLASS.y + GLASS.height / 2 + 0.2, FRONT + 0.12)
  body.position.copy(at)
  home.add({ who: OPHELIA, body, center: at, radius: 0.42, top: at.y + 0.55, look, say: [lips], onPoke: ({ sound }) => sound.squeaky() })
}

// The bath he wheels himself to the shop in.
function tub(add, words, { x, z }) {
  const [enamel, brass] = [toon(0xffffff, { rim: 0.6 }), toon(0xffc93f, { rim: 0.7 })]
  const wheels = [[-0.62, -0.38], [0.62, -0.38], [-0.62, 0.38], [0.62, 0.38]].map(([px, pz]) => group(mesh(tube(0.17, 0.17, 0.08, 24).rotateX(Math.PI / 2), toon(0x3a2560, { rim: 0.3 }), [px, 0.17, pz]), mesh(tube(0.07, 0.07, 0.1, 14).rotateX(Math.PI / 2), brass, [px, 0.17, pz])))
  const plate = words.board(0.86, 0.26, [['FISH ON BOARD', 90]], '#ffd21f', '#3a2560')
  plate.position.set(0, 0.47, 0.475)
  const made = group(
    mesh(box(1.7, 0.42, 0.88, 0.2, 0.01), enamel, [0, 0.44, 0]), mesh(box(1.86, 0.1, 1.02, 0.05, 0.004), enamel, [0, 0.66, 0]), mesh(box(1.6, 0.03, 0.78, 0.01), toon(0x54cfe0, { rim: 0.6 }), [0, 0.702, 0], [0, 0, 0], flat), ...wheels, plate,
    mesh(tube(0.03, 0.03, 0.9, 12), brass, [0.98, 0.95, 0], [0, 0, -0.42]), mesh(tube(0.035, 0.035, 0.6, 12).rotateX(Math.PI / 2), brass, [1.17, 1.35, 0]), mesh(ball(0.11, 1.2, 0.9, 1), toon(0xffd21f, { rim: 0.5 }), [-0.3, 0.77, 0.1]), mesh(ball(0.07), toon(0xffd21f, { rim: 0.5 }), [-0.22, 0.89, 0.1]), mesh(ball(0.035, 1.6, 0.5, 1), toon(0xff8c33), [-0.12, 0.88, 0.1]),
  )
  made.position.set(x, 0, z)
  made.rotation.y = 0.12
  add(melt(still(made)))
}

export function createFlounderYard(home, add, words) {
  const { minX, maxX, minZ, maxZ, gate, weeds } = OUTSIDE
  const roll = dice(31)
  const drive = (x, z) => Math.abs(x) < DRIVEWAY.width / 2 + 0.12 && z > -3.3
  countryside(add, { grass: 0x8fdc5a, far: 0x55c08a, clear: (x, z) => z < -4 || drive(x, z) })
  add(mesh(new THREE.PlaneGeometry(DRIVEWAY.width, DRIVEWAY.height).rotateX(-Math.PI / 2), toon(0xffffff, { map: painted(), rim: 0, grain: 0.1 }), [DRIVEWAY.x, 0.012, DRIVEWAY.z], [0, 0, 0], flat))
  const slab = toon(0xd3c2e8, { rim: 0, grain: 0.4 })
  const [road, walk] = [toon(0x7a6fa8, { grain: 0.4, rim: 0 }), toon(0xffe1c4, { grain: 0.3, rim: 0 })]
  add(melt(still(group(
    // Out to the street, and in to the front door.
    mesh(new THREE.PlaneGeometry(2.9, 2.2).rotateX(-Math.PI / 2), slab, [0, 0.011, 5.1], [0, 0, 0], flat), mesh(new THREE.PlaneGeometry(1.7, 0.95).rotateX(-Math.PI / 2), slab, [0, 0.009, -3.5], [0, 0, 0], flat),
    mesh(new THREE.PlaneGeometry(80, 1.5).rotateX(-Math.PI / 2), walk, [0, 0.008, 7.45], [0, 0, 0], flat), mesh(new THREE.PlaneGeometry(80, 5).rotateX(-Math.PI / 2), road, [0, 0.006, 10.7], [0, 0, 0], flat), mesh(new THREE.PlaneGeometry(80, 1.5).rotateX(-Math.PI / 2), walk, [0, 0.008, 13.9], [0, 0, 0], flat),
    ...Array.from({ length: 14 }, (_, i) => mesh(new THREE.PlaneGeometry(1.5, 0.15).rotateX(-Math.PI / 2), toon(0xffffff, { rim: 0 }), [-32 + i * 5, 0.012, 10.7], [0, 0, 0], flat)),
  ))))
  // The neighbors across the street, who pretend not to look.
  for (const [kind, tint, x] of [['toaster', 0, -8.5], ['mug', 1, 0.6], ['cup', 1, 9.4]]) {
    const there = melt(still(house(kind, tint, words)))
    there.position.set(x, 0, 15.6)
    there.rotation.y = Math.PI
    add(there)
  }
  const blades = new Heap(420, new THREE.ConeGeometry(0.02, 0.17, 4).translate(0, 0.08, 0), toon(0x57bd45, { rim: 0 }), flat)
  for (let i = 0; i < 420; i++) {
    let [x, z] = [0, 0]
    do [x, z] = [roll(minX - 1.5, maxX + 1.5), roll(-3.9, maxZ + 0.2)]
    while (drive(x, z))
    blades.put(i, x, 0, z, roll(0.6, 1.4), [roll(-0.3, 0.3), roll(0, 3), roll(-0.3, 0.3)])
  }
  const clouds = new Heap(30, new THREE.SphereGeometry(1, 14, 10), outdoors(new THREE.MeshBasicMaterial({ color: 0xffffff }), 0x4a4f96), { cast: false, receive: false })
  for (let i = 0; i < 30; i++) {
    const c = Math.floor(i / 5)
    clouds.put(i, -30 + c * 12 + (i % 5) * 1.5, 14 + Math.sin(c * 2.3) * 3 + Math.sin((i % 5) * 0.8) * 0.7, 38 - Math.abs(c - 2.5) * 5, [1.1, 1.7, 2, 1.6, 1][i % 5])
  }
  // The fence goes up and down in waves, so that he feels at home.
  const spots = []
  for (let z = minZ; z <= maxZ; z += 0.42) spots.push([minX - 0.08, z, 1], [maxX + 0.08, z, 1])
  for (let x = minX; x <= maxX + 0.01; x += 0.42) if (Math.abs(x - gate.x) > gate.wide / 2 + 0.2) spots.push([x, maxZ + 0.1, 0])
  const planks = new Heap(spots.length, box(0.36, 1.1, 0.07, 0.03, 0, 2).translate(0, 0.5, 0), toon(0xffffff, { rim: 0.3, grain: 0.25 }))
  spots.forEach(([x, z, turned], i) => {
    planks.put(i, x, Math.sin((x + z) * 1.7) * 0.13 - 0.06, z, 1, [0, turned * (Math.PI / 2), Math.sin(i * 5.1) * 0.035])
    planks.tint(i, [0x8fe3d6, 0x74d3c6, 0xa9efe4][(i * 5) % 3])
  })
  add(blades, clouds, planks)

  const [teal, amber] = [toon(0x2fb3a6, { rim: 0.4 }), toon(0xffb52e, { rim: 0.5 })]
  const sign = (w, h, lines, paper, ink, x, y, z, turn = 0, lean = 0) => {
    const board = words.board(w, h, lines, paper, ink)
    board.position.set(0, 0, 0.032)
    const made = group(mesh(box(w + 0.1, h + 0.1, 0.05, 0.03), toon(ink, { rim: 0.4 })), board)
    made.position.set(x, y, z)
    made.rotation.set(0, turn, lean)
    return made
  }
  const planted = (made) => group(made, mesh(box(0.08, made.position.y, 0.06, 0.02), toon(0xb57f47, { grain: 0.5 }), [made.position.x, made.position.y / 2, made.position.z - Math.cos(made.rotation.y) * 0.05]))
  add(melt(still(group(
    // The way out.
    ...[-1, 1].flatMap((side) => [mesh(box(0.22, 1.6, 0.22, 0.05), teal, [side * (gate.wide / 2 + 0.05), 0.7, maxZ + 0.1]), mesh(ball(0.18), toon(0xff8c33, { rim: 0.7 }), [side * (gate.wide / 2 + 0.05), 1.62, maxZ + 0.1])]),
    mesh(box(gate.wide - 0.14, 0.72, 0.08, 0.04), amber, [0, 0.56, maxZ + 0.1]), ...[0.3, 0.84].map((y) => mesh(box(gate.wide - 0.1, 0.09, 0.12, 0.03), toon(0xe0603c, { rim: 0.4 }), [0, y, maxZ + 0.1])), sign(1.5, 0.42, [['WAY OUT', 90], ['step OVER me, please', 44]], '#fffaf0', '#12707c', 0, 0.57, maxZ + 0.03, Math.PI),
    planted(sign(0.95, 0.56, [['NO TAPPING', 74], ['ON THE GLASS', 74], ['they can hear you', 40]], '#fffaf0', '#e0345f', -1.85, 1.12, -3.72, 0.1, 0.03)),
    planted(sign(0.92, 0.6, [['BEWARE', 86], ['OF THE GROUND', 60]], '#ffd21f', '#3a2560', -2.75, 0.86, 5.3, Math.PI + 0.5, -0.05)),
    planted(sign(0.92, 0.6, [['THIS YARD IS', 60], ['PARTLY', 90], ['A PERSON', 60]], '#ffd21f', '#3a2560', 2.95, 0.86, -2.4, -0.45, 0.04)),
  ))))
  tub(add, words, OUTSIDE.tub)
  curb(home)
  pane(home)
  clam(home, OUTSIDE.clam)
  mat(home, words, OUTSIDE.mat)
  coral(home, OUTSIDE.coral)
  filter(home, words, OUTSIDE.filter)
  // Plastic plants, as tall as trees.
  const plants = weeds.map(({ x, z }, n) => {
    const leaf = toon([0x35b56a, 0xff6fae, 0x8c6ff0][n], { rim: 0.5 })
    const plant = group(mesh(ball(0.3, 1, 0.45, 1), toon(0x8a7a6a, { grain: 0.6 }), [0, 0.05, 0]), ...Array.from({ length: 6 }, (_, i) => mesh(new THREE.CapsuleGeometry(0.11, 1.5 + (i % 3) * 0.45, 6, 12).scale(1, 1, 0.22).translate(0, 0.9 + (i % 3) * 0.2, 0), leaf, [Math.cos(i) * 0.12, 0.1, Math.sin(i) * 0.12], [Math.sin(i * 2) * 0.2, i, Math.cos(i * 2) * 0.24])))
    plant.position.set(x, 0, z)
    add(melt(plant))
    return plant
  })
  return {
    update(dt, t, { calm }) {
      plants.forEach((plant, i) => (plant.rotation.z = calm ? 0 : Math.sin(t * 0.8 + i * 2) * 0.07))
    },
  }
}
