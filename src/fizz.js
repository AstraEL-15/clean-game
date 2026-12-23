// What happens when a lemon hugs a box of baking soda.
import * as THREE from 'three'
import { clamp, smooth, toon } from './look.js'
import { Heap, dice } from './stage.js'

const COUNT = 130
const POURS = 2.9 // seconds the foam keeps coming
const STAYS = 1.5 // seconds a bubble lies on the floor before it pops
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

export function createFizz() {
  const foam = new Heap(COUNT, new THREE.SphereGeometry(1, 14, 10), toon(0xffffff, { grain: 0.06, rim: 0.7, emissive: 0x8a7bd8, emissiveIntensity: 0.22 }), { cast: false })
  const roll = dice(41)
  const bubbles = Array.from({ length: COUNT }, (_, i) => {
    const a = roll(0, Math.PI * 2)
    const out = roll(0.35, 1.25)
    return { born: (i / COUNT) ** 0.8 * POURS + roll(0, 0.1), way: V(Math.cos(a) * out, roll(0.9, 2.5), Math.sin(a) * out), size: roll(0.045, 0.13), hue: roll(), stays: STAYS * roll(0.5, 1.4) }
  })
  const paint = new THREE.Color()
  const hide = () => {
    for (let i = 0; i < COUNT; i++) foam.put(i, 0, -9, 0, 0)
    foam.visible = false
  }
  bubbles.forEach((_, i) => foam.tint(i, 0xffffff))
  hide()

  const from = V()
  let floor = 0
  let age = -1
  return {
    root: foam,
    get on() { return age >= 0 },
    // at: where it comes from. ground: where it ends up.
    start(at, ground) {
      from.copy(at)
      floor = ground
      age = 0
      foam.visible = true
    },
    stop() {
      age = -1
      hide()
    },
    showAll: () => (foam.visible = true),
    update(dt, { calm }) {
      if (age < 0) return void (foam.visible = false)
      foam.visible = true
      age += dt
      let left = false
      bubbles.forEach(({ born, way, size, hue, stays }, i) => {
        const t = age - born
        if (t < 0) return void ((left = true), foam.put(i, 0, -9, 0, 0))
        // Up, over, and down onto the floor, where it slides out a little further.
        const high = from.y - floor - size * 0.5
        const lands = (way.y + Math.sqrt(way.y ** 2 + 2 * 5.2 * high)) / 5.2
        const flies = Math.min(t, lands)
        const slides = smooth(0, 1, (t - lands) / 1.1) * 0.22
        const gone = t - lands - stays
        if (gone > 0.25) return void foam.put(i, 0, -9, 0, 0)
        left = true
        const grown = smooth(0, 0.35, t) * (1 + 0.5 * smooth(0, lands, t)) * (gone > 0 ? 1 + gone * 2 : 1) * (gone > 0.12 ? 0 : 1)
        const wobble = calm ? 0 : Math.sin(age * 6 + i) * 0.012
        foam.put(i, from.x + way.x * (flies * 0.62 + slides) + wobble, floor + Math.max(size * 0.5, from.y - floor + way.y * flies - 2.6 * flies ** 2), from.z + way.z * (flies * 0.62 + slides), size * grown)
        // Love is a little bit trippy.
        foam.tint(i, paint.setHSL((hue + (calm ? 0 : age * 0.16)) % 1, 0.85, 0.86))
      })
      if (!left) this.stop()
    },
    // How much foam there is, 0 to 1.
    get much() { return age < 0 ? 0 : clamp(age / 0.8) * (1 - smooth(POURS, POURS + 1.5, age)) },
  }
}
