// The snacks that came with ticket 38, up close. Each one: { root, paper, eyes }. paper: what comes off before he eats it.
import * as THREE from 'three'
import { GooglyEye, box, group, lumpy, mesh, painting, toon } from './look.js'
import { banano, candice } from './snacks.js'

const INK = 0x2b1745
const googly = (radius, lid, spots, more) => spots.map(([x, y, z]) => {
  const eye = new GooglyEye(radius, lid, more)
  eye.position.set(x, y, z)
  return eye
})
const grin = (size, [x, y, z]) => mesh(new THREE.TorusGeometry(size, size * 0.24, 6, 16, Math.PI), new THREE.MeshBasicMaterial({ color: INK }), [x, y, z], [0, 0, Math.PI], { cast: false })
const ball = (r, sides = 18) => new THREE.SphereGeometry(r, sides, Math.round(sides * 0.7))

// The ones from the snack stand, in pocket size.
const small = (whole, eyes, size, down) => {
  whole.position.y = -down
  const inner = group(whole)
  inner.scale.setScalar(size)
  return { root: group(inner), paper: [], eyes }
}

function cracker() {
  const [crust, dark, ink, steel] = [toon(0xeebf76, { grain: 0.5, rim: 0.4 }), toon(0xb9803c), toon(INK, { rim: 0.6 }), toon(0xd4e3ef, { rim: 0.9 })]
  const holes = [[-0.036, 0.042], [0.036, 0.042], [0, 0.046], [-0.038, -0.03], [0.038, -0.03]].map(([x, y]) => mesh(ball(0.0045, 8), dark, [x, y, 0.0125], [0, 0, 0], { cast: false }))
  const mask = mesh(box(0.122, 0.034, 0.031, 0.012), ink, [0, 0.014, 0])
  const knots = [-0.02, 0.012].map((y, i) => mesh(box(0.05, 0.014, 0.008, 0.003), ink, [0.079, 0.012 + y * 0.5, -0.006], [0, 0, i ? 0.5 : -0.35]))
  const dial = group(mesh(new THREE.CylinderGeometry(0.0165, 0.018, 0.009, 22).rotateX(Math.PI / 2), steel), ...[0, 1, 2].map((i) => mesh(box(0.028, 0.0045, 0.006, 0.002), ink, [0, 0, 0.005], [0, 0, (i * Math.PI) / 3])))
  dial.position.set(0, -0.03, 0.015)
  const wool = toon(INK, { rim: 0.5 })
  const cap = group(mesh(ball(0.05, 22).scale(1.12, 0.62, 0.7), wool, [0, 0.062, 0]), mesh(new THREE.TorusGeometry(0.05, 0.0085, 8, 24).rotateX(Math.PI / 2).scale(1.1, 1, 0.62), toon(0xff5f93), [0, 0.056, 0]))
  const eyes = googly(0.0165, INK, [[-0.022, 0.015, 0.014], [0.022, 0.015, 0.014]])
  return { root: group(mesh(lumpy(box(0.114, 0.114, 0.024, 0.012), 0.002, 40), crust), ...holes, mask, ...knots, dial, cap, ...eyes), paper: [cap], eyes }
}

function kelp() {
  const greens = [0x2f9e5b, 0x4fc47a, 0x1f7d4a].map((color) => toon(color, { rim: 0.8, grain: 0.4, side: THREE.DoubleSide }))
  const leaves = [-0.034, 0, 0.034].map((x, i) => {
    const leaf = new THREE.PlaneGeometry(0.05, 0.17, 5, 18)
    const p = leaf.attributes.position
    for (let n = 0; n < p.count; n++) {
      const [px, py] = [p.getX(n), p.getY(n)]
      const up = py / 0.085
      p.setXYZ(n, px * (1 - 0.55 * Math.max(0, up) ** 3 + 0.16 * Math.sin(py * 70 + i)) + 0.008 * Math.sin(py * 38 + i * 2), py, 0.012 * Math.sin(py * 46 + i * 1.7) - Math.abs(px) * 0.4)
    }
    leaf.computeVertexNormals()
    return mesh(leaf, greens[i], [x, i === 1 ? 0.012 : -0.004, i === 1 ? 0.012 : 0], [0, x * -6, x * -4])
  })
  const band = mesh(new THREE.TorusGeometry(0.047, 0.008, 8, 28).rotateX(Math.PI / 2).scale(1.08, 1, 0.62), toon(0xff5f93, { rim: 0.5 }), [0, 0.054, 0])
  // He gives talks.
  const steel = toon(INK, { rim: 0.7 })
  const headset = group(mesh(new THREE.TorusGeometry(0.03, 0.0026, 6, 18, 1.9), steel, [0.026, 0.008, 0.02], [0.3, 0, -2.5]), mesh(ball(0.0085, 12), steel, [0.004, -0.021, 0.041]))
  const eyes = googly(0.0175, 0x2f9e5b, [[-0.019, 0.022, 0.024], [0.019, 0.022, 0.024]])
  return { root: group(...leaves, band, headset, ...eyes, grin(0.012, [-0.004, -0.006, 0.029])), paper: [headset], eyes }
}

