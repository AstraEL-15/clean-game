// The house Mr. Floorunder rents: a fish tank, the size of a house. From the outside, for now.
import * as THREE from 'three'
import { box, ease, group, lumpy, mesh, painting, toon } from './look.js'
import { GLASS } from './driveway.js'
import { TANK } from './flounderhouse.js'
import { ANNE, OCTAVIA, REMY } from './flounderlines.js'
import { eyes, mouth } from './folks.js'
import { melt, moving, still } from './melt.js'
import { dice } from './stage.js'
import { NoodleArm } from './noodle.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const flat = { cast: false, receive: false }
export const FRONT = -4.21 // where the glass is
const [TEAL, ORANGE, RED, CREAM] = [0x2fb3a6, 0xffb52e, 0xe0603c, 0xffe9b8]
const tube = (top, bottom, tall, sides = 26) => new THREE.CylinderGeometry(top, bottom, tall, sides)

// The parts of the tank nobody pays him to wash: thick green water, with weeds growing up against the glass.
function murk(seed, wide, high) {
  const roll = dice(seed)
  return painting(Math.round(wide * 110), Math.round(high * 110), (g, w, h) => {
    const water = g.createLinearGradient(0, 0, 0, h)
    water.addColorStop(0, '#a8f0dc')
    water.addColorStop(0.09, '#5fd0bd')
    water.addColorStop(0.55, '#2f9f98')
    water.addColorStop(1, '#17605f')
    g.fillStyle = water
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 24; i++) { // light, coming down in stripes
      g.fillStyle = `rgba(220, 255, 235, ${roll(0.02, 0.07)})`
      const [x, wider] = [roll(0, w), roll(20, 80)]
      g.beginPath()
      g.moveTo(x, 0)
      g.lineTo(x + wider, 0)
      g.lineTo(x + wider * 2 - 90, h)
      g.lineTo(x - 130, h)
      g.fill()
    }
    g.lineCap = 'round'
    for (let i = 0; i < w / 26; i++) {
      g.strokeStyle = ['#1e7a4c', '#35a05a', '#17645a', '#58b04c'][i % 4]
      g.lineWidth = roll(9, 26)
      const [x, up, lean] = [roll(0, w), roll(0.3, 0.86) * h, roll(-60, 60)]
      g.beginPath()
      g.moveTo(x, h)
      g.bezierCurveTo(x - lean, h - up * 0.35, x + lean, h - up * 0.65, x + lean * 0.4, h - up)
      g.stroke()
    }
    for (let i = 0; i < w / 7; i++) {
      g.fillStyle = ['#ff9dc2', '#ffd36b', '#8fd8f0', '#c9a6ff', '#fff0d8'][i % 5]
      g.beginPath()
      g.ellipse(roll(0, w), h - roll(0, 26), roll(8, 15), roll(6, 11), 0, 0, 7)
      g.fill()
    }
    for (let i = 0; i < w / 18; i++) {
      g.strokeStyle = 'rgba(235, 255, 250, .5)'
      g.lineWidth = 2.5
      g.beginPath()
      g.arc(roll(0, w), roll(0, h * 0.9), roll(3, 11), 0, 7)
      g.stroke()
    }
  })
}

// Behind the window, a very long way down: his living room. The furniture is screwed to the floor.
const parlor = () => painting(1024, 620, (g) => {
  const water = g.createLinearGradient(0, 0, 0, 620)
  water.addColorStop(0, '#9ff0e6')
  water.addColorStop(1, '#2a8fa0')
  g.fillStyle = water
  g.fillRect(0, 0, 1024, 620)
  const slab = (x, y, w, h, color, round = 14) => {
    g.fillStyle = color
    g.beginPath()
    g.roundRect(x, y, w, h, round)
    g.fill()
  }
  // A wallpaper of anchors, a lamp that is a jellyfish, and pictures of the sea in case he misses it.
  g.fillStyle = 'rgba(255, 255, 255, .16)'
  g.font = '400 58px "Darumadrop One", sans-serif'
  for (let i = 0; i < 40; i++) g.fillText('~', (i % 10) * 110 + (Math.floor(i / 10) % 2) * 55, 70 + Math.floor(i / 10) * 96)
  slab(96, 96, 190, 140, '#ffb52e')
  slab(110, 110, 162, 112, '#2f7fd0', 6)
  slab(742, 74, 150, 190, '#ffb52e')
  slab(756, 88, 122, 162, '#8fe3ff', 6)
  g.fillStyle = '#ffffff'
  g.font = '400 40px "Darumadrop One", sans-serif'
  g.fillText('MOTHER', 756, 300)
  g.fillStyle = '#ff9d6b'
  g.beginPath()
  g.ellipse(817, 172, 38, 56, 0.1, 0, 7)
  g.fill()
  g.fillStyle = '#ff9dc8'
  g.beginPath()
  g.arc(512, 130, 70, Math.PI, 0)
  g.fill()
  g.strokeStyle = '#ff9dc8'
  g.lineWidth = 9
  for (let i = 0; i < 5; i++) {
    g.beginPath()
    g.moveTo(462 + i * 25, 130)
    g.bezierCurveTo(440 + i * 25, 180, 486 + i * 25, 200, 462 + i * 25, 250)
    g.stroke()
  }
  slab(0, 540, 1024, 90, '#e8c98a', 0)
})

