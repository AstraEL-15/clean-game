// The front gates of everybody Clean can visit, now or one day, as you see them from the street.
// Everything is built with the gate at 0, 0 and the street on the +z side.
import * as THREE from 'three'
import { COLORS, box as rounded, group, mesh, painting, toon } from './look.js'
import { facade as familyFront } from './familyyard.js'
import { facade as herFront, pump } from './garden.js'
import { FAMILY_HOUSE, OUTSIDE as FAMILY } from './familyhouse.js'
import { HER_HOUSE, OUTSIDE as HERS } from './herhouse.js'
import { Heap } from './stage.js'
import { eyes } from './folks.js'
import { paint } from './townhouses.js'
import { createSlasherTree } from './slashertree.js'
import { stripes } from './yard.js'

// There's a whole town of these, and most of it is far away: half as round is round enough.
const box = (w, h, d, radius, lump) => rounded(w, h, d, radius, lump, 2)

const NONE = [0, 0, 0]
const WHITE = 0xffffff
const tube = (top, bottom, tall, sides = 22) => new THREE.CylinderGeometry(top, bottom, tall, sides)
const ball = (r, x = 1, y = 1, z = 1) => new THREE.SphereGeometry(r, r > 0.8 ? 24 : 16, r > 0.8 ? 16 : 10).scale(x, y, z)
const at = (part, x, y, z, turn = 0) => {
  part.position.set(x, y, z)
  part.rotation.y = turn
  return part
}
// A fence along the street and round both corners, with the gate left out. plank: one board of it.
function fence({ left, right, deep, gap = 0.72, step = 0.42, plank, colors = [WHITE], holes = [] }) {
  const spots = []
  for (let x = -left; x <= right; x += step) if (Math.abs(x) > gap && !holes.some(([from, to]) => x > from && x < to)) spots.push([x, 0, 0])
  for (let z = step; z < deep; z += step) spots.push([-left, -z, 1], [right, -z, 1])
  const heap = new Heap(spots.length, plank, toon(WHITE, { rim: 0.3, grain: 0.25 }))
  spots.forEach(([x, z, turned], i) => {
    heap.put(i, x, 0, z, 1 + Math.sin(i * 2.7) * 0.05, [0, turned * (Math.PI / 2), Math.sin(i * 5.1) * 0.05])
    heap.tint(i, colors[(i * 5) % colors.length])
  })
  heap.computeBoundingSphere()
  heap.frustumCulled = true
  return heap
}
const path = (color, wide, long) => mesh(box(wide, 0.05, long, 0.02), paint(color, { grain: 0.3 }), [0, 0.005, -long / 2], NONE, { cast: false })
const gate = (post, top, door, words) => {
  words.position.set(0, 0.56, 0.05)
  return group(...[-1, 1].flatMap((side) => [mesh(box(0.18, 1.35, 0.18, 0.04), paint(post), [side * 0.72, 0.6, 0]), at(top(), side * 0.72, 1.42, 0)]), mesh(box(1.2, 0.8, 0.08, 0.03), paint(door), [0, 0.52, 0]), words)
}

const plank = (w, h) => box(w, h, 0.06, 0.028, 0, 1).translate(0, h / 2 - 0.05, 0)
const popsicle = (() => {
  const shape = new THREE.Shape()
  shape.absarc(0, 0.92, 0.12, 0, Math.PI)
  shape.lineTo(-0.12, 0)
  shape.lineTo(0.12, 0)
  return new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: false })
})()

// Every door to the outside, closed. From the street that's all there is to see of them.
const shutDoors = ({ doors }, colors) => doors.filter(({ between }) => between.includes('outside')).map((door) => {
  const { id, across, at: along, width, height, side } = door
  const [paintwork, panel] = colors[id] ?? [WHITE, WHITE]
  const out = side === 'south' || side === 'east' ? 0.06 : -0.06
  const leaf = group(
    mesh(box(width, height, 0.08, 0.02), paint(paintwork), [0, height / 2, 0]), ...(door.rolls ? [0.4, 0.95, 1.5] : [0.55, 1.45]).map((y) => mesh(box(width * 0.74, door.rolls ? 0.36 : 0.62, 0.1, 0.03), paint(panel), [0, y, 0])),
    ...(door.rolls ? [] : [mesh(ball(0.05), paint(0xffc21a, { rim: 0.8 }), [width * 0.38, 0.98, 0.08])]),
  )
  leaf.rotation.y = across === 'x' ? Math.PI / 2 : 0
  leaf.position.set(across === 'x' ? door.x + out : along, 0, across === 'x' ? along : door.z + out)
  return leaf
})

