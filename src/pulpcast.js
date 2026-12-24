// Pulp Friction, who is an orange with a banana mustache, and everything he slices.
import * as THREE from 'three'
import { Someone } from './cast.js'
import { GooglyEye, Spring, box, group, lumpy, mesh, mix, painting, toon } from './look.js'
import { melt } from './melt.js'

const plain = { cast: false, receive: false }
const ball = (r, x = 1, y = 1, z = 1) => new THREE.SphereGeometry(r, 26, 18).scale(x, y, z)
const tube = (top, bottom, tall, sides = 24) => new THREE.CylinderGeometry(top, bottom, tall, sides)
const TAU = Math.PI * 2

// A pizza wheel. The least scary thing you can slice with.
function pizzaWheel() {
  const steel = toon(0xdfeaf4, { rim: 0.9, grain: 0.05 })
  const red = toon(0xe0345f, { rim: 0.5 })
  const wheel = group(mesh(tube(0.15, 0.15, 0.014, 32).rotateZ(Math.PI / 2), steel), mesh(tube(0.045, 0.045, 0.05, 18).rotateZ(Math.PI / 2), toon(0xffd21f, { rim: 0.6 })),
    ...[0, 1, 2].map((i) => mesh(ball(0.016), red, [0, Math.cos((i / 3) * TAU) * 0.1, Math.sin((i / 3) * TAU) * 0.1], [0, 0, 0], plain))) // so you can see it turn
  wheel.position.z = -0.33
  const root = group(mesh(new THREE.CapsuleGeometry(0.036, 0.13, 6, 14).rotateX(Math.PI / 2), red, [0, 0, -0.06]), mesh(box(0.05, 0.03, 0.17, 0.012), steel, [0, 0.03, -0.24]), wheel)
  return { root, wheel }
}

const FRESH = new THREE.Color(0xff8a1f)
const BLOOD = new THREE.Color(0xe0202c)

