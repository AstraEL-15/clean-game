// Treasure Chester: a chest at the bottom of a tank, who opens every ten seconds and lets out one bubble. And what has been snoring in him.
import * as THREE from 'three'
import { CHEST } from './aquariumhouse.js'
import { eyes } from './folks.js'
import { Spring, box, clamp, group, lumpy, mesh, smooth, toon } from './look.js'
import { melt, moving } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const flat = { cast: false, receive: false }
const EVERY = 10 // seconds between bubbles
const GAPES = 0.62 // radians, for a bubble
const WIDE = 1.55 // and for good
export const FLIES = 0.75 // seconds from his cushion to Clean's pocket
const [W, D, H] = [0.86, 0.52, 0.36]

// Eleven years old, very round, and full of advice. She has never been let out to give any.
export function createPearl() {
  const shine = toon(0xfff4fb, { rim: 1, grain: 0.05, emissive: 0xffc6ea, emissiveIntensity: 0.28 })
  const ink = new THREE.MeshBasicMaterial({ color: 0x4a2a5e })
  const gold = toon(0xffc21a, { rim: 1 })
  const pearl = group(
    mesh(new THREE.SphereGeometry(0.115, 34, 24), shine),
    // Reading glasses, on a pearl.
    ...[-0.043, 0.043].map((x) => mesh(new THREE.TorusGeometry(0.033, 0.0055, 8, 26), gold, [x, 0.022, 0.108], [0, x * 4, 0], flat)),
    mesh(new THREE.CapsuleGeometry(0.004, 0.02, 3, 6).rotateZ(Math.PI / 2), gold, [0, 0.028, 0.117], [0, 0, 0], flat),
    ...[-0.043, 0.043].map((x) => mesh(new THREE.SphereGeometry(0.0125, 12, 10), ink, [x, 0.02, 0.108], [0, 0, 0], flat)),
    ...[-0.066, 0.066].map((x) => mesh(new THREE.SphereGeometry(0.02, 14, 10).scale(1, 0.7, 0.4), toon(0xff9dc8, { rim: 0.4 }), [x, -0.022, 0.092], [0, x * 6, 0], flat)),
    mesh(new THREE.SphereGeometry(0.03, 16, 10).scale(1, 0.8, 1), toon(0xe9d6ff, { rim: 0.8 }), [0, 0.122, -0.012]), // a bun
  )
  const lips = moving(mesh(new THREE.SphereGeometry(0.016, 16, 12).scale(1.4, 1, 0.4), toon(0xe0345f, { rim: 0.5 }), [0, -0.04, 0.107], [0, 0, 0], flat))
  pearl.add(lips)
  melt(pearl)
  return { pearl, lips }
}

