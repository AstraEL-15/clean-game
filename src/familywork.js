// The laundry room and the garage of Clean's family house, where the serious work happens.
import * as THREE from 'three'
import { CARD, DEEP, LEMON, SODA, TURQUOISE, corrugated, crayon, kids, lettering, loop, seamless, tape, taped } from './cardboard.js'
import { createBin } from './bin.js'
import { FAMILY_HOUSE, GARAGE, LAUNDRY, STOREY } from './familyhouse.js'
import { BINDERELLA, BOXWELL, CHALK, RAGNAR, WISHY } from './familylines.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { LOOKS } from './laundry.js'
import { COLORS, Spring, box, group, lumpy, mesh, painting, toon } from './look.js'
import { melt, moving } from './melt.js'
import { createRagPile } from './rags.js'
import { sign } from './sterile.js'
import { glowing, shell } from './walls.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const none = [0, 0, 0]
const flat = { cast: false }
const at = (thing, x, y, z, turn = 0) => (thing.position.set(x, y, z), (thing.rotation.y = turn), thing)
// A bare bulb. Somebody drew a lampshade on the ceiling.
function bulb(root, x, z) {
  const halo = glowing()
  halo.position.set(x, STOREY - 0.42, z)
  halo.scale.setScalar(0.6)
  root.add(
    mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.32, 8), toon(COLORS.ink), [x, STOREY - 0.16, z]),
    mesh(new THREE.SphereGeometry(0.07, 18, 14).scale(1, 1.2, 1), new THREE.MeshBasicMaterial({ color: 0xfff6dc }), [x, STOREY - 0.42, z], none, flat), halo,
  )
}

// Ragnar's helmet: a mixing bowl and two clothespins.
function helmet() {
  const tin = toon(COLORS.chrome, { rim: 0.9 })
  const peg = toon(0xf0c48a, { rim: 0.4 })
  return [
    mesh(new THREE.SphereGeometry(0.135, 28, 12, 0, 6.3, 0, Math.PI / 2).scale(1, 0.72, 0.9), tin),
    mesh(new THREE.TorusGeometry(0.133, 0.016, 8, 32).rotateX(Math.PI / 2).scale(1, 1, 0.9), toon(0xffc21a, { rim: 0.8 }), [0, 0.008, 0]),
    ...[-1, 1].flatMap((side) => [0, 1].map((i) => mesh(box(0.022, 0.15, 0.03, 0.008), peg, [side * (0.155 + i * 0.022), 0.1, 0], [0, 0, side * (-0.55 + i * 0.16)]))),
  ]
}
// A tiara, for a ball that may or may not happen.
function tiara() {
  const gold = toon(0xffc21a, { rim: 0.9 })
  const made = group(
    mesh(new THREE.TorusGeometry(0.115, 0.012, 8, 30, Math.PI).rotateX(Math.PI / 2), gold),
    ...[-0.075, 0, 0.075].map((x) => mesh(new THREE.ConeGeometry(0.02, x ? 0.055 : 0.085, 10), gold, [x, x ? 0.027 : 0.042, Math.sqrt(0.115 ** 2 - x * x)])),
    mesh(new THREE.SphereGeometry(0.016, 12, 8), toon(0x7fd0f7, { rim: 0.9 }), [0, 0.09, 0.115]),
  )
  made.position.set(0, 0.1, 0.18)
  return [made]
}

