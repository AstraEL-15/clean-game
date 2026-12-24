// Runaway laundry and a pillow: floppy things to grab, carry and throw.
import * as THREE from 'three'
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { COLORS, Spring, box, clamp, ease, group, mesh, smooth, toon } from './look.js'

const outline = (draw) => {
  const shape = new THREE.Shape()
  draw(shape)
  return shape
}
export const PANTS = outline((s) => {
  s.moveTo(-0.17, 0)
  s.lineTo(0.17, 0)
  s.quadraticCurveTo(0.19, -0.14, 0.22, -0.27)
  s.lineTo(0.03, -0.28)
  s.lineTo(0, -0.17)
  s.lineTo(-0.03, -0.28)
  s.lineTo(-0.22, -0.27)
  s.quadraticCurveTo(-0.19, -0.14, -0.17, 0)
})
export const SOCK = outline((s) => {
  s.moveTo(-0.05, 0)
  s.lineTo(0.05, 0)
  s.lineTo(0.05, -0.17)
  s.quadraticCurveTo(0.17, -0.19, 0.17, -0.25)
  s.quadraticCurveTo(0.16, -0.3, 0.02, -0.3)
  s.quadraticCurveTo(-0.06, -0.29, -0.05, 0)
})
const SHIRT = outline((s) => {
  s.moveTo(-0.07, 0.16)
  s.quadraticCurveTo(0, 0.11, 0.07, 0.16)
  s.lineTo(0.14, 0.15)
  s.lineTo(0.27, 0.05)
  s.lineTo(0.21, -0.03)
  s.lineTo(0.14, 0.02)
  s.quadraticCurveTo(0.13, -0.1, 0.15, -0.2)
  s.lineTo(-0.15, -0.2)
  s.quadraticCurveTo(-0.13, -0.1, -0.14, 0.02)
  s.lineTo(-0.21, -0.03)
  s.lineTo(-0.27, 0.05)
  s.lineTo(-0.14, 0.15)
})
const TOWEL = outline((s) => {
  s.moveTo(-0.17, -0.24)
  s.lineTo(0.17, -0.24)
  s.lineTo(0.17, 0.24)
  s.lineTo(-0.17, 0.24)
})

// Knitted by somebody with very big hands. From a distance they look like something else.
const SLEEVE = outline((s) => {
  s.moveTo(-0.075, 0.3)
  s.lineTo(0.075, 0.3)
  s.quadraticCurveTo(0.055, 0.05, 0.05, -0.13)
  s.quadraticCurveTo(0.13, -0.14, 0.125, -0.2) // the thumb
  s.quadraticCurveTo(0.1, -0.23, 0.062, -0.2)
  s.quadraticCurveTo(0.07, -0.34, 0, -0.34)
  s.quadraticCurveTo(-0.075, -0.33, -0.058, -0.16)
  s.quadraticCurveTo(-0.055, 0.05, -0.075, 0.3)
})
const LEG = outline((s) => {
  s.moveTo(-0.095, 0.3)
  s.lineTo(0.095, 0.3)
  s.quadraticCurveTo(0.07, 0, 0.055, -0.17)
  s.quadraticCurveTo(0.19, -0.2, 0.19, -0.27)
  s.quadraticCurveTo(0.17, -0.33, 0.02, -0.32)
  s.quadraticCurveTo(-0.075, -0.3, -0.055, -0.16)
  s.quadraticCurveTo(-0.065, 0, -0.095, 0.3)
})

// Puffy cloth lying flat, with soft wrinkles.
function cloth(shape, size, wrinkle = 0.016) {
  let geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 3, curveSegments: 8 })
  geometry.center()
  // Enough rounds to finish the job: stopping early leaves cracks.
  geometry = new TessellateModifier(0.045, 16).modify(geometry)
  geometry.deleteAttribute('uv')
  geometry.deleteAttribute('normal')
  geometry = mergeVertices(geometry, 0.0005)
  geometry.scale(size, size, size).rotateX(-Math.PI / 2)
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const [x, z] = [p.getX(i), p.getZ(i)]
    p.setY(i, p.getY(i) + (Math.sin(x * 21 + z * 9) + Math.sin(z * 27 - x * 12 + 2)) * wrinkle)
  }
  geometry.computeVertexNormals()
  return geometry
}

