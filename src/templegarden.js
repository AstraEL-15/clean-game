// Auntie Septic's zen garden: raked sand, five stones that are very nervous, a shy fish, and a sky.
import * as THREE from 'three'
import { outdoors } from './daylight.js'
import { RAKELLA, ROY, STONY } from './templeroomlines.js'
import { GARDEN, TALL, TEMPLE } from './templehouse.js'
import { JADE, RED, V, WOOD, paint, plain, plaster } from './templelook.js'
import { Spring, box, clamp, group, lumpy, mesh, mix, painting, smooth, toon } from './look.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { melt, moving, still } from './melt.js'
import { repeat, wallWith } from './walls.js'

const { minX, maxX, minZ, maxZ, fence, sand, pond, stones, rake } = GARDEN
const middle = V((minX + maxX) / 2, 0, (minZ + maxZ) / 2)

// Late afternoon, all day long.
function sky() {
  const map = painting(1024, 512, (g) => {
    const high = g.createLinearGradient(0, 0, 0, 512)
    for (const [at, color] of [[0, '#62bdf0'], [0.45, '#a9dcf2'], [0.72, '#ffe3b0'], [0.86, '#ffc48a'], [1, '#ffb27a']]) high.addColorStop(at, color)
    g.fillStyle = high
    g.fillRect(0, 0, 1024, 512)
    g.fillStyle = 'rgba(255, 255, 255, .85)'
    for (const [x, y, r] of [[120, 250, 26], [420, 200, 34], [700, 270, 24], [910, 190, 30]]) for (let i = 0; i < 5; i++) {
      g.beginPath()
      g.ellipse(x + (i - 2) * r * 0.95, y - Math.sin((i / 4) * Math.PI) * r * 0.5, r, r * 0.6, 0, 0, 7)
      g.fill()
    }
    // Mountains, far away. One of them has a hat.
    for (const [color, base, tall, seed] of [['#c9a9d8', 408, 74, 1], ['#a98bc9', 436, 56, 4], ['#6fae78', 470, 40, 9]]) {
      g.fillStyle = color
      g.beginPath()
      g.moveTo(0, 512)
      for (let x = 0; x <= 1024; x += 8) g.lineTo(x, base - tall * (0.5 + 0.5 * Math.sin((x / 1024) * 6.283 * (2 + (seed % 3)) + seed)) * (0.7 + 0.3 * Math.sin((x / 1024) * 6.283 * 5 + seed)))
      g.lineTo(1024, 512)
      g.fill()
    }
  })
  return mesh(new THREE.SphereGeometry(15.5, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2 + 0.16), outdoors(new THREE.MeshBasicMaterial({ map, side: THREE.BackSide, fog: false }), 0x4a4fa4, { stars: true }), [middle.x + 2, 0, middle.z], [0, 0, 0], plain)
}

const lines = () => painting(1024, 700, (g) => {
  g.fillStyle = '#f6e6bd'
  g.fillRect(0, 0, 1024, 700)
  const [a, b] = [[270, 250], [790, 470]]
  g.lineWidth = 7
  for (const [shift, color] of [[0, 'rgba(196, 160, 98, .55)'], [5, 'rgba(255, 252, 234, .9)']]) {
    g.strokeStyle = color
    for (let y = -20; y < 760; y += 19) {
      g.beginPath()
      for (let x = 0; x <= 1024; x += 12) {
        // Straight, until there's a stone. Then around it, politely.
        const push = [a, b].reduce((sum, [sx, sy]) => sum + (y < sy ? -1 : 1) * 62 * Math.exp(-(((x - sx) / 130) ** 2)) * Math.exp(-(((y - sy) / 95) ** 2)), 0)
        g.lineTo(x, y + push + shift)
      }
      g.stroke()
    }
  }
})

// Which way the leaves come down.
const LEAVES = 22

