// Outside Clean's family house: a very big baking soda box with a lemon squeezer on top, and a yard full of witnesses.
import * as THREE from 'three'
import { outdoors } from './daylight.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { CARD, DEEP, LEMON, SODA, TURQUOISE, crayon, kids, lettering, slice, squeezer, tape, taped } from './cardboard.js'
import { createDumpster } from './curb.js'
import { FAMILY_HOUSE, GARAGE, LAUNDRY, OUTSIDE, STOREY, UPSTAIRS } from './familyhouse.js'
import { BILL, DASH, HUMPTY, IN_LAWS } from './familylines.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { COLORS, Spring, box, clamp, group, lumpy, mesh, painting, toon } from './look.js'
import { melt, moving, still } from './melt.js'
import { Heap, dice } from './stage.js'
import { sign } from './sterile.js'
import { createSnail } from './yard.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const none = [0, 0, 0]
const flat = { cast: false }
const at = (thing, x, y, z, turn = 0) => (thing.position.set(x, y, z), (thing.rotation.y = turn), thing)
const SOIL = -0.02 // a finger below the floors indoors, so the grass never comes up through them
const TOP = UPSTAIRS + STOREY + 0.25 // the edge of the big box
const LOW = STOREY + 0.15 // and of the two small ones
const [WEST, EAST, NORTH, SOUTH] = [-3, 3, -6.2, 2.8]
const LEAN = 0.85 // how far the top of the box hangs over. It has been listening.
const SKIN = 0.035 // what's painted on is just in front of the real walls

// Something the size of a wall, painted flat. at x, y in meters, with y up and x from the left.
const wallArt = (wide, high, dots, paper, draw) => {
  const made = painting(Math.round(wide * dots), Math.round(high * dots), (g) => {
    g.fillStyle = paper
    g.fillRect(0, 0, wide * dots, high * dots)
    g.fillStyle = 'rgba(120, 30, 20, .07)' // the ribs
    for (let x = 0; x < wide; x += 0.12) g.fillRect(x * dots, 0, 0.05 * dots, high * dots)
    draw(g, (x) => x * dots, (y) => (high - y) * dots, dots)
  })
  made.repeat.set(1 / wide, 1 / high)
  return made
}
// A wall seen from outside, lying along x from 0 to wide. holes: { x, width, height, floor }, from the ground up if there's no floor. lean: how far the top corner at the far end hangs over.
function front(wide, high, holes, { lean = 0, from = 0 } = {}) {
  const wall = new THREE.Shape()
  wall.moveTo(0, 0)
  for (const { x, width, height } of holes.filter(({ floor }) => !floor).sort((a, b) => a.x - b.x)) for (const [px, py] of [[x - width / 2, 0], [x - width / 2, height], [x + width / 2, height], [x + width / 2, 0]]) wall.lineTo(px, py)
  wall.lineTo(wide, 0)
  if (lean > 0) wall.lineTo(wide, from)
  wall.lineTo(wide + Math.max(0, lean), high)
  wall.lineTo(Math.min(0, lean), high)
  if (lean < 0) wall.lineTo(0, from)
  for (const { x, width, height, floor } of holes) {
    if (!floor) continue
    const hole = new THREE.Path()
    for (const [i, [px, py]] of [[x - width / 2, floor], [x - width / 2, floor + height], [x + width / 2, floor + height], [x + width / 2, floor]].entries()) hole[i ? 'lineTo' : 'moveTo'](px, py)
    hole.closePath()
    wall.holes.push(hole)
  }
  return new THREE.ExtrudeGeometry(wall, { depth: 0.03, bevelEnabled: false }).translate(0, 0, -0.03)
}

