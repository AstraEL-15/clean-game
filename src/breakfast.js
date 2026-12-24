// The Short Stack: three pancakes on a plate, and they are very excited about it.
import * as THREE from 'three'
import { KITCHEN } from './familyhouse.js'
import { PANCAKES } from './familylines.js'
import { eyes } from './folks.js'
import { Spring, clamp, group, lumpy, mesh, toon } from './look.js'
import { SNACK_TIME } from './snacks.js'

const { table } = KITCHEN
const GRABBED = 0.3
const BITES = [0.62, 0.84, 1.06]
const DONE = 1.3
const [WIDE, HIGH] = [0.185, 0.066]
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
// For the rules. From the bottom up.
export const BREAKFAST = [1, 2, 3].map((i) => ({ id: `pancake ${i}`, kind: 'pancake', food: 0.4, pep: 0.35, breakfast: true }))

// onBite(count): 0, 1 and 2.
export function createBreakfast({ onBite }) {
  const gold = toon(0xf0b356, { grain: 0.4, rim: 0.4 })
  const brown = toon(0xc9782c, { grain: 0.5, rim: 0.3 })
  const butter = toon(0xfff0a0, { rim: 0.7 })
  const syrup = toon(0x8a3f12, { rim: 1 })
  const ink = new THREE.MeshBasicMaterial({ color: 0x5a1238 })
  // How much of it is left after every bite, as a slice of the whole.
  const slices = [1, 0.7, 0.42].map((left) => {
    const angle = Math.PI * 2 * left
    const from = Math.PI / 2 - angle / 2 // the face is always the last to go
    return [lumpy(new THREE.CylinderGeometry(WIDE, WIDE, HIGH * 0.72, 34, 1, false, from - Math.PI / 2, angle), 0.006, 12), new THREE.CylinderGeometry(WIDE * 0.93, WIDE * 0.93, HIGH, 34, 1, false, from - Math.PI / 2, angle)]
  })
  const root = group()
  root.position.set(table.x, table.top + 0.02, table.z)
  const plate = mesh(new THREE.CylinderGeometry(0.26, 0.17, 0.022, 40), toon(0xffffff, { rim: 0.6 }), [0, 0, 0])
  root.add(plate)
  const items = BREAKFAST.map((snack, i) => {
    const [side, face] = slices[0].map((geometry, n) => mesh(geometry, n ? brown : gold))
    const look = eyes(0.034, 0xf0b356, [[-0.05, 0.008, WIDE - 0.004], [0.05, 0.008, WIDE - 0.004]])
    const lips = mesh(new THREE.SphereGeometry(0.017, 14, 10).scale(1.5, 1, 0.4), ink, [0, -0.014, WIDE + 0.002], [0, 0, 0], { cast: false })
    const top = i === 2 ? [
      mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.012, 30), syrup, [0, HIGH / 2 + 0.004, 0]),
      ...[[0.4, 0.05], [1.9, 0.075], [3.6, 0.04], [5, 0.065]].map(([a, long]) => mesh(new THREE.CapsuleGeometry(0.017, long, 6, 12), syrup, [Math.sin(a) * (WIDE + 0.004), HIGH / 2 - long * 0.45, Math.cos(a) * (WIDE + 0.004)])),
      mesh(new THREE.BoxGeometry(0.075, 0.034, 0.075), butter, [0.02, HIGH / 2 + 0.026, -0.03], [0, 0.5, 0]),
    ] : []
    const body = group(side, face, ...look, lips, ...top)
    root.add(body)
    return { ...snack, body, side, face, look, lips, top, home: V((i % 2 ? 0.012 : -0.01), 0.045 + i * HIGH, i === 1 ? 0.012 : -0.006), turn: 0.78 + [0.12, -0.16, 0.05][i], squash: new Spring(1, 230, 9), phase: i * 2.1, t: -1, bites: 0, eaten: false }
  })
  const there = (item) => !item.eaten && item.t < 0
  const topmost = () => items.findLast(there)
  const center = V()
  const spot = V()
  const turn = new THREE.Euler(0, 0, 0, 'YXZ')
  let time = 0
  let opened = 0
  return {
    root, items,
    top: V(table.x, table.top + 0.85, table.z),
    pokeable: {
      who: PANCAKES, radius: 0.24,
      get gone() { return !topmost() },
      get center() { return center.set(table.x, table.top + 0.02 + (topmost()?.home.y ?? 0) * 0.6 + 0.03, table.z) },
      react(world) {
        for (const item of items.filter(there)) {
          item.squash.speed = -5
          item.look.forEach((eye) => eye.kick(4 - Math.random() * 8, 7))
        }
        world.sound.pop()
      },
    },
    set talking(open) { opened = open },
    aim(ray) {
      const item = topmost()
      if (!item) return null
      spot.copy(root.position).add(item.home)
      const along = spot.clone().sub(ray.origin).dot(ray.direction)
      return along > 0 && along < 2.6 && ray.distanceToPoint(spot) < 0.24 ? item : null
    },
    get busy() { return items.some((item) => item.t >= 0 && item.t < SNACK_TIME) },
    eat(id) {
      const item = items.find((each) => each.id === id)
      Object.assign(item, { t: 0 })
      item.squash.speed = 5
      return item
    },
    handSpot: (item, mouth) => (item.t < GRABBED + 0.03 ? spot.copy(root.position).add(item.home) : mouth),
    restock(left) {
      for (const item of items) {
        Object.assign(item, { t: -1, bites: 0, eaten: !left.includes(item.id) })
        slices[0].forEach((geometry, n) => ([item.side, item.face][n].geometry = geometry))
        item.top.forEach((part) => (part.visible = true))
        item.squash.value = 0.3
      }
    },
    update(dt, { hand, yaw, lookAt, eager, calm }) {
      time += dt
      const last = topmost()
      for (const item of items) {
        const { body, home, look, squash, phase } = item
        const before = item.t
        if (item.t >= 0) item.t += dt
        body.visible = !item.eaten
        if (item.eaten) continue
        const { t } = item
        BITES.forEach((moment, i) => {
          if (before < 0 || before >= moment || t < moment) return
          item.bites = i + 1
          squash.speed = -3
          if (i < 2) slices[i + 1].forEach((geometry, n) => ([item.side, item.face][n].geometry = geometry))
          item.top.forEach((part) => (part.visible = false))
          onBite(i)
        })
        if (item.bites === 3 || t > DONE) {
          item.eaten = true
          continue
        }
        if (t < GRABBED) {
          // They can hardly wait.
          const hop = eager && !calm ? Math.max(0, Math.sin(time * 5.2 + phase)) * 0.035 * (items.indexOf(item) + 1) : 0
          body.position.set(home.x, home.y + hop, home.z)
          body.rotation.set(0, item.turn + (calm ? 0 : Math.sin(time * 1.4 + phase) * 0.07), 0)
        } else {
          root.worldToLocal(body.position.copy(hand))
          body.position.y += 0.03 + Math.sin(clamp((t - GRABBED) / 0.2) * Math.PI) * 0.03
          body.quaternion.setFromEuler(turn.set(1.05, yaw, 0.1))
        }
        const tall = clamp(squash.update(dt), 0.4, 1.5)
        body.scale.set(1 + (1 - tall) * 0.4, tall, 1 + (1 - tall) * 0.4)
        item.lips.scale.y = 0.35 + (item === last ? opened : opened * 0.4) * 1.1
        for (const eye of look) {
          eye.happy = eager && Math.sin(time * 1.3 + phase) > 0.3
          eye.update(dt, lookAt)
        }
      }
    },
  }
}
