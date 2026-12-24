// Fuses parts that never move into one, so the computer has far fewer things to draw. Looks exactly the same.
import * as THREE from 'three'
import { NOISE } from './look.js'
import { DARK, outdoors } from './daylight.js'

const place = new THREE.Matrix4()
const spot = new THREE.Vector3()
const turn = new THREE.Matrix3()

// What two parts must share to become one. Color, grain and shine don't matter: every corner remembers its own.
function kind({ material: m, castShadow, receiveShadow }) {
  if (m.userData?.chunky) return ['chunky', castShadow, receiveShadow].join()
  if (Array.isArray(m) || m.transparent || m.vertexColors || !(m.isMeshToonMaterial || m.isMeshBasicMaterial)) return null
  if (m.isMeshToonMaterial && !/^toon \S+ \S+ 0$/.test(m.customProgramCacheKey())) return null // it has a trick of its own
  return [m.type, m.map?.uuid, m.side, m.emissive?.getHex(), m.emissiveIntensity, castShadow, receiveShadow, JSON.stringify(m.userData.outdoors)].join()
}
// The same paint as toon(), but it asks the corners.
function paint(old) {
  const more = { vertexColors: true, side: old.side, map: old.map }
  if (old.isMeshBasicMaterial) {
    const { night, ...how } = old.userData.outdoors ?? {}
    return night === undefined ? new THREE.MeshBasicMaterial(more) : outdoors(new THREE.MeshBasicMaterial(more), night, how)
  }
  const material = new THREE.MeshToonMaterial({ ...more, gradientMap: old.gradientMap, emissive: old.emissive, emissiveIntensity: old.emissiveIntensity })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uDark = DARK
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 feel;\nvarying vec2 vFeel;\nvarying vec3 vLocal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal = position;\nvFeel = feel;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec2 vFeel;\nvarying vec3 vLocal;\nuniform float uDark;\n${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float paint = noise3(vLocal * 8.) * .6 + noise3(vLocal * 34.) * .4;
        diffuseColor.rgb *= 1. + (paint - .5) * max(0., vFeel.x);`)
      .replace('#include <opaque_fragment>', `
        outgoingLight += diffuseColor.rgb * pow(1. - saturate(dot(normalize(vViewPosition), normal)), 3.) * vFeel.y;
        outgoingLight += diffuseColor.rgb * vec3(1.05, .8, .5) * uDark * step(vFeel.x, -.5); // night-lights, see toon()
        #include <opaque_fragment>`)
  }
  material.customProgramCacheKey = () => 'fused toon'
  return material
}
// Chunky parts have their color in every corner already, and all of them use the same paint.
function fuseChunky(parts) {
  const [{ mesh: first }] = parts
  const count = parts.reduce((sum, { mesh }) => sum + mesh.geometry.attributes.position.count, 0)
  const sizes = { position: 3, normal: 3, color: 3, lit: 1 }
  const all = Object.fromEntries(Object.entries(sizes).map(([name, size]) => [name, new Float32Array(count * size)]))
  let v = 0
  for (const { mesh: { geometry }, matrix } of parts) {
    const { attributes: from } = geometry
    turn.getNormalMatrix(matrix)
    for (let i = 0; i < from.position.count; i++) {
      spot.fromBufferAttribute(from.position, i).applyMatrix4(matrix).toArray(all.position, (v + i) * 3)
      spot.fromBufferAttribute(from.normal, i).applyMatrix3(turn).normalize().toArray(all.normal, (v + i) * 3)
    }
    all.color.set(from.color.array, v * 3)
    all.lit.set(from.lit.array, v)
    v += from.position.count
  }
  const geometry = new THREE.BufferGeometry()
  for (const [name, list] of Object.entries(all)) geometry.setAttribute(name, new THREE.BufferAttribute(list, sizes[name]))
  const made = new THREE.Mesh(geometry, first.material)
  made.castShadow = first.castShadow
  made.receiveShadow = first.receiveShadow
  return made
}
function fuse(parts) {
  const [{ mesh: first }] = parts
  if (first.material.userData.chunky) return fuseChunky(parts)
  const count = (name) => parts.reduce((sum, { mesh: { geometry: g } }) => sum + (name === 'index' ? g.index?.count ?? g.attributes.position.count : g.attributes.position.count), 0)
  const [position, normal, color, uv, feel] = [3, 3, 3, 2, 2].map((size) => new Float32Array(count('position') * size))
  const index = new Uint32Array(count('index'))
  let [v, n] = [0, 0]
  for (const { mesh, matrix } of parts) {
    const { attributes: from, index: order } = mesh.geometry
    turn.getNormalMatrix(matrix)
    const touch = mesh.material.isMeshToonMaterial ? mesh.material.customProgramCacheKey().split(' ').slice(1, 3).map(Number) : [0, 0]
    for (let i = 0; i < from.position.count; i++) {
      spot.fromBufferAttribute(from.position, i).applyMatrix4(matrix).toArray(position, (v + i) * 3)
      spot.fromBufferAttribute(from.normal, i).applyMatrix3(turn).normalize().toArray(normal, (v + i) * 3)
      mesh.material.color.toArray(color, (v + i) * 3)
      feel.set(touch, (v + i) * 2)
      if (from.uv) uv.set([from.uv.getX(i), from.uv.getY(i)], (v + i) * 2)
    }
    const corners = order?.count ?? from.position.count
    for (let i = 0; i < corners; i++) index[n + i] = v + (order ? order.getX(i) : i)
    v += from.position.count
    n += corners
  }
  const geometry = new THREE.BufferGeometry()
  for (const [name, list, size] of [['position', position, 3], ['normal', normal, 3], ['color', color, 3], ['uv', uv, 2], ['feel', feel, 2]]) geometry.setAttribute(name, new THREE.BufferAttribute(list, size))
  geometry.setIndex(new THREE.BufferAttribute(index, 1))
  const made = new THREE.Mesh(geometry, paint(first.material))
  made.castShadow = first.castShadow
  made.receiveShadow = first.receiveShadow
  return made
}

// Marks a part that moves on its own, so it's left alone.
export const moving = (part) => {
  part.userData.moves = true
  return part
}
// Marks a group whose insides never move against each other.
export const still = (part) => {
  part.userData.still = true
  return part
}
// Every group keeps its own parts, so whole things can still wobble, swing and squash.
export function melt(root) {
  const kinds = new Map()
  const gather = (node, matrix) => {
    for (const child of [...node.children]) {
      if (child.userData.moves) continue
      child.updateMatrix()
      const at = matrix.clone().multiply(child.matrix)
      if (child.constructor === THREE.Group) child.userData.still || node.userData.still ? (child.userData.still = true, gather(child, at)) : melt(child)
      else if (child.constructor === THREE.Mesh && !child.children.length && at.determinant() > 0) {
        const same = kind(child)
        if (same) kinds.set(same, [...(kinds.get(same) ?? []), { mesh: child, matrix: at }])
      }
    }
  }
  gather(root, place.identity().clone())
  for (const parts of kinds.values()) {
    if (parts.length < 2) continue
    root.add(fuse(parts))
    for (const { mesh } of parts) {
      mesh.removeFromParent()
      mesh.geometry.dispose()
    }
  }
  return root
}
