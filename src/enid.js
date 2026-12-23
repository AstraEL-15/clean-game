// Enid Mone: part flower, part animal, and the only trash can in town with a skin-care routine.
import * as THREE from 'three'
import { ENID as WHO } from './aquariumlines.js'
import { Spring, clamp, ease, group, lumpy, mesh, toon } from './look.js'
import { eyes, mouth as lipsAt } from './folks.js'
import { melt, moving } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const RIM = 0.52 // how high her mouth is
const ARMS = 34
const BURPS = 1.5 // seconds until it comes back up. Only the air

export function createEnid({ at: [x, z], turn }) {
  const skin = toon(0xe0518c, { rim: 0.7, grain: 0.25 })
  const look = eyes(0.075, 0xe0518c, [[-0.095, 0.3, 0.235], [0.095, 0.3, 0.235]], { sleepy: 0.16 })
  const lips = lipsAt(0.032, [0, 0.165, 0.262], 0x7a1236, 1.6)
  const maw = moving(mesh(new THREE.SphereGeometry(0.15, 24, 12).scale(1, 0.32, 1), new THREE.MeshBasicMaterial({ color: 0x5a0f34 }), [0, RIM - 0.02, 0], [0, 0, 0], { cast: false }))
  const arms = moving(new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.02, 0.2, 5, 9).translate(0, 0.11, 0), toon(0xffffff, { rim: 0.8, grain: 0.1 }), ARMS))
  arms.frustumCulled = false
  arms.castShadow = true
  const tint = new THREE.Color()
  const spots = Array.from({ length: ARMS }, (_, i) => {
    const ring = i < 12 ? 0 : 1
    const angle = ring ? ((i - 12) / 22) * 6.283 : (i / 12) * 6.283 + 0.2
    arms.setColorAt(i, tint.setHex([0xffc9e4, 0xff9dc8, 0xfff0d8][i % 3]))
    return { angle, far: ring ? 0.22 : 0.165, lean: ring ? 0.95 : 0.42, long: ring ? 1 : 0.82, phase: i * 1.7 }
  })
  const body = group(
    mesh(lumpy(new THREE.LatheGeometry([[0, 0], [0.3, 0], [0.305, 0.05], [0.225, 0.13], [0.215, 0.3], [0.255, RIM - 0.06], [0.25, RIM], [0.17, RIM + 0.01], [0.12, RIM - 0.06]].map(([a, b]) => new THREE.Vector2(a, b)), 40), 0.007, 14), skin),
    ...Array.from({ length: 11 }, (_, i) => mesh(new THREE.SphereGeometry(0.018, 10, 8).scale(1, 1, 0.4), toon(0xffd6ea, { rim: 0.4 }), [Math.sin(i * 0.571 + 0.6) * 0.222, 0.2 + (i % 3) * 0.1, Math.cos(i * 0.571 + 0.6) * 0.222], [0, i * 0.571 + 0.6, 0])).filter((spot) => spot.position.z < 0.12),
    ...look, lips, maw, arms,
  )
  melt(body)
  const root = group(body)
  root.position.set(x, 0, z)
  root.rotation.y = turn
  const squash = new Spring(1, 190, 7)
  const matrix = new THREE.Matrix4()
  const [q, up, size, spot] = [new THREE.Quaternion(), new THREE.Euler(), V(1, 1, 1), V()]
  let open = 0 // how wide
  let wide = 0 // seconds it stays that way
  let rumbles = 0 // seconds until she burps
  let after = null

  return {
    root, who: WHO, talking: 0,
    center: V(x, 0.42, z), radius: 0.4, top: 1.05, cleans: ['vacuum', 'duster'],
    mouth: V(x, RIM, z),
    react(world) {
      squash.speed = -4
      wide = 0.4
      look.forEach((eye) => eye.kick(5 - Math.random() * 10, 7))
      world.sound.squelch()
    },
    take(world, seconds) {
      wide = seconds
      rumbles = seconds + BURPS
      world.sound.slurp()
      after = () => {
        world.sound.burp()
        world.particles.bubbles(V(x, RIM + 0.15, z), 30, 1.1)
        squash.speed = 7
        wide = 0.5
      }
    },
    swallow() {
      squash.speed = -5
      wide = 0
    },
    bop: () => (squash.speed = -2.4),
    // Says when she has burped.
    update(dt, t, { calm, lookAt, hungry, onBurp }) {
      wide = Math.max(0, wide - dt)
      if (rumbles && !(rumbles = Math.max(0, rumbles - dt))) {
        after?.()
        onBurp?.()
      }
      const full = rumbles && !wide ? 1 - clamp(rumbles / BURPS) : 0 // here it comes
      open = ease(open, wide > 0 ? 1 : hungry ? 0.55 : 0.12, 11, dt)
      const tall = clamp(squash.update(dt), 0.7, 1.35)
      const puff = 1 + full * 0.18 + (calm ? 0 : full * 0.03 * Math.sin(t * 34))
      body.scale.set((1 + (1 - tall) * 0.5) * puff, tall, (1 + (1 - tall) * 0.5) * puff)
      maw.scale.set(0.55 + open * 0.75, 1, 0.55 + open * 0.75)
      lips.scale.y = 0.25 + this.talking * 1.1
      look.forEach((eye) => eye.update(dt, lookAt))
      spots.forEach(({ angle, far, lean, long, phase }, i) => {
        const sway = calm ? 0 : Math.sin(t * 1.7 + phase) * 0.2 + (hungry || wide ? Math.sin(t * 9 + phase) * 0.22 : 0)
        up.set(lean * (0.35 + open * 0.9) + sway * 0.6 - full * 0.3, angle, sway * 0.5, 'YXZ')
        const r = far * (0.86 + open * 0.2)
        arms.setMatrixAt(i, matrix.compose(spot.set(Math.sin(angle) * r, RIM - 0.03, Math.cos(angle) * r), q.setFromEuler(up), size.setScalar(long)))
      })
      arms.instanceMatrix.needsUpdate = true
    },
  }
}
