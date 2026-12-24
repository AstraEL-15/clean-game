// Lemom and Soda Pop at home: what it looks like while they get on with their day, and what happens when they bump into each other.
import * as THREE from 'three'
import { createLemom, createSodaPop } from './cast.js'
import { BEDROOM, FAMILY_HOUSE, HER_WAY, KITCHEN, LEMOM_HABITS, SODA_HABITS, WELCOME } from './familyhouse.js'
import { LEMOM, SODA_POP } from './familylines.js'
import { createFizz } from './fizz.js'
import { createSnooze } from './snooze.js'
import { HUG, createHugs } from './homes.js'
import { createLife } from './life.js'
import { box, ease, group, lumpy, mesh, mix, painting, smooth, toon } from './look.js'
import { createPaths } from './paths.js'
import { lettering } from './cardboard.js'

const PI = Math.PI
const SIZE = 1.45 // grown-ups
const STRIDE = 0.46 // meters per step
const [RIGHT, LEFT] = [0, 1] // they face +z, so their right hand is the one at -x
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const UP = V(0, 1, 0)
const flat = { cast: false, receive: false }

// --- What they hold. The hand is in the middle, forward is +z. ---

const napkins = () => group(...[0, 1, 2, 3].map((i) => mesh(box(0.17, 0.012, 0.17, 0.005), toon([0xffffff, 0xff8fb5, 0xffffff, 0x7fd9f5][i], { rim: 0.4 }), [0, 0.06 + i * 0.014, 0.05], [0, i * 0.12, 0])))
const cloth = (color) => mesh(lumpy(box(0.26, 0.2, 0.025, 0.012), 0.02, 14), toon(color, { rim: 0.4 }), [0, -0.05, 0.05])
const featherDuster = () => group(
  mesh(new THREE.CapsuleGeometry(0.013, 0.24, 5, 10), toon(0xd99a5b), [0, 0.1, 0.02]),
  ...[0, 1, 2, 3, 4, 5].map((i) => mesh(lumpy(new THREE.SphereGeometry(0.055, 14, 10).scale(0.8, 1.5, 0.8), 0.012, 22), toon(i % 2 ? 0xff8fb5 : 0xffb9d2, { rim: 0.6, grain: 0.3 }), [Math.cos(i * 1.05) * 0.045, 0.28, 0.02 + Math.sin(i * 1.05) * 0.045], [Math.sin(i * 1.05) * 0.4, 0, -Math.cos(i * 1.05) * 0.4])),
)
function newspaper() {
  const page = (side) => {
    const art = painting(300, 380, (g) => {
      g.fillStyle = '#fbf6e6'
      g.fillRect(0, 0, 300, 380)
      lettering(g, side < 0 ? 'THE DAILY' : 'SUDS', 150, 62, side < 0 ? 50 : 76, '#2b1745')
      g.fillStyle = '#8d86a3'
      for (let i = 0; i < 9; i++) g.fillRect(24, 208 + i * 18, 110 + ((i * 53) % 26), 7)
      for (let i = 0; i < 15; i++) g.fillRect(164, 96 + i * 18, 90 + ((i * 37) % 26), 7)
      g.fillStyle = side < 0 ? '#7fd9f5' : '#ff8fb5'
      g.fillRect(24, 92, 118, 98)
      lettering(g, side < 0 ? 'LOCAL SPONGE: "MOIST"' : 'RAIN. AGAIN. INDOORS.', 83, 146, 22, '#2b1745', -0.04, 108)
    })
    const half = group(mesh(new THREE.PlaneGeometry(0.34, 0.43), toon(0xffffff, { map: art, rim: 0, side: THREE.DoubleSide }), [side * 0.17, 0, 0], [0, 0, 0], { receive: false }))
    half.rotation.y = side * 0.32
    return half
  }
  return group(page(-1), page(1)) // the front page is for everybody else
}
const wrench = () => {
  const steel = toon(0xcfd9f2, { rim: 0.9 })
  return group(mesh(box(0.045, 0.28, 0.022, 0.01), steel, [0, 0.1, 0.02]), mesh(new THREE.TorusGeometry(0.045, 0.02, 8, 20, 4.4), steel, [0, 0.27, 0.02], [0, 0, -0.65]))
}
const tapeRoll = () => mesh(new THREE.TorusGeometry(0.075, 0.034, 12, 30), toon(0xffe9a8, { rim: 0.7 }), [0, 0, 0.07], [0, PI / 2, 0])

