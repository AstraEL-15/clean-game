// Wellington: a wishing well, a trash can, and a sink. All the way down.
import * as THREE from 'three'
import { JADE, RED, V, WOOD, paint, plain } from './templelook.js'
import { Spring, clamp, ease, group, lumpy, mesh } from './look.js'
import { WELLINGTON as WHO } from './templelines.js'
import { eyes, mouth } from './folks.js'
import { melt, moving } from './melt.js'

export function createWellington({ x, z, radius, rim }, turn) {
  const stone = paint(0xc9c2d8, 0.45, 0.4)
  const dark = paint(0xaaa2c4, 0.45, 0.4)
  const blocks = Array.from({ length: 3 }, (_, row) => Array.from({ length: 11 }, (__, i) => {
    const a = ((i + (row % 2) / 2) / 11) * 6.283
    const block = mesh(lumpy(new THREE.BoxGeometry(0.29, 0.215, 0.13, 3, 2, 2), 0.012, 14), (i + row) % 3 ? stone : dark, [Math.sin(a) * radius * 0.97, 0.115 + row * 0.225, Math.cos(a) * radius * 0.97], [0, a, 0])
    return block
  })).flat()
  const look = eyes(0.1, 0xb7afd0, [[-0.13, 0.5, radius + 0.07], [0.13, 0.5, radius + 0.07]], { sleepy: 0.12 })
  const lips = mouth(0.05, [0, 0.26, radius + 0.075], 0x3b2a5c, 1.8)
  const water = moving(mesh(new THREE.CircleGeometry(radius * 0.83, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x63d6ef }), [0, rim - 0.2, 0], [0, 0, 0], plain))
  const ring = moving(mesh(new THREE.TorusGeometry(radius * 0.4, 0.012, 6, 36).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe6fbff, transparent: true, opacity: 0.8 }), [0, rim - 0.19, 0], [0, 0, 0], plain))
  const wood = paint(WOOD, 0.4, 0.4)
  const bucket = moving(group(
    mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.16, 18, 1, true), paint(0xd18a4e, 0.4, 0.4)), mesh(new THREE.CircleGeometry(0.08, 18).rotateX(Math.PI / 2), wood, [0, -0.08, 0]),
    mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 22).rotateX(Math.PI / 2), paint(0xffc93f, 0.8), [0, 0.07, 0]), mesh(new THREE.TorusGeometry(0.1, 0.007, 6, 20, Math.PI), paint(0x8a7fa8), [0, 0.07, 0]),
    mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 6), paint(0xe8d6b0), [0, 0.35, 0]),
  ))
  bucket.position.set(0, rim + 0.42, 0)
  const slope = (side) => mesh(lumpy(new THREE.BoxGeometry(0.98, 0.06, 0.62, 8, 1, 5), 0.01, 8), paint(JADE, 0.6), [0, rim + 1.13, side * 0.24], [side * 0.62, 0, 0])
  const body = group(
    ...blocks, mesh(lumpy(new THREE.TorusGeometry(radius, 0.07, 10, 40).rotateX(Math.PI / 2), 0.008, 12), stone, [0, rim - 0.03, 0]),
    ...[-1, 1].map((side) => mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.1, 12), paint(RED), [side * radius * 0.95, rim + 0.5, 0])),
    mesh(new THREE.CylinderGeometry(0.03, 0.03, radius * 2, 12).rotateZ(Math.PI / 2), wood, [0, rim + 0.92, 0]),
    slope(-1), slope(1), mesh(new THREE.CapsuleGeometry(0.045, 0.95, 5, 12).rotateZ(Math.PI / 2), paint(RED), [0, rim + 1.3, 0]),
    ...look, lips, water, ring, bucket,
  )
  melt(body)
  const root = group(body)
  root.position.set(x, 0, z)
  root.rotation.y = turn
  const squash = new Spring(1, 190, 8)
  const swing = new Spring(0, 22, 1.4)
  let ripple = 9
  let gulp = 0
  return {
    root, who: WHO, talking: 0,
    center: V(x, 0.45, z), radius: radius + 0.12, top: rim + 1.55, cleans: ['rag', 'vacuum', 'duster'], rinses: true,
    mouth: V(x, rim - 0.02, z),
    react(world) {
      squash.speed = -3
      swing.speed += 3
      look.forEach((eye) => eye.kick(5 - Math.random() * 10, 7))
      world.sound.bloop()
    },
    take(world, seconds) {
      gulp = seconds
      ripple = 0
      world.sound.sploort()
      world.particles.bubbles(V(x, rim, z), 26, 0.9)
    },
    swallow() {
      squash.speed = -4
      swing.speed += 4
      ripple = 0
    },
    update(dt, t, { calm, lookAt, hungry }) {
      gulp = Math.max(0, gulp - dt)
      ripple += dt
      const tall = clamp(squash.update(dt), 0.75, 1.3)
      const fat = 1 + (1 - tall) * 0.4
      body.scale.set(fat, tall, fat)
      swing.target = calm ? 0 : Math.sin(t * 1.2) * 0.05
      bucket.rotation.z = swing.update(dt)
      const wave = ripple < 1.2 ? ripple / 1.2 : (t * 0.3) % 1
      ring.scale.setScalar(0.3 + wave * 1.65)
      ring.material.opacity = (1 - wave) * (ripple < 1.2 ? 0.95 : 0.5)
      water.position.y = rim - 0.2 + (hungry || gulp ? 0.05 : 0) + (calm ? 0 : Math.sin(t * 2) * 0.008)
      lips.scale.y = ease(lips.scale.y, 0.28 + Math.max(this.talking, hungry ? 0.8 : 0, gulp ? 1 : 0) * 1.1, 18, dt)
      look.forEach((eye) => eye.update(dt, lookAt))
    },
  }
}
