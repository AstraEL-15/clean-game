// Auntie Septic's bath house: a barrel with a lot of stories, a mirror that sees the future, and a floor with regrets.
import * as THREE from 'three'
import { GLASSANDRA, TUBBY } from './templeroomlines.js'
import { BATH, TEMPLE } from './templehouse.js'
import { GOLD, JADE, RED, V, paint, plaster, screens } from './templelook.js'
import { Spring, box, group, lumpy, mesh, painting, toon } from './look.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { melt, moving, still } from './melt.js'
import { porthole, shell, tiles, townView } from './walls.js'

const { minX, maxX, minZ, maxZ, tall, tub, mirror, stool } = BATH

// What she sees in there: tomorrow, with a hat.
const future = () => painting(760, 600, (g) => {
  const deep = g.createLinearGradient(0, 0, 760, 600)
  deep.addColorStop(0, '#bff0ff')
  deep.addColorStop(0.55, '#8fd6f5')
  deep.addColorStop(1, '#c9b8ff')
  g.fillStyle = deep
  g.fillRect(0, 0, 760, 600)
  g.fillStyle = 'rgba(255, 255, 255, .4)'
  for (const [x, wide] of [[90, 70], [200, 26], [610, 90]]) g.beginPath(), g.moveTo(x, 600), g.lineTo(x + wide, 600), g.lineTo(x + wide + 190, 0), g.lineTo(x + 190, 0), g.fill()
  // Somebody yellow. He bought the hat.
  g.fillStyle = '#ffd93b'
  g.beginPath()
  g.roundRect(290, 220, 190, 250, 60)
  g.fill()
  g.fillStyle = '#fff'
  for (const x of [345, 425]) g.beginPath(), g.arc(x, 310, 32, 0, 7), g.fill()
  g.fillStyle = '#2b1745'
  for (const x of [352, 418]) g.beginPath(), g.arc(x, 314, 13, 0, 7), g.fill()
  g.lineWidth = 11
  g.lineCap = 'round'
  g.strokeStyle = '#a33a2a'
  g.beginPath()
  g.arc(385, 365, 42, 0.3, 2.84)
  g.stroke()
  g.fillStyle = '#e0457b'
  g.beginPath()
  g.ellipse(385, 226, 158, 26, 0, 0, 7)
  g.fill()
  g.beginPath()
  g.roundRect(300, 96, 170, 132, 26)
  g.fill()
  g.fillStyle = '#fff2a0'
  g.fillRect(300, 186, 170, 24)
})

