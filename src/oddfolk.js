// The two neighbors nobody has seen up close yet, and the small animals that follow them around.
import * as THREE from 'three'
import { Someone, ball, ink, lathe, plain, turned } from './cast.js'
import { GooglyEye, box, group, lumpy, mesh, painting, toon } from './look.js'
import { LOUD } from './sterile.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const tube = (top, bottom, tall, sides = 18) => new THREE.CylinderGeometry(top, bottom, tall, sides)

// A little brown bottle with a big heart. The veil is a dishcloth, and the halo came off a mason jar.
export function createSeptic() {
  const glass = toon(0xc8701f, { rim: 1.1, grain: 0.06 })
  const cloth = toon(0xfdfbff, { rim: 0.4, grain: 0.14, side: THREE.DoubleSide })
  const white = toon(0xffffff, { rim: 0.6 })
  const gold = new THREE.MeshBasicMaterial({ color: 0xffe07a })
  const label = painting(512, 256, (g) => {
    g.fillStyle = '#fff6df'
    g.fillRect(0, 0, 512, 256)
    g.strokeStyle = '#8f5bd6'
    g.lineWidth = 10
    g.strokeRect(12, 12, 488, 232)
    g.fillStyle = '#5a2f9c'
    g.textAlign = 'center'
    g.font = `400 74px ${LOUD}`
    g.fillText('ANTISEPTIC', 256, 98, 440)
    g.fillStyle = '#e0457b'
    g.font = `400 42px ${LOUD}`
    g.fillText('forgives 99.9%', 256, 156, 420)
    g.fillText('of everything', 256, 206, 420)
  })
  const wrap = new THREE.CylinderGeometry(0.272, 0.272, 0.23, 26, 1, true, -0.95, 1.9)
  const halo = mesh(new THREE.TorusGeometry(0.17, 0.017, 8, 36).rotateX(Math.PI / 2), gold, [0, 1.2, -0.03], [0.14, 0, 0.1], plain)
  const veil = [[0.02, 1.045], [0.13, 1.04], [0.185, 0.985], [0.2, 0.86], [0.255, 0.74], [0.305, 0.6], [0.32, 0.4], [0.355, 0.2]]
  const made = new Someone({
    body: [
      mesh(turned([[0, 0], [0.2, 0.004], [0.255, 0.04], [0.265, 0.14], [0.265, 0.5], [0.25, 0.62], [0.17, 0.73], [0.12, 0.78], [0.115, 0.86], [0, 0.87]], 32), glass),
      mesh(wrap, toon(0xffffff, { map: label, rim: 0 }), [0, 0.2, 0], [0, 0, 0], plain),
      mesh(tube(0.142, 0.148, 0.15, 26), white, [0, 0.92, 0]), mesh(tube(0.13, 0.142, 0.03, 26), white, [0, 1.01, 0]),
      mesh(lathe(veil, 30, 0.86, Math.PI * 2 - 1.72), cloth), mesh(new THREE.TorusGeometry(0.153, 0.016, 8, 26).rotateX(Math.PI / 2), toon(0x8f5bd6, { rim: 0.5 }), [0, 0.88, 0]),
      halo,
      // Soap on a rope.
      ...Array.from({ length: 13 }, (_, i) => mesh(ball(0.017), toon([0xff9dc2, 0x9adcf7, 0xffe07a][i % 3], { rim: 0.8 }), [Math.sin((i - 6) * 0.17) * 0.27, 0.36 - Math.cos((i - 6) * 0.26) * 0.05, Math.cos((i - 6) * 0.17) * 0.27])),
    ],
    eyes: [[-0.095, 0.55, 0.215, 0.088], [0.095, 0.55, 0.215, 0.088]], lid: 0xe58f3f, sleepy: 0.34,
    mouth: [0.405, 0.262, 0.1], brow: toon(0xffffff),
    shoulders: [0.25, 0.42], skin: glass, thick: 0.03, hand: toon(0xffffff, { rim: 0.5 }), handSize: 0.95, reach: 0.52,
    hips: [0.1, 0.17], boots: toon(0x8f5bd6, { rim: 0.5 }),
  })
  // Glasses, for the fine print.
  for (const side of [-1, 1]) made.body.add(mesh(new THREE.TorusGeometry(0.098, 0.009, 8, 26), gold, [side * 0.1, 0.545, 0.265], [0, side * 0.12, 0], plain))
  made.body.add(mesh(tube(0.007, 0.007, 0.03, 6), gold, [0, 0.552, 0.3], [0, 0, Math.PI / 2], plain))
  made.scale.setScalar(1.12)
  made.halo = halo
  return made
}