// Everything you see of the house from the yard. Only this is drawn when you're outside, never the rooms behind it.
export function facade() {
  const house = group()
  const add = (...things) => (house.add(...things), things[0])
  const card = toon(CARD, { rim: 0.4 })
  const edge = toon(DEEP, { rim: 0.2 })
  const pane = outdoors(new THREE.MeshBasicMaterial({
    map: painting(160, 128, (g) => {
      g.fillStyle = '#8fdcf5'
      g.fillRect(0, 0, 160, 128)
      g.fillStyle = 'rgba(255, 255, 255, .7)'
      g.beginPath()
      g.moveTo(56, 108)
      g.lineTo(86, 18)
      g.lineTo(100, 18)
      g.lineTo(70, 108)
      g.fill()
      crayon(g, [[80, 0], [80, 128]], '#b57f47', 8)
      crayon(g, [[0, 62], [160, 62]], '#b57f47', 8)
    }),
  }), 0xffd08a, { lamp: true })
  // side: which way it faces. from: where it starts along x or z, as seen from its left. windows: [along, floor, width, height].
  const face = (side, spot, from, wide, high, art, { windows = [], ...more } = {}) => {
    const alongX = side === 'south' || side === 'north'
    const way = side === 'south' || side === 'west' ? 1 : -1
    const local = (value) => (value - from) * way
    const doors = FAMILY_HOUSE.doors.filter((door) => door.side === side && local(door.at) > 0 && local(door.at) < wide && Math.abs(door[door.across] - spot) < 0.25)
      .map((door) => ({ x: local(door.at), width: door.width, height: door.height }))
    const holes = windows.map(([along, floor, width, height]) => ({ x: local(along), floor, width, height }))
    const paint = toon(0xffffff, { map: art, grain: 0.06, rim: 0.1 })
    const wall = group(mesh(front(wide, high, [...doors, ...holes], more), paint))
    for (const { x, floor, width, height } of holes) {
      wall.add(mesh(new THREE.PlaneGeometry(width, height), pane, [x, floor + height / 2, -0.02], none, flat), mesh(box(width + 0.2, 0.06, 0.2, 0.015), edge, [x, floor - 0.02, 0.08]))
      // The cardboard that used to be in the hole.
      for (const end of [-1, 1]) wall.add(mesh(box(width / 2, height, 0.03, 0.01), card, [x + end * (width * 0.72), floor + height / 2, 0.06], [0, end * -0.24, 0]))
    }
    const push = side === 'south' || side === 'east' ? SKIN : -SKIN
    wall.position.set(alongX ? from : spot + push, 0, alongX ? spot + push : from)
    wall.rotation.y = { south: 0, east: Math.PI / 2, north: Math.PI, west: -Math.PI / 2 }[side]
    return add(wall)
  }
  const wide = EAST - WEST
  const deep = SOUTH - NORTH

  // --- The front of the box ---
  face('south', SOUTH, WEST, wide, TOP, wallArt(wide + LEAN, TOP, 170, '#f4516c', (g, x, y, m) => {
    g.fillStyle = '#ffe233'
    g.beginPath()
    for (let i = 0; i < 36; i++) g[i ? 'lineTo' : 'moveTo'](x(3.3) + Math.cos((i / 36) * 6.283) * m * (i % 2 ? 3.5 : 4.3), y(4) + Math.sin((i / 36) * 6.283) * m * (i % 2 ? 2.4 : 3))
    g.fill()
    g.fillStyle = '#fff3d6'
    g.beginPath()
    g.roundRect(x(0.25), y(5.72), 6.2 * m, 1.12 * m, 0.3 * m)
    g.fill()
    lettering(g, 'BAKING SODA', x(3.35), y(4.86), 1.02 * m, '#2b1745', -0.012, 5.9 * m)
    g.fillStyle = '#2bbfb3'
    g.beginPath()
    g.roundRect(x(1.9), y(3.36), 3.9 * m, 0.62 * m, 0.2 * m)
    g.fill()
    lettering(g, 'with a hint of LEMON', x(3.85), y(2.92), 0.46 * m, '#ffffff', 0.01, 3.7 * m)
    g.save()
    g.translate(x(1.02), y(3.6))
    g.rotate(0.3)
    slice(g, 0.86 * m)
    g.restore()
    lettering(g, 'NET WT.', x(0.78), y(1.95), 0.33 * m, '#2b1745', -0.05)
    lettering(g, '3 PEOPLE', x(0.78), y(1.55), 0.35 * m, '#2b1745', -0.05, 1.3 * m)
    lettering(g, '(1 IS SOAP)', x(0.8), y(1.14), 0.27 * m, '#ffe233', -0.05, 1.25 * m)
    lettering(g, 'KEEP', x(5.62), y(1.72), 0.3 * m, '#2b1745', 0.04, 0.8 * m)
    lettering(g, 'DRY!!', x(5.62), y(1.4), 0.33 * m, '#2b1745', 0.04, 0.8 * m)
  }), { lean: LEAN, from: LOW, windows: [[-0.1, 1.35, 1.2, 0.9], [-0.1, 3.55, 1.2, 0.9], [1.7, 3.55, 0.9, 0.9]] })

  // --- The back, with the recipe ---
  face('north', NORTH, EAST, wide, TOP, wallArt(wide + LEAN, TOP, 110, '#f4516c', (g, x, y, m) => {
    g.fillStyle = '#fff3d6'
    g.beginPath()
    g.roundRect(x(1.35 + LEAN), y(5.6), 4.3 * m, 2.1 * m, 0.2 * m)
    g.fill()
    lettering(g, 'RECIPE', x(3.5 + LEAN), y(5.05), 0.56 * m, '#d1286a')
    ;['1 box. 1 lemon.', 'Mix. STAND BACK.', 'Makes one (1) boy.'].forEach((line, i) => lettering(g, line, x(3.5 + LEAN), y(4.58 - i * 0.42), 0.38 * m))
    lettering(g, 'THIS IS', x(5.5 + LEAN), y(2.9), 0.3 * m, '#ffffff')
    lettering(g, 'THE BACH', x(4.6 + LEAN), y(2.5), 0.38 * m, '#ffe233')
  }), { lean: -LEAN, from: LOW, windows: [[2, 1.3, 1.1, 0.8], [2.05, UPSTAIRS + 1.18, 1, 0.85]] })
  // Its paint starts further to the left than its wall does.
  house.children.at(-1).children[0].material.map.offset.x = LEAN / (wide + LEAN)

  // --- The side everybody reads at breakfast ---
  face('west', WEST, NORTH, deep, TOP, wallArt(deep, TOP, 96, '#f4516c', (g, x, y, m) => {
    g.fillStyle = '#ffffff'
    g.fillRect(x(5), y(5.45), 3.3 * m, 4.5 * m)
    g.strokeStyle = '#2b1745'
    g.lineWidth = 0.05 * m
    g.strokeRect(x(5.1), y(5.35), 3.1 * m, 4.3 * m)
    lettering(g, 'Family Facts', x(6.65), y(4.82), 0.54 * m, '#2b1745', 0, 2.9 * m)
    g.fillStyle = '#2b1745'
    g.fillRect(x(5.2), y(4.68), 2.9 * m, 0.09 * m)
    ;[['Hugs', '340%'], ['Fizz', '100%'], ['Roof', '71%'], ['Money', '0%'], ['Tape', '80%'], ['Stubborn', '200%']].forEach(([name, much], i) => {
      const up = 4.2 - i * 0.52
      g.textAlign = 'left'
      g.font = `400 ${0.38 * m}px "Darumadrop One", "Comic Sans MS", sans-serif`
      g.fillText(name, x(5.25), y(up))
      g.textAlign = 'right'
      g.fillText(much, x(8.05), y(up))
      g.fillRect(x(5.2), y(up - 0.13), 2.9 * m, 0.03 * m)
    })
    // Windows, for anybody who doesn't look too closely.
    for (const [px, py] of [[1.4, 4.4], [3.4, 4.4], [1.4, 1.8]]) {
      g.fillStyle = '#8fdcf5'
      g.fillRect(x(px - 0.55), y(py + 0.45), 1.1 * m, 0.9 * m)
      crayon(g, [[x(px - 0.55), y(py + 0.45)], [x(px + 0.55), y(py + 0.45)], [x(px + 0.55), y(py - 0.45)], [x(px - 0.55), y(py - 0.45)], [x(px - 0.55), y(py + 0.45)]], '#2b1745', 0.09 * m)
      crayon(g, [[x(px), y(py + 0.45)], [x(px), y(py - 0.45)]], '#2b1745', 0.06 * m)
      crayon(g, [[x(px - 0.55), y(py)], [x(px + 0.55), y(py)]], '#2b1745', 0.06 * m)
    }
    lettering(g, '(real window)', x(1.4), y(1.02), 0.28 * m, '#ffe233')
    kids(g, x(3.4), y(0.3), 1.7 * m)
  }))
  // --- The side that leans, above the garage ---
  {
    const slope = Math.atan2(LEAN, TOP - LOW)
    const long = Math.hypot(LEAN, TOP - LOW)
    const art = wallArt(deep, long, 80, '#f4516c', (g, x, y, m) => {
      lettering(g, 'NOT LEANING.', x(4.5), y(1.75), 0.8 * m, '#fff3d6')
      lettering(g, 'LISTENING.', x(4.5), y(0.85), 0.8 * m, '#ffe233')
    })
    const side = mesh(front(deep, long, []), toon(0xffffff, { map: art, grain: 0.06, rim: 0.1 }), none, [slope, 0, 0])
    add(at(group(side), EAST + SKIN, LOW, SOUTH, Math.PI / 2))
    for (const [z0, z1] of [[2.6, SOUTH], [NORTH, -5.8]]) add(mesh(new THREE.BoxGeometry(0.03, LOW, z1 - z0), toon(SODA), [EAST + 0.02, LOW / 2, (z0 + z1) / 2]))
  }

  // --- The garage, and the laundry room: whatever box was left ---
  const [CAR, WASH] = [{ east: GARAGE.maxX + 0.2, south: GARAGE.maxZ + 0.2, north: GARAGE.minZ - 0.1 }, { east: LAUNDRY.maxX + 0.2, north: LAUNDRY.minZ - 0.2 }]
  const brown = (words, size, wide) => wallArt(wide, LOW, 100, '#e0a86a', (g, x, y, m) => words.forEach(([text, px, py, color = '#8a4a1c', tilt = 0], i) => lettering(g, text, x(px), y(py), (Array.isArray(size) ? size[i] : size) * m, color, tilt)))
  face('south', CAR.south, EAST, CAR.east - EAST, LOW, brown([['THIS WAY UP', 1.8, 2.42, '#8a4a1c', 0.02]], 0.36, CAR.east - EAST))
  face('east', CAR.east, CAR.south, CAR.south - CAR.north, LOW, wallArt(CAR.south - CAR.north, LOW, 100, '#e0a86a', (g, x, y, m) => {
    lettering(g, 'CONTENTS:', x(2.45), y(2.05), 0.46 * m, '#8a4a1c')
    lettering(g, '1 CAR', x(2.45), y(1.45), 0.62 * m, '#8a4a1c')
    lettering(g, '(someday)', x(2.45), y(0.98), 0.36 * m, '#d1286a', -0.04)
  }))
  face('north', CAR.north, CAR.east, CAR.east - WASH.east, LOW, brown([], 0.3, CAR.east - WASH.east))
  face('east', WASH.east, CAR.north, CAR.north - WASH.north, LOW, wallArt(CAR.north - WASH.north, LOW, 100, '#7fd9f5', (g, x, y, m) => {
    lettering(g, 'SOAP', x(1.75), y(1.75), 0.86 * m, '#ffffff', -0.05)
    lettering(g, 'FLAKES', x(1.75), y(1.1), 0.72 * m, '#d1286a', -0.05)
    lettering(g, 'cousin Frank inside', x(1.75), y(0.6), 0.24 * m, '#2b1745')
  }))
  face('north', WASH.north, WASH.east, WASH.east - EAST, LOW, wallArt(WASH.east - EAST, LOW, 100, '#7fd9f5', (g, x, y, m) => lettering(g, 'KEEP DAMP', x(1.5), y(1.5), 0.42 * m, '#d1286a', 0.03)))
  // Lids. One is taped, one is weighed down with a tire.
  const lid = (x0, x1, z0, z1, color) => mesh(box(x1 - x0 + 0.3, 0.09, z1 - z0 + 0.3, 0.02, 0.006), toon(color, { rim: 0.4 }), [(x0 + x1) / 2, LOW + 0.03, (z0 + z1) / 2], [0.008, 0, -0.012])
  const strip = tape(3.6, [4.8, LOW + 0.09, 0.2], 0, 0.3)
  strip.rotation.set(-Math.PI / 2, 0, 0)
  add(
    lid(EAST, CAR.east, CAR.north, CAR.south, CARD), lid(EAST, WASH.east, WASH.north, CAR.north, 0x7fd9f5), strip,
    mesh(new THREE.TorusGeometry(0.42, 0.16, 12, 30).rotateX(Math.PI / 2), toon(COLORS.ink, { rim: 0.4 }), [5.9, LOW + 0.24, -1.2]),
  )

  // --- The top: four flaps nobody ever closed, and the squeezer they put on instead of a roof ---
  const hinge = (x, y, z, turn, tip, w, h, color) => {
    const flap = group(mesh(box(w, h, 0.07, 0.02, 0.008), toon(color, { rim: 0.4 }), [0, h / 2, 0]), mesh(box(w - 0.1, 0.05, 0.03, 0.01), edge, [0, h - 0.06, 0.05]))
    flap.rotation.set(tip, turn, 0, 'YXZ')
    flap.position.set(x, y, z)
    return flap
  }
  const middle = [(WEST + EAST + LEAN) / 2, (NORTH + SOUTH) / 2]
  add(
    mesh(box(wide + LEAN, 0.1, deep, 0.02), card, [middle[0], TOP - 0.06, middle[1]]),
    hinge(middle[0], TOP - 0.02, SOUTH, 0, 1.15, wide + LEAN - 0.2, 1.15, SODA), hinge(middle[0], TOP - 0.02, NORTH, Math.PI, 1.3, wide + LEAN - 0.2, 1.1, SODA),
    hinge(WEST, TOP - 0.02, middle[1], -Math.PI / 2, 1.05, deep - 0.2, 1.2, 0xff7d8e), hinge(EAST + LEAN, TOP - 0.02, middle[1], Math.PI / 2, 1.42, deep - 0.2, 1.2, 0xff7d8e),
  )
  const teal = toon(TURQUOISE, { rim: 0.6 })
  const dish = group(
    mesh(new THREE.CylinderGeometry(2.95, 2.6, 0.5, 56).scale(1, 1, 1.38), teal, [0, 0.25, 0]), mesh(new THREE.TorusGeometry(2.92, 0.13, 12, 64).rotateX(Math.PI / 2).scale(1, 1, 1.38), teal, [0, 0.5, 0]),
    mesh(squeezer(2.15, 2.5, 14, 112).scale(1, 1, 1.3), toon(LEMON, { rim: 0.6, grain: 0.1 }), [0, 0.42, 0]), mesh(new THREE.SphereGeometry(0.2, 20, 14), toon(0xfff6b0, { rim: 0.6 }), [0, 2.95, 0]),
    mesh(new THREE.TorusGeometry(0.62, 0.17, 12, 30).scale(1.1, 1, 1), teal, [-3.25, 0.42, 0]), mesh(box(1.1, 0.34, 0.9, 0.14, 0.02), teal, [0, 0.42, 4.1], [-0.18, 0, 0]),
  )
  dish.position.set(middle[0], TOP + 0.02, middle[1])
  dish.rotation.z = -0.045
  add(dish)
  return still(house)
}

