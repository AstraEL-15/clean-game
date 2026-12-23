// Loose bits lying on a floor: crumbs, confetti, gravel. They tremble when a vacuum comes near, and then they fly in.
import * as THREE from 'three'
import { clamp, toon } from './look.js'

// kinds: a shape for each, how many there can be, and what color each one is.
// lift: how high above the root they lie. The root's x and z run along the picture, and its y points up.
export function createBits(root, kinds, { width, height }, lift) {
  const heaps = Object.fromEntries(Object.entries(kinds).map(([kind, [geometry, most]]) => {
    const heap = new THREE.InstancedMesh(geometry, toon(0xffffff, { rim: 0.5, grain: 0.3 }), most)
    heap.castShadow = heap.receiveShadow = true
    heap.frustumCulled = false
    root.add(heap)
    return [kind, heap]
  }))
  const matrix = new THREE.Matrix4()
  const turn = new THREE.Quaternion()
  const euler = new THREE.Euler()
  const scale = new THREE.Vector3(1, 1, 1)
  const spot = new THREE.Vector3()
  const paint = new THREE.Color()
  const cellUnder = ({ x, y }, { cols, rows }) => Math.floor((y / height) * rows) * cols + Math.floor((x / width) * cols)
  let bits = []
  function put(bit, position, size, spin = 0) {
    euler.set(spin, bit.turn + spin * 2, bit.kind === 'ring' ? Math.sin(bit.turn * 3) * 0.35 : spin)
    heaps[bit.kind].setMatrixAt(bit.slot, matrix.compose(position, turn.setFromEuler(euler), scale.setScalar(Math.max(0.0001, size))))
    heaps[bit.kind].instanceMatrix.needsUpdate = true
  }

  return {
    onBit: null,
    scatter(list, picture) {
      const used = Object.fromEntries(Object.keys(kinds).map((kind) => [kind, 0]))
      bits = list.filter((bit) => used[bit.kind] < kinds[bit.kind][1]).map((bit) => {
        const slot = used[bit.kind]++
        heaps[bit.kind].setColorAt(slot, paint.setHex(kinds[bit.kind][2](bit, slot)))
        return { ...bit, slot, home: new THREE.Vector3(bit.x - width / 2, lift, bit.y - height / 2), flight: 0, gone: picture.cells[cellUnder(bit, picture)] < 0.3 }
      })
      for (const [kind, heap] of Object.entries(heaps)) {
        heap.count = used[kind]
        if (heap.instanceColor) heap.instanceColor.needsUpdate = true
      }
      for (const bit of bits) put(bit, bit.home, bit.gone ? 0 : bit.size)
    },
    // Looks at the dirt again: nothing under it, nothing to hold on to.
    notice(picture) {
      for (const bit of bits) if (!bit.flight && !bit.gone && picture.cells[cellUnder(bit, picture)] < 0.3) bit.flight = 0.001
    },
    hide() {
      for (const bit of bits) put(bit, bit.home, 0)
    },
    // They pop up just behind a ring that has grown from one size to another.
    grow(before, now) {
      for (const bit of bits) {
        const away = Math.hypot(bit.home.x, bit.home.z)
        if (bit.gone || away > now || (before - away) * 3 >= 1) continue
        const grown = clamp((now - away) * 3)
        put(bit, bit.home, bit.size * grown * (1 + 0.7 * Math.sin(grown * Math.PI)))
      }
    },
    // Whatever is left goes at once.
    sweep() {
      for (const bit of bits) if (!bit.gone && !bit.flight) bit.flight = 0.001
    },
    // mouth: where the vacuum is, seen from the root, or null.
    update(dt, { mouth, calm }) {
      for (const bit of bits) {
        if (bit.gone) continue
        if (bit.flight) {
          bit.flight += dt * 6.5
          const t = Math.min(1, bit.flight)
          spot.copy(bit.home).lerp(mouth ?? bit.home, t * t)
          spot.y += Math.sin(t * Math.PI) * 0.07
          if (t >= 1) {
            bit.gone = true
            put(bit, spot, 0)
            this.onBit?.()
          } else put(bit, spot, bit.size * (1 - 0.6 * t), t * 9)
        } else if (mouth && !calm && Math.hypot(mouth.x - bit.home.x, mouth.z - bit.home.z) < 0.3) {
          // It knows what's coming.
          spot.copy(bit.home)
          spot.y += Math.random() * 0.014
          put(bit, spot, bit.size, Math.random() * 0.4)
        }
      }
    },
  }
}
