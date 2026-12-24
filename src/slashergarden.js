// Mr. Slasher's yard: a patio with a heart in it, a shed that cries, a coffin that makes coffee, and everybody who lives in between.
import * as THREE from 'three'
import { outdoors } from './daylight.js'
import { AUNTIE_OX, BERT, DOUG, GRAHAM, HAYDEN, HEAD_STONE, JUSTIN, PATTY, SHEDRICK, TAFFY, TRUNKY } from './slasherlines.js'
import { BED, GRAVES, LID, OUTSIDE, PATIO, POND, SCARECROW, SHED, SHOVEL, STUMP, TREE, WALL } from './slasheryard.js'
import { BARK, DARK, LOG, PINK, createSlasherTree, skull, tube } from './slashertree.js'
import { Heap, dice } from './stage.js'
import { Spring, box, clamp, ease, group, lumpy, mesh, painting, toon } from './look.js'
import { createDuckling } from './oddfolk.js'
import { eyes, mouth } from './folks.js'
import { melt, moving, still } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const flat = { cast: false }
const ball = (r, x = 1, y = 1, z = 1) => new THREE.SphereGeometry(r, 24, 16).scale(x, y, z)
const FONT = '"Darumadrop One", "Comic Sans MS", sans-serif'
const DOTS = 200 // to the meter
const paint = (color, rim = 0.45, grain = 0.35) => toon(color, { rim, grain })

// Forty-one stones. Thirteen of them are pink.
const slabs = () => painting(PATIO.width * DOTS, PATIO.height * DOTS, (g, w, h) => {
  const roll = dice(12)
  g.fillStyle = '#5d5273'
  g.fillRect(0, 0, w, h)
  const heart = (x, y) => {
    const [a, b] = [(x - w / 2) / (w * 0.27), -(y - h * 0.46) / (h * 0.32)]
    return (a * a + b * b - 1) ** 3 - a * a * b ** 3 < 0
  }
  const size = 76
  for (let row = 0; row * size < h; row++) {
    let x = row % 2 ? -size * 0.6 : 0
    for (; x < w;) {
      const wide = roll(size * 0.95, size * 1.5)
      const [cx, cy] = [x + wide / 2, (row + 0.5) * size]
      const inside = heart(cx, cy)
      g.fillStyle = inside ? ['#ff8fb6', '#ff7ba9', '#ffa3c4'][Math.floor(roll(0, 3))] : ['#a79bc4', '#b5a9d0', '#9a8eb9', '#aea3c9'][Math.floor(roll(0, 4))]
      g.beginPath()
      g.roundRect(x + 4, row * size + 4, wide - 8, size - 8, 20)
      g.fill()
      g.fillStyle = 'rgba(255, 255, 255, .22)'
      g.beginPath()
      g.roundRect(x + 12, row * size + 9, wide - 32, 9, 5)
      g.fill()
      for (let i = 0; i < 5; i++) {
        g.fillStyle = 'rgba(50, 30, 80, .12)'
        g.beginPath()
        g.arc(x + roll(12, wide - 12), row * size + roll(20, size - 12), roll(2, 5), 0, 7)
        g.fill()
      }
      x += wide
    }
  }
  // Where the first one landed. He drew around it, so it would be remembered.
  g.strokeStyle = '#ffffff'
  g.lineWidth = 9
  g.lineCap = g.lineJoin = 'round'
  g.setLineDash([26, 15])
  const [cx, cy] = [w * 0.79, h * 0.75]
  g.beginPath()
  g.ellipse(cx, cy, 74, 64, 0, 0, 7)
  for (const [x, y, a, b] of [[-70, -10, -122, -48], [70, -10, 118, 30], [-34, 58, -62, 104], [34, 58, 40, 112]]) {
    g.moveTo(cx + x, cy + y)
    g.lineTo(cx + a, cy + b)
  }
  for (const a of [-0.7, 0, 0.7]) {
    g.moveTo(cx, cy - 64)
    g.lineTo(cx + Math.sin(a) * 42, cy - 64 - Math.cos(a) * 36)
  }
  g.stroke()
  g.setLineDash([])
  g.fillStyle = '#ffffff'
  g.textAlign = 'center'
  g.font = `400 40px ${FONT}`
  g.fillText('POOR TOM', cx, cy + 12, 122)
})

// It always said that.
const helpful = () => painting(WALL.width * DOTS, WALL.height * DOTS, (g, w, h) => {
  for (let row = 0; row < 8; row++) {
    const high = h / 8
    g.fillStyle = ['#8a6fae', '#7f65a3', '#937ab6'][row % 3]
    g.fillRect(0, row * high, w, high)
    g.fillStyle = 'rgba(40, 20, 70, .5)'
    g.fillRect(0, (row + 1) * high - 5, w, 5)
    g.strokeStyle = 'rgba(40, 20, 70, .13)'
    g.lineWidth = 4
    for (let i = 0; i < 3; i++) {
      g.beginPath()
      for (let x = 0; x <= w; x += 22) g[x ? 'lineTo' : 'moveTo'](x, (row + 0.25 + i * 0.25) * high + Math.sin(x * 0.011 + row * 3 + i) * 4)
      g.stroke()
    }
  }
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const say = (text, y, size, color, wide) => {
    g.font = `400 ${size * DOTS}px ${FONT}`
    g.lineJoin = 'round'
    g.lineWidth = size * 34
    g.strokeStyle = 'rgba(43, 23, 69, .55)'
    g.strokeText(text, w / 2, y * DOTS, wide * DOTS)
    g.fillStyle = color
    g.fillText(text, w / 2, y * DOTS, wide * DOTS)
  }
  say('HELP', 0.48, 0.84, '#ff3b4e', 2.5)
  // He's not very good with a brush.
  g.fillStyle = '#ff3b4e'
  for (const [x, long] of [[0.78, 0.1], [1.32, 0.15], [1.92, 0.08], [2.4, 0.13]]) {
    g.beginPath()
    g.roundRect(x * DOTS, 0.72 * DOTS, 11, long * DOTS, 6)
    g.fill()
  }
  say('YOURSELF', 1.2, 0.56, '#ffe45c', 2.7)
  say('to the tomatoes', 1.66, 0.27, '#ffffff', 2.2)
})

