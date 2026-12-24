// Everybody who stands around in Muckingham all day: the hydrant, the bench, a singing fountain, a tap that never wakes up.
import * as THREE from 'three'
import { outdoors } from './daylight.js'
import { FOUNTAIN, LAMPS, POND, STANDS, TUB, WATER, ground } from './townmap.js'
import { AD_LIBBY, BENCHAMIN, BOB, BUSTER, CORKY, DRIP, HEIDI, LITTERALLY, SIGNMUND, STAN, SUDSANNE, TREEVOR } from './townlines.js'
import { COLORS, Spring, box as rounded, group, lumpy, mesh, toon } from './look.js'
import { Heap } from './stage.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { moving } from './melt.js'
import { paint } from './townhouses.js'

// There's a whole town of these, and most of it is far away: half as round is round enough.
const box = (w, h, d, radius, lump) => rounded(w, h, d, radius, lump, 2)

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const NONE = [0, 0, 0]
const WHITE = 0xffffff
const INK = 0x3a2360
const tube = (top, bottom, tall, sides = 24) => new THREE.CylinderGeometry(top, bottom, tall, sides)
const ball = (r, x = 1, y = 1, z = 1) => new THREE.SphereGeometry(r, 24, 16).scale(x, y, z)
const ring = (r, thick, arc) => new THREE.TorusGeometry(r, thick, 10, 30, arc)

