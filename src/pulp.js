// The market stall, once its owner is back: Pulp Friction slices, Clean cleans, and somewhere in between there are coconuts.
import * as THREE from 'three'
import { STALL, pulpAt } from './boss.js'
import { BEATEN, BITS, JUICE, MEETS, PAYS, PLUM, PULP, STALL_WORDS } from './pulplines.js'
import { FRUITS, createCoconut, createPlum, createPulpFriction, juiceAt, sliceOf } from './pulpcast.js'
import { COCONUTS, PLACES } from './townmap.js'
import { box, clamp, ease, group, mesh, smooth, toon } from './look.js'
import { melt } from './melt.js'
import { createPatch } from './patch.js'
import { starSticker } from './portraits.js'
import { Heap } from './stage.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const [COUNTER, STREET] = STALL
const PAVED = 0.046 // how much higher than the gate the juice lies
const HEARS = 9.5 // meters
const WATCHES = 46 // farther than this, nobody can see whether he moves
const LEAVES = 25 // and this far away, Clean has left
const TALKS = 5.4 // how close Clean has to be to say something to him
const PERCHES = [[-1.55, 0.52, -1.85], [0.12, 0.52, -1.95], [1.62, 0.52, -1.78]] // the crates he hops around on
const HOPS = { every: 2.7, panics: 1.7, lasts: 0.46 } // seconds
const NUTS = [[-0.2, 0.55, 0.11], [0.06, 0.55, 0.13], [0.23, 0.55, -0.05], [-0.07, 0.55, -0.13], [0.02, 0.73, 0.02]]
const REFILLS = 4.5 // seconds until there's another one
const THROWN = 0.42 // seconds a coconut takes
const FAR = 13 // meters
const HEAPS = 40 // slices of every kind
const DROPS = 110
const SKY = 9.8
const NOWHERE = { minX: 999, maxX: 999, minZ: 999, maxZ: 999 }
const shortest = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export function createPulp(game, { words }) {
  const { clean, particles, screen, session, sound, world } = game
  const { x: X, y: Y, z: Z, turn } = PLACES.market
  const root = group()
  root.position.set(X, Y, Z)
  root.rotation.y = turn
  // side: along the counter. out: into the street.
  const spotAt = (side, out) => ({ x: X + Math.cos(turn) * side + Math.sin(turn) * out, z: Z - Math.sin(turn) * side + Math.cos(turn) * out })
  const aside = spotAt(-5.4, 3.6)
  const inside = (point, into) => root.worldToLocal(into.copy(point))

  // --- What it lands on ---
  const counter = createPatch({ who: BITS, size: COUNTER, at: [-0.2, 0.962, -0.75], faces: 'up', mess: COUNTER.mess, giggle: 1.6 })
  const street = createPatch({ who: JUICE, size: STREET, at: [0, PAVED, 1.42], faces: 'up', mess: STREET.mess })
  const patches = { [COUNTER.id]: counter, [STREET.id]: street }
  const under = V()
  street.under = (body) => {
    const { x, y, z } = street.root.worldToLocal(under.copy(body))
    const [across, down] = [x + STREET.width / 2, z + STREET.height / 2]
    return !street.there || Math.abs(y) > 0.35 || across < 0 || down < 0 || across > STREET.width || down > STREET.height ? null : [across, down]
  }
  for (const patch of [counter, street]) {
    patch.endless = true // nobody has to look for the last bit of this
    root.add(patch.root)
  }
  const EMPTY = { color: () => [255, 160, 30], sticky: () => false, crumbs: [] }

  // --- Him, and her ---
  const pulp = createPulpFriction()
  pulp.rotation.order = 'YXZ'
  const plum = createPlum()
  plum.root.position.set(2.36, 1.09, -0.72)
  const gold = new THREE.MeshBasicMaterial({ color: 0xffd93d, toneMapped: false })
  const stars = Array.from({ length: 5 }, () => mesh(starSticker(0.1), gold, [0, 0, 0], [0, 0, 0], { cast: false, receive: false }))
  root.add(pulp, plum.root, ...stars)
  const towers = group() // everything he sliced since Tuesday
  const kinds = Object.keys(FRUITS)
  const looks = kinds.map(sliceOf)
  for (const [x, z, high, which] of [[-2.05, -2.28, 11, 0], [-1.2, -2.36, 7, 3], [-0.32, -2.4, 9, 1], [0.62, -2.42, 13, 4], [1.25, -2.2, 6, 2], [2.1, -2.22, 10, 0]]) {
    for (let i = 0; i < high; i++) towers.add(mesh(...looks[which], [x + Math.sin(i * 1.3 + x) * 0.02 + i * i * 0.0011 * Math.sign(x), 0.545 + i * 0.047, z + Math.cos(i * 1.7) * 0.02], [0, i, 0]))
  }
  const display = group() // and what he does with fruit once he's himself again
  const whole = { orange: toon(0xff8a1f, { grain: 0.3, rim: 0.5 }), apple: toon(0xe8323c, { rim: 0.7 }), melon: toon(0x2f9d4b, { grain: 0.5, rim: 0.4 }) }
  const round = new THREE.SphereGeometry(1, 18, 12)
  for (const [x, z, paint, r, wide] of [[-1.62, -2.02, whole.orange, 0.115, 3], [1.7, -1.95, whole.apple, 0.105, 3], [0.95, -2.3, whole.melon, 0.2, 1]]) {
    for (let level = 0; level < wide; level++) for (let i = 0; i < wide - level; i++) for (let k = 0; k < wide - level; k++) {
      const one = mesh(round, paint, [x + (i - (wide - level - 1) / 2) * r * 2, 0.52 + r + level * r * 1.45, z + (k - (wide - level - 1) / 2) * r * 2])
      one.scale.setScalar(r)
      display.add(one)
    }
  }
  melt(display)
  root.add(towers, display)

  // --- Slices ---
  const heaps = looks.map(([geometry, material]) => new Heap(HEAPS, geometry, material))
  const slices = kinds.flatMap((kind, k) => Array.from({ length: HEAPS }, (_, i) => ({ kind, k, i, state: 'free', t: 0, from: V(), to: V(), spin: 0, surface: '', spot: [0, 0], born: 0 })))
  let born = 0
  const juice = new Heap(DROPS, new THREE.SphereGeometry(1, 8, 6), toon(0xffffff, { rim: 0.7, grain: 0 }), { cast: false, receive: false })
  const drops = Array.from({ length: DROPS }, () => ({ life: 0, at: V(), way: V(), size: 0 }))
  const tints = Object.fromEntries(kinds.map((kind) => [kind, new THREE.Color(...FRUITS[kind].juice.map((c) => c / 255)).convertSRGBToLinear()]))
  root.add(...heaps, juice)
  let nextDrop = 0
  function spray(at, kind, many, up = 1) {
    for (let n = 0; n < many; n++) {
      const i = nextDrop++ % DROPS
      const a = Math.random() * 6.3
      Object.assign(drops[i], { life: 0.7, size: 0.012 + Math.random() ** 2 * 0.03 })
      drops[i].at.copy(at)
      drops[i].way.set(Math.cos(a) * (0.4 + Math.random()), (1.2 + Math.random() * 1.6) * up, Math.sin(a) * (0.4 + Math.random()))
      juice.setColorAt(i, tints[kind])
    }
    juice.instanceColor.needsUpdate = true
  }
  // The middle of a spot on one of the patches, seen from the stall.
  const landing = (surface, [x, y], into) => {
    const { root: { position }, size } = patches[surface]
    return into.set(position.x + x - size.width / 2, position.y, position.z + y - size.height / 2)
  }
  function pops(one, wait = 0) {
    Object.assign(one, { state: 'pops', t: -wait })
  }
  const popAll = () => slices.forEach((one) => one.state !== 'free' && one.state !== 'pops' && pops(one, Math.random() * 0.5))

  // --- Coconuts ---
  const crates = COCONUTS.map((takes, c) => {
    const { side, out, x, z } = takes
    const wood = toon(0xc98f55, { grain: 0.5 })
    const crate = melt(group(mesh(box(0.78, 0.5, 0.6, 0.035), wood, [0, 0.25, 0]), mesh(box(0.66, 0.05, 0.48, 0.02), toon(0x6b3d1d), [0, 0.49, 0]), mesh(box(0.82, 0.1, 0.64, 0.03), toon(0xe0345f), [0, 0.42, 0])))
    const sign = words.board(0.62, 0.24, c ? [['DO NOT', 58], ['THROW', 58]] : [['COCONUTS', 62], ['please do not throw', 30]], '#fffaf0', '#2b1745')
    sign.position.set(0, 0.22, 0.306)
    const nuts = NUTS.map(([x, y, z], i) => {
      const nut = createCoconut()
      nut.position.set(x, y + 0.03, z)
      nut.rotation.set(-0.5 + i * 0.2, i * 1.3, i * 0.4)
      return nut
    })
    const made = group(crate, sign, ...nuts)
    made.position.set(side, 0.01, out)
    made.rotation.y = -Math.sign(side) * 0.12
    root.add(made)
    return { root: made, nuts, left: nuts.length, wait: 0, middle: V(x, Y + 0.6, z), takes, solid: { ...takes, ...NOWHERE } }
  })
  const held = createCoconut()
  held.traverse((part) => (part.castShadow = false))
  held.position.set(0, -0.075, -0.09)
  held.scale.setScalar(0.66)
  held.visible = false
  clean.leftHand.add(held)
  const thrown = Array.from({ length: 3 }, () => {
    const nut = createCoconut()
    root.add(nut)
    return { nut, on: false, t: 0, from: V(), to: V(), way: V(), hits: false, landed: false }
  })

  let seen = null // what the rules say, once a frame
  let state = 'none' // 'none', 'waits', 'frenzy', 'stunned' or 'beaten'
  let t = 0 // seconds of that
  let clock = 0
  let speaks = 0
  let bonks = 0
  let grabs = 0
  let greeted = false
  let warned = false
  let helped = 0
  let perch = 1
  let hop = null // { from, t }
  let nextHop = HOPS.every
  let red = 0
  let flash = 0
  let goodbye = 0 // seconds his empty bar stays up
  let checked = 0
  let chopped = 0
  let throws = [0, 0] // how far each arm still has to come down after a slice
  let shaking = 0
  const center = V(0, -99, 0)
  const plumAt = V()
  const point = V()
  const local = V()
  const eye = V()
  const CALM = { ...PULP, poked: PULP.after, waits: PULP.after }
  const CALM_PLUM = { ...PLUM, poked: PLUM.after }
  const fighting = () => state === 'frenzy' || state === 'stunned'
  const away = () => Math.hypot(X - clean.body.x, Z - clean.body.z)
  const near = (reach) => away() < reach

  // How it all looks when nothing is going on.
  function settle() {
    for (const patch of [counter, street]) patch.clear()
    slices.forEach((one) => {
      one.state = 'free'
      heaps[one.k].put(one.i, 0, -9, 0, 0)
    })
    drops.forEach((drop, i) => {
      drop.life = 0
      juice.put(i, 0, -9, 0, 0)
    })
    thrown.forEach((one) => (one.on = one.nut.visible = false))
    stars.forEach((star) => (star.visible = false))
    held.visible = false
  }
  function become() {
    seen = session().boss()
    const next = seen?.state ?? 'none'
    if (next === state) return
    state = next
    t = 0
    const here = state !== 'none'
    pulp.visible = here
    towers.visible = here && state !== 'beaten'
    display.visible = state === 'beaten'
    for (const { root: crate, solid, takes } of crates) {
      crate.visible = here && state !== 'beaten'
      Object.assign(solid, crate.visible ? takes : NOWHERE)
    }
  }

  // --- The fight ---
  function start() {
    if (!session().fight()) return
    for (const [id, patch] of Object.entries(patches)) patch.soil(session().dirtPicture(id), EMPTY, false)
    become()
    sound.gong(false)
    ;[speaks, bonks, grabs, helped, warned] = [7, 0, 0, 0, false]
    screen.hint(STALL_WORDS.begins, 13)
  }
  function begin() {
    pulp.kick(4)
    if (seen.tried) {
      game.say(PULP, 'again')
      return start()
    }
    screen.dismissHint()
    screen.converse(MEETS.map(([speaker, text]) => ({ speaker, text })), { onEnd: start })
  }
  // However it ended.
  function over() {
    popAll()
    for (const patch of [counter, street]) patch.clear()
    held.visible = false
    become()
  }
  function grab(crate) {
    crate.left--
    crate.wait = 0
    held.visible = true
    clean.reachFor(() => crate.middle)
    sound.pop()
    if (grabs++ < 2) screen.hint(STALL_WORDS.grabbed, 8)
  }
  const aimed = (ray) => fighting() && center.distanceTo(ray.origin) < FAR && ray.distanceToPoint(center) < 0.8 && local.copy(center).sub(ray.origin).dot(ray.direction) > 0
  function toss(ray) {
    const one = thrown.find(({ on }) => !on)
    if (!one) return
    const hits = Boolean(aimed(ray))
    held.visible = false
    Object.assign(one, { on: true, t: 0, hits, landed: false })
    root.updateWorldMatrix(true, false)
    inside(clean.freeHandAt, one.from)
    if (!hits) {
      const far = ray.direction.y < -0.02 ? Math.min(9, (ray.origin.y - Y) / -ray.direction.y) : 9
      inside(point.copy(ray.origin).addScaledVector(ray.direction, far), one.to)
    }
    one.nut.visible = true
    clean.fling()
    sound.whoosh()
    screen.dismissHint()
  }
  function arrives(one) {
    one.landed = true
    one.t = 0
    if (one.hits && session().bonk()) one.way.set((Math.random() - 0.5) * 2, 3.4, 2.2)
    else {
      sound.clonk(2)
      one.way.set((Math.random() - 0.5) * 1.6, 2.2, one.hits ? 2.4 : 0.6)
      if (one.hits) pulp.kick(2)
    }
  }

  // Everything the rules have to say about it.
  const HAPPENS = {
    sliced({ surface, spot, fruit, flies }) {
      const k = kinds.indexOf(fruit)
      const mine = slices.filter((one) => one.k === k)
      const one = mine.find(({ state: now }) => now === 'free') ?? mine.reduce((a, b) => (a.born < b.born ? a : b))
      const hand = born % 2
      throws[hand] = 1
      Object.assign(one, { state: 'flying', t: 0, flies, surface, spot, size: surface === COUNTER.id ? 0.66 : 1, born: born++, spin: Math.random() * 6 })
      root.updateWorldMatrix(true, false)
      pulp.arms[hand].hand.getWorldPosition(point)
      inside(point, one.from)
      landing(surface, spot, one.to)
      sound.zing()
      spray(one.from, fruit, 3, 0.7)
    },
    splat({ surface, spot, fruit }) {
      const [mx, my] = spot
      const reach = surface === COUNTER.id ? 0.23 : 0.42
      const seed = mx * 7 + my * 13
      patches[surface].dye(spot, reach, (x, y) => (pulpAt([x, y], spot, reach) > 0 ? juiceAt(fruit, x, y, seed) : null))
      patches[surface].show(session().dirtPicture(surface))
      const one = slices.find((each) => each.state === 'flying' && each.kind === fruit && each.spot === spot)
      landing(surface, spot, point)
      if (one) Object.assign(one, { state: 'lies', t: 0 })
      const far = root.localToWorld(eye.copy(point)).distanceTo(clean.body)
      sound.squish(clamp(1 - far / 9))
      spray(point.setY(point.y + 0.04), fruit, 9)
    },
    stunned() {
      become()
      bonks++
      sound.bonk()
      pulp.kick(-7)
      pulp.tip(7)
      root.updateWorldMatrix(true, false)
      particles.stars(point.copy(center).setY(center.y + 0.5), 16, 0.7)
      spray(inside(center, local), 'orange', 14, 1.4)
      game.say(PULP, 'stunned')
      if (bonks === 1 || bonks === 4) game.add(PLUM, 'dizzy')
      speaks = 6
      if (bonks <= 2) screen.hint(STALL_WORDS.dizzy, 8)
      else screen.dismissHint()
    },
    recovers() {
      become()
      shaking = 0.6
      sound.huff()
      particles.steam(point.copy(center).setY(center.y + 0.6), 7, 0.8)
      if (!screen.busy) game.say(PULP, 'recovers', false)
      speaks = 7
    },
    swamped() {
      over()
      sound.splash()
      pulp.kick(6)
      game.say(PULP, 'swamped')
      screen.hint(STALL_WORDS.swamped, 14)
      speaks = 14
    },
    beaten({ amount }) {
      over()
      goodbye = 1.6
      hop = null
      sound.sploort()
      sound.fanfare()
      particles.stars(center, 50, 2)
      particles.bubbles(center, 60, 1.8)
      root.updateWorldMatrix(true, false)
      for (const kind of kinds) spray(inside(center, local), kind, 14, 2)
      clean.cheer()
      game.pocket(point.copy(center).setY(center.y + 0.3), amount)
      screen.award('Un-juiced', 'Boss beaten!')
      screen.dismissHint()
      screen.converse([() => 1.7, ...BEATEN.map(([speaker, text]) => ({ speaker, text })), { speaker: PAYS[0], text: PAYS[1] }], { onEnd: () => screen.hint(STALL_WORDS.won, 11) })
      game.save()
    },
  }

  // --- What he does with his arms ---
  function stands(dt) {
    if (state === 'frenzy') {
      if (!hop && (nextHop -= dt) <= 0) {
        hop = { from: perch, t: 0 }
        perch = perch === 1 ? (Math.random() < 0.5 ? 0 : 2) : 1
        nextHop = seen.panics ? HOPS.panics : HOPS.every
        pulp.kick(-3)
      }
    } else if (!hop && state !== 'stunned' && perch !== 1) {
      hop = { from: perch, t: 0 }
      perch = 1
    }
    const to = PERCHES[perch]
    if (!hop) return pulp.position.set(...to)
    hop.t += dt
    const k = clamp(hop.t / HOPS.lasts)
    const from = PERCHES[hop.from]
    pulp.position.set(...from.map((a, i) => a + (to[i] - a) * k))
    pulp.position.y += Math.sin(k * Math.PI) * 0.42
    if (k < 1) return
    hop = null
    pulp.kick(3)
    if (near(HEARS)) sound.thud(0.16)
  }
  function perform(dt, time, { calm, mouth }) {
    const beat = calm ? 0 : 1
    pulp.rest()
    stands(dt)
    inside(clean.body, local)
    const facing = Math.atan2(local.x - pulp.position.x, local.z - pulp.position.z)
    const looksAt = near(HEARS) || fighting()
    pulp.rotation.y += shortest((looksAt ? facing * 0.85 : 0) - pulp.rotation.y) * (1 - Math.exp(-dt * 7))
    pulp.rotation.z = 0
    pulp.look.copy(world.camera.position)
    const talks = mouth.speaker?.name === PULP.name ? mouth.open : 0
    pulp.open = talks
    pulp.askew = 0
    pulp.empty = state === 'beaten'
    const [right, left] = pulp.hands // his own right hand comes first
    throws = throws.map((each) => Math.max(0, each - dt * 4.5))
    let whirl = 0
    if (state === 'waits') {
      // One slow slice after another.
      const beatOf = (time * 1.25) % 1
      const down = smooth(0, 0.16, beatOf) * (1 - smooth(0.45, 0.95, beatOf))
      right.set(-0.34, 0.5 - down * 0.17 * beat, 0.56)
      left.set(0.36, 0.36, 0.52)
      if (looksAt) pulp.brow = 0.5
      else pulp.look.copy(root.localToWorld(point.set(0, 0.9, 1)))
      pulp.smile = 0.8
      if (Math.floor(time * 1.25) !== chopped) {
        chopped = Math.floor(time * 1.25)
        if (near(HEARS) && !screen.busy) sound.tok()
      }
    } else if (state === 'frenzy') {
      const pace = seen.panics ? 27 : 19
      whirl = seen.panics ? 1.4 : 1
      ;[right, left].forEach((hand, i) => {
        const side = i ? 1 : -1
        const a = time * pace + i * Math.PI
        hand.set(side * (0.44 + 0.1 * Math.cos(a) * beat), 0.66 + (0.2 * Math.sin(a) * beat) + throws[i] * 0.35, 0.46 + throws[i] * 0.2)
      })
      pulp.body.rotation.z = Math.sin(time * pace * 0.5) * 0.07 * beat
      pulp.body.position.y += Math.abs(Math.sin(time * pace * 0.5)) * 0.05 * beat
      pulp.brow = 1
      pulp.lift = 0.3
      pulp.smile = seen.panics ? -0.4 : 1
      pulp.open = Math.max(talks, 0.55 + 0.25 * Math.sin(time * 9) * beat)
      if (shaking > 0) {
        shaking -= dt
        pulp.rotation.z = Math.sin(shaking * 50) * 0.16 * beat
      }
      if (seen.panics && Math.random() < dt * 5) particles.steam(point.copy(center).setY(center.y + 0.7), 1, 0.5)
    } else if (state === 'stunned') {
      const sway = Math.sin(time * 2.6) * beat
      pulp.body.rotation.z = sway * 0.2
      pulp.body.rotation.x = 0.06
      right.x -= 0.1 + sway * 0.06
      left.x += 0.1 - sway * 0.06
      pulp.look.copy(root.localToWorld(point.set(pulp.position.x + Math.cos(time * 5) * 1.3, pulp.position.y + 0.9 + Math.sin(time * 5) * 1.3, pulp.position.z + 1.6)))
      pulp.sleep = 0.35
      pulp.brow = -0.8
      pulp.lift = 0.5
      pulp.smile = 0.3
      pulp.open = Math.max(talks, 0.4)
      pulp.askew = -1 + sway * 0.3
    } else {
      // Hands behind his back, just to be sure.
      right.set(-0.3, 0.5, -0.24)
      left.set(0.3, 0.5, -0.24)
      pulp.smile = 1
      pulp.happy = Math.sin(time * 0.9) > 0.2 && !talks
      pulp.body.rotation.z = Math.sin(time * 1.6) * 0.03 * beat
      if (t < 3) pulp.brow = -0.7
    }
    pulp.whirl = whirl
    red = ease(red, state === 'beaten' || state === 'waits' ? 0 : clamp((1 - seen.health) * 1.05 - 0.05), 3, dt)
    pulp.blush(red)
    pulp.update(dt, time)
    stars.forEach((star, i) => {
      star.visible = state === 'stunned'
      if (!star.visible) return
      const a = time * (calm ? 1.2 : 3.4) + (i / stars.length) * Math.PI * 2
      star.position.set(pulp.position.x + Math.cos(a) * 0.55, pulp.position.y + 1.62 + Math.sin(a * 2) * 0.05, pulp.position.z + Math.sin(a) * 0.55)
      star.rotation.set(0, -turn + Math.atan2(world.camera.position.x - X, world.camera.position.z - Z), a * 0.7)
      star.scale.setScalar(smooth(0, 0.3, t) * (0.85 + 0.25 * Math.sin(a * 3)))
    })
  }
  function shiver(dt, time, { calm, mouth }) {
    const scared = state !== 'beaten'
    const shake = calm ? 0 : scared ? (fighting() ? 0.011 : 0.005) : 0
    plum.root.position.set(2.36 + Math.sin(time * 47) * shake, 1.09 + (scared ? 0 : Math.abs(Math.sin(time * 3)) * 0.04 * (calm ? 0 : 1)), -0.72 + Math.cos(time * 41) * shake)
    inside(near(HEARS) && !(fighting() && Math.sin(time * 1.1) > 0) ? clean.body : center, local)
    plum.root.rotation.y = ease(plum.root.rotation.y, Math.atan2(local.x - 2.36, local.z + 0.72), 8, dt)
    const talks = mouth.speaker?.name === PLUM.name ? mouth.open : 0
    plum.mouth.scale.set(1 + talks * 0.4, scared ? 0.8 + talks * 1.5 : 0.3 + talks * 1.6, 1)
    for (const each of plum.eyes) each.update(dt, world.camera.position)
  }
  function flies(dt, { calm }) {
    if (slices.some((one) => one.state !== 'free')) for (const one of slices) {
      if (one.state === 'free') continue
      one.t += dt
      if (one.state === 'flying') {
        const k = clamp(one.t / one.flies)
        point.lerpVectors(one.from, one.to, k).y += Math.sin(k * Math.PI) * 0.75
        heaps[one.k].put(one.i, point.x, point.y, point.z, one.size * (0.4 + 0.6 * smooth(0, 0.3, k)), [one.t * 15, one.spin, one.t * 11])
        if (one.t > one.flies + 0.4) pops(one) // it never landed
      } else if (one.state === 'lies') {
        if (one.t > 0.5) continue
        const squash = (1 + Math.sin(clamp(one.t / 0.3) * Math.PI) * 0.35) * one.size
        heaps[one.k].put(one.i, one.to.x, one.to.y + 0.03, one.to.z, squash, [0.07, one.spin, 0.05])
      } else if (one.t > 0) {
        const k = one.t / 0.24
        if (k < 1) heaps[one.k].put(one.i, one.to.x, one.to.y + 0.03 + k * 0.35, one.to.z, one.size * (1 + k * 0.4) * (1 - k * k), [k * 3, one.spin, k * 2])
        else {
          one.state = 'free'
          heaps[one.k].put(one.i, 0, -9, 0, 0)
        }
      }
    }
    // A slice goes once the mess under it does.
    if (fighting() && (checked -= dt) <= 0) {
      checked = 0.12
      for (const one of slices) if (one.state === 'lies' && session().dirtAt(one.surface, ...one.spot) < 0.45) {
        pops(one)
        spray(point.copy(one.to).setY(one.to.y + 0.05), one.kind, 4, 0.8)
        if (Math.random() < 0.7) sound.pop()
      }
    }
    drops.forEach((drop, i) => {
      if (drop.life <= 0) return
      drop.life -= dt
      drop.way.y -= SKY * dt
      drop.at.addScaledVector(drop.way, dt)
      if (drop.at.y < 0.03) drop.life = 0
      juice.put(i, drop.at.x, drop.at.y, drop.at.z, drop.life > 0 ? drop.size : 0)
    })
    for (const one of thrown) {
      if (!one.on) continue
      one.t += dt
      if (!one.landed) {
        if (one.hits) one.to.copy(pulp.position).setY(pulp.position.y + 1.18)
        const k = clamp(one.t / THROWN)
        one.nut.position.lerpVectors(one.from, one.to, k).y += Math.sin(k * Math.PI) * 0.55
        one.nut.rotation.set(-one.t * 13, one.t * 5, 0)
        one.nut.scale.setScalar(0.66 + 0.34 * k)
        if (k === 1) arrives(one)
        continue
      }
      one.way.y -= SKY * dt
      one.nut.position.addScaledVector(one.way, dt)
      if (one.nut.position.y < 0.13 && one.way.y < 0) {
        one.nut.position.y = 0.13
        one.way.multiplyScalar(0.55).y *= -1
        if (Math.abs(one.way.y) > 0.8) sound.tok()
      }
      one.nut.rotation.x += dt * one.way.z * 6
      one.nut.scale.setScalar(Math.max(0.001, 1 - smooth(1.2, 1.6, one.t)))
      if (one.t > 1.6) one.on = one.nut.visible = false
    }
    for (const crate of crates) {
      if (crate.left < crate.nuts.length && (crate.wait += dt) > REFILLS) {
        crate.left++
        crate.wait = 0
      }
      crate.nuts.forEach((nut, i) => {
        const size = ease(nut.scale.x, i < crate.left ? 1 : 0.001, 14, dt)
        nut.scale.setScalar(size)
        nut.visible = size > 0.02
      })
    }
  }
  function chat(dt, { free }) {
    speaks = Math.max(0, speaks - dt)
    if (!free || screen.busy || speaks || !near(fighting() ? 16 : HEARS)) return
    if (state === 'frenzy') {
      speaks = 9
      if (seen.panics && !warned) {
        warned = true
        sound.whee(0.9)
        screen.hint(STALL_WORDS.panics, 7)
        return game.say(PULP, 'panics', false)
      }
      if (!bonks && helped < 2) {
        helped++
        return game.say(PLUM, 'helps', false)
      }
      return game.say(PULP, seen.panics ? 'panics' : 'frenzy', false)
    }
    if (state !== 'waits') return
    speaks = 11
    if (!greeted && !seen.tried) {
      greeted = true
      screen.hint(STALL_WORDS.first, 14)
    }
    game.say(PULP, 'waits', false)
  }
  function bar(dt) {
    goodbye = Math.max(0, goodbye - dt)
    if (!fighting() && !goodbye) return screen.boss(null)
    const look = state === 'stunned' ? 'stunned' : seen.covered > 0.6 ? 'flooded' : seen.panics ? 'panics' : ''
    screen.boss({ name: PULP.name, health: seen.health, fruit: seen.covered / 0.85, look, words: state === 'beaten' ? 'all squeezed out' : look === 'stunned' ? 'sees stars! Cleaning counts DOUBLE' : look === 'flooded' ? 'nearly ALL fruit!' : 'fruit everywhere' })
  }

  settle()
  for (const thing of [pulp, towers, display, ...crates.map(({ root: crate }) => crate)]) thing.visible = false
  return {
    root,
    places: patches,
    surfaces: STALL,
    solids: crates.map(({ solid }) => solid),
    rightTool: STALL_WORDS.rightTool,
    pokeables: [
      { get who() { return state === 'beaten' ? CALM : PULP }, center, radius: 0.55, get top() { return center.y + 1.05 }, get gone() { return state === 'none' }, react() { pulp.kick(5); sound.squish(0.6) } },
      { get who() { return state === 'beaten' ? CALM_PLUM : PLUM }, center: plumAt, radius: 0.2, get top() { return plumAt.y + 0.5 }, react() { plum.eyes.forEach((each) => each.kick(6, 4)); sound.squeak(1.8) } },
    ],
    get state() { return state },
    // Whether that stall is open again, so nobody rings its bell.
    get here() { return state !== 'none' },
    get fighting() { return fighting() },
    get holding() { return held.visible },
    get busy() { return fighting() && near(LEAVES) },
    // His song, or nothing special.
    get mood() {
      if (!near(LEAVES)) return null
      if (state === 'frenzy') return seen.panics ? 'pulp panics' : 'pulp'
      if (state === 'stunned') return 'pulp dizzy'
      if (goodbye) return 'hush' // for one moment, nothing is being sliced
      return state === 'waits' && near(HEARS) ? 'pulp waits' : null
    },
    aside, // where everybody else can watch without slipping
    show() {
      settle()
      state = '' // so everything gets put where it belongs
      become()
      perch = 1
      hop = null
      red = goodbye = 0
      speaks = 1
      greeted = false
      pulp.position.set(...PERCHES[1])
      pulp.rotation.set(0, 0, 0)
      pulp.settle()
      for (const crate of crates) crate.left = crate.nuts.length
      root.updateMatrixWorld(true)
      pulp.getWorldPosition(center).y += 0.78
      plum.root.getWorldPosition(plumAt)
    },
    showAll() {
      if (state === 'none') return
      for (const [id, patch] of Object.entries(patches)) {
        patch.soil(session().dirtPicture(id), EMPTY, false)
        patch.showAll()
      }
      for (const thing of [pulp, towers, display, held, ...stars, ...crates.map(({ root: crate }) => crate), ...thrown.map(({ nut }) => nut)]) thing.visible = true
      heaps.forEach((heap) => heap.put(0, 0, 1, 0, 0.1))
      spray(point.set(0, 1, 0), 'melon', 1)
    },
    leave() {
      held.visible = false
      screen.boss(null)
    },
    happened(event) {
      if (!HAPPENS[event.type]) return false
      HAPPENS[event.type](event)
      return true
    },
    // Q: where the fruit is.
    seek() {
      if (!fighting() || !near(HEARS)) return false
      for (const patch of [counter, street]) patch.find()
      screen.hint(STALL_WORDS.leftovers, 6)
      return true
    },
    // Where the arrow goes: to a coconut the first few times, and then to his head.
    guide() {
      if (state === 'waits' && near(13) && !seen.tried) return point.copy(center).setY(center.y + 1.15).clone()
      if (state !== 'frenzy' || bonks > 2 || !near(13)) return null
      if (held.visible) return point.copy(center).setY(center.y + 1.15).clone()
      const [closest] = crates.filter(({ left }) => left).sort((a, b) => a.middle.distanceTo(clean.body) - b.middle.distanceTo(clean.body))
      return closest ? closest.middle.clone().setY(closest.middle.y + 0.75) : null
    },
    // What E does here, or null if it's none of his business.
    hand(ray) {
      if (state === 'waits' && near(TALKS) && ray.distanceToPoint(center) < 0.85) return { words: seen.tried ? 'go again' : 'ask him to stop slicing', run: begin }
      if (held.visible) {
        const hits = aimed(ray)
        if (hits && state === 'stunned') return { words: 'wait until he gets up', run: () => sound.tick() }
        return { words: hits ? 'BONK him!' : 'throw the coconut', run: () => toss(ray) }
      }
      if (!fighting() || !near(HEARS)) return null
      const crate = crates.find(({ middle, left }) => left && ray.distanceToPoint(middle) < 0.55 && middle.distanceTo(ray.origin) < 2.9)
      return crate ? { words: 'grab a coconut', run: () => grab(crate) } : { words: '', run() {} }
    },
    // Says whether he keeps everybody else quiet.
    update(dt, time, { calm, mouth, free }) {
      become()
      const watched = near(WATCHES)
      if (watched) shiver(dt, time, { calm, mouth })
      if (state === 'none') return false
      clock += dt
      t += dt
      if (fighting() && !near(LEAVES)) {
        session().retreat()
        over()
        game.say(PULP, 'leaves')
        screen.hint(STALL_WORDS.left, 8)
      }
      bar(dt)
      flies(dt, { calm })
      chat(dt, { free })
      if (!watched) return false
      perform(dt, clock, { calm, mouth })
      pulp.getWorldPosition(center).y += 0.78
      return near(HEARS) && state !== 'beaten'
    },
    parts: { pulp, plum, crates, slices, thrown, held, counter, street, begin, start, get center() { return center }, spotAt, get seen() { return seen }, get t() { return t } },
  }
}