// Everything he can make, and one thing he can't.
const buttons = () => painting(LID.width * 400, LID.height * 400, (g, w, h) => {
  g.fillStyle = '#3a2a5e'
  g.fillRect(0, 0, w, h)
  g.strokeStyle = '#ffc93f'
  g.lineWidth = 10
  g.strokeRect(14, 14, w - 28, h - 28)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const say = (text, x, y, size, color, wide) => {
    g.font = `400 ${size}px ${FONT}`
    g.fillStyle = color
    g.fillText(text, x, y, wide)
  }
  say('COFFIN', w / 2, 74, 104, '#ffe45c', w - 70)
  say('BREAK', w / 2, 168, 104, '#ffe45c', w - 90)
  g.fillStyle = '#ffffff'
  g.beginPath()
  g.roundRect(w / 2 - 52, 226, 104, 84, [8, 8, 38, 38])
  g.fill()
  g.strokeStyle = '#ffffff'
  g.lineWidth = 12
  g.beginPath()
  g.arc(w / 2 + 56, 260, 20, -1.4, 1.4)
  g.stroke()
  g.fillStyle = '#ff5f93'
  g.font = `400 58px ${FONT}`
  g.fillText('\u2665', w / 2, 268)
  ;[['BLACK', '#1f1633'], ['BLACKER', '#0d0818'], ['COCOA', '#a8653c'], ['A NAP', '#5b7bd6']].forEach(([text, color], i) => {
    const y = 366 + i * 62
    g.fillStyle = color
    g.beginPath()
    g.roundRect(46, y - 24, w - 150, 50, 14)
    g.fill()
    say(text, 46 + (w - 150) / 2, y + 2, 38, '#ffffff', w - 180)
    g.fillStyle = i === 2 ? '#7fe36a' : '#ff5f5f'
    g.beginPath()
    g.arc(w - 68, y, 20, 0, 7)
    g.fill()
  })
  say('ONE COIN. OR A HUG.', w / 2, h - 32, 26, '#cbb8ff', w - 60)
})

// --- Everybody ---

// Upright, six corners, and a lot of opinions about decaf.
function coffin(home, words) {
  const [wood, gold] = [paint(0x5b3f8f, 0.6), paint(0xffc93f, 0.8)]
  const shape = new THREE.Shape()
  ;[[-0.6, 0], [0.6, 0], [0.78, 1.72], [0.5, 2.42], [-0.5, 2.42], [-0.78, 1.72]].forEach(([x, y], i) => shape[i ? 'lineTo' : 'moveTo'](x, y))
  const slab = (deep, size, z) => new THREE.ExtrudeGeometry(shape, { depth: deep, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }).translate(0, -1.2, 0).scale(size, size, 1).translate(0, 1.2, z)
  const look = eyes(0.12, 0x5b3f8f, [[-0.19, 2.15, 0.06], [0.19, 2.15, 0.06]], { sleepy: 0.3 })
  const front = mesh(new THREE.PlaneGeometry(LID.width, LID.height), toon(0xffffff, { map: buttons(), rim: 0, grain: 0.05 }), [0, LID.y, 0.036], [0, 0, 0], flat)
  const cup = moving(group(mesh(tube(0.075, 0.055, 0.12, 20), paint(0xffffff, 0.7)), mesh(tube(0.066, 0.066, 0.01, 18), paint(0x8a4f2c), [0, 0.058, 0], [0, 0, 0], flat), mesh(new THREE.TorusGeometry(0.035, 0.011, 7, 16), paint(0xffffff, 0.7), [0.085, 0, 0])))
  cup.position.set(0, 0.36, 0.17)
  const body = group(mesh(slab(0.6, 1, -0.66), wood), mesh(slab(0.04, 0.95, -0.04), paint(0x6f51a8, 0.5)), front, mesh(box(0.7, 0.05, 0.26, 0.02), gold, [0, 0.27, 0.12]), mesh(box(0.05, 0.22, 0.05, 0.02), gold, [0.62, 1.12, 0.02]), ...look,
    // His bat wing cufflinks. It's a formal job.
    ...[-1, 1].map((side) => mesh(new THREE.ConeGeometry(0.17, 0.42, 3).scale(1, 1, 0.2), wood, [side * 0.83, 1.95, -0.3], [0, 0, side * -0.9])))
  body.position.set(LID.x, 0, LID.z)
  const lips = mouth(0.05, [0, 1.985, 0.05], 0xffe45c, 1.7)
  body.add(lips)
  let steam = 0
  const folk = home.add({
    who: JUSTIN, body, center: V(LID.x, 2.24, LID.z + 0.05), radius: 0.27, top: 2.65, look, say: [lips],
    onPoke: ({ sound }) => sound.creak(),
    onUpdate(dt, t, world) {
      cup.visible = steam > 0
      if ((steam -= dt) > 0 && !world.calm && Math.random() < dt * 14) world.particles.steam?.(V(LID.x, 0.5, LID.z + 0.17))
    },
    hides: { id: 'in the coin slot', words: 'feel in the coin slot', center: V(LID.x + 0.62, 1.1, LID.z + 0.05), radius: 0.24, from: V(LID.x + 0.6, 1.1, LID.z + 0.15), open: () => look.forEach((eye) => eye.kick(6, 4)) },
  })
  return { cup, pour: () => (steam = 6), folk, spot: V(LID.x, 0.4, LID.z + 0.17) }
}

