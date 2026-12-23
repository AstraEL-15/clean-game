// Where full bins get tipped out: a hatch in the wall for beginners, and a dumpster with a big heart.
import * as THREE from 'three'
import { COLORS, GooglyEye, Spring, box, clamp, group, lumpy, mesh, painting, toon } from './look.js'
import { moving } from './melt.js'
import { sign } from './sterile.js'

const flat = { cast: false }
const lights = (size, lid, spots) => spots.map(([x, y, z]) => {
  const eye = new GooglyEye(size, lid)
  eye.position.set(x, y, z)
  return eye
})
// Everything two hungry holes have in common.
// jaw(open): shows how far it's open, from 0 to about 1. pour: where the trash goes in.
function hole({ who, root, body, look, center, radius, top, pour, jaw, onChew = () => {} }) {
  const squash = new Spring(1, 170, 8)
  const flap = new Spring(0, 150, 9)
  let open = 0
  let chewing = 0
  return {
    root, who, center, radius, top, pour,
    curb: true,
    talking: 0,
    waiting: false, // a full bin is on its way
    react(world) {
      squash.speed = -3
      flap.speed = 9
      look.forEach((eye) => eye.kick(5 - Math.random() * 10, 7))
      world.sound.clang()
    },
    // Opens wide for a while, then chews.
    take(world, seconds) {
      open = seconds
      chewing = 0
      look.forEach((eye) => eye.kick(0, 8))
      world.sound.creak()
    },
    update(dt, t, world) {
      if (open > 0 && (open -= dt) <= 0) {
        chewing = 1.5
        squash.speed = -5
        world.sound.munch()
      }
      if (chewing > 0) {
        const before = chewing
        chewing -= dt
        if (before > 0.45 && chewing <= 0.45) {
          squash.speed = 4
          world.sound.burp()
          onChew(world)
        }
      }
      const chomp = chewing > 0.45 ? 0.3 * Math.abs(Math.sin(t * 14)) : 0
      flap.target = open > 0 ? 1 : Math.max(chomp, this.talking * 0.4, this.waiting ? 0.34 + (world.calm ? 0 : 0.12 * Math.sin(t * 7)) : 0)
      jaw(clamp(flap.update(dt), 0, 1.25))
      const tall = clamp(squash.update(dt), 0.75, 1.25)
      body.scale.set(1 + (1 - tall) * 0.4, tall, 1 + (1 - tall) * 0.4)
      for (const eye of look) {
        eye.happy = chewing > 0
        eye.update(dt, world.lookAt)
      }
    },
  }
}

