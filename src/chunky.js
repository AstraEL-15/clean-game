// The new look: chunky shapes with flat faces, soft gradients, no painted grain. It stands next to the old one, see facets.js for where.
// Faces, eyes and hands never come through here. They stay round.
import * as THREE from 'three'
import { DARK } from './daylight.js'
import { NEW, block, quiet, shade } from './facets.js'
import { clamp, painting, smooth } from './look.js'
import { Heap } from './stage.js'

// Light that fades instead of jumping, so every face gets a tone of its own.
const soft = (() => {
  const data = new Uint8Array(64).map((_, i) => 255 * (0.1 + 0.9 * smooth(0.22, 0.98, i / 63)))
  const ramp = new THREE.DataTexture(data, 64, 1, THREE.RedFormat)
  ramp.minFilter = ramp.magFilter = THREE.LinearFilter
  ramp.needsUpdate = true
  return ramp
})()
// One pot of paint for all of it. Every corner brings its own color, and how much it glows at night.
const PAINT = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: soft })
PAINT.userData.chunky = true
PAINT.onBeforeCompile = (shader) => {
  shader.uniforms.uDark = DARK
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float lit;\nvarying float vLit;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLit = lit;')
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLit;\nuniform float uDark;')
    .replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * vec3(1.05, .85, .6) * uDark * vLit;\n#include <opaque_fragment>')
}
PAINT.customProgramCacheKey = () => 'chunky'
const [WINDOW, LOUD, NOTHING] = [1, 0.4, 0]

// --- Shapes ---

const size = new THREE.Vector3()
const middle = new THREE.Vector3()
const bare = (list) => new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(list), 3))
const boundsOf = (geometry) => {
  geometry.computeBoundingBox()
  geometry.boundingBox.getSize(size)
  geometry.boundingBox.getCenter(middle)
  return [size.toArray(), middle.toArray()]
}
// Puts a simple shape where a round one was, just as big.
function into(simple, [wide, at]) {
  const [now, off] = boundsOf(simple)
  return simple.translate(...off.map((value) => -value)).scale(...wide.map((value, i) => value / (now[i] || 1))).translate(...at)
}
const chunkyShape = {
  SphereGeometry(geometry, bounds) {
    if (geometry.parameters.thetaLength < 3 || geometry.parameters.phiLength < 6) return null
    return into(new THREE.IcosahedronGeometry(1, Math.max(...bounds[0]) > 1.6 ? 2 : 1), bounds)
  },
  CylinderGeometry(geometry, bounds) {
    const { radiusTop, radiusBottom, height, openEnded, thetaLength, heightSegments } = geometry.parameters
    if (openEnded || thetaLength < 6 || heightSegments > 1) return null
    const simple = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, Math.max(radiusTop, radiusBottom) > 0.8 ? 10 : 6)
    // Somebody may have laid it down. Its two round sides are equally wide.
    const [x, y, z] = bounds[0]
    const thick = 2 * Math.max(radiusTop, radiusBottom)
    const off = [Math.abs(y - thick) + Math.abs(z - thick), Math.abs(x - thick) + Math.abs(z - thick), Math.abs(x - thick) + Math.abs(y - thick)]
    const lies = off.indexOf(Math.min(...off))
    if (lies === 0) simple.rotateZ(Math.PI / 2)
    if (lies === 2) simple.rotateX(Math.PI / 2)
    return into(simple, bounds)
  },
  ConeGeometry: (geometry, bounds) => into(new THREE.ConeGeometry(1, 1, 7), bounds),
  TorusGeometry({ parameters: { radius, tube, arc } }, bounds) {
    const simple = new THREE.TorusGeometry(radius, tube, 5, Math.max(4, Math.round((radius > 1 ? 12 : 8) * (arc / 6.283))), arc)
    if (Math.abs(bounds[0][2] - 2 * tube) > 0.02) return null
    return into(simple, bounds)
  },
  CircleGeometry(geometry, bounds) {
    return geometry.parameters.thetaLength < 6 || bounds[0][2] > 0.01 ? null : new THREE.CircleGeometry(geometry.parameters.radius, 8, Math.PI / 8).translate(...bounds[1])
  },
  BoxGeometry(geometry, bounds) {
    const [w, h, d] = bounds[0]
    const least = Math.min(w, h, d)
    return into(bare(block(w, h, d, clamp((geometry.parameters.radius ?? 0.03) * 1.25, 0.03, least * 0.36))), bounds)
  },
}
chunkyShape.RoundedBoxGeometry = chunkyShape.BoxGeometry

