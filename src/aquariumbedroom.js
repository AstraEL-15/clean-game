// Where Mr. Floorunder sleeps, under eleven inches of sand, with the light on.
import * as THREE from 'three'
import { BED, BEDROOM, TY } from './aquariumhouse.js'
import { ANGELA, SANDY, TY as TY_RACK } from './aquariumlines.js'
import { SEA, V, flat, gravel, scattered, seaweed, tube, waterRoom } from './aquariumlook.js'
import { eyes, mouth } from './folks.js'
import { Spring, box, clamp, ease, group, lumpy, mesh, painting, toon } from './look.js'
import { moving } from './melt.js'
import { sign } from './sterile.js'
import { glowing, porthole } from './walls.js'

// Stars. The kind with five arms and no idea what a star is.
const starfish = () => scattered('#3a4a9c', 3, (g, n) => {
  g.rotate(n * 1.1)
  g.fillStyle = n % 3 ? '#5a6cc8' : '#ffd36b'
  const size = n % 3 ? 30 : 38
  g.beginPath()
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2
    const r = size * (0.58 + 0.42 * Math.cos(a * 5))
    g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)
  }
  g.fill()
})
// The back garden, from very far down.
const murky = () => painting(512, 512, (g) => {
  const water = g.createLinearGradient(0, 0, 0, 512)
  water.addColorStop(0, '#8ff0de')
  water.addColorStop(1, '#1f7f8a')
  g.fillStyle = water
  g.fillRect(0, 0, 512, 512)
  g.fillStyle = 'rgba(30, 110, 110, .55)'
  for (const [x, y, r] of [[110, 420, 130], [300, 470, 170], [450, 400, 100]]) {
    g.beginPath()
    g.arc(x, y, r, 0, 7)
    g.fill()
  }
  // Somebody out there is looking in. It's a duck.
  g.fillStyle = '#ffe14d'
  g.beginPath()
  g.arc(290, 236, 62, 0, 7)
  g.fill()
  g.fillStyle = '#ff8c33'
  g.beginPath()
  g.ellipse(290, 262, 40, 16, 0, 0, 7)
  g.fill()
  g.fillStyle = '#2b1745'
  for (const x of [266, 314]) {
    g.beginPath()
    g.arc(x, 224, 9, 0, 7)
    g.fill()
  }
})

