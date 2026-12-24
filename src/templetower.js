// The bell tower: Isabell, who has not swung in a while, three clouds nobody ever heard of, and the bats' movie night.
import * as THREE from 'three'
import { BATRICK, ISABELL, TOWER_FOLKS } from './templeroomlines.js'
import { TEMPLE, TOWER, TOWER_CLOUDS } from './templehouse.js'
import { RED, V, createCloud, paint, plain } from './templelook.js'
import { LOUD } from './sterile.js'
import { Spring, box, group, lumpy, mesh, painting, toon } from './look.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { melt, moving, still } from './melt.js'
import { porthole, shell, townView } from './walls.js'

const { minX, maxX, minZ, maxZ, tall, bell, webs } = TOWER
const HANGS = webs.y + 0.42 // the beam the bats hold on to

const bricks = () => {
  const made = painting(512, 512, (g) => {
    g.fillStyle = '#b79a86'
    g.fillRect(0, 0, 512, 512)
    for (let row = 0; row < 8; row++) for (let i = -1; i < 4; i++) {
      g.fillStyle = ['#ecd3b8', '#e4c7aa', '#f2dcc4', '#dfbfa2'][(row * 3 + i * 5 + 10) % 4]
      g.beginPath()
      g.roundRect(i * 146 + (row % 2) * 73 + 4, row * 64 + 4, 138, 56, 12)
      g.fill()
    }
  })
  made.wrapS = made.wrapT = THREE.RepeatWrapping
  return made
}
// What's on tonight. Right side up, if you hang from the ceiling.
const frames = () => ['THE END?', 'TWIST!'].map((text, i) => painting(640, 400, (g) => {
  g.fillStyle = i ? '#ffe9a8' : '#cfe9ff'
  g.fillRect(0, 0, 640, 400)
  g.fillStyle = '#2b1745'
  g.textAlign = 'center'
  g.font = `400 92px ${LOUD}`
  g.fillText(text, 320, 360, 600)
  // A pickle in a cowboy hat. It was him all along.
  g.fillStyle = '#5fa83c'
  g.beginPath()
  g.roundRect(270 + i * 14, 90, 100, 180, 50)
  g.fill()
  g.fillStyle = '#9c5a30'
  g.beginPath()
  g.ellipse(320 + i * 14, 104, 100, 17, 0, 0, 7)
  g.fill()
  g.beginPath()
  g.roundRect(280 + i * 14, 40, 80, 62, 20)
  g.fill()
  g.fillStyle = '#fff'
  for (const x of [302, 342]) g.beginPath(), g.arc(x + i * 14, 158, 17, 0, 7), g.fill()
  g.fillStyle = '#2b1745'
  for (const x of [302, 342]) g.beginPath(), g.arc(x + i * 20, 160, 8, 0, 7), g.fill()
  g.beginPath()
  g.ellipse(322 + i * 14, 212, 17, i ? 17 : 5, 0, 0, 7)
  g.fill()
}))

function createBat(size, glasses) {
  const fur = paint(0x6a4f96, 0.7, 0.4)
  const skin = toon(0x4d3775, { rim: 0.6, side: THREE.DoubleSide })
  const look = eyes(0.05, 0x6a4f96, [[-0.055, 0.03, 0.115], [0.055, 0.03, 0.115]])
  const lips = mouth(0.026, [0, -0.055, 0.128], 0x2b1745, 1.6)
  const wing = (side) => {
    const shape = new THREE.Shape()
    shape.moveTo(0, 0.14)
    shape.quadraticCurveTo(side * 0.2, 0.26, side * 0.36, 0.1)
    for (const [x, y] of [[0.27, -0.02], [0.17, -0.06], [0, -0.14]]) shape.quadraticCurveTo(side * (x + 0.06), y + 0.1, side * x, y)
    return moving(mesh(new THREE.ShapeGeometry(shape, 8), skin, [side * 0.1, -0.02, -0.02]))
  }
  const wings = [wing(-1), wing(1)]
  const bat = group(
    mesh(lumpy(new THREE.SphereGeometry(0.14, 22, 16).scale(0.95, 1.12, 0.9), 0.008, 30), fur), ...[-1, 1].map((side) => mesh(new THREE.ConeGeometry(0.05, 0.13, 12), fur, [side * 0.08, 0.17, 0], [0, 0, -side * 0.3])),
    ...[-1, 1].map((side) => mesh(new THREE.ConeGeometry(0.01, 0.03, 6).rotateX(Math.PI), paint(0xffffff), [side * 0.022, -0.075, 0.128])), ...[-1, 1].map((side) => mesh(new THREE.CapsuleGeometry(0.012, 0.08, 4, 8), paint(0x4d3775), [side * 0.04, -0.19, 0])),
    ...wings, ...look, lips,
  )
  // One red, one blue. The movie is flat, but he likes the look.
  if (glasses) bat.add(...[-1, 1].map((side) => mesh(box(0.095, 0.07, 0.012, 0.012), toon(side < 0 ? 0xff4f5f : 0x3f8bff, { rim: 0.8, transparent: true, opacity: 0.75 }), [side * 0.055, 0.03, 0.17], [0, 0, 0], plain)), mesh(box(0.21, 0.018, 0.012, 0.005), paint(0xffffff), [0, 0.07, 0.172], [0, 0, 0], plain))
  melt(bat)
  bat.rotation.z = Math.PI // the right way up
  const hangs = group(bat)
  bat.position.y = -0.24
  hangs.scale.setScalar(size)
  return { root: hangs, bat, look, lips, wings }
}

