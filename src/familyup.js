// Upstairs at Clean's family house: where his parents fizz, and where he dreams.
import * as THREE from 'three'
import { CARD, CREAM, DEEP, LEMON, SODA, TURQUOISE, corrugated, crayon, curtains, cutout, kids, lettering, loop, seamless, slice, tape, taped } from './cardboard.js'
import { BEDROOM, FAMILY_HOUSE, PARENTS, STOREY, UPSTAIRS } from './familyhouse.js'
import { AL, MIRABELLE, TOYBIAS, VROOMHILDA } from './familylines.js'
import { outlook } from './familyrooms.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { COLORS, Spring, box, clamp, group, lumpy, mesh, painting, toon } from './look.js'
import { melt, moving } from './melt.js'
import { Heap, createSign, dice } from './stage.js'
import { framed, sign } from './sterile.js'
import { glowing, shell } from './walls.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const none = [0, 0, 0]
const flat = { cast: false }
const at = (thing, x, y, z, turn = 0) => (thing.position.set(x, y, z), (thing.rotation.y = turn), thing)
const UP = UPSTAIRS
const paper = (color, draw, w = 320, h = 320) => painting(w, h, (g) => {
  g.fillStyle = color
  g.fillRect(0, 0, w, h)
  draw(g)
})
const lampAt = (add, x, z, color) => {
  const halo = glowing()
  halo.position.set(x, UP + 2.22, z)
  halo.scale.setScalar(0.7)
  add(
    mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.36, 8), toon(COLORS.ink), [x, UP + STOREY - 0.18, z]),
    mesh(new THREE.SphereGeometry(0.07, 18, 14), new THREE.MeshBasicMaterial({ color: 0xfff6dc }), [x, UP + 2.24, z], none, flat),
    mesh(new THREE.CylinderGeometry(0.09, 0.22, 0.2, 26, 1, true), toon(color, { rim: 0.5, side: THREE.DoubleSide }), [x, UP + 2.3, z]), halo,
  )
}