// lamps: how many problems a house has. onBubble(at): lets one go.
export function createChester({ lamps: count, onBubble }) {
  const wood = toon(0xb5652f, { rim: 0.5, grain: 0.5 })
  const plank = toon(0x8e4820, { rim: 0.4, grain: 0.5 })
  const gold = toon(0xffc21a, { rim: 0.9 })
  const bone = toon(0xfffaf0, { rim: 0.6 })
  const ink = new THREE.MeshBasicMaterial({ color: 0x2b1745 })
  const velvet = toon(0x8e2a6b, { rim: 0.5, grain: 0.4 })
  const barrel = (radius, long) => new THREE.CylinderGeometry(radius, radius, long, 36, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2)
  // His lid, hinged at the back.
  const look = eyes(0.085, 0xb5652f, [[-0.15, 0.2, D + 0.0], [0.15, 0.2, D + 0.0]], { sleepy: 0.22 })
  const lid = group(
    mesh(barrel(D / 2, W).translate(0, 0, D / 2).scale(1, 0.86, 1), wood),
    ...[-W / 2 + 0.06, 0, W / 2 - 0.06].map((x) => mesh(barrel(D / 2 + 0.018, 0.075).translate(0, 0, D / 2).scale(1, 0.86, 1), gold, [x, 0, 0])),
    mesh(box(W + 0.02, 0.05, D + 0.02, 0.018, 0.003), plank, [0, 0.01, D / 2]),
    ...look,
  )
  moving(lid)
  lid.position.set(0, H, 0)
  // One pearl along the front of him for everything that's in order again.
  const bulbs = Array.from({ length: count }, (_, i) => moving(mesh(new THREE.SphereGeometry(0.027, 16, 12), new THREE.MeshBasicMaterial({ color: 0x5b3a2a }), [(i - (count - 1) / 2) * 0.1, H - 0.055, D + 0.022], [0, 0, 0], flat)))
  // Keith.
  const keith = moving(group(
    mesh(lumpy(new THREE.SphereGeometry(0.075, 22, 16).scale(1, 0.92, 0.6), 0.003, 9), bone, [0, 0.02, 0]), mesh(box(0.085, 0.05, 0.05, 0.016, 0.002), bone, [0, -0.052, 0.008]),
    ...[-0.028, 0.028].map((x) => mesh(new THREE.SphereGeometry(0.02, 14, 10).scale(1, 1.1, 0.5), ink, [x, 0.018, 0.04], [0, 0, 0], flat)), mesh(new THREE.ConeGeometry(0.009, 0.018, 3), ink, [0, -0.012, 0.047], [0, 0, 0], flat),
    ...[-0.022, 0, 0.022].map((x) => mesh(box(0.004, 0.03, 0.006, 0.001), ink, [x, -0.056, 0.033], [0, 0, 0], flat)), mesh(new THREE.TorusGeometry(0.105, 0.014, 10, 30), gold, [0, -0.008, -0.012]),
  ))
  keith.position.set(0, 0.155, D + 0.03)
  const body = group(
    mesh(box(W, H, D, 0.03, 0.005), wood, [0, H / 2, D / 2]),
    ...[0.12, 0.235].map((y) => mesh(box(W + 0.008, 0.012, D + 0.008, 0.004), plank, [0, y, D / 2])),
    ...[-W / 2 + 0.06, W / 2 - 0.06].map((x) => mesh(box(0.075, H + 0.01, D + 0.03, 0.012), gold, [x, H / 2, D / 2])),
    ...[-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.07, 0.014, 8, 22), gold, [side * (W / 2 + 0.02), 0.2, D / 2], [0, Math.PI / 2, 0])),
    // Coins, a string of beads, and a cushion that somebody has been lying on.
    mesh(lumpy(new THREE.SphereGeometry(0.2, 26, 14).scale(1.75, 0.34, 1), 0.01, 9), velvet, [0, H - 0.015, D / 2]),
    ...Array.from({ length: 13 }, (_, i) => mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.01, 16), gold, [(i % 2 ? 1 : -1) * (0.23 + ((i * 0.37) % 0.13)), H - 0.02 + (i % 4) * 0.011, 0.1 + ((i * 0.618) % 1) * 0.32], [(i % 3) * 0.35, 0, (i % 5) * 0.2 - 0.4])),
    ...Array.from({ length: 9 }, (_, i) => mesh(new THREE.SphereGeometry(0.018, 12, 8), toon([0xff5f93, 0x37c8a8, 0x4f9df0][i % 3], { rim: 0.8 }), [0.2 + i * 0.024, H + 0.012 - Math.abs(i - 3) * 0.006, 0.42 + Math.sin(i) * 0.03])),
    lid, keith, ...bulbs,
  )
  const { pearl, lips } = createPearl()
  body.add(pearl)
  melt(lid)
  melt(body)
  const z = CHEST.z - D / 2
  body.position.set(CHEST.x, 0, z)
  const mouthAt = V(CHEST.x, 0.5, CHEST.z + 0.1)
  const squash = new Spring(1, 210, 8)
  const nod = new Spring(0, 130, 5)
  let open = 0
  let opened = false
  let there = true // whether she's still in there
  let lit = 0
  let flight = null // { from, to, time, then } on the way to his pocket
  let talking = 0
  let chatter = 0
  let clock = 4 // seconds until the next bubble
  let gapes = 0 // seconds he still stays open for this one
  const [dim, bright] = [new THREE.Color(0x5b3a2a), new THREE.Color(0xfff0a8)]
  const spot = V()

  return {
    body, pearl,
    mouth: mouthAt,
    pokeable: {
      who: null, // whoever puts him there says what he says
      center: V(CHEST.x, 0.36, CHEST.z + 0.06), radius: 0.44, top: 1.05,
      react(world) {
        squash.speed = -3
        nod.speed += 15
        look.forEach((eye) => eye.kick(4 - Math.random() * 8, 6))
        world.sound.thud(0.3)
        if (!opened) clock = Math.min(clock, 0.25)
      },
    },
    // How many pearls are lit. Says whether that's news.
    light(many) {
      if (many === lit) return false
      const news = many > lit
      lit = many
      bulbs.forEach(({ material }, i) => material.color.copy(i < lit ? bright : dim))
      return news
    },
    // open: wide open. full: with her still in it.
    set(isOpen, full) {
      opened = isOpen
      open = isOpen && full ? 1 : 0
      there = full
      flight = null
    },
    open() {
      opened = true
      squash.speed = -4
      nod.speed += 30
    },
    // She flies off to wherever that is.
    release(to, then) {
      flight = { from: pearl.getWorldPosition(V()), to, time: 0, then }
      there = false
    },
    get waiting() { return opened && there && open > 0.9 },
    set talking(on) { talking = on },
    set chatter(on) { chatter = on },
    showAll: () => (pearl.visible = true),
    update(dt, t, { calm, lookAt, hop, particles }) {
      const wide = opened && (there || flight) ? 1 : 0
      open += clamp(wide - open, -dt * 2.4, dt * 1.6)
      if (!wide && (clock -= dt) <= 0) {
        clock = EVERY
        gapes = 0.9
        squash.speed += 2.2
        onBubble(mouthAt)
      }
      gapes = Math.max(0, gapes - dt)
      if (hop) squash.speed -= 1.8
      const tall = clamp(squash.update(dt), 0.75, 1.25)
      body.scale.set(1 + (1 - tall) * 0.35, tall, 1 + (1 - tall) * 0.35)
      const burp = Math.sin(clamp(gapes / 0.9) * Math.PI) * GAPES
      const drop = smooth(0, 0.7, open) - 0.1 * Math.sin(clamp((open - 0.7) / 0.3) * Math.PI)
      lid.rotation.x = -Math.max(drop * WIDE, burp, talking * 0.24)
      keith.rotation.z = nod.update(dt) * 0.06 + (calm ? 0 : Math.sin(t * 0.8) * 0.04)
      look.forEach((eye) => eye.update(dt, lookAt))
      lips.scale.y = 0.4 + chatter * 1.6
      pearl.visible = there || Boolean(flight)
      if (flight) {
        flight.time += dt
        const k = clamp(flight.time / FLIES)
        spot.lerpVectors(flight.from, flight.to(), smooth(0, 1, k))
        spot.y += Math.sin(k * Math.PI) * 0.3
        pearl.position.copy(body.worldToLocal(spot))
        pearl.rotation.set(0, t * (calm ? 1 : 9), 0)
        pearl.scale.setScalar(1 - 0.6 * k * k)
        particles.stars(flight.from.clone().lerp(flight.to(), k), 2, 0.12)
        if (k === 1) {
          const { then } = flight
          flight = null
          then()
        }
        return
      }
      // Asleep on her cushion, until it's time.
      const out = smooth(0.45, 1, open)
      const snore = calm || out ? 0 : Math.sin(t * 1.9) * 0.035
      pearl.scale.setScalar(1 + snore)
      pearl.position.set(0, H + 0.085 + out * 0.2 + (calm ? 0 : Math.sin(t * 2.1) * 0.014 * out), D / 2 + out * 0.2)
      pearl.rotation.set(-0.5 * (1 - out) - 0.1 * out, calm ? 0.25 : Math.sin(t * 0.9) * 0.5 * out, 0)
      if (there && out === 1 && Math.random() < dt * 5) particles.stars(pearl.getWorldPosition(spot), 1, 0.26)
    },
  }
}
