// The letter that comes out of somebody asleep. It's always the same one.
import * as THREE from 'three'
import { box, group, mesh, toon } from './look.js'

const white = toon(0xffffff, { rim: 0.6 })
export const zed = () => group(
  mesh(box(0.15, 0.034, 0.03, 0.012), white, [0, 0.07, 0]),
  mesh(box(0.17, 0.034, 0.03, 0.012), white, [0, 0, 0], [0, 0, 0.86]),
  mesh(box(0.15, 0.034, 0.03, 0.012), white, [0, -0.07, 0]),
)

// Three of them, on their way up. size: how big whoever it is snores.
export function createSnooze(size = 1) {
  const letters = [0, 1, 2].map(zed)
  const root = group(...letters)
  return {
    root,
    showAll: () => letters.forEach((letter) => (letter.visible = true)),
    // at: where they come out, in the world. on: whether anybody is asleep there.
    update(t, { at, on, camera }) {
      letters.forEach((letter, i) => {
        const up = (t * 0.32 + i / 3) % 1
        letter.visible = on
        if (!on) return
        letter.position.set(at.x + (0.1 + Math.sin(up * 5 + i) * 0.1) * size, at.y + up * 0.8 * size, at.z)
        letter.quaternion.copy(camera.quaternion)
        letter.scale.setScalar(Math.sin(up * Math.PI) * (0.6 + up * 0.7) * size + 0.001)
      })
    },
  }
}