// One of the three with their faces against the glass. They came for a weekend.
function guest(body, look, say, at, more = {}) {
  const root = moving(group(body))
  root.position.set(...at)
  return { root, look, say, at: V(...at), kick: 0, ...more }
}
export function goldfish() {
  const gold = toon(0xff8c33, { rim: 0.6 })
  const light = toon(0xffc06b, { rim: 0.5, side: THREE.DoubleSide })
  const look = eyes(0.12, 0xff8c33, [[-0.13, 0.08, 0.2], [0.13, 0.08, 0.2]])
  const lips = mouth(0.05, [0, -0.09, 0.29], 0x8a2412, 1.2)
  const tail = moving(mesh(new THREE.ConeGeometry(0.17, 0.3, 4).scale(1, 1, 0.25).rotateX(Math.PI / 2), light, [0, 0.02, -0.38]))
  const fins = [-1, 1].map((side) => moving(mesh(new THREE.SphereGeometry(0.1, 14, 8).scale(1.2, 0.5, 0.2).translate(side * 0.1, 0, 0), light, [side * 0.23, -0.06, 0.04])))
  return guest(group(mesh(new THREE.SphereGeometry(0.28, 28, 20).scale(0.92, 0.95, 1.1), gold), mesh(new THREE.ConeGeometry(0.1, 0.24, 4).scale(0.3, 1, 1), light, [0, 0.3, -0.04], [-0.5, 0, 0]), tail, ...fins, ...look, lips), look, [lips], [GLASS.x - 1.05, 1.62, FRONT - 0.42], {
    move(t) {
      tail.rotation.y = Math.sin(t * 7) * 0.5
      fins.forEach((fin, i) => (fin.rotation.z = (i ? 1 : -1) * (0.3 + Math.sin(t * 9 + i) * 0.35)))
    },
  })
}
export function pufferfish() {
  const skin = toon(0xffdf7a, { rim: 0.5 })
  const spikes = moving(group())
  const spots = Array.from({ length: 46 }, (_, i) => {
    const y = 1 - (i / 45) * 2
    const around = i * 2.4
    const r = Math.sqrt(1 - y * y)
    return V(Math.cos(around) * r, y, Math.sin(around) * r)
  }).filter(({ z, y }) => !(z > 0.72 && Math.abs(y) < 0.6))
  for (const way of spots) {
    const spike = mesh(new THREE.ConeGeometry(0.022, 0.11, 6), toon(0xc9743a, { rim: 0.3 }), way.clone().multiplyScalar(0.27).toArray())
    spike.quaternion.setFromUnitVectors(V(0, 1, 0), way)
    spikes.add(spike)
  }
  melt(still(spikes))
  const look = eyes(0.085, 0xffdf7a, [[-0.11, 0.09, 0.22], [0.11, 0.09, 0.22]])
  const lips = mouth(0.034, [0, -0.06, 0.27], 0x7a2412, 1.3)
  const ball = moving(mesh(new THREE.SphereGeometry(0.265, 28, 20), skin))
  let big = 0
  let wants = 0
  return guest(group(ball, spikes, ...look, lips), look, [lips], [GLASS.x + 0.05, 1.42, FRONT - 0.5], {
    puff: () => (wants = 2.6),
    move(t, dt, calm) {
      wants = Math.max(0, wants - dt)
      big = ease(big, wants > 0 ? 1 : 0, wants > 0 ? 12 : 2.4, dt)
      const size = 1 + big * 0.5 + (calm ? 0 : Math.sin(t * 2.3) * 0.02)
      ball.scale.setScalar(size)
      spikes.scale.setScalar(size * (0.93 + big * 0.12))
      for (const [i, eye] of look.entries()) eye.position.set((i ? 1 : -1) * 0.11 * size, 0.09 * size, 0.22 * size)
      lips.position.z = 0.27 * size
    },
  })
}
export function octopus() {
  const skin = toon(0xb86fe0, { rim: 0.6 })
  const look = eyes(0.1, 0xb86fe0, [[-0.11, 0.1, 0.2], [0.11, 0.1, 0.2]], { sleepy: 0.18 })
  const lips = mouth(0.045, [0, -0.05, 0.235], 0x4a1240, 1.5)
  const arms = Array.from({ length: 6 }, () => moving(new NoodleArm(skin, 0.036)))
  const hat = group(mesh(tube(0.12, 0.14, 0.13, 22), toon(0xff5f93, { rim: 0.5 }), [0, 0.4, 0], [0, 0, 0.18]), mesh(new THREE.SphereGeometry(0.05, 14, 10), toon(0xffffff), [-0.03, 0.49, 0]))
  return guest(group(mesh(lumpy(new THREE.SphereGeometry(0.24, 28, 20).scale(1, 1.18, 0.95), 0.006, 9), skin, [0, 0.09, 0]), hat, ...look, lips, ...arms), look, [lips], [GLASS.x + 1.12, 1.5, FRONT - 0.42], {
    wave: 0,
    move(t, dt) {
      this.wave = Math.max(0, this.wave - dt)
      arms.forEach((arm, i) => {
        const side = i < 3 ? -1 : 1
        const n = i % 3
        const busy = this.wave > 0 && n === 0 ? 1 : 0
        const from = V(side * (0.1 + n * 0.035), -0.09, 0.03 * n)
        const to = V(side * (0.3 + n * 0.09 + Math.sin(t * 1.7 + i) * 0.05), -0.42 + n * 0.12 + busy * 0.75 + Math.cos(t * (busy ? 11 : 1.3) + i * 2) * 0.05, 0.2)
        arm.stretch(from, V(side * 0.42, -0.2 - n * 0.05 + busy * 0.3, 0.12), to)
      })
    },
  })
}