// A hatch in a wall that faces -Z. at: the middle of it, [x, y, z] on the wall.
export function createChute({ who, at: [x, y, z] }) {
  const steel = toon(COLORS.chrome, { rim: 0.8 })
  const paint = toon(0xffc21a, { rim: 0.6 })
  const [w, h] = [0.62, 0.42]
  const look = lights(0.1, 0xffd45c, [[-0.14, 0.33, 0.07], [0.14, 0.33, 0.07]])
  // The flap swings out at the top, like the ones for letters that are far too big.
  const flap = group(
    mesh(box(w, h, 0.05, 0.04, 0.005), paint, [0, h / 2, 0]),
    mesh(new THREE.CapsuleGeometry(0.02, 0.26, 6, 14).rotateZ(Math.PI / 2), steel, [0, h - 0.1, 0.055]),
    ...[-0.115, 0.115].map((side) => mesh(box(0.03, 0.03, 0.05, 0.01), steel, [side, h - 0.1, 0.03])),
    mesh(new THREE.PlaneGeometry(0.3, 0.12), toon(0xffffff, { rim: 0, transparent: true, map: painting(300, 120, (g) => {
      g.clearRect(0, 0, 300, 120)
      g.fillStyle = '#2b1745'
      g.font = '400 92px "Darumadrop One", "Comic Sans MS", sans-serif'
      g.textAlign = 'center'
      g.fillText('CURB', 150, 92)
    }) }), [0, 0.14, 0.0275], [0, 0, 0], flat),
  )
  flap.position.set(0, -h / 2, 0.05)
  const tongue = mesh(lumpy(new THREE.SphereGeometry(0.13, 20, 14).scale(1.4, 0.22, 1), 0.004, 30), toon(COLORS.pink, { rim: 0.5 }), [0, -h / 2 + 0.07, 0.05])
  const hazard = painting(256, 64, (g) => {
    g.fillStyle = '#ffd21f'
    g.fillRect(0, 0, 256, 64)
    g.fillStyle = '#2b1745'
    for (let i = -1; i < 5; i++) {
      g.beginPath()
      g.moveTo(i * 64, 64)
      g.lineTo(i * 64 + 32, 64)
      g.lineTo(i * 64 + 64, 0)
      g.lineTo(i * 64 + 32, 0)
      g.fill()
    }
  })
  const body = group(
    mesh(box(w + 0.18, h + 0.18, 0.06, 0.05, 0.006), steel, [0, 0, 0.01]),
    mesh(new THREE.PlaneGeometry(w - 0.03, h - 0.03), new THREE.MeshBasicMaterial({ color: 0x1c0f2b }), [0, 0, 0.0415], [0, 0, 0], flat),
    mesh(new THREE.PlaneGeometry(w + 0.08, 0.055), toon(0xffffff, { map: hazard, rim: 0 }), [0, -h / 2 - 0.047, 0.0415], [0, 0, 0], flat),
    ...[-1, 1].flatMap((sx) => [-1, 1].map((sy) => mesh(new THREE.SphereGeometry(0.017, 10, 8), toon(0x9fb3c4, { rim: 0.8 }), [sx * (w / 2 + 0.055), sy * (h / 2 + 0.05), 0.042]))),
    tongue, flap, ...look,
  )
  const root = group(body)
  root.position.set(x, y, z)
  root.rotation.y = Math.PI
  return hole({
    who, root, body, look, radius: 0.44, top: y + 0.72,
    center: new THREE.Vector3(x, y + 0.05, z - 0.1),
    pour: new THREE.Vector3(x, y - 0.08, z - 0.16),
    jaw(open) {
      flap.rotation.x = open * 1.05
      tongue.position.z = 0.05 + open * 0.13
    },
    onChew: (world) => world.particles.dust(new THREE.Vector3(x, y, z - 0.2), new THREE.Vector3(0, 0.6, -1.2), 9),
  })
}