// Four walls of green water, with somebody in it.
const murky = () => painting(1024, 384, (g) => {
  const water = g.createLinearGradient(0, 0, 0, 384)
  water.addColorStop(0, '#8fe6d4')
  water.addColorStop(0.5, '#3fae9f')
  water.addColorStop(1, '#1f6d6a')
  g.fillStyle = water
  g.fillRect(0, 0, 1024, 384)
  // Weeds, gravel, and three faces against the glass.
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = ['#2f8a4a', '#49b05a', '#1f6d4a'][i % 3]
    g.lineWidth = 12 + (i % 4) * 4
    g.lineCap = 'round'
    const x = 20 + i * 40
    g.beginPath()
    g.moveTo(x, 384)
    g.bezierCurveTo(x - 30, 300, x + 34, 240, x + (i % 2 ? 12 : -12), 170 - (i * 53) % 90)
    g.stroke()
  }
  for (let i = 0; i < 70; i++) {
    g.fillStyle = ['#ff9dc2', '#ffd21f', '#8fe3ff', '#c9a6ff'][i % 4]
    g.beginPath()
    g.ellipse(i * 15, 372 + (i % 3) * 5, 12, 9, 0, 0, 7)
    g.fill()
  }
  for (const [x, y, r, color] of [[300, 150, 34, '#ff8c33'], [730, 190, 46, '#ffd86b'], [560, 110, 30, '#c77fe0']]) {
    g.fillStyle = color
    g.beginPath()
    g.arc(x, y, r, 0, 7)
    g.fill()
    for (const side of [-1, 1]) {
      g.fillStyle = '#ffffff'
      g.beginPath()
      g.arc(x + side * r * 0.4, y - r * 0.2, r * 0.32, 0, 7)
      g.fill()
      g.fillStyle = '#2b1745'
      g.beginPath()
      g.arc(x + side * r * 0.36, y - r * 0.16, r * 0.16, 0, 7)
      g.fill()
    }
  }
  g.strokeStyle = 'rgba(255, 255, 255, .35)'
  g.lineWidth = 16
  for (const x of [90, 130, 640]) {
    g.beginPath()
    g.moveTo(x, 40)
    g.lineTo(x - 50, 200)
    g.stroke()
  }
})