export function createFishTank(add, words) {
  const { minX, maxX, minZ, maxZ, high } = TANK
  const [wide, deep, middle] = [maxX - minX, maxZ - minZ, (minZ + maxZ) / 2]
  const teal = toon(TEAL, { rim: 0.4 })
  const [left, right, sill, top] = [GLASS.x - GLASS.width / 2, GLASS.x + GLASS.width / 2, GLASS.y - GLASS.height / 2, GLASS.y + GLASS.height / 2]
  const back = FRONT - 1.7
  // Green glass all around, with a hole where the window is.
  const map = murk(5, wide, high)
  const pane = new THREE.Shape([[minX, 0], [maxX, 0], [maxX, high], [minX, high]].map(([x, y]) => new THREE.Vector2(x, y)))
  pane.holes.push(new THREE.Path([[left, sill], [left, top], [right, top], [right, sill]].map(([x, y]) => new THREE.Vector2(x, y))))
  const glass = new THREE.ShapeGeometry(pane)
  const uv = glass.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (glass.attributes.position.getX(i) - minX) / wide, glass.attributes.position.getY(i) / high)
  const wet = toon(0xffffff, { map, rim: 0.2, grain: 0, emissive: 0x1f6f6c, emissiveIntensity: 0.16 })
  const side = toon(0xffffff, { map: murk(8, deep, high), rim: 0.2, grain: 0, emissive: 0x1f6f6c, emissiveIntensity: 0.16 })
  const house = group(
    mesh(glass, wet, [0, 0, FRONT]), ...[minX, maxX].map((x) => mesh(new THREE.PlaneGeometry(deep, high), side, [x, high / 2, middle + 0.1], [0, Math.sign(x) * (Math.PI / 2), 0])),
    ...[-1, 1].flatMap((way) => [[FRONT + 0.02], [minZ]].map(([z]) => mesh(box(0.42, high + 0.3, 0.42, 0.12, 0.006), teal, [way * (maxX + 0.06), high / 2, z]))),
    ...[0.16, high + 0.12].map((y) => mesh(box(wide + 0.7, 0.42, 0.5, 0.14, 0.006), teal, [0, y, FRONT + 0.02])), ...[-1, 1].map((way) => mesh(box(0.5, 0.42, deep, 0.14, 0.006), teal, [way * (maxX + 0.06), high + 0.12, middle])),
    mesh(new THREE.PlaneGeometry(wide, deep).rotateX(-Math.PI / 2), toon(0x8ff0e0, { rim: 0, grain: 0.3 }), [0, high - 0.12, middle], [0, 0, 0], flat),
    // Somebody very big feeds them on Sundays.
    mesh(tube(0.8, 0.8, 2.1, 34), toon(0xff5f93, { rim: 0.5 }), [-3.1, high + 1.35, FRONT - 1.4], [0, 0, 0.12]), mesh(tube(0.84, 0.84, 0.24, 34), toon(0xffd21f, { rim: 0.5 }), [-3.24, high + 2.5, FRONT - 1.4], [0, 0, 0.12]),
    mesh(box(0.7, 1.5, 0.7, 0.2, 0.01), toon(0x8c5bd6, { rim: 0.5 }), [4.6, high + 0.9, FRONT - 1.6], [0, 0.4, 0]), mesh(new THREE.SphereGeometry(0.62, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.8, 1), toon(0xffe28a, { emissive: 0xffc94a, emissiveIntensity: 0.5 }), [1.5, high + 0.2, FRONT - 1.2]),
  )
  const label = (board, x, y, z, lean = 0) => {
    board.position.set(x, y, z)
    board.rotation.z = lean
    return board
  }
  house.add(label(words.board(1.25, 0.95, [['FISH FLAKES', 62], ['taste like', 34], ['cardboard', 62]], '#fff6cc', '#d1286a'), -3.12, high + 1.4, FRONT - 0.57, 0.12))
  // The window he wants washed, in a frame of its own.
  const frame = toon(ORANGE, { rim: 0.6 })
  house.add(
    ...[sill - 0.1, top + 0.1].map((y) => mesh(box(GLASS.width + 0.42, 0.21, 0.26, 0.08, 0.005), frame, [GLASS.x, y, FRONT + 0.05])), ...[left - 0.1, right + 0.1].map((x) => mesh(box(0.21, GLASS.height + 0.2, 0.26, 0.08, 0.005), frame, [x, GLASS.y, FRONT + 0.05])),
    ...[[left - 0.1, sill - 0.1], [right + 0.1, sill - 0.1], [left - 0.1, top + 0.1], [right + 0.1, top + 0.1]].map(([x, y]) => mesh(tube(0.055, 0.055, 0.06, 6).rotateX(Math.PI / 2), toon(CREAM, { rim: 0.7 }), [x, y, FRONT + 0.2])),
  )
  // What's behind it.
  const inside = group(
    mesh(new THREE.PlaneGeometry(GLASS.width + 2.6, GLASS.height + 1.6), new THREE.MeshBasicMaterial({ map: parlor() }), [GLASS.x, GLASS.y + 0.1, back], [0, 0, 0], flat),
    ...[left - 0.02, right + 0.02].map((x, i) => mesh(new THREE.PlaneGeometry(1.7, GLASS.height + 1), new THREE.MeshBasicMaterial({ color: 0x2f98a0 }), [x, GLASS.y, FRONT - 0.85], [0, i ? -Math.PI / 2 : Math.PI / 2, 0], flat)),
    mesh(new THREE.PlaneGeometry(GLASS.width, 1.7).rotateX(-Math.PI / 2), toon(0xffd9a0, { grain: 0.8, rim: 0 }), [GLASS.x, sill - 0.02, FRONT - 0.85], [0, 0, 0], flat), mesh(new THREE.PlaneGeometry(GLASS.width, 1.7).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xaef2ea }), [GLASS.x, top + 0.02, FRONT - 0.85], [0, 0, 0], flat),
    // His armchair, and a castle that is far too small for anybody.
    mesh(box(0.74, 0.34, 0.6, 0.12, 0.02), toon(0xff6f8f, { rim: 0.5 }), [GLASS.x + 0.55, sill + 0.18, back + 0.45]), mesh(box(0.74, 0.7, 0.2, 0.1, 0.02), toon(0xff6f8f, { rim: 0.5 }), [GLASS.x + 0.55, sill + 0.42, back + 0.2]),
    ...[-0.24, 0, 0.24].map((x, i) => mesh(tube(0.1, 0.12, i === 1 ? 0.62 : 0.42, 14), toon(0xc9a6ff, { rim: 0.4, grain: 0.4 }), [GLASS.x - 0.95 + x, sill + (i === 1 ? 0.3 : 0.2), back + 0.5])), ...[-0.24, 0, 0.24].map((x, i) => mesh(new THREE.ConeGeometry(0.14, 0.2, 14), toon(0xff5f93, { rim: 0.5 }), [GLASS.x - 0.95 + x, sill + (i === 1 ? 0.7 : 0.5), back + 0.5])),
  )
  const weeds = Array.from({ length: 7 }, (_, i) => {
    const weed = moving(mesh(new THREE.CapsuleGeometry(0.035, 0.5 + (i % 3) * 0.2, 4, 10).translate(0, 0.32 + (i % 3) * 0.1, 0), toon([0x35a05a, 0x58c04c, 0x1f8a6a][i % 3], { rim: 0.4 }), [left + 0.2 + i * 0.5, sill, FRONT - 1.05 - (i % 2) * 0.25], [0, 0, 0], flat))
    inside.add(weed)
    return weed
  })
  // The glass itself, once there's any of it to see.
  const shine = mesh(new THREE.PlaneGeometry(GLASS.width, GLASS.height), new THREE.MeshBasicMaterial({
    transparent: true, depthWrite: false,
    map: painting(512, 286, (g) => {
      g.fillStyle = 'rgba(70, 200, 205, .2)'
      g.fillRect(0, 0, 512, 286)
      g.fillStyle = 'rgba(255, 255, 255, .3)'
      for (const [x, w] of [[90, 44], [156, 16], [380, 26]]) {
        g.beginPath()
        g.moveTo(x, 0)
        g.lineTo(x + w, 0)
        g.lineTo(x + w - 120, 286)
        g.lineTo(x - 120, 286)
        g.fill()
      }
    }),
  }), [GLASS.x, GLASS.y, FRONT - 0.03], [0, 0, 0], flat)

  // The front door, which is also a plug. It stays shut until he's ready for visitors.
  const hatch = group(
    mesh(tube(1.08, 1.08, 0.34, 44).rotateX(Math.PI / 2), frame, [0, 1.22, FRONT]), mesh(tube(0.9, 0.9, 0.42, 44).rotateX(Math.PI / 2), toon(RED, { rim: 0.5 }), [0, 1.22, FRONT]), mesh(new THREE.TorusGeometry(0.44, 0.06, 12, 34), toon(CREAM, { rim: 0.7 }), [0, 1.22, FRONT + 0.32]),
    ...[0, 1, 2].map((i) => mesh(box(0.05, 0.84, 0.05, 0.02), toon(CREAM, { rim: 0.7 }), [0, 1.22, FRONT + 0.32], [0, 0, (i * Math.PI) / 3])), ...Array.from({ length: 10 }, (_, i) => mesh(new THREE.SphereGeometry(0.05, 12, 8), toon(CREAM, { rim: 0.6 }), [Math.cos(i * 0.628) * 1, 1.22 + Math.sin(i * 0.628) * 1, FRONT + 0.17])),
    mesh(box(1.7, 0.16, 0.34, 0.05, 0.005), toon(TEAL, { rim: 0.4 }), [0, 0.08, FRONT + 0.1]),
  )
  hatch.add(label(words.board(1.3, 0.44, [['NO VISITORS', 74], ['hold your breath', 50]], '#fffaf0', '#12707c'), 0, 2.62, FRONT + 0.06, -0.03))
  add(melt(still(house)), melt(still(inside)), shine, melt(still(hatch)))

  const guests = [[REMY, goldfish()], [ANNE, pufferfish()], [OCTAVIA, octopus()]].map(([who, made]) => ({ who, ...made, made }))
  for (const { root } of guests) add(root)
  return {
    guests,
    sill,
    update(dt, t, { calm }) {
      weeds.forEach((weed, i) => (weed.rotation.z = calm ? 0 : Math.sin(t * 0.9 + i) * 0.16))
      guests.forEach(({ root, at, made }, i) => {
        made.kick = Math.max(0, made.kick - dt * 2)
        root.position.set(at.x + (calm ? 0 : Math.sin(t * 0.7 + i * 2) * 0.09), at.y + (calm ? 0 : Math.sin(t * 1.1 + i * 1.4) * 0.07), at.z - made.kick * 0.12)
        root.rotation.z = calm ? 0 : Math.sin(t * 0.8 + i) * 0.08
        made.move(t, dt, calm)
      })
    },
  }
}
