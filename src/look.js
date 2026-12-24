// The game's look: soft two-band cartoon light, painted grain, lumpy hand-made shapes, and googly eyes.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { DARK } from './daylight.js'

export const COLORS = {
  ink: 0x2b1745,
  glove: 0xffd21f,
  gloveDark: 0xf2a900,
  soap: 0x9be4e8,
  wood: 0xf96a12,
  woodDark: 0xc9531d,
  teal: 0x22a39f,
  tealDark: 0x12707c,
  pink: 0xff5f93,
  cream: 0xfff3d6,
  chrome: 0xd4e3ef,
}

export const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value))
export const mix = (a, b, t) => a + (b - a) * t
export const smooth = (a, b, t) => {
  const k = clamp((t - a) / (b - a))
  return k * k * (3 - 2 * k)
}
// Moves a value toward a target at the same pace on any computer.
export const ease = (value, target, rate, dt) => mix(value, target, 1 - Math.exp(-rate * dt))

// A springy value: overshoots, wobbles and settles.
export class Spring {
  constructor(value = 0, stiffness = 180, damping = 12) {
    Object.assign(this, { value, target: value, speed: 0, stiffness, damping })
  }
  update(dt) {
    const steps = Math.max(1, Math.ceil(dt / 0.008))
    const h = dt / steps
    for (let i = 0; i < steps; i++) {
      this.speed += ((this.target - this.value) * this.stiffness - this.speed * this.damping) * h
      this.value += this.speed * h
    }
    return this.value
  }
}

const ramp = (() => {
  const data = new Uint8Array(64)
  for (let i = 0; i < 64; i++) {
    const t = i / 63
    data[i] = 255 * (0.62 * smooth(0.5, 0.57, t) + 0.38 * smooth(0.7, 0.79, t))
  }
  const texture = new THREE.DataTexture(data, 64, 1, THREE.RedFormat)
  texture.minFilter = texture.magFilter = THREE.LinearFilter
  texture.needsUpdate = true
  return texture
})()

export const NOISE = /* glsl */ `
float hash3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise3(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3. - 2. * f);
  return mix(
    mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1)), f.x), f.y),
    f.z);
}`

let patches = 0

// glows: a window with somebody's night-light behind it.
export function toon(color, { grain = 0.2, rim = 0.3, glows = false, patch, ...options } = {}) {
  const material = new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...options })
  const id = patch ? ++patches : 0
  material.onBeforeCompile = (shader) => {
    if (glows) shader.uniforms.uDark = DARK
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLocal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vLocal;\n${glows ? 'uniform float uDark;' : ''}\n${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${grain && !glows ? `float paint = noise3(vLocal * 8.) * .6 + noise3(vLocal * 34.) * .4;
        diffuseColor.rgb *= 1. + (paint - .5) * ${grain.toFixed(3)};` : ''}`)
      .replace('#include <opaque_fragment>', `
        ${rim ? `float edgeLight = pow(1. - saturate(dot(normalize(vViewPosition), normal)), 3.);
        outgoingLight += diffuseColor.rgb * edgeLight * ${rim.toFixed(3)};` : ''}
        ${glows ? 'outgoingLight += diffuseColor.rgb * vec3(1.05, .8, .5) * uDark;' : ''}
        #include <opaque_fragment>`)
    patch?.(shader)
  }
  material.customProgramCacheKey = () => `toon ${glows ? -1 : grain} ${rim} ${id}`
  return material
}

// Nudges every corner a little, so nothing in town looks machine-made.
export function lumpy(geometry, amount = 0.012, scale = 5) {
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const z = p.getZ(i)
    p.setXYZ(
      i,
      x + Math.sin(y * scale + z * scale * 1.3 + 1.7) * amount,
      y + Math.sin(z * scale * 1.1 + x * scale + 4.2) * amount,
      z + Math.sin(x * scale * 1.2 + y * scale * 0.9 + 0.6) * amount,
    )
  }
  geometry.computeVertexNormals()
  return geometry
}

