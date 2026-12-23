// Sir Plus, knight of the surplus, and Reggie Ster, who had almost forgotten what money sounds like.
import * as THREE from 'three'
import { COLORS, Spring, box, ease, group, lumpy, mesh, painting, toon } from './look.js'
import { eyes, mouth } from './folks.js'
import { melt, moving } from './melt.js'
import { LOUD } from './sterile.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const tube = (top, bottom, tall, sides = 24) => new THREE.CylinderGeometry(top, bottom, tall, sides)
const ball = (r, x = 1, y = 1, z = 1) => new THREE.SphereGeometry(r, 22, 16).scale(x, y, z)
const turned = (points, sides = 36) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), sides)
const joint = (at, ...children) => {
  const made = moving(group(...children))
  made.position.set(...at)
  return made
}
const plus = (size, thick, material, at) => [mesh(box(size, size * 0.32, thick, 0.02), material, at), mesh(box(size * 0.32, size, thick, 0.02), material, at)]

// He stands on 0 and faces +z. Everything below his belt is counter.
export function createSirPlus() {
  const tin = toon(0xc9dbe8, { rim: 1, grain: 0.12 })
  const dark = toon(0x5a6a86, { rim: 0.5 })
  const red = toon(0xe0345f, { rim: 0.6 })
  const gold = toon(0xffc21a, { rim: 0.9 })
  const straw = toon(0xffd98a, { rim: 0.4, grain: 0.7 })
  const look = eyes(0.098, 0xc9dbe8, [[-0.105, 0.12, 0.235], [0.105, 0.12, 0.235]])
  const lips = mouth(0.055, [0, -0.115, 0.255], 0x5a1238, 1.7)
  // A soup pot with a slit in it, and a colander for a visor. It was cheaper than a helmet.
  const holes = Array.from({ length: 26 }, (_, i) => {
    const [a, up] = [(i % 13) * 0.483 + (i > 12 ? 0.24 : 0), i > 12 ? 0.32 : 0.62]
    return mesh(ball(0.018, 1, 1, 0.5), dark, [Math.sin(a) * Math.cos(up) * 0.292, 0.2 + Math.sin(up) * 0.24, Math.cos(a) * Math.cos(up) * 0.292], [-up, a, 0], { cast: false })
  })
  const plume = joint([0, 0.44, -0.04], mesh(tube(0.02, 0.026, 0.16, 12), gold, [0, 0.03, 0]), ...Array.from({ length: 9 }, (_, i) => mesh(lumpy(ball(0.08, 0.75, 1.55, 0.75), 0.018, 15), toon(i % 3 ? 0xff5f93 : 0xffb3d1, { rim: 0.7, grain: 0.3 }), [Math.cos(i * 2.4) * 0.07, 0.17 + i * 0.026, Math.sin(i * 2.4) * 0.07 - i * 0.01], [Math.sin(i * 2.4) * 0.6, 0, -Math.cos(i * 2.4) * 0.6])))
  const price = joint([0.2, 0.4, 0.06], mesh(tube(0.004, 0.004, 0.13, 5), dark, [0, -0.06, 0]), mesh(new THREE.PlaneGeometry(0.17, 0.11), toon(0xffffff, { map: painting(256, 164, (g) => {
    g.fillStyle = '#ffe45c'
    g.fillRect(0, 0, 256, 164)
    g.fillStyle = '#2b1745'
    g.textAlign = 'center'
    g.font = `400 74px ${LOUD}`
    g.fillText('$4.99', 128, 108)
  }), side: THREE.DoubleSide, rim: 0 }), [0, -0.17, 0]))
  const brush = joint([0, -0.045, 0.27], ...[-1, 1].flatMap((side) => Array.from({ length: 6 }, (_, i) => mesh(new THREE.CapsuleGeometry(0.02, 0.09, 4, 8), straw, [side * (0.025 + i * 0.032), -0.03 + i * 0.008, -i * 0.012], [0.2, 0, side * (0.15 + i * 0.16)]))), mesh(box(0.3, 0.035, 0.04, 0.016), toon(COLORS.wood, { rim: 0.4 }), [0, 0.012, 0]))
  const head = joint([0, 1.62, 0.02],
    mesh(turned([[0.2, -0.24], [0.255, -0.2], [0.27, 0], [0.262, 0.2]]), tin), mesh(turned([[0.31, 0.19], [0.32, 0.21], [0.3, 0.23], [0.24, 0.39], [0.13, 0.46], [0, 0.48]]), toon(0xffb04a, { rim: 0.8 })), ...holes,
    mesh(box(0.42, 0.15, 0.08, 0.05), toon(0x2b1745), [0, 0.12, 0.215]), ...[-1, 1].map((side) => mesh(ball(0.045), gold, [side * 0.28, 0.1, 0.02])), ...[-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.045, 0.014, 8, 18), dark, [side * 0.31, 0.24, 0], [0, 0, 0])),
    ...look, moving(lips), brush, plume, price)
  const arm = (side) => {
    const hand = joint([0, -0.3, 0], mesh(lumpy(ball(0.092, 1, 1.15, 0.8), 0.006, 12), red, [0, -0.05, 0]), mesh(ball(0.042, 0.8, 1.3, 0.8), red, [-side * 0.085, -0.01, 0.02], [0, 0, -side * 0.7]), mesh(tube(0.075, 0.066, 0.06, 20), toon(0xffffff, { rim: 0.4 }), [0, 0.035, 0]))
    const lower = joint([0, -0.28, 0], ...[0, 1, 2, 3, 4].map((i) => mesh(new THREE.TorusGeometry(0.044, 0.02, 8, 18).rotateX(Math.PI / 2), i % 2 ? dark : tin, [0, -0.035 - i * 0.05, 0])), hand)
    // The pan on his shoulder still has egg on it.
    const upper = joint([side * 0.33, 1.27, 0], mesh(turned([[0, 0.1], [0.12, 0.09], [0.18, 0.01], [0.19, 0.01], [0.13, 0.115], [0, 0.125]], 28), dark, [side * 0.02, -0.02, 0], [0, 0, side * -0.5]), ...[0, 1, 2, 3, 4].map((i) => mesh(new THREE.TorusGeometry(0.05, 0.022, 8, 18).rotateX(Math.PI / 2), i % 2 ? dark : tin, [0, -0.03 - i * 0.055, 0])), lower)
    return { upper, lower, hand }
  }
  const arms = [arm(-1), arm(1)]
  const chest = group(
    mesh(turned([[0.2, 0.62], [0.28, 0.72], [0.33, 0.96], [0.32, 1.2], [0.24, 1.34], [0.14, 1.38]]), tin), mesh(new THREE.TorusGeometry(0.29, 0.032, 10, 36).rotateX(Math.PI / 2), toon(0x7a4a26), [0, 0.76, 0]), mesh(box(0.13, 0.09, 0.03, 0.02), gold, [0, 0.76, 0.3]),
    mesh(turned([[0, 0.02], [0.17, 0.015], [0.2, 0]], 32).rotateX(Math.PI / 2), red, [0, 1.06, 0.315], [-0.1, 0, 0]), ...plus(0.24, 0.03, toon(0xffffff, { rim: 0.4 }), [0, 1.06, 0.335]), mesh(tube(0.15, 0.17, 0.08), dark, [0, 1.39, 0]), mesh(tube(0.22, 0.2, 0.62), dark, [0, 0.32, 0]),
    // A spoon, in case of soup.
    mesh(tube(0.012, 0.012, 0.34, 8), gold, [0.25, 0.68, 0.18], [0, 0, 0.3]), mesh(ball(0.05, 1, 1.3, 0.4), gold, [0.19, 0.86, 0.19], [0, 0, 0.3]),
  )
  const body = melt(group(chest, head, ...arms.map(({ upper }) => upper)))
  // How his arms are held: [upper x, upper z, lower x], left and right.
  const POSES = {
    proud: [[0.1, -0.62, -1.75], [0.1, 0.62, -1.75]],
    shows: [[-1.05, -0.5, -0.55], [0.1, 0.62, -1.75]],
    talks: [[-0.7, -0.42, -1.05], [-0.7, 0.42, -1.05]],
    cheers: [[-2.75, -0.42, -0.25], [-2.75, 0.42, -0.25]],
    stops: [[0.1, -0.62, -1.75], [-1.5, 0.1, -0.12]],
  }
  const held = POSES.proud.map((each) => [...each])
  let joy = 0
  let halt = 0
  const jump = new Spring(0, 170, 9)
  const wag = new Spring(0, 120, 6)
  return {
    body, look, say: [lips], head,
    cheer() {
      joy = 2.4
      jump.speed = 2.2
      wag.speed = 6
    },
    refuse() {
      halt = 1.8
      wag.speed = -4
    },
    update(dt, t, talking, busy) {
      joy = Math.max(0, joy - dt)
      halt = Math.max(0, halt - dt)
      const pose = POSES[joy > 0 ? 'cheers' : halt > 0 ? 'stops' : busy ? (Math.sin(t * 0.8) > 0.2 ? 'shows' : 'talks') : 'proud']
      arms.forEach(({ upper, lower, hand }, i) => {
        held[i].forEach((angle, j) => (held[i][j] = ease(angle, pose[i][j], 8, dt)))
        const lively = busy ? 1 : 0.25
        upper.rotation.set(held[i][0] + Math.sin(t * 5.2 + i * 2) * 0.09 * lively, 0, held[i][1] + (joy > 0 ? Math.sin(t * 19 + i) * 0.16 : 0))
        lower.rotation.x = held[i][2] + Math.sin(t * 6.1 + i * 1.7) * 0.12 * lively
        hand.rotation.z = Math.sin(t * 4.3 + i) * 0.25 * lively
      })
      body.position.y = Math.max(0, jump.update(dt)) * 0.9
      brush.position.y = -0.045 + talking * 0.028
      brush.rotation.z = Math.sin(t * 14) * 0.07 * talking
      head.rotation.set(Math.sin(t * 1.4) * 0.025 + talking * 0.05, Math.sin(t * 0.7) * 0.09, Math.sin(t * 1.1) * 0.03)
      plume.rotation.set(wag.update(dt) * 0.12, 0, Math.sin(t * 2.3) * 0.07 + Math.sin(t * 11) * 0.05 * talking)
      price.rotation.z = Math.sin(t * 2.9) * 0.18
    },
  }
}