export function createFamilyLaundry(root) {
  const home = createHousehold(root)
  const updates = []
  const add = (...things) => (root.add(...things), things[0])
  const { minX, maxX, minZ, washer, pile: pileAt, bin: binAt, line } = LAUNDRY
  const card = toon(CARD, { rim: 0.3 })
  const edge = toon(DEEP, { rim: 0.2 })
  add(shell(LAUNDRY, STOREY, {
    house: FAMILY_HOUSE, thin: ['south', 'west'],
    wall: corrugated('#ff9fb4', (g) => {
      // Socks. None of them match, and that's the pattern.
      const colors = ['#ffffff', '#ffe45c', '#7fd9f5', '#c9f5a0', '#ffd0a0']
      for (let i = 0; i < 9; i++) seamless(g, (i % 3) * 170 + 60 + (Math.floor(i / 3) % 2) * 70, Math.floor(i / 3) * 170 + 60, () => {
        g.rotate(i * 1.7)
        g.strokeStyle = colors[(i * 2) % 5]
        g.lineWidth = 30
        g.lineCap = g.lineJoin = 'round'
        g.beginPath()
        g.moveTo(0, -34)
        g.lineTo(0, 22)
        g.lineTo(32, 26)
        g.stroke()
        g.strokeStyle = colors[(i * 2 + 1) % 5]
        g.lineCap = 'butt'
        g.beginPath()
        g.moveTo(0, -30)
        g.lineTo(0, -18)
        g.stroke()
      })
    }),
    floor: corrugated('#7fd9f5', (g) => { for (let i = 0; i < 16; i++) if ((i + Math.floor(i / 4)) % 2) (g.fillStyle = '#ffffff', g.fillRect((i % 4) * 128, Math.floor(i / 4) * 128, 128, 128)) }, 'rgba(20, 60, 120, .06)'),
    tile: 1.6, ceiling: 0xfff0f4, board: 0x2bbfb3, rail: 0xffffff, post: 0x2bbfb3,
  }))
  bulb(root, 4.5, -4)

  // --- Wishy Washy: a tub, a crank, and no idea ---
  {
    const front = 0.36
    const blue = toon(0x37b6ff, { rim: 0.6 })
    const look = [...eyes(0.1, 0x37b6ff, [[-0.13, 0.84, front - 0.02], [0.15, 0.87, front - 0.02]])]
    const lips = mouth(0.042, [0.01, 0.7, front + 0.02])
    const suds = toon(0xf6fbff, { rim: 0.6 })
    const spin = group(...Array.from({ length: 10 }, (_, i) => mesh(new THREE.SphereGeometry(0.036 + (i % 3) * 0.012, 14, 10).scale(1, 1, 0.4), suds, [Math.cos(i * 0.63) * 0.11, Math.sin(i * 0.63) * 0.11, 0], none, flat)), mesh(new THREE.CapsuleGeometry(0.03, 0.11, 5, 12).scale(1, 1, 0.4), toon(SODA), [0, 0, 0.01], [0, 0, 0.7], flat))
    spin.position.set(0, 0.36, front + 0.035)
    const crank = group(mesh(new THREE.TorusGeometry(0.13, 0.018, 8, 26), toon(SODA, { rim: 0.5 })), mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 8), card), mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.09, 10).rotateX(Math.PI / 2), toon(LEMON), [0, 0.13, 0.04]))
    crank.position.set(0.43, 0.6, 0)
    crank.rotation.y = Math.PI / 2
    const dial = painting(256, 100, (g) => {
      g.fillStyle = '#fffaf0'
      g.fillRect(0, 0, 256, 100)
      lettering(g, 'HOT? COLD? BOTH?', 128, 62, 36, '#2b1745', 0, 236)
    })
    const body = group(
      mesh(lumpy(new THREE.CylinderGeometry(0.42, 0.37, 0.92, 40), 0.004, 9), blue, [0, 0.5, 0]), ...[0.16, 0.9].map((y) => mesh(new THREE.TorusGeometry(0.4 + (y - 0.16) * 0.03, 0.022, 8, 44).rotateX(Math.PI / 2), toon(COLORS.chrome, { rim: 0.8 }), [0, y, 0])),
      mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 34).rotateX(Math.PI / 2), toon(0x2b3f63, { rim: 0 }), [0, 0.36, front]), mesh(new THREE.TorusGeometry(0.2, 0.032, 10, 36), toon(COLORS.chrome, { rim: 0.8 }), [0, 0.36, front + 0.03]),
      mesh(new THREE.PlaneGeometry(0.3, 0.115), toon(0xffffff, { map: dial, rim: 0 }), [0, 1.02, 0.385], [-0.12, 0, 0.04], flat), mesh(box(0.36, 0.15, 0.04, 0.012), card, [0, 1.02, 0.36], [-0.12, 0, 0.04]),
      ...[-1, 1].map((side) => mesh(box(0.09, 0.08, 0.3, 0.02), edge, [side * 0.24, 0.04, 0])), spin, crank, ...look, lips,
    )
    let churn = 0
    home.add({
      who: WISHY, body: at(body, washer.x, 0, washer.z), look, say: [lips], bounce: 240, center: V(washer.x, 0.6, washer.z + 0.15), radius: 0.44,
      top: 1.5, cleans: ['rag'], mouth: V(washer.x, 0.4, washer.z + 0.45),
      take(world, seconds) {
        churn = seconds
        look.forEach((eye) => eye.kick(9 - Math.random() * 18, 9))
        world.particles.bubbles(V(washer.x, 0.5, washer.z + 0.5), 24, 1)
      },
      onPoke(world) {
        churn = 1.6
        world.sound.tumble()
        world.particles.bubbles(V(washer.x, 1.1, washer.z + 0.2), 14, 0.7)
      },
      onUpdate(dt, t, world) {
        churn = Math.max(0, churn - dt)
        // Left. No, right. No, left.
        const way = Math.sin(t * 0.8) > 0 ? 1 : -1
        spin.rotation.z += way * dt * (0.6 + Math.min(1, churn) * 8)
        crank.rotation.x += way * dt * Math.min(1, churn) * 8
        const shake = world.calm ? 0 : Math.min(1, churn)
        body.rotation.z = Math.sin(t * 37) * 0.02 * shake
        body.rotation.x = Math.cos(t * 31) * 0.012 * shake
      },
    })
  }

  // --- Ragnar, on a crate ---
  add(mesh(box(0.56, pileAt.top - 0.02, 0.5, 0.015, 0.004), card, [pileAt.x, pileAt.top / 2, pileAt.z]), at(taped(sign(300, 160, '#fffaf0', '#2b1745', [['VALHALLA', 56], ['(clean ones)', 40]]), 0.34, 0.18, 0.05), pileAt.x, 0.32, pileAt.z + 0.258))
  const pile = createRagPile({ who: RAGNAR, at: [pileAt.x, pileAt.top - 0.01, pileAt.z + 0.05], turn: -0.18, wears: helmet() })
  add(pile.root)

  // --- Binderella ---
  const bin = createBin({ who: BINDERELLA, at: [binAt.x, binAt.z], turn: -2.45, paint: 0xffc9de, trim: 0x7a4fd0, extras: tiara() })
  add(bin.root)

  // --- The line. Everything on it belongs to somebody shorter ---
  {
    const cord = toon(0xffffff)
    const strung = Array.from({ length: 9 }, (_, i) => {
      const [a, b] = [i, i + 1].map((n) => V(minX + 0.06 + (n * (maxX - minX - 0.12)) / 9, line.y - Math.sin((n / 9) * Math.PI) * 0.09, line.z))
      const bit = mesh(new THREE.CylinderGeometry(0.006, 0.006, a.distanceTo(b) + 0.01, 6), cord, a.clone().lerp(b, 0.5).toArray())
      bit.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())
      return bit
    })
    add(...strung)
    const wash = ['heart pants', 'shirt', 'towel', 'yellow pants'].map((name, i) => {
      const x = 3.5 + i * 0.52
      const [geometry, material] = LOOKS[name]()
      geometry.computeBoundingBox()
      const top = geometry.boundingBox.max.y
      const hung = group(mesh(geometry, material, [0, -top, 0]), ...[-0.1, 0.1].map((dx) => mesh(box(0.016, 0.07, 0.024, 0.006), toon(0xf0c48a), [dx, 0, 0])))
      hung.position.set(x, line.y - Math.sin(((x - minX) / (maxX - minX)) * Math.PI) * 0.09, line.z)
      return moving(hung)
    })
    add(...wash)
    updates.push((dt, t, world) => wash.forEach((each, i) => (each.rotation.x = world.calm ? 0 : Math.sin(t * 1.1 + i * 0.9) * 0.09)))
  }
  add(
    at(taped(sign(520, 260, '#fffaf0', '#d1286a', [['SOCK LOST?', 74], ['SO ARE WE', 64]]), 0.7, 0.35, -0.04), 4.2, 1.72, minZ + 0.012),
    at(taped(painting(300, 300, (g) => (g.fillStyle = '#fff3b8', g.fillRect(0, 0, 300, 300), crayon(g, loop(150, 130, 74), '#37b6ff', 14), crayon(g, loop(150, 130, 40), '#ffffff', 10), lettering(g, 'please stop', 150, 246, 40), lettering(g, 'feeding him gum', 150, 284, 34))), 0.36, 0.36, 0.06), maxX - 0.012, 1.6, -4.3, -Math.PI / 2),
    // Soap flakes, in a box that is somebody's uncle.
    mesh(box(0.3, 0.42, 0.2, 0.015), toon(LEMON, { rim: 0.4 }), [3.32, 0.21, minZ + 0.18], [0, 0.25, 0]), mesh(new THREE.PlaneGeometry(0.26, 0.2), toon(0xffffff, { rim: 0, map: sign(260, 200, '#ffffff', '#d1286a', [['SOAP', 64], ['FLAKES', 52]]) }), [3.345, 0.25, minZ + 0.28], [0, 0.25, 0], flat),
  )
  melt(root)
  return {
    pokeables: [...home.pokeables, pile], nooks: home.nooks, bin, pile,
    talk(speaker, open) {
      home.talk(speaker, open)
      pile.talking = speaker === RAGNAR ? open : 0
    },
    fix() {},
    update(dt, t, world) {
      home.update(dt, t, world)
      updates.forEach((update) => update(dt, t, world))
    },
  }
}

