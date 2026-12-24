// Mr. Floorunder's parlor: a chair that is screwed down, a castle for somebody very small, and one channel.
import * as THREE from 'three'
import { outdoors } from './daylight.js'
import { ARMCHAIR, BIRD, CASTLE, ENID, FRAME, HATCH, LAMP, WINDOW } from './aquariumhouse.js'
import { ARM_CHAIR, FINN, GLORIA, MANTA, SIR_TOWER } from './aquariumlines.js'
import { SEA, V, flat, gravel, seaweed, tube, waterRoom, waves } from './aquariumlook.js'
import { createEnid } from './enid.js'
import { eyes, mouth } from './folks.js'
import { Spring, box, ease, group, lumpy, mesh, painting, toon } from './look.js'
import { moving } from './melt.js'
import { sign } from './sterile.js'
import { glowing } from './walls.js'

// What's on tonight: his driveway. It's on every night.
const yardView = () => painting(1024, 600, (g) => {
  const sky = g.createLinearGradient(0, 0, 0, 300)
  sky.addColorStop(0, '#5cc4f2')
  sky.addColorStop(1, '#ffe9b4')
  g.fillStyle = sky
  g.fillRect(0, 0, 1024, 600)
  g.fillStyle = '#fff8d6'
  g.beginPath()
  g.arc(820, 90, 44, 0, 7)
  g.fill()
  for (const [x, y, w] of [[180, 90, 90], [520, 60, 70], [660, 130, 60]]) {
    g.fillStyle = 'rgba(255, 255, 255, .85)'
    for (const [dx, dy, r] of [[-0.6, 6, 0.42], [0, -6, 0.6], [0.6, 6, 0.42]]) {
      g.beginPath()
      g.ellipse(x + dx * w, y + dy, w * r, w * 0.34, 0, 0, 7)
      g.fill()
    }
  }
  // The other side of the street, which is somebody else's problem.
  for (const [x, w, h, wall, roof] of [[60, 130, 110, '#ff8fb0', '#8c5bd6'], [250, 100, 150, '#ffd36b', '#e0603c'], [640, 120, 120, '#8fe3cf', '#2f7fd0'], [830, 150, 100, '#c9a6ff', '#ff6f8f']]) {
    g.fillStyle = wall
    g.fillRect(x, 290 - h, w, h)
    g.fillStyle = roof
    g.beginPath()
    g.moveTo(x - 16, 290 - h)
    g.lineTo(x + w / 2, 290 - h - 60)
    g.lineTo(x + w + 16, 290 - h)
    g.fill()
    g.fillStyle = '#fff6cc'
    for (const at of [0.2, 0.6]) g.fillRect(x + w * at, 290 - h + 24, w * 0.22, 30)
  }
  g.fillStyle = '#8b86a8'
  g.fillRect(0, 282, 1024, 40)
  g.fillStyle = '#7ed957'
  g.fillRect(0, 316, 1024, 300)
  for (let i = 0; i < 420; i++) {
    const [x, y] = [(i * 197.3) % 1024, 322 + ((i * 71.7) % 278)]
    g.fillStyle = i % 2 ? '#6cc94a' : '#97e86c'
    g.fillRect(x, y, 4, 9)
  }
  // Connie, all the way to the gate. She's asleep.
  g.fillStyle = '#b9a9d8'
  g.beginPath()
  g.moveTo(450, 318)
  g.lineTo(574, 318)
  g.lineTo(800, 600)
  g.lineTo(224, 600)
  g.fill()
  g.strokeStyle = '#a390c8'
  g.lineWidth = 5
  for (const y of [372, 448, 540]) {
    const half = 62 + ((y - 318) / 282) * 226
    g.beginPath()
    g.moveTo(512 - half, y)
    g.lineTo(512 + half, y)
    g.stroke()
  }
  g.strokeStyle = '#ffd21f'
  g.lineWidth = 9
  g.strokeRect(590, 470, 96, 100)
  g.strokeStyle = '#5a4a86'
  g.lineWidth = 7
  for (const x of [462, 540]) {
    g.beginPath()
    g.arc(x, 404, 17, 0.2, 2.94)
    g.stroke()
  }
  g.beginPath()
  g.arc(501, 424, 12, 0, 7)
  g.stroke()
  // A leaf. This is the exciting part.
  g.fillStyle = '#e08a2b'
  g.beginPath()
  g.ellipse(352, 520, 20, 9, 0.6, 0, 7)
  g.fill()
})
const portrait = () => painting(360, 420, (g) => {
  g.fillStyle = '#8fe3ff'
  g.fillRect(0, 0, 360, 420)
  g.fillStyle = '#ffd9a0'
  g.fillRect(0, 330, 360, 90)
  // Mother. You can tell by the pearls.
  g.fillStyle = '#ff9d6b'
  g.beginPath()
  g.ellipse(180, 210, 104, 128, 0, 0, 7)
  g.fill()
  g.fillStyle = '#c9562f'
  for (const [x, y] of [[110, 260], [240, 280], [180, 310], [250, 170], [98, 190]]) {
    g.beginPath()
    g.arc(x, y, 11, 0, 7)
    g.fill()
  }
  for (const [x, r] of [[150, 34], [216, 29]]) {
    g.fillStyle = '#ffffff'
    g.beginPath()
    g.arc(x, 150, r, 0, 7)
    g.fill()
    g.fillStyle = '#2b1745'
    g.beginPath()
    g.arc(x + 5, 154, r * 0.45, 0, 7)
    g.fill()
  }
  g.strokeStyle = '#7a2412'
  g.lineWidth = 7
  g.beginPath()
  g.arc(184, 222, 26, 3.5, 5.9)
  g.stroke()
  g.fillStyle = '#ffffff'
  for (let i = 0; i < 9; i++) {
    g.beginPath()
    g.arc(180 + Math.cos(0.25 + i * 0.33) * 96, 236 + Math.sin(0.25 + i * 0.33) * 44, 10, 0, 7)
    g.fill()
  }
  g.fillStyle = '#ff5f93'
  g.beginPath()
  g.ellipse(180, 88, 80, 24, -0.1, 0, 7)
  g.ellipse(180, 66, 44, 30, -0.1, 0, 7)
  g.fill()
})