// The biggest mop there is, standing in his own bucket. All of that hair is his.
export function createSlasher() {
  const skin = toon(0xa9b8d8, { rim: 0.5, grain: 0.18 })
  const shirt = toon(0x2c2146, { rim: 0.5, grain: 0.22 })
  const denim = toon(0x4d78b8, { rim: 0.45, grain: 0.4, side: THREE.DoubleSide })
  const steel = toon(0xb9c6d6, { rim: 0.9, grain: 0.12 })
  const wood = toon(0xc98a4b, { rim: 0.4, grain: 0.5 })
  const band = painting(512, 384, (g) => {
    g.fillStyle = '#2c2146'
    g.fillRect(0, 0, 512, 384)
    g.fillStyle = '#ffe45c'
    g.textAlign = 'center'
    g.font = `400 116px ${LOUD}`
    g.fillText('MOP TOP', 256, 128, 440)
    g.fillStyle = '#ff4f7b'
    g.font = `400 150px ${LOUD}`
    g.fillText('DOOM', 256, 262, 420)
    g.strokeStyle = '#ffffff'
    g.lineWidth = 9
    g.beginPath() // lightning, or a crack in the plate
    g.moveTo(80, 300)
    for (let i = 1; i < 9; i++) g.lineTo(80 + i * 44, 300 + (i % 2 ? 42 : 0))
    g.stroke()
  })
  const grin = painting(320, 190, (g) => {
    g.fillStyle = '#ffd84a'
    g.fillRect(0, 0, 320, 190)
    g.fillStyle = '#e3ad24'
    for (let i = 0; i < 26; i++) {
      g.beginPath()
      g.arc((i * 61) % 320, (i * 37) % 190, 4 + (i % 4) * 2.5, 0, 7)
      g.fill()
    }
    g.strokeStyle = '#2b1745'
    g.lineCap = 'round'
    g.lineWidth = 12
    g.beginPath()
    g.moveTo(56, 74)
    g.quadraticCurveTo(160, 172, 264, 74)
    g.stroke()
    g.lineWidth = 8
    for (const [x, y] of [[94, 99], [138, 117], [182, 117], [226, 99]]) {
      g.beginPath()
      g.moveTo(x - 3, y - 20)
      g.lineTo(x + 3, y + 20)
      g.stroke()
    }
  })
  // The sponge over his mouth. He drew the smile on so people wouldn't worry.
  const mask = group(mesh(box(0.36, 0.2, 0.1, 0.035), toon(0xffd84a, { rim: 0.4 })), mesh(box(0.36, 0.2, 0.035, 0.015), toon(0x3fa56a, { grain: 0.6 }), [0, 0, -0.055]), mesh(new THREE.PlaneGeometry(0.33, 0.175), toon(0xffffff, { map: grin, rim: 0 }), [0, 0, 0.052], [0, 0, 0], plain))
  mask.position.set(0, 1.255, 0.335)
  const patches = [[-0.36, 1.0, 0xff4f7b], [-0.4, 0.78, 0xffe45c], [0.38, 0.92, 0x55d6a0]].map(([x, y, color]) => mesh(ball(0.06, 1, 1, 0.3), toon(color, { rim: 0.6 }), [x, y, Math.sqrt(0.56 * 0.56 - x * x) * 0.92], [0, x * 1.7, 0], plain))
  const made = new Someone({
    body: [
      mesh(turned([[0, 0], [0.3, 0.004], [0.34, 0.03], [0.44, 0.44], [0.47, 0.47], [0.44, 0.5], [0, 0.5]], 32), steel), mesh(new THREE.TorusGeometry(0.4, 0.024, 8, 34).rotateX(Math.PI / 2), toon(0x7a88a0, { rim: 0.6 }), [0, 0.3, 0]),
      mesh(turned([[0.4, 0.44], [0.49, 0.56], [0.53, 0.76], [0.5, 0.98], [0.4, 1.14], [0.2, 1.22], [0, 1.23]], 32), shirt),
      mesh(new THREE.CylinderGeometry(0.505, 0.535, 0.36, 24, 1, true, -0.46, 0.92), toon(0xffffff, { map: band, rim: 0 }), [0, 0.86, 0.006], [0, 0, 0], plain),
      mesh(lathe([[0.45, 0.5], [0.53, 0.6], [0.57, 0.78], [0.54, 1.0], [0.44, 1.16], [0.3, 1.23]], 34, 0.56, Math.PI * 2 - 1.12), denim), ...patches,
      mesh(ball(0.33, 1, 1.12, 0.95), skin, [0, 1.45, 0]), mask,
      mesh(new THREE.TorusGeometry(0.335, 0.012, 6, 30, Math.PI).rotateX(Math.PI / 2), toon(0x2b1745), [0, 1.32, 0], [0, Math.PI, 0]),
    ],
    eyes: [[-0.125, 1.5, 0.285, 0.112], [0.125, 1.5, 0.285, 0.112]], lid: 0x8697bd, sleepy: 0.08,
    mouth: [1.3, 0.2, 0.05], brow: toon(0x2b1745),
    shoulders: [0.47, 1.02], skin, thick: 0.078, hand: toon(0xff5f93, { rim: 0.6 }), handSize: 1.75, reach: 0.92,
    hips: [0.23, 0.44], boots: toon(0x2b2038, { rim: 0.7 }), bootSize: 2.05,
  })
  made.mouth.visible = false
  // His hair: one strand of yarn, seventy-two times.
  const strand = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, 0.05, 0.17), V(0, -0.1, 0.35), V(0, -0.46, 0.44), V(0.02, -0.92, 0.47)]), 9, 0.042, 6)
  const yarn = new THREE.InstancedMesh(strand, toon(0xffffff, { rim: 0.5, grain: 0.5 }), 72)
  const put = new THREE.Matrix4()
  const color = new THREE.Color()
  for (let i = 0; i < 72; i++) {
    const angle = i * 2.39996
    const front = Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)))
    const bangs = front < 0.72 // so he can see where he's going, more or less
    const long = bangs ? 0.13 + 0.3 * front : 0.86 + 0.24 * Math.sin(i * 5.1)
    const wide = 0.84 + (i % 5) * 0.055
    put.compose(V(0, 1.79 + (i % 3) * 0.018, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, angle, 0)), V(1, long, wide))
    yarn.setMatrixAt(i, put)
    yarn.setColorAt(i, color.setHex([0xf4efe4, 0xe7dfd0, 0xfffaf0, 0xd9cfe6, 0xf4efe4, 0xb98cff][i % 6]))
  }
  yarn.castShadow = yarn.receiveShadow = true
  yarn.frustumCulled = false
  // What's left of the handle. There was a door involved.
  const stick = group(mesh(tube(0.055, 0.055, 0.42, 14), wood, [0, 0.19, 0]), mesh(new THREE.ConeGeometry(0.055, 0.15, 5), wood, [0.012, 0.46, 0], [0, 0, 0.18]), mesh(tube(0.1, 0.13, 0.1, 18), toon(0xff4f7b, { rim: 0.6 }), [0, 0.02, 0]))
  stick.position.y = 1.82
  made.hair = group(yarn, stick)
  // It stands on end when he's furious: the same hair, upside down. much: 0 to 1.
  made.bristle = (much) => {
    const tall = 1 - 1.72 * much
    yarn.scale.y = Math.abs(tall) < 0.06 ? 0.06 : tall
    yarn.position.y = 1.79 * (1 - yarn.scale.y)
  }
  made.body.add(made.hair)
  made.mask = mask
  return made
}

