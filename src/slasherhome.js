// Mr. Slasher at home. When and where is decided in life.js. He never uses the ropes: he swings.
import * as THREE from 'three'
import { HIS_HABITS, HIS_PATHS, LINES, ROCKER, TREE_HOUSE, VANITY, cabinAt } from './treehouse.js'
import { MR_SLASHER } from './slasherlines.js'
import { box, clamp, group, lumpy, mesh, mix, smooth, toon } from './look.js'
import { createResident } from './resident.js'
import { createSlasher } from './oddfolk.js'
import { moving } from './melt.js'
import { tube } from './slashertree.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const [RIGHT, LEFT] = [0, 1]
const UP = V(0, 1, 0)
const paint = (color, rim = 0.5, grain = 0.3) => toon(color, { rim, grain })
const WALKS = 1.7 // meters a second, to the edge
const TOP = 11.3 // where all ropes hang

const needles = () => group(
  ...[-1, 1].map((side) => mesh(new THREE.CapsuleGeometry(0.009, 0.42, 4, 8), paint(0xe8c493), [0.14 + side * 0.07, 0.07, 0.06], [0.5, 0, side * 0.75])),
  ...Array.from({ length: 9 }, (_, i) => mesh(lumpy(box(0.26, 0.07, 0.045, 0.02, 0, 2), 0.008, 22), paint([0xff6fa5, 0xfff0d2, 0x62d3c2][i % 3], 0.5, 0.8), [0.14, -0.04 - i * 0.062, 0.1 + i * 0.012], [0.1 + i * 0.03, 0, Math.sin(i) * 0.06])),
)
const cup = () => group(mesh(tube(0.034, 0.022, 0.04, 16), paint(0xfff3dc, 0.7)), mesh(new THREE.TorusGeometry(0.014, 0.005, 6, 12), paint(0xfff3dc, 0.7), [0.042, 0, 0]))
const book = () => group(...[-1, 1].map((side) => mesh(box(0.24, 0.02, 0.32, 0.008), paint(0xe0523c, 0.5), [side * 0.115, 0, 0], [0, 0, side * 0.28])), ...[-1, 1].map((side) => mesh(box(0.21, 0.03, 0.29, 0.008), paint(0xfffaf0, 0.3, 0.1), [side * 0.108, 0.02, 0], [0, 0, side * 0.28])))
const comb = () => group(mesh(box(0.1, 0.02, 0.012, 0.004), paint(0xff5f93, 0.7), [0, 0.08, 0.04]), ...Array.from({ length: 6 }, (_, i) => mesh(box(0.006, 0.035, 0.008, 0.002), paint(0xff5f93), [-0.04 + i * 0.016, 0.058, 0.04])))
const beater = () => mesh(tube(0.009, 0.009, 0.2, 7), paint(0xffc93f, 0.9), [0, 0.06, 0.09], [0.9, 0, 0])