function shed(home, words) {
  const [plank, dark] = [paint(0x7f65a3), paint(DARK)]
  const [mx, mz] = [(SHED.minX + SHED.maxX) / 2, (SHED.minZ + SHED.maxZ) / 2]
  const [wide, deep] = [SHED.maxX - SHED.minX, SHED.maxZ - SHED.minZ]
  const slope = (side) => mesh(lumpy(box(0.12, wide * 0.72, deep + 0.4, 0.04, 0, 2), 0.02, 5), paint(0x3f7c6a, 0.4, 0.7), [side * wide * 0.27, SHED.high + 0.42, 0], [0, 0, side * 0.95])
  // His face hangs over the wall, under the point of the roof.
  const look = eyes(0.16, 0x7f65a3, [[-0.24, 0, 0.06, -0.12], [0.24, 0, 0.06, -0.12]], { sleepy: 0.36 })
  const lips = mouth(0.07, [0, -0.24, 0.05], 0x2b1745, 1.5)
  const tears = [-1, 1].map((side) => moving(mesh(ball(0.04, 0.8, 1.3, 0.7), new THREE.MeshBasicMaterial({ color: 0x8fe0ff }), [side * 0.3, -0.1, 0.14], [0, 0, 0], flat)))
  const face = moving(group(mesh(lumpy(box(1.3, 0.66, 0.14, 0.08), 0.014, 7), paint(0x937ab6), [0, -0.06, -0.06]), ...look, lips, ...tears, ...[-1, 1].map((side) => mesh(box(0.26, 0.05, 0.05, 0.02), dark, [side * 0.24, 0.24, 0.08], [0, 0, side * -0.32]))))
  face.position.set(wide / 2 + 0.08, SHED.high + 0.24, 0)
  face.rotation.y = Math.PI / 2
  const wall = mesh(new THREE.PlaneGeometry(WALL.width, WALL.height), toon(0xffffff, { map: helpful(), rim: 0, grain: 0.1 }), [wide / 2 + 0.012, WALL.y, WALL.z - mz], [0, Math.PI / 2, 0], flat)
  const body = group(
    mesh(box(wide, SHED.high, deep, 0.04), plank, [0, SHED.high / 2, 0]), slope(-1), slope(1), wall,
    ...[-1, 1].map((side) => mesh(box(0.14, SHED.high + 0.05, 0.14, 0.03), dark, [wide / 2, SHED.high / 2, side * (deep / 2 - 0.02)])), mesh(box(0.1, 0.1, deep, 0.03), dark, [wide / 2, SHED.high - 0.06, 0]),
    // The door is on the other side. So is the window. He isn't very well planned.
    mesh(box(0.9, 1.7, 0.06, 0.03), dark, [0, 0.85, deep / 2 + 0.01]), mesh(ball(0.05), paint(0xffc93f, 0.8), [0.32, 0.85, deep / 2 + 0.07]), face,
  )
  body.position.set(mx, 0, mz)
  const center = V(SHED.maxX + 0.12, SHED.high + 0.34, mz)
  let sobs = 0
  home.add({
    who: SHEDRICK, body, center, radius: 0.46, top: SHED.high + 0.95, look, say: [lips], bounce: 260,
    onPoke: ({ sound }) => ((sobs = 3), sound.creak()),
    onUpdate(dt, t, { calm }, talking) {
      sobs = Math.max(talking ? 1.5 : 0, sobs - dt)
      tears.forEach((tear, i) => {
        const k = (t * 0.55 + i * 0.45) % 1
        tear.visible = sobs > 0 || k < 0.62
        tear.position.y = -0.12 - k * k * 0.9
        tear.scale.setScalar(calm ? 0.8 : 1 - k * 0.3)
      })
      face.position.y = SHED.high + 0.24 + (sobs > 0 && !calm ? Math.sin(t * 22) * 0.012 : 0)
    },
  })
}

function curb(home) {
  const stone = paint(0xc3b8dc)
  const look = eyes(0.11, 0xc3b8dc, [[-0.2, 0.25, 0.06, -0.25], [0.2, 0.25, 0.06, -0.25]])
  const lips = mouth(0.05, [0, 0.1, 0.165], 0x5a1238, 2)
  const body = group(mesh(box(1.5, 0.23, 0.3, 0.09, 0.012), stone, [0, 0.11, 0]), mesh(lumpy(ball(0.16, 1.2, 0.7, 1), 0.014, 14), paint(0xff8fb6), [0.56, 0.26, 0]), ...look, lips)
  body.position.set(PATIO.x, 0, PATIO.z - PATIO.height / 2 - 0.16)
  home.add({ who: PATTY, body, center: V(PATIO.x, 0.26, body.position.z - 0.1), radius: 0.32, top: 0.8, look, say: [lips], onPoke: ({ sound }) => sound.thud(0.3) })
}

// The bird bath. The ducks think he's the sea.
function bath(home) {
  const stone = paint(0xb9b0d2)
  const { x, z, radius } = POND
  const look = eyes(0.12, 0xb9b0d2, [[radius * 0.72, 0.36, 0.22], [radius * 0.72, 0.36, -0.22]].map(([a, y, b]) => [b, y, a]))
  const lips = mouth(0.055, [0, 0.19, radius * 0.93], 0x3b2a5c, 1.8)
  const water = moving(mesh(new THREE.CircleGeometry(radius * 0.86, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7fd6e8 }), [0, 0.37, 0], [0, 0, 0], flat))
  const ducks = Array.from({ length: 4 }, () => moving(group(createDuckling())))
  const body = group(mesh(lumpy(new THREE.LatheGeometry([[0, 0], [0.5, 0], [0.6, 0.1], [0.72, 0.36], [0.74, 0.44], [0.66, 0.44], [0.6, 0.34], [0, 0.3]].map(([r, y]) => new THREE.Vector2(r * (radius / 0.72), y)), 36), 0.014, 9), stone), water, ...ducks, ...look, lips)
  body.position.set(x, 0, z)
  body.rotation.y = 0.95
  let gulp = 0
  home.add({
    who: BERT, body, center: V(x, 0.36, z), radius: radius + 0.06, top: 1, look, say: [lips], cleans: ['rag'], rinses: true, mouth: V(x, 0.45, z),
    take(world, seconds) {
      gulp = seconds
      world.sound.sploort()
      world.particles.bubbles(V(x, 0.45, z), 26, 0.9)
    },
    onPoke: ({ sound }) => sound.bloop(),
    onUpdate(dt, t, { calm }) {
      gulp = Math.max(0, gulp - dt)
      ducks.forEach((duck, i) => {
        const a = (calm ? 0.1 : 0.35) * t * (gulp ? 3 : 1) + i * 0.52
        duck.position.set(Math.cos(a) * radius * 0.5, 0.33 + (calm ? 0 : Math.sin(t * 2.2 + i) * 0.012), Math.sin(a) * radius * 0.5)
        duck.rotation.y = -a
        duck.scale.setScalar(i ? 0.92 : 1.12)
      })
    },
  })
}