// As flat as a rug, and just as easy to walk on. He's a ray, and he'd rather not talk about it.
function manta() {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0.98)
  shape.bezierCurveTo(0.5, 1.02, 0.9, 0.8, 1.62, 0.16)
  shape.bezierCurveTo(1.3, -0.1, 1.24, -0.86, 0.5, -0.94)
  shape.quadraticCurveTo(0, -1, -0.5, -0.94)
  shape.bezierCurveTo(-1.24, -0.86, -1.3, -0.1, -1.62, 0.16)
  shape.bezierCurveTo(-0.9, 0.8, -0.5, 1.02, 0, 0.98)
  return new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 24 }).rotateX(-Math.PI / 2)
}

export function createAquariumParlor(root, { flakes }) {
  const { add, home, hang, each, bubbles, done } = waterRoom(root, 'parlor', {
    thin: ['north', 'east'], spouts: [[-3.3, 0.1, 5.1, 2.2], [3.3, 0.1, 0.35, 1.4], [-0.6, 0.1, 0.3, 1.1]],
    wall: waves('#1f8f96', '#37b3b0', '#8ff0de'), floor: gravel(['#ff9dc2', '#ffd36b', '#8fd8f0', '#c9a6ff', '#fff0d8', '#ffb48a'], '#4a6f92'), ceiling: 0xaefcf0, board: SEA.cream, rail: SEA.orange, post: SEA.teal,
    gaps: { south: [{ at: WINDOW.x, width: WINDOW.width, height: WINDOW.height, floor: WINDOW.y - WINDOW.height / 2 }] },
  })
  const [orange, cream, red] = [toon(SEA.orange, { rim: 0.6 }), toon(SEA.cream, { rim: 0.7 }), toon(SEA.red, { rim: 0.5 })]
  const back = HATCH.z // the wall with the window

  // --- The window, which is also the telly ---
  {
    const { x, y, width: w, height: h } = WINDOW
    const antenna = group(...[-1, 1].map((side) => group(mesh(tube(0.012, 0.016, 0.62, 10), cream, [side * 0.17, 0.27, 0], [0, 0, side * -0.55]), mesh(new THREE.SphereGeometry(0.036, 14, 10), red, [side * 0.335, 0.54, 0]))), mesh(new THREE.SphereGeometry(0.11, 20, 10, 0, 6.3, 0, 1.57).scale(1, 0.7, 0.7), orange))
    antenna.position.set(x - 0.5, y + h / 2 + 0.2, back - 0.09)
    add(
      mesh(new THREE.PlaneGeometry(w + 0.9, h + 0.6), outdoors(new THREE.MeshBasicMaterial({ map: yardView() }), 0x565cb8), [x, y, back + 0.55], [0, Math.PI, 0], flat),
      ...[y - h / 2 - 0.08, y + h / 2 + 0.08].map((up) => mesh(box(w + 0.4, 0.2, 0.2, 0.07, 0.004), orange, [x, up, back - 0.03])),
      ...[-1, 1].map((side) => mesh(box(0.2, h + 0.2, 0.2, 0.07, 0.004), orange, [x + side * (w / 2 + 0.08), y, back - 0.03])),
      antenna,
      ...[0.34, 0.02].map((up, i) => group(mesh(tube(0.062, 0.07, 0.07, 20).rotateX(Math.PI / 2), cream, [x - w / 2 - 0.08, y + up, back - 0.16]), mesh(box(0.014, 0.09, 0.03, 0.006), red, [x - w / 2 - 0.08, y + up, back - 0.2], [0, 0, i ? 0.9 : -0.5]))),
      mesh(new THREE.PlaneGeometry(0.62, 0.17), toon(0xffffff, { rim: 0, map: sign(620, 170, '#fffaf0', '#12707c', [['CHANNEL 1', 84], ['(there is no channel 2)', 46]]) }), [x + 0.62, y + h / 2 + 0.28, back - 0.06], [0, Math.PI, 0.03], flat),
    )
    const shine = moving(mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0xbffaff, transparent: true, opacity: 0.1, depthWrite: false }), [x, y, back - 0.01], [0, Math.PI, 0], flat))
    add(shine)
  }

  // --- The hatch, from the wet side ---
  const wheel = moving(group(
    mesh(new THREE.TorusGeometry(0.34, 0.05, 12, 34), cream),
    ...[0, 1, 2].map((i) => mesh(box(0.045, 0.64, 0.045, 0.02), cream, [0, 0, 0], [0, 0, (i * Math.PI) / 3])),
  ))
  wheel.position.set(HATCH.x, HATCH.y, back - 0.3)
  add(
    mesh(tube(HATCH.radius + 0.14, HATCH.radius + 0.14, 0.2, 44).rotateX(Math.PI / 2), orange, [HATCH.x, HATCH.y, back - 0.06]),
    mesh(tube(HATCH.radius, HATCH.radius, 0.3, 44).rotateX(Math.PI / 2), red, [HATCH.x, HATCH.y, back - 0.06]),
    wheel,
  )
  hang(sign(560, 250, '#fffaf0', '#e0345f', [['THE DRY SIDE', 84], ['you were warned', 50]]), 0.86, 0.384, [HATCH.x, 2.5, back - 0.03], Math.PI, 0.03, SEA.teal)

  // --- Arm Chair ---
  {
    const plush = toon(SEA.pink, { rim: 0.5 })
    const look = eyes(0.085, SEA.pink, [[-0.2, 0.99, -0.27], [0.2, 0.99, -0.27]])
    const lips = mouth(0.045, [0, 0.3, 0.47], 0x7a1f3c)
    const body = group(
      mesh(box(0.96, 0.3, 0.84, 0.12, 0.012), plush, [0, 0.27, 0.02]), mesh(box(0.96, 0.62, 0.24, 0.11, 0.014), plush, [0, 0.62, -0.32]),
      ...[-1, 1].map((side) => mesh(lumpy(new THREE.CapsuleGeometry(0.115, 0.56, 6, 16).rotateX(Math.PI / 2), 0.008, 9), plush, [side * 0.44, 0.5, 0.04])), mesh(box(0.7, 0.13, 0.6, 0.06, 0.014), toon(0xff94aa, { rim: 0.5 }), [0, 0.44, 0.08]),
      ...[-0.36, 0.36].flatMap((x) => [-0.32, 0.34].map((z) => group(mesh(tube(0.05, 0.04, 0.13, 14), orange, [x, 0.065, z]), mesh(tube(0.034, 0.034, 0.035, 6), cream, [x * 1.25, 0.018, z * 1.12])))),
      // A dent, exactly his size.
      mesh(new THREE.SphereGeometry(0.2, 20, 12).scale(1.3, 1.1, 0.14), toon(0xe0567a, { rim: 0.1 }), [0, 0.66, -0.195], [0, 0, 0], flat), ...look, lips,
    )
    body.position.set(ARMCHAIR.x, 0, ARMCHAIR.z)
    home.add({ who: ARM_CHAIR, body, look, say: [lips], center: V(ARMCHAIR.x, 0.55, ARMCHAIR.z), radius: 0.55, onPoke: (world) => (world.sound.creak(), bubbles.burst(V(ARMCHAIR.x, 0.7, ARMCHAIR.z), 5)) })
  }

  // --- Sir Tower ---
  {
    const stone = toon(SEA.lilac, { rim: 0.4, grain: 0.45 })
    const roof = toon(0xff5f93, { rim: 0.6 })
    const dark = new THREE.MeshBasicMaterial({ color: 0x2c1a4a })
    const look = eyes(0.085, SEA.lilac, [[-0.11, 0.86, 0.3], [0.11, 0.86, 0.3]])
    const bridge = moving(mesh(box(0.24, 0.44, 0.03, 0.03).translate(0, 0.21, 0), toon(0xf0c98e, { rim: 0.3 }), [0, 0.06, 0.47], [1.15, 0, 0]))
    const loot = moving(group(...[-0.03, 0.03, 0].map((x, i) => mesh(tube(0.034, 0.034, 0.012, 16).rotateX(Math.PI / 2), toon(0xffc21a, { rim: 1 }), [x, i === 2 ? 0.035 : 0, i * 0.012]))))
    loot.position.set(0, 1.2, 0.31)
    const teeth = (r, y, n, x = 0, z = 0) => Array.from({ length: n }, (_, i) => mesh(box(0.075, 0.09, 0.06, 0.012), stone, [x + Math.sin((i * 6.283) / n) * r, y, z + Math.cos((i * 6.283) / n) * r], [0, (i * 6.283) / n, 0]))
    const flag = moving(mesh(new THREE.PlaneGeometry(0.2, 0.12).translate(0.1, 0, 0), toon(0xffd21f, { rim: 0.4, side: THREE.DoubleSide }), [0, 1.79, -0.05]))
    const body = group(
      mesh(lumpy(tube(0.3, 0.36, 1.42, 26), 0.012, 9), stone, [0, 0.71, 0]), ...teeth(0.29, 1.45, 9),
      mesh(new THREE.ConeGeometry(0.22, 0.32, 22), roof, [0, 1.6, 0]), mesh(tube(0.009, 0.009, 0.2, 6), cream, [0, 1.76, 0]),
      ...[[-0.38, 0.8, 0.1], [0.38, 0.62, 0.02], [0.02, 0.96, -0.36]].flatMap(([x, tall, z]) => [mesh(lumpy(tube(0.14, 0.17, tall, 18), 0.008, 11), stone, [x, tall / 2, z]), mesh(new THREE.ConeGeometry(0.18, 0.28, 18), roof, [x, tall + 0.13, z]), mesh(box(0.05, 0.1, 0.03, 0.02), dark, [x, tall * 0.74, z + 0.155], [0, 0, 0], flat)]),
      mesh(box(0.92, 0.36, 0.5, 0.04, 0.01), stone, [0, 0.18, 0.16]),
      // His mouth is the gate. The drawbridge is a tongue depressor.
      mesh(new THREE.CapsuleGeometry(0.11, 0.12, 6, 18).scale(1, 1, 0.24), dark, [0, 0.24, 0.415], [0, 0, 0], flat),
      mesh(new THREE.CapsuleGeometry(0.07, 0.09, 6, 16).scale(1, 1, 0.3), dark, [0, 1.22, 0.29], [0, 0, 0], flat),
      bridge, loot, flag, ...look,
      ...[-0.2, 0.2].map((x) => mesh(new THREE.TorusGeometry(0.02, 0.006, 6, 14), cream, [x, 0.36, 0.42])),
    )
    body.position.set(CASTLE.x, 0, CASTLE.z)
    const [cx, cz] = [CASTLE.x, CASTLE.z]
    let there = false
    const hop = new Spring(0, 160, 9)
    home.add({
      who: SIR_TOWER, body, look, center: V(cx, 0.85, cz + 0.05), radius: 0.46, onPoke: (world) => (world.sound.thud(0.3), (hop.speed += 5)),
      hides: { id: 'in the castle', words: 'raid the castle', radius: 0.26, center: V(cx, 1.2, cz + 0.32), from: V(cx, 1.22, cz + 0.42), open: () => (hop.speed += 9), restless: (is) => (there = is) },
      onUpdate(dt, t, world, talking) {
        bridge.rotation.x = 1.15 + hop.update(dt) * 0.1 - talking * 0.5
        loot.visible = there
        loot.rotation.y = world.calm ? 0 : Math.sin(t * 2.2) * 0.4
        flag.rotation.y = world.calm ? 0 : Math.sin(t * 1.7) * 0.5
      },
    })
  }

  // --- Finn Finch, who is a bird, in a bowl, in a tank ---
  {
    const { x, z, up } = BIRD
    const wood = toon(0x8c5bd6, { rim: 0.5 })
    const feather = toon(0xffd21f, { rim: 0.7 })
    const look = eyes(0.034, 0xffd21f, [[-0.03, 0.035, 0.06], [0.03, 0.035, 0.06]])
    const beak = moving(mesh(new THREE.ConeGeometry(0.022, 0.05, 10).rotateX(Math.PI / 2), orange, [0, 0.005, 0.095]))
    const wings = [-1, 1].map((side) => moving(mesh(new THREE.SphereGeometry(0.045, 14, 10).scale(0.35, 1, 1.2).translate(0, -0.03, -0.01), toon(0xffb52e, { rim: 0.5 }), [side * 0.068, 0.01, 0])))
    const bird = moving(group(mesh(new THREE.SphereGeometry(0.075, 20, 14).scale(0.95, 1.08, 1), feather), mesh(new THREE.ConeGeometry(0.03, 0.09, 8).rotateX(-1.9), feather, [0, -0.02, -0.1]), mesh(new THREE.ConeGeometry(0.013, 0.05, 6), red, [0, 0.095, 0], [0.4, 0, 0]), beak, ...wings, ...look))
    bird.position.y = -0.25
    const swing = moving(group(...[-0.11, 0.11].map((side) => mesh(tube(0.004, 0.004, 0.34, 6), cream, [side, -0.17, 0])), mesh(tube(0.012, 0.012, 0.26, 8).rotateZ(Math.PI / 2), wood, [0, -0.34, 0]), bird))
    swing.position.y = up + 0.42
    const glass = moving(mesh(new THREE.SphereGeometry(0.245, 32, 22), new THREE.MeshPhongMaterial({ color: 0xdffcff, transparent: true, opacity: 0.24, shininess: 160, specular: 0xffffff, depthWrite: false }), [0, up + 0.2, 0], [0, 0, 0], flat))
    glass.renderOrder = 2
    const body = group(
      mesh(tube(0.2, 0.24, 0.05, 26), wood, [0, 0.025, 0]), mesh(lumpy(tube(0.05, 0.07, up - 0.1, 16), 0.01, 11), wood, [0, up / 2, 0]), mesh(tube(0.18, 0.13, 0.07, 26), wood, [0, up - 0.045, 0]),
      mesh(new THREE.PlaneGeometry(0.22, 0.09), toon(0xffffff, { rim: 0, map: sign(330, 135, '#fffaf0', '#2b1745', [['BIRD BOWL', 74]]) }), [0, up - 0.17, 0.09], [-0.1, 0, 0], flat), swing, glass,
    )
    body.position.set(x, 0, z)
    body.rotation.y = Math.PI / 2
    let flap = 0
    home.add({
      who: FINN, body, look, center: V(x, up + 0.18, z), radius: 0.3, onPoke: (world) => ((flap = 1), world.sound.eek()),
      onUpdate(dt, t, world, talking) {
        flap = Math.max(0, flap - dt * 0.8)
        swing.rotation.x = world.calm ? 0 : Math.sin(t * 1.9) * (0.16 + 0.3 * flap)
        beak.scale.y = 1 + talking * 1.6
        wings.forEach((wing, i) => (wing.rotation.z = (i ? 1 : -1) * (flap > 0.05 && !world.calm ? 0.6 + Math.sin(t * 40) * 0.6 : 0.1)))
      },
    })
  }

  // --- Glo-ria, a jellyfish with a cord ---
  {
    const jelly = toon(0xff9dc8, { rim: 0.9, emissive: 0xff5f9f, emissiveIntensity: 0.55, side: THREE.DoubleSide })
    const look = eyes(0.052, 0xff9dc8, [[-0.075, 0.03, 0.25], [0.075, 0.03, 0.25]], { sleepy: 0.2 })
    const lips = mouth(0.026, [0, -0.055, 0.268], 0x8a1f5c)
    const bell = moving(mesh(lumpy(new THREE.SphereGeometry(0.27, 34, 18, 0, 6.3, 0, 1.72), 0.012, 12), jelly))
    const strings = Array.from({ length: 9 }, (_, i) => {
      const long = 0.24 + ((i * 0.618) % 1) * 0.2
      const shape = new THREE.CapsuleGeometry(0.013, long, 3, 7, 10).translate(0, -long / 2, 0)
      const p = shape.attributes.position
      for (let n = 0; n < p.count; n++) p.setX(n, p.getX(n) + Math.sin(p.getY(n) * 24 + i) * 0.022)
      shape.computeVertexNormals()
      return moving(mesh(shape, i % 2 ? jelly : toon(0xffd6ea, { rim: 0.6, emissive: 0xff9dc8, emissiveIntensity: 0.4 }), [Math.sin(i * 0.698) * 0.16, -0.05, Math.cos(i * 0.698) * 0.16], [0, 0, 0], flat))
    })
    const glow = moving(glowing())
    glow.scale.setScalar(1.7)
    const body = group(bell, ...strings, ...look, lips, glow, mesh(new THREE.TorusGeometry(0.25, 0.022, 8, 34).rotateX(Math.PI / 2), jelly, [0, -0.035, 0], [0, 0, 0], flat), mesh(tube(0.011, 0.011, 0.34, 6), toon(0x2b1745), [0, 0.42, 0]))
    body.position.set(LAMP.x, LAMP.y, LAMP.z)
    home.add({
      who: GLORIA, body, look, say: [lips], center: V(LAMP.x, LAMP.y - 0.04, LAMP.z), radius: 0.36, onPoke: (world) => (world.sound.bloop(), bubbles.burst(V(LAMP.x, LAMP.y - 0.1, LAMP.z), 6)),
      onUpdate(dt, t, { calm }) {
        const pulse = calm ? 0 : Math.sin(t * 1.8)
        bell.scale.set(1 + pulse * 0.05, 1 - pulse * 0.08, 1 + pulse * 0.05)
        strings.forEach((string, i) => (string.rotation.x = calm ? 0 : Math.sin(t * 1.8 + i) * 0.16))
      },
    })
  }

  // --- Enid Mone, who eats what the vacuum brings home ---
  const enid = createEnid({ at: [ENID.x, ENID.z], turn: Math.PI + 0.62 })
  root.add(enid.root)

  // --- Manta, who only lay down once ---
  {
    const skin = toon(0x4a6fb8, { rim: 0.5, grain: 0.3 })
    const look = eyes(0.07, 0x4a6fb8, [[-0.15, 0.06, 0.95, -0.7], [0.15, 0.06, 0.95, -0.7]])
    const tail = moving(mesh(new THREE.ConeGeometry(0.035, 0.62, 8).rotateX(-Math.PI / 2).translate(0, 0, -0.31), skin, [0, 0.02, -0.92]))
    const body = group(
      mesh(manta().rotateY(Math.PI), skin, [0, 0.006, 0], [0, 0, 0], { cast: false }), tail,
      ...[-1, 1].map((side) => mesh(new THREE.CapsuleGeometry(0.04, 0.14, 4, 10).rotateX(Math.PI / 2 - 0.2), skin, [side * 0.27, 0.035, 1.05], [0, side * -0.3, 0])),
      ...Array.from({ length: 15 }, (_, i) => mesh(new THREE.CircleGeometry(0.03 + ((i * 0.618) % 1) * 0.045, 16).rotateX(-Math.PI / 2), toon(0xbfd6ff, { rim: 0 }), [Math.sin(i * 2.4) * 0.24 * Math.sqrt(i), 0.0265, Math.cos(i * 2.4) * 0.18 * Math.sqrt(i)], [0, 0, 0], { cast: false })), ...look,
    )
    body.position.set(-1.5, 0, 3.35)
    home.add({
      who: MANTA, body, look, center: V(-1.5, 0.12, 3.95), radius: 0.44, onPoke: (world) => world.sound.flop(0.4),
      onUpdate: (dt, t, { calm }) => (tail.rotation.y = calm ? 0 : Math.sin(t * 1.4) * 0.3),
    })
    Object.defineProperty(home.pokeables.at(-1), 'gone', { get: () => flakes().there })
  }

  // --- Pictures. One of them has nobody in it ---
  const frame = (w, h, [x, y, z], turn, inside) => {
    const made = group(
      ...[-1, 1].flatMap((side) => [mesh(box(w + 0.2, 0.12, 0.09, 0.04, 0.005), orange, [0, side * (h / 2 + 0.04), 0]), mesh(box(0.12, h + 0.2, 0.09, 0.04, 0.005), orange, [side * (w / 2 + 0.04), 0, 0])]),
      ...[-1, 1].flatMap((a) => [-1, 1].map((b) => mesh(new THREE.SphereGeometry(0.075, 16, 12), cream, [a * (w / 2 + 0.05), b * (h / 2 + 0.05), 0.02]))),
      mesh(new THREE.PlaneGeometry(w, h), inside, [0, 0, 0.012], [0, 0, 0], { cast: false }),
    )
    made.position.set(x, y, z)
    made.rotation.y = turn
    return add(made)
  }
  frame(1.04, 1.26, [FRAME.x + 0.03, FRAME.y, FRAME.z], Math.PI / 2, toon(0x146a72, { rim: 0, grain: 0.3 }))
  hang(sign(420, 110, '#ffd36b', '#5a3200', [['MYSELF, ON THE WALL', 40]]), 0.42, 0.11, [FRAME.x + 0.04, FRAME.y - 0.88, FRAME.z], Math.PI / 2, 0, SEA.cream)
  frame(0.72, 0.84, [-2.75, 1.85, 0.03], 0, toon(0xffffff, { map: portrait(), rim: 0, grain: 0.1 }))
  hang(sign(300, 90, '#ffd36b', '#5a3200', [['MOTHER', 60]]), 0.3, 0.09, [-2.75, 1.2, 0.04], 0, 0, SEA.cream)
  hang(sign(520, 340, '#fff6e0', '#e0345f', [['LIE FLAT', 100], ['AND CARRY ON', 62]]), 0.78, 0.51, [3.57, 2.55, 1.0], -Math.PI / 2, -0.03, SEA.lilac)
  const weeds = [seaweed([-3.3, 0, 5.05], 7), seaweed([3.32, 0, 0.35], 6, [0x8c5bd6, 0xb86fe0, 0x5a3fae]), seaweed([-0.75, 0, 0.28], 4, undefined, 0.6)]
  weeds.forEach((weed) => root.add(weed.root))
  let turning = 0
  each((dt, t, { calm }) => {
    weeds.forEach((weed) => weed.sway(t, calm))
    turning = ease(turning, 0, 1.4, dt)
    wheel.rotation.z += turning * dt
  })
  return done({ enid, spin: () => (turning = 9) })
}