// root: what they all stand in. words: from createWords().
export function createStreetfolk(root, words) {
  const home = createHousehold(root)
  // Somebody on their spot. up: how high their face is.
  const stand = (id, who, body, { up, radius, turn = STANDS[id].turn ?? 0, ...more }) => {
    const { x, z } = STANDS[id]
    const y = ground(x, z)
    body.position.set(x, y, z)
    body.rotation.y = turn
    home.add({ who, body, id, center: V(x, y + up, z), radius, top: y + up + 0.7, ...more })
    return body
  }

  // --- Litterally. For nine days somebody was in him ---
  {
    const lid = moving(group(mesh(ball(0.33, 1, 0.5, 1), paint(0x37b45e), [0, 0, 0.3]), mesh(tube(0.35, 0.35, 0.05), paint(0x1f7f45), [0, 0, 0.3]), ...eyes(0.09, 0x37b45e, [[-0.11, 0.17, 0.52], [0.11, 0.17, 0.52]])))
    lid.position.set(0, 0.86, -0.3)
    const look = lid.children.filter((part) => part.radius)
    const lips = mouth(0.07, [0, 0.62, 0.31])
    const flap = new Spring(0, 190, 8)
    const body = group(mesh(tube(0.33, 0.27, 0.82), paint(0x37b45e), [0, 0.43, 0]), ...[0.2, 0.42].map((y) => mesh(ring(0.29 + y * 0.05, 0.018), paint(0x1f7f45), [0, y, 0], [Math.PI / 2, 0, 0])), mesh(box(0.46, 0.2, 0.02, 0.01), paint(WHITE), [0, 0.3, 0.29], [-0.06, 0, 0]), words.board(0.42, 0.17, [['LITTER', 100]], '#ffffff', '#1f7f45').translateY(0.3).translateZ(0.305).rotateX(-0.06), lid, lips)
    const bin = { rattles: 0 }
    stand('bin', LITTERALLY, body, {
      up: 0.62, radius: 0.5, turn: Math.PI, look, faces: look, say: [lips],
      onPoke: (world) => ((flap.speed = 9), world.sound.thud(0.5)),
      onUpdate(dt, t, world) {
        if (bin.rattles && !world.calm && Math.sin(t * 2.4) > 0.3) flap.speed += dt * 60 * (0.6 + Math.sin(t * 31))
        lid.rotation.x = -Math.max(0, Math.min(1.5, flap.update(dt)))
        body.rotation.z = bin.rattles && !world.calm && Math.sin(t * 2.4) > 0.3 ? Math.sin(t * 38) * 0.03 : 0
      },
    })
    home.bin = bin
    bin.body = body
  }

  // --- Heidi Drant ---
  {
    const red = paint(0xff4f5e, { rim: 0.6 })
    const cap = paint(0xffd21f)
    const lips = mouth(0.045, [0, 0.5, 0.2])
    const look = eyes(0.075, 0xff4f5e, [[-0.085, 0.66, 0.17], [0.085, 0.66, 0.17]])
    const body = group(mesh(tube(0.2, 0.22, 0.75), red, [0, 0.4, 0]), mesh(tube(0.29, 0.29, 0.09), red, [0, 0.05, 0]), mesh(ball(0.21, 1, 0.75, 1), red, [0, 0.78, 0]), mesh(tube(0.06, 0.06, 0.1, 6), cap, [0, 0.96, 0]), ...[-1, 1].map((side) => mesh(tube(0.09, 0.09, 0.2, 18), cap, [side * 0.23, 0.44, 0], [0, 0, Math.PI / 2])), ...look, lips)
    let sweat = 0
    stand('hydrant', HEIDI, body, { up: 0.55, radius: 0.42, look, faces: look, say: [lips], onPoke: (world) => ((sweat = 0.7), world.sound.squirt()), onUpdate(dt, t, world) {
      sweat = Math.max(0, sweat - dt)
      if (sweat && Math.random() < dt * 30) world.particles.mist(V(STANDS.hydrant.x, ground(STANDS.hydrant.x, STANDS.hydrant.z) + 0.46, STANDS.hydrant.z), V(STANDS.hydrant.x + 1.2, ground(STANDS.hydrant.x, STANDS.hydrant.z) + 0.3, STANDS.hydrant.z + 0.4))
      body.rotation.y = world.calm ? 0 : Math.sin(t * 7) * 0.05 // she's really holding it in
    } })
  }

  // --- Ad Libby, and what she has to hold up ---
  {
    const art = words.board(3.5, 1.75, [], '#ff2f74', '#ffffff', (g, w, h) => {
      const letters = (text, x, y, size, color, tilt = 0) => {
        g.save()
        g.translate(x, y)
        g.rotate(tilt)
        g.font = `400 ${size}px "Darumadrop One", "Comic Sans MS", sans-serif`
        g.textAlign = 'center'
        g.fillStyle = color
        g.fillText(text, 0, 0)
        g.restore()
      }
      g.fillStyle = '#ffd21f'
      for (let i = 0; i < 12; i++) (g.beginPath(), g.moveTo(66, 70), g.arc(66, 70, 220, (i * Math.PI) / 6, (i * Math.PI) / 6 + 0.26), g.fill())
      // Cleaner, as he sees himself.
      g.fillStyle = '#8fe3f5'
      g.beginPath()
      g.arc(66, 74, 40, 0, 7)
      g.fill()
      g.fillStyle = '#2b1745'
      g.fillRect(34, 56, 30, 14)
      g.fillRect(70, 56, 30, 14)
      g.fillRect(34, 58, 64, 4)
      g.fillStyle = '#ffffff'
      g.beginPath()
      g.arc(68, 84, 20, 0, Math.PI)
      g.fill()
      letters('CLEANER', 178, 44, 38, '#ffffff', -0.05)
      letters('than Clean!', 178, 74, 25, '#fff3a0', -0.05)
      letters('CALL TODAY. OR TODAY.', 178, 104, 15, '#ffffff')
      letters('100% spottless', 178, 120, 11, '#ffd0e0')
    }).translateY(2.7).translateZ(0.09)
    const look = eyes(0.17, 0x7a4fd0, [[-0.42, 3.92, 0.05], [0.42, 3.92, 0.05]])
    const lips = mouth(0.13, [0, 1.62, 0.12])
    const body = group(mesh(box(3.8, 2.05, 0.14, 0.06), paint(0x7a4fd0), [0, 2.7, 0]), art, ...[-1.2, 1.2].map((x) => mesh(box(0.18, 2.4, 0.18, 0.05), paint(0x7a4fd0), [x, 0.8, -0.02])), mesh(box(1.5, 0.42, 0.13, 0.1), paint(0x7a4fd0), [0, 1.66, 0]), mesh(box(1.7, 0.5, 0.12, 0.2), paint(0x7a4fd0), [0, 3.86, -0.02]), ...look, lips)
    stand('billboard', AD_LIBBY, body, { up: 1.9, radius: 1.25, look, faces: look, say: [lips], bounce: 140 })
  }

  // --- Stan Still ---
  {
    const lamps = [[0xff4f5e, 2.62], [0xffd21f, 2.28], [0x57d46a, 1.94]].map(([color, y]) => {
      const lit = new THREE.MeshBasicMaterial({ color })
      return { lit, on: new THREE.Color(color), off: new THREE.Color(color).multiplyScalar(0.28), part: moving(mesh(new THREE.CircleGeometry(0.12, 22), lit, [0, y, 0.192], NONE, { cast: false })) }
    })
    const look = eyes(0.09, INK, [[-0.1, 2.98, 0.12], [0.1, 2.98, 0.12]])
    const lips = mouth(0.06, [0, 1.66, 0.17])
    const body = group(mesh(tube(0.06, 0.09, 1.7, 14), paint(INK), [0, 0.8, 0]), mesh(box(0.46, 1.42, 0.36, 0.1), paint(INK), [0, 2.24, 0]), mesh(box(0.56, 0.16, 0.4, 0.07), paint(0xffd21f), [0, 2.94, 0]), ...lamps.map(({ part }) => part), ...lamps.map((_, i) => mesh(ring(0.13, 0.026, Math.PI), paint(0xffd21f), [0, 2.62 - i * 0.34, 0.2])), ...look, lips)
    let turn = 0
    stand('lights', STAN, body, { up: 1.75, radius: 0.55, turn: 0.3, look, faces: look, say: [lips], onPoke: (world) => ((turn += 1), world.sound.tick()), onUpdate(dt, t) {
      const now = Math.floor(t / 2.6 + turn) % 4
      lamps.forEach(({ lit, on, off }, i) => lit.color.copy([0, 2, 0, 1][now] === i ? on : off))
    } })
  }

  // --- Signmund ---
  {
    const look = eyes(0.085, 0xc98f55, [[-0.1, 2.48, 0.1], [0.1, 2.48, 0.1]])
    const lips = mouth(0.05, [0, 2.28, 0.14])
    const arm = (lines, y, turn, color, long = 1.35) => {
      const made = group(mesh(box(long, 0.3, 0.06, 0.03), paint(color), [long / 2 + 0.02, 0, 0]), mesh(new THREE.ConeGeometry(0.21, 0.24, 4).rotateZ(-Math.PI / 2).scale(1, 1, 0.2), paint(color), [long + 0.1, 0, 0]))
      for (const side of [1, -1]) {
        const text = words.board(long - 0.12, 0.25, lines, `#${new THREE.Color(color).getHexString()}`, '#2b1745')
        text.position.set(long / 2 + 0.02, 0, side * 0.036)
        text.rotation.y = side > 0 ? 0 : Math.PI
        made.add(text)
      }
      made.position.y = y
      made.rotation.y = turn
      return made
    }
    const body = group(mesh(tube(0.07, 0.09, 2.3, 12), paint(0xc98f55), [0, 1.1, 0]), mesh(lumpy(ball(0.24, 0.9, 1.1, 0.8), 0.008, 9), paint(0xc98f55), [0, 2.42, 0]), arm([['LEMON HILL', 100]], 1.95, 0.2, 0xffe233), arm([['THE FAR END', 100]], 1.6, Math.PI + 0.35, 0x8fe3cf), arm([['LOCH MESS', 100]], 1.25, Math.PI - 0.25, 0x8fd4f7, 1.2), ...look, lips)
    stand('signpost', SIGNMUND, body, { up: 2.1, radius: 0.75, turn: 0, look, faces: look, say: [lips], onPoke: (world) => world.sound.creak() })
  }

  // --- Benchamin ---
  {
    const wood = paint(COLORS.wood)
    const look = eyes(0.1, COLORS.wood, [[-0.3, 0.92, 0.0], [0.3, 0.92, 0.0]])
    const lips = mouth(0.07, [0, 0.72, -0.05])
    const body = group(...[0.0, 0.2, 0.4].map((z) => mesh(box(1.9, 0.07, 0.17, 0.03), wood, [0, 0.46, z])), ...[0.68, 0.9].map((y, i) => mesh(box(1.9, 0.18, 0.07, 0.03), wood, [0, y, -0.12 - i * 0.05], [-0.18, 0, 0])), ...[-0.78, 0.78].flatMap((x) => [mesh(box(0.08, 0.46, 0.5, 0.03), paint(0x22a39f), [x, 0.23, 0.18]), mesh(box(0.08, 0.6, 0.08, 0.03), paint(0x22a39f), [x, 0.72, -0.16], [-0.18, 0, 0])]), ...look, lips)
    stand('bench', BENCHAMIN, body, { up: 0.65, radius: 0.8, look, faces: look, say: [lips], onPoke: (world) => world.sound.creak() })
  }

  // --- Buster ---
  {
    const look = eyes(0.12, 0x37b6ff, [[-0.17, 2.72, 0.16], [0.17, 2.72, 0.16]])
    const lips = mouth(0.08, [0, 2.36, 0.12])
    const glass = paint(0xb9ecff)
    const body = group(
      mesh(box(2.6, 0.12, 1.3, 0.05), paint(0x37b6ff), [1.1, 2.2, -0.5]), mesh(box(2.4, 1.3, 0.06, 0.02), glass, [1.1, 1.35, -1.05]), ...[0, 2.2].map((x) => mesh(tube(0.05, 0.05, 2.2, 12), paint(WHITE), [x, 1.1, -1.05])), mesh(box(1.7, 0.08, 0.36, 0.03), paint(0xffd21f), [1.1, 0.5, -0.82]), ...[0.5, 1.7].map((x) => mesh(box(0.07, 0.5, 0.28, 0.02), paint(WHITE), [x, 0.25, -0.82])),
      mesh(tube(0.05, 0.06, 2.3, 12), paint(WHITE), [0, 1.15, 0]), mesh(tube(0.42, 0.42, 0.1, 34), paint(0x37b6ff), [0, 2.55, 0.02], [Math.PI / 2, 0, 0]), mesh(ring(0.42, 0.05), paint(WHITE), [0, 2.55, 0.02]), mesh(box(0.6, 0.4, 0.06, 0.03), paint(WHITE), [0, 1.8, 0.06]), words.board(0.54, 0.34, [['BUS', 96], ['maybe', 60]], '#ffffff', '#2a78d6').translateY(1.8).translateZ(0.1), ...look, lips,
    )
    stand('busstop', BUSTER, body, { up: 2.1, radius: 0.8, look, faces: look, say: [lips], onPoke: (world) => world.sound.bong() })
  }

  // --- Corky, who holds on to things. What people want done hangs on him too: see jobboard.js ---
  let corky
  {
    const wood = paint(COLORS.woodDark)
    const look = eyes(0.13, 0xc98f55, [[-0.36, 2.52, 0.12], [0.36, 2.52, 0.12]])
    const lips = mouth(0.085, [0, 0.56, 0.1])
    const note = (x, y, tilt, w, h, lines, paper, ink) => words.board(w, h, lines, paper, ink).translateX(x).translateY(y).translateZ(0.075 + (x + 1) * 0.004).rotateZ(tilt)
    const hat = (side) => mesh(box(1.55, 0.09, 0.62, 0.04), paint(0xff5f93, { rim: 0.5 }), [side * 0.7, 3.2, 0.04], [0, 0, side * -0.24])
    corky = group(
      mesh(box(2.74, 1.72, 0.1, 0.05), wood, [0, 1.55, 0]), mesh(box(2.54, 1.52, 0.05, 0.02), paint(0xe0ab6c, { grain: 0.5 }), [0, 1.55, 0.045]), ...[-1.2, 1.2].map((x) => mesh(box(0.13, 3.1, 0.13, 0.04), wood, [x, 1.5, -0.04])), mesh(box(1.2, 0.34, 0.1, 0.12), wood, [0, 2.46, 0]), mesh(box(0.8, 0.3, 0.11, 0.12), wood, [0, 0.58, 0]),
      hat(-1), hat(1), mesh(box(1.9, 0.44, 0.08, 0.06), paint(0xffd21f, { rim: 0.5 }), [0, 2.95, 0.16], [0, 0, -0.03]), words.board(1.78, 0.35, [['HELP WANTED', 100]], '#ffd21f', '#3a2360').translateY(2.95).translateZ(0.207).rotateZ(-0.03),
      note(-0.6, 1.86, 0.06, 0.8, 0.5, [['TOWN FAIR', 90], ['years ago', 50]], '#ffd98a', '#7a4fd0'), note(0.62, 1.88, -0.05, 0.76, 0.44, [['LOST: BUS', 80], ['large. blue?', 56]], '#ffffff', '#2a78d6'), note(-0.56, 1.2, -0.04, 0.8, 0.42, [['BATH NIGHT', 80], ['cancelled', 60]], '#d9f6ff', '#12707c'), note(0.6, 1.2, 0.05, 0.7, 0.48, [['WANTED:', 70], ['clean socks', 64]], '#ffe3ef', '#d1286a'),
      ...[[-0.6, 2.06], [0.62, 2.04], [-0.56, 1.36], [0.6, 1.4]].map(([x, y], i) => mesh(ball(0.028), paint([0xff4f5e, 0xffd21f, 0x37b6ff, 0x57d46a][i]), [x, y, 0.1])), ...look, lips,
    )
    stand('board', CORKY, corky, { up: 1.6, radius: 1.15, look, faces: look, say: [lips], top: ground(STANDS.board.x, STANDS.board.z) + 3.75, onPoke: (world) => world.sound.creak() })
  }

  // --- Treevor ---
  {
    const bark = paint(0xa9683d, { grain: 0.5 })
    const look = eyes(0.17, 0xa9683d, [[-0.22, 1.72, 0.42], [0.22, 1.72, 0.42]])
    const lips = mouth(0.12, [0, 1.3, 0.47])
    const body = group(mesh(lumpy(tube(0.42, 0.62, 3, 18), 0.05, 3), bark, [0, 1.4, 0]), mesh(ball(0.1, 1, 0.9, 1.7), bark, [0, 1.52, 0.5]), ...[-1, 1].map((side) => mesh(tube(0.1, 0.18, 1.5, 10), bark, [side * 0.75, 2.5, 0], [0, 0, side * -0.9])), ...[[0, 4.2, 0, 1.7], [1.35, 3.5, 0.1, 1.15], [-1.35, 3.6, -0.1, 1.2], [0.3, 5.1, 0.2, 1.1], [0, 3.6, 0.9, 1]].map(([x, y, z, r]) => mesh(lumpy(ball(r, 1, 0.9, 1), 0.07, 2.4), paint(0x3fae54, { grain: 0.3 }), [x, y, z])), ...look, lips)
    stand('tree', TREEVOR, body, { up: 1.5, radius: 0.85, turn: -1.9, look, faces: look, say: [lips], bounce: 120, onPoke(world) {
      world.sound.creak()
      const { x, z } = STANDS.tree
      for (let i = 0; i < 3; i++) world.particles.fluff(V(x + Math.random() - 0.5, ground(x, z) + 2.6, z + Math.random() - 0.5), V(0, -0.6, 0), 3)
    } })
  }

  // --- Sudsanne, the fountain. She sings ---
  {
    const { x, z } = FOUNTAIN
    const y = ground(x, z)
    const soap = paint(0xffb4d6, { rim: 0.7 })
    const stone = paint(WHITE, { rim: 0.5 })
    const look = eyes(0.17, 0xffb4d6, [[-0.22, 2.62, 0.48], [0.22, 2.62, 0.48]], { sleepy: 0.25 })
    const lips = mouth(0.14, [0, 2.22, 0.55])
    const pool = outdoors(new THREE.MeshBasicMaterial({ color: 0x8fe3f7 }), 0x6f86e0)
    const body = group(
      mesh(tube(1.75, 1.6, 0.6, 44), stone, [0, 0.3, 0]), mesh(ring(1.68, 0.14), stone, [0, 0.62, 0], [Math.PI / 2, 0, 0]), mesh(new THREE.CircleGeometry(1.6, 40).rotateX(-Math.PI / 2), pool, [0, 0.56, 0], NONE, { cast: false }),
      mesh(tube(0.34, 0.5, 1.2, 24), stone, [0, 0.9, 0]), mesh(tube(1, 0.5, 0.26, 34), stone, [0, 1.52, 0]), mesh(new THREE.CircleGeometry(0.92, 30).rotateX(-Math.PI / 2), pool, [0, 1.66, 0], NONE, { cast: false }),
      mesh(lumpy(new THREE.SphereGeometry(0.62, 26, 20).scale(1, 1.15, 0.86), 0.02, 4), soap, [0, 2.35, 0]), mesh(ball(0.44, 1.2, 0.8, 1), soap, [0, 3.02, -0.05]), mesh(ball(0.24), soap, [0.12, 3.42, -0.05]), ...[-1, 1].map((side) => mesh(tube(0.1, 0.13, 0.75, 14), soap, [side * 0.68, 2.42, 0.1], [0, 0, side * -0.85])), mesh(ball(0.06, 1, 1, 0.4), paint(0xff5f93), [-0.42, 2.38, 0.42]), mesh(ball(0.06, 1, 1, 0.4), paint(0xff5f93), [0.42, 2.38, 0.42]), ...look, lips,
    )
    body.position.set(x, y, z)
    const drops = moving(new Heap(48, new THREE.SphereGeometry(0.055, 8, 6), outdoors(new THREE.MeshBasicMaterial({ color: 0xd6f7ff }), 0x8f9cf0), { cast: false, receive: false }))
    const bubbles = moving(new Heap(16, new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: WHITE, transparent: true, opacity: 0.55, depthWrite: false }), { cast: false, receive: false }))
    root.add(drops, bubbles)
    let song = 0
    home.add({
      who: SUDSANNE, body, id: 'plaza', center: V(x, y + 1.5, z), radius: 1.9, top: y + 4.2, look, faces: look, say: [lips], bounce: 130, onPoke: (world) => ((song = 1.6), world.sound.sploort()),
      onUpdate(dt, t, world, talking) {
        song = Math.max(0, song - dt)
        body.rotation.y = Math.PI + 0.25 + (world.calm ? 0 : Math.sin(t * 0.7) * 0.14)
        const still = world.calm
        for (let i = 0; i < 48; i++) {
          const age = still ? (i * 0.37) % 1 : (t * 0.75 + i * 0.37) % 1
          const angle = (i / 48) * Math.PI * 2 * 5
          const far = 0.95 + age * 0.55
          drops.put(i, x + Math.cos(angle) * far, y + 1.62 + age * 0.35 - age * age * 1.4, z + Math.sin(angle) * far, 0.7 + (i % 3) * 0.25)
        }
        for (let i = 0; i < 16; i++) {
          const age = still ? i / 16 : (t * 0.1 * (song ? 3 : 1) + i / 16) % 1
          bubbles.put(i, x + Math.sin(i * 2.4 + age * 6) * (0.4 + age), y + 3.6 + age * 5.5, z + Math.cos(i * 1.7 + age * 5) * (0.4 + age), (0.07 + (i % 4) * 0.05 + talking * 0.04) * Math.min(1, age * 8) * Math.min(1, (1 - age) * 7))
        }
      },
    })
  }

  // --- Drip van Winkle, the tap. And Bob, underneath ---
  const pond = { drop: 9, bob: null } // bob: where he is right now, because he doesn't look where he's going
  {
    const chrome = paint(0xc3d6e6, { rim: 0.9 })
    const [px, pz] = [POND.x, POND.z]
    const wall = V(px - 13.6, TUB.rim - 4.2, pz + 1.5)
    const bend = new THREE.CatmullRomCurve3([wall, V(px - 9, TUB.rim - 2.6, pz + 1), V(px - 3.6, TUB.rim - 3.4, pz + 0.2), V(px - 0.3, TUB.rim - 6.6, pz), V(px, TUB.rim - 9.4, pz)])
    const look = eyes(0.72, 0xc3d6e6, [[0, 0, 0], [0, 0, 0]], { sleepy: 0.72 })
    const nose = V(px - 0.2, TUB.rim - 5.5, pz)
    look[0].position.set(nose.x + 1, nose.y + 0.6, nose.z - 0.95)
    look[1].position.set(nose.x + 1, nose.y + 0.6, nose.z + 0.95)
    look.forEach((eye) => (eye.rotation.set(0.35, Math.PI / 2, 0, 'YXZ')))
    const lips = mouth(0.3, [nose.x + 1.35, nose.y - 0.9, nose.z])
    lips.rotation.y = Math.PI / 2
    const night = group(mesh(new THREE.ConeGeometry(1.7, 3.4, 26), paint(0x7a4fd0), [0, 1.4, 0]), mesh(ring(1.55, 0.36), paint(WHITE), [0, -0.1, 0], [Math.PI / 2, 0, 0]), mesh(ball(0.5), paint(WHITE), [0, 3.2, 0]))
    night.position.set(px - 1.6, TUB.rim - 3.4, pz)
    night.rotation.z = 0.5
    const handle = (z, color) => group(mesh(tube(0.7, 0.8, 1.8), chrome, [0, 0.9, 0]), mesh(box(3.4, 0.7, 0.7, 0.3), paint(WHITE), [0, 2, 0]), mesh(box(0.7, 0.7, 3.4, 0.3), paint(WHITE), [0, 2, 0]), mesh(ball(0.55, 1, 0.7, 1), paint(color), [0, 2.35, 0])).translateX(px - 11.6).translateY(TUB.rim + 0.4).translateZ(z)
    const body = group(mesh(new THREE.TubeGeometry(bend, 34, 1.35, 22), chrome), mesh(tube(1.6, 1.6, 0.9), chrome, [px, TUB.rim - 9.4, pz]), mesh(tube(1.3, 1.3, 0.1), paint(INK), [px, TUB.rim - 9.86, pz]), mesh(ball(2.1, 0.5, 1, 1), chrome, [wall.x + 0.4, wall.y, wall.z]), night, handle(pz - 4, 0x37b6ff), handle(pz + 5.6, 0xff4f5e), ...look, lips)
    const drip = moving(mesh(new THREE.SphereGeometry(0.42, 18, 14), outdoors(new THREE.MeshBasicMaterial({ color: 0x9fe2fa }), 0x8f9cf0), NONE, NONE, { cast: false }))
    root.add(drip)
    const from = TUB.rim - 9.9
    const falls = Math.sqrt((from - WATER) / 6)
    let clock = 2
    home.add({ who: DRIP, body, id: 'tap', big: true, center: V(px, WATER + 2.6, pz), radius: 1.6, top: WATER + 4, look, faces: look, say: [lips], squash: false, onPoke: (world) => world.sound.snore(), onUpdate(dt, t, world) {
      const before = clock
      clock = (clock + dt) % 5.5
      const hang = Math.min(1, clock / 2.4)
      const gone = clock - 2.4
      drip.visible = gone < falls
      drip.scale.set(hang, hang * (1 + (gone > 0 ? 0.35 : hang * 0.3)), hang)
      drip.position.set(px, from - 0.1 - (gone > 0 ? 6 * gone * gone : 0), pz)
      const lands = 2.4 + falls
      pond.drop = clock > lands ? clock - lands : clock + 5.5 - lands
      if (before < lands && clock >= lands && world.near(POND, 22)) {
        world.sound.bloop()
        world.particles.bubbles(V(px, WATER + 0.1, pz), 5, 0.6)
      }
    } })
    // Bob. The rest of them are smaller, and follow.
    const yellow = paint(0xffd21f, { rim: 0.6 })
    const duck = (scale) => [[ball(1, 1, 0.72, 1.25), yellow, [0, 0.45, 0]], [ball(0.62), yellow, [0, 1.5, 0.75]], [new THREE.ConeGeometry(0.34, 0.7, 14).rotateX(-1.9), yellow, [0, 0.85, -1.25]], [ball(0.36, 1.1, 0.42, 1), paint(0xff8c33), [0, 1.38, 1.4]], ...[-1, 1].map((side) => [ball(0.55, 0.4, 0.62, 1), yellow, [side * 0.86, 0.6, -0.1]])].map(([shape, color, at]) => mesh(shape, color, at)).map((part) => (part.position.multiplyScalar(scale), part.scale.setScalar(scale), part))
    const sight = eyes(0.19, 0xffd21f, [[-0.3, 1.78, 1.2], [0.3, 1.78, 1.2]])
    const beak = mouth(0.16, [0, 1.26, 1.62], 0xc9531d)
    const bob = group(...duck(1), ...sight, beak)
    const spot = (pond.bob = V(px + 2.7, WATER + 1, pz - 2.2))
    const brood = [0, 1, 2, 3].map(() => moving(group(...duck(0.24))))
    root.add(...brood)
    home.add({ who: BOB, body: bob, id: 'pond', get center() { return spot }, radius: 1.35, get top() { return WATER + 3 }, look: sight, faces: sight, say: [beak], bounce: 110, onPoke: (world) => world.sound.quack(), onUpdate(dt, t, world) {
      const lap = (late) => {
        const a = (world.calm ? 0 : t * 0.16) - late
        return [px + Math.cos(a) * 3.7, pz + Math.sin(a) * 3.4, -a]
      }
      const [x, z, turn] = lap(0)
      bob.position.set(x, WATER - 0.08 + (world.calm ? 0 : Math.sin(t * 1.7) * 0.09), z)
      bob.rotation.set(Math.sin(t * 1.3) * 0.04, turn, Math.sin(t * 1.1) * 0.05)
      spot.set(x, WATER + 1, z)
      brood.forEach((one, i) => {
        const [bx, bz, way] = lap(0.62 + i * 0.24)
        one.position.set(bx + Math.sin(i * 9) * 0.2, WATER - 0.03 + Math.sin(t * 3 + i * 2) * 0.03, bz)
        one.rotation.set(0, way + Math.sin(t * 2 + i) * 0.15, 0)
      })
    } })
  }

  // --- Lampposts: a showerhead each ---
  {
    const pole = new Heap(LAMPS.length, tube(0.05, 0.09, 3.6, 10).translate(0, 1.7, 0), toon(0x3a1f6b, { rim: 0.5 }))
    const arch = new Heap(LAMPS.length, ring(0.34, 0.05, Math.PI).translate(0.34, 3.5, 0), toon(0x3a1f6b, { rim: 0.5 }))
    const head = new Heap(LAMPS.length, new THREE.ConeGeometry(0.3, 0.3, 20, 1).translate(0.68, 3.4, 0), toon(COLORS.chrome, { rim: 0.8 }))
    const bulb = new Heap(LAMPS.length, ball(0.2, 1, 0.55, 1).translate(0.68, 3.24, 0), new THREE.MeshBasicMaterial({ color: 0xfff2a0 }), { cast: false, receive: false })
    LAMPS.forEach(({ x, z, turn }, i) => {
      for (const heap of [pole, arch, head, bulb]) heap.put(i, x, ground(x, z), z, 1, [0, turn - Math.PI / 2, 0]) // over the road
    })
    root.add(pole, arch, head, bulb)
  }

  return { ...home, pond, corky }
}
