// Ms. Germaphobe's hallway: the front door, the machine that hoses you down, and stairs that are still drying.
import * as THREE from 'three'
import { COLORS, Spring, box, clamp, group, lumpy, mesh, painting, toon } from './look.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { CLOCK, HALLWAY, HER_HOUSE, KNOX, MISTY, RACKEL, STAIRLENE } from './herhouse.js'
import { LOUD, cappedLamp, framed, plastic, sign } from './sterile.js'
import { shell, tiles } from './walls.js'

const { minX, maxX, minZ, maxZ } = HALLWAY
const { height } = HER_HOUSE
const middle = (minZ + maxZ) / 2

// Stripes, and very small bars of soap.
function soapyStripes() {
  const texture = painting(512, 512, (g) => {
    g.fillStyle = '#ffd2ab'
    g.fillRect(0, 0, 512, 512)
    g.fillStyle = '#ffe6cd'
    for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 64, 512)
    for (let i = 0; i < 12; i++) {
      g.save()
      g.translate((i % 4) * 128 + 96, Math.floor(i / 4) * 171 + ((i % 4) % 2 ? 128 : 48))
      g.rotate(Math.sin(i * 5) * 0.5)
      g.fillStyle = '#fffaf2'
      g.beginPath()
      g.roundRect(-21, -13, 42, 26, 11)
      g.fill()
      g.fillStyle = '#ff9d7a'
      g.beginPath()
      g.roundRect(-11, -4, 22, 5, 2)
      g.fill()
      g.restore()
    }
  })
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}

// Where you may put your feet.
const footprints = () => painting(1024, 256, (g) => {
  g.fillStyle = '#22a39f'
  for (let i = 0; i < 9; i++) {
    g.save()
    g.translate(970 - i * 112, i % 2 ? 84 : 172)
    g.rotate(-Math.PI / 2 + (i % 2 ? 0.12 : -0.12))
    g.beginPath()
    g.ellipse(0, -14, 21, 31, 0, 0, 7)
    g.ellipse(0, 34, 16, 18, 0, 0, 7)
    g.fill()
    g.restore()
  }
})