export function createPulpFriction() {
  const peel = toon(0xff8a1f, { grain: 0.34, rim: 0.55 })
  const skin = toon(0xff9d3a, { rim: 0.45 })
  const banana = toon(0xffdc2e, { rim: 0.5, grain: 0.14 })
  const tip = toon(0x6b4a1c)
  const stripes = painting(512, 128, (g) => {
    for (let i = 0; i < 12; i++) {
      g.fillStyle = i % 2 ? '#2f9d5b' : '#fffaf0'
      g.fillRect((i / 12) * 512, 0, 512 / 12 + 1, 128)
    }
    g.fillStyle = '#e0345f'
    g.fillRect(0, 0, 512, 16)
  })
  const body = mesh(lumpy(ball(0.42, 1, 0.94, 1), 0.006, 9), peel, [0, 0.4, 0])
  const apron = mesh(new THREE.SphereGeometry(0.437, 30, 16, Math.PI / 2 - 1.05, 2.1, 1.72, 0.92).scale(1, 0.94, 1), toon(0xffffff, { map: stripes, side: THREE.DoubleSide, grain: 0.05 }), [0, 0.4, 0])
  // Two bananas, one for each side.
  const mustache = group(...[-1, 1].map((side) => {
    const half = group(
      mesh(new THREE.TorusGeometry(0.115, 0.038, 12, 20, 1.75).scale(1, 1, 0.9), banana),
      mesh(ball(0.036), banana, [0.115, 0, 0]), mesh(ball(0.024), tip, [Math.cos(1.75) * 0.115, Math.sin(1.75) * 0.115, 0]), mesh(ball(0.02), tip, [0.118, -0.03, 0]),
    )
    half.rotation.set(0, side > 0 ? 0 : Math.PI, 0)
    half.rotation.z = side > 0 ? Math.PI + 0.22 : 0
    if (side < 0) half.rotation.set(0, Math.PI, Math.PI + 0.22, 'YXZ')
    half.position.set(side * 0.115, 0.062, 0)
    return half
  }))
  mustache.position.set(0, 0.36, 0.425)
  // A straw hat, for a man of the market.
  const straw = toon(0xffe7a3, { grain: 0.4, rim: 0.4 })
  const hat = group(
    mesh(tube(0.34, 0.35, 0.03, 34), straw), mesh(tube(0.21, 0.22, 0.15, 30), straw, [0, 0.08, 0]), mesh(tube(0.224, 0.226, 0.05, 30), toon(0x2f9d5b, { rim: 0.4 }), [0, 0.045, 0]),
    mesh(new THREE.ConeGeometry(0.05, 0.17, 6).scale(1, 1, 0.3), toon(0x57c465, { rim: 0.5 }), [0.17, 0.13, 0.1], [0.4, 0, -0.7]),
  )
  melt(hat)
  const lid = group(hat)
  lid.position.set(0, 0.76, -0.02)
  const wheels = [pizzaWheel(), pizzaWheel()]
  const made = new Someone({
    body: [body, apron, mustache, lid],
    eyes: [[-0.125, 0.535, 0.335, 0.125], [0.125, 0.535, 0.335, 0.125]], lid: 0xe8720f,
    mouth: [0.235, 0.41, 0.2, true], brow: toon(0x7a4a12, { rim: 0.2 }),
    shoulders: [0.385, 0.4], skin, thick: 0.045, hand: toon(0xfffaf0, { rim: 0.6 }), handSize: 1.15, reach: 0.74,
    hips: [0.15, 0.2], boots: toon(0x2f9d5b, { rim: 0.5 }), bootSize: 1.3,
  })
  wheels.forEach(({ root }, i) => made.arms[i].hand.add(root))
  made.scale.setScalar(1.28)
  made.hat = lid
  made.wheels = wheels
  made.mustache = mustache
  const pop = new Spring(0, 160, 7)
  made.tip = (hard) => (pop.speed += hard)
  // How red he is, from 0 to 1.
  made.blush = (red) => {
    peel.color.copy(FRESH).lerp(BLOOD, red)
    skin.color.copy(FRESH).lerp(BLOOD, red * 0.9).offsetHSL(0, 0, 0.05)
  }
  const update = made.update
  made.update = function (dt, time) {
    update.call(made, dt, time)
    const up = Math.max(0, pop.update(dt))
    lid.position.y = 0.76 + up * 0.5
    lid.rotation.z = -0.13 + (made.askew ?? 0) * 0.5
    lid.rotation.x = up * 0.8
    mustache.rotation.z = Math.sin(time * 23) * 0.05 * Math.min(1, made.open * 2 + (made.whirl ?? 0) * 0.6)
    for (const { wheel, root } of wheels) {
      wheel.rotation.x -= dt * (made.whirl ?? 0) * 34
      root.visible = !made.empty
    }
  }
  return made
}

// The nervous one on the counter.
export function createPlum() {
  const skin = toon(0x6a3fb5, { rim: 0.8 })
  const root = group(mesh(ball(0.15, 1, 0.95, 1), skin), mesh(tube(0.012, 0.012, 0.09, 6), toon(0x4f9e3a), [0, 0.17, 0]), mesh(new THREE.ConeGeometry(0.03, 0.1, 5).scale(1, 1, 0.3), toon(0x57c465), [0.045, 0.19, 0], [0, 0, -1.1]))
  const eyes = [-0.055, 0.055].map((x) => {
    const eye = new GooglyEye(0.052, 0x55309a)
    eye.position.set(x, 0.045, 0.112)
    root.add(eye)
    return eye
  })
  const mouth = mesh(ball(0.03, 1, 1, 0.4), new THREE.MeshBasicMaterial({ color: 0x2b1745 }), [0, -0.045, 0.137], [0, 0, 0], plain)
  root.add(mouth)
  return { root, eyes, mouth }
}

// --- What comes off his wheels ---