// An old cash register. His drawer is his mouth. He stands on 0 and faces +z.
export function createReggie() {
  const [teal, gold, dark] = [toon(0x22a39f, { rim: 0.7 }), toon(0xffc21a, { rim: 0.9 }), toon(0x2b1745, { rim: 0.3 })]
  const look = eyes(0.066, 0x22a39f, [[-0.085, 0.47, 0.03], [0.085, 0.47, 0.03]])
  const flag = joint([0, 0.36, -0.06], mesh(box(0.3, 0.11, 0.02, 0.01), toon(0xfff3d6), [0, 0, 0]), mesh(new THREE.PlaneGeometry(0.27, 0.085), toon(0xffffff, { map: painting(270, 85, (g) => {
    g.fillStyle = '#fff3d6'
    g.fillRect(0, 0, 270, 85)
    g.fillStyle = '#e0345f'
    g.textAlign = 'center'
    g.font = `400 66px ${LOUD}`
    g.fillText('SOLD!!', 135, 66)
  }), rim: 0 }), [0, 0, 0.012]))
  const drawer = joint([0, 0.075, 0.02], mesh(box(0.36, 0.1, 0.3, 0.018), toon(0x187a77, { rim: 0.5 })), mesh(box(0.3, 0.02, 0.24, 0.006), dark, [0, 0.047, 0]), mesh(ball(0.02), gold, [0, 0, 0.16]), ...[-0.09, 0, 0.09].map((x, i) => mesh(tube(0.03, 0.03, 0.016, 16), toon([0xffc21a, 0xe0345f, 0x8fe3ff][i]), [x, 0.062, 0.04], [0.2 * i, 0, 0.1])))
  const keys = Array.from({ length: 12 }, (_, i) => mesh(tube(0.022, 0.024, 0.03, 14), toon(i % 4 === 3 ? 0xe0345f : 0xffffff, { rim: 0.5 }), [-0.1 + (i % 4) * 0.067, 0.2 + Math.floor(i / 4) * 0.045, 0.13 - Math.floor(i / 4) * 0.045], [0.75, 0, 0]))
  const crank = joint([0.21, 0.22, 0], mesh(tube(0.012, 0.012, 0.12, 8).rotateX(Math.PI / 2), gold, [0.01, 0, 0.05]), mesh(ball(0.026), toon(0xe0345f, { rim: 0.6 }), [0.01, 0, 0.12]))
  const body = melt(group(mesh(box(0.42, 0.14, 0.36, 0.03), teal, [0, 0.08, 0]), mesh(box(0.38, 0.24, 0.24, 0.07), teal, [0, 0.24, -0.04], [-0.12, 0, 0]), mesh(box(0.42, 0.03, 0.05, 0.012), gold, [0, 0.36, 0.03]), mesh(box(0.34, 0.07, 0.16, 0.03), teal, [0, 0.39, -0.02]), ...keys, ...look, flag, drawer, crank))
  let open = 0
  let rings = 0
  return {
    body, look,
    ring: () => (rings = 1.5),
    update(dt, talking) {
      rings = Math.max(0, rings - dt)
      open = ease(open, Math.max(rings > 0 ? 1 : 0, talking * 0.6), 16, dt)
      drawer.position.z = 0.02 + open * 0.2
      flag.position.y = ease(flag.position.y, rings > 0 ? 0.6 : 0.36, 14, dt)
      crank.rotation.x = -open * 1.6
    },
  }
}
