// What every scene of the story needs: a sky, a sun, a camera with a plan, and heaps of round things.
import * as THREE from 'three'
import { createParticles } from './particles.js'
import { clamp, mix, painting, smooth } from './look.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

// A sky that can change its mind. set() takes three colors from the top down.
function createSky() {
  const uniforms = { uTop: { value: new THREE.Color() }, uMiddle: { value: new THREE.Color() }, uLow: { value: new THREE.Color() } }
  const sky = new THREE.Mesh(new THREE.SphereGeometry(48, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms,
    vertexShader: 'varying vec3 vAt; void main() { vAt = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 uTop; uniform vec3 uMiddle; uniform vec3 uLow; varying vec3 vAt;
      void main() {
        float h = normalize(vAt).y;
        gl_FragColor = vec4(mix(mix(uLow, uMiddle, smoothstep(-.02, .16, h)), uTop, smoothstep(.12, .62, h)), 1.);
        #include <colorspace_fragment>
      }`,
  }))
  sky.renderOrder = -1
  const [a, b] = [new THREE.Color(), new THREE.Color()]
  return {
    sky,
    // Blends from one set of colors to another.
    set(from, to = from, k = 0) {
      Object.values(uniforms).forEach(({ value }, i) => value.copy(a.set(from[i])).lerp(b.set(to[i]), k))
    },
  }
}

export function createStage({ sky: colors, ground = 0xffc48a, above = 0xf4fbff, ambient = 2.1, sun: [sunColor, sunPower, from] = [0xffe2b0, 3.4, [4, 7, 5]], area = 7 }) {
  const scene = new THREE.Scene()
  const { sky, set } = createSky()
  set(colors)
  const fill = new THREE.HemisphereLight(above, ground, ambient)
  const sun = new THREE.DirectionalLight(sunColor, sunPower)
  sun.position.set(...from)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -area, right: area, top: area, bottom: -area, far: 40 })
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.02
  scene.add(sky, fill, sun, sun.target)
  const particles = createParticles(scene)
  const add = (...things) => (scene.add(...things), things[0])
  return { scene, add, sun, fill, sky: set, particles }
}

// Points the camera. from and at: where it stands and looks, to and then: where it ends up. k: how far along, 0 to 1.
const spot = V()
const look = V()
const until = V()
export function film(camera, { from, to = from, at, then = at, fov = 34 }, k, { time = 0, wobble = 0 } = {}) {
  const t = k * k * (3 - 2 * k)
  camera.position.copy(spot.set(...from).lerp(until.set(...to), t))
  look.set(...at).lerp(until.set(...then), t)
  camera.position.x += Math.sin(time * 0.9) * 0.018 * wobble
  camera.position.y += Math.sin(time * 1.3 + 1) * 0.014 * wobble
  camera.lookAt(look)
  // Narrow windows see just as far sideways.
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov) / 2) * Math.max(1, 1.5 / camera.aspect)))
  camera.updateProjectionMatrix()
}

// Lots of the same thing, drawn in one go: foam, clouds, mud, confetti.
const matrix = new THREE.Matrix4()
const turn = new THREE.Quaternion()
const angles = new THREE.Euler()
const size = V()
const place = V()
export class Heap extends THREE.InstancedMesh {
  constructor(count, geometry, material, { cast = true, receive = true } = {}) {
    super(geometry, material, count)
    this.castShadow = cast
    this.receiveShadow = receive
    this.frustumCulled = false
  }
  put(i, x, y, z, scale, [rx, ry, rz] = [0, 0, 0]) {
    const s = Math.max(0.0001, scale)
    this.setMatrixAt(i, matrix.compose(place.set(x, y, z), turn.setFromEuler(angles.set(rx, ry, rz)), size.setScalar(s)))
    this.instanceMatrix.needsUpdate = true
    return this
  }
  tint(i, color) {
    this.setColorAt(i, new THREE.Color(color))
    this.instanceColor.needsUpdate = true
  }
}

// The same scattered numbers every time, so a scene always looks the way it was checked.
export function dice(seed) {
  let n = seed * 7919 + 17
  return (low = 0, high = 1) => {
    n = (n * 16807) % 2147483647
    return mix(low, high, n / 2147483647)
  }
}

// Little moves everyone uses. All go from 0 to 1.
export const during = (time, from, to) => clamp((time - from) / (to - from))
export const eased = (time, from, to) => smooth(from, to, time)
export const bump = (time, at, wide) => Math.max(0, Math.cos(clamp((time - at) / wide, -1, 1) * Math.PI) * 0.5 + 0.5) // up and back down again
export const springy = (time, from, long = 0.6) => {
  const t = clamp((time - from) / long)
  return t === 0 ? 0 : 1 - Math.cos(t * Math.PI * 3.2) * (1 - t) ** 2.2
}

// The sign they painted together. It comes in two halves, which will matter.
export function createSign() {
  const W = 1.5
  const H = 0.52
  const jag = [[0.02, 0], [-0.05, 0.13], [0.06, 0.24], [-0.04, 0.38], [0.03, H]]
  const art = painting(900, 312, (g) => {
    g.fillStyle = '#e9a45c'
    g.fillRect(0, 0, 900, 312)
    g.strokeStyle = 'rgba(140, 78, 30, .35)'
    g.lineWidth = 5
    for (const y of [70, 158, 240]) {
      g.beginPath()
      g.moveTo(0, y)
      g.bezierCurveTo(300, y - 22, 600, y + 22, 900, y - 6)
      g.stroke()
    }
    g.textAlign = 'center'
    g.font = '400 114px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.fillStyle = '#12707c'
    g.fillText('CLEAN', 196, 162)
    g.fillStyle = '#d1286a'
    g.fillText('SMUDGE', 672, 162)
    g.fillStyle = '#2b1745'
    g.font = '400 74px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.fillText('&', 396, 156)
    g.font = '400 54px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.fillText('we wash', 200, 258)
    g.fillText('anything', 640, 258)
  })
  const cut = -0.06
  const half = (side) => {
    const shape = new THREE.Shape()
    const edge = jag.map(([x, y]) => [x + cut, y])
    const [first, ...rest] = side < 0 ? [[-W / 2, 0], ...edge, [-W / 2, H]] : [[W / 2, H], ...edge.slice().reverse(), [W / 2, 0]]
    shape.moveTo(...first)
    for (const point of rest) shape.lineTo(...point)
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 })
    const { position, uv } = geometry.attributes
    for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / W + 0.5, position.getY(i) / H)
    const made = new THREE.Mesh(geometry, new THREE.MeshToonMaterial({ map: art }))
    made.castShadow = made.receiveShadow = true
    return made
  }
  const left = half(-1)
  const right = half(1)
  const root = new THREE.Group()
  root.add(left, right)
  return { root, left, right, width: W, height: H }
}
