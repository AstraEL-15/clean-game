// Upstairs at Ms. Germaphobe's: the landing, the bedroom she sleeps on top of, and a bathroom with a sink for each hand.
import * as THREE from 'three'
import { COLORS, box, group, lumpy, mesh, painting, toon } from './look.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { BATHROOM, BEDROOM, HER_HOUSE, LANDING, UPSTAIRS } from './herhouse.js'
import { melt, moving } from './melt.js'
import { BEDATRICE, DOCTOR_QUACK, FLUSHANNA, MIRRORBELLE, NIGHTSTAN, SOAKRATES, THE_TAPS, VASILY, WARDROBERT } from './herlines.js'
import { bubbleWrap, cappedLamp, framed, plastic, sign, soapShelf } from './sterile.js'
import { porthole, shell, tiles, townView } from './walls.js'

// A room up here: its walls, and a floor everything else stands on.
function storey(root, room, look) {
  root.add(shell(room, HER_HOUSE.height, { house: HER_HOUSE, ...look }))
  const floor = group()
  floor.position.y = UPSTAIRS
  root.add(floor)
  const home = createHousehold(floor)
  const updates = []
  const add = (...things) => (floor.add(...things), things[0])
  return {
    home, updates, add,
    up: (x, y, z) => new THREE.Vector3(x, y + UPSTAIRS, z),
    hang(texture, w, h, [x, y, z], turn, tilt, edge) {
      const picture = add(framed(texture, w, h, edge))
      picture.position.set(x, y, z)
      picture.rotation.set(0, turn, tilt)
    },
    light(x, z, cap, long = 0.3) {
      const { lamp, sway } = cappedLamp(cap, long)
      lamp.position.set(x, HER_HOUSE.height, z)
      add(lamp)
      updates.push((dt, t) => sway(t + x))
    },
    done: () => (melt(root), {
      ...home,
      update(dt, t, world) {
        home.update(dt, t, world)
        updates.forEach((each) => each(dt, t, world))
      },
    }),
  }
}
const standing = (body, { x, z }, turn = 0) => {
  body.position.set(x, 0, z)
  body.rotation.y = turn
  return body
}

export function createLanding(root, paper) {
  const { add, home, up, hang, light, done } = storey(root, LANDING, {
    thin: ['north', 'south', 'west'], wall: paper, floor: tiles(['#fff8ec', '#ffc9a6'], '#f2ac80'), ceiling: 0xfff8ec, rail: COLORS.teal, post: 0xffe1c4,
  })
  const { minZ, maxZ, maxX, table } = LANDING
  const middle = (minZ + maxZ) / 2
  light(-1.6, middle, 0x8fe3cf)
  light(1.4, middle, 0xff9d7a)
  hang(sign(512, 300, '#fffdf6', '#e0345f', [['UPSTAIRS', 90], ['TAKE OFF YOUR FEET', 54]]), 0.62, 0.363, [-2.1, 1.72, minZ + 0.04], 0, -0.03, 0xffc21a)
  hang(sign(512, 300, '#e9fffa', '#12707c', [['QUIET', 100], ['THE DUST IS SLEEPING', 48]]), 0.62, 0.363, [-1.2, 1.72, maxZ - 0.04], Math.PI, 0.03, 0x8fe3cf)
  add(mesh(box(4.4, 0.02, 0.9, 0.009, 0.004), toon(0x8fe3cf, { rim: 0.4 }), [0, 0.008, middle]))

  // --- Vasily, on his little table ---
  const wood = toon(0xffc93f, { rim: 0.5 })
  const glaze = toon(0x37b6ff, { rim: 0.7 })
  const look = eyes(0.062, 0x37b6ff, [[-0.075, 1.08, 0.13], [0.075, 1.08, 0.13]])
  const lips = mouth(0.03, [0, 0.97, 0.155], 0x0b2f63)
  const petals = [COLORS.pink, 0xffd21f, 0x8c5bd6, 0xff8c33, 0xffffff]
  const flowers = petals.map((color, i) => {
    const flower = group(
      mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.4, 8), toon(0x3fae5a), [0, 0.2, 0]),
      mesh(lumpy(new THREE.SphereGeometry(0.062, 16, 12).scale(1, 1.2, 1), 0.012, 30), toon(color, { rim: 0.7 }), [0, 0.43, 0]),
    )
    flower.position.set(Math.cos(i * 1.26) * 0.035, 1.2, Math.sin(i * 1.26) * 0.035)
    flower.rotation.set(Math.sin(i * 1.26) * 0.34, 0, -Math.cos(i * 1.26) * 0.34)
    return flower
  })
  const vase = standing(group(
    mesh(box(1.1, 0.06, 0.48, 0.025, 0.005), wood, [0, 0.77, 0]),
    ...[-0.46, 0.46].flatMap((x) => [-0.17, 0.17].map((z) => mesh(new THREE.CylinderGeometry(0.026, 0.018, 0.75, 12), wood, [x, 0.375, z]))),
    mesh(new THREE.SphereGeometry(0.17, 28, 20).scale(1, 1.15, 0.92), glaze, [0, 0.99, 0]),
    mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.1, 24, 1, true), toon(0x37b6ff, { rim: 0.7, side: THREE.DoubleSide }), [0, 1.2, 0]),
    ...flowers, ...look, lips,
  ), table, -Math.PI / 2)
  home.add({
    who: VASILY, body: vase, look, say: [lips], center: up(maxX - 0.3, 1.05, table.z), radius: 0.36,
    onUpdate: (dt, t, world) => flowers.forEach((flower, i) => (flower.rotation.y = world.calm ? 0 : Math.sin(t * 1.3 + i) * 0.25)),
  })
  return done()
}