// One of them. who: their lines. body: from cast.js. poses: { habit: (their body, seconds into it, dt, loud) }, holds: { habit: { hand: prop } }.
function createParent({ who, body, habits, welcome, paths, holds, poses, more }) {
  const life = createLife(FAMILY_HOUSE, { habits, random: Math.random, paths })
  body.scale.setScalar(SIZE)
  body.voice = who
  body.rotation.order = 'YXZ'
  for (const held of Object.values(holds)) body.add(...Object.values(held))
  const snooze = createSnooze()
  const root = group(body, snooze.root)
  const center = V()
  const shift = V() // how far they are from where they're supposed to be
  const wanted = V()
  let yaw = life.yaw
  let steps = 0
  let stride = 0
  let down = 0 // 0 is standing, 1 is sitting or lying where they do that
  let seat = null
  let showing = null
  let every = 0 // seconds until the next noise

  const show = (id) => {
    for (const [habit, held] of Object.entries(holds)) for (const prop of Object.values(held)) prop.visible = habit === id
    showing = id
    every = 0.7
  }
  show(null)
  return {
    who, body, life, root, habits, welcome,
    get center() { return seat?.lies && down > 0.5 ? center.copy(body.position).add(V(0, 0.2, -0.8)) : center.copy(body.position).setY(body.position.y + 0.75) },
    radius: 0.5,
    get top() { return body.position.y + 1.95 },
    // Whether they could be hugged right now.
    get free() { return !life.lift && down < 0.05 && !life.outdoors },
    // Up on the sofa or the bed, so there's nobody to walk into.
    get seated() { return down > 0.5 },
    get showing() { return showing },
    react(world) {
      body.kick(3)
      world.sound.pop()
    },
    showAll() {
      root.visible = true
      for (const held of Object.values(holds)) for (const prop of Object.values(held)) prop.visible = true
      snooze.showAll()
      showing = 'everything'
    },
    jump() {
      yaw = life.yaw
      shift.set(0, 0, 0)
      seat = habits.find(({ id }) => id === life.doing)
      down = seat.sits ? 1 : 0
      body.settle()
    },
    rooms() {
      const { x, y, z } = life.at
      return [[0, 0], [0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]].map(([dx, dz]) => FAMILY_HOUSE.roomAt(x + dx, z + dz, y)).filter(Boolean)
    },
    // meet: { at, faces } while they're hugging. aside: how far to step out of the other one's way.
    update(dt, t, { loud, world, meet, aside, mouth }) {
      const { at, speed, lift } = life
      const habit = habits.find(({ id }) => id === life.doing)
      const id = life.arrived && life.there && !meet ? habit.id : null
      if (id !== showing) {
        more?.stop?.(showing)
        show(id)
      }
      wanted.set(0, 0, 0)
      if (meet) wanted.set(meet.at.x - at.x, 0, meet.at.z - at.z)
      else if (aside) wanted.copy(aside)
      const before = Math.hypot(shift.x, shift.z)
      const old = V().copy(shift)
      shift.lerp(wanted, 1 - Math.exp(-(meet ? 5 : 4) * dt))
      const moved = Math.max(speed, meet || before > 0.25 ? old.distanceTo(shift) / Math.max(dt, 0.001) : 0)
      const goal = meet ? meet.faces : before > 0.3 && !speed && !aside ? Math.atan2(-shift.x, -shift.z) : id && habit.lies ? 0 : life.yaw
      yaw += Math.atan2(Math.sin(goal - yaw), Math.cos(goal - yaw)) * (1 - Math.exp(-(moved > 0.1 ? 8 : 5) * dt))
      if (habit.sits && id) seat = habit
      down = ease(down, id && habit.sits ? 1 : 0, 3.4, dt)
      const lies = seat?.lies ? smooth(0, 1, down) : 0
      const sat = seat?.lies ? 0 : smooth(0, 1, down)

      body.rest()
      stride = ease(stride, Math.min(1.25, moved / 0.95), 10, dt)
      steps += (moved * dt) / STRIDE
      if (stride > 0.04) body.walk(steps, stride)
      body.position.set(at.x + shift.x, at.y + lift, at.z + shift.z)
      body.rotation.set(0, yaw, 0)
      if (seat && down > 0.002) {
        const [x, y, z] = seat.sits
        body.position.lerp(center.set(x, (seat.floor ?? 0) + y - (seat.lies ? 0 : body.hip * SIZE), z), smooth(0, 1, down))
        body.position.y += Math.sin(down * PI) * 0.35 // hup
        body.rotation.x = (-PI / 2) * lies
        body.feet.forEach((foot, i) => foot.lerp(center.set((i ? 1 : -1) * 0.13, body.hip * 0.55 + (world.calm ? 0 : Math.sin(t * 2.3 + i * 2) * 0.03), 0.27), sat))
      }
      body.look.set(0, 0.9, 6).applyAxisAngle(UP, yaw).add(body.position)
      if (every > 0) every -= dt
      const noise = (seconds, make) => {
        if (every > 0) return
        every = seconds * (0.8 + Math.random() * 0.4)
        if (loud) make()
      }
      const chats = life.chatting && !meet
      if (lift > 0.12) {
        // Wheee.
        body.hands.forEach((hand, i) => hand.set((i ? 1 : -1) * 0.5, 0.85 + Math.sin(t * 14 + i * PI) * 0.09, 0.05))
        body.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.16, 0.05, -0.1 + i * 0.14))
        body.lift = 1
        body.open = 0.5
      } else if (id && down < 0.97 === !habit.sits) poses[id](body, life.spent, dt, { t, world, noise, chats, loud })
      if (chats || (!id && !meet && !speed && mouth.speaker === who)) body.look.copy(world.camera.position)
      if (meet) meet.pose(body)
      body.speak({ speaker: mouth.speaker ?? null, open: mouth.open })
      body.update(dt, t)
      for (const [hand, prop] of Object.entries(holds[id] ?? {})) {
        if (hand === 'front') prop.visible = down > 0.97
        else prop.position.copy(body.arms[hand].hand.position)
      }

      snooze.update(t, { at: center.copy(body.position).add(V(0.25, 0.5, -1.1)), on: Boolean(id && habit.lies) && !life.chatting && down > 0.9 && loud, camera: world.camera })
    },
  }
}

