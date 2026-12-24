// Bubbles, dust puffs and sparkles. Each kind draws in one go, so hundreds stay smooth.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { toon } from './look.js'

const matrix = new THREE.Matrix4()
const turn = new THREE.Quaternion()
const spin = new THREE.Quaternion()
const size = new THREE.Vector3()
const FORWARD = new THREE.Vector3(0, 0, 1)

class Pool {
  constructor(geometry, material, count, { gravity = 0, drag = 0, faceCamera = false, upright = false, wobble = 0, shape }) {
    this.mesh = new THREE.InstancedMesh(geometry, material, count)
    this.mesh.frustumCulled = false
    this.mesh.count = 0
    Object.assign(this, { count, gravity, drag, faceCamera, upright, wobble, shape, live: [] })
  }
  add(position, velocity, life, scale) {
    if (this.live.length >= this.count) this.live.shift()
    this.live.push({ position: position.clone(), velocity, life, age: 0, scale, angle: Math.random() * 6.3, turn: (Math.random() - 0.5) * 5 })
  }
  update(dt, camera, floor = 0.02) {
    this.live = this.live.filter((bit) => (bit.age += dt) < bit.life)
    this.live.forEach((bit, i) => {
      bit.velocity.y += this.gravity * dt
      bit.velocity.multiplyScalar(Math.exp(-this.drag * dt))
      bit.position.addScaledVector(bit.velocity, dt)
      if (this.wobble) {
        bit.position.x += Math.sin(bit.age * 3 + bit.angle) * this.wobble * dt
        bit.position.z += Math.cos(bit.age * 2.6 + bit.angle) * this.wobble * dt
      }
      if (bit.position.y < floor) {
        bit.position.y = floor
        bit.velocity.y *= -0.35
      }
      bit.angle += bit.turn * dt
      turn.identity()
      if (this.faceCamera) turn.copy(camera.quaternion)
      turn.multiply(spin.setFromAxisAngle(FORWARD, this.upright ? Math.sin(bit.angle) * 0.3 : bit.angle))
      size.setScalar(bit.scale * this.shape(bit.age / bit.life))
      this.mesh.setMatrixAt(i, matrix.compose(bit.position, turn, size))
    })
    this.mesh.count = this.live.length
    this.mesh.instanceMatrix.needsUpdate = true
  }
}

export const bubbleMaterial = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  vertexShader: /* glsl */ `
    varying vec3 vN; varying vec3 vV;
    void main() {
      vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.);
      vN = normalize(normalMatrix * mat3(instanceMatrix) * normal);
      vV = normalize(-p.xyz);
      gl_Position = projectionMatrix * p;
    }`,
  fragmentShader: /* glsl */ `
    varying vec3 vN; varying vec3 vV;
    void main() {
      float rim = pow(1. - max(dot(vN, vV), 0.), 1.8);
      vec3 film = .72 + .28 * cos(6.283 * (vec3(0., .33, .67) + rim * 1.1 + vN.y * .35));
      float glint = smoothstep(.93, .97, dot(vN, normalize(vec3(-.45, .6, .65))));
      gl_FragColor = vec4(mix(film, vec3(1.), glint), clamp(rim * .95 + .1 + glint, 0., 1.));
      #include <colorspace_fragment>
    }`,
})

export function starGeometry() {
  const star = new THREE.Shape()
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? 0.2 : 1
    const a = (i * Math.PI) / 4
    star[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r)
  }
  return new THREE.ShapeGeometry(star)
}

const heartShape = () => new THREE.Shape().moveTo(0, -1).bezierCurveTo(-1.5, 0.1, -1.05, 1.05, -0.5, 1.05).bezierCurveTo(-0.2, 1.05, 0, 0.8, 0, 0.55).bezierCurveTo(0, 0.8, 0.2, 1.05, 0.5, 1.05).bezierCurveTo(1.05, 1.05, 1.5, 0.1, 0, -1)
const noteShapes = () => [
  new THREE.Shape().absellipse(-0.45, -0.75, 0.42, 0.3, 0, Math.PI * 2, false, 0.35),
  new THREE.Shape().moveTo(-0.17, -0.7).lineTo(0, -0.7).lineTo(0, 0.55).bezierCurveTo(0.5, 0.45, 0.65, 0.1, 0.45, -0.3).bezierCurveTo(0.95, 0.2, 0.75, 0.9, 0, 1.1).lineTo(-0.17, 1.1),
]