export function createBedroom(root) {
  const { add, home, updates, up, hang, light, done } = storey(root, BEDROOM, {
    thin: ['south'], windows: { west: [{ at: 1.35, up: 1.55 }] },
    wall: bubbleWrap(), floor: tiles(['#ffe3ef', '#ffc2da'], '#ffffff'), ceiling: 0xfff3fb, rail: 0x8c5bd6, post: 0xffd3e4,
  })
  const { minX, maxX, minZ, bed, nightstand, wardrobe, mirror } = BEDROOM
  root.add(porthole([minX, UPSTAIRS + 1.55, 1.35], Math.PI / 2, townView(), 0x8c5bd6))
  light(0.3, 0.9, 0xff5f93)
  const white = toon(0xffffff, { rim: 0.4 })
  const sheet = plastic()
  hang(sign(560, 340, '#fffdf6', '#8c5bd6', [['SLEEP TIGHT', 80], ['LET NOTHING BITE', 62]]), 0.86, 0.52, [0, 1.95, minZ + 0.04], 0, 0.025, 0xffc21a)
  add(mesh(new THREE.CylinderGeometry(1, 1, 0.024, 48), toon(0xb69af5, { rim: 0.4 }), [0.2, 0.01, 0.75]))

  // --- Bedatrice, never slept in ---
  {
    const frame = toon(0xb69af5, { rim: 0.5 })
    const look = eyes(0.12, 0xb69af5, [[-0.24, 1.02, -0.95], [0.24, 1.02, -0.95]])
    const lips = mouth(0.055, [0, 0.8, -0.945], 0x3a1a66)
    const wrap = bubbleWrap()
    wrap.repeat.set(2.4, 2.4)
    const body = standing(group(
      mesh(box(1.9, 0.26, 2.2, 0.08, 0.006), frame, [0, 0.21, 0]),
      mesh(box(1.9, 1.16, 0.14, 0.066, 0.008), frame, [0, 0.72, -1.02]),
      mesh(box(1.78, 0.24, 2.02, 0.09, 0.008), white, [0, 0.42, 0.05]),
      mesh(box(1.84, 0.16, 1.34, 0.07, 0.012), toon(0xffffff, { map: wrap, rim: 0.4 }), [0, 0.5, 0.4]),
      ...[-0.44, 0.44].map((x) => mesh(box(0.66, 0.17, 0.4, 0.08, 0.02), toon(COLORS.pink, { rim: 0.6 }), [x, 0.6, -0.68], [0.12, x * 0.1, 0])),
      ...[-0.44, 0.44].map((x) => mesh(box(0.7, 0.21, 0.44, 0.09, 0.02), sheet, [x, 0.605, -0.68], [0.12, x * 0.1, 0], { cast: false, receive: false })),
      ...[[-0.85, 0.95], [0.85, 0.95], [-0.85, -0.95], [0.85, -0.95]].map(([x, z]) => mesh(new THREE.SphereGeometry(0.075, 18, 12), toon(0xffc21a, { rim: 0.8 }), [x, 0.07, z])),
      ...look, lips,
    ), bed)
    home.add({ who: BEDATRICE, body, look, say: [lips], bounce: 120, center: up(bed.x, 0.8, bed.z - 0.3), radius: 0.8, onPoke: (world) => (world.sound.creak(), world.sound.pop(), world.sound.pop()) })
  }

  // --- Nightstan, her biggest fan ---
  {
    const look = eyes(0.07, 0xff8c33, [[-0.09, 0.36, 0.23], [0.09, 0.36, 0.23]])
    const lips = mouth(0.034, [0, 0.21, 0.245], 0x6b2a00)
    const bells = group(
      mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.06, 28).rotateX(Math.PI / 2), toon(COLORS.pink, { rim: 0.7 }), [0, 0.1, 0]),
      mesh(new THREE.CircleGeometry(0.068, 28), toon(0xffffff, { rim: 0, map: sign(256, 256, '#ffffff', '#2b1745', [['WASH', 78], ["O'CLOCK", 58]]) }), [0, 0.1, 0.032], [0, 0, 0], { cast: false }),
      ...[-1, 1].map((side) => mesh(new THREE.SphereGeometry(0.03, 14, 10), toon(0xffc21a, { rim: 0.8 }), [side * 0.055, 0.19, 0])),
    )
    bells.position.set(-0.08, 0.56, 0.06)
    const body = standing(group(
      mesh(box(0.48, 0.5, 0.46, 0.05, 0.006), toon(0xff8c33, { rim: 0.5 }), [0, 0.29, 0]),
      mesh(box(0.52, 0.05, 0.5, 0.022, 0.004), white, [0, 0.55, 0]),
      bells, ...look, lips,
    ), nightstand)
    let ringing = 0
    home.add({
      who: NIGHTSTAN, body, look, say: [lips], center: up(nightstand.x, 0.42, nightstand.z + 0.1), radius: 0.32,
      onPoke(world) {
        ringing = 0.9
        world.sound.rattle()
      },
      onUpdate(dt, t, world) {
        ringing = Math.max(0, ringing - dt)
        bells.rotation.z = ringing && !world.calm ? Math.sin(t * 50) * 0.16 : 0
      },
    })
  }

  // --- Wardrobert, who has one outfit, nine times ---
  {
    const wood = toon(0x4f9df0, { rim: 0.5 })
    const suit = toon(0xffd21f, { rim: 0.6 })
    const look = eyes(0.1, 0x4f9df0, [[-0.2, 1.94, 0.31], [0.2, 1.94, 0.31]])
    const lips = mouth(0.045, [0, 1.79, 0.315], 0x0b2f63)
    const suits = Array.from({ length: 7 }, (_, i) => {
      const one = group(
        mesh(lumpy(new THREE.CapsuleGeometry(0.085, 0.62, 6, 14).scale(1, 1, 1.5), 0.01, 9), suit, [0, -0.62, 0]),
        mesh(new THREE.SphereGeometry(0.085, 18, 14).scale(1, 1.1, 1.2), suit, [0, -0.17, 0]),
        mesh(new THREE.SphereGeometry(0.055, 16, 10).scale(1, 0.8, 0.5), toon(0x2b3f63, { rim: 0.9 }), [0, -0.17, 0.085]),
      )
      one.position.set(-0.66 + i * 0.22, 1.62, 0.02)
      return one
    })
    const body = standing(group(
      mesh(box(1.7, 0.4, 0.58, 0.06, 0.006), wood, [0, 1.9, 0]),
      mesh(box(1.7, 0.16, 0.58, 0.05, 0.006), wood, [0, 0.08, 0]),
      ...[-0.82, 0.82].map((x) => mesh(box(0.08, 1.7, 0.56, 0.03, 0.004), wood, [x, 0.95, 0])),
      mesh(box(1.62, 1.6, 0.05, 0.01), toon(0x24528f, { rim: 0 }), [0, 0.92, -0.25]),
      mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.6, 10).rotateZ(Math.PI / 2), toon(COLORS.chrome, { rim: 0.8 }), [0, 1.64, 0.02]),
      mesh(box(1.58, 1.52, 0.02, 0.008), sheet, [0, 0.93, 0.26], [0, 0, 0], { cast: false, receive: false }),
      ...suits, ...look, lips,
    ), wardrobe, Math.PI / 2)
    let swish = 0
    home.add({
      who: WARDROBERT, body, look, say: [lips], bounce: 280, center: up(minX + 0.45, 1.35, wardrobe.z), radius: 0.7,
      onPoke(world) {
        swish = 1
        world.sound.creak()
        world.sound.fwump()
      },
      onUpdate(dt, t, world) {
        swish = Math.max(0, swish - dt * 0.6)
        suits.forEach((one, i) => (one.rotation.x = world.calm ? 0 : Math.sin(t * 7 - i * 0.6) * 0.22 * swish))
      },
    })
  }

  // --- Mirrorbelle, who only tells you what she sees ---
  {
    const glass = painting(256, 320, (g) => {
      const shine = g.createLinearGradient(0, 0, 256, 320)
      ;[[0, '#e6fbff'], [0.42, '#a8e4f7'], [0.5, '#f6feff'], [0.58, '#a8e4f7'], [1, '#7fd0f0']].forEach(([at, color]) => shine.addColorStop(at, color))
      g.fillStyle = shine
      g.fillRect(0, 0, 256, 320)
    })
    const look = eyes(0.1, 0xff5f93, [[-0.14, 1.42, 0.07], [0.14, 1.42, 0.07]])
    const lips = mouth(0.05, [0, 1.2, 0.075], 0x7a1240)
    const soaps = soapShelf(5, 1)
    soaps.position.set(0, 0.79, -0.08)
    const body = standing(group(
      mesh(box(1.3, 0.07, 0.48, 0.03, 0.004), white, [0, 0.75, 0]),
      mesh(box(1.2, 0.2, 0.42, 0.04, 0.004), toon(0xff8fb5, { rim: 0.5 }), [0, 0.62, 0]),
      ...[-0.54, 0.54].flatMap((x) => [-0.15, 0.15].map((z) => mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.54, 12), white, [x, 0.27, z]))),
      mesh(new THREE.CircleGeometry(0.4, 44).scale(1, 1.12, 1), new THREE.MeshBasicMaterial({ map: glass }), [0, 1.34, 0.02], [0, 0, 0], { cast: false }),
      mesh(new THREE.TorusGeometry(0.4, 0.045, 12, 48).scale(1, 1.12, 1), toon(0xffc21a, { rim: 0.8 }), [0, 1.34, 0.01]),
      soaps, ...look, lips,
    ), mirror, -Math.PI / 2)
    home.add({ who: MIRRORBELLE, body, look, say: [lips], center: up(maxX - 0.25, 1.3, mirror.z), radius: 0.46, onPoke: (world) => (world.sound.tick(), world.sound.pop()) })
  }

  // A plastic curtain around the bed, for when the plastic on the bed isn't enough.
  const ring = new THREE.EllipseCurve(0, 0, 1.12, 1.25).getPoints(40).map(({ x, y }) => new THREE.Vector3(x, 0, y))
  add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true), 60, 0.016, 8), toon(COLORS.chrome, { rim: 0.8 }), [bed.x, 2.5, bed.z + 0.12]))
  const drapes = [-1, 1].map((side) => add(mesh(new THREE.CylinderGeometry(1.12, 1.16, 1.9, 26, 1, true, side * 1.05 - 0.45, 0.9), sheet, [bed.x, 1.54, bed.z + 0.1], [0, 0, 0], { cast: false, receive: false })))
  updates.push((dt, t, world) => drapes.forEach((drape, i) => (drape.rotation.y = world.calm ? 0 : Math.sin(t * 0.6 + i * 2) * 0.03)))
  return done()
}