// onSwing(): he's about to. where(): where Clean is.
export function createSlasherHome({ world, particles, sound, onSwing }) {
  const body = createSlasher()
  const rope = moving(group(...Array.from({ length: 24 }, (_, i) => mesh(lumpy(tube(0.03, 0.03, 1 / 24, 8), 0.004, 30), paint([0xff6fa5, 0xfff0d2, 0x9a72e0][i % 3], 0.5, 0.7), [0, (i + 0.5) / 24, 0]))))
  rope.visible = false
  let rocks = () => 0
  const resident = createResident({
    who: MR_SLASHER, body, size: 1, house: TREE_HOUSE, habits: HIS_HABITS, paths: HIS_PATHS, middle: 1.1, radius: 0.62, stride: 0.62,
    holds: { rock: { [RIGHT]: needles() }, tea: { [RIGHT]: cup() }, story: { [LEFT]: book() }, comb: { [RIGHT]: comb() }, ting: { [RIGHT]: beater() } },
    snores: () => sound.snore({ pitch: 0.72 }),
    poses: {
      rock(one, s, dt, { t, noise }) {
        const click = world.calm ? 0 : Math.sin(s * 11) * 0.02
        one.body.position.set(0, ROCKER.high + 0.07, -0.87)
        one.body.rotation.x = rocks()
        one.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.25, 0, -0.26))
        one.hands[RIGHT].set(-0.16, 1.32 + click, -0.18)
        one.hands[LEFT].set(0.16, 1.32 - click, -0.18)
        one.look.set(0, 0.9, 0.7).applyAxisAngle(UP, one.rotation.y).add(one.position)
        one.brow = Math.sin(t * 0.7) > 0.8 ? 0.6 : 0
        noise(1.6, () => sound.tick())
      },
      sorry(one, s, dt, { noise }) {
        const nod = Math.max(0, Math.sin(s * 1.5)) ** 4
        one.body.rotation.x = 0.16 + nod * 0.16
        one.hands[RIGHT].set(-0.15, 1.0 + nod * 0.03, 0.68)
        one.hands[LEFT].set(0.15, 1.0 + nod * 0.03, 0.68)
        one.look.set(one.position.x + 0.6, one.position.y + 0.95, one.position.z + 0.5)
        one.lift = 0.7
        noise(5, () => particles.hearts(V(one.position.x + 0.45, one.position.y + 1.3, one.position.z + 0.35), 1))
      },
      // Very gently. They're bats.
      bake(one, s, dt, { noise }) {
        const push = world.calm ? 0 : Math.sin(s * 3.2) * 0.07
        one.body.rotation.x = 0.13
        one.hands[RIGHT].set(-0.36, 1.03, 0.72 + push)
        one.hands[LEFT].set(0.36, 1.03, 0.72 + push)
        one.look.set(one.position.x, one.position.y + 0.95, one.position.z + 0.9)
        noise(2.4, () => sound.fwump())
        if (!world.calm && Math.random() < dt * 1.6) particles.dust(V(one.position.x, one.position.y + 1.05, one.position.z + 0.7), V(0, 0.3, 0), 1)
      },
      tea(one, s, dt, { noise }) {
        const sip = smooth(1.8, 2.8, s % 6) * (1 - smooth(4, 4.6, s % 6))
        one.hands[RIGHT].set(-0.3 + sip * 0.24, 1.05 + sip * 0.58, 0.46 - sip * 0.03)
        one.hands[LEFT].set(0.46, 0.94 + sip * 0.3, 0.6) // that one is holding a saucer nobody can see
        one.sleep = sip > 0.5 ? 0.85 : 0.08
        if (sip > 0.5) noise(5, () => sound.slurp())
      },
      story(one, s, dt, { t, noise }) {
        one.body.position.y -= 0.34 // on his knees, so Keith can see the pictures
        one.body.rotation.x = 0.2
        one.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.24, 0, -0.42))
        one.hands[LEFT].set(0.02, 0.72, 0.52)
        one.hands[RIGHT].set(-0.3 + Math.sin(t * 1.3) * 0.08, 0.86 + Math.max(0, Math.sin(t * 0.8)) * 0.24, 0.44)
        one.look.set(one.position.x - 0.9, one.position.y + (Math.sin(t * 0.6) > 0 ? 0.6 : 0.2), one.position.z)
        one.lift = 0.5
        noise(4.5, () => sound.croon())
      },
      comb(one, s, dt, { noise }) {
        const pull = (s * 0.55) % 1
        one.hands[RIGHT].set(-0.44, mix(1.8, 1.02, smooth(0.1, 0.9, pull)), 0.18 + Math.sin(pull * Math.PI) * 0.14)
        one.hands[LEFT].set(0.4, 0.92, 0.36)
        one.body.rotation.z = -0.07
        one.sleep = 0.25
        one.look.set(VANITY.x, one.position.y + 1.45, VANITY.z)
        noise(3.6, () => sound.swish())
      },
      // He waits. And waits. And then.
      ting(one, s, dt) {
        const at = s % 7
        const hits = at > 6.3 ? Math.sin(((at - 6.3) / 0.7) * Math.PI) : 0
        one.hands[RIGHT].set(-0.12 - 0.12 * (1 - hits), 1.2 + 0.05 * hits, 0.42 + 0.2 * hits)
        one.hands[LEFT].set(0.4, 1.0, 0.3)
        one.sleep = hits ? 0 : 0.35 + 0.35 * smooth(0, 5, at)
        one.lift = hits ? 1 : 0.2
        if (at > 6.6 && at - dt <= 6.6) {
          resident.onTing?.()
          one.kick(2)
        }
      },
      hush(one, s, dt, { t }) {
        const leans = smooth(0, 1, s)
        one.body.rotation.x = 0.17 * leans
        one.hands[RIGHT].set(-0.16, 1.34, 0.44)
        one.hands[LEFT].set(0.16, 1.34, 0.44)
        one.sleep = Math.sin(t * 0.9) > 0.6 ? 0.9 : 0.15
        one.lift = 0.7
      },
    },
  })

  // --- Wheee ---
  let swing = null
  const at = V()
  const was = V()
  const hand = V()
  const hook = V()
  // Says how many seconds it takes.
  function start(from, to) {
    const [a, b] = [cabinAt(from), cabinAt(to)].map((name) => LINES.find(({ id }) => id === name))
    const edge = ({ x, z, high }, out) => V(x - Math.sign(x) * out, high, z)
    const corner = a.x !== b.x && a.z !== b.z ? [V(b.x * 0.78, (a.high + b.high) / 2, a.z)] : []
    const curve = new THREE.CatmullRomCurve3([edge(a, -0.35), edge(a, 0.4), ...corner, edge(b, 0.4), edge(b, -0.35)], false, 'catmullrom', 0.4)
    const [first, last] = [edge(a, -0.35), edge(b, -0.35)]
    const [walk, home] = [Math.hypot(from.x - first.x, from.z - first.z) / WALKS, Math.hypot(to.x - last.x, to.z - last.z) / WALKS]
    swing = { from: from.clone(), to: to.clone(), first, last, curve, walk, home, flies: 1.9 + curve.getLength() * 0.12, t: 0, said: false, yaw: resident.yaw, hook: V((a.x + b.x) * 0.36, TOP, (a.z + b.z) * 0.36) }
    at.copy(from)
    return walk + swing.flies + home
  }
  const pinned = {
    at, get yaw() { return swing.yaw },
    pose(one) {
      const { t, walk, flies } = swing
      const k = (t - walk) / flies
      if (k < 0 || k > 1) return void one.walk((k < 0 ? t : t - flies) * WALKS / 0.62, 1.1)
      // One hand on the rope. The other one says hello.
      one.hands[RIGHT].set(-0.14, 2.02, 0.24)
      one.hands[LEFT].set(0.66, 1.42 + (world.calm ? 0 : Math.sin(t * 9) * 0.08), 0.22)
      one.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.2, 0.05, (i ? -0.3 : 0.24) + Math.sin(k * Math.PI) * 0.25))
      one.body.rotation.x = -0.18 * Math.sin(k * Math.PI)
      one.body.rotation.z = 0.12
      one.sleep = 0.42 // not one bit excited
    },
  }
  function fly(dt) {
    swing.t += dt
    const { t, walk, flies, home, from, to, first, last, curve } = swing
    const k = (t - walk) / flies
    const before = at.clone()
    if (k < 0) at.lerpVectors(from, first, t / walk)
    else if (k < 1) {
      if (!swing.said) {
        swing.said = true
        onSwing()
        sound.whoosh()
        sound.creak()
      }
      const far = smooth(0, 1, k)
      curve.getPointAt(far, at)
      at.y = mix(first.y, last.y, far) + (last.y > first.y ? 0.25 : -0.5) * Math.sin(far * Math.PI) + (first.y < 3 && last.y < 3 ? 0.4 : 0)
    } else at.lerpVectors(last, to, home ? clamp((t - walk - flies) / home) : 1)
    if (Math.hypot(at.x - before.x, at.z - before.z) > 0.002) {
      const goal = Math.atan2(at.x - before.x, at.z - before.z)
      swing.yaw += Math.atan2(Math.sin(goal - swing.yaw), Math.cos(goal - swing.yaw)) * (1 - Math.exp(-7 * dt))
    }
    return t < walk + flies + home
  }
  function hang() {
    const k = swing ? (swing.t - swing.walk) / swing.flies : -1
    rope.visible = k > 0 && k < 1
    if (!rope.visible) return
    body.arms[RIGHT].hand.getWorldPosition(hand)
    rope.position.copy(hand).y -= 0.35
    hook.copy(swing.hook).sub(rope.position)
    rope.scale.set(1, hook.length(), 1)
    rope.quaternion.setFromUnitVectors(UP, hook.normalize())
  }

  const move = resident.update
  const jump = resident.jump
  return Object.defineProperties(resident, Object.getOwnPropertyDescriptors({
    rope,
    set rocks(what) { rocks = what },
    get flying() { return Boolean(swing) },
    get cabin() { return cabinAt(body.position.y > 0.5 ? body.position : resident.life.at) },
    // Comes over, to where he does that. Says how many seconds it takes.
    comesTo(habit) {
      const from = body.position.clone()
      resident.life.settle(habit)
      const { x, y, z } = resident.life.at
      return start(from, V(x, y, z))
    },
    jump() {
      swing = null
      rope.visible = false
      jump()
    },
    update(dt, t, more) {
      if (more.pinned) swing = null
      if (swing) {
        const goes = fly(dt)
        move(dt, t, { ...more, pinned })
        hang()
        if (!goes) swing = null
        return []
      }
      was.set(resident.life.at.x, resident.life.at.y, resident.life.at.z)
      const events = move(dt, t, more)
      const { at: now } = resident.life
      if (!more.pinned && cabinAt(was) !== cabinAt(now) && cabinAt(was) !== 'net' && cabinAt(now) !== 'net') {
        start(was, V(now.x, now.y, now.z))
        body.position.copy(was)
        return []
      }
      hang()
      return events
    },
  }))
}