export function createTempleTower(root, { world, clean, particles, sound }) {
  const household = Object.assign(createHousehold(root), { root })
  const view = townView()
  const windows = { east: [{ at: -8.2, up: 2.1 }, { at: -8.9, up: 6.6 }], west: [{ at: -7.4, up: 5.1 }] }
  root.add(shell(TEMPLE.rooms.tower, tall, { house: TEMPLE, thin: ['south'], windows, wall: bricks(), floor: bricks(), tile: 1.9, ceiling: 0x9c5a30, board: 0x9c5a30, rail: 0xc98246, post: RED }))
  root.add(...windows.east.map(({ at, up }) => porthole([maxX, up, at], -Math.PI / 2, view, RED)), ...windows.west.map(({ at, up }) => porthole([minX, up, at], Math.PI / 2, view, RED)))
  const [red, wood, brass] = [paint(RED, 0.5), paint(0x9c5a30, 0.4, 0.4), paint(0xf2b52e, 1, 0.12)]
  root.add(melt(still(group(
    ...[-9.6, -8.2, -6.8].map((z) => mesh(box(maxX - minX, 0.2, 0.2, 0.04, 0.004), z === -8.2 ? red : wood, [(minX + maxX) / 2, HANGS + 0.1, z])),
    ...[1.7, 4.3].map((x) => mesh(box(0.16, 0.16, maxZ - minZ, 0.03), wood, [x, HANGS + 0.26, (minZ + maxZ) / 2])),
    // The lowest row, for whoever is scared of heights.
    mesh(box(1.1, 0.07, 0.34, 0.02, 0.003), wood, [4.35, 0.4, minZ + 0.3]), ...[-0.45, 0.45].map((x) => mesh(box(0.06, 0.38, 0.3, 0.02), wood, [4.35 + x, 0.19, minZ + 0.3])),
  ))))

  // Isabell.
  const swing = new Spring(0, 5.2, 0.32)
  const heavy = new Spring(0, 160, 4)
  const mid = (bell.bottom + bell.top) / 2
  const high = bell.top - bell.bottom
  const look = eyes(0.13, 0xf2b52e, [[-0.17, -high * 0.36, bell.radius * 0.72], [0.17, -high * 0.36, bell.radius * 0.72]], { sleepy: 0.35 })
  const lips = mouth(0.075, [0, -high * 0.62, bell.radius * 0.86], 0x6b3a08, 1.6)
  const bump = moving(group(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 10), wood, [0, -0.35, 0]), mesh(new THREE.SphereGeometry(0.13, 20, 16), brass, [0, -0.72, 0])))
  bump.position.y = -0.55
  const body = group(
    mesh(new THREE.LatheGeometry([[0, 0], [0.16, -0.01], [0.3, -0.07], [0.4, -0.24], [0.45, -0.6], [0.52, -0.95], [0.66, -1.24], [0.72, -1.36], [0.71, -1.4], [0.63, -1.37], [0.46, -0.95], [0.38, -0.5], [0, -0.3]].map(([a, b]) => new THREE.Vector2(a, b * (high / 1.4))), 48), toon(0xf2b52e, { rim: 1, grain: 0.12, side: THREE.DoubleSide })),
    ...[-0.52, -1.18].map((y) => mesh(new THREE.TorusGeometry(y > -1 ? 0.45 : 0.655, 0.02, 9, 50).rotateX(Math.PI / 2), paint(0xffdf7a, 1), [0, y * (high / 1.4), 0])),
    mesh(new THREE.TorusGeometry(0.1, 0.035, 10, 24), brass, [0, 0.08, 0]), bump, ...look, lips,
  )
  melt(body)
  const rope = mesh(new THREE.CylinderGeometry(0.032, 0.032, HANGS - bell.top, 10).translate(0, (HANGS - bell.top) / 2, 0), paint(0xe8d2a0, 0.4, 0.7), [0, 0.12, 0])
  const swinging = group(body, rope)
  swinging.position.set(bell.x, bell.top, bell.z)
  const hung = group(swinging)
  const ringing = { who: ISABELL, center: V(bell.x, mid, bell.z), radius: 0.7 }
  household.add({
    ...ringing, body: hung, look, say: [lips], bounce: 200,
    onPoke(now) {
      swing.speed += 0.9
      heavy.speed = 4
      now.sound.bong()
      now.sound.gong?.(true)
      now.particles.notes(V(bell.x, mid, bell.z + 0.6), V(0, 0.5, 0.4), 4)
    },
    onUpdate(dt, t, now) {
      const lean = swing.update(dt)
      swinging.rotation.set(0, 0, lean * 0.35 + (now.calm ? 0 : Math.sin(t * 0.9) * 0.018))
      bump.rotation.z = -lean * 0.7
      body.scale.setScalar(1 + heavy.update(dt) * 0.02)
    },
  })

  // The best seats in the house.
  const bats = [[2.05, 0.95, false], [2.75, 1.12, false], [3.75, 1, true]].map(([x, size, glasses], i) => {
    const one = createBat(size, glasses)
    one.root.position.set(x, HANGS, -6.8)
    one.root.rotation.y = Math.PI + (i - 1) * 0.25
    root.add(moving(one.root))
    return { ...one, x, flaps: 0 }
  })
  const [, speaks] = bats
  const startled = { who: BATRICK, center: V(speaks.x, HANGS - 0.3, -6.8), radius: 0.85, react(now) { bats.forEach((each) => (each.flaps = 1.6)); now.sound.squeak(); now.sound.squeak() } }
  const film = frames().map((map) => new THREE.MeshBasicMaterial({ map }))
  const screen = moving(mesh(new THREE.PlaneGeometry(1.7, 1.06).rotateZ(Math.PI), film[0], [2.9, webs.y - 0.75, minZ + 0.05], [0, 0, 0], plain))
  root.add(screen, melt(group(mesh(box(1.86, 0.06, 0.05, 0.02), wood, [2.9, webs.y - 0.19, minZ + 0.05]), mesh(box(1.86, 0.06, 0.05, 0.02), wood, [2.9, webs.y - 1.31, minZ + 0.05]))))

  const clouds = TOWER_CLOUDS.map((at, i) => createCloud(TOWER_FOLKS[i], at, 10 + i))
  root.add(...clouds.map((cloud) => cloud.root))
  const talking = new Map()
  const place = {
    pokeables: [...household.pokeables, startled, ...clouds.map(({ pokeable }) => pokeable)], nooks: [], clouds, bats,
    ring: () => (swing.speed += 1.3),
    showAll: () => clouds.forEach((cloud) => (cloud.root.visible = true)),
    talk(speaker, open) {
      household.talk(speaker, open)
      talking.clear()
      if (speaker) talking.set(speaker.name, open)
    },
    update(dt, t) {
      household.update(dt, t, world)
      const { calm, lookAt } = world
      screen.material = film[Math.floor(t / 1.6) % 2]
      bats.forEach((each, i) => {
        each.flaps = Math.max(0, each.flaps - dt)
        const wild = calm ? 0 : Math.min(1, each.flaps)
        each.wings.forEach((wing, side) => (wing.rotation.y = (side ? -1 : 1) * (1.15 - wild * (0.8 + 0.7 * Math.sin(t * 34 + i)) - (calm ? 0 : 0.06 * Math.sin(t * 1.4 + i * 2)))))
        each.root.rotation.z = calm ? 0 : Math.sin(t * 1.1 + i * 1.8) * 0.05 + wild * Math.sin(t * 21) * 0.14
        each.lips.scale.y = 0.28 + (each === speaks ? (talking.get(BATRICK.name) ?? 0) : 0) * 0.95
        each.look.forEach((eye) => eye.update(dt, wild || (i + Math.floor(t / 5)) % 3 === 0 ? lookAt : screen.position))
      })
      for (const cloud of clouds) if (cloud.update(dt, t, { body: clean.body, head: world.camera.position, calm, lookAt, talking: talking.get(cloud.who.name) ?? 0, particles, sound }) === 'on') place.landed?.(cloud)
    },
  }
  return place
}