const PATTERNS = {
  plain: '0.',
  stripes: 'step(.5, fract(vLocal.z * 8.5))',
  dots: '1. - smoothstep(.24, .28, length(fract(vLocal.xz * 11.) - .5))',
  hearts: 'heart((fract(vLocal.xz * vec2(9., 9.)) - .5) * vec2(3.1, -3.1))',
  print: 'step(.42, fract(vLocal.z * 46.)) * step(.3, fract(sin(floor(vLocal.z * 46.) * 7.3) * 9. + atan(vLocal.y, vLocal.x) * 2.4)) * step(.05, abs(vLocal.z)) * .75', // yesterday's news, in very small letters
  knit: 'step(.5, fract(vLocal.z * 7.)) * .92 + .16 * step(.5, fract(vLocal.z * 42. + abs(fract(vLocal.x * 21.) - .5) * 2.)) - .08',
  skulls: 'skull((fract(vLocal.xz * 9.) - .5) * vec2(1., -1.))',
  bands: 'step(.27, abs(vLocal.z)) * step(abs(vLocal.z), .31)',
}
function fabric(color, second = 0xffffff, pattern = 'plain') {
  const { r, g, b } = new THREE.Color(second)
  const found = { value: 0 } // how brightly it glows when you ask where it is
  const material = toon(color, {
    rim: 0.35,
    patch(shader) {
      shader.uniforms.uFound = found
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', `uniform float uFound;
          float skull(vec2 p) { float bone = max(step(length(p - vec2(0., .06)), .3), step(abs(p.x), .17) * step(abs(p.y + .22), .12)); float holes = max(step(length(vec2(abs(p.x) - .12, p.y - .05)), .085), step(abs(p.x), .02) * step(abs(p.y + .27), .07)); return bone * (1. - holes); }
          float heart(vec2 p) { p.y += .2; float k = dot(p, p) - .75; return step(k * k * k, p.x * p.x * p.y * p.y * p.y); }
          void main() {`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${r.toFixed(3)}, ${g.toFixed(3)}, ${b.toFixed(3)}), ${PATTERNS[pattern]});`)
        .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vec3(1., .36, .02), uFound * .8);\n#include <opaque_fragment>')
    },
  })
  material.userData.found = found
  return material
}

function pillowGeometry() {
  const geometry = box(0.62, 0.2, 0.4, 0.095)
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i) / 0.31, p.getY(i), p.getZ(i) / 0.2]
    const corner = Math.abs(x * z)
    p.setXYZ(i, p.getX(i) * (1 + 0.08 * corner), y * (1.15 - 0.6 * corner), p.getZ(i) * (1 + 0.1 * corner))
  }
  geometry.computeVertexNormals()
  return geometry
}

// A tissue somebody has been worrying about.
function crumpled() {
  const geometry = mergeVertices(new THREE.IcosahedronGeometry(0.085, 7).deleteAttribute('uv').deleteAttribute('normal'), 0.0005)
  const p = geometry.attributes.position
  const at = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    at.fromBufferAttribute(p, i)
    const { x, y, z } = at
    const fold = Math.abs(Math.sin(x * 47 + z * 31)) + Math.abs(Math.sin(y * 53 - x * 29 + 1)) + Math.abs(Math.sin(z * 41 + y * 37 + 2))
    at.multiplyScalar(0.62 + 0.27 * fold)
    p.setXYZ(i, at.x, at.y * 0.78, at.z)
  }
  geometry.computeVertexNormals()
  return geometry
}