// They come in every color. Tonight they come with goosebumps.
function bed(home) {
  const { x, z, wide, deep } = BED
  const [wood, soil, leaf] = [paint(LOG), paint(0x4a3344, 0.2, 0.9), toon(0x4fae5a, { rim: 0.5, grain: 0.4 })]
  const frame = group(
    ...[-1, 1].flatMap((side) => [mesh(box(wide, 0.34, 0.1, 0.03, 0.006), wood, [0, 0.17, side * (deep / 2 - 0.05)]), mesh(box(0.1, 0.34, deep, 0.03, 0.006), wood, [side * (wide / 2 - 0.05), 0.17, 0])]), mesh(lumpy(box(wide - 0.16, 0.26, deep - 0.16, 0.05, 0, 2), 0.02, 9), soil, [0, 0.13, 0]),
    ...[[-0.7, -0.75], [0.1, -0.8], [0.8, -0.95], [-0.75, 0.1], [0.82, 0.8], [-0.6, 0.85], [0.3, 0.95]].flatMap(([px, pz], i) => {
      const tall = 1 + (i % 3) * 0.16
      return [mesh(tube(0.02, 0.026, tall + 0.2, 7), wood, [px, 0.2 + tall / 2, pz]), ...Array.from({ length: 5 }, (_, n) => mesh(new THREE.SphereGeometry(0.16, 9, 6).scale(1, 0.22, 0.6), leaf, [px + Math.cos(n * 2.4) * 0.13, 0.38 + n * tall * 0.17, pz + Math.sin(n * 2.4) * 0.13], [Math.sin(n) * 0.5, n * 2.4, 0.4]))]
    }),
  )
  frame.position.set(x, 0, z)
  // The front row.
  const spots = []
  for (const [px, pz] of [[-0.7, -0.75], [0.1, -0.8], [0.8, -0.95], [-0.75, 0.1], [0.82, 0.8], [-0.6, 0.85], [0.3, 0.95]]) for (let n = 0; n < 3; n++) spots.push([x + px + Math.cos(n * 2.1 + px) * 0.17, 0.5 + n * 0.28, z + pz + Math.sin(n * 2.1 + px) * 0.17, 0.082 + ((n * 7 + spots.length) % 3) * 0.014])
  const fruit = new Heap(spots.length, new THREE.SphereGeometry(1, 16, 12).scale(1, 0.88, 1), toon(0xffffff, { rim: 0.8, grain: 0.05 }))
  spots.forEach((_, i) => fruit.tint(i, [0xf0402f, 0xff8f26, 0xf0402f, 0xe64a8c, 0xf0402f, 0x9fce3f][i % 6]))
  const looks = new Heap(spots.length * 2, new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: 0x2b1745 }), flat)
  const place = (t, fear) => spots.forEach(([sx, sy, sz, r], i) => {
    const shake = fear * Math.sin(t * 38 + i * 2) * 0.012
    fruit.put(i, sx + shake, sy, sz, r * (1 + fear * 0.12 * Math.sin(t * 9 + i)))
    for (const side of [0, 1]) looks.put(i * 2 + side, sx + shake + r * 0.9, sy + r * 0.12, sz + (side - 0.5) * r * 0.62, r * (0.13 + fear * 0.09))
  })
  place(0, 0)
  // The one in the middle talks for all of them.
  const red = toon(0xf0402f, { rim: 0.9, grain: 0.06 })
  const look = eyes(0.1, 0xf0402f, [[-0.12, 0.08, 0.25], [0.12, 0.08, 0.25]])
  const lips = mouth(0.055, [0, -0.1, 0.285])
  const lady = group(mesh(lumpy(ball(0.3, 1.08, 0.88, 1.04), 0.012, 9), red), ...Array.from({ length: 5 }, (_, i) => mesh(new THREE.ConeGeometry(0.05, 0.22, 4).scale(1, 1, 0.3).translate(0, 0.1, 0), leaf, [0, 0.24, 0], [1.25, i * 1.257, 0, 'YXZ'])), mesh(tube(0.02, 0.026, 0.12, 7), leaf, [0, 0.3, 0]), ...look, lips)
  lady.position.set(x + 0.45, 0.98, z)
  lady.rotation.y = Math.PI / 2
  home.add({ who: AUNTIE_OX, body: lady, center: V(x + 0.45, 0.98, z), radius: 0.4, top: 1.55, look, say: [lips], bounce: 300, onPoke: ({ sound }) => sound.squelch() })
  const stake = mesh(tube(0.025, 0.03, 0.8, 8), wood, [x + 0.42, 0.4, z])
  // The last ripe one.
  const last = mesh(lumpy(ball(0.13, 1, 0.9, 1), 0.006, 12), red)
  last.visible = false
  return { parts: [frame, fruit, looks, stake, moving(last)], place, last, at: V(x + 0.8, 1.05, z + 0.3) }
}