export function createParentsRoom(root) {
  const home = createHousehold(root)
  const add = (...things) => (root.add(...things), things[0])
  const { minX, maxX, minZ, bed, dresser, clock } = PARENTS
  const card = toon(CARD, { rim: 0.3 })
  const edge = toon(DEEP, { rim: 0.2 })
  const white = toon(0xffffff, { rim: 0.4 })
  add(shell(PARENTS, STOREY, {
    house: FAMILY_HOUSE, thin: ['south', 'east'],
    // Half his color, half hers, and what happens in between.
    wall: corrugated('#f7788d', (g) => {
      const roll = dice(41)
      for (let i = 0; i < 4; i++) (g.fillStyle = i % 2 ? '#ffd75e' : '#f7788d', g.fillRect(i * 128, 0, 128, 512))
      for (let i = 0; i < 40; i++) {
        const [x, y, r] = [roll(0, 512), roll(0, 512), roll(7, 24)]
        seamless(g, x, y, () => {
          g.fillStyle = 'rgba(255, 255, 255, .55)'
          g.beginPath()
          g.arc(0, 0, r, 0, 7)
          g.fill()
          g.fillStyle = 'rgba(255, 255, 255, .9)'
          g.beginPath()
          g.arc(-r * 0.3, -r * 0.35, r * 0.25, 0, 7)
          g.fill()
        })
      }
    }),
    floor: corrugated('#8c5bd6', (g) => { for (let i = 0; i < 16; i++) (g.fillStyle = ['#8c5bd6', '#a27ae6', '#7a4fd0'][(i * 2 + Math.floor(i / 4)) % 3], g.fillRect((i % 4) * 128, Math.floor(i / 4) * 128, 128, 128), crayon(g, [[(i % 4) * 128 + 12, Math.floor(i / 4) * 128 + 12], [(i % 4) * 128 + 116, Math.floor(i / 4) * 128 + 116]], 'rgba(255, 255, 255, .25)', 4)) }, 'rgba(0, 0, 0, 0)'),
    tile: 1.6, ceiling: 0xfff0f4, board: 0xffffff, rail: 0xffe233, post: 0xffffff,
  }))
  lampAt(add, -1.3, -3.6, SODA)

  // --- The bed. One side is his, one side is hers, and the middle is a science experiment ---
  {
    const [w, d] = [1.56, 2]
    const [z0, z1] = [bed.z - d / 2, bed.z + d / 2]
    const quilt = paper('#ffe45c', (g) => {
      g.fillStyle = '#f4516c'
      g.fillRect(160, 0, 160, 320)
      for (const [x, y, r] of [[50, 60, 34], [110, 170, 40], [46, 264, 30]]) (g.save(), g.translate(x, y), slice(g, r), g.restore())
      for (const y of [70, 160, 250]) lettering(g, 'SODA', 244, y, 44, '#fff3d6')
      for (let i = 0; i < 16; i++) (g.fillStyle = '#ffffff', g.beginPath(), g.arc(160 + Math.sin(i * 5) * 11, i * 21, 9 + (i % 3) * 3, 0, 7), g.fill())
    })
    add(
      mesh(box(w, 0.26, d, 0.03, 0.004), edge, [bed.x, UP + 0.13, bed.z]), mesh(box(w - 0.06, 0.2, d - 0.06, 0.08, 0.006), white, [bed.x, UP + 0.34, bed.z]),
      mesh(lumpy(new THREE.BoxGeometry(w + 0.02, 0.1, d * 0.66, 24, 1, 24), 0.014, 9), [toon(LEMON), toon(SODA), toon(0xffffff, { map: quilt, rim: 0.2 }), white, white, white][2], [bed.x, UP + 0.44, z1 - d * 0.32]),
      mesh(box(0.62, 0.15, 0.36, 0.07, 0.012), toon(LEMON, { rim: 0.5 }), [bed.x - 0.38, UP + 0.5, z0 + 0.26], [0.15, 0.08, 0]), mesh(box(0.62, 0.15, 0.36, 0.07, 0.012), toon(0xff8f9f, { rim: 0.5 }), [bed.x + 0.38, UP + 0.5, z0 + 0.26], [0.15, -0.1, 0]),
      // A headboard cut out like a splash.
      mesh((() => {
        const s = new THREE.Shape()
        s.moveTo(-w / 2 - 0.05, 0)
        for (let i = 0; i <= 9; i++) s.quadraticCurveTo(-w / 2 + (i - 0.5) * (w / 9), 1.18 + (i % 3) * 0.06, -w / 2 + i * (w / 9), 0.92 + Math.sin((i / 9) * Math.PI) * 0.1)
        s.lineTo(w / 2 + 0.05, 0)
        return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 })
      })(), white, [bed.x, UP, minZ + 0.02]),
    )
    // The wedding. Everybody in the front row got wet.
    add(at(framed(paper('#8fdcf5', (g) => {
      g.fillStyle = '#7ed957'
      g.fillRect(0, 250, 480, 110)
      g.fillStyle = '#c98f4e'
      g.beginPath()
      g.moveTo(120, 300)
      g.lineTo(205, 130)
      g.lineTo(275, 130)
      g.lineTo(360, 300)
      g.fill()
      for (let i = 0; i < 26; i++) (g.fillStyle = i % 4 ? '#ffffff' : '#ffe45c', g.beginPath(), g.arc(240 + Math.sin(i * 2.4) * (20 + i * 4), 120 - i * 3 + Math.cos(i * 3) * 14, 15 + (i % 4) * 5, 0, 7), g.fill())
      crayon(g, loop(90, 266, 28, 1.25), '#ffb300', 14)
      crayon(g, [[366, 220], [416, 220], [416, 300], [366, 300], [366, 220]], '#f4516c', 13)
      lettering(g, 'I DO!', 92, 206, 34, '#d1286a')
      lettering(g, 'I DO! ...oh no', 380, 196, 32, '#d1286a')
    }, 480, 360), 0.92, 0.69, 0xffc21a), bed.x, UP + 1.78, minZ + 0.03))
  }

  // --- The dresser: hers on the left, his on the right ---
  {
    const front = dresser.x - 0.23
    add(
      mesh(box(0.44, 0.78, 1.16, 0.02, 0.004), toon(TURQUOISE, { rim: 0.4 }), [dresser.x, UP + 0.39, dresser.z]), mesh(box(0.48, 0.05, 1.22, 0.015), white, [dresser.x, UP + 0.8, dresser.z]),
      ...[0.2, 0.46, 0.68].flatMap((y) => [-0.28, 0.28].flatMap((dz) => [mesh(box(0.02, 0.19, 0.5, 0.012), white, [front, UP + y, dresser.z + dz]), mesh(new THREE.SphereGeometry(0.022, 12, 8), toon(LEMON), [front - 0.02, UP + y, dresser.z + dz])])),
      // Zest, leaf shine, and a comb for a moustache.
      mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.15, 20), toon(LEMON, { rim: 0.7 }), [dresser.x + 0.05, UP + 0.9, dresser.z + 0.42]), mesh(new THREE.SphereGeometry(0.032, 14, 10), white, [dresser.x + 0.05, UP + 1, dresser.z + 0.42]),
      mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.2, 18), toon(0x4fc04a, { rim: 0.7 }), [dresser.x - 0.04, UP + 0.92, dresser.z + 0.27]), mesh(box(0.03, 0.05, 0.2, 0.01), toon(COLORS.ink), [dresser.x - 0.06, UP + 0.85, dresser.z - 0.3], [0, 0.3, 0]),
      mesh(lumpy(new THREE.CapsuleGeometry(0.03, 0.09, 8, 14).rotateX(Math.PI / 2), 0.004, 30), white, [dresser.x + 0.05, UP + 0.86, dresser.z - 0.45]),
      at(framed(paper('#fff3b8', (g) => { crayon(g, [[160, 60], [90, 180], [160, 260], [230, 180], [160, 60]], '#22a39f', 16); lettering(g, 'our boy', 160, 304, 44, '#d1286a') }), 0.26, 0.26, 0xffffff), dresser.x + 0.08, UP + 0.97, dresser.z, -Math.PI / 2 - 0.15),
      at(taped(sign(420, 420, '#fffaf0', '#d1286a', [['NEVER GO', 62], ['TO BED', 62], ['ANGRY.', 62], ['OR DAMP.', 62]]), 0.5, 0.5, 0.04), maxX - 0.012, UP + 1.62, -4.95, -Math.PI / 2),
      at(taped(paper('#ffffff', (g) => { ['a bit fizzy', 'fizzy', 'VERY fizzy', 'call a plumber'].forEach((line, i) => (g.fillStyle = ['#c9f5a0', '#ffe45c', '#ffb15c', '#f4516c'][i], g.fillRect(20, 240 - i * 62, 50, 54), lettering(g, line, 190, 278 - i * 62, 36, '#2b1745', 0, 220))) }), 0.4, 0.4, -0.05), minX + 0.012, UP + 1.55, -3.2, Math.PI / 2),
    )
  }

  // --- Al Arm. He means well ---
  {
    const red = toon(0xff5f5f, { rim: 0.6 })
    const gold = toon(0xffc21a, { rim: 0.8 })
    const look = eyes(0.045, 0xff5f5f, [[-0.045, 0.035, 0.075], [0.045, 0.035, 0.075]])
    const lips = mouth(0.02, [0, -0.04, 0.085])
    const hammer = moving(mesh(new THREE.CapsuleGeometry(0.009, 0.05, 4, 8), gold, [0, 0.15, 0]))
    const body = group(
      mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.09, 36).rotateX(Math.PI / 2), red), mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.012, 36).rotateX(Math.PI / 2), toon(CREAM, { rim: 0 }), [0, 0, 0.045]),
      ...[-1, 1].flatMap((side) => [mesh(new THREE.SphereGeometry(0.045, 18, 10, 0, 6.3, 0, 1.57), gold, [side * 0.072, 0.105, 0], [0, 0, side * -0.55]), mesh(new THREE.CapsuleGeometry(0.012, 0.05, 4, 8), red, [side * 0.07, -0.115, 0], [0, 0, side * 0.5])]),
      hammer, ...look, lips,
    )
    add(mesh(box(0.34, clock.top - 0.02, 0.36, 0.015, 0.004), card, [clock.x, UP + clock.top / 2, clock.z]), tape(0.3, [clock.x, UP + 0.3, clock.z + 0.183], 0.5))
    let ringing = 0
    home.add({
      who: AL, body: at(body, clock.x, UP + clock.top + 0.13, clock.z + 0.02, 0.25), center: V(clock.x, UP + clock.top + 0.14, clock.z + 0.05), radius: 0.2, look, say: [lips], top: UP + 1.1,
      onPoke: (world) => ((ringing = 0.9), world.sound.tick(), world.sound.ring()),
      onUpdate(dt, t, world) {
        ringing = Math.max(0, ringing - dt)
        const shake = ringing > 0 && !world.calm ? 1 : 0
        body.rotation.z = Math.sin(t * 60) * 0.12 * shake
        hammer.position.x = Math.sin(t * 60) * 0.03 * shake
      },
    })
  }
  melt(root)
  return { pokeables: home.pokeables, nooks: home.nooks, talk: home.talk, fix() {}, update: home.update }
}

