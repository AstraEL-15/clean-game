// A lawn that has waited nine years for water. Hundreds of flowers, and one of them is Flora.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { HER_HOUSE, OUTSIDE } from './herhouse.js'
import { clamp, group, lumpy, mesh, toon } from './look.js'
import { melt } from './melt.js'
import { FLORA, POOL_TROUBLE } from './pooltrouble.js'
import { Heap, dice } from './stage.js'

const COUNT = 460
const POPS = 0.55 // seconds from nothing to a flower
const WAVE = 11 // meters per second: how fast it spreads
const PETALS = [0xff5f93, 0xffffff, 0xffc21a, 0xb69af5, 0xff8a5b, 0x7fd0f7, 0xff9ecb]
const HERS = { x: 5.2, z: 5.35 } // by the garden path, where she can say hello first

// Up, a bit too far, and back again.
const pop = (k) => (k >= 1 ? 1 : 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2)

// Everywhere there's grass and nothing else.
function spots() {
  const roll = dice(23)
  const { path, drive, gate } = OUTSIDE
  const { at, size } = POOL_TROUBLE.patches.find(({ mess }) => mess === 'crumbs')
  const taken = [
    ...Object.entries(HER_HOUSE.rooms).filter(([name, { floor = 0 }]) => name !== 'outside' && !floor).map(([, room]) => ({ ...room, more: 0.35 })),
    ...HER_HOUSE.furniture.filter(({ bottom = 0 }) => !bottom).map((solid) => ({ ...solid, more: 0.3 })),
    { minX: 3, maxX: gate.x + 1, minZ: path.z - path.wide / 2, maxZ: path.z + path.wide / 2, more: 0.12 },
    { minX: 3, maxX: gate.x + 1, minZ: drive.z - drive.wide / 2, maxZ: drive.z + drive.wide / 2, more: 0.12 },
    { minX: at[0] - size.width / 2, maxX: at[0] + size.width / 2, minZ: at[2] - size.height / 2, maxZ: at[2] + size.height / 2, more: 0.05 },
    { minX: HERS.x, maxX: HERS.x, minZ: HERS.z, maxZ: HERS.z, more: 0.5 },
  ]
  const found = []
  while (found.length < COUNT) {
    const [x, z] = [roll(OUTSIDE.minX + 0.4, OUTSIDE.maxX - 0.4), roll(OUTSIDE.minZ + 0.4, OUTSIDE.maxZ - 0.4)]
    if (taken.some(({ minX, maxX, minZ, maxZ, more }) => x > minX - more && x < maxX + more && z > minZ - more && z < maxZ + more)) continue
    found.push({ x, z, size: roll(1, 2), turn: roll(0, 6.28), lean: roll(-0.2, 0.2), tip: roll(-0.2, 0.2), petals: PETALS[found.length % PETALS.length], k: 0, wait: null })
  }
  return found
}