// use: { flip(), fridge(open) } from the kitchen. here: which room Clean is in.
// On their back, with both hands on their belly. When they snore together it's almost a song.
const sleeps = (snore) => (body, s, dt, { chats, noise, t }) => {
  body.sleep = chats ? 0.4 : 1
  body.smile = 0.3
  body.hands.forEach((hand, i) => hand.set((i ? 1 : -1) * 0.13, 0.5, 0.36 + (chats ? 0 : Math.sin(t * 1.9) * 0.03)))
  body.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.17, 0, 0))
  if (!chats) noise(2.8, snore)
}

export function createParents(game, { scene, here, use }) {
  const { clean, particles, screen, sound, say, world } = game
  const paths = createPaths(FAMILY_HOUSE, HER_WAY)
  const pan = V(KITCHEN.stove.x - 0.17, 0.975, KITCHEN.stove.z + 0.44)
  const wall = V(2.76, 1.35, -0.5)
  const paper = newspaper()
  let lowered = 0 // so he can see who's there
  let peeking = false
  const her = createParent({
    who: LEMOM, body: createLemom(), habits: LEMOM_HABITS, welcome: WELCOME.lemom, paths,
    holds: { serve: { [LEFT]: napkins() }, fold: { [RIGHT]: cloth(0xff8fb5), [LEFT]: cloth(0x7fd9f5) }, dust: { [RIGHT]: featherDuster() } },
    poses: {
      // One hand on the pan, and one on her hip, or where that would be.
      flip(body, s, dt, { noise, t }) {
        body.touch(RIGHT, pan.toArray())
        body.hands[LEFT].set(0.4, 0.5, 0.05)
        body.look.set(KITCHEN.stove.x - 0.1, 1.2, KITCHEN.stove.z)
        noise(2.6, () => 0)
        const beat = s % 2.7
        if (beat < dt) {
          use.flip()
          body.kick(1.6)
          if (near(her)) sound.whoosh()
        }
        if (beat < 0.95) {
          body.look.y = 1.2 + 4 * (beat / 0.95) * (1 - beat / 0.95) * 1.35
          body.hands[RIGHT].y += Math.sin((beat / 0.95) * PI) * 0.05
          body.open = 0.3
          body.lift = 1
        }
        if (beat >= 0.95 && beat - dt < 0.95 && near(her)) sound.flop(0.4)
        body.body.rotation.z = Math.sin(t * 2.2) * 0.04
      },
      serve(body, s, dt, { noise }) {
        const lay = (s % 2.2) / 2.2
        const reach = Math.sin(lay * PI)
        body.hands[LEFT].set(0.24, 0.62, 0.34)
        body.hands[RIGHT].set(mix(-0.12, -0.3 + Math.floor(s / 2.2) % 3 * 0.24, reach), mix(0.62, 0.55, reach), mix(0.36, 0.62, reach))
        body.look.set(KITCHEN.table.x, 0.7, KITCHEN.table.z)
        body.body.rotation.x = 0.12 * reach
        noise(2.2, () => sound.flop(0.25))
      },
      // And squeeze, two, three.
      stretch(body, s, dt, { t, world: { calm }, noise }) {
        const move = Math.floor(s / 4) % 3
        const beat = calm ? 0.5 : Math.sin(s * PI)
        if (move === 0) {
          body.hands.forEach((hand, i) => hand.set((i ? 1 : -1) * (0.36 - beat * 0.16), 0.82 + beat * 0.26, 0))
          body.body.position.y -= (0.5 - beat * 0.5) * 0.07
        } else if (move === 1) {
          body.body.rotation.z = beat * 0.42
          body.hands[RIGHT].set(-0.3 - beat * 0.25, 0.86 + beat * 0.12, 0)
          body.hands[LEFT].set(0.3 - beat * 0.25, 0.86 - beat * 0.12, 0)
        } else {
          body.hands.forEach((hand, i) => hand.set((i ? 1 : -1) * 0.5, 0.62 + (i ? beat : -beat) * 0.2, 0.12))
          body.feet[beat > 0 ? 0 : 1].y = Math.abs(beat) * 0.16
        }
        body.happy = move === 1
        body.look.set(-0.5, 0.9, -1.9)
        noise(4, () => sound.stretch(0.4))
      },
      fold(body, s, dt, { noise }) {
        const shut = 0.5 - 0.5 * Math.cos((s % 2) * PI)
        body.hands.forEach((hand, i) => hand.set((i ? 1 : -1) * mix(0.3, 0.06, shut), 0.62 + Math.sin(shut * PI) * 0.1, 0.42))
        body.look.copy(body.position).add(V(0, 0.8, -0.9))
        noise(2, () => sound.flop(0.3))
      },
      dust(body, s, dt, { noise }) {
        const sweep = Math.sin(s * 5)
        body.hands[RIGHT].set(-0.1 + sweep * 0.22, 0.6 + Math.abs(sweep) * 0.04, 0.42)
        body.hands[LEFT].set(0.4, 0.52, -0.02)
        body.look.set(BEDROOM.shelf.x + sweep * 0.3, body.position.y + 0.85, BEDROOM.shelf.z)
        noise(1.4, () => particles.dust(body.arms[RIGHT].hand.getWorldPosition(V()), V(0, 0.4, 0), 2))
      },
      sleep: sleeps(() => sound.snore({ loud: 0.6, pitch: 1.7 })),
    },
  })
  // His own moustache gets a comb-over whenever somebody's watching.
  const him = createParent({
    who: SODA_POP, body: createSodaPop(), habits: SODA_HABITS, welcome: WELCOME.soda, paths,
    holds: { paper: { front: paper }, tinker: { [RIGHT]: wrench() }, tape: { [LEFT]: tapeRoll() } },
    more: { stop: (id) => id === 'peek' && peeking && (use.fridge((peeking = false))) },
    poses: {
      paper(body, s, dt, { t, chats, noise, world: { calm } }) {
        const low = (lowered = ease(lowered, chats ? 1 : 0, 6, dt))
        const turn = s % 7
        paper.position.set(0, mix(0.72, 0.42, low), 0.5)
        paper.rotation.x = -0.15 - low * 0.5
        paper.scale.setScalar(1.25)
        paper.children[0].rotation.y = -0.32 - (turn < 0.6 && !calm ? Math.sin((turn / 0.6) * PI) * 1.1 : 0)
        body.hands.forEach((hand, i) => hand.set((i ? 1 : -1) * 0.38, mix(0.62, 0.36, low), 0.52))
        body.look.copy(paper.getWorldPosition(V()))
        noise(7, () => sound.flop(0.35))
        body.body.rotation.x = 0.05 + Math.sin(t * 0.7) * 0.015
      },
      // Hits it. Listens. Hits it again.
      tinker(body, s, dt, { t }) {
        const beat = s % 3
        const hit = beat < 1.4 ? Math.max(0, Math.sin(beat * 13.5)) : 0
        body.hands[RIGHT].set(-0.12, 0.62 + hit * 0.2, 0.52 - hit * 0.08)
        body.hands[LEFT].set(0.28, beat < 1.4 ? 0.52 : 0.78, beat < 1.4 ? 0.5 : 0.2)
        body.body.rotation.x = 0.2
        body.body.rotation.z = beat < 1.4 ? 0 : -0.16
        body.look.set(5.2, 0.6, body.position.z)
        for (let i = 0; i < 3; i++) if (beat < 0.35 + i * 0.465 && beat + dt >= 0.35 + i * 0.465 && near(him)) (sound.clang(), body.kick(0.8))
        body.lift = beat < 1.4 ? 0 : 0.8 + Math.sin(t * 8) * 0.2
      },
      tape(body, s, dt, { noise }) {
        const along = Math.sin(s * 0.9)
        wall.set(2.76, 1.3 + Math.sin(s * 0.5) * 0.25, body.position.z + along * 0.35)
        body.touch(RIGHT, wall.toArray())
        body.touch(LEFT, [wall.x - 0.12, wall.y - 0.2, wall.z - 0.3])
        body.look.copy(wall)
        noise(1.8, () => sound.squeaky())
      },
      peek(body, s, dt, { t, noise }) {
        if (!peeking) use.fridge((peeking = true))
        const lean = smooth(0.4, 1.2, s)
        body.body.rotation.x = 0.42 * lean
        body.body.position.z = 0.1 * lean
        body.hands[LEFT].set(0.34, 0.9, 0.5 * lean)
        body.hands[RIGHT].set(-0.26 + Math.sin(t * 5) * 0.06, 0.5, 0.62 * lean + 0.06)
        body.body.rotation.z = Math.sin(t * 5) * 0.05 * lean
        body.look.set(KITCHEN.fridge.x, 0.9, KITCHEN.fridge.z)
        noise(2.4, () => sound.munch())
      },
      nap: sleeps(() => sound.snore()),
      sleep: sleeps(() => sound.snore()),
    },
  })
  const both = [her, him]
  const fizz = createFizz()
  scene.add(her.root, him.root, fizz.root)
  const near = ({ life: { at } }) => Math.hypot(at.x - clean.body.x, at.z - clean.body.z) < 5.5 && Math.abs(at.y - clean.body.y) < 1.5 && !here().includes('outside')

  // --- The hug ---
  const hugs = createHugs()
  const spots = [V(), V()]
  const middle = V()
  let turned = [0, 0]
  let foaming = false
  function embrace() {
    const [a, b] = both.map(({ body }) => body.position)
    middle.lerpVectors(a, b, 0.5)
    const across = V().subVectors(b, a).setY(0)
    if (across.length() < 0.05) across.set(1, 0, 0)
    across.normalize()
    // Side-on to Clean and a little bit open, so he can see both faces. But not the long way around.
    const seen = V().subVectors(clean.body, middle).setY(0).normalize()
    const side = V(-seen.z, 0, seen.x)
    if (side.dot(across) < 0) side.negate()
    if (near(her) && Math.abs(side.dot(across)) > 0.35) across.copy(side)
    const facing = (sign) => {
      const way = V().copy(across).multiplyScalar(sign)
      if (near(her)) way.addScaledVector(seen, 0.62)
      return Math.atan2(way.x, way.z)
    }
    spots[0].copy(middle).addScaledVector(across, -0.44)
    spots[1].copy(middle).addScaledVector(across, 0.44)
    turned = [facing(1), facing(-1)]
    foaming = false
    if (near(her)) screen.busy || say(Math.random() < 0.5 ? LEMOM : SODA_POP, 'hug', false)
  }
  const squeeze = (i) => (body) => {
    const other = both[1 - i].body
    const s = hugs.age
    const k = smooth(0.35, 0.9, s) * (1 - smooth(HUG.lasts - 0.7, HUG.lasts, s))
    const back = V().subVectors(spots[1 - i], spots[i]).setY(0).normalize()
    const side = V(back.z, 0, -back.x)
    const rub = world.calm ? 0 : Math.sin(s * 7) * 0.05
    for (const hand of [0, 1]) {
      const at = V().copy(other.position).addScaledVector(back, 0.12).addScaledVector(side, (hand ? 1 : -1) * 0.4)
      body.touch(hand, [at.x, other.position.y + (i ? 0.72 : 0.86) + rub * (hand ? 1 : -1), at.z], k)
    }
    body.look.copy(other.position).add(V(0, 0.85, 0))
    body.happy = k > 0.6
    body.smile = 1
    body.body.rotation.x = 0.1 * k
    body.body.rotation.z = (world.calm ? 0 : Math.sin(s * 5) * 0.07) * k
    // Under pressure.
    if (foaming && !world.calm) body.body.position.x = Math.sin(s * 47 + i) * 0.008 * fizz.much
  }

  return {
    both, her, him, fizz, hugs,
    // Whoever is on the move, for the doors.
    get walkers() { return both.filter(({ life }) => life.speed).map(({ life }) => ({ ...life.at, outdoors: false })) },
    showAll() {
      both.forEach((one) => one.showAll())
      fizz.showAll()
    },
    // Where they are when he comes in. waiting: they've been looking out of the window for days.
    // asleep: it's the middle of the night.
    show(waiting, asleep) {
      if (hugs.on) hugs.update(99, {})
      fizz.stop()
      if (peeking) use.fridge((peeking = false))
      for (const one of both) {
        one.life.settle(waiting ? one.welcome : asleep ? 'sleep' : one.habits[Math.floor(Math.random() * (one.habits.length - 1))].id)
        one.jump()
      }
    },
    settle([hers, his]) {
      her.life.settle(hers)
      him.life.settle(his)
      both.forEach((one) => one.jump())
    },
    // Right now, in front of everybody. Says how long that takes.
    hug() {
      hugs.now()
      embrace()
      return HUG.lasts
    },
    // held: they're in a conversation with him. stay: [hers, his], the only thing they do for now.
    // dozes: they're in bed, or on their way.
    update(dt, t, { drawn, mouth, held = [false, false], stay = [], dozes = false }) {
      const visible = both.map((one) => one.rooms().some((name) => drawn.includes(name)))
      const [a, b] = both.map(({ body }) => body.position)
      const apart = a.distanceTo(b)
      const event = hugs.update(dt, {
        apart, free: !dozes && both.every((one) => one.free) && !held.some(Boolean) && FAMILY_HOUSE.roomAt(a.x, a.z, a.y) === FAMILY_HOUSE.roomAt(b.x, b.z, b.y),
        seen: visible.some(Boolean) && (near(her) || near(him)),
      })
      if (event === 'starts') embrace()
      if (hugs.on && !foaming && hugs.age > 1) {
        foaming = true
        fizz.start(V(middle.x, middle.y + 1.15, middle.z), middle.y)
        if (near(her)) (sound.fizz(3), sound.trippy())
        both.forEach(({ body }) => body.kick(4))
      }
      const looking = !held.some(Boolean) && hugs.looking && !stay.length ? ['flip', 'peek'] : stay
      both.forEach((one, i) => {
        const { life, who } = one
        const lifted = life.lift
        const events = life.update(dt, { visitor: clean.body, held: held[i] || hugs.on, stay: looking[i], seated: one.seated, asleep: dozes, told: world.told(who, looking[i] ? null : life.doing) })
        if (life.lift > 0.3 && lifted <= 0.3) {
          sound.boing()
          if (!screen.busy) say(who, 'floating', false)
        }
        for (const { type, habit } of events) if (type === 'meets' && !screen.busy) say(who, life.arrived ? habit : 'going', false)
        one.root.visible = visible[i]
        // Two people in one doorway.
        let aside = null
        if (!hugs.on && apart < 0.95 && Math.abs(a.y - b.y) < 0.6) {
          const push = (0.95 - apart) * 0.5
          const way = V().subVectors(i ? b : a, i ? a : b).setY(0)
          if (way.length() < 0.05) way.set(i ? 1 : -1, 0, 0)
          way.normalize()
          aside = V(way.x - way.z * 0.7, 0, way.z + way.x * 0.7).multiplyScalar(push)
        }
        one.update(dt, t, { loud: near(one), world, mouth, aside, meet: hugs.on ? { at: spots[i], faces: turned[i], pose: squeeze(i) } : null })
      })
      fizz.update(dt, { calm: world.calm })
      if (fizz.on && visible.some(Boolean) && Math.random() < dt * 14) particles.bubbles(V(middle.x, middle.y + 1.1, middle.z), 1, 0.7)
    },
  }
}