export function createFamilyGarage(root) {
  const home = createHousehold(root)
  const updates = []
  const add = (...things) => (root.add(...things), things[0])
  const { minX, maxX, minZ, car, shelf, chalk } = GARAGE
  const card = toon(CARD, { rim: 0.3 })
  const edge = toon(DEEP, { rim: 0.2 })
  // Down here, nobody bothered with paint.
  add(shell(GARAGE, STOREY, {
    house: FAMILY_HOUSE, thin: ['north', 'west'],
    wall: corrugated('#e0a86a', (g) => {
      g.globalAlpha = 0.55
      for (const [x, y, turn] of [[130, 130, -0.1], [390, 390, 0.08]]) seamless(g, x, y, () => {
        g.rotate(turn)
        lettering(g, 'THIS SIDE', 0, -10, 46, '#8a4a1c')
        lettering(g, 'UP', 0, 40, 54, '#8a4a1c')
        for (const dx of [-74, 74]) (g.fillStyle = '#8a4a1c', g.beginPath(), g.moveTo(dx, -20), g.lineTo(dx - 20, 12), g.lineTo(dx + 20, 12), g.fill(), g.fillRect(dx - 7, 10, 14, 34))
      })
      g.globalAlpha = 1
    }),
    floor: corrugated('#8a7fb5', (g) => { for (let i = 0; i < 90; i++) (g.fillStyle = i % 2 ? 'rgba(255, 255, 255, .1)' : 'rgba(40, 20, 80, .1)', g.fillRect((i * 197) % 512, (i * 331) % 512, 9, 7)) }, 'rgba(0, 0, 0, 0)'),
    tile: 1.8, ceiling: 0xf0c48a, board: 0x7a4fd0, rail: 0xffe233, post: 0xb57f47,
  }))
  bulb(root, 4.7, 0.3)

  // --- Boxwell ---
  {
    const red = toon(SODA, { rim: 0.4, grain: 0.15 })
    const [L, W] = [1.96, 1.1]
    const front = L / 2
    const look = eyes(0.13, SODA, [[-0.3, 0.62, front + 0.03], [0.3, 0.62, front + 0.03]])
    const lips = mouth(0.06, [0, 0.4, front + 0.03])
    const plate = painting(128, 128, (g) => {
      g.fillStyle = '#ffffff'
      g.fillRect(0, 0, 128, 128)
      crayon(g, loop(64, 64, 48), '#2b1745', 12)
      crayon(g, loop(64, 64, 20), '#2b1745', 7)
      for (let i = 0; i < 5; i++) crayon(g, [[64 + Math.cos(i * 1.256) * 20, 64 + Math.sin(i * 1.256) * 20], [64 + Math.cos(i * 1.256) * 46, 64 + Math.sin(i * 1.256) * 46]], '#2b1745', 7)
    })
    const wheel = (side, z) => {
      const made = group(mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 34).rotateZ(Math.PI / 2), toon(0xffffff, { rim: 0.4 })), mesh(new THREE.CircleGeometry(0.2, 34).rotateY((side * Math.PI) / 2), toon(0xffffff, { map: plate, rim: 0 }), [side * 0.027, 0, 0], none, flat))
      made.position.set(side * (W / 2 + 0.03), 0.23, z)
      made.rotation.x = z * 2
      return made
    }
    const flame = painting(512, 160, (g) => {
      g.fillStyle = '#f4516c'
      g.fillRect(0, 0, 512, 160)
      g.fillStyle = '#ffd21f'
      g.beginPath()
      g.moveTo(512, 20)
      for (const [x, y] of [[300, 34], [350, 62], [170, 74], [260, 100], [90, 118], [512, 146]]) g.lineTo(x, y)
      g.fill()
      lettering(g, 'BOXWELL', 380, 104, 58, '#2b1745', 0, 230)
    })
    const back = flame.clone()
    back.wrapS = THREE.RepeatWrapping
    const hood = moving(group(mesh(box(W - 0.02, 0.03, 0.62, 0.01, 0.003), red, [0, 0, 0.31]), tape(0.4, [0, 0.018, 0.3], 0.3)))
    hood.children[1].rotation.set(-Math.PI / 2, 0, 0.3)
    hood.position.set(0, 0.8, front - 0.63)
    const body = group(
      mesh(box(W, 0.62, L, 0.02, 0.005), red, [0, 0.49, 0]), mesh(box(W - 0.04, 0.42, 0.95, 0.02, 0.005), card, [0, 0.98, -0.3]),
      ...[-1, 1].map((side) => mesh(new THREE.PlaneGeometry(L - 0.06, 0.52), toon(0xffffff, { map: flame, rim: 0 }), [side * (W / 2 + 0.004), 0.5, 0], [0, (side * Math.PI) / 2, 0], flat)),
      mesh(new THREE.PlaneGeometry(0.9, 0.3), new THREE.MeshBasicMaterial({ color: 0x9fe3f7 }), [0, 1, 0.181], none, flat), ...[-1, 1].map((side) => mesh(new THREE.PlaneGeometry(0.7, 0.28), new THREE.MeshBasicMaterial({ color: 0x9fe3f7 }), [side * (W / 2 - 0.016), 1, -0.3], [0, (side * Math.PI) / 2, 0], flat)),
      ...[-1, 1].flatMap((side) => [-0.62, 0.62].map((z) => wheel(side, z))),
      mesh(box(0.42, 0.12, 0.02, 0.008), toon(0xffffff, { rim: 0 }), [0, 0.24, front + 0.012]), mesh(new THREE.PlaneGeometry(0.4, 0.1), toon(0xffffff, { rim: 0, map: sign(320, 80, '#fffdf6', '#2b1745', [['VROOM 1', 50]]) }), [0, 0.24, front + 0.024], none, flat),
      mesh(new THREE.TorusGeometry(0.12, 0.018, 8, 24), toon(COLORS.ink), [0.2, 1.02, 0.02], [-0.6, 0, 0]), hood, ...look, lips,
    )
    const lid = new Spring(0, 60, 6)
    let restless = false
    home.add({
      who: BOXWELL, body: at(body, car.x, 0, car.z), center: V(car.x, 0.6, car.z + 0.65), radius: 0.6, look, say: [lips], bounce: 120, top: 1.6,
      onPoke: (world) => (world.sound.boing(), world.particles.dust(V(car.x, 0.3, car.z - 1), V(0, 0.4, -1), 5)),
      hides: { id: 'in Boxwell', words: 'look under the hood', radius: 0.3, center: V(car.x - 0.38, 0.86, car.z + 0.72), from: V(car.x - 0.3, 0.95, car.z + 0.7), open: () => (lid.speed = 7), restless: (is) => (restless = is) },
      onUpdate(dt, t) {
        hood.rotation.x = -Math.max(0, Math.min(1.1, lid.update(dt))) - (restless ? Math.max(0, Math.sin(t * 4.2)) ** 9 * 0.06 : 0)
      },
    })
  }

  // --- The dream, in chalk. Actual size ---
  {
    const [w, d] = [2.1, 1.5]
    const art = painting(840, 600, (g) => {
      g.clearRect(0, 0, 840, 600)
      crayon(g, [[60, 400], [80, 300], [220, 262], [330, 160], [540, 160], [650, 262], [770, 292], [790, 400], [60, 400]], '#ffffff', 13)
      crayon(g, [[250, 262], [346, 184], [430, 184], [430, 262], [250, 262]], '#8ff0ff', 9)
      crayon(g, [[456, 262], [456, 184], [530, 184], [618, 262], [456, 262]], '#8ff0ff', 9)
      for (const x of [220, 636]) (crayon(g, loop(x, 402, 66), '#ffffff', 13), crayon(g, loop(x, 402, 28), '#ffe45c', 9))
      for (const y of [220, 270, 320]) crayon(g, [[2, y], [44, y]], '#ffe45c', 9)
      lettering(g, "CLEAN'S CAR", 420, 92, 92, '#ffffff', -0.02)
      lettering(g, '(someday)', 420, 556, 66, '#ffb3d1', 0.02)
    })
    add(mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: art, transparent: true, depthWrite: false }), [chalk.x, 0.008, chalk.z], none, { cast: false, receive: false }))
    const body = group(...[-0.12, 0.12].map((x) => mesh(new THREE.CapsuleGeometry(0.03, 0.1, 6, 12).rotateZ(1.2), toon(0xffffff, { grain: 0.4 }), [x, 0.03, 0])))
    const look = eyes(0.06, 0xffffff, [[-0.08, 0.05, 0.05, -0.7], [0.08, 0.05, 0.05, -0.7]])
    const lips = mouth(0.025, [0, 0.03, 0.1])
    body.add(...look, lips)
    home.add({ who: CHALK, body: at(body, chalk.x + 0.86, 0, chalk.z + 0.5, 0.2), center: V(chalk.x + 0.86, 0.06, chalk.z + 0.5), radius: 0.3, look, say: [lips] })
  }

  // --- Soda Pop's workshop. The tools are paper, and so is the safety ---
  {
    const paints = [[SODA, 0], [LEMON, 0.22], [TURQUOISE, 0.44], [0x7a4fd0, 0.66]]
    add(
      ...[0.5, 1, 1.48].map((y) => mesh(box(0.42, 0.045, 1.36, 0.012), card, [shelf.x, y, shelf.z])), ...[-1, 1].map((side) => mesh(box(0.42, 1.5, 0.045, 0.012), edge, [shelf.x, 0.75, shelf.z + side * 0.68])),
      ...paints.flatMap(([color, dz], i) => [mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.17, 22), toon(COLORS.chrome, { rim: 0.7 }), [shelf.x, 1.11, shelf.z - 0.4 + dz * 1.2]), mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.05, 22), toon(color, { rim: 0.5 }), [shelf.x, 1.19 - (i % 2) * 0.02, shelf.z - 0.4 + dz * 1.2])]),
      ...[-0.42, -0.16, 0.12, 0.4].map((dz, i) => mesh(new THREE.TorusGeometry(0.085, 0.032, 10, 26).rotateX(Math.PI / 2), toon([0xf3dfa4, 0xd9c08a][i % 2], { rim: 0.4 }), [shelf.x, 0.56 + (i % 2) * 0.03, shelf.z + dz])),
      mesh(box(0.3, 0.2, 0.4, 0.012), toon(LEMON), [shelf.x, 0.13, shelf.z - 0.3]), mesh(box(0.3, 0.26, 0.34, 0.012), card, [shelf.x, 0.15, shelf.z + 0.3], [0, 0.12, 0]),
      at(taped(sign(600, 380, '#fffaf0', '#2b1745', [["DAD'S TOOLS", 74], ['do not lick', 58], ['do not get wet', 58]]), 0.6, 0.38, -0.03), minX + 0.012, 1.95, shelf.z, Math.PI / 2),
      at(taped(painting(420, 520, (g) => {
        g.fillStyle = '#dff6ff'
        g.fillRect(0, 0, 420, 520)
        lettering(g, 'BOXWELL 2', 210, 62, 60, '#d1286a')
        crayon(g, [[60, 260], [60, 170], [360, 170], [360, 260], [60, 260]], '#2b1745', 9)
        for (const x of [120, 300]) crayon(g, loop(x, 276, 32), '#2b1745', 9)
        lettering(g, 'same box', 210, 370, 44)
        lettering(g, 'MORE wheels', 210, 424, 44)
        lettering(g, 'budget: tape', 210, 478, 44, '#22a39f')
      }), 0.6, 0.74, 0.03), maxX - 0.012, 1.5, -0.2, -Math.PI / 2),
      at(taped(painting(420, 320, (g) => (g.fillStyle = '#fffaf0', g.fillRect(0, 0, 420, 320), kids(g, 200, 220, 220), lettering(g, 'pit crew', 210, 296, 50, '#d1286a'))), 0.5, 0.38, -0.06), maxX - 0.012, 1.7, 1.2, -Math.PI / 2),
      mesh(new THREE.TorusGeometry(0.26, 0.09, 12, 30).rotateX(Math.PI / 2), toon(COLORS.ink, { rim: 0.4 }), [6.05, 0.1, 1.95]), mesh(new THREE.TorusGeometry(0.26, 0.09, 12, 30).rotateX(Math.PI / 2), toon(COLORS.ink, { rim: 0.4 }), [6.03, 0.27, 1.97]),
    )
  }
  melt(root)
  return {
    pokeables: home.pokeables, nooks: home.nooks, talk: home.talk,
    fix() {},
    update(dt, t, world) {
      home.update(dt, t, world)
      updates.forEach((update) => update(dt, t, world))
    },
  }
}