// What you see of Sir Plus's shop from the street, once it's open: shelves, umbrellas, and him, waving.
const fullShop = () => painting(1024, 620, (g) => {
  const warm = g.createRadialGradient(512, 260, 60, 512, 300, 660)
  warm.addColorStop(0, '#9a6be0')
  warm.addColorStop(1, '#3a2360')
  g.fillStyle = warm
  g.fillRect(0, 0, 1024, 620)
  g.fillStyle = '#e8b04a'
  g.beginPath()
  g.moveTo(0, 620)
  g.lineTo(150, 470)
  g.lineTo(874, 470)
  g.lineTo(1024, 620)
  g.fill()
  const blob = (x, y, w, h, color, turn = 0) => {
    g.fillStyle = color
    g.beginPath()
    g.ellipse(x, y, w, h, turn, 0, 7)
    g.fill()
  }
  const slab = (x, y, w, h, color, round = 8) => {
    g.fillStyle = color
    g.beginPath()
    g.roundRect(x, y, w, h, round)
    g.fill()
  }
  const colors = ['#ff5f93', '#37b6ff', '#ffd21f', '#57d46a', '#ff8c33', '#8fe3cf', '#ffffff']
  // Umbrellas, for a town without rain.
  for (let i = 0; i < 8; i++) {
    g.fillStyle = colors[i % 7]
    g.beginPath()
    g.arc(70 + i * 128, 88 + (i % 2) * 22, 74, Math.PI, 0)
    g.fill()
    slab(66 + i * 128, 88 + (i % 2) * 22, 8, 46, '#c9722e', 3)
  }
  // Shelves on both sides, and a lot of ducks.
  for (const left of [24, 716]) for (let row = 0; row < 3; row++) {
    const y = 262 + row * 92
    slab(left, y, 284, 14, '#ffd99a', 4)
    for (let i = 0; i < 7; i++) {
      const [x, color] = [left + 24 + i * 39, colors[(i * 3 + row * 2) % 7]]
      if ((i + row) % 3 === 0) {
        blob(x, y - 15, 18, 14, '#ffd21f')
        blob(x + 6, y - 33, 11, 11, '#ffd21f')
        blob(x + 18, y - 31, 7, 4, '#ff8c33')
      } else if ((i + row) % 3 === 1) slab(x - 15, y - 46, 30, 46, color, 6)
      else blob(x, y - 21, 17, 21, color)
    }
  }
  // Him, behind his counter. He saw you.
  blob(512, 352, 62, 84, '#c9dbe8')
  slab(500, 326, 24, 66, '#e0345f', 4)
  slab(479, 347, 66, 24, '#e0345f', 4)
  blob(512, 236, 50, 54, '#c9dbe8')
  blob(512, 206, 58, 34, '#ffb04a')
  blob(512, 150, 24, 40, '#ff5f93')
  slab(474, 228, 76, 24, '#2b1745', 9)
  for (const x of [494, 530]) {
    blob(x, 238, 15, 16, '#ffffff')
    blob(x, 242, 7, 8, '#2b1745')
  }
  blob(512, 272, 36, 11, '#ffd98a')
  g.lineCap = 'round'
  g.lineWidth = 22
  g.strokeStyle = '#8fa3c0'
  for (const side of [-1, 1]) {
    g.beginPath()
    g.moveTo(512 + side * 56, 316)
    g.lineTo(512 + side * 112, 262)
    g.lineTo(512 + side * 104, 186)
    g.stroke()
    blob(512 + side * 103, 170, 22, 24, '#e0345f')
  }
  slab(330, 408, 364, 96, '#e0345f', 12)
  slab(316, 394, 392, 26, '#ffd99a', 10)
})

