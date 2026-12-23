// Bubbles, dust puffs and sparkles. Each kind draws in one go, so hundreds stay smooth.
import * as THREE from 'three'
import { toon } from './look.js'

const matrix = new THREE.Matrix4()
const turn = new THREE.Quaternion()
const spin = new THREE.Quaternion()
const size = new THREE.Vector3()
const FORWARD = new THREE.Vector3(0, 0, 1)

class Pool {
  constructor(geometry, material, count, { gravity = 0, drag = 0, faceCamera = false, wobble = 0, shape }) {
    this.mesh = new THREE.InstancedMesh(geometry, material, count)
    this.mesh.frustumCulled = false
    this.mesh.count = 0
    Object.assign(this, { count, gravity, drag, faceCamera, wobble, shape, live: [] })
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
      turn.multiply(spin.setFromAxisAngle(FORWARD, bit.angle))
      size.setScalar(bit.scale * this.shape(bit.age / bit.life))
      this.mesh.setMatrixAt(i, matrix.compose(bit.position, turn, size))
    })
    this.mesh.count = this.live.length
    this.mesh.instanceMatrix.needsUpdate = true
  }
}

const bubbleMaterial = new THREE.ShaderMaterial({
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

function starGeometry() {
  const star = new THREE.Shape()
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? 0.2 : 1
    const a = (i * Math.PI) / 4
    star[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r)
  }
  return new THREE.ShapeGeometry(star)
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
  const pools = [bubbles, dust, stars, mist, fluff]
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