// round: how finely the corners are rounded. 1 is plenty when there are hundreds.
export const box = (w, h, d, radius = 0.04, lump = 0, round = 3) => {
  const geometry = new RoundedBoxGeometry(w, h, d, round, Math.min(radius, w / 2.01, h / 2.01, d / 2.01))
  return lump ? lumpy(geometry, lump) : geometry
}

export function mesh(geometry, material, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0], { cast = true, receive = true } = {}) {
  const made = new THREE.Mesh(geometry, material)
  made.position.set(x, y, z)
  made.rotation.set(rx, ry, rz)
  made.castShadow = cast
  made.receiveShadow = receive
  return made
}

export const group = (...children) => {
  const made = new THREE.Group()
  if (children.length) made.add(...children)
  return made
}

export function painting(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

const white = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: ramp })
const black = new THREE.MeshBasicMaterial({ color: 0x1a0d2b })
const shine = new THREE.MeshBasicMaterial({ color: 0xffffff })

// A googly eye. It follows a point, jiggles when its owner moves, and blinks by itself.
export class GooglyEye extends THREE.Group {
  constructor(radius, lidColor, { sleepy = 0 } = {}) {
    super()
    this.radius = radius
    this.sleepy = sleepy
    this.ball = mesh(new THREE.SphereGeometry(radius, 28, 20), white, [0, 0, 0], [0, 0, 0], { cast: false })
    this.pupil = group(
      mesh(new THREE.SphereGeometry(radius * 0.52, 20, 14).scale(1, 1, 0.35), black, [0, 0, 0], [0, 0, 0], { cast: false }),
      mesh(new THREE.SphereGeometry(radius * 0.15, 10, 8), shine, [radius * 0.17, radius * 0.19, radius * 0.16], [0, 0, 0], { cast: false }),
    )
    const lidMaterial = toon(lidColor)
    this.lid = mesh(new THREE.SphereGeometry(radius * 1.07, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), lidMaterial, [0, 0, 0], [0, 0, 0], { cast: false })
    this.smile = mesh(new THREE.TorusGeometry(radius * 0.5, radius * 0.13, 8, 20, Math.PI), black, [0, -radius * 0.12, radius * 0.93], [0, 0, 0], { cast: false })
    this.smile.visible = false
    this.add(this.ball, this.pupil, this.lid, this.smile)
    this.x = new Spring(0, 260, 9)
    this.y = new Spring(0, 260, 9)
    this.nextBlink = 1 + Math.random() * 3
    this.blink = 0
    this.squint = 0
    this.awake = false // whether he's got no time for being tired
    this.happy = false
    this.point = new THREE.Vector3()
  }

  kick(x, y) {
    this.x.speed += x
    this.y.speed += y
  }

  update(dt, target) {
    if (target) {
      this.point.copy(target)
      this.worldToLocal(this.point).normalize()
      this.x.target = clamp(this.point.x * 1.1, -0.62, 0.62)
      this.y.target = clamp(this.point.y * 1.1, -0.62, 0.62)
    }
    const x = clamp(this.x.update(dt), -0.72, 0.72)
    const y = clamp(this.y.update(dt), -0.72, 0.72)
    const z = Math.sqrt(Math.max(0.2, 1 - x * x - y * y))
    const r = this.radius * 0.9
    this.pupil.position.set(x * r, y * r, z * r)
    this.pupil.rotation.set(-y, x, 0)

    this.nextBlink -= dt
    if (this.nextBlink < 0) {
      this.nextBlink = 1.5 + Math.random() * 4
      this.blink = 1
    }
    this.blink = Math.max(0, this.blink - dt * 6)
    const shut = Math.max(Math.sin(this.blink * Math.PI), this.sleepy, this.squint, this.awake ? 0 : DARK.value * 0.4) // everybody's lids get heavy at night
    this.lid.rotation.x = mix(-0.95, 0.95, shut)
    this.smile.visible = this.happy
    const closed = !this.happy && Math.max(this.sleepy, this.squint) > 0.9 // all the way, like somebody who means it
    this.pupil.visible = !this.happy && !closed
    if (closed) this.lid.rotation.x = 1.5
    if (this.happy) this.lid.rotation.x = -0.95
  }
}
