// A hard stream of water: out of the nozzle, through the air, and all over whatever it hits.
import * as THREE from 'three'
import { clamp, ease } from './look.js'

const WIDE = 0.24 // half as wide as the stripe it leaves
const QUICK = 34 // meters a second
const UP = new THREE.Vector3(0, 1, 0)
const OUT = new THREE.Vector3(0, 0, 1)

const NOISE2 = /* glsl */ `
  float hash2(vec2 p) { p = fract(p * vec2(.3183, .3679) + .1); p *= 17.; return fract(p.x * p.y * (p.x + p.y) * 7.); }
  float noise2(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(hash2(i), hash2(i + vec2(1., 0.)), f.x), mix(hash2(i + vec2(0., 1.)), hash2(i + 1.), f.x), f.y); }`
const paint = (uniforms, fragment) => new THREE.ShaderMaterial({
  uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: 'varying vec2 vAt; void main() { vAt = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 vAt; uniform float uTime, uFront, uBack, uLong, uRed; ${NOISE2} void main() { ${fragment}\n#include <colorspace_fragment>\n }`,
})

export function createJet(crew, particles) {
  const uniforms = { uTime: { value: 0 }, uFront: { value: 0 }, uBack: { value: 0 }, uLong: { value: 1 }, uRed: { value: 0 } }
  // Streaks that rush away from him, thinner toward the end.
  const water = paint(uniforms, `
    float along = vAt.y * uLong;
    float streak = noise2(vec2(vAt.x * 16., along * 1.6 - uTime * 17.)) * .6 + noise2(vec2(vAt.x * 40., along * 3. - uTime * 26.)) * .4;
    float body = smoothstep(.3 + .28 * vAt.y, .52 + .2 * vAt.y, streak);
    float there = smoothstep(uFront, uFront - .06, vAt.y) * smoothstep(uBack - .02, uBack + .05, vAt.y);
    gl_FragColor = vec4(mix(mix(vec3(.45, .82, .98), vec3(1., .42, .5), uRed), vec3(1.), smoothstep(.45, .75, streak)), (.2 + .7 * body) * there * (1. - .35 * vAt.y));`)
  const cone = (from, to) => {
    const made = new THREE.Mesh(new THREE.CylinderGeometry(to, from, 1, 22, 10, true).translate(0, 0.5, 0), water)
    made.frustumCulled = false
    made.renderOrder = 4
    return made
  }
  const stream = new THREE.Group()
  stream.add(cone(0.012, WIDE), cone(0.008, WIDE * 0.42))
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), paint(uniforms, `
    vec2 p = vAt * 2. - 1.;
    float away = length(p), angle = atan(p.y, p.x);
    float edge = .62 + .2 * noise2(vec2(angle * 3., uTime * 9.)) + .12 * noise2(vec2(angle * 9., uTime * 14.));
    float ring = smoothstep(edge, edge - .12, away) * smoothstep(edge - .55, edge - .1, away);
    float fizz = smoothstep(.45, .7, noise2(p * 7. - normalize(p + .001) * uTime * 6.));
    gl_FragColor = vec4(mix(mix(vec3(.7, .93, 1.), vec3(1., .66, .7), uRed), vec3(1.), ring), smoothstep(edge, edge - .1, away) * (.35 * fizz + .75 * ring));`))
  foam.renderOrder = 4
  foam.frustumCulled = false
  for (const each of [stream, foam]) {
    each.visible = false
    crew.add(each)
  }
  const way = new THREE.Vector3()
  const spot = new THREE.Vector3()
  const push = new THREE.Vector3()
  const facing = new THREE.Vector3()
  let front = 0 // how far the water has come, in meters
  let back = 0 // and how far the end of it, once he lets go
  let long = 1
  let time = 0
  let owed = 0

  return {
    // Whether the water is hitting something right now.
    get lands() { return front >= long && back < long * 0.5 },
    parts: [stream, foam],
    // broad: how much wider than normal, for whoever has the other one. That one's pink.
    // on: he's holding the trigger. from: the nozzle. to: what it's aimed at. normal: which way that faces, or null if it's nothing at all.
    update(dt, { on, from, to, normal, calm, broad = 1 }) {
      time += dt
      if (on) {
        if (back) front = back = 0
        front = Math.min(long, front + QUICK * dt)
      } else if (front) {
        back += QUICK * dt
        front = Math.min(long, front + QUICK * dt)
        if (back > long) front = back = 0
      }
      const seen = front > 0
      stream.visible = seen
      foam.visible = seen && Boolean(normal) && this.lands
      if (!seen) return
      way.copy(to).sub(from)
      const goal = Math.max(0.2, way.length())
      long = on && front < long ? goal : ease(long, goal, 40, dt)
      if (front > long || this.lands) front = long
      stream.position.copy(from)
      stream.quaternion.setFromUnitVectors(UP, way.normalize())
      const wide = clamp(goal / 2, 0.35, 1.15) * broad
      uniforms.uRed.value = broad > 1 ? 0.8 : 0
      stream.scale.set(wide, long, wide)
      uniforms.uTime.value = calm ? time * 0.35 : time
      uniforms.uFront.value = front / long + (this.lands ? 0.1 : 0)
      uniforms.uBack.value = back ? back / long : -0.1
      uniforms.uLong.value = long
      if (!foam.visible) return
      foam.position.copy(to).addScaledVector(normal, 0.03)
      foam.quaternion.setFromUnitVectors(OUT, normal)
      foam.scale.setScalar(WIDE * 2.7 * wide)
      // Drops bounce off, mostly onward.
      owed += dt * (calm ? 30 : 105)
      for (; owed > 1; owed--) {
        facing.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(2.6)
        push.copy(way).multiplyScalar(1.1 + Math.random() * 1.4).addScaledVector(normal, 0.6 + Math.random() * 1.9 - way.dot(normal) * 0.6).add(facing)
        particles.drop(spot.copy(to).addScaledVector(normal, 0.04).addScaledVector(facing, 0.05), push.clone())
      }
    },
    // Into the picture for a moment, so the first squirt doesn't stutter.
    showAll: () => (stream.visible = foam.visible = true),
    reset() {
      front = back = 0
      stream.visible = foam.visible = false
    },
  }
}