// Rolled up, with a rubber band around it. It has been raining.
function rolled() {
  const spiral = []
  for (let i = 0; i <= 44; i++) {
    const a = (i / 44) * Math.PI * 5
    spiral.push([Math.cos(a) * (0.018 + a * 0.0032), Math.sin(a) * (0.018 + a * 0.0032)])
  }
  const shape = new THREE.Shape()
  spiral.forEach(([x, y], i) => shape[i ? 'lineTo' : 'moveTo'](x, y))
  for (const [x, y] of spiral.reverse()) shape.lineTo(x * 1.16, y * 1.16)
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.36, bevelEnabled: false, steps: 14 }).translate(0, 0, -0.18)
  geometry.deleteAttribute('uv')
  geometry.deleteAttribute('normal')
  const merged = mergeVertices(geometry, 0.0005)
  const p = merged.attributes.position
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i)
    const tight = 1 - 0.24 * Math.exp(-((z / 0.03) ** 2)) + 0.1 * (z / 0.18) ** 2
    p.setXYZ(i, p.getX(i) * tight, p.getY(i) * tight * 0.86 - 0.035 * (z / 0.18) ** 2, z)
  }
  merged.computeVertexNormals()
  return merged
}

// By name, without any number at the end.
export const LOOKS = {
  'purple sock': () => [cloth(SOCK, 1.25), fabric(0x8c5bd6, 0xffd21f, 'stripes')],
  'red sock': () => [cloth(SOCK, 1.25), fabric(0xff3b5c, 0xffffff, 'stripes')],
  'heart pants': () => [cloth(PANTS, 1.15), fabric(0xffffff, COLORS.pink, 'hearts')],
  'yellow pants': () => [cloth(PANTS, 1.15), fabric(COLORS.glove, 0xf96a12, 'dots')],
  shirt: () => [cloth(SHIRT, 1.1), fabric(0x37b6ff, 0xfff3d6, 'stripes')],
  towel: () => [cloth(TOWEL, 1, 0.02), fabric(0x7ed9b0, 0xffffff, 'bands')],
  pillow: () => [pillowGeometry(), fabric(0xfffaf0, 0x9be4e8, 'dots')],
  'soggy newspaper': () => [rolled(), fabric(0xe9e4d2, 0x6f7480, 'print')],
  'crumpled wish': () => [crumpled(), fabric(0xffd84a, 0xff5f93, 'dots')],
  'striped sleeve': () => [cloth(SLEEVE, 1.1), fabric(0xff5f93, 0xfff3d6, 'knit')],
  'skull sock': () => [cloth(SOCK, 1.5), fabric(0x3a2a5e, 0xffffff, 'skulls')],
  'woolly leg': () => [cloth(LEG, 1.1), fabric(0x7ed9b0, 0x8c5bd6, 'knit')],
  'suspicious tissue': () => [crumpled(), fabric(0xffffff, 0xc9efa0, 'dots')],
}