export function createAquariumBedroom(root, { out }) {
  const { add, home, hang, each, bubbles, done } = waterRoom(root, 'bedroom', {
    thin: ['south', 'east'], spouts: [[-3.3, 0.1, -0.5, 1.2]], windows: { north: [{ at: -0.55, up: 1.9 }] },
    wall: starfish(), floor: gravel(['#f0d8ff', '#c9a6ff', '#a9c4f5', '#ffe9f4', '#8fa6e6'], '#4a4690', 11), ceiling: 0x9fb8ff, board: 0xf0d8ff, rail: SEA.lilac, post: 0x8c5bd6,
  })
  const [orange, cream, lilac] = [toon(SEA.orange, { rim: 0.6 }), toon(SEA.cream, { rim: 0.7 }), toon(SEA.lilac, { rim: 0.5 })]
  root.add(porthole([-0.55, 1.9, BEDROOM.minZ], 0, murky(), SEA.orange))

  // --- Sandy Bottoms: a sandbox with a headboard ---
  const { x, z, wide, deep, high } = BED
  const wood = toon(0xff8c5a, { rim: 0.5 })
  const sand = toon(0xffdc9a, { rim: 0.3, grain: 0.7 })
  const heap = (() => {
    const shape = new THREE.PlaneGeometry(wide - 0.14, deep - 0.14, 34, 28).rotateX(-Math.PI / 2)
    const p = shape.attributes.position
    for (let i = 0; i < p.count; i++) {
      const [px, pz] = [p.getX(i), p.getZ(i)]
      const edge = Math.min(1, (wide / 2 - 0.07 - Math.abs(px)) * 6) * Math.min(1, (deep / 2 - 0.07 - Math.abs(pz)) * 6)
      p.setY(i, edge * (0.05 + 0.03 * Math.sin(px * 6 + 1) * Math.cos(pz * 5) + 0.012 * Math.sin((px + pz * 0.4) * 26)))
    }
    shape.computeVertexNormals()
    return moving(mesh(shape, sand))
  })()
  const look = eyes(0.1, 0xff8c5a, [[-0.26, 0.8, -deep / 2 + 0.05], [0.26, 0.8, -deep / 2 + 0.05]], { sleepy: 0.22 })
  const lips = mouth(0.05, [0, 0.62, -deep / 2 + 0.055], 0x7a2f12)
  const toys = group(
    mesh(tube(0.11, 0.08, 0.17, 24), toon(0xff5f93, { rim: 0.6 }), [0, 0.085, 0]), mesh(new THREE.TorusGeometry(0.1, 0.008, 6, 24, Math.PI), cream, [0, 0.17, 0], [0.9, 0, 0]),
    mesh(box(0.028, 0.26, 0.02, 0.008), toon(0x4f9df0, { rim: 0.5 }), [0.21, 0.13, 0.04], [0, 0, -0.3]), mesh(box(0.1, 0.11, 0.03, 0.02), toon(0x4f9df0, { rim: 0.5 }), [0.17, 0.0, 0.04], [0, 0, -0.3]),
  )
  toys.position.set(wide / 2 - 0.36, high - 0.03, deep / 2 - 0.3)
  const bed = group(
    ...[-1, 1].map((side) => mesh(box(0.1, high, deep, 0.04, 0.006), wood, [side * (wide / 2 - 0.05), high / 2, 0])), mesh(box(wide, high, 0.1, 0.04, 0.006), wood, [0, high / 2, deep / 2 - 0.05]),
    mesh(box(wide, 1, 0.12, 0.09, 0.01), wood, [0, 0.5, -deep / 2 + 0.02]), mesh(box(wide - 0.1, 0.05, deep - 0.1, 0.01), toon(0xc9633a, { rim: 0.1 }), [0, 0.06, 0]),
    ...[-1, 1].flatMap((side) => [mesh(new THREE.SphereGeometry(0.09, 18, 12), orange, [side * (wide / 2 - 0.05), 1.04, -deep / 2 + 0.02]), mesh(new THREE.SphereGeometry(0.07, 18, 12), orange, [side * (wide / 2 - 0.05), high + 0.04, deep / 2 - 0.05])]),
    mesh(lumpy(new THREE.SphereGeometry(0.26, 24, 14).scale(1.2, 0.32, 0.62), 0.012, 9), toon(0xffffff, { rim: 0.6 }), [0, high - 0.03, -deep / 2 + 0.3]), heap, toys, ...look, lips,
    ...Array.from({ length: 5 }, (_, i) => mesh(new THREE.SphereGeometry(0.05, 14, 8, 0, 6.3, 0, 1.57).scale(1, 0.6, 1.2), toon([0xffc9d8, 0xfff3d6, 0xffb48a][i % 3], { rim: 0.5 }), [-0.8 + i * 0.4, high - 0.16, deep / 2 + 0.005], [Math.PI / 2, 0, 0])),
  )
  bed.position.set(x, 0, z)
  let level = 1 // of the sand
  home.add({
    who: SANDY, body: bed, look, say: [lips], center: V(x, 0.5, z), radius: 0.75, bounce: 130, onPoke: (world) => world.sound.flop(0.5),
    onUpdate(dt) {
      level = ease(level, out().there ? 0 : 1, 1.6, dt)
      heap.position.y = 0.09 + level * (high - 0.13)
    },
  })
  hang(sign(560, 300, '#fffaf0', '#8c5bd6', [['DO NOT RAKE', 84], ['somebody is in there', 48]]), 0.74, 0.396, [x, 2.55, BEDROOM.minZ + 0.03], 0, -0.03, SEA.lilac)

  // --- Angela Light, for reading. And for coming closer ---
  {
    const skin = toon(0x2f6f8f, { rim: 0.6, grain: 0.3 })
    const bulb = new THREE.MeshBasicMaterial({ color: 0xfff2a0 })
    const face = eyes(0.062, 0x2f6f8f, [[-0.1, 0.06, 0.17], [0.1, 0.06, 0.17]], { sleepy: 0.12 })
    const maw = moving(mesh(new THREE.SphereGeometry(0.13, 22, 14).scale(1.25, 0.42, 0.5), new THREE.MeshBasicMaterial({ color: 0x3a0f2c }), [0, -0.07, 0.15], [0, 0, 0], flat))
    const teeth = Array.from({ length: 8 }, (_, i) => mesh(new THREE.ConeGeometry(0.013, 0.055, 6).rotateX(i % 2 ? Math.PI : 0), toon(0xffffff), [(i - 3.5) * 0.038, i % 2 ? -0.035 : -0.105, 0.2 - Math.abs(i - 3.5) * 0.012], [0, 0, 0], flat))
    const stalk = new THREE.CatmullRomCurve3([V(0, 0.16, 0.05), V(0, 0.36, 0.16), V(0, 0.36, 0.38), V(0, 0.22, 0.46)])
    const lure = moving(group(mesh(new THREE.TubeGeometry(stalk, 20, 0.012, 8), skin), mesh(new THREE.SphereGeometry(0.06, 20, 14), bulb, [0, 0.17, 0.465], [0, 0, 0], flat)))
    const glow = glowing()
    glow.position.set(0, 0.17, 0.465)
    glow.scale.setScalar(1.1)
    lure.add(glow)
    const fins = [-1, 1].map((side) => moving(mesh(new THREE.SphereGeometry(0.1, 16, 8).scale(1.1, 0.7, 0.18).translate(side * 0.09, 0, 0), toon(0x4a96b0, { rim: 0.5 }), [side * 0.19, -0.02, 0.02])))
    const body = group(mesh(lumpy(new THREE.SphereGeometry(0.21, 28, 20).scale(1.08, 0.95, 1), 0.008, 12), skin), mesh(tube(0.1, 0.13, 0.05, 24).rotateX(Math.PI / 2), orange, [0, 0, -0.21]), maw, ...teeth, lure, ...fins, ...face)
    const at = V(x + 1.35, 1.5, BEDROOM.minZ + 0.27)
    body.position.copy(at)
    body.rotation.y = -0.5
    let on = 1
    home.add({
      who: ANGELA, body, look: face, center: at.clone().add(V(0, 0.05, 0.1)), radius: 0.36, onPoke: (world) => ((on = 0), world.sound.tick()),
      onUpdate(dt, t, { calm }, talking) {
        on = Math.min(1, on + dt * 0.9)
        const lit = on < 0.3 ? 0.15 : on < 0.45 ? 1 : on < 0.55 ? 0.2 : 1 // she flickers back on
        bulb.color.setRGB(lit, 0.95 * lit, 0.62 * lit)
        glow.visible = lit === 1
        maw.scale.y = 0.5 + talking * 1.3
        lure.rotation.x = calm ? 0 : Math.sin(t * 1.5) * 0.08
        fins.forEach((fin, i) => (fin.rotation.z = calm ? 0 : (i ? 1 : -1) * Math.sin(t * 3) * 0.3))
      },
    })
  }

  // --- Ty Rack ---
  {
    const face = eyes(0.07, 0x8c5bd6, [[-0.09, 1.78, 0.1], [0.09, 1.78, 0.1]], { sleepy: 0.14 })
    const say = mouth(0.035, [0, 1.655, 0.118], 0x2f1466)
    const silks = [0xff4f8b, 0xffd21f, 0x37b3b0, 0xff8c33, 0x4f9df0, 0xff4f8b, 0x7ed957, 0xe0603c, 0xff9dc8]
    const wheel = moving(group(mesh(tube(0.34, 0.34, 0.05, 34), cream), ...silks.map((color, i) => {
      const a = (i / silks.length) * 6.283
      const tie = group(mesh(new THREE.SphereGeometry(0.03, 12, 8).scale(1.2, 1, 0.8), toon(color, { rim: 0.6 })), mesh(new THREE.ConeGeometry(0.075, 0.62, 4).rotateY(Math.PI / 4).scale(1, 1, 0.24), toon(color, { rim: 0.6 }), [0, -0.33, 0]), ...[-0.4, -0.52].map((y) => mesh(tube(0.052 + (y < -0.5 ? 0.014 : 0), 0.058 + (y < -0.5 ? 0.014 : 0), 0.025, 4).rotateY(Math.PI / 4).scale(1.08, 1, 0.3), toon(0xffffff), [0, y, 0], [0, 0, 0.1])))
      tie.position.set(Math.sin(a) * 0.33, 0, Math.cos(a) * 0.33)
      tie.rotation.y = a
      return tie
    })))
    wheel.position.y = 1.42
    const bill = moving(mesh(box(0.14, 0.008, 0.07, 0.003), toon(0x7ed957, { rim: 0.7 }), [-0.3, 1.2, 0.27], [0.3, 0.2, 0.9]))
    const body = group(mesh(tube(0.3, 0.36, 0.06, 34), lilac, [0, 0.03, 0]), mesh(lumpy(tube(0.05, 0.065, 1.5, 18), 0.006, 9), lilac, [0, 0.78, 0]), mesh(lumpy(new THREE.SphereGeometry(0.18, 26, 18).scale(1, 0.95, 0.75), 0.005, 12), lilac, [0, 1.73, 0]), wheel, bill, ...face, say)
    body.position.set(TY.x, 0, TY.z)
    const whirl = new Spring(0, 10, 1.6)
    let there = false
    home.add({
      who: TY_RACK, body, look: face, say: [say], center: V(TY.x, 1.35, TY.z), radius: 0.5, onPoke: (world) => ((whirl.speed += 7), world.sound.whoosh()),
      hides: { id: 'up his sleeve', words: 'go through his ties', radius: 0.3, center: V(TY.x - 0.28, 1.15, TY.z + 0.27), from: V(TY.x - 0.3, 1.2, TY.z + 0.4), open: () => (whirl.speed += 14), restless: (is) => (there = is) },
      onUpdate(dt, t, { calm }) {
        wheel.rotation.y = clamp(whirl.update(dt), -9, 9) + (calm ? 0 : Math.sin(t * 0.4) * 0.12)
        bill.visible = there
        bill.rotation.z = 0.9 + (calm ? 0 : Math.sin(t * 5) * 0.12)
      },
    })
  }

  hang(sign(420, 420, '#fffaf0', '#12707c', [['41', 210], ['SECONDS', 74], ['personal best', 48]]), 0.52, 0.52, [BEDROOM.minX + 0.03, 1.9, -4.4], Math.PI / 2, 0.05, SEA.orange)
  // Shells on strings, to look at while he can't sleep.
  const mobile = moving(group(...Array.from({ length: 6 }, (_, i) => {
    const a = i * 1.047
    const [long, r] = [0.32 + (i % 3) * 0.14, 0.34]
    return group(mesh(tube(0.004, 0.004, long, 5), cream, [Math.sin(a) * r, -long / 2, Math.cos(a) * r], [0, 0, 0], flat), mesh(new THREE.SphereGeometry(0.06, 16, 9, 0, 6.3, 0, 1.6).scale(1, 0.55, 1.25), toon([0xff9dc8, 0xffd36b, 0x8ff0de][i % 3], { rim: 0.6, side: THREE.DoubleSide }), [Math.sin(a) * r, -long, Math.cos(a) * r], [1.2, a, 0]))
  }), mesh(new THREE.TorusGeometry(0.34, 0.014, 8, 40).rotateX(Math.PI / 2), orange), mesh(tube(0.006, 0.006, 0.34, 6), cream, [0, 0.17, 0])))
  mobile.position.set(x, 3.25, z + 0.35)
  add(mobile)
  const weed = seaweed([-3.32, 0, -0.5], 6, [0x4a96e0, 0x37b3b0, 0x8c5bd6])
  add(weed.root)
  each((dt, t, { calm }) => {
    weed.sway(t, calm)
    mobile.rotation.set(0, calm ? 0 : t * 0.18, calm ? 0 : Math.sin(t * 0.7) * 0.04)
  })
  return done({ get level() { return level }, settle: () => (level = out().there ? 0 : 1), nudge: () => bubbles.burst(V(x, high + 0.1, z), 4) })
}