function donut() {
  const ring = (tube) => new THREE.TorusGeometry(0.047, tube, 16, 40)
  const dough = mesh(lumpy(ring(0.029), 0.002, 30), toon(0xe3a659, { grain: 0.4, rim: 0.4 }))
  const icing = mesh(lumpy(ring(0.0285).scale(1, 1, 0.8), 0.0025, 44), toon(0xff9dc2, { rim: 0.9, grain: 0.1 }), [0, 0, 0.0085])
  const colors = [0xffd21f, 0x22a39f, 0xffffff, 0x7a5cf0].map((color) => toon(color, { rim: 0.4 }))
  const sprinkles = Array.from({ length: 16 }, (_, i) => {
    const [a, r] = [i * 2.399, 0.047 + ((i % 3) - 1) * 0.0125]
    return mesh(new THREE.CapsuleGeometry(0.0023, 0.008, 4, 8), colors[i % 4], [Math.cos(a) * r, Math.sin(a) * r, 0.032 - Math.abs((i % 3) - 1) * 0.004], [0, 0, i * 1.7], { cast: false })
  })
  const halo = mesh(new THREE.TorusGeometry(0.034, 0.0048, 8, 30).rotateX(1.32), new THREE.MeshBasicMaterial({ color: 0xffd866 }), [0.004, 0.098, 0], [0, 0, -0.14], { cast: false })
  const eyes = googly(0.0165, 0xff9dc2, [[-0.024, 0.042, 0.03], [0.024, 0.042, 0.03]], { sleepy: 0.3 })
  return { root: group(dough, icing, ...sprinkles, halo, ...eyes, grin(0.0115, [0, -0.043, 0.0335])), paper: [halo], eyes }
}

function fingers() {
  const biscuit = toon(0xeebf76, { grain: 0.5, rim: 0.4 })
  const [crease, almond, purple] = [toon(0xb9803c), toon(0xfff1d6, { rim: 0.9 }), toon(0x8c5bd6, { rim: 0.5, side: THREE.DoubleSide })]
  const each = [[-0.041, 0.085, -0.13], [0, 0.112, 0.02], [0.041, 0.078, 0.16]].map(([x, long, lean]) => {
    const middle = -0.055 + long / 2
    const finger = group(
      mesh(lumpy(new THREE.CapsuleGeometry(0.0185, long, 8, 16), 0.0016, 50), biscuit, [0, middle, 0]),
      mesh(ball(0.0125, 16).scale(0.95, 1.35, 0.42), almond, [0, middle + long / 2 + 0.002, 0.0155], [-0.18, 0, 0]),
      ...[-0.004, 0.004].map((y) => mesh(new THREE.TorusGeometry(0.0175, 0.0014, 6, 14, 2.2).rotateZ(0.47).rotateX(Math.PI / 2), crease, [0, middle + long * 0.18 + y, 0.0016], [0, 0, 0], { cast: false })),
    )
    finger.position.x = x
    finger.rotation.z = -lean
    return finger
  })
  const tray = mesh(new THREE.CylinderGeometry(0.073, 0.056, 0.042, 5, 1, true).scale(1, 1, 0.55), purple, [0, -0.062, 0])
  const eyes = googly(0.0135, 0xeebf76, [[-0.0125, -0.003, 0.0185], [0.0145, -0.003, 0.0185]])
  return { root: group(...each, tray, ...eyes, grin(0.008, [0.001, -0.022, 0.0205])), paper: [tray], eyes }
}

function plaster() {
  const skin = painting(256, 80, (g) => {
    g.fillStyle = '#ffc49b'
    g.fillRect(0, 0, 256, 80)
    g.fillStyle = '#d99368'
    for (const x of [16, 34, 52, 204, 222, 240]) for (const y of [22, 40, 58]) {
      g.beginPath()
      g.arc(x, y, 3.4, 0, 7)
      g.fill()
    }
  })
  const strip = new THREE.PlaneGeometry(0.19, 0.058, 24, 4)
  const p = strip.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, -0.9 * p.getX(i) ** 2)
  strip.computeVertexNormals()
  const wings = [-1, 1].map((side) => mesh(box(0.074, 0.062, 0.003, 0.004), toon(0xffffff, { rim: 0.6 }), [side * 0.062, 0, 0.004], [0, side * 0.14, side * 0.07]))
  const eyes = googly(0.0155, 0xffffff, [[-0.0185, 0.007, 0.0115], [0.0185, 0.007, 0.0115]], { sleepy: 0.34 })
  const monocle = mesh(new THREE.TorusGeometry(0.0195, 0.0026, 8, 26), toon(0xffc21a, { rim: 0.9 }), [0.0185, 0.007, 0.017])
  return { root: group(mesh(strip, toon(0xffffff, { map: skin, rim: 0.4, side: THREE.DoubleSide })), mesh(box(0.074, 0.05, 0.012, 0.007), toon(0xffffff, { rim: 0.4 }), [0, 0, 0.002]), ...wings, ...eyes, monocle, mesh(box(0.017, 0.0032, 0.003, 0.001), new THREE.MeshBasicMaterial({ color: INK }), [0, -0.0145, 0.0095], [0, 0, 0.12], { cast: false })), paper: wings, eyes }
}

export const MUNCHIES = {
  banano: () => { const { whole, eyes } = banano(1); return small(whole, eyes, 0.56, 0.16) },
  can: () => { const { whole, eyes } = candice(); return small(whole, eyes, 0.62, 0.13) },
  'safe cracker': cracker, 'kelp crisps': kelp, 'holey donut': donut, 'finger food': fingers, plaster,
}