// Five petals and a yellow middle, one meter wide.
function blossom(color) {
  const parts = [...Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * Math.PI * 2
    return [new THREE.CircleGeometry(0.62, 12).translate(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0), color]
  }), [new THREE.CircleGeometry(0.42, 14).translate(0, 0, 0.02), 0xffd21f], [new THREE.CircleGeometry(0.42, 14).translate(0, 0, -0.02), 0xffd21f]]
  return mergeGeometries(parts.map(([geometry, hex]) => {
    const { r, g, b } = new THREE.Color(hex)
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: geometry.attributes.position.count }, () => [r, g, b]).flat(), 3))
    return geometry
  }))
}

export function createParticles(scene) {
  const popIn = (t) => Math.min(1, t * 8)
  const bubbles = new Pool(new THREE.SphereGeometry(1, 18, 14), bubbleMaterial, 160, {
    gravity: 0.22, drag: 1.1, wobble: 0.16, shape: (t) => popIn(t) * (t > 0.96 ? 1.35 : 1),
  })
  const dust = new Pool(new THREE.IcosahedronGeometry(1, 1), toon(0x8a7064, { grain: 0.8, rim: 0 }), 140, {
    gravity: -4.5, drag: 2.2, shape: (t) => popIn(t * 2) * (1 - t * t),
  })
  const stars = new Pool(starGeometry(), new THREE.MeshBasicMaterial({ color: 0xfff6b0, side: THREE.DoubleSide, toneMapped: false }), 90, {
    drag: 2.4, faceCamera: true, shape: (t) => Math.sin(Math.min(1, t) * Math.PI),
  })
  const mist = new Pool(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xe4faff, transparent: true, opacity: 0.8, depthWrite: false }), 220, {
    gravity: -1.2, shape: (t) => 0.5 + t,
  })
  // Bits of cobweb, drifting down slowly.
  const fluff = new Pool(new THREE.IcosahedronGeometry(1, 1), toon(0xe9dcf2, { grain: 0.5, rim: 0.6 }), 110, {
    gravity: -0.9, drag: 1.5, wobble: 0.5, shape: (t) => popIn(t) * (1 - t ** 4),
  })
  // Out of kettles, and out of anyone who is as angry as one.
  const steam = new Pool(new THREE.SphereGeometry(1, 12, 9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72, depthWrite: false }), 90, {
    gravity: 0.9, drag: 1.7, wobble: 0.3, shape: (t) => popIn(t * 1.5) * (0.45 + t) * (1 - t ** 3),
  })
  // Off whatever a hose hits.
  const drops = new Pool(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xd4f5ff }), 150, {
    gravity: -9, drag: 0.4, shape: (t) => popIn(t * 3) * (1 - t ** 3),
  })
  const flat = (shape, color) => new Pool(new THREE.ShapeGeometry(shape, 8), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, toneMapped: false }), 40, {
    gravity: 0.25, drag: 1.4, wobble: 0.35, faceCamera: true, upright: true, shape: (t) => popIn(t) * (1 - t ** 5),
  })
  // One golden feather at a time, all the way down.
  const feathers = new Pool(new THREE.SphereGeometry(1, 10, 6).scale(1, 0.12, 0.34), new THREE.MeshBasicMaterial({ color: 0xffd44f, toneMapped: false }), 24, {
    gravity: -0.42, drag: 0.9, wobble: 0.9, shape: (t) => popIn(t * 6) * (1 - t ** 8),
  })
  // Whole little flowers. One pink kind, one blue one.
  const blossoms = [0xff8dbb, 0x9ec8ff].map((color) => new Pool(blossom(color), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }), 60, {
    gravity: -0.55, drag: 1.1, wobble: 0.7, faceCamera: true, shape: (t) => popIn(t) * (1 - t ** 6),
  }))
  const hearts = flat(heartShape(), 0xff4f8b)
  const notes = flat(noteShapes(), 0x2b1745)
  const pools = [bubbles, dust, stars, mist, fluff, steam, drops, hearts, notes, feathers, ...blossoms]
  for (const pool of pools) scene.add(pool.mesh)
  bubbles.mesh.renderOrder = 3

  const scatter = (x, y, z) => new THREE.Vector3((Math.random() - 0.5) * x, Math.random() * y, (Math.random() - 0.5) * z)
  return {
    bubbles(at, count, strength = 1) {
      for (let i = 0; i < count; i++) bubbles.add(at, scatter(1.3, 1, 1.3).multiplyScalar(strength), 1 + Math.random() * 2, 0.01 + Math.random() ** 2 * 0.034)
    },
    dust(at, push, count) {
      for (let i = 0; i < count; i++) dust.add(at.clone().add(scatter(0.14, 0.02, 0.14)), scatter(0.7, 1.5, 0.7).add(push), 0.4 + Math.random() * 0.4, 0.005 + Math.random() ** 2 * 0.016)
    },
    stars(at, count, spread = 1) {
      for (let i = 0; i < count; i++) stars.add(at.clone().add(scatter(spread, 0.1, spread * 0.5)), scatter(1, 1.5, 1), 0.4 + Math.random() * 0.7, 0.025 + Math.random() * 0.05)
    },
    fluff(at, push, count) {
      for (let i = 0; i < count; i++) fluff.add(at.clone().add(scatter(0.24, -0.06, 0.24)), scatter(0.5, -0.3, 0.5).add(push), 1 + Math.random() * 1.2, 0.006 + Math.random() ** 2 * 0.02)
    },
    steam(at, count, strength = 1) {
      for (let i = 0; i < count; i++) steam.add(at.clone().add(scatter(0.24, 0.03, 0.24)), scatter(0.9, 1.4, 0.9).multiplyScalar(strength), 0.7 + Math.random() * 0.8, 0.045 + Math.random() * 0.06)
    },
    hearts(at, count) {
      for (let i = 0; i < count; i++) hearts.add(at.clone().add(scatter(0.9, 0.3, 0.9)), scatter(0.7, 1.1, 0.7), 1.1 + Math.random() * 0.9, 0.035 + Math.random() * 0.04)
    },
    feather: (at, push) => feathers.add(at, push, 7 + Math.random() * 2, 0.05 + Math.random() * 0.025),
    // push: which way they fly, before they come down.
    petals(at, push, count) {
      for (let i = 0; i < count; i++) blossoms[Math.random() < 0.65 ? 0 : 1].add(at.clone().add(scatter(0.16, 0.08, 0.16)), scatter(0.9, 0.9, 0.9).add(push), 1.8 + Math.random() * 1.6, 0.016 + Math.random() * 0.022)
    },
    // A whole mouthful of soap, straight ahead.
    blow(at, way, count) {
      for (let i = 0; i < count; i++) bubbles.add(at.clone().addScaledVector(way, Math.random() * 0.3), way.clone().add(scatter(1.1, 0.8, 1.1)).add(new THREE.Vector3(0, -0.36, 0)).multiplyScalar(2.2 + Math.random() * 3.6), 0.9 + Math.random() * 1.7, 0.012 + Math.random() ** 2 * 0.075)
    },
    // push: which way the music goes.
    notes(at, push, count) {
      for (let i = 0; i < count; i++) notes.add(at.clone().add(scatter(0.3, 0.1, 0.3)), scatter(0.5, 0.7, 0.5).add(push), 1.2 + Math.random() * 0.6, 0.04 + Math.random() * 0.03)
    },
    drop: (at, velocity) => drops.add(at, velocity, 0.3 + Math.random() * 0.4, 0.006 + Math.random() ** 2 * 0.017),
    // A cone of droplets that lands on the target.
    mist(from, to, count = 26) {
      const flight = Math.max(0.06, from.distanceTo(to) / 9)
      for (let i = 0; i < count; i++) {
        const spot = to.clone().add(scatter(0.26, 0.1, 0.26))
        mist.add(from, spot.sub(from).divideScalar(flight), flight * (0.75 + Math.random() * 0.4), 0.004 + Math.random() * 0.006)
      }
    },
    update: (dt, camera) => pools.forEach((pool) => pool.update(dt, camera)),
  }
}
