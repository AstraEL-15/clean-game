// Master Watt, the Enlightened One. A light bulb as big as a truck, sitting with his legs crossed.
// And Hennifer, who has been living on his head for eleven years.
import * as THREE from 'three'
import { GOLD, V, paint, plain } from './templelook.js'
import { HENNIFER } from './templelines.js'
import { Spring, box, clamp, ease, group, lumpy, mesh, toon } from './look.js'
import { NEST, WATT as AT } from './templehouse.js'
import { eyes, mouth } from './folks.js'
import { glowing } from './walls.js'
import { melt, moving } from './melt.js'

const turned = (points, round = 40) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), round)

export function createWatt() {
  const brass = paint(0xe0a93a, 0.9, 0.12)
  const stone = paint(0xcfc6dc, 0.4, 0.35)
  const robe = paint(0xff9d3c, 0.5, 0.25)
  const [off, on] = [new THREE.Color(0xefe2bd), new THREE.Color(0xfff6cf)]
  const glass = toon(0xefe2bd, { rim: 0.9, grain: 0.04, emissive: 0xffd65c, emissiveIntensity: 0.03 })
  const wire = new THREE.MeshBasicMaterial({ color: 0xa8763a })
  // Where he sits, and everything with toes.
  const seat = group(
    ...[[3.1, 0.26, 1.9, 0.13], [2.8, 0.24, 1.66, 0.37], [2.5, 0.22, 1.5, 0.59]].map(([w, h, d, y]) => mesh(box(w, h, d, 0.07, 0.006), stone, [0, y, 0])),
    mesh(new THREE.TorusGeometry(0.62, 0.06, 8, 40).rotateX(Math.PI / 2).scale(1.75, 1, 1.02), paint(GOLD, 0.8), [0, 0.71, 0]),
    mesh(lumpy(new THREE.SphereGeometry(0.62, 34, 20).scale(1.78, 0.42, 1.12), 0.012, 8), paint(0xe0523c, 0.5), [0, 0.86, 0]), // the cushion
  )
  for (const side of [-1, 1]) {
    const leg = new THREE.CatmullRomCurve3([V(side * 0.42, 1.3, 0.1), V(side * 1.02, 1.24, 0.34), V(side * 0.72, 1.17, 0.68), V(-side * 0.1, 1.15, 0.74 + side * 0.07)])
    seat.add(mesh(new THREE.TubeGeometry(leg, 26, 0.185, 14), robe))
    // One foot on each knee, and every toe polished.
    const foot = group(
      mesh(new THREE.SphereGeometry(0.17, 20, 14).scale(1.5, 0.62, 0.8), brass),
      ...Array.from({ length: 5 }, (_, i) => mesh(new THREE.SphereGeometry(0.066 - i * 0.007, 14, 10), brass, [-side * (0.225 + 0.012 * Math.sin(i)), 0.012, 0.105 - i * 0.055])),
    )
    foot.position.set(-side * 0.4, 1.33, 0.68 + side * 0.03)
    seat.add(foot)
  }
  // The part that is screwed in: it's his chest.
  const chest = [[0, 1.16], [0.5, 1.18]]
  for (let i = 0; i < 5; i++) chest.push([0.565, 1.27 + i * 0.2], [0.625, 1.35 + i * 0.2], [0.565, 1.43 + i * 0.2])
  chest.push([0.56, 2.24], [0.5, 2.3], [0, 2.31])
  const body = group(mesh(turned(chest, 44), brass))
  for (const side of [-1, 1]) {
    const arm = new THREE.CatmullRomCurve3([V(side * 0.56, 2.1, 0), V(side * 0.96, 1.72, 0.2), V(side * 0.62, 1.5, 0.6), V(side * 0.17, 1.5, 0.7)])
    body.add(mesh(new THREE.TubeGeometry(arm, 24, 0.105, 12), robe), mesh(new THREE.SphereGeometry(0.15, 20, 14).scale(1.25, 0.62, 1), brass, [side * 0.13, 1.5, 0.74]))
  }
  // Thumbs, touching. Only just.
  for (const side of [-1, 1]) body.add(mesh(new THREE.CapsuleGeometry(0.037, 0.12, 5, 10), brass, [side * 0.05, 1.63, 0.76], [0, 0, side * 0.9]))
  const bulb = moving(mesh(turned([[0.46, 2.27], [0.48, 2.4], [0.6, 2.62], [0.79, 2.9], [0.92, 3.22], [0.95, 3.52], [0.89, 3.85], [0.74, 4.15], [0.5, 4.38], [0.24, 4.51], [0, AT.head]], 52), glass))
  const coil = new THREE.CatmullRomCurve3(Array.from({ length: 34 }, (_, i) => {
    const t = i / 33
    return V((t - 0.5) * 0.66, 4.02 + Math.sin(t * Math.PI) * 0.12 + Math.sin(t * 37) * 0.035, 0.7 - Math.abs(t - 0.5) * 0.36 - 0.06 * Math.sin(t * Math.PI))
  }))
  const thought = moving(mesh(new THREE.TubeGeometry(coil, 90, 0.017, 6), wire, [0, 0, 0], [0, 0, 0], plain)) // his forehead, with a thought in it
  const look = eyes(0.17, 0xf6dfa6, [[-0.31, 3.42, 0.815], [0.31, 3.42, 0.815]], { sleepy: 0.5 })
  const lips = mouth(0.075, [0, 2.98, 0.86], 0x8a4a1c, 2.1)
  const cheeks = [-1, 1].map((side) => moving(mesh(new THREE.SphereGeometry(0.09, 16, 12).scale(1.3, 0.7, 0.3), toon(0xffb27a, { rim: 0 }), [side * 0.52, 3.12, 0.765], [0, side * 0.55, 0], plain)))
  const halo = glowing()
  halo.position.set(0, 3.5, 0.25)
  halo.scale.setScalar(0.001)
  const root = group(melt(seat), group(melt(body), bulb, thought, ...look, lips, ...cheeks), halo)
  root.position.set(AT.x, 0, AT.z)
  const top = root.children[1]
  const wobble = new Spring(0, 30, 2.2)
  let bright = 0
  const [dull, hot] = [new THREE.Color(0xa8763a), new THREE.Color(0xffffff)]
  return {
    root, look, lips,
    lit: false,
    get bright() { return bright },
    toe: V(AT.x - 0.65, 1.34, AT.z + 0.7),
    react() {
      wobble.speed += 0.5
      look.forEach((eye) => eye.kick(3, 4))
    },
    // Already on, without the drum roll.
    now(lit) {
      this.lit = lit
      bright = lit ? 1 : 0
    },
    update(dt, t, { calm, lookAt, talking }) {
      const flicker = !calm && this.lit && bright < 0.75 ? 0.45 + 0.55 * Math.abs(Math.sin(t * 23) * Math.sin(t * 9)) : 1
      bright = ease(bright, this.lit ? 1 : 0, this.lit ? 1.1 : 4, dt)
      const power = bright * flicker
      glass.emissiveIntensity = 0.03 + power * 1.35
      glass.color.lerpColors(off, on, power)
      wire.color.lerpColors(dull, hot, power)
      halo.scale.setScalar(0.001 + power * (5 + (calm ? 0 : Math.sin(t * 1.4) * 0.12)))
      top.rotation.z = wobble.update(dt) * 0.12
      lips.scale.y = 0.22 + talking * 0.95
      for (const eye of look) {
        eye.sleepy = this.lit ? 0.18 : 0.52
        eye.update(dt, lookAt)
      }
    },
  }
}

