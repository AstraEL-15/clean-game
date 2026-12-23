// The living room and the kitchen of Clean's family house. Everything was something else first.
import * as THREE from 'three'
import { CARD, CREAM, DEEP, LEMON, SODA, TURQUOISE, corrugated, crayon, curtains, cutout, kids, lettering, loop, seamless, slice, squeezer, sticks, straws, tape, taped } from './cardboard.js'
import { FAMILY_HOUSE, KITCHEN, LIVING, STOREY, UPSTAIRS } from './familyhouse.js'
import { FROSTOPHER, PANCAKES, PHIL, STOVEPHEN, TATERTOT, TELLY, UPTON, WOBERT } from './familylines.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { COLORS, Spring, box, clamp, ease, group, lumpy, mesh, painting, toon } from './look.js'
import { melt, moving, still } from './melt.js'
import { Heap } from './stage.js'
import { framed, sign } from './sterile.js'
import { glowing, shell, townView } from './walls.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const none = [0, 0, 0]
const flat = { cast: false }
const at = (thing, x, y, z, turn = 0) => (thing.position.set(x, y, z), (thing.rotation.y = turn), thing)
let view
export const outlook = () => (view ??= townView())

const photo = (paper, draw) => painting(256, 256, (g) => {
  g.fillStyle = paper
  g.fillRect(0, 0, 256, 256)
  draw(g)
})

