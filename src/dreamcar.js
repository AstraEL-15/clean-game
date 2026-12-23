// Miss Fortune: the car. One level better than Cleaner's, and she knows it. She drives toward +X, and nobody has ever driven her.
import * as THREE from 'three'
import { box, group, mesh, painting, toon } from './look.js'
import { eyes, mouth } from './folks.js'
import { melt, moving } from './melt.js'
import { LOUD } from './sterile.js'

const flat = { cast: false, receive: false }
const label = (text, wide, high, size, color, back) => painting(wide, high, (g) => {
  if (back) {
    g.fillStyle = back
    g.fillRect(0, 0, wide, high)
  }
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `400 ${size}px ${LOUD}`
  g.fillStyle = color
  g.fillText(text, wide / 2, high / 2 + size * 0.06, wide - 20)
})

export function createDreamCar() {
  const paint = toon(0x18c8bd, { rim: 1, grain: 0.03 })
  const trim = toon(0xffd21f, { rim: 1, grain: 0.04 })
  const dark = toon(0x2b1745, { rim: 0.4 })
  const seat = toon(0xfff3d6, { rim: 0.4 })
  const side = new THREE.Shape()
  side.moveTo(-2, 0.3)
  side.bezierCurveTo(-2.3, 0.62, -2.18, 1, -1.72, 1.02)
  side.bezierCurveTo(-1.36, 1.02, -1.2, 0.8, -0.86, 0.78)
  side.lineTo(0.5, 0.78)
  side.bezierCurveTo(0.98, 0.98, 1.6, 0.98, 2, 0.68)
  side.bezierCurveTo(2.24, 0.5, 2.22, 0.34, 2.06, 0.26)
  side.closePath()
  const hull = (deep, more) => new THREE.ExtrudeGeometry(side, { depth: deep, bevelSize: 0.1, bevelThickness: 0.16, bevelSegments: 6, curveSegments: 22, ...more }).translate(0, 0, -deep / 2)
  const sponge = (y, wide, color, x) => [mesh(box(0.46, 0.13, wide, 0.05), toon(color, { grain: 0.6 }), [x, y, 0], [0, 0, 0.12]), mesh(box(0.46, 0.05, wide, 0.02), toon(0x37b45e, { grain: 0.8 }), [x - 0.012, y + 0.085, 0], [0, 0, 0.12])]
  const body = group(
    mesh(hull(1.36), paint),
    // A stripe all the way over the top of her, and one along each side.
    mesh(hull(0.2, { bevelSize: 0.112 }), trim), ...[-1, 1].map((z) => mesh(box(2.7, 0.07, 0.05, 0.02), trim, [0, 0.5, z * 0.85])),
    mesh(box(1.5, 0.1, 1.2, 0.04), dark, [-0.2, 0.84, 0]), ...[-0.32, 0.32].flatMap((z) => [mesh(box(0.2, 0.52, 0.5, 0.1), seat, [-0.66, 1.04, z], [0, 0, 0.16]), mesh(box(0.42, 0.13, 0.5, 0.06), seat, [-0.42, 0.9, z])]),
    mesh(new THREE.TorusGeometry(0.16, 0.028, 10, 26), trim, [0.24, 1.08, 0.32], [0, Math.PI / 2 - 0.45, 0]),
    // Three sponges. Six liters.
    ...sponge(1.42, 1.86, 0xffd21f, -1.96), ...sponge(1.64, 1.6, 0xff8fb5, -2.02), ...sponge(1.86, 1.34, 0x8fe3ff, -2.08), ...[-0.5, 0.5].map((z) => mesh(box(0.1, 0.92, 0.07, 0.03), dark, [-1.96, 1.4, z], [0, 0, 0.09])),
    ...[-0.42, -0.2, 0.2, 0.42].map((z) => mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.26, 18), trim, [-2.18, 0.42, z], [0, 0, Math.PI / 2])),
    ...[-1, 1].map((z) => mesh(new THREE.PlaneGeometry(1.3, 0.34), toon(0xffffff, { map: label('111%', 640, 170, 168, '#fff3d6'), transparent: true, rim: 0 }), [-0.34, 0.66, z * 0.865], [0, z > 0 ? 0 : Math.PI, 0], flat)),
    mesh(new THREE.PlaneGeometry(0.62, 0.19), toon(0xffffff, { map: label('CLEAN', 460, 140, 112, '#2b1745', '#fff3d6'), rim: 0 }), [2.262, 0.3, 0], [0, Math.PI / 2, 0], flat),
    // Lashes.
    ...[-0.5, 0.5].flatMap((z) => [-0.4, 0, 0.4].map((lean) => mesh(new THREE.CapsuleGeometry(0.016, 0.12, 4, 8), dark, [1.9, 0.99 - Math.abs(lean) * 0.03, z + lean * 0.42], [lean * 1.1, 0, -0.75]))),
  )
  // You get in through the bubble.
  const bubble = mesh(new THREE.SphereGeometry(0.86, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.06, 0.86, 0.82), new THREE.MeshBasicMaterial({ color: 0xd8f6ff, transparent: true, opacity: 0.2, depthWrite: false }), [-0.22, 0.84, 0], [0, 0, 0], flat)
  const shine = mesh(new THREE.TorusGeometry(0.72, 0.022, 8, 24, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }), [-0.2, 0.86, 0.12], [0.4, 0, 0.9], flat)
  const wheels = [[-1.3, 0.82], [1.3, 0.82], [-1.3, -0.82], [1.3, -0.82]].map(([x, z]) => {
    const way = Math.sign(z)
    const wheel = moving(group(
      mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 32).rotateX(Math.PI / 2), dark), mesh(new THREE.TorusGeometry(0.25, 0.04, 10, 30), trim, [0, 0, way * 0.13]),
      mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 26).rotateX(Math.PI / 2), toon(0xfff27a, { rim: 0.5 }), [0, 0, way * 0.13]), // half a lemon each
      ...[0, 1, 2, 3].map((i) => mesh(box(0.38, 0.018, 0.02, 0.006), toon(0xffffff), [0, 0, way * 0.148], [0, 0, (i * Math.PI) / 4])),
    ))
    wheel.position.set(x, 0.36, z)
    return melt(wheel)
  })
  // Her eyes are the headlights, and they look forward.
  const look = eyes(0.2, 0x18c8bd, [[-0.5, 0, 0], [0.5, 0, 0]], { sleepy: 0.35 })
  const face = moving(group(...look))
  face.position.set(1.95, 0.8, 0)
  face.rotation.y = Math.PI / 2
  const lips = mouth(0.1, [0, -0.045, 0], 0x5a1238, 1.7)
  const red = toon(0xff2f74, { rim: 0.9 })
  const smile = moving(group(mesh(new THREE.TorusGeometry(0.2, 0.042, 10, 28, Math.PI).rotateZ(Math.PI).scale(1.25, 0.62, 1), red), ...[-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.105, 0.036, 10, 20, Math.PI).scale(1.12, 0.42, 1), red, [side * 0.112, -0.012, 0])), ...[-1, 1].map((side) => mesh(new THREE.SphereGeometry(0.04, 12, 8), red, [side * 0.25, 0.012, 0])), lips))
  smile.position.set(2.235, 0.52, 0)
  smile.rotation.y = Math.PI / 2
  const root = group(melt(body), bubble, shine, ...wheels, face, smile)
  return { root, look, lips, wheels }
}