// Flat faces, without the corners of the old shape.
function flatten(old) {
  const simple = chunkyShape[old.type]?.(old, boundsOf(old)) ?? old
  const made = simple.index ? simple.toNonIndexed() : simple.clone()
  for (const name of Object.keys(made.attributes)) if (name !== 'position') made.deleteAttribute(name)
  made.computeVertexNormals()
  return made
}
// Not two things are cut the same way, but where they touch, they still do.
function crooked(geometry, much) {
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]
    p.setXYZ(i, x + Math.sin(y * 1.9 + z * 2.3 + 1.7) * much, y + Math.sin(z * 2.1 + x * 1.7 + 4.2) * much * 0.5, z + Math.sin(x * 2.2 + y * 1.6 + 0.6) * much)
  }
  geometry.computeVertexNormals()
  return geometry
}
const color = new THREE.Color()
// up(y): how high a corner is, from 0 to 1.
function tinted(geometry, hex, lit, up) {
  const { count } = geometry.attributes.position
  const colors = new Float32Array(count * 3)
  color.set(hex)
  const base = color.toArray()
  for (let i = 0; i < count; i++) shade(up(i)).forEach((times, k) => (colors[i * 3 + k] = base[k] * times))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('lit', new THREE.BufferAttribute(new Float32Array(count).fill(lit), 1))
  return geometry
}

// --- Things that are finished already ---

// Marks what anybody can use, so it stays loud.
export const loud = (part) => {
  part.userData.loud = true
  return part
}
const PLAIN = /^toon (\S+) \S+ 0$/
const spot = new THREE.Vector3()
// Gives a whole house the new look. Pictures, signs, glass and lamps stay the way they are. walls: { which material: what color } for painted walls that turn plain.
export function chunky(root, { walls = new Map(), bend = 0.012 } = {}) {
  root.updateMatrixWorld(true)
  const bounds = new THREE.Box3().setFromObject(root)
  const [low, tall] = [Math.max(bounds.min.y, 0), Math.max(0.5, bounds.max.y - Math.max(bounds.min.y, 0))]
  const visit = (node, isLoud) => {
    for (const child of [...node.children]) {
      const shouts = isLoud || Boolean(child.userData.loud)
      visit(child, shouts)
      if (child.isInstancedMesh || !child.isMesh || !child.material.isMeshToonMaterial) continue
      const m = child.material
      const plain = walls.get(m)
      if (plain === undefined && (m.map || m.transparent || m.vertexColors || !PLAIN.test(m.customProgramCacheKey()))) continue
      const night = PLAIN.exec(m.customProgramCacheKey())?.[1] === '-1'
      const hex = plain ?? m.color.getHex()
      const geometry = crooked(flatten(child.geometry), bend)
      const { position } = geometry.attributes
      tinted(geometry, shouts || night ? hex : quiet(hex), night ? WINDOW : shouts ? LOUD : NOTHING, (i) => (spot.fromBufferAttribute(position, i).applyMatrix4(child.matrixWorld).y - low) / tall)
      child.geometry = geometry
      child.material = PAINT
    }
  }
  visit(root, Boolean(root.userData.loud))
  return root
}
// The same, for a heap of equal things. colors: what every one of them is painted with, or nothing if they're tinted.
export function chunkyHeap(count, shape, hex = 0xffffff, { bend = 0, lit = NOTHING, ...more } = {}) {
  const geometry = crooked(flatten(shape), bend)
  geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox
  return new Heap(count, tinted(geometry, hex, lit, (i) => (geometry.attributes.position.getY(i) - min.y) / (max.y - min.y || 1)), PAINT, more)
}

// --- The ground, the road and the wall: they run through the whole town, and turn new along the way ---