export function createFamilyLiving(root) {
  const home = createHousehold(root)
  const updates = []
  const fixes = {}
  const add = (...things) => (root.add(...things), things[0])
  const card = toon(CARD, { rim: 0.3 })
  const edge = toon(DEEP, { rim: 0.2 })
  const yellow = toon(LEMON, { rim: 0.6 })
  const red = toon(SODA, { rim: 0.4 })
  const { minX, maxX, minZ, maxZ, tall, stairs, balcony, sofa, telly, bucket, den, lamp } = LIVING
  const slope = (z) => (UPSTAIRS * (stairs.maxZ - z)) / (stairs.maxZ - stairs.minZ)

  // --- Walls: lemons, by hand, until the paint ran out ---
  const paper = corrugated('#ffd75e', (g) => {
    for (const [x, y, r, turn] of [[90, 100, 54, 0.3], [330, 60, 38, 1.1], [220, 260, 62, 0.8], [440, 290, 46, 0.2], [80, 400, 44, 1.6], [330, 450, 56, 0.5]]) {
      seamless(g, x, y, () => (g.rotate(turn), (g.globalAlpha = 0.55), slice(g, r, '#ffbe2e', '#fff3b8', '#ffe680')))
    }
  })
  const holes = [{ at: -0.1, width: 1.2, height: 0.9, floor: 1.35 }, { at: -0.1, width: 1.2, height: 0.9, floor: 3.55 }, { at: 1.7, width: 0.9, height: 0.9, floor: 3.55 }]
  add(shell(LIVING, STOREY, {
    house: FAMILY_HOUSE, thin: ['north', 'east'], gaps: { south: holes },
    wall: paper, floor: sticks(['#f6c886', '#efb46c', '#fbdca6', '#e9a45c']), tile: 1.7, ceiling: 0xfff0b0, board: 0xf4516c, rail: 0xffffff, post: 0xf4516c,
  }))
  for (const { at: x, width, height, floor } of holes) add(cutout([x, floor + height / 2, maxZ], Math.PI, outlook(), [width, height]))
  // Right up into the squeezer.
  add(mesh(new THREE.CircleGeometry(2.25, 64).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({
    map: painting(512, 512, (g) => {
      const deep = g.createRadialGradient(256, 256, 8, 256, 256, 256)
      deep.addColorStop(0, '#fffbe0')
      deep.addColorStop(0.35, '#ffe45c')
      deep.addColorStop(0.92, '#f0b41e')
      deep.addColorStop(1, '#c98a12')
      g.fillStyle = deep
      g.fillRect(0, 0, 512, 512)
      g.translate(256, 256)
      for (let i = 0; i < 28; i++) {
        g.rotate(Math.PI / 14)
        g.fillStyle = i % 2 ? 'rgba(160, 96, 0, .2)' : 'rgba(255, 255, 255, .22)'
        g.beginPath()
        g.moveTo(0, -14)
        g.lineTo(-24, -244)
        g.lineTo(24, -244)
        g.fill()
      }
    }),
  }), [0.35, tall - 0.01, 0.4], none, { cast: false, receive: false }), mesh(new THREE.TorusGeometry(2.27, 0.07, 10, 70).rotateX(Math.PI / 2), toon(0xffffff, { rim: 0.4 }), [0.35, tall - 0.02, 0.4]))
  // The leaning side needs a little help.
  add(...[[2.785, 1.9, -1.3, 1.2], [2.785, 1.5, -1.45, 0.9], [2.785, 3.7, 1.7, 1.5], [2.785, 4.1, 1.5, 1.2]].map(([x, y, z, long], i) => {
    const strip = tape(long, [x, y, z], i % 2 ? 0.5 : -0.35, 0.09)
    strip.rotation.set(0, -Math.PI / 2, i % 2 ? 0.5 : -0.35)
    return strip
  }))

  // --- Upton Downs: thirteen drawers with ambition ---
  {
    const run = (stairs.maxZ - stairs.minZ) / 13
    const rise = UPSTAIRS / 13
    const paints = [toon(LEMON, { rim: 0.4 }), toon(TURQUOISE, { rim: 0.4 }), toon(CREAM, { rim: 0.4 }), red]
    const wide = stairs.maxX - stairs.minX - 0.06
    const drawers = Array.from({ length: 13 }, (_, i) => group(
      mesh(box(wide, 0.26, run + 0.03, 0.022, 0.003), paints[(i * 3) % 4], [0, -0.13, 0]),
      mesh(box(wide - 0.14, 0.14, 0.02, 0.008), toon(0xffffff, { rim: 0.2 }), [0, -0.112, run / 2 + 0.012]),
      mesh(new THREE.SphereGeometry(0.03, 14, 10), edge, [0, -0.11, run / 2 + 0.045]),
    ))
    drawers.forEach((drawer, i) => drawer.position.set((stairs.minX + stairs.maxX) / 2 - 0.03, rise * (i + 1), stairs.maxZ - run * (i + 0.5)))
    // The side of the stairs, down to the floor.
    const side = new THREE.Shape()
    side.moveTo(-stairs.maxZ, 0)
    side.lineTo(-stairs.minZ, 0)
    side.lineTo(-stairs.minZ, UPSTAIRS - 0.02)
    side.closePath()
    const panel = mesh(new THREE.ExtrudeGeometry(side, { depth: 0.05, bevelEnabled: false }), toon(0xffffff, { map: ((copy) => (copy.repeat.set(1 / 1.5, 1 / 1.5), copy))(corrugated('#2bbfb3', (g) => {
      for (let i = 0; i < 12; i++) crayon(g, loop((i % 4) * 128 + 60, Math.floor(i / 4) * 170 + 80, 24 + (i % 3) * 9), i % 2 ? '#8ff0e2' : '#17918a', 8)
    })), rim: 0 }), [stairs.maxX - 0.055, 0, 0], [0, Math.PI / 2, 0])
    const steps = []
    for (let i = 1; i < 13; i++) steps.push([stairs.maxX - 0.03, slope(stairs.maxZ - run * (i + 0.5)) + 0.55, stairs.maxZ - run * (i + 0.5), 0.86])
    for (let x = balcony.minX + 1.35; x < balcony.maxX - 0.1; x += 0.24) steps.push([x, UPSTAIRS + 0.44, balcony.maxZ + 0.03, 0.9])
    const [low, high] = [V(stairs.maxX - 0.03, slope(1.6) + 0.98, 1.6), V(stairs.maxX - 0.03, UPSTAIRS + 0.93, balcony.maxZ + 0.03)]
    const rail = mesh(new THREE.CapsuleGeometry(0.042, low.distanceTo(high), 6, 14), yellow, low.clone().lerp(high, 0.5).toArray())
    rail.quaternion.setFromUnitVectors(V(0, 1, 0), high.clone().sub(low).normalize())
    const floor = balcony.maxZ - balcony.minZ
    add(
      still(group(...drawers, panel, rail,
        mesh(new THREE.CapsuleGeometry(0.042, balcony.maxX - stairs.maxX, 6, 14).rotateZ(Math.PI / 2), yellow, [(balcony.maxX + stairs.maxX) / 2, UPSTAIRS + 0.93, balcony.maxZ + 0.03]),
        mesh(box(balcony.maxX - balcony.minX, 0.28, floor, 0.012, 0.002), card, [0, UPSTAIRS - 0.141, (balcony.minZ + balcony.maxZ) / 2]),
        mesh(new THREE.PlaneGeometry(balcony.maxX - balcony.minX, 0.26), toon(0xffffff, { rim: 0, map: painting(1024, 48, (g) => {
          g.fillStyle = '#e8b476'
          g.fillRect(0, 0, 1024, 48)
          g.strokeStyle = '#8f5b2b'
          g.lineWidth = 5
          g.beginPath()
          for (let x = 0; x <= 1024; x += 4) g.lineTo(x, 24 + Math.sin(x * 0.16) * 15)
          g.stroke()
        }) }), [0, UPSTAIRS - 0.141, balcony.maxZ + 0.002], none, flat),
      )),
      straws(steps),
    )
    // He lives in the post at the bottom, where the elbows go.
    const look = eyes(0.075, TURQUOISE, [[-0.07, 1.06, 0.1], [0.07, 1.06, 0.1]])
    const lips = mouth(0.034, [0, 0.93, 0.11])
    const body = group(mesh(lumpy(new THREE.CapsuleGeometry(0.105, 0.92, 8, 20), 0.006, 12), toon(TURQUOISE, { rim: 0.5 }), [0, 0.56, 0]), mesh(new THREE.SphereGeometry(0.12, 24, 16).scale(1, 0.7, 1), yellow, [0, 1.2, 0]), ...look, lips)
    home.add({ who: UPTON, body: at(body, stairs.maxX + 0.02, 0, 1.68, 0.75), center: V(stairs.maxX + 0.06, 1, 1.72), radius: 0.27, look, say: [lips], onPoke: (world) => world.sound.creak() })
  }

  // --- The den: behind the drawing, under the stairs ---
  const hatch = new Spring(0, 60, 9)
  {
    const long = balcony.maxZ - balcony.minZ
    const door = den.door
    const wall = new THREE.Shape()
    const local = (z) => -(z - (balcony.minZ + balcony.maxZ) / 2)
    wall.moveTo(-long / 2, 0)
    for (const [x, y] of [[local(door.maxZ), 0], [local(door.maxZ), 1.78], [local(door.minZ), 1.78], [local(door.minZ), 0], [long / 2, 0], [long / 2, UPSTAIRS - 0.28], [-long / 2, UPSTAIRS - 0.28]]) wall.lineTo(x, y)
    const map = paper.clone()
    map.repeat.set(1 / 1.5, 1 / 1.5)
    const planks = toon(0x8f5b2b, { grain: 0.4 })
    const rules = painting(420, 560, (g) => {
      g.fillStyle = '#fff8e2'
      g.fillRect(0, 0, 420, 560)
      lettering(g, 'CLUB RULES', 210, 74, 62, '#d1286a', -0.04)
      ;['1. WASH ANYTHING', '2. NO GROWN-UPS', '3. SHARE THE RAG', '4. BEST FRIENDS', 'FOR EVER AND EVER'].forEach((line, i) => lettering(g, line, 210, 150 + i * 56, 40, i > 2 ? '#2f7fe6' : '#2b1745', (i % 2 ? 1 : -1) * 0.02, 380))
      kids(g, 205, 530, 116)
    })
    const map2 = painting(420, 300, (g) => {
      g.fillStyle = '#dff6ff'
      g.fillRect(0, 0, 420, 300)
      lettering(g, 'OUR CAR (we take turns)', 210, 46, 34, '#2b1745')
      crayon(g, [[60, 220], [70, 150], [150, 140], [190, 90], [290, 90], [330, 140], [380, 160], [380, 220], [60, 220]], '#f4516c', 12)
      for (const x of [130, 310]) crayon(g, loop(x, 224, 34), '#2b1745', 11)
      crayon(g, [[160, 138], [195, 102], [285, 102], [312, 138], [160, 138]], '#2f7fe6', 8)
    })
    const cushion = (color, x, z, turn, y = 0.09) => mesh(lumpy(new THREE.SphereGeometry(0.27, 26, 16).scale(1, 0.36, 1), 0.012, 14), toon(color, { rim: 0.5 }), [x, y, z], [0, turn, 0])
    add(
      mesh(new THREE.ExtrudeGeometry(wall, { depth: 0.05, bevelEnabled: false }), toon(0xffffff, { map, rim: 0, grain: 0.05 }), [stairs.maxX - 0.055, 0, (balcony.minZ + balcony.maxZ) / 2], [0, Math.PI / 2, 0]),
      ...[[-2.4, -1.86, 0.4, SODA], [-2.36, -1.28, 2, 0x37b6ff]].map(([x, z, turn, color]) => cushion(color, x, z, turn)),
      at(taped(rules, 0.5, 0.67, 0.03), minX + 0.02, 1.4, -1.72, Math.PI / 2), at(taped(map2, 0.56, 0.4, -0.05), minX + 0.02, 1.25, -1.02, Math.PI / 2),
      mesh(new THREE.CircleGeometry(0.78, 36).rotateX(-Math.PI / 2).scale(0.6, 1, 1), toon(0x7a4fd0, { rim: 0 }), [-2.3, 0.006, -1.3], none, flat),
      mesh(box(0.42, 0.3, 0.34, 0.02), planks, [-2.5, 0.15, -0.35]), ...[0.08, 0.21].map((y) => mesh(box(0.44, 0.05, 0.36, 0.015), card, [-2.5, y, -0.35])),
    )
    // A bulb for every summer they had.
    const bulbs = new Heap(9, new THREE.SphereGeometry(0.036, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }), { cast: false, receive: false })
    ;[0xffd21f, 0xff5f93, 0x7fd0f7, 0x8ee06b].forEach((color, c) => { for (let i = c; i < 9; i += 4) bulbs.tint(i, color) })
    for (let i = 0; i < 9; i++) bulbs.put(i, minX + 0.07, 2.12 - Math.abs(Math.sin(i * 1.18)) * 0.17, -2.12 + i * 0.125, 1)
    add(bulbs)
    // The tin. Whatever they earned went in here.
    const tin = toon(0x37b6ff, { rim: 0.7 })
    const lid = moving(group(mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.03, 26), toon(0xffc21a, { rim: 0.7 })), mesh(new THREE.SphereGeometry(0.02, 12, 8), red, [0, 0.025, 0])))
    lid.position.set(-2.4, 0.485, -0.32)
    const label = mesh(new THREE.CylinderGeometry(0.1015, 0.1015, 0.09, 26, 1, true, -0.9 + Math.PI, 1.8), toon(0xffffff, { rim: 0, map: sign(300, 130, '#fffdf6', '#2b1745', [['CAR', 64]]) }), [-2.4, 0.39, -0.32], none, flat)
    add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.17, 26), tin, [-2.4, 0.385, -0.32]), label, lid, at(framed(photo('#c9f1ff', (g) => (kids(g, 128, 190, 170), lettering(g, 'day one', 128, 240, 36))), 0.17, 0.17, CREAM), -2.6, 0.4, -0.38, Math.PI + 0.35))
    const pop = new Spring(0, 120, 8)
    home.nooks.push({
      id: 'in the tin', who: UPTON, words: 'open the tin', radius: 0.3, from: V(-2.4, 0.62, -0.32), center: V(-2.4, 0.45, -0.32),
      ready: () => hatch.target === 1, open: () => (pop.target = 1), restless() {},
    })
    updates.push((dt) => {
      const k = clamp(pop.update(dt), 0, 1.2)
      lid.position.y = 0.485 + k * 0.03
      lid.position.x = -2.4 - k * 0.16
      lid.rotation.z = k * 0.9
    })
  }
  // The drawing. It has been hanging there for ten years, and nobody asked why it's so big.
  const poster = painting(460, 960, (g) => {
    g.fillStyle = '#fffaf0'
    g.fillRect(0, 0, 460, 960)
    crayon(g, [[20, 24], [440, 20], [444, 936], [18, 940], [20, 24]], '#d1286a', 12)
    lettering(g, 'KEEP', 230, 160, 150, '#d1286a', -0.05)
    lettering(g, 'OUT', 230, 300, 170, '#d1286a', 0.04)
    lettering(g, '(this is NOT a door)', 230, 366, 38, '#2b1745', -0.02)
    crayon(g, loop(110, 470, 42), '#ffb300', 14)
    for (let i = 0; i < 8; i++) crayon(g, [[110 + Math.cos(i * 0.785) * 56, 470 + Math.sin(i * 0.785) * 56], [110 + Math.cos(i * 0.785) * 78, 470 + Math.sin(i * 0.785) * 78]], '#ffb300', 9)
    crayon(g, [[210, 640], [210, 500], [300, 430], [390, 500], [390, 640], [210, 640]], '#8c5bd6', 12)
    kids(g, 220, 800, 260)
    crayon(g, Array.from({ length: 22 }, (_, i) => [24 + i * 20, 830 + (i % 2) * 34]), '#4fc04a', 14)
    lettering(g, 'by Clean + Smudge', 230, 912, 40, '#2f7fe6')
  })
  const flap = moving(group(
    mesh(box(0.012, 1.86, den.door.maxZ - den.door.minZ + 0.1, 0.004), toon(0xffffff, { rim: 0.2 }), [0, 0, -(den.door.maxZ - den.door.minZ) / 2]),
    mesh(new THREE.PlaneGeometry(0.85, 1.86).rotateY(Math.PI / 2), toon(0xffffff, { map: poster, rim: 0, grain: 0.05 }), [0.008, 0, -(den.door.maxZ - den.door.minZ) / 2], none, flat),
  ))
  flap.position.set(stairs.maxX + 0.012, 0.95, den.door.maxZ + 0.04)
  add(flap)
  const strips = [[0.05, 1.84, den.door.minZ + 0.02], [0.05, 0.5, den.door.minZ - 0.02], [0.05, 1.2, den.door.minZ - 0.02]].map(([, y, z]) => {
    const strip = tape(0.16, [stairs.maxX + 0.024, y, z])
    strip.rotation.set(0, Math.PI / 2, 0.3)
    return moving(strip)
  })
  add(...strips)
  updates.push((dt, t, world) => {
    const open = hatch.update(dt)
    flap.rotation.y = -open * 2.95 + (hatch.target || world.calm ? 0 : Math.max(0, Math.sin(t * 0.9)) ** 12 * -0.05) // there's a draft from behind it
    for (const strip of strips) strip.visible = !hatch.target
  })

  // --- Couch Tater ---
  {
    const skin = toon(0xc98f4e, { grain: 0.5, rim: 0.35 })
    const dark = toon(0x9c6832, { grain: 0.3 })
    const tater = (w, h, d, x, y, z, turn = 0, lump = 0.02) => mesh(lumpy(new THREE.SphereGeometry(1, 40, 26).scale(w, h, d), lump, 5), skin, [x, y, z], [0, 0, turn])
    const look = eyes(0.105, 0xc98f4e, [[-0.17, 0.8, 0.02], [0.17, 0.8, 0.02]], { sleepy: 0.35 })
    const lips = mouth(0.05, [0, 0.61, 0.04])
    const cushion = moving(mesh(box(0.56, 0.13, 0.52, 0.06, 0.008), toon(0x7ed957, { rim: 0.4 }), [-0.36, 0.43, 0.18]))
    const body = group(
      tater(0.8, 0.42, 0.24, 0, 0.7, -0.2), tater(0.78, 0.27, 0.46, 0, 0.25, 0.1), tater(0.17, 0.32, 0.42, -0.72, 0.36, 0.08, 0.1), tater(0.17, 0.32, 0.42, 0.72, 0.36, 0.08, -0.1),
      cushion, mesh(box(0.56, 0.13, 0.52, 0.06, 0.008), toon(SODA, { rim: 0.4 }), [0.32, 0.43, 0.18], [0, 0.06, 0]),
      ...[[-0.52, 0.86, 0], [0.56, 0.9, -0.02], [0.45, 0.62, 0.02], [-0.6, 0.3, 0.46], [0.3, 0.2, 0.53]].map(([x, y, z]) => mesh(new THREE.SphereGeometry(0.03, 12, 8).scale(1.3, 0.8, 0.5), dark, [x, y, z], none, flat)),
      // He has started to sprout.
      ...[[-0.36, 1.1, 0.35], [0.28, 1.12, -0.25], [0.4, 1.08, -0.6]].flatMap(([x, y, turn]) => [mesh(new THREE.CapsuleGeometry(0.014, 0.12, 4, 8), toon(0x9fcf4a), [x, y, -0.2], [0, 0, turn]), mesh(new THREE.SphereGeometry(0.045, 12, 8).scale(1, 0.45, 0.6), toon(0x6fbf3a), [x - Math.sin(turn) * 0.1, y + 0.09, -0.2], [0, 0, turn + 0.8])]),
      ...look, lips,
    )
    const lift = new Spring(0, 130, 9)
    let restless = false
    home.add({
      who: TATERTOT, body: at(body, sofa.x, 0, sofa.z, Math.PI), center: V(sofa.x, 0.72, sofa.z + 0.05), radius: 0.52, look, say: [lips], bounce: 130, top: 1.2,
      onPoke: (world) => world.sound.fwump(),
      hides: { id: 'in the sofa', words: 'feel behind the cushion', radius: 0.26, center: V(sofa.x + 0.36, 0.5, sofa.z - 0.2), from: V(sofa.x + 0.36, 0.62, sofa.z - 0.3), open: () => (lift.speed = 9), restless: (is) => (restless = is) },
      onUpdate(dt, t) {
        lift.target = 0
        const up = Math.max(0, lift.update(dt))
        cushion.position.y = 0.43 + up * 0.3 + (restless ? Math.max(0, Math.sin(t * 5)) ** 8 * 0.03 : 0)
        cushion.rotation.x = -up * 0.8
      },
    })
  }

  // --- Tellulah. Nobody could afford the part with the electricity ---
  {
    const show = (index) => painting(320, 240, (g) => {
      const colors = [['#7fd0f7', '#7ed957'], ['#ffb3d1', '#ff7eae'], ['#b69af5', '#5a2bd9']][index]
      g.fillStyle = colors[0]
      g.fillRect(0, 0, 320, 240)
      g.fillStyle = colors[1]
      g.fillRect(0, 170, 320, 70)
      g.translate(160, 130)
      if (index === 0) (slice(g, 58), lettering(g, 'PEEL-ATES!', 0, 92, 44, '#2b1745'))
      if (index === 1) (crayon(g, loop(0, 0, 52), '#ffffff', 16), lettering(g, 'THE DAILY SUDS', 0, 92, 38, '#5a1238'))
      if (index === 2) (lettering(g, 'TONIGHT:', 0, -30, 40, '#ffffff'), lettering(g, 'A WALL', 0, 34, 64, '#ffd21f'), lettering(g, '(part nine)', 0, 84, 32, '#ffffff'))
    })
    const face = [show(0), show(1), show(2)]
    const paused = painting(320, 240, (g) => {
      g.fillStyle = '#fff3d6'
      g.fillRect(0, 0, 320, 240)
      kids(g, 160, 150, 120)
      lettering(g, 'please stand by', 160, 208, 36, '#2b1745')
    })
    const glass = moving(mesh(new THREE.PlaneGeometry(0.5, 0.34), new THREE.MeshBasicMaterial({ map: paused }), [-0.06, 0.66, 0.252], none, flat))
    const look = eyes(0.07, CARD, [[-0.13, 1.01, 0.16], [0.13, 1.01, 0.16]])
    const lips = mouth(0.03, [0.285, 0.52, 0.255])
    const forks = [-1, 1].map((side) => {
      const fork = group(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 8), toon(COLORS.chrome, { rim: 0.8 }), [0, 0.18, 0]), mesh(box(0.07, 0.03, 0.012, 0.005), toon(COLORS.chrome, { rim: 0.8 }), [0, 0.37, 0]), ...[-0.027, 0, 0.027].map((x) => mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.09, 6), toon(COLORS.chrome, { rim: 0.8 }), [x, 0.42, 0])))
      fork.position.set(side * 0.08, 0.94, -0.06)
      fork.rotation.z = side * -0.5
      return fork
    })
    const body = group(
      mesh(box(0.78, 0.56, 0.48, 0.02, 0.004), card, [0, 0.67, 0]), mesh(box(0.58, 0.42, 0.02, 0.01), toon(COLORS.ink, { rim: 0.3 }), [-0.06, 0.66, 0.236]),
      glass, ...look, lips, ...forks,
      ...[0.78, 0.67].map((y) => mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 18).rotateX(Math.PI / 2), red, [0.31, y, 0.25])),
      tape(0.3, [0.24, 0.91, 0.243], -0.2), ...[-1, 1].map((side) => mesh(box(0.1, 0.4, 0.4, 0.02), edge, [side * 0.28, 0.2, 0])), mesh(box(0.7, 0.05, 0.44, 0.02), edge, [0, 0.37, 0]),
    )
    let on = false
    fixes.telly = (is) => (glass.material.map = (on = is) ? face[0] : paused)
    home.add({
      who: TELLY, body: at(body, telly.x, 0, telly.z), center: V(telly.x, 0.7, telly.z + 0.12), radius: 0.4, look, say: [lips], top: 1.45,
      onUpdate(dt, t) {
        if (on) glass.material.map = face[Math.floor(t / 6) % 3]
      },
    })
  }

  // --- Phil. He fills ---
  {
    const tin = toon(0x37b6ff, { rim: 0.6, side: THREE.DoubleSide })
    const water = moving(mesh(new THREE.CircleGeometry(0.17, 26).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x8fdcf5 }), [0, 0.25, 0], none, flat))
    const look = eyes(0.062, 0x37b6ff, [[-0.075, 0.25, 0.165], [0.075, 0.25, 0.165]])
    const lips = mouth(0.026, [0, 0.14, 0.172])
    const body = group(
      mesh(new THREE.CylinderGeometry(0.2, 0.155, 0.34, 34, 1, true), tin, [0, 0.17, 0]), mesh(new THREE.CircleGeometry(0.155, 28).rotateX(-Math.PI / 2), tin, [0, 0.01, 0]),
      mesh(new THREE.TorusGeometry(0.2, 0.014, 8, 34).rotateX(Math.PI / 2), tin, [0, 0.34, 0]), mesh(new THREE.TorusGeometry(0.2, 0.009, 8, 26, Math.PI), toon(COLORS.chrome), [0, 0.33, 0], [-1.2, 0, 0]), water, ...look, lips,
    )
    const drop = moving(mesh(new THREE.SphereGeometry(0.03, 14, 12).scale(0.8, 1.3, 0.8), new THREE.MeshBasicMaterial({ color: 0x7fd0f7 }), [bucket.x, tall, bucket.z], none, flat))
    const stain = mesh(lumpy(new THREE.CircleGeometry(0.34, 28), 0.03, 9).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd9a94e }), [bucket.x, tall - 0.02, bucket.z], none, flat)
    add(drop, stain)
    let dry = false
    let fall = 0
    const patch = [tape(0.6, [bucket.x, tall - 0.03, bucket.z], 0.7, 0.12), tape(0.6, [bucket.x, tall - 0.034, bucket.z], -0.7, 0.12)].map((strip) => (strip.rotation.set(Math.PI / 2, 0, strip.rotation.z), moving(strip)))
    add(...patch)
    fixes.roof = (is) => {
      dry = is
      drop.visible = !is
      for (const strip of patch) strip.visible = is
      for (const cloth of drapes) cloth.visible = is
    }
    home.add({
      who: PHIL, body: at(body, bucket.x, 0, bucket.z, 0.5), center: V(bucket.x, 0.22, bucket.z), radius: 0.28, look, say: [lips], top: 0.75, onPoke: (world) => world.sound.clang(),
      onUpdate(dt, t, world) {
        water.position.y = (dry ? 0.06 : 0.25) + (world.calm ? 0 : Math.sin(t * 3) * 0.004)
        if (dry) return
        // One at a time. It has been going on since the spring.
        fall += dt
        const y = fall < 1.5 ? tall - 0.03 - Math.min(1, fall) * 0.03 : tall - 4.9 * (fall - 1.5) ** 2
        drop.position.y = y
        if (y > 0.27) return
        fall = Math.random() * -0.8
        look.forEach((eye) => eye.kick(0, 6))
        if (world.near(bucket, 5)) world.sound.drip()
        world.particles.bubbles(V(bucket.x, 0.36, bucket.z), 3, 0.35)
      },
    })
  }
  const drapes = holes.map(({ at: x, width, height, floor }, i) => moving(curtains([x, floor + height / 2, maxZ], Math.PI, [width, height], [0xff8fb5, 0x2bbfb3, 0x2bbfb3][i])))
  add(...drapes)

  // --- On the walls ---
  {
    const chart = painting(200, 760, (g) => {
      g.fillStyle = '#fffaf0'
      g.fillRect(0, 0, 200, 760)
      for (let i = 0; i < 24; i++) crayon(g, [[4, 740 - i * 31], [i % 4 ? 26 : 44, 740 - i * 31]], '#2b1745', 4)
      // Two names until he was eight. Then one.
      ;[[700, 'both 2'], [600, 'both 4'], [520, 'both 6'], [460, 'both 8']].forEach(([y, text]) => (crayon(g, [[50, y], [94, y]], '#22a39f', 7), crayon(g, [[104, y - 12], [150, y - 12]], '#d1286a', 7), lettering(g, text, 118, y + 34, 28)))
      ;[[360, 'C 11'], [270, 'C 14'], [180, 'C 16']].forEach(([y, text]) => (crayon(g, [[50, y], [94, y]], '#22a39f', 7), lettering(g, text, 140, y + 10, 30, '#22a39f')))
      lettering(g, 'BIG!', 110, 60, 52, '#d1286a', -0.1)
    })
    const story = [
      [photo('#ffb3d1', (g) => { crayon(g, loop(90, 130, 40, 1.2), '#ffb300', 16); crayon(g, [[140, 80], [200, 80], [200, 190], [140, 190], [140, 80]], '#f4516c', 12); lettering(g, 'the wedding', 128, 236, 32) }), 0.36],
      [photo('#c9f1ff', (g) => { for (let i = 0; i < 12; i++) crayon(g, loop(128 + Math.sin(i * 2.4) * 60, 96 + Math.cos(i * 2.4) * 44, 22), '#ffffff', 12); crayon(g, [[60, 170], [196, 170], [180, 214], [76, 214], [60, 170]], '#7a4fd0', 12); lettering(g, 'the next day', 128, 244, 30) }), 0.32],
      [photo('#fff3b8', (g) => { crayon(g, [[128, 50], [84, 120], [128, 160], [172, 120], [128, 50]], '#22a39f', 14); lettering(g, 'he was SO small', 128, 220, 30) }), 0.34],
      [photo('#d6f0a0', (g) => { kids(g, 128, 176, 170); lettering(g, 'best summer', 128, 230, 34) }), 0.38],
    ]
    add(
      at(taped(chart, 0.26, 0.98, 0.01), -1.3, 1.02, minZ + 0.012),
      ...story.map(([picture, size], i) => at(framed(picture, size, size, [SODA, 0xffffff, LEMON, TURQUOISE][i]), minX + 0.03, 1.75 + slope(1.35 - i * 0.62), 1.35 - i * 0.62, Math.PI / 2)),
      at(framed(sign(620, 300, '#fffdf6', '#d1286a', [['HOME SWEET', 80], ['FIZZY HOME', 80]]), 0.84, 0.4, LEMON), 0.62, 4.75, minZ + 0.03),
      at(taped(sign(520, 250, '#fffaf0', '#2b1745', [['THIS SIDE UP', 74], ['(the house, too)', 48]]), 0.6, 0.29, -0.04), maxX - 0.012, 1.55, -1.75, -Math.PI / 2),
    )
  }

  // --- The rug, the lamp, and what they become ---
  {
    const worn = mesh(new THREE.CircleGeometry(0.95, 40).rotateX(-Math.PI / 2).scale(1.15, 1, 0.8), toon(0xb8a68e, { grain: 0.8, rim: 0 }), [0.9, 0.008, 0.6], none, flat)
    const patches = [[1.2, 0.8, 0.4], [0.5, 0.4, 1.2]].map(([x, z, turn]) => (((strip) => (strip.rotation.set(-Math.PI / 2, 0, turn), strip))(tape(0.4, [x, 0.012, z], 0, 0.09))))
    const lemon = mesh(new THREE.CircleGeometry(1.08, 56).rotateX(-Math.PI / 2), toon(0xffffff, { rim: 0, grain: 0.3, map: painting(512, 512, (g) => (g.translate(256, 256), slice(g, 255, '#ffb300', '#fff3a0', '#ffe04a'))) }), [0.95, 0.012, 0.55], none, flat)
    const old = moving(group(worn, ...patches))
    const fringe = moving(group(lemon, mesh(new THREE.TorusGeometry(1.08, 0.022, 8, 64).rotateX(Math.PI / 2), toon(0xffb300, { rim: 0.4 }), [0.95, 0.014, 0.55], none, flat)))
    add(old, fringe)
    fixes.rug = (is) => ((old.visible = !is), (fringe.visible = is))

    const bulb = new THREE.MeshBasicMaterial({ color: 0xfff6dc })
    const cord = toon(COLORS.ink)
    const swing = moving(group(
      mesh(new THREE.CylinderGeometry(0.01, 0.01, tall - lamp.y - 0.2, 8), cord, [0, -(tall - lamp.y - 0.2) / 2, 0]),
      mesh(new THREE.SphereGeometry(0.075, 20, 14).scale(1, 1.25, 1), bulb, [0, lamp.y - tall + 0.06, 0], none, flat),
    ))
    const shade = moving(group(mesh(squeezer(0.36, 0.34, 10, 60), toon(LEMON, { rim: 0.6, side: THREE.DoubleSide }), [0, 0, 0]), mesh(new THREE.TorusGeometry(0.33, 0.03, 10, 40).rotateX(Math.PI / 2), toon(0xffffff, { rim: 0.5 }), [0, 0, 0])))
    shade.position.y = lamp.y - tall - 0.02
    const halo = glowing()
    halo.position.y = lamp.y - tall
    halo.scale.setScalar(0.9)
    swing.add(shade, halo)
    swing.position.set(lamp.x, tall, lamp.z)
    // Fairy lights, all along the balcony and down the stairs.
    const spots = []
    for (let i = 0; i < 26; i++) spots.push([stairs.maxX + 0.02 + i * 0.176, UPSTAIRS + 0.8 - Math.abs(Math.sin(i * 0.63)) * 0.16, balcony.maxZ + 0.09])
    for (let i = 0; i < 16; i++) spots.push([stairs.maxX + 0.05, slope(-0.98 + i * 0.16) + 0.82 - Math.abs(Math.sin(i * 0.63)) * 0.14, -0.98 + i * 0.16])
    const fairy = moving(new Heap(spots.length, new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), { cast: false, receive: false }))
    spots.forEach(([x, y, z], i) => (fairy.put(i, x, y, z, 1), fairy.tint(i, [0xffd21f, 0xff5f93, 0x7fd0f7, 0x8ee06b][i % 4])))
    add(swing, fairy)
    let lit = false
    fixes.lights = (is) => (shade.visible = fairy.visible = lit = is)
    updates.push((dt, t, world) => {
      swing.rotation.set(Math.sin(t * 0.7) * 0.03, 0, Math.sin(t * 0.9) * 0.035)
      if (lit && !world.calm) spots.forEach(([x, y, z], i) => fairy.put(i, x, y, z, 0.85 + 0.35 * Math.max(0, Math.sin(t * 2.2 + i * 1.57))))
    })
  }

  melt(root)
  return {
    pokeables: home.pokeables, nooks: home.nooks, talk: home.talk,
    hatch: {
      center: V(stairs.maxX, 1.05, den.door.minZ + 0.38), radius: 0.62,
      open: (now) => (Object.assign(hatch, { target: 1, value: now ? 1 : hatch.value })),
      shut: () => Object.assign(hatch, { target: 0, value: 0, speed: 0 }),
      get isOpen() { return hatch.target === 1 },
    },
    fix: (done) => ['lights', 'roof', 'rug', 'telly'].forEach((name) => fixes[name](done.includes(name))),
    update(dt, t, world) {
      home.update(dt, t, world)
      updates.forEach((update) => update(dt, t, world))
    },
  }
}