// He's hiding. He's very bad at it.
function scarecrow(home) {
  const { x, z } = SCARECROW
  const [sack, coat, straw] = [paint(0xe3c08a, 0.4, 0.6), paint(0x4a7f8c), toon(0xffd76a, { rim: 0.4, grain: 0.6 })]
  const look = eyes(0.1, 0xe3c08a, [[-0.11, 1.6, 0.2], [0.11, 1.6, 0.2]])
  const lips = mouth(0.05, [0, 1.43, 0.225], 0x5a3a1c, 1.9)
  const hat = moving(group(mesh(tube(0.36, 0.38, 0.04, 26), paint(0x5a3f7c), [0, 0, 0]), mesh(lumpy(tube(0.14, 0.23, 0.3, 18), 0.018, 9), paint(0x5a3f7c), [0, 0.16, 0]), mesh(tube(0.236, 0.24, 0.06, 20), paint(PINK), [0, 0.05, 0])))
  hat.position.set(0, 1.78, 0)
  const tufts = (px, py, n, lean) => Array.from({ length: n }, (_, i) => mesh(new THREE.ConeGeometry(0.016, 0.2, 4), straw, [px, py, 0], [Math.sin(i * 2.4) * 0.7, 0, lean + Math.cos(i * 2.4) * 0.6]))
  // His new arms, once somebody has picked them up. They're knitted.
  const arms = moving(group(...[-1, 1].map((side) => {
    const arm = group(...Array.from({ length: 6 }, (_, i) => mesh(ball(0.075, 1.15, 0.8, 0.8), paint(i % 2 ? 0xfff3d6 : 0xff5f93), [side * (0.05 + i * 0.11), 0, 0])), mesh(ball(0.1), paint(0x8c5bd6), [side * 0.74, 0, 0]))
    arm.position.set(side * 0.24, 1.16, 0.02)
    arm.name = 'arm'
    return arm
  })))
  const body = group(
    mesh(tube(0.035, 0.04, 1.3, 9), paint(LOG), [0, 0.6, -0.04]), mesh(tube(0.03, 0.03, 1.15, 9).rotateZ(Math.PI / 2), paint(LOG), [0, 1.17, -0.06]),
    mesh(lumpy(ball(0.24, 1, 1.02, 0.94), 0.014, 12), sack, [0, 1.56, 0]), mesh(lumpy(tube(0.21, 0.32, 0.72, 18), 0.02, 9), coat, [0, 0.98, 0]), ...[0.8, 1, 1.18].map((y) => mesh(ball(0.026), paint(0xffd84a), [0, y, 0.29 - (y - 0.8) * 0.18])),
    ...tufts(0, 0.62, 9, Math.PI), ...tufts(-0.5, 1.17, 5, 1.5), ...tufts(0.5, 1.17, 5, -1.5), ...tufts(0, 1.33, 8, 0), hat, arms, ...look, lips,
  )
  body.position.set(x, 0, z)
  body.rotation.y = 1.15
  const lift = new Spring(0, 90, 8)
  let open = 0
  let full = false
  let hides = 0
  home.add({
    who: HAYDEN, body, center: V(x, 1.4, z), radius: 0.45, top: 2.3, look, say: [lips],
    onPoke: ({ sound }) => ((lift.speed = 3), (hides = 2.4), sound.crinkle()),
    onUpdate(dt, t, { calm }) {
      open = Math.max(0, open - dt)
      hides = Math.max(0, hides - dt)
      lift.target = open ? 0.32 : full && !calm && Math.sin(t * 0.8) > 0.93 ? 0.05 : 0
      hat.position.y = 1.78 + clamp(lift.update(dt), 0, 0.5)
      hat.rotation.z = lift.value * 0.9
      if (!arms.visible) return
      // Now and then he counts to ten. Nobody told him who's looking.
      const k = hides > 0 || Math.sin(t * 0.33) > 0.8 ? 1 : 0
      arms.children.forEach((arm, i) => {
        const side = i ? 1 : -1
        arm.rotation.y = ease(arm.rotation.y, k * -side * 1.95, 7, dt)
        arm.rotation.z = ease(arm.rotation.z, k * side * 0.62 + (1 - k) * side * (calm ? 0.1 : 0.12 + Math.sin(t * 2.2 + i) * 0.12), 7, dt)
      })
    },
    hides: { id: "under Hayden's hat", words: "look under Hayden's hat", center: V(x, 1.86, z), radius: 0.36, from: V(x + 0.2, 1.95, z), open: () => (open = 1.7), restless: (yes) => (full = yes) },
  })
  return arms
}

const STONES = [
  { who: HEAD_STONE, lines: [['HERE LIES', 52], ['A SANDWICH', 70], ['2 min. old', 44]], shape: 0 },
  { who: GRAHAM, lines: [['HERE LIES', 52], ['MY LAWN', 74], ['MOWER', 80], ['it ran.', 44]], shape: 1 },
  { who: TAFFY, lines: [['HERE LEIS', 52], ['A BROOM', 80], ['swept away', 48]], shape: 2 },
]
function graves(home, words) {
  GRAVES.forEach(({ x, z }, i) => {
    const { who, lines, shape } = STONES[i]
    const tone = [0xa9a2c0, 0x9b94b8, 0xb5aecb][i]
    const stone = paint(tone, 0.5, 0.6)
    const look = eyes(0.085, tone, [[-0.13, 0.84, 0.1], [0.13, 0.84, 0.1]], { sleepy: 0.3 })
    const lips = mouth(0.035, [0, 0.72, 0.12], 0x2b1745, 1.8)
    const board = words.board(0.56, 0.44, lines, ['#a9a2c0', '#9b94b8', '#b5aecb'][i], '#3d2f55')
    board.position.set(0, 0.42, 0.112)
    const body = group(mesh(lumpy(box(0.72, 0.86, 0.2, 0.06, 0, 4), 0.012, 8), stone, [0, 0.42, 0]), mesh(shape === 1 ? tube(0.36, 0.36, 0.2, 30).rotateX(Math.PI / 2) : shape ? box(0.5, 0.3, 0.2, 0.08) : ball(0.36, 1, 0.6, 0.29), stone, [0, 0.8, 0]), board, mesh(lumpy(ball(0.5, 0.95, 0.24, 1.3), 0.02, 8), paint(0x5f8f62, 0.2, 0.8), [0, 0.02, 0.62]), mesh(ball(0.05), paint([0xff5f93, 0xffd84a, 0xffffff][i], 0.7), [0.22, 0.2, 0.7]), mesh(ball(0.05), paint([0xffd84a, 0xff5f93, 0xff9dc8][i], 0.7), [-0.16, 0.2, 0.86]), ...look, lips)
    body.position.set(x, 0, z)
    body.rotation.set(0, -Math.PI / 2 + (i - 1) * 0.12, (i - 1) * -0.05)
    const lean = new Spring(0, 80, 7)
    let open = 0
    let full = false
    home.add({
      who, body, center: V(x - 0.05, 0.62, z), radius: 0.46, top: 1.35, look, say: [lips], onPoke: ({ sound }) => ((lean.speed = 2), sound.thud(0.25)),
      onUpdate(dt, t, { calm }) {
        open = Math.max(0, open - dt)
        lean.target = open ? 0.34 : full && !calm && Math.sin(t * 0.7) > 0.94 ? 0.05 : 0
        body.rotation.x = -lean.update(dt)
      },
      ...(i === 1 && { hides: { id: 'under Graham', words: 'look under Graham', center: V(x - 0.2, 0.14, z), radius: 0.34, from: V(x - 0.3, 0.16, z), open: () => (open = 1.5), restless: (yes) => (full = yes) } }),
    })
  })
}