const disc = (rim, flesh, more) => painting(128, 128, (g) => {
  g.fillStyle = rim
  g.fillRect(0, 0, 128, 128)
  g.fillStyle = flesh
  g.beginPath()
  g.arc(64, 64, 53, 0, TAU)
  g.fill()
  more(g)
})
const seeds = (g, color, many, far, w, h) => {
  g.fillStyle = color
  for (let i = 0; i < many; i++) {
    const a = (i / many) * TAU
    g.save()
    g.translate(64 + Math.cos(a) * (far + (i % 2) * 9), 64 + Math.sin(a) * (far + (i % 2) * 9))
    g.rotate(a)
    g.beginPath()
    g.ellipse(0, 0, w, h, 0, 0, TAU)
    g.fill()
    g.restore()
  }
}
const wedges = (g, color, many) => {
  g.fillStyle = color
  for (let i = 0; i < many; i++) {
    g.beginPath()
    g.moveTo(64 + Math.cos(((i + 0.5) / many) * TAU) * 9, 64 + Math.sin(((i + 0.5) / many) * TAU) * 9)
    g.arc(64, 64, 47, ((i + 0.1) / many) * TAU, ((i + 0.9) / many) * TAU)
    g.fill()
  }
}
// peel: the outside. juice: what it leaves behind, light and dark, and the bits in it.
export const FRUITS = {
  melon: { peel: 0x2f9d4b, juice: [255, 74, 92], dark: [214, 34, 66], bits: [52, 24, 48], size: 0.2, face: () => disc('#c9f2b0', '#ff4f63', (g) => seeds(g, '#34182f', 12, 28, 5, 2.6)) },
  orange: { peel: 0xff8a1f, juice: [255, 160, 30], dark: [240, 116, 6], bits: [255, 214, 120], size: 0.15, face: () => disc('#fff0c8', '#ffe0a0', (g) => wedges(g, '#ff9d1f', 9)) },
  kiwi: { peel: 0x8a6536, juice: [142, 208, 50], dark: [86, 158, 28], bits: [36, 44, 22], size: 0.13, face: () => disc('#a9d957', '#86cf32', (g) => { seeds(g, '#1f2a14', 18, 21, 4, 1.9); g.fillStyle = '#f3ffd8'; g.beginPath(); g.arc(64, 64, 14, 0, TAU); g.fill() }) },
  berry: { peel: 0xff3d8f, juice: [240, 60, 160], dark: [186, 24, 122], bits: [40, 20, 60], size: 0.15, face: () => disc('#ff6fae', '#fff4fb', (g) => { for (let ringed = 0; ringed < 3; ringed++) seeds(g, '#3a1c46', 9 + ringed * 5, 10 + ringed * 13, 2.4, 2.4) }) },
  pineapple: { peel: 0xc98a1e, juice: [255, 222, 50], dark: [244, 180, 12], bits: [255, 246, 176], size: 0.17, face: () => disc('#e8a92a', '#ffe14a', (g) => { wedges(g, '#ffd21f', 14); g.fillStyle = '#d99a1c'; g.beginPath(); g.arc(64, 64, 15, 0, TAU); g.fill() }) },
}

// One kind of slice, as [geometry, materials] for a whole heap of them.
export function sliceOf(kind) {
  const { peel, face, size } = FRUITS[kind]
  const inside = toon(0xffffff, { map: face(), rim: 0.35, grain: 0.04 })
  return [new THREE.CylinderGeometry(size, size, 0.045, 26), [toon(peel, { rim: 0.5 }), inside, inside]]
}
// What the juice looks like when it has landed. at: where on the picture. seed: which splat.
export function juiceAt(kind, x, y, seed) {
  const { juice, dark, bits } = FRUITS[kind]
  const swirl = 0.5 + 0.5 * Math.sin(x * 21 + Math.sin(y * 17 + seed) * 2.1 + seed)
  const speck = Math.sin(x * 97 + seed * 3) * Math.sin(y * 89 + seed)
  return speck > 0.86 ? bits : juice.map((light, i) => mix(light, dark[i], swirl * 0.75))
}

// He can't slice these.
export function createCoconut() {
  const shell = toon(0x7a4a24, { grain: 0.9, rim: 0.25 })
  const hole = toon(0x3a2010, { rim: 0 })
  return melt(group(mesh(lumpy(ball(0.125, 1, 1.05, 1), 0.007, 26), shell), ...[[-0.04, 0.03], [0.04, 0.03], [0, -0.035]].map(([x, y]) => mesh(ball(0.019, 1, 1.15, 0.5), hole, [x, y, 0.117], [0, 0, 0], plain))))
}