// plan: where the basket and the bed are. onBounce(at, bump): something hit something.
export function createLaundry(plan, onBounce) {
  const root = group()
  const puppets = new Map()
  const goal = new THREE.Vector3()
  const facing = new THREE.Quaternion()
  const tilt = new THREE.Euler()
  let time = 0
  let finding = 0

  return {
    root,
    find: () => (finding = 3.2),
    // Keeps it all out of sight, or makes it jump into view.
    hide: () => (root.visible = false),
    reveal() {
      root.visible = true
      for (const { squash } of puppets.values()) squash.speed = 7 + Math.random() * 4
    },
    // Things straight from the rules: puts each one back where the mess left it.
    scatter(things) {
      things.forEach((thing, i) => {
        if (!puppets.has(thing.id)) {
          const [geometry, material] = LOOKS[thing.id.replace(/ \d+$/, '')]()
          const body = mesh(geometry, material)
          root.add(body)
          puppets.set(thing.id, { body, squash: new Spring(1, 230, 10), spin: i * 1.7, slot: i, last: 0, size: 1 })
        }
        const puppet = puppets.get(thing.id)
        puppet.body.position.set(thing.x, thing.y, thing.z)
        puppet.lie = i * 2.1 + thing.x * 3
        puppet.body.quaternion.setFromEuler(tilt.set(0, puppet.lie, 0))
        puppet.last = 0
        puppet.settled = false
      })
    },
    // hand: where the carrying hand is. aimed: the id you could grab now.
    update(dt, { things, hand, yaw, aimed, bedTop, pileAt, calm }) {
      time += dt
      finding = Math.max(0, finding - dt)
      const glow = smooth(0, 0.5, finding) * smooth(3.2, 3, finding) * (calm ? 1 : 0.75 + 0.25 * Math.sin(time * 9))
      for (const thing of things) {
        const puppet = puppets.get(thing.id)
        const { body, squash, slot } = puppet
        body.material.userData.found.value = thing.state === 'resting' ? glow : 0
        const soft = thing.id === 'pillow'
        let hold = 30
        let size = 1
        if (thing.state === 'held') {
          // Dangles from the fist.
          goal.copy(thing.hand ?? hand) // somebody else's, if it's not in his
          goal.y -= soft ? 0.13 : 0.17
          facing.setFromEuler(tilt.set(soft ? 0.5 : Math.PI / 2 - 0.12 + Math.sin(time * 3) * 0.07, yaw + 0.25, Math.sin(time * 2.3) * 0.08, 'YXZ'))
          hold = 20
          puppet.lie = yaw + 0.6
          size = soft ? 0.55 : 0.8 // so you can still see where you're going
        } else if (thing.state === 'away' && soft) {
          goal.set((plan.bed.minX + plan.bed.maxX) / 2, bedTop + 0.1, plan.bed.minZ + 0.36)
          facing.setFromEuler(tilt.set(0.32, 0, 0, 'YXZ'))
          hold = 13
        } else if (thing.state === 'away') {
          const a = slot * 1.05 + 0.4
          const wide = plan.basket.radius * 0.53
          goal.set(plan.basket.x + Math.cos(a) * wide, plan.basket.rim + 0.05 + (slot % 3) * 0.035, plan.basket.z + Math.sin(a) * wide)
          facing.setFromEuler(tilt.set(Math.sin(a) * 0.55, a, -Math.cos(a) * 0.55, 'YXZ'))
          hold = 15
          size = plan.basket.swallows ? 0 : 0.78
          if (plan.basket.swallows) goal.y = plan.basket.rim - 0.14
        } else {
          goal.set(thing.x, thing.y + (thing.y < bedTop + 0.3 && thing.y > bedTop ? pileAt(thing.x, thing.z) : 0), thing.z)
          if (thing.state === 'flying' && !calm) {
            puppet.spin += dt * (2 + thing.speed * 1.6)
            facing.setFromEuler(tilt.set(puppet.spin, puppet.lie, puppet.spin * 0.35, 'YXZ'))
          } else facing.setFromEuler(tilt.set(0, puppet.lie, 0, 'YXZ'))
          hold = 60
        }
        if (!puppet.settled) hold = 1e4 // straight to where it belongs, even if that's the basket
        puppet.settled = true
        body.position.set(ease(body.position.x, goal.x, hold, dt), ease(body.position.y, goal.y, hold, dt), ease(body.position.z, goal.z, hold, dt))
        body.quaternion.slerp(facing, 1 - Math.exp(-(thing.state === 'flying' ? 30 : 13) * dt))
        const bump = puppet.last - thing.speed
        if (bump > 0.7 && thing.state !== 'held') { // it hit something
          squash.speed = -clamp(bump, 0, 6)
          if (thing.state !== 'away') onBounce(body.position, bump)
        }
        puppet.last = thing.speed
        const wiggle = thing.id === aimed && !calm ? 0.06 * Math.sin(time * 13) : 0
        const tall = clamp(squash.update(dt), 0.5, 1.6)
        puppet.size = Math.max(0.001, ease(puppet.size, size, 16, dt))
        const wide = (1 + (1 - tall) * 0.6 + wiggle) * puppet.size
        body.scale.set(wide, tall * puppet.size, wide)
      }
    },
  }
}