function shovel(home) {
  const [steel, wood] = [paint(0xb9c6d6, 0.9), paint(0xc98f55)]
  const look = eyes(0.075, 0xb9c6d6, [[-0.085, 0.42, 0.07], [0.085, 0.42, 0.07]])
  const lips = mouth(0.04, [0, 0.27, 0.075], 0x2b1745, 1.6)
  const body = group(mesh(lumpy(box(0.36, 0.44, 0.07, 0.09, 0, 4), 0.008, 9), steel, [0, 0.32, 0]), mesh(new THREE.CapsuleGeometry(0.028, 0.72, 5, 12), wood, [0, 0.88, 0]), mesh(new THREE.TorusGeometry(0.09, 0.024, 8, 20), wood, [0, 1.35, 0]), mesh(lumpy(ball(0.22, 1, 0.4, 1), 0.02, 12), paint(0x4a3344, 0.2, 0.9), [0, 0.03, 0]), ...look, lips)
  body.position.set(SHOVEL.x, 0, SHOVEL.z)
  body.rotation.set(0, -0.7, 0.12)
  const digs = new Spring(0, 120, 6)
  home.add({
    who: DOUG, body, center: V(SHOVEL.x, 0.5, SHOVEL.z), radius: 0.36, top: 1.65, look, say: [lips], onPoke: ({ sound }) => sound.clang(),
    onUpdate: (dt) => (body.rotation.x = digs.update(dt)),
  })
  return { nod: () => (digs.speed = 7) }
}

// The biggest one here, and the oldest, and the best mood of all.
function face(home) {
  const bark = paint(BARK, 0.35, 0.7)
  const look = eyes(0.2, BARK, [[-0.33, 2.02, 1.14, -0.1], [0.33, 2.02, 1.14, -0.1]], { sleepy: 0.42 })
  const lips = mouth(0.11, [0, 1.5, 1.2], 0x3b1f2c, 1.9)
  const body = group(...look, lips, mesh(lumpy(ball(0.17, 1, 1.2, 1), 0.03, 11), bark, [0, 1.77, 1.2]), ...[-1, 1].map((side) => mesh(lumpy(new THREE.CapsuleGeometry(0.05, 0.3, 5, 10).rotateZ(Math.PI / 2), 0.02, 12), paint(0x5a7f6a, 0.4, 0.8), [side * 0.34, 2.31, 1.13], [0, 0, side * -0.18])))
  body.position.set(TREE.x, 0, TREE.z)
  home.add({ who: TRUNKY, body, center: V(TREE.x, 1.85, TREE.z + 1.15), radius: 0.62, top: 2.75, look, say: [lips], onPoke: ({ sound }) => sound.creak() })
}

// Who came by air. He holds the gate open now.
export function createIggy(words) {
  const stone = paint(0x9aa0b8, 0.5, 0.8)
  const look = eyes(0.1, 0x9aa0b8, [[-0.12, 0.33, 0.24, -0.15], [0.12, 0.33, 0.24, -0.15]])
  const lips = mouth(0.05, [0, 0.17, 0.3], 0x2b1745, 1.7)
  const letter = group(words.board(0.62, 0.36, [['I KNOW WHERE', 62], ['YOU CLEAN', 78]], '#fff6df', '#e0304a'), mesh(box(0.64, 0.38, 0.012, 0.01), toon(0xfff6df, { rim: 0.3 }), [0, 0, -0.012]))
  letter.position.set(0, 0.62, 0.03)
  letter.rotation.set(-0.1, 0, 0.07)
  const band = mesh(new THREE.TorusGeometry(0.275, 0.012, 6, 34).scale(1.1, 0.9, 1), paint(0xe0304a), [0, 0.2, 0], [0, Math.PI / 2, 0.2])
  const note = moving(group(mesh(lumpy(new THREE.SphereGeometry(0.315, 20, 8, 0, 6.283, 1.5, 0.72).scale(1.06, 0.86, 0.98), 0.012, 13), toon(0xfff6df, { rim: 0.3, side: THREE.DoubleSide }), [0, 0.19, 0]), band))
  const body = group(mesh(lumpy(new THREE.IcosahedronGeometry(0.31, 3).scale(1.06, 0.84, 0.98), 0.045, 7), stone, [0, 0.22, 0]), note, ...look, lips)
  return { body, look, lips, note, letter }
}

