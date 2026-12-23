// A pile of clean rags, neatly folded, with somebody in it.
import * as THREE from 'three'
import { COLORS, GooglyEye, Spring, box, clamp, group, mesh, painting, toon } from './look.js'

const LAYER = 0.052
const LAYERS = 5

function checks() {
  const texture = painting(128, 128, (g) => {
    g.fillStyle = '#ffffff'
    g.fillRect(0, 0, 128, 128)
    g.fillStyle = 'rgba(255, 70, 120, .5)'
    for (let i = 0; i < 4; i++) {
      g.fillRect(i * 32 + 8, 0, 16, 128)
      g.fillRect(0, i * 32 + 8, 128, 16)
    }
  })
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}

// at: the middle of the bottom, [x, y, z]. wears: what's on top of the pile, or hangs off it. It stays on when a rag goes.
export function createRagPile({ who, at, turn, wears = [] }) {
  const map = checks()
  const cloth = toon(0xffffff, { map, rim: 0.4, grain: 0.1 })
  // Each one is folded, so there's a round fat edge at the front and a few thin ones at the sides.
  const layers = Array.from({ length: LAYERS }, (_, i) => {
    const rag = group(
      mesh(box(0.3, LAYER * 0.96, 0.25, 0.024, 0.003), cloth),
      mesh(new THREE.CapsuleGeometry(LAYER * 0.44, 0.25, 6, 14).rotateZ(Math.PI / 2), cloth, [0, 0, 0.115]),
    )
    rag.position.y = LAYER * (i + 0.5)
    rag.rotation.y = [0.05, -0.07, 0.03, -0.04, 0.06][i]
    return rag
  })
  const high = LAYERS * LAYER
  const eyes = [-0.062, 0.062].map((x) => {
    const eye = new GooglyEye(0.054, 0xffd3e0)
    eye.position.set(x, high * 0.72, 0.15)
    return eye
  })
  const lips = mesh(new THREE.SphereGeometry(0.026, 18, 12).scale(1.5, 1, 0.35), new THREE.MeshBasicMaterial({ color: 0x7a1240 }), [0, high * 0.34, 0.158], [0, 0, 0], { cast: false })
  const hat = group(...wears)
  const top = layers.at(-1)
  hat.position.y = high
  const body = group(...layers, ...eyes, lips, hat)
  const root = group(body)
  root.position.set(...at)
  root.rotation.y = turn

  const squash = new Spring(1, 230, 8)
  const fresh = new Spring(1, 190, 11) // how much of the top rag has grown back
  const center = new THREE.Vector3(at[0], at[1] + high * 0.55, at[2])
  return {
    root, who, center,
    radius: 0.27,
    top: at[1] + high + 0.22,
    hand: new THREE.Vector3(at[0], at[1] + high, at[2]), // where to grab one
    talking: 0,
    react(world) {
      squash.speed = -4
      eyes.forEach((eye) => eye.kick(4 - Math.random() * 8, 7))
      world.sound.fwump()
    },
    // One rag leaves, and the pile plumps itself up again.
    give(world) {
      fresh.value = 0
      squash.speed = 4
      eyes.forEach((eye) => eye.kick(0, 8))
      world.particles.stars(center.clone().setY(at[1] + high + 0.06), 12, 0.3)
      world.sound.fwump()
      world.sound.chime()
    },
    // wanted: he has no rag, so this is the moment they've been folded for.
    update(dt, { lookAt, calm, wanted, time }) {
      const tall = clamp(squash.update(dt), 0.6, 1.4) + (wanted && !calm ? 0.05 * Math.sin(time * 9) : 0)
      body.scale.set(1 + (1 - tall) * 0.5, tall, 1 + (1 - tall) * 0.5)
      const grown = clamp(fresh.update(dt), 0.001, 1.2)
      top.scale.set(grown, Math.min(1, grown), grown)
      hat.position.y = high - (1 - Math.min(1, grown)) * LAYER
      lips.scale.y = 0.3 + this.talking * 0.95
      for (const eye of eyes) {
        eye.happy = wanted
        eye.update(dt, lookAt)
      }
    },
  }
}

// Foldilocks wears her hair in ringlets.
export function ringlets() {
  const blonde = toon(COLORS.glove, { rim: 0.6 })
  const curls = [-1, 1].flatMap((side) => [0, 1, 2].map((i) => mesh(new THREE.TorusGeometry(0.03 - i * 0.004, 0.015, 8, 18).rotateX(Math.PI / 2 - 0.3 * side), blonde, [side * (0.165 + i * 0.004), -0.035 - i * 0.04, 0.075])))
  return [
    mesh(new THREE.SphereGeometry(0.16, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.06, 0.5, 0.88), blonde),
    ...[-0.09, -0.03, 0.03, 0.09].map((x, i) => mesh(new THREE.SphereGeometry(0.036, 14, 10).scale(1, 0.8, 1), blonde, [x, 0.012, 0.125 - Math.abs(i - 1.5) * 0.012])),
    ...curls,
    ...[-1, 1].map((side) => mesh(new THREE.SphereGeometry(0.032, 14, 10).scale(1.3, 0.8, 0.6), toon(COLORS.pink, { rim: 0.6 }), [0.06 + side * 0.036, 0.085, 0.045], [0, 0, side * 0.4])),
    mesh(new THREE.SphereGeometry(0.017, 10, 8), toon(0xffffff), [0.06, 0.086, 0.065]),
  ]
}
// Julius Creaser wears laurels: two rows of leaves that climb from the back and nearly meet at the front.
export function laurels() {
  const gold = toon(0xffc21a, { rim: 0.9 })
  const leaf = new THREE.SphereGeometry(0.03, 12, 8).scale(0.42, 1.25, 0.22).translate(0, 0.026, 0)
  const branch = [-1, 1].flatMap((side) => Array.from({ length: 8 }, (_, i) => {
    const a = side * (Math.PI - 0.12 - i * 0.355) // from the back round to the front
    const spot = group(...[-1, 1].map((edge) => mesh(leaf, gold, [0, 0, 0], [edge * 0.3 + 0.35, 0, side * -1.05 + edge * 0.38])))
    spot.position.set(Math.sin(a) * 0.132, 0.026 + i * 0.003, Math.cos(a) * 0.112)
    spot.rotation.y = a
    return spot
  }))
  return [mesh(new THREE.TorusGeometry(0.128, 0.008, 8, 40).rotateX(Math.PI / 2).scale(1, 1, 0.85), gold, [0, 0.028, 0]), ...branch]
}