export function createTempleGarden(root, { world, particles }) {
  const household = Object.assign(createHousehold(root), { root })
  const [tile, white, stone, wood] = [paint(JADE, 0.6, 0.3), toon(0xffffff, { map: repeat(plaster(), 0.7, 0.7), grain: 0.05, rim: 0 }), paint(0xb9b2c9, 0.4, 0.5), paint(WOOD, 0.4, 0.4)]
  const [w, d] = [maxX - minX, maxZ - minZ]

  // The ground: moss, a sea of sand in a wooden frame, and flat stones to walk on.
  const ground = group(
    mesh(new THREE.PlaneGeometry(w + 0.4, d + 0.4).rotateX(-Math.PI / 2), paint(0x8cc56a, 0, 0.5), [middle.x, 0, middle.z]),
    mesh(new THREE.PlaneGeometry(sand.width + 0.3, sand.height + 0.3).rotateX(-Math.PI / 2), toon(0xffffff, { map: lines(), grain: 0.2, rim: 0 }), [sand.x, 0.02, sand.z]),
    ...[-1, 1].flatMap((side) => [
      mesh(box(sand.width + 0.5, 0.07, 0.1, 0.03, 0.004), wood, [sand.x, 0.035, sand.z + side * (sand.height / 2 + 0.2)]),
      mesh(box(0.1, 0.07, sand.height + 0.5, 0.03, 0.004), wood, [sand.x + side * (sand.width / 2 + 0.2), 0.035, sand.z]),
    ]),
    ...[[-5.65, 0.65], [-6.35, 1.05], [-6.95, 1.6], [-7.7, 1.95], [-8.35, 2.4]].map(([x, z], i) => mesh(lumpy(new THREE.CylinderGeometry(0.3 + (i % 2) * 0.05, 0.33 + (i % 2) * 0.05, 0.05, 20).scale(1.15, 1, 0.9), 0.012, 6), stone, [x, 0.02, z], [0, i, 0])),
    ...Array.from({ length: 34 }, (_, i) => {
      const x = minX + 0.25 + ((i * 0.618) % 1) * (w - 0.5)
      const z = i % 3 ? maxZ - 0.2 - ((i * 0.37) % 1) * 0.35 : minZ + 0.18 + ((i * 0.37) % 1) * 0.14
      return mesh(new THREE.ConeGeometry(0.05, 0.16 + (i % 4) * 0.05, 5), paint([0x6fb24f, 0x59a052, 0x9bd06a][i % 3], 0.3), [x, 0.07, z], [0, i, 0.12 * Math.sin(i * 3)], { cast: false })
    }),
  )

  // Walls with little roofs on them. The one with the door in it is the temple.
  const wall = (length, x, z, turn) => {
    const one = group(
      mesh(new THREE.BoxGeometry(length, fence, 0.2), white, [0, fence / 2, -0.1]), mesh(box(length, 0.24, 0.03, 0.01), paint(0x9c5a30, 0.4), [0, 0.12, 0.004]),
      mesh(new THREE.CylinderGeometry(0.3, 0.3, length, 3, 1).rotateZ(Math.PI / 2).rotateX(Math.PI / 6).scale(1, 0.62, 1.1), tile, [0, fence + 0.1, -0.1]),
      mesh(new THREE.CapsuleGeometry(0.06, length - 0.1, 5, 10).rotateZ(Math.PI / 2), paint(0x23806a, 0.6), [0, fence + 0.29, -0.1]),
      ...Array.from({ length: Math.round(length / 0.34) }, (_, i, all = Math.round(length / 0.34)) => mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.34, 8).rotateX(Math.PI / 2 - 0.62), tile, [(i + 0.5 - all / 2) * (length / all), fence + 0.13, 0.1], [0, 0, 0], { cast: false })),
    )
    one.position.set(x, 0, z)
    one.rotation.y = turn
    return one
  }
  const door = TEMPLE.doors.find(({ id }) => id === 'garden')
  const temple = group(
    mesh(wallWith(d + 0.4, TALL + 0.6, 0.1, { doors: [{ x: door.at - middle.z, width: door.width, height: door.height, sill: 0 }], windows: [-2.9, 0.2, 3.3].filter((z) => z > minZ).map((z) => ({ x: z - middle.z, up: 4.75, radius: 0.5 })) }), white),
    ...[-2.6, 1.6, 4.3].map((z) => mesh(box(0.2, TALL + 0.4, 0.14, 0.03), paint(RED, 0.5), [z - middle.z, TALL / 2, 0.06])),
    mesh(box(d + 0.4, 0.2, 0.14, 0.03), paint(RED, 0.5), [0, 3.35, 0.06]),
    ...[-2.9, 0.2, 3.3].filter((z) => z > minZ).map((z) => mesh(new THREE.TorusGeometry(0.54, 0.075, 12, 40), paint(RED, 0.5), [z - middle.z, 4.75, 0.03])),
    mesh(new THREE.BoxGeometry(d + 0.9, 0.12, 1.5), paint(0x9c5a30, 0.35, 0.4), [0, TALL + 0.12, 0.55], [0.32, 0, 0]),
    mesh(new THREE.BoxGeometry(d + 0.9, 0.1, 1.6), tile, [0, TALL + 0.24, 0.55], [0.32, 0, 0]),
    ...Array.from({ length: 17 }, (_, i) => mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.62, 8).rotateX(Math.PI / 2), paint(0x23806a, 0.6), [(i - 8) * 0.45, TALL + 0.31, 0.55], [0.32, 0, 0], { cast: false })),
  )
  temple.position.set(maxX, 0, middle.z)
  temple.rotation.y = -Math.PI / 2
  temple.children[0].material = white
  // What's painted on the back of the round windows, so nobody can look out of the wrong side.
  const glow = new THREE.MeshBasicMaterial({ color: 0xffe2a0 })
  for (const z of [0.2, 3.3]) temple.add(mesh(new THREE.CircleGeometry(0.52, 30), glow, [z - middle.z, 4.75, -0.06], [0, 0, 0], plain))
  root.add(sky(), melt(still(group(
    ground, wall(d + 0.4, minX, middle.z, Math.PI / 2), wall(w, middle.x, minZ, 0), wall(w, middle.x, maxZ, Math.PI),
    ...[minZ, maxZ].map((z) => mesh(box(0.2, fence + 0.05, 0.2, 0.04), paint(0x9c5a30, 0.4), [minX, fence / 2, z])),
    // Two rocks that never had to be balanced.
    ...[[-0.8, -0.32, 0.3], [0.95, 0.42, 0.24]].map(([x, z, r], i) => mesh(lumpy(new THREE.SphereGeometry(r, 20, 14).scale(1.2, 0.75, 0.9), 0.03, 4), stone, [sand.x + x * 1.05, 0.08, sand.z + z * 1.05], [0, i * 2, 0])),
    // A stone lantern, with somebody's candle.
    ...[[box(0.5, 0.14, 0.5, 0.04, 0.006), 0.07], [new THREE.CylinderGeometry(0.11, 0.15, 0.62, 14), 0.44], [box(0.44, 0.09, 0.44, 0.03), 0.78], [new THREE.ConeGeometry(0.42, 0.28, 4, 1).rotateY(Math.PI / 4), 1.26], [new THREE.SphereGeometry(0.07, 12, 10), 1.43]].map(([shape, y]) => mesh(shape, stone, [-10.35, y, 1.3])),
    ...[-1, 1].flatMap((a) => [-1, 1].map((b) => mesh(new THREE.BoxGeometry(0.05, 0.3, 0.05), stone, [-10.35 + a * 0.15, 0.97, 1.3 + b * 0.15]))),
    mesh(new THREE.BoxGeometry(0.22, 0.24, 0.22), glow, [-10.35, 0.95, 1.3], [0, 0, 0], plain),
    // The tree is next door's. The leaves are not.
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-11.6, 0, -1.7), V(-11.4, 1.6, -1.6), V(-11.15, 2.7, -1.3), V(-10.5, 3.5, -1.2)]), 20, 0.13, 9), paint(0x8a5636, 0.4, 0.5)),
    ...[[-10.4, 3.75, -1.2, 0.85], [-11.2, 4.2, -1.9, 0.95], [-9.75, 3.95, -1.75, 0.6], [-10.9, 4.65, -0.9, 0.7], [-11.5, 3.6, -0.6, 0.7], [-10.1, 4.45, -1.5, 0.55]].map(([x, y, z, r], i) => mesh(lumpy(new THREE.SphereGeometry(r, 22, 16).scale(1.15, 0.72, 1), 0.07, 5), paint([0xf2683c, 0xe84f3a, 0xffa13d][i % 3], 0.6, 0.5), [x, y, z])),
  ))), melt(still(temple)))

  // Five stones, one balance.
  const grey = [0xc4bdd6, 0xa9a0c2, 0xd4cde0, 0xb4accc, 0xe0d9ea]
  const sizes = [[0.3, 0.19], [0.23, 0.15], [0.18, 0.13], [0.125, 0.09], [0.07, 0.055]]
  let up = 0
  const pile = sizes.map(([r, h], i) => {
    const one = mesh(lumpy(new THREE.SphereGeometry(r, 24, 16).scale(1.15, h / r, 1), 0.014, 7), paint(grey[i], 0.5, 0.45), [0, up + h * 0.93, 0])
    up += h * 1.84
    return moving(one)
  })
  const nervous = eyes(0.066, 0xa9a0c2, [[-0.08, 0.02, 0.205], [0.08, 0.02, 0.205]])
  const teeth = mouth(0.034, [0, -0.085, 0.2], 0x4a3a6c, 1.9)
  pile[1].add(...nervous, teeth)
  const tower = group(...pile)
  tower.position.set(stones.x, 0.02, stones.z)
  tower.rotation.y = -0.75
  const wobble = new Spring(0, 60, 1.6)
  household.add({
    who: STONY, body: tower, look: nervous, say: [teeth], center: V(stones.x, 0.55, stones.z), radius: 0.38, bounce: 320,
    onPoke(now) {
      wobble.speed = 3.4
      now.sound.creak()
      now.sound.eek?.()
    },
    onUpdate(dt, t, now) {
      const lean = wobble.update(dt)
      pile.forEach((one, i) => {
        const sway = clamp(lean, -1, 1) * i * 0.045 + (now.calm ? 0 : Math.sin(t * 2.2 + i) * 0.002 * i)
        one.position.x = sway + Math.sin(i * 2) * 0.012
        one.rotation.z = -sway * 0.9
      })
    },
  })

  // The rake, leaning on the wall.
  const look = eyes(0.05, WOOD, [[-0.055, 1.02, 0.03], [0.055, 1.02, 0.03]], { sleepy: 0.3 })
  const lips = mouth(0.024, [0, 0.93, 0.032], 0x5a2a12, 1.8)
  const comb = group(
    mesh(new THREE.CapsuleGeometry(0.024, 1.3, 5, 12), wood, [0, 0.68, 0]), mesh(box(0.42, 0.06, 0.05, 0.02), wood, [0, 1.34, 0]),
    ...Array.from({ length: 6 }, (_, i) => mesh(new THREE.CapsuleGeometry(0.012, 0.11, 4, 8), wood, [(i - 2.5) * 0.072, 1.41, 0.01], [0.2, 0, 0])), mesh(new THREE.SphereGeometry(0.085, 18, 14).scale(1, 1.15, 0.5), wood, [0, 0.98, 0]), ...look, lips,
  )
  comb.position.set(maxX - 0.3, 0, rake.z + 0.25)
  comb.rotation.set(0, -Math.PI / 2, 0.12)
  household.add({ who: RAKELLA, body: melt(comb), look, say: [lips], center: V(maxX - 0.3, 1, rake.z + 0.25), radius: 0.28, bounce: 260, onPoke: (now) => now.sound.boing() })

  // Coy Roy. He saw you first.
  const water = moving(mesh(new THREE.CircleGeometry(pond.radius, 40).rotateX(-Math.PI / 2), toon(0x3fb8c9, { rim: 0.9, grain: 0.1, transparent: true, opacity: 0.86 }), [pond.x, 0.13, pond.z], [0, 0, 0], { cast: false }))
  root.add(melt(still(group(
    mesh(new THREE.CircleGeometry(pond.radius, 36).rotateX(-Math.PI / 2), paint(0x1f6f86, 0, 0.4), [pond.x, 0.03, pond.z], [0, 0, 0], { cast: false }),
    ...Array.from({ length: 13 }, (_, i) => mesh(lumpy(new THREE.SphereGeometry(0.2 + (i % 3) * 0.03, 16, 12).scale(1.2, 0.7, 0.9), 0.02, 6), stone, [pond.x + Math.cos(i * 0.483) * (pond.radius + 0.06), 0.09, pond.z + Math.sin(i * 0.483) * (pond.radius + 0.06)], [0, -i * 0.483 + 1.57, 0])),
    ...[[0.42, 0.3, 0.2], [0.5, -0.05, 0.13], [-0.45, 0.42, 0.16]].map(([x, z, r]) => mesh(new THREE.CylinderGeometry(r, r, 0.015, 24, 1, false, 0.3, 5.7), paint(0x57b04f, 0.5), [pond.x + x, 0.15, pond.z + z])),
    mesh(lumpy(new THREE.SphereGeometry(0.07, 14, 10), 0.012, 20), paint(0xff9dc8, 0.8), [pond.x + 0.42, 0.19, pond.z + 0.3]),
  ))), water)
  const scales = painting(256, 128, (g) => {
    g.fillStyle = '#fffaf2'
    g.fillRect(0, 0, 256, 128)
    g.fillStyle = '#ff7a2e'
    for (const [x, y, r] of [[60, 40, 34], [150, 80, 30], [205, 30, 24], [110, 110, 20]]) g.beginPath(), g.ellipse(x, y, r, r * 0.8, 0.4, 0, 7), g.fill()
  })
  const shy = eyes(0.05, 0xffb27a, [[-0.07, 0.09, 0.2], [0.07, 0.09, 0.2]])
  const kiss = mouth(0.026, [0, 0.03, 0.27], 0xb0452a, 1.1)
  const blush = [-1, 1].map((side) => mesh(new THREE.SphereGeometry(0.03, 10, 8).scale(1, 0.6, 0.4), paint(0xff8aa8, 0), [side * 0.105, 0.04, 0.2], [0, side * 0.6, 0], plain))
  const tail = moving(mesh(new THREE.ConeGeometry(0.1, 0.2, 12).rotateX(-Math.PI / 2).scale(0.24, 1, 1), paint(0xff7a2e, 0.6), [0, 0, -0.33]))
  const koi = group(mesh(new THREE.SphereGeometry(0.135, 26, 18).scale(0.95, 0.85, 2), toon(0xffffff, { map: scales, rim: 0.8 })), tail, ...shy, kiss, ...blush)
  const at = V(pond.x, 0.1, pond.z)
  const roy = { who: ROY, body: koi, look: shy, say: [kiss], center: at, radius: 0.3, bounce: 200, onPoke(now) { hides = 1; now.sound.plunge?.(); now.particles.bubbles(at.clone().setY(0.2), 10, 0.5) } }
  let hides = 0
  let swam = 0
  household.add({
    ...roy,
    onUpdate(dt, t, now, talking) {
      hides = talking > 0.05 ? 0 : Math.max(0, hides - dt * 0.6)
      const near = Math.hypot(now.camera.position.x - pond.x, now.camera.position.z - pond.z) < 2.6
      swam += dt * (now.calm ? 0.25 : near ? 0.3 : 0.6) * (1 + hides * 5)
      const [cos, sin] = [Math.cos(swam), Math.sin(swam)]
      // Up to have a look, and right back down again.
      const peeks = near ? smooth(0.2, 0.7, Math.sin(t * 0.9)) : 0
      at.set(pond.x + cos * 0.4, mix(0.09, 0.17, Math.max(peeks, talking ? 1 : 0)) - hides * 0.12, pond.z + sin * 0.4)
      koi.position.copy(at)
      koi.rotation.set(-0.28 * peeks, -swam, 0)
      tail.rotation.y = now.calm ? 0 : Math.sin(t * (6 + hides * 14)) * 0.5
      water.scale.setScalar(1 + (now.calm ? 0 : Math.sin(t * 1.4) * 0.006))
    },
  })

  // A bamboo pipe that fills up, tips over, and says "tok". Nobody knows since when.
  const bamboo = paint(0x9cc95a, 0.6, 0.3)
  const pipe = moving(group(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.62, 14).rotateZ(Math.PI / 2 - 0.02), bamboo), ...[-0.18, 0.1].map((x) => mesh(new THREE.TorusGeometry(0.052, 0.009, 7, 20).rotateY(Math.PI / 2), paint(0x7aa83f), [x, 0, 0]))))
  pipe.position.set(-8.45, 0.46, 3.62)
  root.add(pipe, melt(still(group(...[-1, 1].map((side) => mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 10), bamboo, [-8.45, 0.27, 3.62 + side * 0.09])), mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.95, 12), bamboo, [-8.02, 0.47, 3.62]), mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 12).rotateZ(Math.PI / 2 + 0.25), bamboo, [-8.17, 0.86, 3.62])))))
  let fills = 0
  let tok = false

  // Somebody's autumn.
  const falling = new THREE.InstancedMesh(new THREE.CircleGeometry(0.055, 5).scale(1, 0.7, 1), toon(0xffffff, { rim: 0.3, side: THREE.DoubleSide }), LEAVES)
  falling.frustumCulled = falling.receiveShadow = false
  const drifting = Array.from({ length: LEAVES }, (_, i) => {
    falling.setColorAt(i, new THREE.Color([0xf2683c, 0xffa13d, 0xe84f3a, 0xffcf4d][i % 4]))
    return { x: 0, z: 0, at: i / LEAVES, speed: 0.1 + (i % 5) * 0.012 }
  })
  root.add(falling)
  const [matrix, turn, spot, one, euler] = [new THREE.Matrix4(), new THREE.Quaternion(), V(), V(1, 1, 1), new THREE.Euler()]

  return {
    pokeables: household.pokeables, nooks: [], talk: household.talk,
    update(dt, t) {
      household.update(dt, t, world)
      const { calm } = world
      fills += dt / 6
      const tips = fills > 1 ? Math.sin(clamp((fills - 1) / 0.16) * Math.PI) : 0
      pipe.rotation.z = -0.26 + tips * 0.62
      if (tips > 0.6 && Math.random() < dt * 60) particles.drop(V(-8.75, 0.42, 3.62), V(-0.5, 0.2, 0))
      if (fills > 1.16) [fills, tok] = [0, true]
      if (tok && Math.hypot(world.camera.position.x - pipe.position.x, world.camera.position.z - pipe.position.z) < 7) world.sound.clonk?.()
      tok = false
      drifting.forEach((leaf, i) => {
        leaf.at += dt * leaf.speed * (calm ? 0.5 : 1)
        if (leaf.at > 1) Object.assign(leaf, { at: 0 })
        const k = leaf.at
        spot.set(mix(-10.6 + ((i * 0.618) % 1) * 1.6, -9.4 + ((i * 0.37) % 1) * 3.4, k) + Math.sin(k * 9 + i) * 0.35, mix(3.9, 0.03, k), mix(-1.9 + ((i * 0.29) % 1) * 1.5, -1.6 + ((i * 0.71) % 1) * 4, k) + Math.cos(k * 7 + i) * 0.25)
        turn.setFromEuler(euler.set(calm ? 1.2 : Math.sin(k * 14 + i) * 1.1, k * 9 + i, 1.3))
        falling.setMatrixAt(i, matrix.compose(spot, turn, one.setScalar(smooth(0, 0.06, k) * (1 - smooth(0.94, 1, k)) + 0.001)))
      })
      falling.instanceMatrix.needsUpdate = true
    },
  }
}