// mirror: from createMirror(). It hangs on the wall here, and somebody lives in the frame.
export function createBoysRoom(root, mirror) {
  const home = createHousehold(root)
  const updates = []
  const add = (...things) => (root.add(...things), things[0])
  const { minX, maxX, minZ, maxZ, bed, mirror: glass, shelf, chest, sign: halfAt } = BEDROOM
  const card = toon(CARD, { rim: 0.3 })
  const edge = toon(DEEP, { rim: 0.2 })
  const white = toon(0xffffff, { rim: 0.4 })
  const hole = { at: shelf.x, width: 1, height: 0.85, floor: UP + 1.18 }
  add(shell(BEDROOM, STOREY, {
    house: FAMILY_HOUSE, thin: ['south', 'west'], gaps: { north: [hole] },
    wall: corrugated('#3b5bd9', (g) => {
      const roll = dice(77)
      for (let i = 0; i < 9; i++) {
        const [x, y] = [(i % 3) * 170 + 70 + roll(-24, 24), Math.floor(i / 3) * 170 + 70 + roll(-24, 24)]
        seamless(g, x, y, () => {
          g.rotate(roll.call(null, 0, 0) + i)
          if (i % 4 === 1) { // a car, among the stars
            g.rotate(-i)
            crayon(g, [[-40, 12], [-36, -10], [-14, -14], [-4, -32], [20, -32], [28, -12], [42, -6], [42, 12], [-40, 12]], '#ff8fb5', 6)
            crayon(g, loop(-20, 14, 9), '#ffffff', 5)
            crayon(g, loop(24, 14, 9), '#ffffff', 5)
          } else crayon(g, Array.from({ length: 11 }, (_, n) => [Math.sin((n * Math.PI) / 5) * (n % 2 ? 11 : 26), Math.cos((n * Math.PI) / 5) * (n % 2 ? 11 : 26)]), i % 2 ? '#ffe45c' : '#ffffff', 6)
        })
      }
    }),
    // The whole floor is a town, with roads in it.
    floor: painting(512, 512, (g) => {
      g.fillStyle = '#7ed957'
      g.fillRect(0, 0, 512, 512)
      g.fillStyle = '#6a6390'
      g.fillRect(0, 96, 512, 88)
      g.fillRect(296, 0, 88, 512)
      g.fillStyle = '#ffffff'
      for (let i = 0; i < 9; i++) (g.fillRect(i * 58 + 8, 136, 32, 8), g.fillRect(336, i * 58 + 8, 8, 32))
      for (const [x, y, w, h, color] of [[40, 226, 90, 70, '#f4516c'], [170, 330, 84, 84, '#ffe45c'], [30, 380, 80, 80, '#7fd9f5'], [420, 230, 70, 90, '#ff9d3c'], [416, 390, 74, 74, '#b69af5'], [60, 14, 90, 62, '#ff9fb4']]) {
        g.fillStyle = 'rgba(40, 20, 80, .2)'
        g.fillRect(x + 6, y + 6, w, h)
        g.fillStyle = color
        g.fillRect(x, y, w, h)
        g.fillStyle = 'rgba(255, 255, 255, .7)'
        g.fillRect(x + 14, y + 14, 18, 18)
        g.fillRect(x + w - 32, y + 14, 18, 18)
      }
      g.fillStyle = '#7fd0f7'
      g.beginPath()
      g.ellipse(212, 250, 46, 34, 0, 0, 7)
      g.fill()
    }),
    tile: 2, ceiling: 0x24348f, board: 0xffe233, rail: 0xf4516c, post: 0xffe233,
  }))
  add(cutout([hole.at, hole.floor + hole.height / 2, minZ], 0, outlook(), [hole.width, hole.height], LEMON))
  lampAt(add, 1.45, -3.7, LEMON)
  // Stars that glow, stuck on by somebody who ran out of ladder.
  {
    const star = new THREE.Shape()
    for (let i = 0; i < 10; i++) star[i ? 'lineTo' : 'moveTo'](Math.sin((i * Math.PI) / 5) * (i % 2 ? 0.026 : 0.06), Math.cos((i * Math.PI) / 5) * (i % 2 ? 0.026 : 0.06))
    const roll = dice(5)
    const stars = new Heap(34, new THREE.ShapeGeometry(star).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd9ffb0 }), { cast: false, receive: false })
    for (let i = 0; i < 34; i++) stars.put(i, roll(minX + 0.2, maxX - 0.2), UP + STOREY - 0.012, minZ + 0.2 + (maxZ - minZ - 0.4) * roll() ** 1.6, roll(0.6, 1.5), [0, roll(0, 6), 0])
    add(stars)
  }

  // --- Vroomhilda ---
  const bounce = new Spring(0, 130, 7)
  let quiltAt
  {
    const [W, L] = [bed.wide - 0.04, bed.long - 0.04]
    const front = L / 2
    const paint = toon(0xff7a26, { rim: 0.5, grain: 0.12 })
    const black = toon(COLORS.ink, { rim: 0.5 })
    const look = eyes(0.12, 0xff7a26, [[-0.32, 0.4, front + 0.02], [0.32, 0.4, front + 0.02]], { sleepy: 0.25 })
    const lips = mouth(0.055, [0, 0.27, front + 0.03])
    const flame = painting(512, 128, (g) => {
      g.fillStyle = '#ff7a26'
      g.fillRect(0, 0, 512, 128)
      for (const [color, k] of [['#ffd21f', 1], ['#fff6b0', 0.6]]) {
        g.fillStyle = color
        g.beginPath()
        g.moveTo(0, 8)
        for (const [x, y] of [[230, 20], [180, 44], [380, 56], [250, 76], [320, 96], [0, 122]]) g.lineTo(x * k, 64 + (y - 64) * (0.5 + k * 0.5))
        g.fill()
      }
      lettering(g, '16', 440, 100, 92, '#2b1745')
    })
    const other = flame.clone()
    const wheels = [-1, 1].flatMap((side) => [-0.72, 0.68].map((z) => {
      const made = group(mesh(new THREE.TorusGeometry(0.15, 0.07, 12, 30).rotateY(Math.PI / 2), black), mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 26).rotateZ(Math.PI / 2), toon(COLORS.chrome, { rim: 0.9 })), mesh(new THREE.SphereGeometry(0.045, 14, 10), toon(0xffc21a, { rim: 0.8 }), [side * 0.04, 0, 0]))
      made.position.set(side * (W / 2 + 0.01), 0.22, z)
      return moving(made)
    }))
    const checks = painting(320, 320, (g) => {
      for (let i = 0; i < 64; i++) (g.fillStyle = (i + Math.floor(i / 8)) % 2 ? '#ffffff' : '#2b1745', g.fillRect((i % 8) * 40, Math.floor(i / 8) * 40, 40, 40))
      crayon(g, [[4, 4], [316, 4], [316, 316], [4, 316], [4, 4]], '#ffd21f', 14)
    })
    const quilt = moving(mesh(lumpy(new THREE.BoxGeometry(W - 0.08, 0.1, L * 0.56, 22, 1, 22), 0.016, 10), toon(0xffffff, { map: checks, rim: 0.2 }), [0, 0.53, 0.18]))
    quiltAt = quilt
    const body = group(
      mesh(box(W, 0.34, L, 0.07, 0.006), paint, [0, 0.3, 0]), mesh(box(W - 0.1, 0.16, L - 0.44, 0.07, 0.008), white, [0, 0.46, -0.16]), quilt,
      mesh(box(W - 0.02, 0.2, 0.42, 0.09, 0.008), paint, [0, 0.46, front - 0.22]), mesh(box(0.62, 0.17, 0.34, 0.08, 0.014), toon(0xffffff, { rim: 0.5 }), [0, 0.6, -front + 0.34], [0.2, 0, 0]),
      ...[-1, 1].map((side) => mesh(new THREE.PlaneGeometry(L - 0.2, 0.27), toon(0xffffff, { map: side < 0 ? flame : other, rim: 0 }), [side * (W / 2 + 0.006), 0.32, 0], [0, (side * Math.PI) / 2, 0], flat)),
      // The spoiler is the headboard, and the other way around.
      mesh(box(W + 0.12, 0.06, 0.24, 0.025), paint, [0, 1.02, -front + 0.08], [-0.2, 0, 0]), ...[-1, 1].map((side) => mesh(box(0.05, 0.52, 0.16, 0.02), black, [side * 0.42, 0.76, -front + 0.08])),
      mesh(new THREE.TorusGeometry(0.13, 0.02, 8, 26), black, [0.2, 0.72, front - 0.52], [-0.7, 0, 0]), mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 8), black, [0.2, 0.62, front - 0.46], [0.9, 0, 0]),
      mesh(box(0.34, 0.1, 0.03, 0.01), white, [0, 0.14, front + 0.012]), mesh(new THREE.PlaneGeometry(0.32, 0.085), toon(0xffffff, { rim: 0, map: sign(320, 86, '#fffdf6', '#2b1745', [['ZZZOOM', 52]]) }), [0, 0.14, front + 0.029], none, flat),
      ...wheels, ...look, lips,
    )
    home.add({
      who: VROOMHILDA, body: at(body, bed.x, UP, bed.z), center: V(bed.x, UP + 0.5, bed.z + 0.75), radius: 0.62, look, say: [lips], bounce: 150, top: UP + 1.2,
      onPoke: (world) => ((bounce.speed += 2.5), world.sound.fwump()),
      onUpdate(dt, t, world, talking) {
        quilt.position.y = 0.53 + clamp(bounce.update(dt), -0.2, 0.4) * 0.2
        for (const wheel of wheels) wheel.rotation.x += dt * talking * 9 // she can't help it
      },
    })
  }

  // --- Half a sign, and a chalk line where the rest of it used to be ---
  {
    const { left } = createSign()
    left.scale.setScalar(1.28)
    left.position.set(halfAt.x + 0.14, UP + halfAt.y - 0.33, halfAt.z + 0.02)
    left.rotation.z = 0.035
    const gap = painting(420, 330, (g) => {
      g.clearRect(0, 0, 420, 330)
      g.setLineDash([22, 16])
      g.strokeStyle = 'rgba(255, 255, 255, .8)'
      g.lineWidth = 7
      g.beginPath()
      for (const [i, [x, y]] of [[26, 314], [8, 232], [44, 164], [12, 76], [34, 12], [408, 12], [408, 314], [26, 314]].entries()) g[i ? 'lineTo' : 'moveTo'](x, y)
      g.stroke()
    })
    add(
      left, mesh(new THREE.PlaneGeometry(0.88, 0.69), new THREE.MeshBasicMaterial({ map: gap, transparent: true, depthWrite: false }), [halfAt.x + 0.51, UP + halfAt.y + 0.03, minZ + 0.012], [0, 0, 0.035], { cast: false, receive: false }),
      ...[-0.72, 0].map((dx) => mesh(new THREE.SphereGeometry(0.018, 10, 8), toon(COLORS.chrome), [halfAt.x + dx, UP + halfAt.y + 0.3, minZ + 0.08])),
    )
  }

  // --- Mirabelle: hearts, popsicle sticks, and a lot of glue ---
  {
    const { wide, tall } = glass
    const y = UP + tall / 2 + 0.12
    const pink = toon(0xff8fb5, { rim: 0.6 })
    const stick = [toon(0xf6c886, { rim: 0.3 }), toon(0xffe45c, { rim: 0.3 }), toon(0x7fd9f5, { rim: 0.3 })]
    const look = eyes(0.075, 0xff8fb5, [[-0.1, 0.05, 0.05], [0.1, 0.05, 0.05]])
    const lips = mouth(0.032, [0, -0.07, 0.06])
    const heart = new THREE.Shape()
    heart.moveTo(0, -0.17)
    heart.bezierCurveTo(-0.34, 0.02, -0.2, 0.26, 0, 0.12)
    heart.bezierCurveTo(0.2, 0.26, 0.34, 0.02, 0, -0.17)
    const face = group(mesh(new THREE.ExtrudeGeometry(heart, { depth: 0.03, bevelSize: 0.015, bevelThickness: 0.012, bevelSegments: 3 }), pink), ...look, lips)
    const bars = []
    for (let i = 0; i < 11; i++) for (const side of [-1, 1]) bars.push(mesh(box(0.17, 0.05, 0.03, 0.022), stick[(i + (side > 0 ? 1 : 0)) % 3], [side * (wide / 2 + 0.03), (i / 10 - 0.5) * tall, 0.02], [0, 0, Math.sin(i * 7) * 0.12]))
    for (let i = 0; i < 6; i++) for (const side of [-1, 1]) bars.push(mesh(box(0.05, 0.17, 0.03, 0.022), stick[(i + (side > 0 ? 2 : 0)) % 3], [(i / 5 - 0.5) * wide, side * (tall / 2 + 0.03), 0.02], [0, 0, Math.sin(i * 5) * 0.12]))
    const around = at(group(...bars, mesh(box(wide + 0.1, tall + 0.1, 0.02, 0.008), edge, [0, 0, -0.012])), glass.x, y, glass.z, -Math.PI / 2)
    add(around)
    home.add({
      who: MIRABELLE, body: at(face, glass.x - 0.03, y + tall / 2 + 0.16, glass.z, -Math.PI / 2), center: V(glass.x - 0.06, y + tall / 2 + 0.16, glass.z), radius: 0.27, look, say: [lips], top: UP + STOREY - 0.1,
      onPoke: (world) => (mirror.bow(), world.sound.chime()),
    })
    // The rest of her is for looking into. A poke there counts too.
    home.pokeables.push({ who: MIRABELLE, center: V(glass.x, y, glass.z), radius: 0.62, react: (world) => (look.forEach((eye) => eye.kick(4, 6)), mirror.bow(), world.sound.chime()) })
    updates.push((dt, t) => mirror.update(dt, t))
  }

  // --- The shelf under the window: everything he ever won or was given ---
  const prize = moving(group(mesh(box(0.2, 0.12, 0.12, 0.045), toon(0xffc21a, { rim: 1, grain: 0.05 }), [0, 0.13, 0]), mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.05, 24), toon(0x5a2bd9), [0, 0.025, 0])))
  {
    const top = UP + 0.8
    const books = [[0xf4516c, 0.24], [0xffe233, 0.2], [0x2bbfb3, 0.26], [0xffffff, 0.22], [0x8c5bd6, 0.19]]
    add(
      mesh(box(1.38, 0.05, 0.34, 0.012), white, [shelf.x, top - 0.025, shelf.z]), ...[-1, 0, 1].map((side) => mesh(box(0.045, 0.76, 0.32, 0.012), toon(SODA, { rim: 0.4 }), [shelf.x + side * 0.665, UP + 0.38, shelf.z])), mesh(box(1.34, 0.04, 0.32, 0.01), white, [shelf.x, UP + 0.4, shelf.z]),
      ...books.map(([color, high], i) => mesh(box(0.055, high, 0.18, 0.008), toon(color, { rim: 0.3 }), [shelf.x - 0.58 + i * 0.064, UP + 0.42 + high / 2, shelf.z + 0.02], [0, 0, i === 4 ? -0.22 : 0])),
      // A bucket on a string, a jar of buttons, a very small snail.
      mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.15, 24), toon(0x37b6ff, { rim: 0.6 }), [shelf.x + 0.22, UP + 0.495, shelf.z]), mesh(new THREE.SphereGeometry(0.075, 18, 12).scale(1, 0.4, 1), toon(0xf6fbff), [shelf.x + 0.22, UP + 0.575, shelf.z]),
      mesh(new THREE.SphereGeometry(0.06, 20, 14).scale(1, 1, 0.7), toon(0xff9dc2, { rim: 0.5 }), [shelf.x + 0.46, UP + 0.49, shelf.z]), mesh(new THREE.CapsuleGeometry(0.022, 0.13, 5, 12).rotateZ(Math.PI / 2), toon(0xffb38a), [shelf.x + 0.48, UP + 0.44, shelf.z]),
      mesh(box(0.34, 0.24, 0.26, 0.012), card, [shelf.x - 0.4, UP + 0.13, shelf.z]), mesh(box(0.3, 0.2, 0.26, 0.012), toon(LEMON), [shelf.x + 0.36, UP + 0.11, shelf.z]),
      // Third place. There were three of them.
      mesh(new THREE.CylinderGeometry(0.05, 0.03, 0.09, 18), toon(0xd98a3d, { rim: 0.8 }), [shelf.x - 0.5, top + 0.13, shelf.z]), mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.05, 18), edge, [shelf.x - 0.5, top + 0.03, shelf.z]), mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 8), toon(0xd98a3d), [shelf.x - 0.5, top + 0.07, shelf.z]),
      at(prize, shelf.x + 0.1, top, shelf.z + 0.02, 0.2),
    )
  }

  // --- Toybias ---
  {
    const wood = toon(TURQUOISE, { rim: 0.4, grain: 0.2 })
    const [W, H, D] = [0.58, 0.34, 0.52]
    const look = eyes(0.072, TURQUOISE, [[-0.11, 0.26, D / 2 + 0.01], [0.11, 0.26, D / 2 + 0.01]])
    const lips = mouth(0.034, [0, 0.13, D / 2 + 0.015])
    const lid = moving(group(mesh(box(W + 0.04, 0.09, D + 0.03, 0.03, 0.004), toon(LEMON, { rim: 0.5 }), [0, 0.04, D / 2]), mesh(box(0.1, 0.08, 0.03, 0.012), edge, [0, 0.01, D + 0.01])))
    lid.position.set(0, H, -D / 2)
    const bear = toon(0xc98f4e, { grain: 0.6 })
    const body = group(
      mesh(box(W, H, D, 0.03, 0.004), wood, [0, H / 2, 0]), lid, mesh(new THREE.SphereGeometry(0.1, 20, 14), bear, [-0.12, H - 0.03, 0.02]), ...[-0.19, -0.05].map((x) => mesh(new THREE.SphereGeometry(0.036, 14, 10), bear, [x, H + 0.05, 0])),
      mesh(new THREE.SphereGeometry(0.075, 20, 14), toon(SODA, { rim: 0.6 }), [0.14, H - 0.01, 0.05]), ...look, lips,
    )
    const flap = new Spring(0.12, 90, 7)
    home.add({
      who: TOYBIAS, body: at(body, chest.x, UP, chest.z, Math.PI), center: V(chest.x, UP + 0.28, chest.z - 0.1), radius: 0.36, look, say: [lips], top: UP + 0.95,
      onPoke: (world) => ((flap.speed += 9), world.sound.boing()),
      onUpdate: (dt, t, world, talking) => ((flap.target = 0.12 + talking * 0.2), (lid.rotation.x = -clamp(flap.update(dt), 0, 1.5))),
    })
  }

  // --- On the walls ---
  add(
    at(taped(paper('#ff9d3c', (g) => {
      crayon(g, [[40, 210], [52, 150], [150, 126], [210, 74], [300, 74], [350, 128], [440, 146], [444, 210], [40, 210]], '#d1286a', 16)
      for (const x of [130, 350]) (crayon(g, loop(x, 214, 38), '#2b1745', 14), crayon(g, loop(x, 214, 14), '#ffffff', 8))
      for (const y of [120, 160, 200]) crayon(g, [[2, y], [30, y]], '#ffffff', 9)
      lettering(g, 'SOMEDAY', 240, 324, 88, '#ffffff', -0.03)
    }, 480, 360), 0.92, 0.69, 0.03), minX + 0.012, UP + 1.55, -3.55, Math.PI / 2),
    at(taped(sign(420, 300, '#fffaf0', '#22a39f', [['WASH HANDS', 60], ['WASH FEET', 60], ['YOU ARE SOAP', 50]]), 0.46, 0.33, -0.06), minX + 0.012, UP + 1.62, -4.85, Math.PI / 2),
    at(taped(paper('#dff6ff', (g) => (kids(g, 160, 230, 230), lettering(g, 'me + (scribbled out)', 160, 300, 30))), 0.42, 0.42, 0.07), 0.95, UP + 1.45, maxZ - 0.012, Math.PI),
    at(framed(sign(420, 200, '#fffdf6', '#d1286a', [["CLEAN'S ROOM", 60], ['KNOCK KNOCK', 50]]), 0.5, 0.24, LEMON), 0.6, UP + 1.95, maxZ - 0.03, Math.PI),
  )
  const drapes = moving(curtains([hole.at, hole.floor + hole.height / 2, minZ], 0, [hole.width, hole.height], 0xffe45c))
  add(drapes)
  melt(root)
  return {
    pokeables: home.pokeables, nooks: home.nooks, talk: home.talk,
    bed: { center: V(bed.x, UP + 0.55, bed.z - 0.1), radius: 0.85, top: UP + 1.25, bounce: () => (bounce.speed = 5) },
    fix(done, treasures) {
      drapes.visible = done.includes('roof')
      prize.visible = treasures.includes('golden soap')
    },
    quilt: quiltAt,
    update(dt, t, world) {
      home.update(dt, t, world)
      updates.forEach((update) => update(dt, t, world))
    },
  }
}