// Something with a handle. She says it takes after her.
export function createBlessed() {
  const [gold, white] = [toon(0xffe07a, { rim: 1, grain: 0.05, emissive: 0xffc93f, emissiveIntensity: 0.35 }), paint(0xffffff, 0.8)]
  const plume = new THREE.SphereGeometry(0.05, 12, 8).scale(0.55, 2.3, 0.3).translate(0, 0.1, 0)
  const root = group(
    mesh(new THREE.CapsuleGeometry(0.017, 0.4, 5, 12), white, [0, -0.24, 0]), mesh(new THREE.SphereGeometry(0.03, 14, 10), gold, [0, -0.47, 0]),
    ...Array.from({ length: 20 }, (_, i) => mesh(plume, i % 3 ? gold : white, [Math.sin(i * 2.4) * 0.03, 0.02 + (i / 20) * 0.17, Math.cos(i * 2.4) * 0.03], [Math.cos(i * 2.4) * (0.95 - i * 0.03), 0, -Math.sin(i * 2.4) * (0.95 - i * 0.03)])),
    mesh(new THREE.TorusGeometry(0.1, 0.009, 7, 30).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe07a }), [0, 0.42, 0], [0.12, 0, 0.08], plain),
  )
  return melt(root)
}

export function createHennifer() {
  const [straw, darker] = [paint(0xf2cf6a, 0.4, 0.3), paint(0xd9a93f, 0.4, 0.3)]
  const [white, red, beak] = [paint(0xfff3e2, 0.6, 0.12), paint(0xff4b4b, 0.6), paint(0xffa32e, 0.6)]
  const nest = group(
    ...Array.from({ length: 4 }, (_, i) => mesh(lumpy(new THREE.TorusGeometry(0.3 + i * 0.022, 0.05, 8, 30).rotateX(Math.PI / 2), 0.016, 22), i % 2 ? darker : straw, [0, i * 0.055, 0], [Math.sin(i * 2) * 0.06, i, Math.cos(i * 3) * 0.06])),
    ...Array.from({ length: 22 }, (_, i) => mesh(new THREE.CapsuleGeometry(0.008, 0.2, 3, 6), i % 2 ? straw : darker, [Math.sin(i * 0.571) * 0.36, 0.06 + 0.1 * Math.abs(Math.sin(i * 3)), Math.cos(i * 0.571) * 0.36], [Math.sin(i * 7) * 0.8, i, 1.2 + Math.sin(i * 3) * 0.6])),
  )
  const look = eyes(0.05, 0xffe0c0, [[-0.055, 0.43, 0.155], [0.055, 0.43, 0.155]], { sleepy: 0.35 })
  const jaw = moving(mesh(new THREE.ConeGeometry(0.032, 0.075, 10).rotateX(Math.PI / 2), beak, [0, 0.352, 0.2], [0.25, 0, 0]))
  const wings = [-1, 1].map((side) => {
    const wing = moving(group(mesh(new THREE.SphereGeometry(0.12, 18, 12).scale(0.3, 0.72, 1.12), paint(0xffe3c4, 0.6), [0, -0.05, -0.02])))
    wing.position.set(side * 0.215, 0.2, 0)
    return wing
  })
  const hen = group(
    mesh(lumpy(new THREE.SphereGeometry(0.235, 28, 20).scale(1, 0.86, 1.14), 0.006, 14), white, [0, 0.14, 0]), mesh(new THREE.SphereGeometry(0.115, 22, 16).scale(1, 1.15, 1), white, [0, 0.4, 0.075]),
    mesh(new THREE.CapsuleGeometry(0.088, 0.12, 5, 16), white, [0, 0.3, 0.07], [0.12, 0, 0]),
    ...[[-0.01, 0.545, 0.1, 0.034], [0.005, 0.56, 0.055, 0.042], [0, 0.535, 0.005, 0.032]].map(([x, y, z, r]) => mesh(new THREE.SphereGeometry(r, 12, 10).scale(0.6, 1.2, 1), red, [x, y, z])),
    mesh(new THREE.SphereGeometry(0.026, 12, 10).scale(0.8, 1.5, 0.7), red, [0, 0.305, 0.185]), mesh(new THREE.ConeGeometry(0.036, 0.09, 10).rotateX(Math.PI / 2), beak, [0, 0.377, 0.21]),
    ...[-0.34, 0, 0.34].map((a) => mesh(new THREE.SphereGeometry(0.06, 12, 10).scale(0.42, 1.9, 0.8), white, [a * 0.18, 0.31, -0.25], [-0.55, 0, a])),
    mesh(new THREE.TorusGeometry(0.075, 0.009, 7, 26).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe07a }), [0, 0.68, 0.06], [0.1, 0, 0.12], plain),
    ...look, jaw, ...wings,
  )
  melt(hen)
  const egg = createBlessed()
  egg.rotation.set(0.35, 0, -1.02)
  egg.position.set(0.3, 0.32, 0.12)
  const root = group(melt(nest), hen, egg)
  root.position.set(NEST.x, NEST.y - 0.08, NEST.z)
  const squash = new Spring(1, 210, 8)
  let flap = 0
  let hop = 0
  return {
    root, egg, who: HENNIFER,
    center: V(NEST.x, NEST.y + 0.22, NEST.z), radius: 0.42, top: NEST.y + 1,
    react(world) {
      squash.speed = -4
      flap = 0.8
      look.forEach((eye) => eye.kick(5 - Math.random() * 10, 8))
      world.sound.bok()
      world.particles.fluff(V(NEST.x, NEST.y + 0.3, NEST.z), V(0, 0.8, 0.4), 8)
    },
    // Up in the air, and everything with her.
    hatch() {
      hop = 1
      flap = 1.6
    },
    update(dt, t, { calm, lookAt, talking, mine }) {
      egg.visible = !mine
      if (!calm && !mine) egg.rotation.z = -1.02 + Math.sin(t * 1.3) * 0.05
      flap = Math.max(0, flap - dt)
      hop = Math.max(0, hop - dt * 1.25)
      hen.position.y = Math.sin(hop * Math.PI) * 0.55
      const beat = flap ? Math.sin(t * 34) * 0.9 : 0
      wings.forEach((wing, i) => (wing.rotation.z = (i ? 1 : -1) * (0.12 + Math.max(0, beat))))
      const tall = clamp(squash.update(dt), 0.7, 1.35) + (calm ? 0 : Math.sin(t * 1.7) * 0.012)
      hen.scale.set(1 + (1 - tall) * 0.4, tall, 1 + (1 - tall) * 0.4)
      jaw.rotation.x = 0.25 + talking * 0.7
      hen.rotation.y = ease(hen.rotation.y, calm ? 0 : Math.sin(t * 0.4) * 0.25, 3, dt)
      look.forEach((eye) => eye.update(dt, lookAt))
    },
  }
}