export function createBathroom(root) {
  const { add, home, updates, up, hang, light, done } = storey(root, BATHROOM, {
    thin: ['north'], windows: { south: [{ at: -0.35, up: 1.65 }] },
    wall: tiles(['#c9fff0', '#9af0dc'], '#ffffff'), floor: tiles(['#ffffff', '#ffd9e8'], '#ffb3cf'), tile: 1.6, ceiling: 0xf2fffb, rail: 0xffffff, post: 0xd5fff3,
  })
  const { minX, maxZ, tub, toilet, sinks } = BATHROOM
  root.add(porthole([-0.35, UPSTAIRS + 1.65, maxZ], Math.PI, townView(), 0x37b6ff))
  light(0.8, 7.2, 0x37b6ff)
  const white = toon(0xffffff, { rim: 0.5 })
  const chrome = toon(COLORS.chrome, { rim: 0.8 })
  const gold = toon(0xffc21a, { rim: 0.8 })
  hang(sign(560, 340, '#fffdf6', '#e0345f', [['NOW WASH', 84], ['YOUR SOAP', 84]]), 0.66, 0.4, [2.1, 1.75, BATHROOM.minZ + 0.04], 0, -0.03, 0xff5f93)
  add(mesh(lumpy(new THREE.CylinderGeometry(0.62, 0.62, 0.035, 40), 0.012, 26), toon(0x37b6ff, { rim: 0.5 }), [0.95, 0.018, 7.75]))

  // --- Soakrates and his doctor ---
  {
    const look = eyes(0.11, 0xe8f6ff, [[-0.2, 0.42, 0.63], [0.2, 0.42, 0.63]])
    const lips = mouth(0.05, [0, 0.23, 0.645], 0x23415e)
    const foam = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 16, 12), toon(0xf6fbff, { rim: 0.6 }), 46)
    const spots = Array.from({ length: 46 }, (_, i) => [((i * 0.618) % 1) * 2.04 - 1.02, 0.5 + (i % 5) * 0.028, ((i * 0.381) % 1) * 0.9 - 0.45, 0.7 + ((i * 7) % 10) * 0.07])
    const at = new THREE.Matrix4()
    spots.forEach(([x, y, z, size], i) => foam.setMatrixAt(i, at.makeScale(size, size * 0.8, size).setPosition(x, y, z)))
    foam.castShadow = foam.receiveShadow = true
    const beard = [-0.12, -0.04, 0.04, 0.12].map((x, i) => mesh(new THREE.SphereGeometry(0.062 + (i % 3 ? 0.014 : 0), 14, 10), toon(0xf6fbff, { rim: 0.6 }), [x, 0.12 - (i % 3 ? 0.03 : 0), 0.63]))
    const body = standing(group(
      mesh(box(2.5, 0.52, 1.26, 0.2, 0.006), white, [0, 0.31, 0]),
      mesh(new THREE.TorusGeometry(0.5, 0.05, 10, 40).rotateX(Math.PI / 2).scale(2.36, 1, 1.18), white, [0, 0.56, 0]),
      mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 12), gold, [1.08, 0.78, -0.42]),
      mesh(new THREE.TorusGeometry(0.09, 0.028, 10, 18, Math.PI), gold, [0.99, 0.98, -0.42]),
      foam, ...beard, ...look, lips,
    ), tub, -Math.PI / 2)
    home.add({ who: SOAKRATES, body, look, say: [lips], bounce: 130, center: up(tub.x - 0.35, 0.4, tub.z), radius: 0.62, onPoke: (world) => (world.sound.bloop(), world.sound.trickle(0.7)) })

    const beady = eyes(0.045, 0xffd21f, [[-0.05, 0.25, 0.075], [0.05, 0.25, 0.075]])
    const bill = mouth(0.032, [0, 0.19, 0.12], 0xff8c33, 1.5)
    const duck = group(
      mesh(new THREE.SphereGeometry(0.14, 24, 16).scale(1, 0.75, 1.25), toon(0xffd21f, { rim: 0.7 }), [0, 0.07, -0.03]),
      mesh(new THREE.SphereGeometry(0.095, 22, 16), toon(0xffd21f, { rim: 0.7 }), [0, 0.22, 0.03]),
      mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 28), white, [0, 0.29, 0.02], [1.35, 0, 0]),
      mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.012, 20).rotateX(Math.PI / 2), chrome, [0, 0.33, 0.1]),
      ...beady, bill,
    )
    duck.position.set(tub.x - 0.2, 0.62, tub.z - 0.5)
    duck.rotation.y = -Math.PI / 2 - 0.4
    home.add({
      who: DOCTOR_QUACK, body: duck, look: beady, say: [bill], center: up(tub.x - 0.2, 0.78, tub.z - 0.5), radius: 0.2,
      onPoke: (world) => world.sound.eek(),
      onUpdate: (dt, t, world) => (duck.position.y = 0.62 + (world.calm ? 0 : Math.sin(t * 1.7) * 0.014)),
    })
  }

  // --- Flushanna, with her ribbon ---
  {
    const look = eyes(0.08, 0xffffff, [[-0.11, 0.74, -0.03], [0.11, 0.74, -0.03]])
    const lips = mouth(0.038, [0, 0.6, -0.02], 0x7a1240)
    const ribbon = toon(COLORS.pink, { rim: 0.7 })
    const body = standing(group(
      mesh(box(0.52, 0.42, 0.24, 0.07, 0.005), white, [0, 0.66, -0.2]),
      mesh(box(0.56, 0.06, 0.28, 0.028, 0.004), white, [0, 0.89, -0.2]),
      mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.38, 30).scale(1, 1, 1.2), white, [0, 0.2, 0.08]),
      mesh(new THREE.CylinderGeometry(0.235, 0.225, 0.07, 34).scale(1, 1, 1.24), toon(0x9af0dc, { rim: 0.5 }), [0, 0.43, 0.09]),
      mesh(box(0.5, 0.022, 0.07, 0.01), ribbon, [0, 0.475, 0.12]),
      ...[-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.05, 0.017, 8, 20).scale(1.3, 0.8, 1), ribbon, [side * 0.062, 0.515, 0.12], [0.4, 0, side * 0.4])),
      mesh(new THREE.SphereGeometry(0.027, 14, 10), ribbon, [0, 0.505, 0.13]),
      mesh(new THREE.CapsuleGeometry(0.014, 0.06, 4, 10).rotateZ(Math.PI / 2), gold, [0.2, 0.8, -0.06]),
      ...look, lips,
    ), toilet, Math.PI)
    home.add({ who: FLUSHANNA, body, look, say: [lips], center: up(toilet.x, 0.6, toilet.z - 0.05), radius: 0.4, onPoke: (world) => (world.sound.bloop(), world.sound.sploort()) })
  }

  // --- The Taps: left hand, right hand, soap, and Gary ---
  {
    const basin = toon(0xbdf3ff, { rim: 0.4 })
    const taps = [-0.78, -0.26, 0.26, 0.78].map((x, i) => {
      const tap = group(
        mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.2, 14), i === 3 ? chrome : gold, [0, 0.1, 0]),
        mesh(new THREE.TorusGeometry(0.055, 0.022, 10, 18, Math.PI).rotateY(Math.PI / 2), i === 3 ? chrome : gold, [0, 0.2, 0.055]),
      )
      tap.position.set(x, 0.88, -0.14)
      return tap
    })
    const look = taps.flatMap((tap, i) => {
      const pair = eyes(0.045, i === 3 ? 0xb9c4d6 : 0xffc21a, [[-0.045, 0.29, 0.02], [0.045, 0.29, 0.02]])
      tap.add(...pair)
      return pair
    })
    const lips = taps.map((tap) => {
      const lip = mouth(0.02, [0, 0.2, 0.128], 0x23415e)
      tap.add(lip)
      return lip
    })
    const drops = taps.map(() => add(moving(mesh(new THREE.SphereGeometry(0.014, 10, 8).scale(1, 1.4, 1), toon(0x7fd8ff, { rim: 0.9 }), [0, 0, 0], [0, 0, 0], { cast: false }))))
    const body = standing(group(
      mesh(box(2.2, 0.16, 0.52, 0.05, 0.004), white, [0, 0.8, 0]),
      mesh(box(2.1, 0.7, 0.44, 0.05, 0.005), toon(0x22a39f, { rim: 0.4 }), [0, 0.37, -0.02]),
      ...taps.map((tap) => mesh(new THREE.SphereGeometry(0.19, 26, 10, 0, 6.3, 0, 1.57).scale(1, 0.16, 0.85), basin, [tap.position.x, 0.878, 0.06], [0, 0, 0], { cast: false })),
      ...taps, ...look.slice(8), // the eyes sit on the taps already
    ), sinks, Math.PI / 2)
    home.add({ who: THE_TAPS, body, look, say: lips, center: up(minX + 0.32, 0.98, sinks.z), radius: 0.6, onPoke: (world) => (world.sound.trickle(1), world.sound.tick()) })
    updates.push((dt, t, world) => drops.forEach((drop, i) => {
      const fall = (t * 0.55 + i * 0.27) % 1
      drop.visible = !world.calm && fall < 0.24
      drop.position.set(sinks.x - 0.02, 1.06 - 4.4 * fall * fall, sinks.z - taps[i].position.x)
    }))
  }
  return done()
}
