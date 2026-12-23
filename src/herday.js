// What Ms. Germaphobe looks like while she gets on with her day. When and where is decided in life.js.
import * as THREE from 'three'
import { eyes } from './folks.js'
import { COLORS, box, clamp, ease, group, lumpy, mesh, mix, smooth, toon } from './look.js'
import { bananaSkin } from './snacks.js'

const PI = Math.PI
const HURRY = 1.15 // meters per second that count as rolling for real
const [LEFT, RIGHT] = [0, 1]

// --- What she holds. Her hand is at the middle of each, and forward is +z. ---

const steel = toon(0xcfd9f2, { rim: 0.9 })
const wood = toon(0xd99a5b, { rim: 0.4 })
const pink = toon(COLORS.pink, { rim: 0.6 })
const white = toon(0xffffff, { rim: 0.6 })

function magnifier() {
  const glass = new THREE.MeshBasicMaterial({ color: 0xbff4ff, transparent: true, opacity: 0.25, depthWrite: false })
  return group(
    mesh(new THREE.TorusGeometry(0.15, 0.017, 12, 40), pink, [0, 0.24, 0]),
    mesh(new THREE.CircleGeometry(0.148, 32), glass, [0, 0.24, 0], [0, 0, 0], { cast: false, receive: false }),
    mesh(new THREE.CapsuleGeometry(0.02, 0.13, 6, 12), pink, [0, 0.01, 0]),
  )
}
// Tongs with, or without, somebody in them.
function tongs() {
  const half = (side) => {
    const arm = group(
      mesh(box(0.034, 0.02, 0.5, 0.009), steel, [0, 0, 0.27]),
      mesh(new THREE.SphereGeometry(0.036, 14, 10).scale(0.5, 1, 1.25), pink, [-side * 0.006, 0, 0.53]),
    )
    arm.position.x = side * 0.016
    return arm
  }
  const arms = [half(-1), half(1)]
  const hinge = mesh(new THREE.SphereGeometry(0.03, 16, 12), pink)
  const look = eyes(0.04, 0xe0a91f, [[-0.028, 0.055, 0.048], [0.046, 0.055, 0.048]])
  const banano = group(
    mesh(bananaSkin(), toon(0xffd93b, { rim: 0.5 }), [0, -0.15, 0]),
    mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.045, 10), toon(0x7a4a1e), [0.022, 0.17, 0], [0, 0, 0.7]),
    mesh(box(0.105, 0.058, 0.05, 0.022), toon(0xbfeaf5, { rim: 0.4 }), [0.02, -0.01, 0.036]),
    ...look,
  )
  banano.position.set(0, 0.02, 0.56)
  banano.rotation.y = PI // he looks at her. There's nothing else he can do.
  const made = group(...arms, hinge, banano)
  made.userData = { arms, banano, look }
  return made
}
const brush = () => group(
  mesh(new THREE.CapsuleGeometry(0.017, 0.1, 6, 12), pink, [0, -0.02, 0]),
  mesh(box(0.05, 0.1, 0.034, 0.012), pink, [0, 0.1, 0]),
  mesh(box(0.042, 0.09, 0.04, 0.006, 0.004), white, [0, 0.1, 0.034]),
)
function pot() {
  const red = toon(0xff5a4d, { rim: 0.6 })
  const soup = toon(0x9fe8f2, { rim: 0.3 })
  return group(
    mesh(new THREE.CylinderGeometry(0.15, 0.125, 0.15, 30, 1, true), toon(0xff5a4d, { rim: 0.6, side: THREE.DoubleSide }), [0, 0.02, 0.08]),
    mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.02, 30), red, [0, -0.05, 0.08]),
    mesh(new THREE.TorusGeometry(0.15, 0.012, 8, 34).rotateX(PI / 2), white, [0, 0.095, 0.08]),
    mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.01, 30), soup, [0, 0.06, 0.08], [0, 0, 0], { cast: false }),
    // Two ice cubes. It's a cold soup.
    ...[[-0.04, 0.1, 0.5], [0.05, 0.04, 1.2]].map(([x, z, turn]) => mesh(box(0.05, 0.05, 0.05, 0.012), toon(0xe8fbff, { rim: 0.9 }), [x, 0.075, z], [0.2, turn, 0.1], { cast: false })),
  )
}
const spoon = () => group(
  mesh(new THREE.CapsuleGeometry(0.014, 0.24, 6, 12), wood, [0, -0.06, 0]),
  mesh(new THREE.SphereGeometry(0.036, 18, 12).scale(1, 1.3, 0.5), wood, [0, -0.21, 0]),
)
const soapBar = () => group(mesh(box(0.15, 0.09, 0.05, 0.03, 0.004), toon(0xff9ec4, { rim: 0.7 }), [0, 0.03, 0.05]), mesh(new THREE.CapsuleGeometry(0.008, 0.05, 4, 8).rotateZ(PI / 2), toon(0xe0709d), [0, 0.03, 0.079], [0, 0, 0], { cast: false }))
const cloth = () => mesh(lumpy(box(0.17, 0.15, 0.03, 0.014), 0.018, 20), toon(0xffd21f, { rim: 0.4 }), [0, 0.05, 0.045])
const suds = () => group(...[[0, 0.03, 0.05, 0.052], [0.05, 0, 0.04, 0.036], [-0.045, 0.01, 0.035, 0.04], [0.02, 0.075, 0.03, 0.032], [-0.02, -0.045, 0.035, 0.03]].map(([x, y, z, size]) => mesh(new THREE.SphereGeometry(size, 14, 10), white, [x, y, z], [0, 0, 0], { cast: false })))
// A letter for somebody asleep.
export const zed = () => group(
  mesh(box(0.15, 0.034, 0.03, 0.012), white, [0, 0.07, 0]),
  mesh(box(0.17, 0.034, 0.03, 0.012), white, [0, 0, 0], [0, 0, 0.86]),
  mesh(box(0.15, 0.034, 0.03, 0.012), white, [0, -0.07, 0]),
)

