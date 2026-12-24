// The strangest present anybody ever gave Clean: a knitted arm. It reaches further, and it waves by itself.
import * as THREE from 'three'
import { ease, group, lumpy, mesh, toon } from './look.js'
import { melt, moving } from './melt.js'

const wool = (color) => toon(color, { grain: 0.85, rim: 0.55 })
const FURTHER = 1.1 // meters

// The arm itself: stripes, a mitten, and one button that looks like it knows something. It stands on 0 and points up.
export function knittedArm() {
  const tones = [0xff6fa5, 0xfff0d2]
  const sleeve = Array.from({ length: 9 }, (_, i) => mesh(lumpy(new THREE.TorusGeometry(0.052 - i * 0.0012, 0.03, 8, 20).rotateX(Math.PI / 2), 0.004, 40), wool(tones[i % 2]), [Math.sin(i * 0.5) * 0.012, 0.03 + i * 0.042, 0]))
  const hand = group(
    mesh(lumpy(new THREE.SphereGeometry(0.085, 18, 14).scale(1, 1.2, 0.6), 0.005, 30), wool(0xff6fa5), [0, 0.09, 0]), mesh(lumpy(new THREE.CapsuleGeometry(0.03, 0.05, 6, 12), 0.003, 40), wool(0xff6fa5), [0.085, 0.07, 0], [0, 0, -0.75]),
    mesh(new THREE.TorusGeometry(0.06, 0.024, 8, 22).rotateX(Math.PI / 2), wool(0x9a72e0), [0, 0, 0]), mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.008, 16).rotateX(Math.PI / 2), toon(0xffcf4d, { rim: 0.8 }), [0, 0.1, 0.055]),
    ...[[-1, -1], [1, 1], [-1, 1], [1, -1]].map(([x, y]) => mesh(new THREE.SphereGeometry(0.004, 6, 5), new THREE.MeshBasicMaterial({ color: 0x2b1745 }), [x * 0.007, 0.1 + y * 0.007, 0.06])),
  )
  hand.position.y = 0.4
  moving(hand)
  melt(hand)
  const root = group(...sleeve, hand)
  melt(root)
  return { root, hand }
}

// It sits on his left shoulder, just out of sight, until there's somebody to wave at.
export function createSpareArm(scene, camera) {
  const { root, hand } = knittedArm()
  const holder = moving(group(root))
  holder.visible = false
  scene.add(holder)
  let on = false
  let up = 0
  let waves = 0
  let next = 14
  return {
    get on() { return on },
    get further() { return on ? FURTHER : 0 },
    wear(now) {
      if (now && !on) waves = 3
      on = now
      if (!on) holder.visible = false
    },
    // cheers: something good just happened. busy: he needs his hands.
    update(dt, { calm, time, cheers, busy }) {
      if (!on) return
      if ((next -= dt) < 0) {
        next = 22 + Math.random() * 26
        if (!busy) waves = 2.6
      }
      if (cheers) waves = Math.max(waves, 0.5)
      waves = Math.max(0, waves - dt)
      up = ease(up, waves > 0 && !busy ? 1 : 0, waves > 0 ? 7 : 4, dt)
      holder.visible = up > 0.01
      if (!holder.visible) return
      holder.position.set(-0.5, -0.86 + up * 0.44, -0.8)
      camera.localToWorld(holder.position)
      holder.quaternion.copy(camera.quaternion)
      root.rotation.z = 0.12 + (calm ? 0 : Math.sin(time * 9) * 0.09 * up)
      hand.rotation.z = calm ? 0.1 : Math.sin(time * 9 - 0.7) * 0.42 * up
    },
  }
}