export function createFlowers(root) {
  const petal = (i, n, long, wide) => new THREE.SphereGeometry(1, 7, 5).scale(wide, 0.012, long).translate(0, 0, long * 0.95).rotateX(-0.35).rotateY((i / n) * Math.PI * 2)
  const TALL = 0.2
  const heaps = [
    new Heap(COUNT, mergeGeometries([
      new THREE.CylinderGeometry(0.007, 0.01, TALL, 5, 1, true).translate(0, TALL / 2, 0),
      new THREE.SphereGeometry(1, 6, 4).scale(0.022, 0.006, 0.05).translate(0, 0, 0.045).rotateX(-0.5).translate(0, 0.05, 0),
    ]), toon(0x3f9e3a, { rim: 0 }), { cast: false }),
    new Heap(COUNT, mergeGeometries(Array.from({ length: 6 }, (_, i) => petal(i, 6, 0.042, 0.027))).translate(0, TALL, 0), toon(0xffffff, { rim: 0.4 }), { cast: false }),
    new Heap(COUNT, new THREE.SphereGeometry(0.026, 8, 6).scale(1, 0.7, 1).translate(0, TALL + 0.008, 0), toon(0xffd84d, { rim: 0.4 }), { cast: false }),
  ]
  const all = spots()
  const place = (i) => {
    const { x, z, size, turn, lean, tip, k } = all[i]
    for (const heap of heaps) heap.put(i, x, -0.02, z, size * pop(k), [lean, turn, tip])
  }
  all.forEach(({ petals }, i) => {
    place(i)
    heaps[1].tint(i, petals)
  })
  const bed = group(...heaps)
  root.add(bed)

  // --- Flora, who is the size of all the others put together ---
  const garden = createHousehold(root)
  const flora = group()
  {
    const yellow = toon(0xffc21a, { rim: 0.6 })
    const green = toon(0x3f9e3a, { rim: 0.4 })
    const look = eyes(0.05, 0xffa83a, [[-0.052, 0.045, 0.062, -0.1], [0.052, 0.045, 0.062, -0.1]])
    const lips = mouth(0.026, [0, -0.035, 0.078], 0x7a2f12)
    const head = group(
      ...Array.from({ length: 13 }, (_, i) => mesh(new THREE.SphereGeometry(1, 12, 8).scale(0.052, 0.105, 0.02), yellow, [Math.sin((i / 13) * 6.283) * 0.19, Math.cos((i / 13) * 6.283) * 0.19, 0], [0, 0, -(i / 13) * 6.283])),
      mesh(lumpy(new THREE.SphereGeometry(0.138, 24, 16).scale(1, 1, 0.5), 0.003, 40), toon(0xa85f2a, { rim: 0.4 })),
      ...[-0.1, 0.1].map((x) => mesh(new THREE.SphereGeometry(0.02, 10, 8).scale(1, 0.7, 0.4), toon(0xff8a7a), [x, -0.012, 0.058])),
      ...look, lips,
    )
    head.position.set(0, 0.66, 0.03)
    head.rotation.x = -0.18
    const body = group(
      mesh(new THREE.CylinderGeometry(0.02, 0.028, 0.64, 12), green, [0, 0.32, 0]),
      ...[-1, 1].map((side) => mesh(new THREE.SphereGeometry(1, 14, 10).scale(0.15, 0.022, 0.06), green, [side * 0.13, 0.26, 0], [0, 0, side * 0.55])),
      head,
    )
    melt(body)
    body.rotation.y = 2.3
    body.scale.setScalar(1.35)
    flora.position.set(HERS.x, -0.02, HERS.z)
    root.add(flora)
    garden.add({
      who: FLORA, body, look, say: [lips], bounce: 90, center: new THREE.Vector3(HERS.x, 0.86, HERS.z), radius: 0.36,
      onPoke: (world) => world.sound.giggle(520),
      onUpdate: (dt, t, world, talking) => (head.rotation.z = world.calm ? 0 : Math.sin(t * 1.4) * 0.1 + talking * Math.sin(t * 9) * 0.06),
    })
    flora.add(body)
    Object.defineProperty(garden.pokeables[0], 'gone', { get: () => hers.k < 1 })
  }
  const hers = { k: 0, wait: null }
  const grow = (flower, wait) => {
    if (flower.k > 0 || (flower.wait !== null && flower.wait <= wait)) return false
    flower.wait = wait
    return true
  }
  let busy = false
  return {
    pokeables: garden.pokeables,
    talk: garden.talk,
    // Water landed here. Says how many flowers liked that.
    sprinkle(x, z, wide = 0.6) {
      let count = 0
      for (const flower of all) if (Math.hypot(flower.x - x, flower.z - z) < wide && grow(flower, Math.random() * 0.25)) count++
      busy ||= count > 0
      return count
    },
    // All of it, starting here.
    bloom({ x, z }) {
      for (const flower of all) grow(flower, Math.hypot(flower.x - x, flower.z - z) / WAVE + Math.random() * 0.15)
      grow(hers, Math.hypot(HERS.x - x, HERS.z - z) / WAVE + 0.5)
      busy = true
    },
    // The way it is, without waiting for it.
    set(on) {
      for (const flower of [...all, hers]) Object.assign(flower, { k: on ? 1 : 0, wait: null })
      all.forEach((_, i) => place(i))
      bed.visible = flora.visible = on
      flora.scale.setScalar(1)
      busy = false
    },
    showAll: () => (bed.visible = flora.visible = true),
    update(dt, t, world) {
      if (busy) {
        busy = false
        bed.visible = true
        all.forEach((flower, i) => {
          if (flower.wait === null) return
          busy = true
          if ((flower.wait -= dt) > 0) return
          flower.k = clamp(flower.k + dt / POPS)
          if (flower.k === 1) flower.wait = null
          place(i)
        })
        if (hers.wait !== null) {
          busy = true
          if ((hers.wait -= dt) <= 0) hers.k = clamp(hers.k + dt / POPS / 1.6)
          if (hers.k === 1) hers.wait = null
          flora.visible = hers.k > 0
          flora.scale.setScalar(Math.max(0.001, pop(hers.k)))
        }
      }
      if (flora.visible) garden.update(dt, t, world)
    },
  }
}