export function createSlasherGarden(home, add, words) {
  const { minX, maxX, minZ, maxZ, gate } = OUTSIDE
  const roll = dice(23)
  const paved = (x, z) => (Math.abs(x) < PATIO.width / 2 + 0.1 && Math.abs(z - PATIO.z) < PATIO.height / 2 + 0.3) || (Math.abs(x) < 0.7 && z > 3) || Math.hypot(x - TREE.x, z - TREE.z) < 1.6 || (x < SHED.maxX + 0.2 && z < 0) || Math.hypot(x - POND.x, z - POND.z) < 0.85
  add(mesh(new THREE.CircleGeometry(60, 60).rotateX(-Math.PI / 2), toon(0x6fae72, { grain: 0.5, rim: 0 }), [0, 0, 0], [0, 0, 0], flat))
  const stone = paint(0xa79bc4)
  const [road, walk] = [toon(0x6a5f98, { grain: 0.4, rim: 0 }), toon(0xd9b8c4, { grain: 0.3, rim: 0 })]
  const strip = (w, d, x, y, z, what) => mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), what, [x, y, z], [0, 0, 0], flat)
  add(melt(still(group(
    strip(80, 1.5, 0, 0.008, 7.3, walk), strip(80, 5, 0, 0.006, 10.5, road), strip(80, 1.5, 0, 0.008, 13.7, walk),
    ...Array.from({ length: 7 }, (_, i) => mesh(lumpy(tube(0.3, 0.32, 0.05, 12), 0.03, 6), stone, [Math.sin(i * 2.2) * 0.24, 0.015, 3.75 + i * 0.52], [0, i, 0])),
  ))))
  add(mesh(new THREE.PlaneGeometry(PATIO.width, PATIO.height).rotateX(-Math.PI / 2), toon(0xffffff, { map: slabs(), rim: 0, grain: 0.12 }), [PATIO.x, 0.012, PATIO.z], [0, 0, 0], flat))
  const tree = createSlasherTree()
  tree.position.set(TREE.x, 0, TREE.z)
  add(melt(still(tree)))
  // The woods behind him: only shapes, and one of them waves.
  const woods = new Heap(36, lumpy(new THREE.ConeGeometry(1.7, 6.4, 9, 4).translate(0, 3, 0), 0.16, 2), outdoors(new THREE.MeshBasicMaterial({ color: 0xffffff }), 0x5560b8), { cast: false, receive: false })
  for (let i = 0; i < 36; i++) {
    const [a, far] = [Math.PI * (0.98 + (i / 35) * 1.04), 14 + (i % 3) * 3.2]
    woods.put(i, Math.cos(a) * far, -0.2, Math.sin(a) * far - 1, 0.8 + (i % 4) * 0.22, [0, i, Math.sin(i * 3) * 0.05])
    woods.tint(i, [0x6b5a9c, 0x7d66a6, 0x8f74b0][i % 3])
  }
  // And hills all around the town, going to bed.
  const hills = new Heap(16, new THREE.SphereGeometry(1, 26, 12), outdoors(new THREE.MeshBasicMaterial({ color: 0xffffff }), 0x5a63b4), { cast: false, receive: false })
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + 0.2
    hills.setMatrixAt(i, new THREE.Matrix4().compose(V(Math.cos(a) * 50, -1.5, Math.sin(a) * 50), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2 - a, 0)), V(13 + (i % 3) * 3, 6 + ((i * 7) % 4) * 1.2, 5)))
    hills.tint(i, [0x8a78b8, 0x9a82bc, 0x7d72b0][i % 3])
  }
  const blades = new Heap(420, new THREE.ConeGeometry(0.02, 0.19, 4).translate(0, 0.08, 0), toon(0x4f9460, { rim: 0 }), flat)
  for (let i = 0; i < 420; i++) {
    let [x, z] = [0, 0]
    do [x, z] = [roll(minX, maxX), roll(minZ, maxZ)]
    while (paved(x, z))
    blades.put(i, x, 0, z, roll(0.6, 1.5), [roll(-0.3, 0.3), roll(0, 3), roll(-0.3, 0.3)])
  }
  const shrooms = new Heap(26, new THREE.SphereGeometry(0.09, 12, 7, 0, 6.283, 0, 1.6).translate(0, 0.1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), flat)
  const stems = new Heap(26, tube(0.022, 0.03, 0.11, 7).translate(0, 0.05, 0), paint(0xfff3e4), flat)
  for (let i = 0; i < 26; i++) {
    const a = i * 0.7
    const [x, z] = i < 14 ? [TREE.x + Math.cos(a) * (1.75 + (i % 3) * 0.22), TREE.z + Math.sin(a) * (1.75 + (i % 3) * 0.22)] : [roll(minX + 0.3, minX + 1.2) * (i % 2 ? 1 : -1), roll(-1, maxZ - 0.5)]
    const size = roll(0.7, 1.5)
    shrooms.put(i, x, 0, z, size, [0, a, 0])
    shrooms.tint(i, [0x8ff0d2, 0xffa8e0, 0xa8d0ff][i % 3])
    stems.put(i, x, 0, z, size, [0, a, 0])
  }
  // A crooked fence. He built it to keep people safe from him.
  const spots = []
  for (let z = minZ; z <= maxZ; z += 0.46) spots.push([minX - 0.08, z, 1], [maxX + 0.08, z, 1])
  for (let x = minX; x <= maxX + 0.01; x += 0.46) spots.push([x, minZ - 0.1, 0], ...(Math.abs(x - gate.x) > gate.wide / 2 + 0.2 ? [[x, maxZ + 0.1, 0]] : []))
  const point = new THREE.Shape()
  ;[[-0.14, 0], [0.14, 0], [0.14, 1.05], [0, 1.3], [-0.14, 1.05]].forEach(([x, y], i) => point[i ? 'lineTo' : 'moveTo'](x, y))
  const planks = new Heap(spots.length, new THREE.ExtrudeGeometry(point, { depth: 0.05, bevelEnabled: false }).translate(0, -0.05, -0.025), toon(0xffffff, { rim: 0.35, grain: 0.7 }))
  spots.forEach(([x, z, turned], i) => {
    planks.put(i, x, Math.sin(i * 2.9) * 0.07 - 0.04, z, 1, [0, turned * (Math.PI / 2), Math.sin(i * 5.1) * 0.09])
    planks.tint(i, [0x7a6593, 0x6b5a86, 0x8a74a4][(i * 5) % 3])
  })
  add(hills, woods, blades, shrooms, stems, planks)

  const sign = (w, h, lines, paper, ink, x, y, z, turn = 0, lean = 0) => {
    const board = words.board(w, h, lines, paper, ink)
    board.position.set(0, 0, 0.032)
    const made = group(mesh(box(w + 0.1, h + 0.1, 0.05, 0.03), paint(DARK)), board)
    made.position.set(x, y, z)
    made.rotation.set(0, turn, lean)
    return group(made, mesh(box(0.07, y, 0.06, 0.02), paint(LOG), [x - Math.sin(turn) * 0.05, y / 2, z - Math.cos(turn) * 0.05]))
  }
  const post = (side) => {
    const head = skull()
    head.position.set(side * (gate.wide / 2 + 0.08), 1.72, maxZ + 0.1)
    head.rotation.y = Math.PI
    return [mesh(box(0.24, 1.62, 0.24, 0.05, 0.008), paint(DARK), [side * (gate.wide / 2 + 0.08), 0.76, maxZ + 0.1]), head]
  }
  const out = words.board(1.4, 0.42, [['THANK YOU', 72], ['for not screaming', 54]], '#f4efe6', '#3d2f55')
  out.position.set(0, 0.62, maxZ + 0.03)
  out.rotation.y = Math.PI
  add(melt(still(group(
    ...[-1, 1].flatMap(post), mesh(box(gate.wide - 0.1, 0.74, 0.08, 0.04), paint(0x54382d), [0, 0.6, maxZ + 0.1]), out,
    sign(0.98, 0.6, [['THIS IS', 56], ['TOMATO', 92], ['honest', 50]], '#ffe45c', '#c22a30', -2.75, 0.86, 3.85, 0.5, 0.05),
    sign(0.86, 0.52, [['NOBODY', 78], ['really. nobody.', 44]], '#f4efe6', '#3d2f55', -0.95, 0.52, -5.72, 0.3, -0.07),
    // Where he knits: a stump, a lot of wool, and a kettle bell he uses as a pincushion.
    ...stump(),
  ))))

  face(home)
  shed(home, words)
  curb(home)
  graves(home, words)
  const machine = coffin(home, words)
  bath(home)
  const tomatoes = bed(home)
  add(...tomatoes.parts)
  const arms = scarecrow(home)
  const doug = shovel(home)

  // What people saw from the street, and why they ran.
  const tape = (from, to, y) => {
    const [a, b] = [V(...from), V(...to)]
    const long = a.distanceTo(b)
    const strip3 = painting(1024, 64, (g) => {
      g.fillStyle = '#ffd21f'
      g.fillRect(0, 0, 1024, 64)
      g.fillStyle = '#2b1745'
      g.font = `400 42px ${FONT}`
      g.textBaseline = 'middle'
      for (let i = 0; i < 2; i++) g.fillText('SQUEAKY LINE   DO NOT CROSS (please)', 14 + i * 512, 34, 490)
    })
    const band = new THREE.PlaneGeometry(long, 0.11, 18, 1)
    const p = band.attributes.position
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - 0.16 * (1 - (p.getX(i) / (long / 2)) ** 2))
    const print = toon(0xffffff, { map: strip3, rim: 0, grain: 0 })
    // One for each side, or half the street could only read it in a mirror.
    const sides = [0, Math.PI].map((turn) => mesh(band, print, [(a.x + b.x) / 2, y, (a.z + b.z) / 2], [0, turn - Math.atan2(b.z - a.z, b.x - a.x), 0], flat))
    return [...sides, ...[a, b].map(({ x, z }) => mesh(tube(0.022, 0.03, y + 0.08, 7), paint(LOG), [x, (y + 0.08) / 2, z]))]
  }
  const marker = (n, x, z, turn) => {
    const board = words.board(0.2, 0.2, [[String(n), 118]], '#ffd21f', '#2b1745')
    board.position.set(0, 0.11, 0.05)
    board.rotation.x = -0.4
    const made = group(mesh(new THREE.ConeGeometry(0.17, 0.26, 4).rotateY(Math.PI / 4).scale(1, 1, 0.6), paint(0xffd21f), [0, 0.12, 0]), board)
    made.position.set(x, 0, z)
    made.rotation.y = turn
    return made
  }
  const evidence = group(...tape([-2.55, 0, -0.75], [-2.55, 0, 2.9], 0.78), ...tape([2.55, 0, -0.75], [2.55, 0, 2.2], 0.78), marker(1, -2.6, 3.35, 0.4), marker(2, 2.65, 2.9, -0.5), marker(3, -4.75, 0.25, 1.2), marker(4, 2.45, -2.45, -0.3))
  add(evidence)

  // Bats, in their nightcaps. They work days.
  const bats = [[-2.5, 3.03, -1.55], [-1.95, 3.05, -1.6], [2.9, 4.0, -1.85]].map(([x, y, z], i) => {
    const dark = paint([0x6a4f94, 0x55407c, 0x7a5a86][i], 0.7)
    const wing = new THREE.Shape()
    ;[[0, 0], [0.2, 0.06], [0.26, -0.1], [0.17, -0.07], [0.13, -0.17], [0.07, -0.09], [0, -0.14]].forEach(([a, b], n) => wing[n ? 'lineTo' : 'moveTo'](a, b))
    const made = group(mesh(ball(0.11, 1, 1.15, 0.9), dark, [0, -0.22, 0]), ...[-1, 1].map((side) => mesh(new THREE.ShapeGeometry(wing).scale(side * 0.9, 1.4, 1), toon([0x6a4f94, 0x55407c, 0x7a5a86][i], { side: THREE.DoubleSide }), [side * 0.05, -0.15, 0.03], [0, side * -0.7, 0])), mesh(new THREE.ConeGeometry(0.085, 0.24, 12).rotateX(Math.PI), paint([PINK, 0x8fe0d0, 0xffe07a][i]), [0, -0.4, 0]), mesh(ball(0.028), paint(0xffffff), [0, -0.53, 0]), ...[-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.02, 0.006, 5, 10, Math.PI), new THREE.MeshBasicMaterial({ color: 0x2b1745 }), [side * 0.04, -0.26, 0.095], [0, 0, 0], flat)))
    made.position.set(x, y, z)
    add(made)
    return made
  })
  const flies = new Heap(26, new THREE.SphereGeometry(0.022, 7, 5), new THREE.MeshBasicMaterial({ color: 0xfff29a }), { cast: false, receive: false })
  add(flies)
  let fear = 0

  return {
    machine, doug, arms, tomatoes,
    scared: false, // whether he's breathing in
    update(dt, t, { calm, humming }) {
      const was = fear
      fear = ease(fear, this.scared ? 1 : humming ? 0.22 : 0, 5, dt)
      if (fear > 0.01 || was > 0.01) tomatoes.place(calm ? 0 : t, fear)
      bats.forEach((bat, i) => (bat.rotation.z = calm ? 0 : Math.sin(t * 0.9 + i * 2) * 0.09))
      for (let i = 0; i < 26; i++) {
        const k = calm ? i : t * 0.22 + i * 1.7
        flies.put(i, Math.sin(k * 1.1 + i) * 6.6, 0.7 + (i % 5) * 0.4 + Math.sin(k * 2.3) * 0.35, Math.cos(k * 0.9 + i * 2.1) * 5.6, 0.45 + 0.75 * Math.max(0, Math.sin((calm ? 0 : t * 1.5) + i * 2.6)))
      }
    },
  }
}