export function createFamilyYard(root) {
  const home = createHousehold(root)
  const updates = []
  const fixes = {}
  const add = (...things) => (root.add(...things), things[0])
  const { minX, maxX, minZ, maxZ, gate, side, path, drive, mailbox, tree, stand, dumpster, snail: snailAt } = OUTSIDE
  const white = toon(0xffffff, { rim: 0.4 })
  const card = toon(CARD, { rim: 0.3 })
  const roll = dice(8)
  add(facade())

  // --- A bendy straw for a chimney. It fizzes ---
  const fizz = new Heap(12, new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false }), { cast: false, receive: false })
  {
    const stripes = painting(64, 256, (g) => {
      g.fillStyle = '#ffffff'
      g.fillRect(0, 0, 64, 256)
      g.fillStyle = '#f4516c'
      for (let i = -1; i < 5; i++) (g.beginPath(), g.moveTo(0, i * 64 + 32), g.lineTo(64, i * 64), g.lineTo(64, i * 64 + 32), g.lineTo(0, i * 64 + 64), g.fill())
    })
    stripes.wrapS = stripes.wrapT = THREE.RepeatWrapping
    const straw = toon(0xffffff, { map: stripes, rim: 0.5 })
    const bend = [0, 1, 2, 3].map((i) => mesh(new THREE.TorusGeometry(0.25, 0.07, 10, 24).rotateX(Math.PI / 2), white, [2.1 + i * i * 0.035, TOP + 2.55 + i * 0.11, -4.2], [0, 0, -i * 0.24]))
    add(mesh(new THREE.CylinderGeometry(0.24, 0.24, 3.2, 22), straw, [2.1, TOP + 1, -4.2]), ...bend, mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.3, 22), straw, [2.95, TOP + 3.12, -4.2], [0, 0, -0.95]), fizz)
    updates.push((dt, t, world) => {
      for (let i = 0; i < 12; i++) {
        const age = world.calm ? i / 12 : (t * 0.12 + i / 12) % 1
        fizz.put(i, 3.55 + age * 1.1 + Math.sin(i * 3 + age * 9) * 0.22, TOP + 3.55 + age * 3.4, -4.2 + Math.cos(i * 5 + age * 7) * 0.3, (0.06 + (i % 4) * 0.04) * Math.min(1, age * 8) * Math.min(1, (1 - age) * 6))
      }
    })
  }
  // The hole in the roof: an umbrella for now, and one day a very big plaster.
  {
    const spot = V(-1.15, TOP + 1.86, 0.55)
    const brolly = moving(group(mesh(new THREE.ConeGeometry(0.85, 0.42, 9), toon(0x8c5bd6, { rim: 0.5 }), [0, 0.75, 0]), mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 10), white, [0, 0.2, 0]), mesh(new THREE.SphereGeometry(0.06, 12, 8), toon(LEMON), [0, 1, 0])))
    brolly.position.copy(spot)
    brolly.rotation.set(0.35, 0, 0.3)
    const plaster = moving(group(...[-1, 1].map((turn) => group(mesh(box(1.7, 0.09, 0.56, 0.045), toon(0xffc9a6, { rim: 0.4 })), mesh(box(0.52, 0.12, 0.5, 0.05), toon(0xffe9d6)))).map((strip, i) => ((strip.rotation.y = i ? 0.75 : -0.75), (strip.position.y = i * 0.05), strip))))
    plaster.position.copy(spot)
    plaster.rotation.set(0.62, 0, 0.5, 'ZXY')
    add(brolly, plaster)
    fixes.roof = (done) => ((brolly.visible = !done), (plaster.visible = done))
  }

  // --- The ground, the street, and who else lives here ---
  const [wide, deep, midX, midZ] = [maxX - minX, maxZ - minZ, (minX + maxX) / 2, (minZ + maxZ) / 2]
  const ground = (w, d, x, y, z, color, grain = 0.25) => mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), toon(color, { grain, rim: 0 }), [x, y, z], none, flat)
  add(
    mesh(new THREE.CircleGeometry(60, 48).rotateX(-Math.PI / 2), toon(0x8fce4a, { grain: 0.25, rim: 0 }), [midX, -0.07, midZ], none, flat),
    ground(wide, deep, midX, SOIL, midZ, 0xaadf55), ground(100, 5, midX, SOIL - 0.02, maxZ + 4.2, 0x7a6fa8, 0.4), ground(100, 1.5, midX, SOIL - 0.01, maxZ + 0.9, 0xffe1c4, 0.3),
    ground(drive.wide, maxZ + 1 - (GARAGE.maxZ + 0.2), drive.x, SOIL + 0.012, (maxZ + 1 + GARAGE.maxZ + 0.2) / 2, 0xdfa768, 0.3),
    // The way round to the laundromat.
    ground(gate.x - minX + 0.3, 0.8, (gate.x + minX) / 2, SOIL + 0.006, side.z, 0xe9c98c, 0.4),
  )
  const dashes = new Heap(18, new THREE.PlaneGeometry(1.6, 0.16).rotateX(-Math.PI / 2), white, { cast: false })
  for (let i = 0; i < 18; i++) dashes.put(i, midX - 44 + i * 5, SOIL, maxZ + 4.2, 1)
  // Two strips of tape down the drive, so it doesn't blow away.
  for (const dx of [-0.75, 0.75]) {
    const strip = tape(5.6, [drive.x + dx, SOIL + 0.022, 5.8], 0, 0.16)
    strip.rotation.set(-Math.PI / 2, 0, Math.PI / 2 + dx * 0.02)
    add(strip)
  }
  // Slices of lemon to walk on. Slightly slippery.
  {
    const top = painting(256, 256, (g) => (g.clearRect(0, 0, 256, 256), g.translate(128, 128), slice(g, 126)))
    const count = 6
    const peel = new Heap(count, new THREE.CylinderGeometry(0.44, 0.46, 0.05, 34), toon(0xffc21a, { rim: 0.4 }))
    const face = new Heap(count, new THREE.CircleGeometry(0.44, 34).rotateX(-Math.PI / 2), toon(0xffffff, { map: top, rim: 0 }), { cast: false })
    for (let i = 0; i < count; i++) for (const [heap, y] of [[peel, 0.0], [face, 0.0265]]) heap.put(i, path.x + Math.sin(i * 2.3) * 0.07, y, 3.45 + i * 0.93, 1, [0, i * 0.7, 0])
    add(dashes, peel, face)
  }
  const blades = new Heap(380, new THREE.ConeGeometry(0.02, 0.18, 4).translate(0, 0.08, 0), toon(0x7fbf3a, { rim: 0 }), { cast: false })
  const bare = (x, z) => FAMILY_HOUSE.roomAt(x, z) !== 'outside' || FAMILY_HOUSE.roomAt(x - 0.4, z) !== 'outside' || FAMILY_HOUSE.roomAt(x + 0.4, z) !== 'outside'
    || (z > 2.5 && (Math.abs(x - path.x) < 0.6 || Math.abs(x - drive.x) < 1.5)) || (x < gate.x && Math.abs(z - side.z) < 0.5)
  const grassy = () => {
    let [x, z] = [0, 0]
    do [x, z] = [roll(minX + 0.3, maxX - 0.3), roll(minZ + 0.3, maxZ - 0.3)]
    while (bare(x, z))
    return [x, z]
  }
  for (let i = 0; i < 380; i++) {
    const [x, z] = grassy()
    blades.put(i, x, -0.01, z, roll(0.6, 1.5), [roll(-0.3, 0.3), roll(0, 3), roll(-0.3, 0.3)])
  }
  add(blades)
  // Flowers, once there's money for seeds.
  {
    const petals = mergeGeometries(Array.from({ length: 6 }, (_, i) => new THREE.SphereGeometry(1, 7, 5).scale(0.045, 0.014, 0.07).translate(0, 0, 0.07).rotateX(-0.3).rotateY((i / 6) * Math.PI * 2))).translate(0, 0.32, 0)
    const heaps = [
      new Heap(90, new THREE.CylinderGeometry(0.01, 0.014, 0.32, 5, 1, true).translate(0, 0.16, 0), toon(0x4f9e3a, { rim: 0 }), { cast: false }),
      new Heap(90, petals, toon(0xffffff, { rim: 0.4 }), { cast: false }), new Heap(90, new THREE.SphereGeometry(0.038, 8, 6).translate(0, 0.33, 0), toon(LEMON, { rim: 0.4 }), { cast: false }),
    ]
    const colors = [0xff5f93, 0xffffff, 0xff9d3c, 0xb69af5, 0x7fd0f7]
    for (let i = 0; i < 90; i++) {
      // Along the front of the house, along the path, and wherever the wind took them.
      const [x, z] = i < 26 ? [roll(-2.9, 0.4), roll(3.05, 3.5)] : i < 56 ? [path.x + (i % 2 ? 0.75 : -0.75) + roll(-0.1, 0.1), roll(3.4, 8.2)] : grassy()
      if (Math.abs(z - side.z) < 0.5 && x < path.x) continue
      for (const heap of heaps) heap.put(i, x, -0.02, z, roll(0.8, 1.35), [roll(-0.15, 0.15), i, roll(-0.15, 0.15)])
      heaps[1].tint(i, colors[i % 5])
    }
    const bed = group(...heaps)
    add(bed)
    fixes.flowers = (done) => (bed.visible = done)
  }

  // --- A fence of popsicle sticks. Every one of them was somebody's dessert ---
  {
    const spots = []
    for (let x = minX; x <= maxX; x += 0.4) {
      spots.push([x, minZ - 0.05, 0])
      if (Math.abs(x - gate.x) > 0.72 && Math.abs(x - drive.x) > drive.wide / 2 + 0.05) spots.push([x, maxZ + 0.05, 0])
    }
    for (let z = minZ; z <= maxZ; z += 0.4) {
      spots.push([maxX + 0.05, z, 1])
      if (Math.abs(z - side.z) > 0.72) spots.push([minX - 0.05, z, 1])
    }
    const stick = new THREE.Shape()
    stick.absarc(0, 0.92, 0.12, 0, Math.PI)
    stick.lineTo(-0.12, 0)
    stick.lineTo(0.12, 0)
    const sticks = new Heap(spots.length, new THREE.ExtrudeGeometry(stick, { depth: 0.04, bevelEnabled: false }), toon(0xffffff, { rim: 0.3 }))
    const colors = [0xf6d29a, 0xf6d29a, 0xffa8b8, 0xf6d29a, 0xffe98a, 0xa6e3f2]
    spots.forEach(([x, z, turned], i) => {
      sticks.put(i, x, -0.02, z, 1 + Math.sin(i * 2.7) * 0.07, [0, turned * (Math.PI / 2), Math.sin(i * 5.1) * 0.08])
      sticks.tint(i, colors[(i * 5) % 6])
    })
    const bar = (from, to, z, turned) => [0.3, 0.68].map((y) => mesh(box(to - from, 0.07, 0.035, 0.014), card, turned ? [z, y, (from + to) / 2] : [(from + to) / 2, y, z], [0, turned ? Math.PI / 2 : 0, 0]))
    add(
      sticks, ...bar(minX, maxX, minZ - 0.09, false), ...bar(minZ, maxZ, maxX + 0.09, true), ...bar(minX, gate.x - 0.7, maxZ + 0.09, false), ...bar(gate.x + 0.7, drive.x - drive.wide / 2, maxZ + 0.09, false),
      ...bar(drive.x + drive.wide / 2, maxX, maxZ + 0.09, false), ...bar(minZ, side.z - 0.7, minX - 0.09, true), ...bar(side.z + 0.7, maxZ, minX - 0.09, true),
    )
  }
  // Two gates: one to town, one to the laundromat. A lemon on every post.
  const way = (x, z, turn, lines, color) => {
    const made = group(
      ...[-1, 1].flatMap((end) => [mesh(box(0.18, 1.3, 0.18, 0.03), toon(SODA, { rim: 0.5 }), [end * 0.7, 0.65, 0]), mesh(lumpy(new THREE.SphereGeometry(0.17, 20, 14).scale(1, 1.25, 1), 0.006, 14), toon(LEMON, { rim: 0.6 }), [end * 0.7, 1.46, 0])]),
      mesh(box(1.18, 0.78, 0.07, 0.02, 0.005), toon(color, { rim: 0.4 }), [0, 0.5, 0]), at(taped(sign(560, 250, '#fffaf0', '#d1286a', lines), 0.98, 0.44, 0.02), 0, 0.55, 0.038),
    )
    return add(at(made, x, 0, z, turn))
  }
  way(gate.x, maxZ, Math.PI, [['TO TOWN', 86], ['BRING BACK MILK', 50]], TURQUOISE)
  way(minX, side.z, Math.PI / 2, [['LAUNDROMAT', 80], ['(THE BACK WAY)', 50]], 0x7a4fd0)

  // Clouds, hills, the laundromat to the west, and across the street a fish bowl and a teapot.
  {
    const clouds = new Heap(50, new THREE.SphereGeometry(1, 14, 10), outdoors(new THREE.MeshBasicMaterial({ color: 0xffffff }), 0x4a4f96), { cast: false, receive: false })
    for (let i = 0; i < 50; i++) {
      const c = Math.floor(i / 5)
      const angle = c * 0.63 + 0.3
      clouds.put(i, midX + Math.cos(angle) * 44 + (i % 5) * 1.5 * -Math.sin(angle), 15 + Math.sin(c * 2.3) * 3 + Math.sin((i % 5) * 0.8) * 0.7, midZ + Math.sin(angle) * 44 + (i % 5) * 1.5 * Math.cos(angle), [1.1, 1.7, 2, 1.6, 1][i % 5])
    }
    const hills = new Heap(9, new THREE.SphereGeometry(1, 26, 12), toon(0x74c24a, { grain: 0.25, rim: 0.2 }), { cast: false })
    for (let i = 0; i < 9; i++) hills.put(i, midX + Math.cos(i * 0.7 + 0.2) * 48, -3, midZ + Math.sin(i * 0.7 + 0.2) * 48, 8 + (i % 3) * 2)
    const steel = toon(COLORS.chrome, { rim: 0.7 })
    const laundromat = group(
      mesh(box(7, 6.4, 6, 0.5, 0.03), toon(0xf2f6ff, { rim: 0.4 }), [0, 3.2, 0]), mesh(box(6.6, 1, 0.3, 0.12), toon(0x7a4fd0, { rim: 0.4 }), [0, 5.6, 3]),
      mesh(new THREE.TorusGeometry(1.55, 0.26, 14, 44), steel, [0, 2.7, 3.02]), mesh(new THREE.CircleGeometry(1.5, 40), toon(0x5fc6f0, { rim: 0 }), [0, 2.7, 3.03], none, flat), mesh(new THREE.CircleGeometry(1.2, 40, 3.3, 2.8), toon(0xffffff, { rim: 0 }), [0, 2.9, 3.05], none, flat),
      mesh(new THREE.PlaneGeometry(5.4, 0.8), toon(0xffffff, { rim: 0, map: painting(810, 120, (g) => (g.fillStyle = '#7a4fd0', g.fillRect(0, 0, 810, 120), lettering(g, 'LAUNDROMAT', 405, 96, 106, '#ffe233'))) }), [0, 5.6, 3.16], none, flat),
      ...[-2.6, 2.6].map((x) => mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 24).rotateX(Math.PI / 2), toon(SODA, { rim: 0.5 }), [x, 4.6, 3.1])),
    )
    at(laundromat, minX - 12, 0, side.z - 0.5, Math.PI / 2)
    const water = new THREE.MeshToonMaterial({ color: 0x8fdcf5, transparent: true, opacity: 0.62, depthWrite: false })
    const fish = group(mesh(new THREE.SphereGeometry(0.6, 20, 14).scale(1.3, 0.9, 0.6), toon(0xff8c33, { rim: 0.5 })), mesh(new THREE.ConeGeometry(0.5, 0.8, 4).rotateZ(-Math.PI / 2).scale(1, 1, 0.3), toon(0xff8c33), [-1, 0, 0]), mesh(new THREE.SphereGeometry(0.13, 10, 8), toon(COLORS.ink), [0.45, 0.15, 0.32]))
    const bowl = group(mesh(new THREE.SphereGeometry(3, 34, 22, 0, 6.3, 0.62, 2.1), water, [0, 2.9, 0], none, { cast: false, receive: false }), mesh(new THREE.TorusGeometry(1.78, 0.16, 12, 40).rotateX(Math.PI / 2), white, [0, 5.33, 0]), mesh(new THREE.CylinderGeometry(2.1, 1.9, 0.5, 34), toon(0xffd9a0), [0, 0.5, 0]), moving(fish))
    at(bowl, -5, 0, maxZ + 13)
    const pot = toon(0xff7aa8, { rim: 0.5 })
    const teapot = group(mesh(new THREE.SphereGeometry(2.6, 30, 20).scale(1, 0.85, 1.1), pot, [0, 2.2, 0]), mesh(new THREE.SphereGeometry(1.3, 24, 14).scale(1, 0.4, 1), toon(0xd94a80), [0, 4.4, 0]), mesh(new THREE.TorusGeometry(1.15, 0.3, 12, 26, 3.6).rotateY(Math.PI / 2), pot, [0, 2.3, -2.8], [0.2, 0, 0]), mesh(new THREE.CylinderGeometry(0.28, 0.62, 2.6, 18), pot, [0, 2.9, 3.2], [0.85, 0, 0]))
    at(teapot, 8, 0, maxZ + 14, Math.PI / 2)
    add(clouds, hills, laundromat, bowl, teapot)
    updates.push((dt, t, world) => {
      const a = world.calm ? 0.6 : t * 0.35
      fish.position.set(Math.cos(a) * 1.3, 2.9 + Math.sin(a * 2) * 0.35, Math.sin(a) * 1.3)
      fish.rotation.y = -a - Math.PI / 2
    })
  }

  // --- Bill ---
  let mail = null
  {
    const blue = toon(0x2f7fe6, { rim: 0.5 })
    const look = eyes(0.085, 0x2f7fe6, [[-0.1, 1.16, 0.19], [0.1, 1.16, 0.19]])
    const lips = mouth(0.042, [0, 0.99, 0.21])
    const flag = moving(mesh(box(0.03, 0.2, 0.12, 0.012), toon(LEMON, { rim: 0.6 }), [0.19, 1.2, 0]))
    const post = group(
      mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.9, 14), card, [0, 0.45, 0]), mesh(box(0.34, 0.26, 0.4, 0.05, 0.005), blue, [0, 1, 0]), mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.4, 26, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), blue, [0, 1.12, 0]),
      // Overdue. All of it.
      ...[0, 1, 2, 3, 4].map((i) => mesh(box(0.2, 0.008, 0.14, 0.003), i % 2 ? white : toon(0xffd9d9), [-0.02 + (i % 3) * 0.02, 1.295 + i * 0.012, 0.02], [0, i * 0.5, 0.04])), flag, ...look, lips,
    )
    // Something that isn't a bill, for once. It smells of soap.
    const letter = moving(group(mesh(box(0.26, 0.17, 0.014, 0.006), white), mesh(box(0.265, 0.03, 0.018, 0.006), toon(0x8f5bd6, { rim: 0.5 }), [0, 0.075, 0]), mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 18).rotateX(Math.PI / 2), toon(0xffc93f, { rim: 0.9 }), [0, 0.01, 0.012])))
    letter.position.set(0, 1.42, 0.06)
    post.add(letter)
    const body = at(group(post), mailbox.x, 0, mailbox.z, Math.PI + 0.35)
    const upright = new Spring(0, 60, 5)
    let proud = false
    let hops = 0
    mail = { center: V(mailbox.x, 1.2, mailbox.z), radius: 0.42, top: V(mailbox.x, 1.85, mailbox.z), waiting: false }
    home.add({
      who: { ...BILL, get poked() { return proud ? [...BILL.straight, ...BILL.poked.slice(1, 2)] : BILL.poked } }, body, look, say: [lips], center: V(mailbox.x, 1.1, mailbox.z), radius: 0.34,
      onPoke: (world) => (world.sound.creak(), world.sound.pop(), (upright.speed += 3)),
      onUpdate(dt, t, world, talking) {
        post.rotation.z = (proud ? 0 : -0.3) + upright.update(dt) * 0.3
        // Up, and he can hardly stand still.
        letter.visible = mail.waiting
        hops += dt
        const hop = mail.waiting && !world.calm ? Math.max(0, Math.sin(hops * 5.2)) * (hops % 3 < 1.21 ? 0.1 : 0) : 0
        post.position.y = hop
        letter.position.y = 1.42 + hop * 0.7
        letter.rotation.z = mail.waiting && !world.calm ? Math.sin(hops * 6) * 0.12 : 0.08
        flag.rotation.x = mail.waiting ? 0 : -1.45 - talking * 0.4
      },
    })
    const daisies = fixes.flowers
    fixes.flowers = (done) => (daisies(done), (proud = done))
  }

  // --- The lemon tree. That's her side of the family ---
  {
    const bark = toon(0xa9683d, { grain: 0.4 })
    const green = toon(0x4fae3f, { grain: 0.3, rim: 0.3 })
    add(
      mesh(lumpy(new THREE.CylinderGeometry(0.2, 0.32, 2.2, 16), 0.02, 4), bark, [tree.x, 1.05, tree.z]), mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.1, 12), bark, [tree.x + 0.5, 2.05, tree.z + 0.2], [0.2, 0, -0.9]),
      ...[[0, 3.1, 0, 1.15], [0.95, 2.75, 0.35, 0.8], [-0.95, 2.8, 0.1, 0.9], [0.2, 3.9, -0.1, 0.8], [0.1, 2.7, -0.8, 0.8]].map(([x, y, z, r]) => mesh(lumpy(new THREE.SphereGeometry(r, 24, 16), 0.05, 5), green, [tree.x + x, y, tree.z + z])),
    )
    const fruit = new Heap(16, lumpy(new THREE.SphereGeometry(0.1, 14, 10).scale(1, 1.25, 1), 0.004, 14), toon(LEMON, { rim: 0.6 }))
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4
      fruit.put(i, tree.x + Math.cos(a) * (0.85 + (i % 3) * 0.32), 2.35 + (i % 5) * 0.36, tree.z + 0.15 + Math.sin(a) * (0.8 + (i % 2) * 0.3), roll(0.8, 1.2), [0, i, roll(-0.4, 0.4)])
    }
    add(fruit)
    // Three aunts, in one bunch, all talking.
    const [looks, says] = [[], []]
    const aunts = [[-0.34, 0, 0, 0.95], [0.02, -0.12, 0.1, 1.1], [0.38, 0.02, 0.02, 0.9]].map(([x, y, z, size], i) => {
      const look = eyes(0.052, 0xffb347, [[-0.058, 0.03, 0.125], [0.058, 0.03, 0.125]])
      const lips = mouth(0.026, [0, -0.065, 0.14])
      looks.push(...look)
      says.push(lips)
      const aunt = group(
        mesh(lumpy(new THREE.SphereGeometry(0.16, 24, 18).scale(1, 1.18, 1), 0.005, 12), toon([LEMON, 0xffd21f, 0xf6ee5a][i], { rim: 0.6 })), mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 6), bark, [0, 0.32, 0]),
        // A hat, pearls, and reading glasses for looking down on people.
        ...(i === 0 ? [mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.015, 24), toon(SODA), [0, 0.14, 0], [0.1, 0, 0.1]), mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.09, 24), toon(SODA), [0, 0.19, 0], [0.1, 0, 0.1])]
          : i === 1 ? Array.from({ length: 9 }, (_, n) => mesh(new THREE.SphereGeometry(0.018, 10, 8), white, [Math.sin(-1.1 + n * 0.275) * 0.15, -0.125 - Math.cos((-1.1 + n * 0.275) * 1.2) * 0.025, Math.cos(-1.1 + n * 0.275) * 0.135]))
            : [-0.058, 0.058].map((dx) => mesh(new THREE.TorusGeometry(0.06, 0.008, 8, 24), toon(COLORS.ink), [dx, 0.025, 0.165]))),
        ...look, lips,
      )
      aunt.position.set(x, y, z)
      aunt.scale.setScalar(size)
      return moving(aunt)
    })
    const bunch = group(...aunts)
    const spot = [tree.x + 0.45, 1.72, tree.z + 0.95]
    const heap = moving(mesh(lumpy(new THREE.SphereGeometry(0.24, 24, 12, 0, 6.3, 0, 1.57).scale(1.2, 0.55, 1), 0.02, 14), toon(0x8a5a34, { grain: 0.6 }), [-3.9, SOIL, -6.9]))
    const pop = new Spring(1, 140, 8)
    let restless = false
    add(heap, mesh(box(0.05, 0.42, 0.02, 0.01), card, [-3.62, 0.2, -6.98]), at(taped(sign(300, 170, '#fffaf0', '#2b1745', [['NOTHING', 60], ['HERE', 60]]), 0.36, 0.2, 0.05), -3.62, 0.44, -6.965))
    home.add({
      who: IN_LAWS, body: at(bunch, ...spot, 0.15), look: looks, say: says, bounce: 90, center: V(...spot), radius: 0.5, top: 2.5,
      onPoke: (world) => world.sound.giggle(420),
      hides: { id: 'under the lemon tree', words: 'dig here', radius: 0.36, center: V(-3.9, 0.14, -6.9), from: V(-3.9, 0.35, -6.9), open: () => (pop.speed = -9), restless: (is) => (restless = is) },
      onUpdate(dt, t, world) {
        aunts.forEach((aunt, i) => {
          aunt.rotation.z = world.calm ? 0 : Math.sin(t * 1.3 + i * 2) * 0.09
          says[i].scale.y *= world.calm ? 1 : 0.5 + 0.5 * Math.abs(Math.sin(t * 9 + i * 2.1)) // never at the same time, never waiting either
        })
        heap.scale.y = clamp(pop.update(dt), 0.2, 1.6) * (1 + (restless ? Math.max(0, Math.sin(t * 3.7)) ** 8 * 0.18 : 0))
      },
    })
  }

  // --- Where Clean & Smudge washed anything, for a nickel ---
  {
    const plank = toon(0xc98f4e, { grain: 0.4, rim: 0.3 })
    const old = group(
      mesh(box(1.6, 0.07, 0.62, 0.02, 0.006), plank, [0, 0.86, 0]), mesh(box(1.5, 0.78, 0.06, 0.02, 0.006), toon(0x7fd9f5, { rim: 0.3, grain: 0.35 }), [0, 0.42, 0.24]),
      ...[-0.72, 0.72].map((x) => mesh(box(0.07, 2, 0.07, 0.02), plank, [x, 1, -0.2])), mesh(box(1.7, 0.05, 0.05, 0.015), plank, [0, 1.98, -0.2]),
      // The sign is gone. You can still see where it hung.
      ...[-0.42, 0.42].map((x) => mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 6), white, [x, 1.8, -0.18], [0, 0, x * 0.35])),
      at(taped(painting(560, 270, (g) => {
        g.fillStyle = '#dff6ff'
        g.fillRect(0, 0, 560, 270)
        lettering(g, 'WE WASH ANYTHING', 280, 76, 60, '#2f7fe6', 0, 520)
        lettering(g, '5 cents', 190, 160, 64, '#d1286a')
        kids(g, 440, 232, 130)
        lettering(g, 'closed since we were 8', 190, 232, 32)
      }), 1.12, 0.54, -0.03), 0, 0.44, 0.275),
      mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.26, 26), toon(0x37b6ff, { rim: 0.6 }), [-0.45, 1.03, 0.02]), mesh(new THREE.TorusGeometry(0.15, 0.014, 8, 26, Math.PI), toon(COLORS.chrome), [-0.45, 1.15, 0.02], [0.5, 0, 0]),
      mesh(box(0.2, 0.09, 0.13, 0.03, 0.01), toon(0xffe45c), [0.12, 0.94, 0.08], [0, 0.4, 0]), mesh(box(0.2, 0.09, 0.13, 0.03, 0.01), toon(0xff9dc2), [0.38, 0.94, -0.03], [0, -0.3, 0]),
      ...[[-0.3, 0.02], [0.52, 0.31]].map(([x, z]) => mesh(new THREE.ConeGeometry(0.03, 0.34, 4), toon(0x7fbf3a), [x, 0.15, z + 0.06], [0.2, 0, 0.1])),
    )
    add(at(old, stand.x, 0, stand.z, Math.PI / 2))
  }
  // --- Dash. He was there. He's still nearly there ---
  {
    const dash = createSnail()
    dash.clean(1)
    dash.root.scale.setScalar(1.05)
    const lips = mouth(0.05, [0.72, 0.34, 0.1])
    lips.scale.setScalar(0.8)
    home.add({
      who: DASH, body: at(dash.root, snailAt.x, 0, snailAt.z, -0.35), center: V(snailAt.x, 0.62, snailAt.z), radius: 0.6, bounce: 60,
      onUpdate(dt, t, world) {
        dash.look.copy(world.lookAt)
        dash.update(dt)
      },
    })
    // A finish line, about two years away.
    add(at(taped(sign(300, 120, '#ffffff', '#2b1745', [['FINISH', 70]]), 0.5, 0.2, -0.04), snailAt.x + 1.75, 0.5, snailAt.z - 0.3, 0.6), mesh(box(0.04, 0.5, 0.03, 0.01), card, [snailAt.x + 1.75, 0.25, snailAt.z - 0.31]))
  }
  // --- Humpty, at the curb ---
  const curb = createDumpster({ who: HUMPTY, at: dumpster, warning: [['DO NOT SIT', 80], ['ON THE WALL', 74], ['(HE KNOWS WHY)', 50]], paint: 0xfff1da, trim: 0xe0b98a, cap: 0xffffff, lids: 0xf2d6a8, cracked: true })
  root.add(curb.root)
  home.pokeables.push(curb)
  melt(root)
  return {
    ...home, curb, mail,
    talk(speaker, open) {
      home.talk(speaker, open)
      curb.talking = speaker === HUMPTY ? open : 0
    },
    fix: (done) => ['roof', 'flowers'].forEach((name) => fixes[name](done.includes(name))),
    update(dt, t, world) {
      home.update(dt, t, world)
      curb.update(dt, t, world)
      updates.forEach((update) => update(dt, t, world))
    },
  }
}