export function createFamilyKitchen(root) {
  const home = createHousehold(root)
  const updates = []
  const add = (...things) => (root.add(...things), things[0])
  const { minX, maxX, minZ, maxZ, counter, stove, sink, fridge, table } = KITCHEN
  const card = toon(CARD, { rim: 0.3 })
  const edge = toon(DEEP, { rim: 0.2 })
  const white = toon(0xffffff, { rim: 0.4 })
  const yellow = toon(LEMON, { rim: 0.6 })
  const red = toon(SODA, { rim: 0.4 })
  const chrome = toon(COLORS.chrome, { rim: 0.8 })
  const hole = { at: 2, width: 1.1, height: 0.8, floor: 1.3 }

  add(shell(KITCHEN, STOREY, {
    house: FAMILY_HOUSE, thin: ['south', 'east'], gaps: { north: [hole] },
    wall: corrugated('#4fd0c3', (g) => {
      // Everything that ever got squeezed in here.
      for (let i = 0; i < 9; i++) seamless(g, (i % 3) * 170 + 80 + (Math.floor(i / 3) % 2) * 80, Math.floor(i / 3) * 170 + 80, () => {
        g.globalAlpha = 0.8
        g.rotate(i * 0.9)
        g.fillStyle = i % 2 ? '#ffe45c' : '#ffffff'
        g.beginPath()
        g.ellipse(0, 0, 34, 25, 0, 0, 7)
        g.ellipse(34, 0, 9, 7, 0, 0, 7)
        g.ellipse(-34, 0, 9, 7, 0, 0, 7)
        g.fill()
      })
    }),
    floor: corrugated('#fff3d6', (g) => {
      for (let i = 0; i < 16; i++) if ((i + Math.floor(i / 4)) % 2) (g.fillStyle = '#f7788d', g.fillRect((i % 4) * 128, Math.floor(i / 4) * 128, 128, 128))
    }, 'rgba(120, 60, 20, .06)'),
    tile: 1.6, ceiling: 0xf2fffb, board: 0xffe233, rail: 0xffffff, post: 0xffe233,
  }))
  add(cutout([hole.at, hole.floor + hole.height / 2, minZ], 0, outlook(), [hole.width, hole.height]))

  // --- Stovephen ---
  const pan = moving(group())
  const cake = moving(group())
  {
    const look = eyes(0.088, 0xff9d3c, [[-0.13, 0.62, 0.335], [0.13, 0.62, 0.335]])
    const lips = mouth(0.045, [0, 0.42, 0.335])
    const orange = toon(0xff9d3c, { rim: 0.4 })
    const dials = [-0.24, -0.08, 0.08, 0.24].map((x) => mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.03, 16).rotateX(Math.PI / 2), white, [x, 0.8, 0.335]))
    const flames = [[-0.17, 0.12], [0.17, 0.12], [-0.17, -0.14], [0.17, -0.14]].map(([x, z], i) => mesh(new THREE.TorusGeometry(0.1, 0.02, 8, 26).rotateX(Math.PI / 2), i ? edge : red, [x, 0.91, z]))
    const body = group(
      mesh(box(0.72, 0.88, 0.62, 0.02, 0.005), orange, [0, 0.45, 0]), mesh(box(0.54, 0.44, 0.03, 0.03), toon(0xffc27a, { rim: 0.4 }), [0, 0.42, 0.312]),
      mesh(new THREE.CapsuleGeometry(0.018, 0.4, 6, 12).rotateZ(Math.PI / 2), chrome, [0, 0.72, 0.35]), ...dials, ...flames, ...look, lips,
      mesh(box(0.72, 0.3, 0.05, 0.015), orange, [0, 1.04, -0.28]), mesh(new THREE.CircleGeometry(0.1, 26), toon(0xffffff, { rim: 0, map: painting(128, 128, (g) => (g.fillStyle = '#fffaf0', g.fillRect(0, 0, 128, 128), crayon(g, [[64, 64], [64, 22]], '#2b1745', 7), crayon(g, [[64, 64], [94, 76]], '#d1286a', 7))) }), [0, 1.05, -0.252], none, flat),
    )
    home.add({ who: STOVEPHEN, body: at(body, stove.x, 0, stove.z), center: V(stove.x, 0.58, stove.z + 0.2), radius: 0.38, look, say: [lips], top: 1.4 })
    pan.add(mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.045, 28), toon(COLORS.ink, { rim: 0.6 })), mesh(new THREE.CapsuleGeometry(0.017, 0.2, 6, 10).rotateX(Math.PI / 2), red, [0, 0.015, 0.26]))
    pan.position.set(stove.x - 0.17, 0.955, stove.z + 0.12)
    cake.add(mesh(new THREE.CylinderGeometry(0.11, 0.115, 0.028, 26), toon(0xe9a14e, { grain: 0.4, rim: 0.3 })), mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.031, 24), toon(0xc9762a, { grain: 0.5, rim: 0.2 })))
    cake.position.copy(pan.position).setY(0.985)
    add(pan, cake)
  }
  let toss = -1 // seconds since the last pancake went up
  updates.push((dt, t) => {
    if (toss >= 0) toss += dt
    const k = clamp(toss / 0.95)
    const up = toss < 0 || k === 1 ? 0 : 4 * k * (1 - k)
    cake.position.y = 0.985 + up * 1.35
    cake.rotation.x = up ? k * Math.PI * 3 : 0
    pan.rotation.x = toss >= 0 && toss < 0.25 ? -Math.sin(toss * 12.5) * 0.35 : 0
    if (k === 1) toss = -1
  })

  // --- The counter, the sink, and the jar ---
  const savings = { level: 0 }
  {
    const [w, x] = [1.54, 2.02]
    add(mesh(box(w, counter - 0.07, 0.56, 0.015, 0.004), white, [x, (counter - 0.07) / 2, sink.z + 0.02]), mesh(box(w + 0.04, 0.07, 0.64, 0.02, 0.004), yellow, [x, counter - 0.035, sink.z + 0.01]))
    for (const [i, dx] of [-0.5, 0, 0.5].entries()) add(mesh(box(0.44, 0.6, 0.02, 0.015), [red, toon(TURQUOISE, { rim: 0.4 }), red][i], [x + dx, 0.44, sink.z + 0.31]), mesh(new THREE.SphereGeometry(0.024, 12, 8), edge, [x + dx + 0.15, 0.6, sink.z + 0.335]))
    // A mixing bowl with a hole in it is a sink.
    add(mesh(new THREE.SphereGeometry(0.22, 30, 14, 0, 6.3, Math.PI / 2, Math.PI / 2).scale(1.15, 0.5, 0.9), toon(COLORS.chrome, { rim: 0.8, side: THREE.DoubleSide }), [sink.x, counter + 0.012, sink.z + 0.04]), mesh(new THREE.TorusGeometry(0.22, 0.014, 8, 34).rotateX(Math.PI / 2).scale(1.15, 1, 0.9), chrome, [sink.x, counter + 0.014, sink.z + 0.04]))
    add(mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 10), chrome, [sink.x, counter + 0.12, sink.z - 0.2]), mesh(new THREE.TorusGeometry(0.07, 0.016, 8, 18, Math.PI).rotateY(Math.PI / 2), chrome, [sink.x, counter + 0.24, sink.z - 0.13]))
    // All the money he brings home, minus what he spends.
    const coins = moving(mesh(new THREE.CylinderGeometry(0.1, 0.1, 1, 26).translate(0, 0.5, 0), toon(0xffc21a, { rim: 0.9, grain: 0.5 }), [2.58, counter + 0.012, sink.z + 0.06]))
    const glass = new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.28, depthWrite: false })
    add(coins, mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.32, 28), glass, [2.58, counter + 0.17, sink.z + 0.06], none, { cast: false, receive: false }), mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 28), red, [2.58, counter + 0.35, sink.z + 0.06]))
    add(at(mesh(new THREE.CylinderGeometry(0.117, 0.117, 0.13, 26, 1, true, -0.7, 1.4), toon(0xffffff, { rim: 0, map: sign(360, 160, '#fffdf6', '#2b1745', [['CLEAN\'S', 50], ['CAR', 66]]) }), none, none, flat), 2.58, counter + 0.16, sink.z + 0.06, -0.3))
    updates.push((dt) => (coins.scale.y = ease(coins.scale.y, 0.012 + savings.level * 0.28, 4, dt)))
  }
  // A shelf with everything a family needs: lemons.
  {
    add(mesh(box(1.5, 0.05, 0.26, 0.012), card, [-0.05, 2.02, minZ + 0.13]), ...[-0.6, 0.5].map((x) => mesh(box(0.05, 0.16, 0.2, 0.01), edge, [x, 1.92, minZ + 0.1])))
    const lemons = new Heap(9, new THREE.SphereGeometry(0.062, 18, 14).scale(1.25, 1, 1), yellow)
    ;[[-0.62, 0], [-0.47, 0], [-0.32, 0], [-0.545, 1], [-0.395, 1], [-0.47, 2], [0.42, 0], [0.56, 0], [0.49, 1]].forEach(([x, up], i) => lemons.put(i, x, 2.1 + up * 0.1, minZ + 0.13, 1, [0, i, 0]))
    const jars = [[0, 0xf4516c], [0.18, 0xffffff]].map(([x, color], i) => group(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 20), toon(color, { rim: 0.5 }), [x, 2.125, minZ + 0.13]), mesh(new THREE.CylinderGeometry(0.063, 0.063, 0.03, 20), [yellow, red][i], [x, 2.215, minZ + 0.13])))
    add(lemons, ...jars)
    add(
      at(taped(sign(460, 460, '#fffaf0', '#22a39f', [['TODAY', 76], ['PANCAKES', 64], ['TOMORROW', 58], ['PANCAKES?', 60]]), 0.44, 0.44, 0.05), -0.95, 1.65, minZ + 0.012),
      at(framed(photo('#fff3b8', (g) => { crayon(g, [[128, 40], [70, 128], [128, 190], [186, 128], [128, 40]], '#22a39f', 12); lettering(g, 'EMPLOYEE', 128, 222, 34, '#d1286a'); lettering(g, 'of the month', 128, 248, 28) }), 0.4, 0.4, 0xffc21a), maxX - 0.03, 1.7, -4.8, -Math.PI / 2),
      at(taped(photo('#fffaf0', (g) => { crayon(g, loop(128, 118, 74), '#f4516c', 12); crayon(g, [[78, 66], [180, 170]], '#f4516c', 12); lettering(g, 'WATER', 128, 134, 60, '#2f7fe6'); lettering(g, 'love, Dad', 128, 232, 36) }), 0.3, 0.3, -0.08), 1.18, 1.35, minZ + 0.012),
    )
  }

  // --- Frostopher ---
  const chill = new Spring(0, 70, 9)
  {
    const look = eyes(0.085, 0xbfe6ff, [[-0.13, 1.28, 0.04], [0.13, 1.28, 0.04]])
    const lips = mouth(0.04, [0, 1.09, 0.045])
    const front = painting(330, 760, (g) => {
      g.fillStyle = '#dcefff'
      g.fillRect(0, 0, 330, 760)
      lettering(g, 'FRIDGE', 165, 460, 86, '#2f7fe6', -0.05)
      crayon(g, [[20, 508], [310, 500]], '#2f7fe6', 9)
      crayon(g, [[288, 300], [288, 420]], '#2b1745', 14)
      lettering(g, 'COLD!!!', 170, 610, 60, '#7fb6f0', 0.06)
      for (let i = 0; i < 5; i++) for (let a = 0; a < 3; a++) crayon(g, [[50 + i * 56 - Math.cos(a * 1.05) * 16, 690 + (i % 2) * 26 - Math.sin(a * 1.05) * 16], [50 + i * 56 + Math.cos(a * 1.05) * 16, 690 + (i % 2) * 26 + Math.sin(a * 1.05) * 16]], '#7fb6f0', 5)
    })
    const lidded = moving(group(
      mesh(box(0.72, 1.66, 0.05, 0.015), toon(0xdcefff, { rim: 0.4 }), [0, 0, 0]), mesh(new THREE.PlaneGeometry(0.7, 1.64), toon(0xffffff, { map: front, rim: 0 }), [0, 0, 0.0265], none, flat),
    ))
    lidded.position.set(0.36, 0.86, 0)
    lidded.children.forEach((part) => part.position.setX(0.36))
    for (const part of [...look, lips]) (part.position.x += 0.36, part.position.y -= 0.86, lidded.add(part))
    lidded.position.x = -0.36
    lidded.position.z = 0.31
    const inside = toon(0x9fc9ea, { rim: 0 })
    const body = group(
      mesh(box(0.74, 1.7, 0.04, 0.012), card, [0, 0.86, -0.29]), ...[-1, 1].map((side) => mesh(box(0.04, 1.7, 0.58, 0.012), card, [side * 0.35, 0.86, 0])), ...[0.02, 1.7].map((y) => mesh(box(0.74, 0.04, 0.6, 0.012), card, [0, y, 0])),
      mesh(new THREE.PlaneGeometry(0.66, 1.64), inside, [0, 0.86, -0.265], none, flat), ...[0.58, 1.12].map((y) => mesh(box(0.66, 0.025, 0.5, 0.008), white, [0, y, -0.02])),
      ...[[-0.18, 0.7], [0, 0.7], [0.18, 0.7], [-0.1, 1.22], [0.12, 1.22]].map(([x, y], i) => mesh(new THREE.SphereGeometry(0.075, 18, 12).scale(1.2, 1, 1), i % 2 ? yellow : toon(0x9fd84a, { rim: 0.4 }), [x, y - 0.03, 0.05], [0, i, 0])),
      mesh(new THREE.SphereGeometry(0.045, 14, 10), new THREE.MeshBasicMaterial({ color: 0xfff6c0 }), [0, 1.62, 0], none, flat), lidded,
    )
    home.add({
      who: FROSTOPHER, body: at(body, fridge.x, 0, fridge.z), center: V(fridge.x, 1.05, fridge.z + 0.24), radius: 0.44, look, say: [lips], bounce: 150, top: 2,
      onPoke: (world) => ((chill.speed += 3), world.sound.creak()),
      onUpdate: (dt) => (lidded.rotation.y = -clamp(chill.update(dt), 0, 2)),
    })
  }

  // --- Wobert, and breakfast ---
  const wobble = new Spring(0, 80, 4)
  {
    const wood = toon(0xf0a35a, { grain: 0.35, rim: 0.4 })
    const look = eyes(0.07, 0xf0a35a, [[-0.09, 0.69, table.radius - 0.02], [0.09, 0.69, table.radius - 0.02]])
    const lips = mouth(0.03, [0, 0.585, table.radius - 0.03])
    const leg = (a) => mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.68, 12), wood, [Math.cos(a) * 0.36, 0.34, Math.sin(a) * 0.36], [Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12])
    const place = (a, color) => group(mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.016, 26), toon(color, { rim: 0.5 }), [Math.cos(a) * 0.36, table.top + 0.012, Math.sin(a) * 0.36]), mesh(box(0.012, 0.008, 0.14, 0.004), chrome, [Math.cos(a) * 0.36 + 0.15, table.top + 0.01, Math.sin(a) * 0.36]))
    const body = group(
      mesh(lumpy(new THREE.CylinderGeometry(table.radius, table.radius - 0.02, 0.07, 44), 0.004, 12), wood, [0, table.top - 0.035, 0]), leg(0.4), leg(2.3), leg(4.3),
      mesh(box(0.2, 0.13, 0.16, 0.01), toon(0xffd21f, { grain: 0.3 }), [0.28, 0.065, -0.28], [0, 0.4, 0]), mesh(box(0.21, 0.02, 0.17, 0.006), white, [0.28, 0.07, -0.28], [0, 0.4, 0]), leg(5.5),
      place(0.1, SODA), place(2.4, LEMON), place(4.1, TURQUOISE), ...look, lips,
    )
    home.add({ who: WOBERT, body: at(body, table.x, 0, table.z, 0.75), center: V(table.x + 0.2, 0.62, table.z + 0.2), radius: 0.42, look, say: [lips], top: 1.35, onPoke: (world) => ((wobble.speed += 2.4), world.sound.creak()), onUpdate: (dt) => (body.rotation.z = wobble.update(dt) * 0.06) })
  }
  melt(root)
  return {
    pokeables: home.pokeables, nooks: home.nooks, talk: home.talk, savings,
    flip: () => toss < 0 && (toss = 0),
    fridge: (open) => (chill.target = open ? 1.5 : 0),
    fix() {},
    update(dt, t, world) {
      home.update(dt, t, world)
      updates.forEach((update) => update(dt, t, world))
    },
  }
}