function stump() {
  const [log, top] = [paint(LOG, 0.3, 0.7), paint(0xe8c493, 0.3, 0.5)]
  const { x, z, high } = STUMP
  const wool = (r, color, px, py, pz) => [mesh(ball(r), paint(color, 0.5, 0.6), [px, py, pz]), ...[0.4, 1.4, 2.4].map((a) => mesh(new THREE.TorusGeometry(r * 0.99, r * 0.09, 6, 24), paint(color, 0.7, 0.4), [px, py, pz], [a, a * 2, 0], flat))]
  return [
    mesh(lumpy(tube(0.38, 0.46, high, 18), 0.03, 6), log, [x, high / 2, z]), mesh(tube(0.36, 0.36, 0.02, 24), top, [x, high + 0.005, z]), ...[0.12, 0.22, 0.3].map((r) => mesh(new THREE.TorusGeometry(r, 0.008, 5, 26).rotateX(Math.PI / 2), log, [x, high + 0.018, z], [0, 0, 0], flat)),
    ...wool(0.21, 0xff5f93, x + 0.72, 0.2, z - 0.35), ...wool(0.16, 0x8c5bd6, x + 0.95, 0.15, z + 0.12), ...wool(0.13, 0x7ed9b0, x + 0.6, 0.12, z + 0.35),
  ]
}