// words: from createWords(). Each says what to draw, and what of it moves. open, shut: a part that's only there while somebody lets you in, or doesn't.
export const FRONTS = {
  family(words, { left, right, deep }) {
    const lemon = () => mesh(ball(0.17, 1, 1.25, 1), paint(0xffe233, { rim: 0.6 }))
    const house = at(group(familyFront(), ...shutDoors(FAMILY_HOUSE, { Doorbella: [0x22a39f, 0x8fe8dc], Rolf: [0xffe233, 0xfff3a0], Bach: [0x9fd84a, 0xd6f5a0] })), -FAMILY.gate.x, 0, -FAMILY.maxZ)
    return { root: group(house, path(0xffe28a, 0.9, FAMILY.maxZ - 2.9), gate(0xf4516c, lemon, 0x22a39f, words.board(1.02, 0.5, [['HOME', 100], ['take a snack', 56]], '#fffaf0', '#d1286a'))), fences: [fence({ left, right, deep, plank: popsicle, step: 0.4, colors: [0xf6d29a, 0xffa8b8, 0xf6d29a, 0xffe98a, 0xa6e3f2] })] }
  },
  germaphobe(words, { left, right, deep }) {
    const turned = group(herFront(), ...shutDoors(HER_HOUSE, { Knox: [0xff8fb5, 0xffd0e0], Rolanda: [0x8fe3cf, 0xd6f7ee] }))
    const chimney = pump()
    at(chimney.root, 2.2, 7.6, 1.1).scale.setScalar(1.3)
    turned.add(chimney.root)
    // Her house looks at the street from the side.
    turned.rotation.y = -Math.PI / 2
    turned.position.set(HERS.gate.z, 0, -HERS.maxX)
    const knob = () => mesh(ball(0.15), paint(0xffc21a, { rim: 0.8 }))
    return {
      root: group(turned, path(0xffc9a6, 1, HERS.maxX - 4.6), gate(COLORS.pink, knob, 0xff8fb5, words.board(1.04, 0.5, [['GERMS:', 78], ['KEEP OUT', 88]], '#fffdf6', '#e0345f'))),
      fences: [fence({ left, right, deep, plank: plank(0.24, 1), step: 0.5 })], update: chimney.update, still: false,
    }
  },
  shop(words, { left, right }) {
    const wide = left + right - 0.6
    const slats = group(...Array.from({ length: 9 }, (_, i) => mesh(box(wide - 3.4, 0.24, 0.07, 0.03), paint(0xb9cbd8, { rim: 0.6 }), [1.1, 0.32 + i * 0.25, 0.02])))
    const board = (lines, paper, ink, x, y, z, lean = 0) => words.board(0.86, 0.52, lines, paper, ink).translateX(x).translateY(y).translateZ(z).rotateZ(lean)
    // Once somebody can afford something, the shutter goes up. Behind it: more.
    const open = group(
      mesh(new THREE.PlaneGeometry(wide - 3.4, 2.42), new THREE.MeshBasicMaterial({ map: fullShop() }), [1.1, 1.2, 0.03], NONE, { cast: false }), mesh(tube(0.13, 0.13, wide - 3.3).rotateZ(Math.PI / 2), paint(0xb9cbd8, { rim: 0.6 }), [1.1, 2.56, 0.08]),
      ...[-1, 1].map((side) => mesh(box(0.14, 2.6, 0.2, 0.05), paint(0xe0345f), [1.1 + side * (wide / 2 - 1.7), 1.25, 0.05])), mesh(box(1.5, 0.04, 0.8, 0.02), paint(0xe0345f, { grain: 0.6 }), [0.2, 0.03, 0.55], NONE, { cast: false }),
      ...Array.from({ length: 9 }, (_, i) => mesh(ball(0.07), paint([0xffd21f, 0xff5f93, 0x8fe3ff][i % 3], { emissive: [0xffd21f, 0xff5f93, 0x8fe3ff][i % 3], emissiveIntensity: 0.4 }), [-0.75 + i * 0.46, 2.36 - Math.sin((i / 8) * Math.PI) * 0.13, 0.16], NONE, { cast: false })),
      board([['OPEN!', 100], ['finally', 60]], '#ffd21f', '#e0345f', -2.3, 1.5, 0.075, -0.06),
      // A sign for the street, in case somebody walks by. Nobody ever walks by.
      mesh(box(0.95, 1.05, 0.05, 0.02), paint(COLORS.wood), [-1.05, 0.52, 1.25], [-0.16, 0.2, 0]), at(group(words.board(0.86, 0.9, [['BUY ONE', 62], ['get another one', 34], ['PLEASE', 72]], '#fff6e0', '#3a2360')), -1.06, 0.55, 1.29, 0.2).rotateX(-0.16),
    )
    const shut = group(slats, board([['BACK IN', 74], ['5 MINUTES', 74]], '#fffaf0', '#2b1745', -2.3, 1.5, 0.075, 0.05))
    return { open, shut, root: group(
      mesh(box(wide, 4.6, 5.6, 0.2), paint(0xffc93c), [0, 2.1, -2.9]), mesh(box(wide + 0.3, 0.4, 5.9, 0.16), paint(0xe0345f), [0, 4.5, -2.9]), mesh(box(wide - 0.4, 1.1, 0.24, 0.1), paint(0x3a2360), [0, 3.55, 0]),
      words.board(wide - 0.8, 0.95, [['SIR PLUS', 100], ['we have too much', 42]], '#3a2360', '#ffd21f').translateY(3.55).translateZ(0.13), mesh(new THREE.BoxGeometry(wide - 0.2, 0.08, 1.2), toon(WHITE, { map: stripes('#ffffff', '#e0345f', 12) }), [0, 2.86, 0.5], [0.32, 0, 0]),
      mesh(box(1.1, 2.1, 0.12, 0.05), paint(0xe0345f), [-2.3, 1.02, 0]), mesh(ball(0.07), paint(0xffc21a, { rim: 0.8 }), [-1.95, 1, 0.09]),
      // What didn't fit inside.
      ...[[2.9, 0.42, 0.5, 0.8, 0x37b6ff, 0.2], [2.6, 1.12, 0.45, 0.6, 0xff8c33, -0.15], [3.3, 0.3, 1.1, 0.55, 0x57d46a, 0.5]].map(([x, y, z, size, color, turn]) => mesh(box(size, size, size, 0.05, 0.01), paint(color), [x, y - 0.05, z], [0, turn, 0])),
      mesh(new THREE.TorusGeometry(0.4, 0.16, 12, 26), paint(0x3a2360), [1.7, 0.45, 0.35], [-0.2, 0, 0]), mesh(ball(1.1, 1, 0.5, 1), paint(0xffa0c0), [-1.6, 4.9, -2.5]), mesh(ball(0.6, 1, 0.9, 1), paint(0x8fe3cf), [1.5, 5.1, -3.2]), mesh(new THREE.ConeGeometry(0.7, 1.6, 5), paint(0x8c5bd6), [0.3, 5.4, -1.8]),
    ) }
  },
  market(words) {
    const crate = (x, z, turn, color) => group(mesh(box(1, 0.5, 0.7, 0.04), paint(COLORS.wood, { grain: 0.5 }), [0, 0.25, 0]), mesh(box(0.86, 0.06, 0.56, 0.02), paint(0x6b3d1d), [0, 0.49, 0]), mesh(box(1.04, 0.1, 0.74, 0.03), paint(color), [0, 0.36, 0])).translateX(x).translateZ(z).rotateY(turn)
    return { root: group(
      ...[-2.5, 2.5].flatMap((x) => [-0.2, -2.6].map((z) => mesh(tube(0.07, 0.07, 2.7, 12), paint(WHITE), [x, 1.3, z]))), mesh(new THREE.BoxGeometry(5.6, 0.1, 3.2), toon(WHITE, { map: stripes('#ffffff', '#57c465', 12) }), [0, 2.75, -1.3], [0.16, 0, 0]),
      mesh(box(5, 0.9, 0.8, 0.08), paint(COLORS.wood, { grain: 0.5 }), [0, 0.42, -0.75]), mesh(box(5.2, 0.1, 1, 0.04), paint(0xffe1a8), [0, 0.9, -0.75]), mesh(box(3.2, 0.62, 0.1, 0.05), paint(0xe0345f), [0, 2.35, 0.3]), words.board(3, 0.52, [['FRUIT! FRESH-ISH!', 100]], '#e0345f', '#ffffff').translateY(2.35).translateZ(0.36),
      crate(-1.6, -2, 0.1, 0x37b6ff), crate(0.2, -2.1, -0.2, 0xffd21f), crate(1.7, -1.9, 0.25, 0xff8c33), mesh(ball(0.15), paint(0x6a3fb5, { rim: 0.8 }), [1.2, 1.1, -0.7]), mesh(tube(0.012, 0.012, 0.09, 6), paint(0x4f9e3a), [1.2, 1.27, -0.7]), ...eyes(0.05, 0x6a3fb5, [[1.14, 1.15, -0.58], [1.26, 1.15, -0.58]]),
    ) }
  },
  // A fish tank the size of a house. The driveway is his. So is whatever you just stepped on.
  floorunder(words, { left, right, deep }) {
    const front = -deep + 4.9
    const stone = paint(0xb9aecb, { grain: 0.4 })
    const post = (x, z) => mesh(box(0.34, 4.9, 0.34, 0.1), paint(0x2fb3a6, { rim: 0.4 }), [x, 2.4, z])
    const tank = group(
      mesh(box(11.4, 4.3, 4.3, 0.08), toon(WHITE, { map: murky(), emissive: 0x2f8f8a, emissiveIntensity: 0.12, rim: 0.5 }), [0, 2.35, front - 2.2]), ...[-5.7, 5.7].flatMap((x) => [post(x, front), post(x, front - 4.4)]),
      mesh(box(11.9, 0.4, 4.9, 0.12), paint(0x2fb3a6, { rim: 0.4 }), [0, 0.18, front - 2.2]), mesh(box(11.9, 0.4, 4.9, 0.12), paint(0x2fb3a6, { rim: 0.4 }), [0, 4.72, front - 2.2]),
      mesh(tube(1.02, 1.02, 0.3, 30).rotateX(Math.PI / 2), paint(0xffb52e, { rim: 0.6 }), [0, 1.3, front]), mesh(tube(0.84, 0.84, 0.34, 30).rotateX(Math.PI / 2), paint(0xe0603c, { rim: 0.5 }), [0, 1.3, front]), mesh(new THREE.TorusGeometry(0.4, 0.07, 10, 28), paint(0xffe28a, { rim: 0.7 }), [0, 1.3, front + 0.22]),
      // Whoever feeds them must be enormous.
      mesh(ball(0.95, 1, 0.34, 1), paint(0xff8c33), [2.9, 5.2, front - 2]), mesh(tube(0.62, 0.62, 1.5, 24), paint(0xff5f93), [-3.2, 5.7, front - 2.3], [0, 0, 0.1]), words.board(1.05, 0.7, [['FISH', 90], ['FLAKES', 90]], '#fff6cc', '#d1286a').translateX(-3.24).translateY(5.7).translateZ(front - 1.67),
    )
    // The gate stays out of the way once he's open for business.
    const posts = group(...[-1, 1].flatMap((side) => [mesh(box(0.2, 1.45, 0.2, 0.05), paint(0x2fb3a6), [side * 1.42, 0.65, 0]), mesh(ball(0.17), paint(0xff8c33, { rim: 0.7 }), [side * 1.42, 1.5, 0])]))
    const leaf = (x, turn) => {
      const made = group(mesh(box(1.28, 0.86, 0.08, 0.04), paint(0xffb52e), [Math.sign(-x) * 0.66, 0.56, 0]), ...[0.3, 0.8].map((y) => mesh(box(1.28, 0.1, 0.1, 0.03), paint(0xe0603c), [Math.sign(-x) * 0.66, y, 0.02])))
      made.position.x = x
      made.rotation.y = turn
      return made
    }
    const sign = words.board(1.5, 0.62, [['MIND THE', 78], ['FISH', 100]], '#fffaf0', '#12707c')
    sign.position.set(0, 0.62, 0.1)
    return {
      root: group(tank, posts, mesh(box(2.7, 0.06, -front - 0.3, 0.02), stone, [0, 0.01, front / 2 - 0.1], NONE, { cast: false }), ...[-1, 1].map((side) => mesh(ball(0.55, 1, 0.75, 1), paint(0xff7f6a, { rim: 0.5 }), [side * 3.6, 0.2, -1.6 - side * 0.6]))),
      open: group(leaf(-1.36, 1.25), leaf(1.36, -1.25)), shut: group(leaf(-1.36, 0), leaf(1.36, 0), sign),
      fences: [fence({ left, right, deep, gap: 1.5, plank: plank(0.3, 1.05), step: 0.46, colors: [0x8fe3d6, 0x74d3c6, 0xa9efe4] })],
    }
  },
  septic(words, { left, right, deep }) {
    const roof = (w, y, color) => mesh(new THREE.ConeGeometry(w, 1.5, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.9), paint(color), [0, y, 0])
    const temple = group(mesh(box(8.4, 0.6, 7, 0.1), paint(0xfff3d6), [0, 0.1, 0]), mesh(box(6, 3, 4.8, 0.12), paint(0xfffaf0), [0, 1.9, 0]), roof(5.6, 4.1, 0x2fae8f), mesh(box(3.4, 1.5, 2.8, 0.1), paint(0xfffaf0), [0, 5.2, 0]), roof(3.6, 6.6, 0x2fae8f), mesh(ball(0.3), paint(0xffc21a, { rim: 0.8 }), [0, 7.5, 0]), ...[-2.6, -1.3, 1.3, 2.6].map((x) => mesh(tube(0.2, 0.24, 3), paint(0xe0603c), [x, 1.9, 2.8])), mesh(box(1.7, 2.4, 0.1, 0.05), paint(0xe0603c), [0, 1.6, 2.44]))
    temple.position.set(0, 0, -7.4)
    const lantern = () => group(mesh(box(0.3, 0.3, 0.3, 0.06), paint(0xfff2a0)), mesh(new THREE.ConeGeometry(0.32, 0.22, 4).rotateY(Math.PI / 4), paint(0x2fae8f), [0, 0.25, 0]))
    return { root: group(temple, path(0xe9e0d0, 1.4, 4), mesh(new THREE.TorusGeometry(0.6, 0.07, 10, 30), paint(0xe0603c), [3.8, 1.1, -2]), mesh(tube(0.5, 0.5, 0.1).rotateX(Math.PI / 2), paint(0xffc21a, { rim: 0.8 }), [3.8, 1.1, -2]), gate(0xe0603c, lantern, 0xfff3d6, words.board(1.02, 0.5, [['BREATHE IN', 78], ['(carefully)', 64]], '#fffaf0', '#1f7f66'))), fences: [fence({ left, right, deep, plank: plank(0.34, 0.9), step: 0.4, colors: [0xfff3d6, 0xf6e6c4] })] }
  },
  // Looks scary. Look at the curtains, though. The same tree as behind the gate, and nearly the same yard.
  slasher(words, { left, right, deep }) {
    const tree = createSlasherTree()
    tree.scale.setScalar(0.86)
    tree.position.set(0, 0, -6)
    const [plum, dark, roof] = [paint(0x7f65a3), paint(0x3d2f55), paint(0x3f7c6a)]
    const help = words.board(2.5, 1.25, [['HELP', 100]], '#7f65a3', '#ff3b4e')
    help.position.set(0, 1.15, 1.02)
    const shed = group(mesh(box(3, 2, 2, 0.05), plum, [0, 1, 0]), ...[-1, 1].map((side) => mesh(box(3.4, 0.12, 1.5, 0.04), roof, [0, 2.36, side * 0.58], [side * 0.62, 0, 0])), help)
    shed.position.set(-5.9, 0, -5.2)
    shed.rotation.y = 0.35
    const coffin = group(mesh(box(1.2, 2.1, 0.5, 0.12), paint(0x5b3f8f, { rim: 0.6 }), [0, 1, 0]), mesh(box(0.8, 1.3, 0.05, 0.03), paint(0xffc93f), [0, 1, 0.26]), ...[-1, 1].map((side) => mesh(ball(0.1), paint(0xffffff), [side * 0.17, 1.85, 0.24])), ...[-1, 1].map((side) => mesh(ball(0.05), dark, [side * 0.17, 1.84, 0.33])))
    coffin.position.set(3.6, 0, -5.6)
    coffin.rotation.y = -0.3
    const bed = group(mesh(box(2, 0.34, 1.6, 0.05), paint(0x9a6a50), [0, 0.15, 0]), ...Array.from({ length: 9 }, (_, i) => mesh(ball(0.13), paint([0xf0402f, 0xff8f26, 0xe64a8c][i % 3], { rim: 0.8 }), [((i % 3) - 1) * 0.6, 0.55 + (i % 2) * 0.3, (Math.floor(i / 3) - 1) * 0.45])), ...[-0.6, 0, 0.6].map((x) => mesh(tube(0.03, 0.03, 1.1, 6), paint(0x4fae5a), [x, 0.6, 0])))
    bed.position.set(-5.6, 0, -2)
    const head = () => group(mesh(ball(0.17, 1, 1.1, 1), paint(0xf4efe6)), ...[-1, 1].map((side) => mesh(ball(0.045), dark, [side * 0.06, 0.03, 0.145]))) // it's an egg. It says EGG on the back
    return { root: group(tree, shed, coffin, bed, gate(0x3d2f55, head, 0x54382d, words.board(1.02, 0.5, [['GO AWAY', 92], ['(please)', 60]], '#f4efe6', '#3d2f55'))), fences: [fence({ left, right, deep, plank: plank(0.28, 1.2), step: 0.46, colors: [0x7a6593, 0x6b5a86, 0x8a74a4] })] }
  },
}