// A dumpster in a shower cap. She faces -X. at: { x, z }. cracked: glued back together at least once.
export function createDumpster({ who, at, warning, paint: color = 0x2fb9a0, trim: edges = 0x1c8575, cap: hair = 0xfff3e2, lids = color, cracked = false }) {
  const [W, H, D] = [1.4, 0.82, 0.86] // along, up and front to back
  const paint = toon(color, { rim: 0.6, grain: 0.14 })
  const trim = toon(edges, { rim: 0.4 })
  const dark = toon(COLORS.ink, { rim: 0.5 })
  const front = D / 2
  const look = lights(0.15, lids, [[-0.23, 0.63, front + 0.05], [0.23, 0.63, front + 0.05]])
  const cheeks = [-0.44, 0.44].map((x) => mesh(new THREE.SphereGeometry(0.085, 18, 12).scale(1.2, 0.8, 0.25), toon(0xff8fb0, { rim: 0.4 }), [x, 0.45, front + 0.012], [0, 0, 0], flat))
  const walls = [
    mesh(box(W, H, 0.07, 0.03, 0.006), paint, [0, 0.12 + H / 2, front - 0.02]),
    mesh(box(W, H + 0.12, 0.07, 0.03, 0.006), paint, [0, 0.18 + H / 2, -front + 0.02]),
    ...[-1, 1].map((side) => mesh(box(0.07, H + 0.03, D - 0.04, 0.03, 0.006), paint, [side * (W / 2 - 0.035), 0.135 + H / 2, 0])),
    mesh(box(W - 0.1, 0.05, D - 0.1, 0.02), dark, [0, 0.55, 0]),
    ...[-0.52, 0, 0.52].map((x) => mesh(box(0.07, 0.4, 0.05, 0.02), trim, [x, 0.33, front + 0.02])),
    ...[-1, 1].map((side) => mesh(box(0.15, 0.13, 0.42, 0.04), trim, [side * (W / 2 + 0.05), 0.62, 0])), // the pockets a truck grabs her by
    ...[-1, 1].flatMap((side) => [-1, 1].map((end) => mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 20).rotateX(Math.PI / 2), dark, [side * 0.55, 0.075, end * 0.3]))),
  ]
  // Every king's horse has had a go at this.
  if (cracked) {
    const glue = new THREE.MeshBasicMaterial({ color: 0x8a5a34 })
    for (const [x0, y0, way] of [[-0.62, 0.9, 1], [0.6, 0.84, -1], [0.1, 0.3, 1]]) for (let i = 0; i < 4; i++) walls.push(mesh(box(0.13, 0.014, 0.006, 0.003), glue, [x0 + way * i * 0.082, y0 - i * 0.05, front + 0.018], [0, 0, way * (i % 2 ? 0.55 : -1.25)], flat))
  }
  // What's for dinner.
  const heap = [[0xffffff, -0.38, 0.1], [0xff5f93, 0.3, 0.18], [0xffd21f, 0, -0.12], [0xb69af5, -0.12, 0.22], [0x7ed957, 0.46, -0.1], [0xffffff, 0.14, 0.12]]
    .map(([color, x, z], i) => mesh(lumpy(new THREE.IcosahedronGeometry(0.17, 2), 0.04, 12), toon(color, { rim: 0.4 }), [x, 0.63 + (i % 2) * 0.05, z], [i, i * 2, 0]))
  // The lid is her head of hair, tucked into a cap and gathered on top, exactly like a dumpling.
  const cap = toon(hair, { rim: 0.8, grain: 0.06 })
  const puff = new THREE.SphereGeometry(1, 56, 20, 0, Math.PI * 2, 0, Math.PI / 2)
  const at3 = puff.attributes.position
  for (let i = 0; i < at3.count; i++) {
    const [px, py, pz] = [at3.getX(i), at3.getY(i), at3.getZ(i)]
    const pleat = 1 + 0.055 * Math.cos(Math.atan2(pz, px) * 14) * Math.min(1, Math.hypot(px, pz) * 1.6) * (0.35 + py)
    const pinch = py > 0.86 ? 1 - (py - 0.86) * 2.6 : 1
    at3.setXYZ(i, px * pleat * pinch, py + Math.max(0, py - 0.86) * 1.5, pz * pleat * pinch)
  }
  puff.computeVertexNormals()
  const lid = group(
    mesh(box(W + 0.06, 0.06, D + 0.06, 0.028, 0.004), trim, [0, 0.02, D / 2]),
    mesh(puff.scale(W / 2 - 0.02, 0.36, D / 2 - 0.02), cap, [0, 0.05, D / 2]),
    mesh(lumpy(new THREE.SphereGeometry(0.075, 18, 14).scale(1, 1.1, 1), 0.012, 22), cap, [0, 0.52, D / 2]),
    mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 22).rotateX(Math.PI / 2), toon(COLORS.pink, { rim: 0.6 }), [0, 0.462, D / 2]),
    ...Array.from({ length: 11 }, (_, i) => mesh(new THREE.SphereGeometry(0.045, 12, 8), cap, [-0.6 + i * 0.12, 0.055, D - 0.005], [0, 0, 0], flat)),
  )
  lid.position.set(0, 0.12 + H + 0.05, -D / 2)
  const tongue = moving(mesh(lumpy(new THREE.SphereGeometry(0.2, 24, 16).scale(1.5, 0.22, 1.1), 0.006, 20), toon(COLORS.pink, { rim: 0.5 }), [0, 0.12 + H - 0.03, 0.18]))
  const body = group(...walls, ...heap, ...cheeks, ...look, tongue, lid)
  const root = group(body)
  root.position.set(at.x, 0, at.z)
  root.rotation.y = -Math.PI / 2
  if (warning) {
    const post = group(
      mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 12), toon(0xffffff, { rim: 0.4 }), [0, 0.75, 0]),
      mesh(box(0.96, 0.62, 0.05, 0.022), toon(0xffffff, { rim: 0.4 }), [0, 1.55, 0.03]),
      mesh(new THREE.PlaneGeometry(0.88, 0.54), toon(0xffffff, { rim: 0, map: sign(620, 380, '#ffd21f', '#2b1745', warning) }), [0, 1.55, 0.0565], [0, 0, 0], flat),
    )
    post.position.set(W / 2 + 0.42, 0, -0.05)
    post.rotation.y = -0.22
    root.add(post)
  }
  return hole({
    who, root, body, look, radius: 0.72, top: 1.95,
    center: new THREE.Vector3(at.x - 0.2, 0.75, at.z),
    pour: new THREE.Vector3(at.x - 0.06, 0.95, at.z),
    jaw(open) {
      lid.rotation.x = -open * 1.25
      tongue.position.z = 0.18 + open * 0.2
    },
    onChew: (world) => world.particles.bubbles(new THREE.Vector3(at.x - 0.4, 1.1, at.z), 16, 0.8),
  })
}