export function createHallway(root) {
  const home = createHousehold(root)
  const updates = []
  const add = (...things) => (root.add(...things), things[0])
  const teal = toon(COLORS.teal, { rim: 0.5 })
  const white = toon(0xffffff, { rim: 0.4 })
  const gold = toon(0xffc21a, { rim: 0.8 })

  const { from, to } = HALLWAY.stairs
  add(shell(HALLWAY, height, {
    house: HER_HOUSE, thin: ['north', 'south'], gaps: { west: [{ at: (from + to) / 2, width: to - from, height: 2.5 }] },
    wall: soapyStripes(), floor: tiles(['#fff8ec', '#ffc9a6'], '#f2ac80'), ceiling: 0xfff8ec, rail: COLORS.teal, post: 0xffe1c4,
  }))
  add(mesh(new THREE.PlaneGeometry(1.5, 0.375), new THREE.MeshBasicMaterial({ map: footprints(), transparent: true, opacity: 0.75, depthWrite: false }), [1.35, 0.006, middle - 0.12], [-Math.PI / 2, 0, 0], { cast: false, receive: false }))
  for (const [x, cap] of [[0.7, 0xff9d7a], [-1.9, 0x8fe3cf]]) {
    const { lamp, sway } = cappedLamp(cap, 0.24)
    lamp.position.set(x, height, middle)
    add(lamp)
    updates.push((dt, t) => sway(t + x))
  }

  const hang = (texture, w, h, [x, y, z], turn, tilt, edge) => {
    const picture = add(framed(texture, w, h, edge))
    picture.position.set(x, y, z)
    picture.rotation.set(0, turn, tilt)
  }
  hang(sign(512, 300, '#e9fffa', '#12707c', [['YOU ARE HERE', 70], ['WHY?', 100]]), 0.62, 0.363, [-1.95, 1.72, minZ + 0.04], 0, 0.03, 0xff9d7a)
  // The family. She's very proud of her hands.
  const hands = (washed) => painting(256, 320, (g) => {
    g.fillStyle = washed ? '#8fe3cf' : '#c9b38c'
    g.fillRect(0, 0, 256, 320)
    g.fillStyle = washed ? '#fffdf6' : '#a8763f'
    g.strokeStyle = '#2b1745'
    g.lineWidth = 7
    g.lineCap = g.lineJoin = 'round'
    g.beginPath()
    for (const [x, y, w, h] of [[72, 92, 26, 90], [104, 70, 26, 110], [136, 78, 26, 104], [168, 104, 26, 80]]) g.roundRect(x, y, w, h, 13)
    g.roundRect(72, 150, 122, 92, 34)
    g.stroke()
    g.fill()
    if (washed) {
      g.fillStyle = '#ffd21f'
      for (const [x, y, r] of [[46, 70, 13], [214, 82, 16], [206, 236, 11]]) {
        g.beginPath()
        for (let i = 0; i < 8; i++) g.lineTo(x + Math.cos(i * 0.785) * (i % 2 ? r * 0.35 : r), y + Math.sin(i * 0.785) * (i % 2 ? r * 0.35 : r))
        g.fill()
      }
    }
    g.fillStyle = '#2b1745'
    g.textAlign = 'center'
    g.font = `400 44px ${LOUD}`
    g.fillText(washed ? 'AFTER' : 'BEFORE', 128, 296)
  })
  hang(hands(false), 0.34, 0.425, [-1.35, 1.8, maxZ - 0.04], Math.PI, -0.03, 0xffc21a)
  hang(hands(true), 0.34, 0.425, [0.3, 1.8, maxZ - 0.04], Math.PI, 0.02, 0xffc21a)

  // --- Knox, the front door. You are not supposed to touch him ---
  {
    const slab = group(
      mesh(box(1, 2.1, 0.08, 0.05, 0.01), toon(0xe0345f, { rim: 0.4 }), [0, 1.05, 0]),
      mesh(box(0.7, 0.62, 0.05, 0.05, 0.008), toon(0xff6f8f), [0, 0.5, 0.035]),
      mesh(new THREE.SphereGeometry(0.055, 18, 14), gold, [0.38, 1.02, 0.09]),
      mesh(box(0.5, 0.34, 0.02, 0.009), white, [0, 0.98, 0.05], [0, 0, 0.05]),
      mesh(new THREE.PlaneGeometry(0.46, 0.31), toon(0xffffff, { rim: 0, map: sign(512, 346, '#2b1745', '#ffffff', [['DO NOT', 96], ['TOUCH', 96]]) }), [0, 0.98, 0.0612], [0, 0, 0.05], { cast: false }),
      ...[-0.5, 0, 0.5].map((lean) => mesh(new THREE.CapsuleGeometry(0.018, 0.05, 4, 10), toon(0xffd21f, { rim: 0.6 }), [0.38 + Math.sin(lean) * 0.07, 1.02 + Math.cos(lean) * 0.07, 0.1], [0, 0, -lean])),
      // Two rows of chains, for company.
      ...[1.32, 1.96].flatMap((y) => Array.from({ length: 7 }, (_, i) => mesh(new THREE.TorusGeometry(0.034, 0.011, 6, 14), toon(COLORS.chrome, { rim: 0.7 }), [-0.36 + i * 0.12, y - Math.sin((i / 6) * Math.PI) * 0.04, 0.07], [i % 2 ? 1.2 : 0, 0, 0.3]))),
    )
    const look = eyes(0.115, 0xe0345f, [[0, 1.66, 0.04]]) // it's a peephole
    const lips = mouth(0.05, [0, 1.44, 0.045], 0x5a0a24, 1.9)
    slab.add(...look, lips)
    slab.position.set(maxX - 0.03, 0, middle)
    slab.rotation.y = -Math.PI / 2
    home.add({ who: KNOX, body: slab, look, say: [lips], center: new THREE.Vector3(maxX - 0.1, 1.45, middle), radius: 0.45, bounce: 320, onPoke: (world) => (world.sound.thud(0.3), world.sound.rattle()) })
    add(mesh(box(0.5, 0.03, 0.9, 0.014, 0.004), teal, [maxX - 0.42, 0.012, middle]))
  }

  // --- Misty, an arch that makes you presentable ---
  const passing = { before: null, rest: 0, spraying: 0 }
  {
    const { x, wide } = HALLWAY.arch
    const candy = painting(64, 256, (g) => {
      for (let i = -1; i < 5; i++) {
        g.fillStyle = i % 2 ? '#ffffff' : '#ff7ea8'
        g.beginPath()
        g.moveTo(0, i * 64)
        g.lineTo(64, i * 64 - 40)
        g.lineTo(64, i * 64 + 24)
        g.lineTo(0, i * 64 + 64)
        g.fill()
      }
    })
    const leg = toon(0xffffff, { map: candy, rim: 0.4 })
    const deep = maxZ - minZ
    const nozzles = [-1, 1].flatMap((side) => [0.55, 1.05, 1.55].map((y) => new THREE.Vector3(0, y, side * (deep / 2 - 0.26))))
    const arch = group(
      ...[-1, 1].map((side) => mesh(box(wide, 2.2, 0.2, 0.07, 0.004), leg, [0, 1.1, side * (deep / 2 - 0.12)])),
      mesh(box(wide + 0.08, 0.5, deep - 0.02, 0.12, 0.008), toon(0x37b6ff, { rim: 0.6 }), [0, 2.37, 0]),
      ...nozzles.map((at) => mesh(new THREE.ConeGeometry(0.045, 0.09, 14), gold, at.toArray(), [Math.sign(at.z) * -Math.PI / 2, 0, 0])),
    )
    const look = []
    const say = []
    const board = sign(640, 150, '#ffffff', '#1668b0', [['HOLD STILL', 104]])
    for (const side of [-1, 1]) {
      const face = group(mesh(new THREE.PlaneGeometry(0.62, 0.145), toon(0xffffff, { rim: 0, map: board }), [0.62, 2.36, 0.002], [0, 0, 0.03], { cast: false }))
      const pair = eyes(0.13, 0x37b6ff, [[-0.17, 2.4, 0], [0.17, 2.4, 0]])
      const lips = mouth(0.06, [0, 2.2, 0.01], 0x0b3a63)
      face.add(...pair, lips)
      face.position.x = side * (wide / 2 + 0.045)
      face.rotation.y = (side * Math.PI) / 2
      look.push(...pair)
      say.push(lips)
      arch.add(face)
    }
    arch.position.set(x, 0, middle)
    const spots = nozzles.map((at) => at.clone().add(arch.position))
    const spray = (world) => {
      passing.spraying = world.calm ? 0.25 : 0.7
      world.sound.spritz()
      look.forEach((eye) => eye.kick(0, -9))
      for (const at of spots) world.particles.mist(at, new THREE.Vector3(x, at.y - 0.15, middle + Math.sign(at.z - middle) * 0.15), world.calm ? 3 : 9)
    }
    home.add({
      who: MISTY, body: arch, look, say, bounce: 260, center: new THREE.Vector3(x, 2.3, middle), radius: 0.42, onPoke: spray,
      onUpdate(dt, t, world) {
        if (passing.spraying <= 0) return
        passing.spraying -= dt
        for (const at of spots) if (Math.random() < dt * 11) world.particles.bubbles(at, 1, 0.8)
      },
    })
    passing.x = x
    passing.spray = spray
  }

  // --- A grandfather clock with soap on a rope ---
  {
    const { x, z } = HALLWAY.clock
    const wood = toon(0x9a5bd0, { rim: 0.5 })
    const dark = toon(0x5c2f8f, { rim: 0.3 })
    const dial = painting(256, 256, (g) => {
      g.fillStyle = '#fffaf0'
      g.fillRect(0, 0, 256, 256)
      g.strokeStyle = '#2b1745'
      g.lineCap = 'round'
      for (let i = 0; i < 12; i++) {
        g.lineWidth = i % 3 ? 6 : 13
        g.beginPath()
        g.moveTo(128 + Math.cos(i * 0.5236) * 98, 128 + Math.sin(i * 0.5236) * 98)
        g.lineTo(128 + Math.cos(i * 0.5236) * 112, 128 + Math.sin(i * 0.5236) * 112)
        g.stroke()
      }
    })
    const door = group(
      ...[[-0.15, 0.42, 0.045, 0.9], [0.15, 0.42, 0.045, 0.9]].map(([a, b, w, h]) => mesh(box(w, h, 0.03, 0.012), wood, [a + 0.17, b, 0])),
      ...[-0.02, 0.86].map((y) => mesh(box(0.345, 0.05, 0.03, 0.012), wood, [0.17, y, 0])),
      mesh(new THREE.PlaneGeometry(0.28, 0.86), plastic(), [0.17, 0.42, 0], [0, 0, 0], { cast: false, receive: false }),
      mesh(new THREE.SphereGeometry(0.018, 12, 8), gold, [0.315, 0.42, 0.025]),
    )
    door.position.set(-0.17, 0.42, 0.175)
    const pendulum = group(
      mesh(new THREE.CapsuleGeometry(0.008, 0.52, 3, 8), toon(0xffe6c7), [0, -0.27, 0]),
      mesh(box(0.15, 0.19, 0.06, 0.05, 0.004), toon(0x8fe3cf, { rim: 0.7 }), [0, -0.6, 0]),
    )
    pendulum.position.set(0, 1.3, 0.06)
    // The hands of the clock make a very fine mustache.
    const hands = [-1, 1].map((side) => mesh(new THREE.CapsuleGeometry(0.018, side < 0 ? 0.1 : 0.14, 4, 10).translate(0, side < 0 ? 0.065 : 0.085, 0), toon(COLORS.ink), [0, 1.565, 0.205], [0, 0, side * -1.85], { cast: false }))
    const look = eyes(0.062, 0xfff0d8, [[-0.075, 1.65, 0.165], [0.075, 1.65, 0.165]])
    const lips = mouth(0.03, [0, 1.485, 0.19], 0x5a1238)
    const clock = group(
      mesh(box(0.54, 0.34, 0.4, 0.05, 0.006), wood, [0, 0.2, 0]),
      mesh(box(0.42, 1.02, 0.04, 0.02), dark, [0, 0.86, -0.15]),
      ...[-1, 1].map((side) => mesh(box(0.05, 1.02, 0.34, 0.02), wood, [side * 0.195, 0.86, 0])),
      mesh(box(0.52, 0.56, 0.38, 0.09, 0.006), wood, [0, 1.58, 0]),
      mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 40).rotateX(Math.PI / 2), gold, [0, 1.58, 0.185]),
      mesh(new THREE.CircleGeometry(0.19, 40), toon(0xffffff, { map: dial, rim: 0 }), [0, 1.58, 0.197], [0, 0, 0], { cast: false }),
      ...[-1, 1].map((side) => mesh(new THREE.SphereGeometry(0.045, 16, 12), gold, [side * 0.2, 1.9, 0.08])),
      mesh(lumpy(new THREE.SphereGeometry(0.17, 26, 10, 0, 6.3, 0, 1.57).scale(1.2, 0.8, 0.9), 0.004), toon(0xffd21f, { rim: 0.5 }), [0, 1.86, 0]), // a shower cap for the dust
      door, pendulum, ...hands, ...look, lips,
    )
    clock.position.set(x, 0, z + 0.02)
    clock.rotation.y = Math.PI
    const ajar = new Spring(0, 70, 8)
    let open = 0
    let last = 0
    let nervous = false
    home.add({
      who: CLOCK, body: clock, look, say: [lips], center: new THREE.Vector3(x, 1.58, z - 0.1), radius: 0.36,
      onPoke: (world) => world.sound.bong(),
      hides: {
        id: 'in the clock', words: 'look inside the clock', center: new THREE.Vector3(...HER_HOUSE.nooks['in the clock']), radius: 0.4,
        from: new THREE.Vector3(x, 0.72, z - 0.3),
        open: () => (open = 1.8),
        restless: (on) => (nervous = on),
      },
      onUpdate(dt, t, world, talking) {
        // While there's something to hide, he ticks a little too fast.
        const beat = Math.sin(t * (nervous ? 5.2 : 3.1))
        pendulum.rotation.z = beat * (world.calm ? 0.08 : 0.2)
        if (Math.sign(beat) !== last) {
          last = Math.sign(beat)
          if (world.near(clock.position)) world.sound.tick()
        }
        open = Math.max(0, open - dt)
        ajar.target = open > 0 ? 1.9 : 0
        door.rotation.y = -clamp(ajar.update(dt), 0, 2.2)
        hands.forEach((hand, i) => (hand.rotation.z = (i ? -1 : 1) * (1.85 + talking * 0.25 * Math.sin(t * 17))))
      },
    })
  }

  // --- Rackel, a coat rack ---
  {
    const { x, z } = HALLWAY.rack
    const wood = toon(0xff8c33, { rim: 0.5 })
    const sheet = plastic()
    const look = eyes(0.07, 0xff8c33, [[-0.075, 1.52, 0.09], [0.075, 1.52, 0.09]])
    const lips = mouth(0.03, [0, 1.41, 0.1], 0x6b2a00)
    const coat = (color, side) => {
      const cloth = lumpy(new THREE.CylinderGeometry(0.07, 0.185, 0.78, 22, 5).scale(1, 1, 0.55), 0.012, 13)
      const made = group(
        mesh(cloth, toon(color, { rim: 0.6 }), [0, -0.42, 0]),
        ...[-1, 1].map((arm) => mesh(new THREE.CapsuleGeometry(0.042, 0.42, 4, 12), toon(color, { rim: 0.6 }), [arm * 0.13, -0.34, 0], [0, 0, arm * 0.2])),
        mesh(new THREE.CylinderGeometry(0.12, 0.26, 0.92, 22, 1, true), sheet, [0, -0.42, 0], [0, 0, 0], { cast: false, receive: false }),
      )
      made.position.set(side * 0.2, 1.42, 0.02)
      return made
    }
    const coats = [coat(0xffd21f, -1), coat(0x37b6ff, 1)]
    const rack = group(
      mesh(new THREE.CylinderGeometry(0.032, 0.04, 1.6, 16), wood, [0, 0.82, 0]),
      ...[0, 1, 2].map((i) => mesh(new THREE.CapsuleGeometry(0.026, 0.2, 4, 10), wood, [Math.sin(i * 2.1) * 0.12, 0.07, Math.cos(i * 2.1) * 0.12], [Math.cos(i * 2.1) * -1.1, 0, Math.sin(i * 2.1) * 1.1])),
      ...[-1, 1].map((side) => mesh(new THREE.CapsuleGeometry(0.018, 0.2, 4, 10), wood, [side * 0.12, 1.42, 0.02], [0, 0, side * -1.15])),
      mesh(lumpy(new THREE.SphereGeometry(0.13, 24, 18), 0.004), wood, [0, 1.48, 0]),
      // A hat, for the garden she doesn't go to.
      mesh(lumpy(new THREE.CylinderGeometry(0.26, 0.28, 0.022, 34), 0.008, 14), toon(0xfff0c4, { rim: 0.5 }), [0, 1.6, 0]),
      mesh(new THREE.SphereGeometry(0.135, 24, 12, 0, 6.3, 0, 1.57), toon(0xfff0c4, { rim: 0.5 }), [0, 1.6, 0]),
      mesh(new THREE.TorusGeometry(0.134, 0.016, 8, 30).rotateX(Math.PI / 2), toon(COLORS.pink), [0, 1.625, 0]),
      ...coats, ...look, lips,
    )
    rack.position.set(x, 0, z)
    rack.rotation.y = 0.25
    let swish = 0
    home.add({
      who: RACKEL, body: rack, look, say: [lips], center: new THREE.Vector3(x, 1.2, z), radius: 0.42,
      onPoke(world) {
        swish = 1
        world.sound.fwump()
      },
      onUpdate(dt, t, world, talking) {
        swish = Math.max(0, swish - dt * 0.6)
        coats.forEach((each, i) => (each.rotation.z = world.calm ? 0 : Math.sin(t * 6 + i) * 0.28 * swish + Math.sin(t * 1.3 + i) * 0.02 + talking * 0.1 * (i ? 1 : -1)))
      },
    })
  }

  // --- Stairlene, behind her rope. She'll open up one day ---
  {
    const wide = to - from
    const at = (from + to) / 2
    const carpet = toon(0x8fe3cf, { rim: 0.4 })
    const riser = toon(0xfff2e0, { rim: 0.2 })
    const [RISE, RUN, COUNT] = [0.19, 0.27, 9]
    const steps = Array.from({ length: COUNT }, (_, i) => {
      const step = group(
        mesh(box(RUN + 0.06, RISE * (i + 1), wide, 0.03), riser, [0, (RISE * (i + 1)) / 2 - 0.02, 0]),
        mesh(box(RUN + 0.08, 0.04, wide * 0.62, 0.018), carpet, [0.012, RISE * (i + 1) - 0.02, 0]),
      )
      step.position.x = -RUN * (i + 0.5) - 0.1
      return step
    })
    const face = group()
    const look = eyes(0.1, 0xfff2e0, [[-0.17, 0.665, 0], [0.17, 0.665, 0]])
    const lips = mouth(0.055, [0, 0.46, 0.0], 0x7a1240, 2.4)
    face.add(...look, lips)
    face.rotation.y = Math.PI / 2
    face.position.set(-RUN * 2 - 0.05, 0, 0)
    const flight = group(...steps, face)
    flight.position.set(minX, 0, at)
    // A dark little stairwell with a plastic curtain. Whatever is up there, it isn't dry.
    const plaster = toon(0xffcfa8, { rim: 0 })
    const long = RUN * COUNT + 0.4
    add(
      ...[from - 0.06, to + 0.06].map((z) => mesh(new THREE.BoxGeometry(long, height + 0.4, 0.12), plaster, [minX - 0.2 - long / 2 + 0.2, height / 2, z])),
      mesh(new THREE.BoxGeometry(long, 0.2, wide + 0.24), plaster, [minX - long / 2, height + 0.1, at]),
      mesh(new THREE.BoxGeometry(0.1, height, wide + 0.24), toon(0x6a4a86, { rim: 0 }), [minX - long + 0.1, height / 2, at]),
    )
    const sheet = plastic()
    const strips = Array.from({ length: 5 }, (_, i) => {
      const strip = mesh(new THREE.PlaneGeometry(wide / 4.4, 1.35, 1, 6).translate(0, -0.675, 0), sheet, [minX - RUN * 6.4, height, from + ((i + 0.5) * wide) / 5], [0, Math.PI / 2, 0], { cast: false, receive: false })
      return add(strip)
    })
    const rope = new THREE.CatmullRomCurve3([[0, 0.86, -wide / 2 + 0.03], [0, 0.7, -0.22], [0, 0.66, 0], [0, 0.7, 0.22], [0, 0.86, wide / 2 - 0.03]].map((p) => new THREE.Vector3(...p)))
    const barrier = group(
      ...[-1, 1].flatMap((side) => [
        mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.9, 14), gold, [0, 0.46, side * (wide / 2 - 0.03)]),
        mesh(new THREE.SphereGeometry(0.05, 18, 12), gold, [0, 0.93, side * (wide / 2 - 0.03)]),
        mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.03, 24), gold, [0, 0.015, side * (wide / 2 - 0.03)]),
      ]),
      mesh(new THREE.TubeGeometry(rope, 26, 0.024, 10), toon(0xe0345f, { rim: 0.6 })),
    )
    const note = group(
      mesh(box(0.52, 0.25, 0.02, 0.008), white),
      mesh(new THREE.PlaneGeometry(0.49, 0.22), toon(0xffffff, { rim: 0, map: sign(560, 252, '#ffd21f', '#2b1745', [['STAIRS', 80], ['STILL WET', 80]]) }), [0, 0, 0.0115], [0, 0, 0], { cast: false }),
    )
    note.position.set(0.04, 0.52, 0)
    note.rotation.y = Math.PI / 2
    barrier.add(note)
    barrier.position.set(minX + 0.1, 0, at)
    add(barrier)
    const sway = new Spring(0, 60, 3)
    let ripple = 9
    home.add({
      who: STAIRLENE, body: flight, look, say: [lips], center: new THREE.Vector3(minX - 0.08, 0.75, at), radius: 0.5,
      onPoke(world) {
        ripple = 0
        sway.speed = 2.4
        world.sound.rattle()
        ;[0, 1, 2, 3, 4].forEach(() => world.sound.pop())
      },
      onUpdate(dt, t, world, talking) {
        ripple += dt * 11
        // A wave goes up her, one step at a time.
        steps.forEach((step, i) => (step.position.y = world.calm ? 0 : 0.07 * Math.max(0, 1 - Math.abs(ripple - i - 0.5)) + talking * 0.02 * Math.max(0, Math.sin(t * 14 - i))))
        face.position.y = steps[2].position.y
        note.rotation.z = clamp(sway.update(dt), -0.5, 0.5)
        strips.forEach((strip, i) => (strip.rotation.x = world.calm ? 0 : Math.sin(t * 0.9 + i * 1.3) * 0.03))
      },
    })
  }

  return {
    ...home,
    // Misty gets you every time you walk under her.
    walk(dt, at, onPass, world) {
      passing.rest -= dt
      const side = Math.sign(at.x - passing.x)
      if (passing.before && side && side !== passing.before && passing.rest <= 0) {
        passing.rest = 2.5
        passing.spray(world)
        onPass()
      }
      if (side) passing.before = side
    },
    forget: () => (passing.before = null),
    update(dt, t, world) {
      home.update(dt, t, world)
      updates.forEach((update) => update(dt, t, world))
    },
  }
}
