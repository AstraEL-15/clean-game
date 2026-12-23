// Bendy arms. Everyone in town has them.
import * as THREE from 'three'

// A bendy arm: a tube along a curve, reshaped every frame.
export class NoodleArm extends THREE.Mesh {
  constructor(material, thick = 0.05) {
    const around = 22
    const along = 18
    super(new THREE.CylinderGeometry(1, 1, 1, around, along, true), material)
    this.around = around
    this.thick = thick
    this.along = along
    this.castShadow = true
    this.frustumCulled = false
  }
  stretch(from, bend, to) {
    const p = this.geometry.attributes.position
    const n = this.geometry.attributes.normal
    const center = new THREE.Vector3()
    const ahead = new THREE.Vector3()
    const side = new THREE.Vector3()
    const up = new THREE.Vector3()
    const last = new THREE.Vector3()
    const at = (t, out) =>
      out.set(0, 0, 0).addScaledVector(from, (1 - t) ** 2).addScaledVector(bend, 2 * t * (1 - t)).addScaledVector(to, t * t)
    let i = 0
    for (let row = 0; row <= this.along; row++) {
      const t = row / this.along
      at(t, center)
      at(Math.min(1, t + 0.02), ahead).sub(at(Math.max(0, t - 0.02), side)).normalize()
      // Each ring follows the one before it, so the arm never twists into a crease.
      if (row) side.copy(last).addScaledVector(ahead, -last.dot(ahead)).normalize()
      else side.crossVectors(ahead, Math.abs(ahead.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).normalize()
      last.copy(side)
      up.crossVectors(side, ahead)
      const thick = this.thick * (1 - 0.24 * Math.sin(t * Math.PI))
      for (let k = 0; k <= this.around; k++) {
        const a = (k / this.around) * Math.PI * 2
        const nx = side.x * Math.cos(a) + up.x * Math.sin(a)
        const ny = side.y * Math.cos(a) + up.y * Math.sin(a)
        const nz = side.z * Math.cos(a) + up.z * Math.sin(a)
        p.setXYZ(i, center.x + nx * thick, center.y + ny * thick, center.z + nz * thick)
        n.setXYZ(i, nx, ny, nz)
        i++
      }
    }
    p.needsUpdate = n.needsUpdate = true
  }
}
