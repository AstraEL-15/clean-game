// The stairs. Two sisters: one goes up, the other goes down, and they don't discuss it.
import * as THREE from 'three'
import { COLORS, box, group, mesh, toon } from './look.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { FLIGHTNEY, HER_HOUSE, STAIRLENE, STAIRWELL } from './herhouse.js'
import { melt } from './melt.js'
import { cappedLamp, framed, sign } from './sterile.js'
import { porthole, shell, tiles, townView } from './walls.js'

const { minX, maxX, minZ, maxZ, tall, flights: [up, turn, down], railing } = STAIRWELL

export function createStairwell(root, paper) {
  const home = createHousehold(root)
  const add = (...things) => (root.add(...things), things[0])
  const white = toon(0xffffff, { rim: 0.4 })
  const gold = toon(0xffc21a, { rim: 0.8 })
  const middle = (minZ + maxZ) / 2

  add(shell(STAIRWELL, HER_HOUSE.height, {
    house: HER_HOUSE, thin: ['east', 'south'], windows: { west: [{ at: middle, up: 3.3 }] },
    wall: paper, floor: tiles(['#fff8ec', '#ffc9a6'], '#f2ac80'), ceiling: 0xfff8ec, rail: COLORS.teal, post: 0xffe1c4,
  }))
  add(porthole([minX, 3.3, middle], Math.PI / 2, townView(), 0x8fe3cf))
  const { lamp, sway } = cappedLamp(0xff9d7a, 0.7)
  lamp.position.set((minX + maxX) / 2, tall, middle)
  add(lamp)
  const note = add(framed(sign(512, 300, '#fffdf6', '#e0345f', [['HOLD THE RAIL', 74], ['NOT WITH HANDS', 62]]), 0.6, 0.35, 0xffc21a))
  note.position.set(-4.3, 2.35, minZ + 0.04)
  const halfway = add(framed(sign(512, 300, '#e9fffa', '#12707c', [['HALFWAY', 90], ['WASH HANDS NOW', 58]]), 0.6, 0.35, 0xff9d7a))
  halfway.position.set(minX + 0.04, 2.45, middle)
  halfway.rotation.y = Math.PI / 2

  // Every step is one of a kind, but they're all drawn in one go.
  const place = new THREE.Matrix4()
  const none = new THREE.Quaternion()
  function flight({ minX: from, maxX: to, minZ: near, maxZ: far, low, high, rises, steps: count }) {
    const [run, rise, wide, at] = [(to - from) / count, (high - low) / count, far - near, (near + far) / 2]
    const riser = new THREE.InstancedMesh(box(1, 1, 1, 0.02, 0, 1).translate(0, 0.5, 0), toon(0xfff2e0, { rim: 0.2 }), count)
    const carpet = new THREE.InstancedMesh(box(run + 0.05, 0.035, wide * 0.66, 0.016, 0, 1), toon(0x8fe3cf, { rim: 0.4 }), count)
    const nth = (i) => (rises === '+x' ? from + run * (i + 0.5) : to - run * (i + 0.5))
    const hop = (lift) => {
      for (let i = 0; i < count; i++) {
        const top = low + rise * (i + 1) + lift(i)
        riser.setMatrixAt(i, place.compose(new THREE.Vector3(nth(i), 0, at), none, new THREE.Vector3(run + 0.02, top, wide)))
        carpet.setMatrixAt(i, place.compose(new THREE.Vector3(nth(i) + (rises === '+x' ? -0.01 : 0.01), top + 0.004, at), none, new THREE.Vector3(1, 1, 1)))
      }
      riser.instanceMatrix.needsUpdate = carpet.instanceMatrix.needsUpdate = true
    }
    for (const each of [riser, carpet]) {
      each.castShadow = each.receiveShadow = true
      each.frustumCulled = false
    }
    hop(() => 0)
    add(riser, carpet)
    return { hop, count, run, rise, at, nth }
  }

  // A sister: a face across the front of her third and fourth step.
  function sister(who, spec, lid, lipColor) {
    const { hop, count, run, rise, at, nth } = flight(spec)
    const out = spec.rises === '+x' ? -1 : 1 // the way she looks
    const look = eyes(0.1, lid, [[-0.17, rise * 0.5, 0], [0.17, rise * 0.5, 0]])
    const lips = mouth(0.05, [0, -rise * 0.5, run], lipColor, 2.4)
    const face = group(...look, lips)
    face.rotation.y = (out * Math.PI) / 2
    face.position.set(nth(3) + (out * run) / 2 + out * 0.02, spec.low + rise * 3, at)
    let ripple = 99
    home.add({
      who, body: face, look, say: [lips], center: face.position.clone(), radius: 0.42,
      onPoke(world) {
        ripple = 0
        world.sound.rattle()
        world.sound.pop()
      },
      // A wave goes along her, one step at a time.
      onUpdate(dt, t, world) {
        if (ripple > count + 2) return
        ripple += dt * 11
        hop((i) => (world.calm ? 0 : 0.07 * Math.max(0, 1 - Math.abs(ripple - i - 0.5))))
      },
    })
  }
  sister(STAIRLENE, up, 0xfff2e0, 0x7a1240)
  sister(FLIGHTNEY, down, 0xffd6b8, 0x3a1a66)

  // Where you turn around.
  add(
    mesh(box(turn.maxX - turn.minX, turn.high, turn.maxZ - turn.minZ, 0.02), toon(0xfff2e0, { rim: 0.2 }), [(turn.minX + turn.maxX) / 2, turn.high / 2, middle]),
    mesh(box(0.8, 0.03, 1.5, 0.014, 0.004), toon(0xff9d7a, { rim: 0.4 }), [(turn.minX + turn.maxX) / 2, turn.high + 0.012, middle]),
  )

  // The rail between them, wrapped so nobody has to touch it.
  const posts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.016, 0.016, 0.86, 10), white, 18)
  const at = (railing.minZ + railing.maxZ) / 2
  const [long, climb] = [up.maxX - up.minX, up.high - up.low]
  for (let i = 0; i < 9; i++) {
    const share = (i + 0.5) / 9
    posts.setMatrixAt(i, place.makeTranslation(up.maxX - long * share, up.low + climb * share + 0.5, at - 0.05))
    posts.setMatrixAt(i + 9, place.makeTranslation(down.minX + long * share, down.low + climb * share + 0.5, at + 0.05))
  }
  posts.castShadow = true
  posts.frustumCulled = false
  const slant = Math.atan2(climb, long)
  const rail = (side) => mesh(new THREE.CapsuleGeometry(0.036, Math.hypot(long, climb), 6, 14).rotateZ(Math.PI / 2), toon(COLORS.pink, { rim: 0.6 }),
    [(up.minX + up.maxX) / 2, (side < 0 ? up.low : down.low) + climb / 2 + 0.94, at + side * 0.05], [0, 0, side * slant])
  add(posts, rail(-1), rail(1))
  for (const [x, y] of [[up.maxX - 0.05, 0], [up.minX, up.high], [down.maxX - 0.05, down.high]]) {
    add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.05, 18), white, [x, y + 0.52, at]), mesh(new THREE.SphereGeometry(0.085, 22, 16), gold, [x, y + 1.1, at]))
  }

  melt(root)
  const { update } = home
  return { ...home, update(dt, t, world) { update(dt, t, world); sway(t) } }
}