export function createTempleBath(root, { world, particles }) {
  const household = Object.assign(createHousehold(root), { root })
  root.add(shell(TEMPLE.rooms.bath, tall, {
    house: TEMPLE, thin: ['west'], windows: { east: [{ at: 0.9, up: 1.85 }, { at: 2.6, up: 1.85 }] },
    wall: plaster('#ddf3ee', 'rgba(120, 200, 190, .3)'), floor: tiles(['#f3fbf8', '#dcf1ec'], '#a9d8cf'), tile: 2.2, ceiling: 0xd99a5e, board: 0x9c5a30, rail: 0x2fae8f, post: RED,
  }))
  const view = townView()
  root.add(...[0.9, 2.6].map((at) => porthole([maxX, 1.85, at], -Math.PI / 2, view, RED)))
  const [wood, dark, white] = [paint(0xd29a5c, 0.5, 0.45), paint(0x8a4b26, 0.4), paint(0xffffff, 0.6)]
  const towel = (color, x, y, z) => mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.34, 18).rotateX(Math.PI / 2), toon(color, { rim: 0.5, grain: 0.5 }), [x, y, z])
  const bottle = (color, x, z, h) => group(mesh(new THREE.CylinderGeometry(0.05, 0.055, h, 16), paint(color, 0.9, 0.05), [x, 1.62 + h / 2, z]), mesh(new THREE.SphereGeometry(0.03, 12, 10), paint(GOLD, 0.8), [x, 1.66 + h, z]))
  const paper = screens(1.3, 1.7)
  paper.position.set(8.3, 1.75, maxZ - 0.01)
  paper.rotation.y = Math.PI
  root.add(paper, melt(still(group(
    // Beams, and a shelf of things that say "relaxing" on the box.
    ...[-0.9, 1, 2.9].map((z) => mesh(box(maxX - minX, 0.16, 0.16, 0.04, 0.004), paint(RED, 0.5), [(minX + maxX) / 2, tall - 0.1, z])),
    mesh(box(1.5, 0.05, 0.26, 0.02, 0.003), wood, [6.6, 1.6, maxZ - 0.15]), ...[-0.6, 0.6].map((x) => mesh(box(0.05, 0.2, 0.2, 0.015), dark, [6.6 + x, 1.49, maxZ - 0.12])),
    bottle(0xff9dc8, 6.05, maxZ - 0.15, 0.2), bottle(0x9ad8ff, 6.22, maxZ - 0.17, 0.28), bottle(0xc9a8ff, 6.42, maxZ - 0.14, 0.16), towel(0xffffff, 6.8, 1.71, maxZ - 0.17), towel(0xffb27a, 6.98, 1.71, maxZ - 0.17), towel(0x8fe3a8, 6.89, 1.85, maxZ - 0.17),
    // The stool, a bucket, and a ladle.
    mesh(box(0.42, 0.06, 0.36, 0.025, 0.004), wood, [stool.x, 0.37, stool.z]), ...[-1, 1].map((side) => mesh(box(0.05, 0.35, 0.3, 0.02), wood, [stool.x + side * 0.15, 0.18, stool.z])),
    mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.22, 20, 1, true), toon(0xd29a5c, { rim: 0.5, grain: 0.5, side: THREE.DoubleSide }), [stool.x, 0.51, stool.z]), mesh(new THREE.CircleGeometry(0.135, 20).rotateX(-Math.PI / 2), paint(0x9fe6f2, 0.9), [stool.x, 0.57, stool.z], [0, 0, 0], { cast: false }),
    // Slats to stand on, and a step up.
    ...Array.from({ length: 5 }, (_, i) => mesh(box(0.13, 0.035, 0.95, 0.014), wood, [7.15 + i * 0.16, 0.02, -1.35])),
    mesh(box(0.62, 0.2, 0.34, 0.04, 0.006), wood, [tub.x, 0.1, tub.z + tub.radius + 0.16]),
  ))))

  // Tubby. He's a barrel. He has never finished one sentence.
  const look = eyes(0.12, 0xd29a5c, [[-0.17, 0.52, tub.radius - 0.02], [0.17, 0.52, tub.radius - 0.02]], { sleepy: 0.35 })
  const lips = mouth(0.055, [0, 0.31, tub.radius + 0.005], 0x5a2a12, 1.9)
  const staves = 22
  const barrel = group(
    ...Array.from({ length: staves }, (_, i) => {
      const a = (i / staves) * 6.283
      return mesh(box(0.255, tub.high, 0.07, 0.022, 0.003, 2), paint([0xd29a5c, 0xc98d4e, 0xdba668][i % 3], 0.5, 0.5), [Math.sin(a) * tub.radius, tub.high / 2, Math.cos(a) * tub.radius], [0, a, 0])
    }),
    ...[0.14, 0.7].map((y) => mesh(new THREE.TorusGeometry(tub.radius + 0.045, 0.022, 8, 60).rotateX(Math.PI / 2), paint(GOLD, 0.8), [0, y, 0])),
    ...look, lips,
  )
  const foam = toon(0xffffff, { rim: 0.8, grain: 0.05, emissive: 0xd9f2ff, emissiveIntensity: 0.25 })
  const surface = moving(group(
    mesh(new THREE.CircleGeometry(tub.radius - 0.03, 40).rotateX(-Math.PI / 2), paint(0x7fdce8, 0.9, 0.1), [0, 0, 0], [0, 0, 0], { cast: false }),
    ...Array.from({ length: 19 }, (_, i) => {
      const [a, far] = [i * 2.4, 0.2 + ((i * 0.618) % 1) * 0.5]
      return mesh(lumpy(new THREE.SphereGeometry(0.09 + (i % 4) * 0.025, 14, 10).scale(1, 0.6, 1), 0.01, 12), foam, [Math.cos(a) * far, 0.02, Math.sin(a) * far], [0, 0, 0], { cast: false })
    }),
  ))
  surface.position.y = tub.high - 0.12
  // Somebody left a very small boat.
  const boat = moving(group(mesh(new THREE.SphereGeometry(0.1, 18, 10, 0, 6.283, 1.57, 1.57).scale(1, 0.7, 1.5), paint(RED, 0.6)), mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 8), dark, [0, 0.11, 0]), mesh(new THREE.ConeGeometry(0.1, 0.17, 3).scale(1, 1, 0.12), white, [0, 0.15, 0.03], [0, Math.PI / 2, 0])))
  barrel.add(surface, boat)
  barrel.position.set(tub.x, 0, tub.z)
  barrel.rotation.y = -0.85
  const slosh = new Spring(0, 40, 2)
  household.add({
    who: TUBBY, body: melt(barrel), look, say: [lips], center: V(tub.x - 0.35, 0.5, tub.z + 0.35), radius: 0.78, bounce: 150,
    onPoke(now) {
      slosh.speed = 2.6
      now.sound.slosh?.()
      now.particles.bubbles(V(tub.x, tub.high + 0.1, tub.z), 16, 0.8)
    },
    onUpdate(dt, t, now) {
      const tilt = slosh.update(dt)
      surface.rotation.set(tilt * 0.12 + (now.calm ? 0 : Math.sin(t * 1.2) * 0.012), 0, tilt * 0.08)
      const a = t * (now.calm ? 0.05 : 0.22)
      boat.position.set(Math.cos(a) * 0.42, tub.high - 0.06 + Math.sin(t * 1.6) * 0.012 + Math.abs(tilt) * 0.06, Math.sin(a) * 0.42)
      boat.rotation.set(tilt * 0.4, -a, Math.sin(t * 1.3) * 0.08)
      if (Math.random() < dt * (now.calm ? 1.2 : 4)) particles.steam(V(tub.x + (Math.random() - 0.5) * 1.1, tub.high + 0.05, tub.z + (Math.random() - 0.5) * 1.1), 1, 0.5)
      if (Math.random() < dt * 0.8) particles.bubbles(V(tub.x, tub.high, tub.z), 1, 0.7)
    },
  })

  // Glass-andra, on the wall. The fog on her is a mess of its own.
  const { x, y, width: w, height: h } = mirror
  const wise = eyes(0.085, 0x2fae8f, [[-0.16, h / 2 + 0.2, 0.1], [0.16, h / 2 + 0.2, 0.1]], { sleepy: 0.3 })
  const says = mouth(0.036, [0, h / 2 + 0.075, 0.085], 0x0f4a3c, 1.8)
  const third = mesh(new THREE.SphereGeometry(0.045, 16, 12), paint(0xff9dc8, 1), [0, h / 2 + 0.36, 0.06])
  const frame = paint(JADE, 0.7, 0.2)
  const glass = group(
    mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ map: future() }), [0, 0, 0.055], [0, 0, 0], { cast: false }),
    ...[-1, 1].flatMap((side) => [mesh(box(w + 0.24, 0.13, 0.12, 0.05, 0.004), frame, [0, side * (h / 2 + 0.05), 0.04]), mesh(box(0.13, h + 0.2, 0.12, 0.05, 0.004), frame, [side * (w / 2 + 0.05), 0, 0.04])]),
    mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 34, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), frame, [0, h / 2 + 0.06, 0.04]), third, ...wise, says,
  )
  glass.position.set(x, y, minZ)
  household.add({ who: GLASSANDRA, body: melt(glass), look: wise, say: [says], center: V(x, y + h / 2 + 0.16, minZ + 0.1), radius: 0.36, bounce: 300, onPoke: (now) => (now.sound.chime(), now.particles.stars(V(x, y + h / 2 + 0.36, minZ + 0.12), 6, 0.3)) })

  return { pokeables: household.pokeables, nooks: [], talk: household.talk, update: (dt, t) => household.update(dt, t, world) }
}
