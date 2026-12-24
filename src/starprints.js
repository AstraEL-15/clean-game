// The prints of a pair of boots with a star in the sole, in the kind of pink that doesn't wash itself out.
import * as THREE from 'three'
import { box, group, painting } from './look.js'
import { starGeometry } from './particles.js'

const SIZE = 1.55
const FLECKS = 4 // little gold stars around each print
const STRIDE = 0.62 // meters, indoors
const WIDE = 0.52 // from the middle of the smear to its edge

// The sole, lying flat, toes along x.
function soleShape() {
  const front = new THREE.Shape().absellipse(0.055, 0, 0.115, 0.07, 0, Math.PI * 2)
  const star = new THREE.Path()
  for (let i = 0; i <= 10; i++) {
    const [a, r] = [(i * Math.PI) / 5, i % 2 ? 0.02 : 0.046]
    star[i ? 'lineTo' : 'moveTo'](0.055 + Math.cos(a) * r, Math.sin(a) * r)
  }
  front.holes.push(star)
  return new THREE.ShapeGeometry([front, new THREE.Shape().absellipse(-0.115, 0, 0.05, 0.052, 0, Math.PI * 2)], 10).rotateX(-Math.PI / 2)
}

// Whatever fell off him on the way. Thick in the middle, and nothing at all at the edges.
const smear = () => {
  const texture = painting(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256)
    for (let i = 0; i < 1500; i++) {
      const across = 128 + (Math.random() + Math.random() + Math.random() - 1.5) * 150
      const y = Math.random() * 256
      const size = 1.5 + Math.random() ** 2 * 6
      g.fillStyle = ['#ff6fc0', '#ff9ad6', '#ff4fae', '#ffd54a', '#e6a8ff', '#fff3a8'][Math.floor(Math.random() ** 1.4 * 6)]
      g.globalAlpha = 0.55 + Math.random() * 0.45
      for (const again of [-256, 0, 256]) {
        g.beginPath()
        g.ellipse(across, y + again, size, size * 0.75, i, 0, Math.PI * 2)
        g.fill()
      }
    }
  })
  texture.wrapT = THREE.RepeatWrapping
  return texture
}

export function createPrints(most) {
  const over = { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }
  const steps = new THREE.InstancedMesh(soleShape(), new THREE.MeshBasicMaterial({ color: 0xff4fae, ...over }), most)
  const flecks = new THREE.InstancedMesh(starGeometry().rotateX(-Math.PI / 2).scale(0.03, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: 0xffe27a, toneMapped: false, ...over }), most * FLECKS)
  steps.frustumCulled = flecks.frustumCulled = false
  const spots = new Float32Array(most * 2 * 3)
  const ribbon = new THREE.BufferGeometry()
  ribbon.setAttribute('position', new THREE.BufferAttribute(spots, 3))
  ribbon.setAttribute('uv', new THREE.BufferAttribute(Float32Array.from({ length: most * 4 }, (_, i) => (i % 4 === 0 ? 0 : i % 4 === 2 ? 1 : Math.floor(i / 4) * 0.62)), 2))
  ribbon.setIndex(Array.from({ length: most - 1 }, (_, i) => [i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3]).flat())
  const trail = new THREE.Mesh(ribbon, new THREE.MeshBasicMaterial({ map: smear(), transparent: true, depthWrite: false, ...over, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))
  trail.frustumCulled = false
  const root = group(trail, steps, flecks)
  const matrix = new THREE.Matrix4()
  const turned = new THREE.Quaternion()
  const euler = new THREE.Euler()
  const size = new THREE.Vector3()
  const at = new THREE.Vector3()
  return {
    root,
    // prints: [{ x, z, turn }], first to last. ground(x, z): how high the floor is.
    lay(prints, ground = () => 0) {
      prints.slice(0, most).forEach(({ x, z, turn }, i) => {
        const [dx, dz] = [Math.cos(turn), -Math.sin(turn)]
        const slope = Math.atan2(ground(x + dx * 0.25, z + dz * 0.25) - ground(x - dx * 0.25, z - dz * 0.25), 0.5)
        const lean = Math.atan2(ground(x - dz * 0.2, z + dx * 0.2) - ground(x + dz * 0.2, z - dx * 0.2), 0.4)
        euler.set(-lean, turn + Math.sin(i * 7) * 0.12, slope, 'YZX')
        steps.setMatrixAt(i, matrix.compose(at.set(x, ground(x, z) + 0.022, z), turned.setFromEuler(euler), size.setScalar(SIZE)))
        for (let k = 0; k < FLECKS; k++) {
          const [a, out] = [i * 2.1 + k * 1.7, 0.16 + ((i * 7 + k * 5) % 10) * 0.03]
          const [fx, fz] = [x + Math.cos(a) * out, z + Math.sin(a) * out]
          euler.set(0, a, 0)
          flecks.setMatrixAt(i * FLECKS + k, matrix.compose(at.set(fx, ground(fx, fz) + 0.03, fz), turned.setFromEuler(euler), size.setScalar(0.7 + ((i + k * 3) % 5) * 0.22)))
        }
      })
      prints.slice(0, most).forEach(({ x, z }, i, all) => {
        // Between his feet, and square to where he was going.
        const [a, b] = [all[Math.max(0, i - 1)], all[Math.min(all.length - 1, i + 1)]]
        const next = all[i + 1] ?? all[i - 1]
        const long = Math.hypot(b.x - a.x, b.z - a.z) || 1
        const [dx, dz] = [((b.x - a.x) / long) * WIDE, ((b.z - a.z) / long) * WIDE]
        const [mx, mz] = [(x + next.x) / 2, (z + next.z) / 2]
        for (const [k, side] of [[0, 1], [1, -1]]) {
          const [px, pz] = [mx - dz * side, mz + dx * side]
          spots.set([px, ground(px, pz) + 0.016, pz], (i * 2 + k) * 3)
        }
      })
      ribbon.attributes.position.needsUpdate = true
      steps.instanceMatrix.needsUpdate = flecks.instanceMatrix.needsUpdate = true
      this.keep(prints.length)
    },
    // How many of them are still there.
    keep(count) {
      steps.count = Math.min(most, Math.ceil(count))
      flecks.count = steps.count * FLECKS
      ribbon.setDrawRange(0, Math.max(0, steps.count - 1) * 6)
    },
  }
}

// Left, right, left, right, along a few spots: [[x, z], ...].
export function stepsAlong(spots) {
  const prints = []
  let left = 0
  for (let i = 1; i < spots.length; i++) {
    const [[ax, az], [bx, bz]] = [spots[i - 1], spots[i]]
    const long = Math.hypot(bx - ax, bz - az)
    const [dx, dz] = [(bx - ax) / long, (bz - az) / long]
    for (; left < long; left += STRIDE) {
      const side = prints.length % 2 ? 0.15 : -0.15
      prints.push({ x: ax + dx * left - dz * side, z: az + dz * left + dx * side, turn: Math.atan2(-dz, dx) })
    }
    left -= long
  }
  return prints
}

// What else he leaves on a floor, as kinds for createBits: stars, and bits of a sponge he didn't know how to use.
export const glitterBits = () => ({
  star: [starGeometry().rotateX(-Math.PI / 2).scale(0.034, 0.034, 0.034).translate(0, 0.012, 0), 90, ({ hue }) => [0xffd93b, 0xff9ede, 0xfff6b0, 0xd7a2ff][hue]],
  sponge: [box(0.045, 0.028, 0.036, 0.008), 24, ({ hue }) => [0xffc21a, 0xffd65c][hue % 2]],
})