// Gary. He stands on 0 and faces +z.
export function createCrow(color = 0x2f2748, beak = 0xffb020) {
  const black = toon(color, { rim: 0.9, grain: 0.3 })
  const look = [-1, 1].map((side) => {
    const eye = new GooglyEye(0.042, color)
    eye.position.set(side * 0.05, 0.27, 0.085)
    return eye
  })
  const legs = [-1, 1].map((side) => mesh(tube(0.008, 0.008, 0.08, 6), toon(beak), [side * 0.035, 0.04, 0]))
  const root = group(
    mesh(lumpy(ball(0.1, 0.95, 1, 1.25), 0.006, 20), black, [0, 0.15, -0.02], [-0.35, 0, 0]), mesh(ball(0.075), black, [0, 0.26, 0.05]), mesh(new THREE.ConeGeometry(0.026, 0.1, 10), toon(beak, { rim: 0.5 }), [0, 0.245, 0.15], [Math.PI / 2, 0, 0]),
    mesh(new THREE.ConeGeometry(0.05, 0.17, 8).scale(1, 1, 0.35), black, [0, 0.13, -0.18], [-2.1, 0, 0]), ...legs, ...look,
  )
  return { root, look }
}
export function createDuckling() {
  const down = toon(0xffdf4a, { rim: 0.7, grain: 0.4 })
  return group(mesh(ball(0.1, 0.9, 0.85, 1.15), down, [0, 0.11, 0]), mesh(ball(0.072), down, [0, 0.225, 0.065]), mesh(new THREE.ConeGeometry(0.028, 0.06, 8).scale(1.2, 1, 0.5), toon(0xff8a2a), [0, 0.215, 0.145], [Math.PI / 2, 0, 0]),
    ...[-1, 1].map((side) => mesh(ball(0.013), ink, [side * 0.036, 0.245, 0.122], [0, 0, 0], plain)), ...[-1, 1].map((side) => mesh(ball(0.032, 1, 0.3, 1.4), toon(0xff8a2a), [side * 0.045, 0.014, 0.02])))
}
// The gentleman in the bath. He faces +x, which takes him a while.
export function createSnail() {
  const skin = toon(0xf2c48d, { rim: 0.6, grain: 0.2 })
  const shell = toon(0xd9729f, { rim: 0.7, grain: 0.35 })
  const curl = Array.from({ length: 40 }, (_, i) => {
    const [a, r] = [i * 0.36, 0.215 * (1 - i / 44)]
    return V(-0.06 + Math.cos(a) * r, 0.33 + Math.sin(a) * r, i * 0.0022)
  })
  const stalks = [-1, 1].map((side) => {
    const eye = new GooglyEye(0.052, 0xf2c48d)
    eye.position.set(0.37, 0.43, side * 0.075)
    eye.rotation.y = Math.PI / 2
    return eye
  })
  const root = group(
    mesh(new THREE.CapsuleGeometry(0.085, 0.42, 8, 18).rotateZ(Math.PI / 2).scale(1, 0.8, 1), skin, [0.02, 0.08, 0]), mesh(ball(0.1, 1, 1.35, 0.95), skin, [0.29, 0.19, 0]),
    ...[-1, 1].map((side) => mesh(tube(0.017, 0.022, 0.16, 10), skin, [0.34, 0.34, side * 0.06], [side * 0.14, 0, -0.2])), ...stalks,
    mesh(ball(0.235, 1, 1, 0.62), shell, [-0.06, 0.33, 0]), ...[1, -1].map((side) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curl), 70, 0.02, 6), toon(0xfff0f7, { rim: 0.5 }), [0, 0, side > 0 ? 0.12 : -0.12], [0, 0, 0]).rotateX(0).translateZ(0)),
    mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 14, Math.PI), ink, [0.384, 0.2, 0], [0, Math.PI / 2, Math.PI], plain),
  )
  return { root, look: stalks }
}