// Limescale, chips and long drips, the same on every side, so it can go on forever.
let stone
const stony = () => (stone ??= (() => {
  const picture = painting(512, 512, (g) => {
    g.fillStyle = '#808080'
    g.fillRect(0, 0, 512, 512)
    let n = 77
    const roll = (low, high) => low + (high - low) * ((n = (n * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < 46; i++) {
      const [x, y, r, sides] = [roll(0, 512), roll(0, 512), roll(14, 74), 5 + Math.floor(roll(0, 3))]
      const edges = Array.from({ length: sides }, (_, k) => [Math.cos((k / sides) * 6.283 + r) * r * roll(0.7, 1.15), Math.sin((k / sides) * 6.283 + r) * r * roll(0.5, 0.9)])
      g.fillStyle = i % 3 ? `rgba(255, 255, 255, ${roll(0.05, 0.17)})` : `rgba(60, 40, 90, ${roll(0.05, 0.14)})`
      for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) {
        g.beginPath()
        edges.forEach(([ex, ey]) => g.lineTo(x + dx + ex, y + dy + ey))
        g.fill()
      }
    }
  })
  picture.colorSpace = THREE.NoColorSpace
  picture.wrapS = picture.wrapT = THREE.RepeatWrapping
  return picture
})())
// Gives toon() the new look where the street is new. rock: with that texture, which looks from three sides and never stretches. calm: how much paler it gets.
// cut: how many meters the pieces are that it seems to be cut from.
export const renewed = ({ rock = 0, calm = 0, cut = 0, everywhere = false } = {}) => (shader) => {
  if (rock) shader.uniforms.uStone = { value: stony() }
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTown;')
    .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 inTown = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        inTown = instanceMatrix * inTown;
      #endif
      vTown = (modelMatrix * inTown).xyz;`)
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\nvarying vec3 vTown;\n${rock ? 'uniform sampler2D uStone;' : ''}`)
    .replace('(paint - .5) *', '(paint - .5) * (1. - fresh) *')
    .replace('vec4 diffuseColor = vec4( diffuse, opacity );', `vec4 diffuseColor = vec4( diffuse, opacity );
      float fresh = ${everywhere ? '1.' : `smoothstep(${(-NEW.to).toFixed(1)}, ${(-NEW.from).toFixed(1)}, -vTown.z)`};`)
    .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
      vec3 facet = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
      normal = normalize(mix(normal, facet, fresh));
      ${calm ? `float gray = dot(diffuseColor.rgb, vec3(.3, .55, .15));
      diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb, vec3(gray * .7 + .3 * max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b))), ${calm.toFixed(2)}), fresh);` : ''}
      ${cut ? `vec2 grid = vTown.xz / ${cut.toFixed(1)} + vec2(sin(vTown.z * .31), sin(vTown.x * .27)) * .45;
      vec2 piece = floor(grid), inPiece = fract(grid);
      float turned = step(.5, fract(sin(dot(piece, vec2(41.3, 17.7))) * 91.7));
      float half1 = step(inPiece.x, mix(inPiece.y, 1. - inPiece.y, turned));
      float tone = fract(sin(dot(piece * 2. + half1, vec2(12.9, 78.2))) * 437.5) - .5;
      diffuseColor.rgb *= 1. + vec3(.13, .1, .16) * tone * fresh;` : ''}
      ${rock ? `vec3 sides = pow(abs(inverseTransformDirection(facet, viewMatrix)), vec3(4.));
      sides /= sides.x + sides.y + sides.z;
      float chips = texture2D(uStone, vTown.zy * .11).r * sides.x + texture2D(uStone, vTown.xz * .11).r * sides.y + texture2D(uStone, vTown.xy * .11).r * sides.z;
      diffuseColor.rgb *= 1. + (chips - .5) * ${rock.toFixed(2)} * fresh;` : ''}`)
}
// A fence that's there already, cut again.
export function chunkyFence(old) {
  const heap = chunkyHeap(old.count, old.geometry, 0xffffff, { bend: 0.012 })
  heap.instanceMatrix = old.instanceMatrix
  heap.instanceColor = old.instanceColor
  heap.computeBoundingSphere()
  heap.frustumCulled = true
  return heap
}
// Rocks, cut from whatever that is.
export function rocks(list, toon) {
  const shape = new THREE.IcosahedronGeometry(1, 1).scale(1, 0.72, 0.86)
  const heap = new Heap(list.length, crooked(shape, 0.13), toon(0xffffff, { grain: 0, rim: 0, patch: renewed({ rock: 0.9, everywhere: true }) }))
  list.forEach(({ x, y, z, size: r, spin }, i) => {
    heap.put(i, x, y, z, r, [spin * 0.13, spin, 0])
    heap.tint(i, [0xcfc6dc, 0xbfb5d0, 0xdcd2dd][i % 3])
  })
  return heap
}
