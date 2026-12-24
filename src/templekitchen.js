// Auntie Septic's kitchen: rice for eleven, a spoon that mixes up her words, and a very small bottle with a skull on it.
import * as THREE from 'three'
import { JASMINE, SPOONERELLA } from './templeroomlines.js'
import { KITCHEN, TEMPLE } from './templehouse.js'
import { GOLD, RED, V, paint, plain, planks, plaster } from './templelook.js'
import { Spring, box, clamp, ease, group, lumpy, mesh, painting, toon } from './look.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { melt, moving, still } from './melt.js'
import { LOUD } from './sterile.js'
import { porthole, shell, townView } from './walls.js'

const { minX, maxX, minZ, maxZ, tall, counter, deep, pot, table, sacks } = KITCHEN
export const SAUCE = V(pot.x + 0.5, counter, pot.z + 0.12)

export function createTempleKitchen(root, { world, particles, sound }) {
  const household = Object.assign(createHousehold(root), { root })
  root.add(shell(TEMPLE.rooms.kitchen, tall, {
    house: TEMPLE, thin: ['south'], windows: { north: [{ at: pot.x, up: 2.12 }] }, wall: plaster('#ffe2c4', 'rgba(255, 190, 130, .45)'), floor: planks(['#c98a52', '#bf7f49', '#d2955e', '#b97843'], '#8a5630'), tile: 2.6, ceiling: 0xd99a5e, board: 0x8a4b26, rail: 0xe0523c, post: RED,
  }))
  root.add(porthole([pot.x, 2.12, minZ], 0, townView(), RED))
  const [red, wood, dark, gold, white] = [paint(RED, 0.6), paint(0xd8a066, 0.5, 0.45), paint(0x8a4b26, 0.4), paint(GOLD, 0.8, 0.1), paint(0xffffff, 0.7)]
  const long = maxX - minX
  const [mid, front] = [(minX + maxX) / 2, minZ + deep]
  const doors = Math.round(long / 0.86)
  const bowl = (r, color) => mesh(new THREE.LatheGeometry([[0, 0.004], [r * 0.45, 0.004], [r * 0.85, r * 0.4], [r, r * 0.72], [r * 0.93, r * 0.72], [r * 0.75, r * 0.36], [0, r * 0.12]].map(([a, b]) => new THREE.Vector2(a, b)), 24), paint(color, 0.7, 0.1))
  root.add(melt(still(group(
    mesh(new THREE.BoxGeometry(long, counter - 0.06, deep - 0.06), red, [mid, (counter - 0.06) / 2, minZ + deep / 2 - 0.03]), mesh(box(long, 0.07, deep + 0.02, 0.025, 0.003), wood, [mid, counter - 0.035, minZ + deep / 2]),
    ...Array.from({ length: doors }, (_, i) => minX + (i + 0.5) * (long / doors)).flatMap((x) => [mesh(box(long / doors - 0.08, counter - 0.24, 0.03, 0.014), paint(0xee6a50, 0.5), [x, counter / 2 - 0.02, front - 0.045]), mesh(new THREE.TorusGeometry(0.035, 0.008, 7, 20), gold, [x, counter / 2 + 0.08, front - 0.02])]),
    ...[-9.5, -7.5].map((z) => mesh(box(long, 0.18, 0.18, 0.04, 0.004), red, [mid, tall - 0.11, z])),
    // A shelf with everybody's bowl on it, and a wooden rail for the ladles.
    mesh(box(2.1, 0.05, 0.3, 0.02, 0.003), wood, [-1.95, 1.72, minZ + 0.16]), mesh(box(1.7, 0.05, 0.24, 0.02, 0.003), wood, [-5.05, 1.72, minZ + 0.13]),
    ...[-2.75, -2.35, -1.95, -1.55, -1.15].map((x, i) => { const one = bowl(0.14, [0x5a8fe0, 0xffffff, 0xff9dc8, 0x8fe3a8, 0xffd21f][i]); one.position.set(x, 1.745, minZ + 0.17); return one }),
    ...[-5.65, -5.4, -5.15, -4.9, -4.65].map((x, i) => mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.2 + (i % 2) * 0.06, 18), paint([0xfff0d0, 0xb0683a, 0xffd21f, 0x7fae4a, 0xe0523c][i], 0.5, 0.4), [x, 1.85 + (i % 2) * 0.03, minZ + 0.13])),
    ...[-5.65, -5.4, -5.15, -4.9, -4.65].map((x, i) => mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.035, 18), dark, [x, 1.965 + (i % 2) * 0.06, minZ + 0.13])),
    // The stove is built in. The fire under it is mostly for show.
    mesh(box(0.72, 0.08, 0.56, 0.03), paint(0x54486e, 0.5), [pot.x, counter + 0.03, pot.z]), mesh(new THREE.TorusGeometry(0.21, 0.02, 8, 30).rotateX(Math.PI / 2), paint(0xff8a3c, 1), [pot.x, counter + 0.075, pot.z]),
    mesh(box(0.62, 0.05, 0.4, 0.02, 0.003), wood, [-4.75, counter + 0.025, pot.z + 0.04]),
    mesh(new THREE.CylinderGeometry(table.high * 0.62, table.high * 0.6, 0.06, 36), wood, [table.x, table.high - 0.03, table.z]), mesh(new THREE.CylinderGeometry(0.11, 0.24, table.high - 0.06, 18), dark, [table.x, (table.high - 0.06) / 2, table.z]),
  ))))
  // Rice for eleven comes in sacks. And what hangs from the beams is dinner, too.
  const label = painting(256, 256, (g) => {
    g.fillStyle = '#e9d3a4'
    g.fillRect(0, 0, 256, 256)
    g.fillStyle = '#c9402c'
    g.textAlign = 'center'
    for (const [text, size, y] of [['RICE', 92, 112], ['FOR 11', 58, 184]]) g.font = `400 ${size}px ${LOUD}`, g.fillText(text, 128, y, 230)
  })
  const sack = (y, turn, wide) => {
    const one = group(mesh(lumpy(new THREE.SphereGeometry(0.3, 26, 18).scale(1.12 * wide, 0.78, 0.86), 0.014, 9), paint(0xe9d3a4, 0.3, 0.7), [0, 0.22, 0]), mesh(lumpy(new THREE.ConeGeometry(0.1, 0.15, 12, 1, true).rotateX(Math.PI), 0.01, 20), toon(0xe9d3a4, { grain: 0.7, side: THREE.DoubleSide }), [0, 0.49, 0]), mesh(new THREE.TorusGeometry(0.052, 0.014, 7, 18).rotateX(Math.PI / 2), red, [0, 0.435, 0]),
      mesh(new THREE.CylinderGeometry(0.335 * wide, 0.335 * wide, 0.24, 20, 1, true, Math.PI - 0.42, 0.84), toon(0xffffff, { map: label, rim: 0, grain: 0.3 }), [0, 0.23, 0.01], [0, 0, 0], { cast: false }))
    one.position.set(sacks.x, y, sacks.z)
    one.rotation.y = turn + Math.PI
    return one
  }
  const string = (x, z, made, count, step) => group(mesh(new THREE.CylinderGeometry(0.006, 0.006, count * step + 0.12, 6), dark, [x, tall - 0.24 - (count * step) / 2, z]), ...Array.from({ length: count }, (_, i) => { const one = made(i); one.position.set(x + Math.sin(i * 2.4) * 0.045, tall - 0.34 - i * step, z + Math.cos(i * 2.4) * 0.045); one.rotation.set(0.35 * Math.cos(i * 2.4), i * 2.4, 0.5); return one }))
  const chili = (i) => mesh(new THREE.ConeGeometry(0.024, 0.13, 10).rotateX(Math.PI), paint([0xe8341c, 0xff5a2e, 0xc92a18][i % 3], 0.9, 0.05))
  const garlic = () => mesh(lumpy(new THREE.SphereGeometry(0.052, 14, 11).scale(1, 0.95, 1), 0.007, 40), paint(0xfff6e4, 0.6))
  root.add(melt(still(group(sack(0, 2.6, 1), sack(0.42, 2.2, 0.85), string(-5.5, -9.5, chili, 8, 0.075), string(-4.35, -9.5, garlic, 6, 0.09), string(-2.4, -9.5, chili, 9, 0.075), string(-1.15, -9.5, garlic, 5, 0.09)))))
  // A paper lamp. It has seen things fly.
  root.add(melt(still(group(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 6), dark, [-3.2, tall - 0.2, -8.1]), mesh(new THREE.SphereGeometry(0.2, 26, 16).scale(1, 0.72, 1), new THREE.MeshBasicMaterial({ color: 0xffe2a4 }), [-3.2, tall - 0.42, -8.1], [0, 0, 0], plain), ...[-0.13, 0.13].map((y) => mesh(new THREE.TorusGeometry(0.1, 0.014, 7, 24).rotateX(Math.PI / 2), red, [-3.2, tall - 0.42 + y, -8.1]))))))
  // The little tag on the sauce.
  const skull = painting(128, 128, (g) => {
    g.fillStyle = '#ffe14d'
    g.fillRect(0, 0, 128, 128)
    g.fillStyle = '#2b1745'
    g.beginPath()
    g.arc(64, 54, 34, 0, 7)
    g.roundRect(44, 74, 40, 30, 8)
    g.fill()
    g.fillStyle = '#ffe14d'
    for (const x of [50, 78]) g.beginPath(), g.arc(x, 54, 9, 0, 7), g.fill()
    g.lineWidth = 6
    g.strokeStyle = '#ffe14d'
    g.beginPath()
    g.arc(64, 74, 14, 0.4, 2.74)
    g.stroke()
  })

  // Everything that would rather be on the ceiling. at: where it belongs.
  const loose = []
  const floats = (made, [x, y, z], weight = 1, turn = 0) => {
    made.position.set(x, y, z)
    made.rotation.y = turn
    root.add(made)
    loose.push({ made: moving(made), x, y, z, turn, weight, up: 0, speed: 0, spin: 0 })
    return made
  }
  const pan = (color) => melt(group(mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.06, 26), paint(color, 0.8, 0.1)), mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.01, 26), paint(0x3f3558, 0.4), [0, 0.031, 0]), mesh(new THREE.CapsuleGeometry(0.017, 0.24, 5, 10).rotateZ(Math.PI / 2), dark, [0.29, 0.01, 0])))
  const radish = (color) => melt(group(mesh(new THREE.SphereGeometry(0.075, 18, 14).scale(1, 1.15, 1), paint(color, 0.6)), mesh(new THREE.ConeGeometry(0.012, 0.07, 8).rotateX(Math.PI), paint(0xffffff), [0, -0.11, 0]), ...[-0.5, 0, 0.5].map((lean) => mesh(new THREE.ConeGeometry(0.02, 0.13, 6), paint(0x58b34e), [lean * 0.06, 0.13, 0], [0, 0, -lean]))))
  floats(pan(0xe0523c), [-2.6, counter + 0.03, pot.z], 1.1, 0.7)
  floats(pan(0x2fae8f), [-1.35, counter + 0.03, pot.z + 0.05], 1.1, 2.4)
  floats(radish(0xff5f93), [-4.9, counter + 0.16, pot.z + 0.06], 0.7)
  floats(radish(0xffffff), [-4.72, counter + 0.16, pot.z + 0.12], 0.7, 1)
  floats(radish(0xff8fb8), [-4.55, counter + 0.16, pot.z - 0.02], 0.7, 2)
  floats(bowl(0.15, 0xffffff), [-2.05, counter, pot.z + 0.1], 0.8)
  floats(bowl(0.12, 0xffd21f), [-2.0, counter + 0.05, pot.z + 0.1], 0.6)
  floats(melt(group(mesh(new THREE.SphereGeometry(0.12, 22, 16).scale(1, 0.85, 1), white, [0, 0.1, 0]), mesh(new THREE.ConeGeometry(0.028, 0.14, 10), white, [0.14, 0.13, 0], [0, 0, -0.95]), mesh(new THREE.TorusGeometry(0.058, 0.012, 7, 18), white, [-0.13, 0.11, 0]), mesh(new THREE.SphereGeometry(0.024, 12, 10), paint(0x5a8fe0), [0, 0.215, 0]))), [table.x - 0.12, table.high, table.z - 0.12], 1)
  const sauce = floats(melt(group(mesh(new THREE.CylinderGeometry(0.048, 0.055, 0.19, 16), paint(0xe8341c, 1, 0.05), [0, 0.095, 0]), mesh(new THREE.CylinderGeometry(0.02, 0.028, 0.07, 12), paint(0xe8341c, 1), [0, 0.22, 0]), mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.03, 12), paint(0x2b1745), [0, 0.26, 0]), mesh(new THREE.PlaneGeometry(0.085, 0.085), new THREE.MeshToonMaterial({ map: skull }), [0, 0.1, 0.0555], [0, 0, 0], plain))), SAUCE.toArray(), 0.6)

  // Jas-mine, on the fire.
  const blue = paint(0x5a8fe0, 0.8, 0.12)
  const look = eyes(0.066, 0x5a8fe0, [[-0.09, 0.2, 0.235], [0.09, 0.2, 0.235]])
  const lips = mouth(0.034, [0, 0.085, 0.255], 0x1d2f6e, 1.7)
  const lid = moving(melt(group(mesh(new THREE.SphereGeometry(0.265, 28, 10, 0, 6.283, 0, 1.3).scale(1, 0.4, 1), blue, [0, -0.02, 0]), mesh(new THREE.SphereGeometry(0.042, 14, 12), gold, [0, 0.11, 0]))))
  const rice = moving(mesh(lumpy(new THREE.SphereGeometry(0.22, 24, 14).scale(1, 0.35, 1), 0.012, 40), paint(0xfffdf2, 0.6, 0.5), [0, 0.29, 0]))
  const body = group(mesh(new THREE.LatheGeometry([[0, 0], [0.2, 0.004], [0.25, 0.08], [0.262, 0.2], [0.25, 0.31], [0.27, 0.325]].map(([a, b]) => new THREE.Vector2(a, b)), 34), blue), ...[-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 20), gold, [side * 0.29, 0.24, 0])), rice, lid, ...look, lips)
  body.position.set(pot.x, counter + 0.08, pot.z)
  const pops = new Spring(0, 90, 5)
  household.add({
    who: JASMINE, body: melt(body), look, say: [lips], center: V(pot.x, counter + 0.28, pot.z + 0.1), radius: 0.32, bounce: 260,
    onPoke(now) {
      pops.speed = 3
      now.sound.clang()
      particles.steam(V(pot.x, counter + 0.42, pot.z), 8, 0.6)
    },
    onUpdate(dt, t, now, talking) {
      const bob = Math.max(0, pops.update(dt)) + talking * 0.05 + (now.calm ? 0 : Math.max(0, Math.sin(t * 9)) * 0.012) + lifted * 0.5
      lid.position.y = 0.33 + bob
      lid.rotation.z = bob * 0.6
      if (Math.random() < dt * (now.calm ? 0.8 : 2.4)) particles.steam(V(pot.x, counter + 0.44, pot.z), 1, 0.4)
    },
  })

  // Spoonerella, in a jar on the table, where she can see everything.
  const silver = paint(0xd6deee, 1, 0.05)
  const peers = eyes(0.052, 0xd6deee, [[-0.058, 0.43, 0.036], [0.058, 0.43, 0.036]])
  const chats = mouth(0.026, [0, 0.35, 0.04], 0x5a2a5c, 1.7)
  const spoon = group(mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.2, 20, 1, true), toon(0x8fd6f5, { rim: 0.9, transparent: true, opacity: 0.6, side: THREE.DoubleSide }), [0, 0.1, 0]), mesh(new THREE.CapsuleGeometry(0.014, 0.28, 5, 10), silver, [0, 0.16, 0]), mesh(new THREE.SphereGeometry(0.115, 24, 18).scale(0.95, 1.25, 0.3), silver, [0, 0.41, 0]), ...peers, chats)
  spoon.position.set(table.x + 0.15, table.high, table.z + 0.1)
  spoon.rotation.y = -0.9
  household.add({ who: SPOONERELLA, body: melt(spoon), look: peers, say: [chats], center: V(table.x + 0.15, table.high + 0.36, table.z + 0.1), radius: 0.22, bounce: 220, onPoke: (now) => now.sound.tick() })

  let lifted = 0 // how much everything floats, 0 to 1
  let wanted = 0
  return {
    pokeables: household.pokeables, nooks: [], talk: household.talk, sauce,
    set floating(size) { wanted = size },
    // One of hers. Everything that isn't nailed down goes up a bit.
    hic(size) {
      for (const each of loose) {
        each.speed = Math.max(each.speed, (1.1 + size * 1.6 + Math.random() * 0.5) / each.weight)
        each.spin += (Math.random() - 0.5) * 3 * size
      }
      pops.speed = 2 + size * 3
      if (!world.calm) particles.steam(V(pot.x, counter + 0.5, pot.z), 5, 0.8)
    },
    rest() {
      wanted = lifted = 0
      for (const each of loose) Object.assign(each, { up: 0, speed: 0, spin: 0 })
    },
    update(dt, t) {
      household.update(dt, t, world)
      lifted = ease(lifted, wanted, 1.4, dt)
      loose.forEach((each, i) => {
        // Down, but never quite as far as last time.
        const rest = lifted * (0.25 + ((i * 0.37) % 1) * 0.55) + (world.calm ? 0 : lifted * 0.06 * Math.sin(t * 1.3 + i * 2))
        each.speed -= (each.up > rest ? 5.2 : 0) * dt
        each.up += each.speed * dt
        if (each.up < rest) {
          if (each.speed < -0.9 && lifted < 0.05) sound.clink()
          each.up = lifted > 0.02 ? ease(each.up, rest, 4, dt) : 0
          each.speed = Math.max(0, each.speed)
        }
        each.up = Math.min(each.up, tall - each.y - 0.45)
        each.spin *= Math.exp(-(lifted > 0.05 ? 0.5 : 5) * dt)
        each.made.position.y = each.y + each.up
        const off = clamp(each.up / 0.3)
        each.made.rotation.set(off * 0.35 * Math.sin(t * 0.9 + i), each.turn + (each.made.rotation.y - each.turn) * (off ? 1 : Math.exp(-6 * dt)) + each.spin * dt, off * 0.3 * Math.cos(t * 0.7 + i * 1.7))
      })
    },
  }
}
