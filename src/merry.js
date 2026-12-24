// Bloody Merry: a power washer in a tall glass, with a celery stick, a lemon hat, and nothing whatsoever to be sad about.
import * as THREE from 'three'
import { box, clamp, group, lumpy, mesh, toon } from './look.js'
import { eyes, mouth } from './folks.js'
import { moving } from './melt.js'

const tube = (top, bottom, tall, sides = 26) => new THREE.CylinderGeometry(top, bottom, tall, sides)
const ball = (r, x = 1, y = 1, z = 1) => new THREE.SphereGeometry(r, 22, 16).scale(x, y, z)

// The same shape of thing as in goods.js: she stands on 0 and faces +z.
export function createMerry() {
  const red = toon(0xc8102e, { rim: 0.9, grain: 0.1 })
  const [glass, dark, steel, green, lemon] = [toon(0xff6a78, { rim: 1, grain: 0.05 }), toon(0x2b1230, { rim: 0.5 }), toon(0xcfd8e6, { rim: 0.9 }), toon(0x9fdc5c, { rim: 0.6, grain: 0.4 }), toon(0xffe04a, { rim: 0.7, grain: 0.2 })]
  const look = eyes(0.115, 0xc8102e, [[-0.115, 0.68, 0.225], [0.115, 0.68, 0.225]])
  const lips = mouth(0.1, [0, 0.42, 0.262], 0x4a0618, 1.5)
  const teeth = [-0.055, 0, 0.055].map((x) => mesh(box(0.045, 0.045, 0.02, 0.008), toon(0xffffff), [x, 0.485, 0.283], [0, 0, 0], { cast: false }))
  const straw = moving(group(mesh(tube(0.022, 0.022, 0.5, 12), toon(0xffffff, { rim: 0.4 }), [0, 0.2, 0]), ...[0, 1, 2, 3].map((i) => mesh(tube(0.0235, 0.0235, 0.045, 12), red, [0, 0.03 + i * 0.12, 0]))))
  straw.position.set(-0.13, 0.86, -0.05)
  const celery = moving(group(mesh(lumpy(box(0.075, 0.56, 0.05, 0.02), 0.006, 14), green, [0, 0.24, 0]), ...[-1, 0, 1].map((side) => mesh(lumpy(ball(0.075, 1, 1.1, 0.5), 0.014, 22), toon(0x5fb83e, { rim: 0.6, grain: 0.5 }), [side * 0.07, 0.56 - Math.abs(side) * 0.05, 0]))))
  celery.position.set(0.13, 0.86, -0.06)
  const body = group(
    mesh(tube(0.285, 0.2, 0.72, 34), red, [0, 0.52, 0]), mesh(tube(0.292, 0.288, 0.1, 34), glass, [0, 0.9, 0]), mesh(new THREE.TorusGeometry(0.288, 0.018, 8, 34).rotateX(Math.PI / 2), glass, [0, 0.95, 0]), mesh(tube(0.27, 0.27, 0.02, 30), toon(0xe83a3f, { rim: 0.6 }), [0, 0.93, 0]),
    // A slice of lemon on the rim, worn like a hat.
    mesh(tube(0.15, 0.15, 0.04, 26).rotateX(Math.PI / 2), lemon, [-0.2, 1, 0.1], [0, 0.5, 0.35]), mesh(tube(0.12, 0.12, 0.046, 8).rotateX(Math.PI / 2), toon(0xfff6b8, { rim: 0.4 }), [-0.2, 1, 0.1], [0, 0.5, 0.35]),
    ...[-1, 1].flatMap((side) => [mesh(tube(0.13, 0.13, 0.08, 24).rotateZ(Math.PI / 2), dark, [side * 0.23, 0.13, -0.04]), mesh(tube(0.055, 0.055, 0.1, 16).rotateZ(Math.PI / 2), steel, [side * 0.23, 0.13, -0.04])]),
    // Two little horns. They're only peppers.
    ...[-1, 1].map((side) => mesh(new THREE.ConeGeometry(0.05, 0.17, 14), toon(0xff4326, { rim: 0.8 }), [side * 0.17, 1.02, 0.08], [0.1, 0, side * -0.35])),
    ...[-1, 1].map((side) => mesh(new THREE.CapsuleGeometry(0.018, 0.12, 4, 10).rotateZ(Math.PI / 2), dark, [side * 0.12, 0.84, 0.27], [0, 0, side * 0.42])),
    ...look, moving(lips), ...teeth, straw, celery,
  )
  let glee = 0
  return {
    body, look, say: [lips], high: 0.6, radius: 0.48, tall: 1.4,
    onPoke(world) {
      glee = 1
      world.sound.cackle()
    },
    laugh: () => (glee = 1),
    onUpdate(dt, t) {
      glee = clamp(glee - dt * 0.7)
      const shake = 0.35 + glee
      straw.rotation.z = 0.24 + Math.sin(t * 13) * 0.07 * shake
      celery.rotation.z = -0.22 + Math.sin(t * 11 + 1) * 0.08 * shake
      body.position.y = Math.abs(Math.sin(t * 12)) * 0.05 * glee
    },
  }
}