// --- What she does with it ---

// her: from createGermaphobe(). life: from createLife(). use: { [habit]: what in the house she needs for it }.
export function createHerDay(her, life, { house, habits, use, world }) {
  const PROPS = {
    count: { [RIGHT]: magnifier() },
    platter: { [RIGHT]: tongs(), [LEFT]: brush() },
    fridge: { [RIGHT]: tongs(), [LEFT]: brush() },
    cook: { [LEFT]: pot(), [RIGHT]: spoon() },
    soap: { [LEFT]: soapBar(), [RIGHT]: brush() },
    mirror: { [RIGHT]: cloth() },
    wash: { [LEFT]: suds(), [RIGHT]: suds() },
  }
  const letters = [0, 1, 2].map(zed)
  for (const held of Object.values(PROPS)) for (const [hand, prop] of Object.entries(held)) her.hands[hand].add(prop)
  her.root.add(...letters)

  const act = { left: new THREE.Vector3(), right: new THREE.Vector3(), leftTurn: new THREE.Euler(), rightTurn: new THREE.Euler(), look: null, sleepy: 0, bigEye: 1, spin: 0, nod: 0 }
  const lookAt = new THREE.Vector3()
  const look = (x, y, z) => (act.look = her.root.localToWorld(lookAt.set(x, y, z)))
  let rolled = 0 // meters
  let yaw = life.yaw
  let lean = 0
  let thin = 1
  let high = 0 // how much further up than the floor she floats, for a habit up there
  const drift = new THREE.Vector3()
  let leap = 0 // how high she jumps to get up there
  let dared = false
  let next = 0 // seconds until the next noise
  let last = null

  // Out, and back in again. s: seconds into it.
  const out = (s) => smooth(0.5, 1.5, s) * (1 - smooth(1.9, 2.8, s))
  const each = (seconds, noise, loud, dt) => {
    if ((next -= dt) > 0) return
    next = seconds * (0.8 + Math.random() * 0.4)
    if (loud) noise()
  }

  // Goes and gets a Banano, gives him a good scrub and puts him back.
  function fetch(id, high, far, t, dt, loud) {
    const { arms, banano, look: gaze } = PROPS[id][RIGHT].userData
    const { spent, left } = life
    const reach = Math.max(out(spent), out(left)) * (life.there ? 1 : 0)
    const has = spent > 1.7 && left > 1.7
    const scrub = has && reach < 0.1 && !life.chatting
    act.right.set(mix(0.13, 0.05, reach), mix(-0.19, high, reach), mix(0.2, far, reach))
    act.rightTurn.set(mix(-0.28, 0, reach), mix(0.12, 0, reach), 0)
    act.left.set(-0.15 + (scrub ? Math.sin(t * 15) * 0.045 : 0), -0.05 + (scrub ? Math.cos(t * 7) * 0.05 : 0), 0.46)
    act.leftTurn.set(0.1, 0.9, -0.5)
    const wide = has ? 0.075 : 0.02 + 0.2 * smooth(0.2, 0.8, reach)
    arms.forEach((arm, i) => (arm.rotation.y = (i ? 1 : -1) * wide))
    if (banano.visible !== has) {
      banano.visible = has
      if (loud) (has ? world.sound.squeaky() : world.sound.pop())
      use[id].missing?.(has)
      gaze.forEach((eye) => eye.kick(6, 5))
    }
    use[id].open?.(Math.min(spent, left) < 2.6 && life.there)
    banano.rotation.z = scrub && !world.calm ? Math.sin(t * 15) * 0.16 : 0
    gaze.forEach((eye) => eye.update(dt, scrub ? her.center : world.lookAt))
    if (scrub) each(1.3, () => world.sound.squeaky(), loud, dt)
    look(0.06, mix(-0.12, high, reach), mix(0.7, far + 0.5, reach))
  }
  const DOES = {
    // One finger. From a safe distance.
    edge(t, dt, loud) {
      const s = life.spent % 5
      const dare = smooth(0.5, 3.2, s) * (1 - smooth(3.4, 3.6, s))
      act.right.set(mix(0.13, 0.06, dare), mix(-0.1, -0.22, dare), mix(0.26, 0.66, dare))
      act.rightTurn.set(mix(-0.1, 1.5, dare), 0, 0)
      act.left.set(-0.12, 0.13, 0.36) // over one eye
      act.leftTurn.set(0, 0.2, -0.9)
      act.nod = 0.12
      look(0.05, -0.35, 1.3)
      if (s > 3.4 && !dared) {
        dared = true
        if (loud) world.sound.eek()
        her.shiver()
      }
      if (s < 1) dared = false
    },
    // You missed a spot. And there. And THERE.
    lawn(t) {
      const point = Math.floor(t / 1.6) % 3
      act.right.set(0.2 - point * 0.13, 0.08 + Math.sin(t * 9) * 0.03, 0.56)
      act.rightTurn.set(0.9, 0.3 - point * 0.3, 0)
      act.left.set(-0.13, -0.2, 0.24)
      act.leftTurn.set(0, 0.4, -0.6)
      look(0.5 - point * 0.5, -0.4, 1.6)
    },
    // Not a drop on her.
    swim(t, dt, loud) {
      const stroke = world.calm ? 0.8 : t * 2.1
      act.left.set(-0.3, 0.1 + Math.sin(stroke) * 0.26, Math.cos(stroke) * 0.26)
      act.right.set(0.3, 0.1 + Math.sin(stroke + PI) * 0.26, Math.cos(stroke + PI) * 0.26)
      act.leftTurn.set(-Math.cos(stroke) * 0.9, 0, 0.3)
      act.rightTurn.set(Math.cos(stroke) * 0.9, 0, -0.3)
      act.spin = world.calm || life.chatting ? 0 : Math.sin(life.spent * 0.35) * 1.1
      act.look = null
      each(1.5, () => world.sound.trickle(0.3), loud && high > 0.8, dt)
    },
    count(t, dt, loud) {
      const sweep = Math.sin(t * 0.9) * 0.05
      act.right.set(0.13 + sweep, -0.07 + Math.sin(t * 1.7) * 0.02, 0.45)
      act.rightTurn.set(0.05, 0, 0.12)
      act.left.set(-0.24, -0.02 + (Math.floor(t * 2.2) % 2) * 0.05, 0.36) // one, two, three...
      act.leftTurn.set(-0.1, 0, 0.35)
      act.bigEye = 1.5
      look(sweep * 9, -0.45, 1.4)
      each(1.9, () => world.sound.tick(), loud, dt)
    },
    platter: (t, dt, loud) => fetch('platter', 0.17, 0.66, t, dt, loud),
    fridge: (t, dt, loud) => fetch('fridge', 0.2, 0.5, t, dt, loud),
    cook(t, dt, loud) {
      const sip = smooth(6, 6.7, life.spent % 9) * (1 - smooth(7.6, 8.2, life.spent % 9))
      const stir = world.calm ? 0 : t * 4.4
      act.left.set(-0.07, -0.25, 0.32)
      act.leftTurn.set(0, 0.35, 0)
      act.right.set(mix(0.02 + Math.cos(stir) * 0.05, 0.07, sip), mix(0.09, 0.24, sip), mix(0.4 + Math.sin(stir) * 0.05, 0.47, sip))
      act.rightTurn.set(mix(0.1, 1.25, sip), 0, mix(Math.cos(stir) * 0.2, 0, sip))
      look(0, -0.3 + sip * 0.4, 0.75)
      each(3.2, () => world.sound.trickle(0.4), loud, dt)
    },
    soap(t, dt, loud) {
      const rub = world.calm ? 0 : Math.sin(t * 13) * 0.06
      act.left.set(-0.07, -0.13, 0.42)
      act.leftTurn.set(0, 0.5, 0)
      act.right.set(0.06 + rub, -0.12 + Math.sin(t * 3) * 0.02, 0.5)
      act.rightTurn.set(0, PI + 0.4, 0.7)
      look(0, -0.2, 0.9)
      if (life.spent > 4 && life.spent - dt <= 4 && loud) use.soap.rinse()
      each(0.9, () => (world.sound.squeaky(), world.particles.bubbles(her.root.localToWorld(new THREE.Vector3(0, -0.05, 0.5)), 2, 0.3)), loud, dt)
    },
    mist(t, dt, loud) {
      act.left.set(-0.36, 0.26 + Math.sin(t * 5) * 0.03, 0.05)
      act.right.set(0.36, 0.26 + Math.cos(t * 5) * 0.03, 0.05)
      act.leftTurn.set(0, 0, 0.5)
      act.rightTurn.set(0, 0, -0.5)
      act.spin = world.calm ? 0 : life.spent * 1.7
      act.look = null
      each(2.4, () => use.mist.spray(), loud, dt)
    },
    brave(t, dt, loud) {
      // Closer... closer... NO.
      const s = life.spent % 4.4
      const dare = smooth(0.4, 3, s) * (1 - smooth(3.1, 3.25, s))
      const shiver = world.calm ? 0 : Math.sin(t * 34) * 0.012 * dare
      act.right.set(mix(0.12, 0.05, dare) + shiver, mix(-0.18, 0.2, dare), mix(0.24, 0.62, dare))
      act.rightTurn.set(mix(-0.1, 0.9, dare), 0, 0)
      act.left.set(-0.09, 0.02 + shiver, 0.33)
      act.leftTurn.set(-0.2, 0.3, -0.6)
      look(0.05, 0.25, 1.4)
      if (s > 3.1 && !dared) {
        dared = true
        if (loud) world.sound.eek()
        her.shiver()
      }
      if (s < 1) dared = false
    },
    nap(t, dt, loud) {
      act.left.set(-0.1, -0.2, 0.2)
      act.right.set(0.1, -0.22, 0.22)
      act.leftTurn.set(0, 0.3, -1.1)
      act.rightTurn.set(0, -0.3, 1.1)
      act.sleepy = life.chatting ? 0.3 : 1
      act.nod = life.chatting ? 0 : 0.24
      act.look = null
      each(2.6, () => world.sound.snore(), loud && !life.chatting, dt)
    },
    mirror(t) {
      const wave = Math.sin(t * 6)
      act.right.set(0.27 + wave * 0.07, 0.2, 0.34)
      act.rightTurn.set(0, 0, -wave * 0.5)
      act.left.set(-0.1, -0.2, 0.27)
      act.leftTurn.set(-0.15, 0.25, -0.2)
      look(Math.sin(t * 0.7) * 0.3, 0.2, 2)
    },
    wash(t, dt, loud) {
      const rub = world.calm ? 0 : t * 9
      act.left.set(-0.045 + Math.sin(rub) * 0.025, -0.06 + Math.cos(rub) * 0.03, 0.44)
      act.right.set(0.045 - Math.sin(rub) * 0.025, -0.06 - Math.cos(rub) * 0.03, 0.45)
      act.leftTurn.set(0, 1.1, -0.4)
      act.rightTurn.set(0, -1.1, 0.4)
      look(0, -0.15, 0.8)
      each(2.2, () => (use.wash.run(), world.particles.bubbles(her.root.localToWorld(new THREE.Vector3(0, 0, 0.5)), 3, 0.4)), loud, dt)
    },
  }
  const show = (id) => {
    for (const [habit, held] of Object.entries(PROPS)) for (const prop of Object.values(held)) prop.visible = habit === id
    if (last && last !== id) {
      const { banano } = PROPS[last]?.[RIGHT]?.userData ?? {}
      if (banano) banano.visible = false
      use[last]?.missing?.(false)
      use[last]?.open?.(false)
    }
    last = id
    next = 0.6
    dared = false
  }
  show(null)
  // Everything into the picture once, so nothing has to be made ready later on.
  const showAll = () => {
    her.root.visible = true
    for (const held of Object.values(PROPS)) for (const prop of Object.values(held)) prop.visible = true
    letters.forEach((letter) => (letter.visible = true))
    last = 'everything'
  }

  return {
    showAll,
    // Drops everything, because something bigger came up.
    rest() {
      if (last) show(null)
      letters.forEach((letter) => (letter.visible = false))
    },
    // Puts her where she is now, without the way there.
    jump() {
      yaw = life.yaw
      const { perch } = habits.find(({ id }) => id === life.doing)
      high = perch && life.there ? 1 : 0
      lean = 0
      thin = 1
      drift.set(0, 0, 0)
    },
    // Which rooms you could see her in.
    rooms() {
      const { x, y, z } = life.at
      return [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]].map(([dx, dz]) => house.roomAt(x + dx, z + dz, y)).filter(Boolean)
    },
    // loud: he's close enough to hear it. busy: she needs her hands for something better.
    update(dt, t, { loud, busy: elsewhere = false }) {
      const { at, speed, lift } = life
      const habit = habits.find(({ id }) => id === life.doing)
      const id = life.arrived && life.there && !elsewhere ? habit.id : null
      if (id !== last) show(id)

      // --- Where she is ---
      yaw += Math.atan2(Math.sin(life.yaw - yaw), Math.cos(life.yaw - yaw)) * (1 - Math.exp(-(speed ? 7 : 5) * dt))
      rolled += speed * dt
      const { x, y, z } = at
      const slope = house.ground(x + Math.sin(yaw) * 0.3, z + Math.cos(yaw) * 0.3, y) - y
      const stairs = Math.abs(slope) > 0.03 && speed > 0
      high = ease(high, id && habit.perch ? 1 : 0, 2.2, dt)
      if (habit.perch) leap = habit.leap ?? 0
      if (habit.perch) drift.set(habit.perch[0] - habit.at[0], habit.perch[1] - (habit.floor ?? 0), habit.perch[2] - habit.at[1])
      const hop = world.calm ? 0 : stairs ? Math.abs(Math.sin((rolled * PI) / 0.32)) * 0.11 : Math.abs(Math.sin(rolled * 2.6)) * 0.018 * Math.min(1, speed)
      if (stairs && Math.floor(rolled / 0.32) !== Math.floor((rolled - speed * dt) / 0.32)) {
        her.bump(1.1)
        if (loud) world.sound.boing()
      }
      her.root.position.set(x + drift.x * high, y + 0.76 + lift + hop + drift.y * high + leap * Math.sin(high * PI) + (leap && !world.calm ? Math.sin(t * 1.6) * 0.03 * high : 0), z + drift.z * high)
      her.root.rotation.y = yaw + (world.calm ? 0 : act.spin)
      // As thin as she has to be, and as tall as that makes her.
      thin = ease(thin, clamp((life.room + 0.06) / 0.72, 0.62, 1), 7, dt)
      lean = ease(lean, world.calm ? 0 : clamp(speed / HURRY, 0, 1) * 0.2, 6, dt)
      her.shape(thin, lean)

      // --- What her hands do ---
      act.look = null
      act.sleepy = act.nod = act.spin = 0
      act.bigEye = 1
      let busy = act
      if (lift > 0.12) {
        // Whoa, whoa, whoa.
        act.left.set(-0.4, 0.2 + Math.sin(t * 13) * 0.09, 0.08)
        act.right.set(0.4, 0.2 - Math.sin(t * 13) * 0.09, 0.08)
        act.leftTurn.set(0, 0, 0.9)
        act.rightTurn.set(0, 0, -0.9)
      } else if (id) DOES[id](t, dt, loud)
      else if (speed > 0.05) {
        // Like a hamster in a ball. A very clean hamster.
        const paw = rolled * 6.5
        const pat = world.calm ? 0 : 1
        act.left.set(-0.16, -0.08 + Math.sin(paw) * 0.13 * pat, 0.52 + Math.cos(paw) * 0.05 * pat)
        act.right.set(0.16, -0.08 - Math.sin(paw) * 0.13 * pat, 0.52 - Math.cos(paw) * 0.05 * pat)
        act.leftTurn.set(-0.45, 0.25, -0.1)
        act.rightTurn.set(-0.45, -0.25, 0.1)
        look(0, 0, 3)
      } else busy = null
      if (life.chatting) act.look = null // she looks at him
      her.act(busy)

      const asleep = id === 'nap' && !life.chatting
      letters.forEach((letter, i) => {
        const up = (t * 0.32 + i / 3) % 1
        letter.visible = asleep && loud
        letter.position.set(0.32 + Math.sin(up * 5 + i) * 0.09, 0.55 + up * 0.75, 0.25)
        letter.rotation.z = Math.sin(up * 6) * 0.25
        letter.scale.setScalar(Math.sin(up * PI) * (0.6 + up * 0.7) + 0.001)
      })
    },
  }
}
