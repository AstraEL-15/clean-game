// A safe who keeps his mouth shut, and what he keeps in it.
import * as THREE from 'three'
import { eyes } from './folks.js'
import { COLORS, Spring, box, clamp, group, lumpy, mesh, painting, smooth, toon } from './look.js'
import { melt, moving } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const flat = { cast: false, receive: false }
const WIDE = 1.38 // radians his jaw drops
const FLIES = 0.75 // seconds from his tongue to Clean's pocket

// A bar of solid gold, with sunglasses. It's bright in there next to herself.
export function createGoldie() {
  const gold = toon(0xffc21a, { rim: 1 })
  const dark = new THREE.MeshBasicMaterial({ color: COLORS.ink })
  const soap = group(
    mesh(box(0.23, 0.135, 0.085, 0.04, 0.003), gold),
    mesh(new THREE.TorusGeometry(0.075, 0.005, 6, 40).scale(1.18, 0.62, 1), toon(0xffe58a, { rim: 0.6 }), [0, 0, 0.043], [0, 0, 0], flat),
    ...[-0.042, 0.042].map((x) => mesh(new THREE.SphereGeometry(0.03, 20, 14).scale(1.15, 0.85, 0.35), dark, [x, 0.018, 0.05], [0, 0, 0], flat)),
    ...[-0.05, 0.034].map((x) => mesh(new THREE.CapsuleGeometry(0.0035, 0.014, 3, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), [x, 0.026, 0.0605], [0, 0, -0.7], flat)),
    mesh(new THREE.CapsuleGeometry(0.0045, 0.2, 3, 8).rotateZ(Math.PI / 2), dark, [0, 0.03, 0.047], [0, 0, 0], flat),
  )
  const lips = moving(mesh(new THREE.SphereGeometry(0.016, 16, 12).scale(1.5, 1, 0.4), toon(0xe0345f, { rim: 0.5 }), [0, -0.034, 0.045], [0, 0, 0], flat))
  soap.add(lips)
  melt(soap)
  return { soap, lips }
}

// at: [x, z] of his back in the middle. turn: which way he looks. lamps: how many problems a house has.
export function createVaultaire({ at: [x, z], turn, lamps: count }) {
  const steel = toon(0x5a6cb8, { rim: 0.7 })
  const plate = toon(0x7287d6, { rim: 0.6 })
  const gold = toon(0xffc21a, { rim: 0.9 })
  const velvet = toon(0x8e2a6b, { rim: 0.5, grain: 0.4 })
  const wool = toon(0xfffaf2, { rim: 0.8, grain: 0.3 })
  const [W, D, H] = [0.66, 0.5, 0.94]
  const dial = moving(group(
    mesh(new THREE.CylinderGeometry(0.078, 0.086, 0.05, 30).rotateX(Math.PI / 2), gold, [0, 0, 0.02]),
    ...Array.from({ length: 12 }, (_, i) => mesh(box(0.007, 0.018, 0.006, 0.002), toon(0x5a3a00), [Math.sin(i * 0.5236) * 0.062, Math.cos(i * 0.5236) * 0.062, 0.046], [0, 0, -i * 0.5236], flat)),
    mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.055, 22).rotateX(Math.PI / 2), gold, [0, 0, 0.06]),
  ))
  dial.position.set(0, 0.6, D + 0.005)
  const look = eyes(0.088, 0x5a6cb8, [[-0.115, 0.74, D - 0.01], [0.115, 0.74, D - 0.01]], { sleepy: 0.24 })
  const bulbs = Array.from({ length: count }, (_, i) => {
    const lamp = moving(mesh(new THREE.SphereGeometry(0.024, 16, 12), new THREE.MeshBasicMaterial({ color: 0x3b2a55 }), [(i - (count - 1) / 2) * 0.092, H - 0.075, D + 0.012], [0, 0, 0], flat))
    return lamp
  })
  // His jaw: a drawer front, hinged at the bottom, with a cushion for a tongue.
  const label = painting(256, 128, (g) => {
    g.fillStyle = '#7287d6'
    g.fillRect(0, 0, 256, 128)
    g.strokeStyle = '#4c5da6'
    g.lineWidth = 7
    g.beginPath()
    g.roundRect(14, 14, 228, 100, 18)
    g.stroke()
    // Two rows of teeth, always clenched.
    g.fillStyle = '#ffffff'
    for (let i = 0; i < 6; i++) for (const y of [38, 68]) {
      g.beginPath()
      g.roundRect(49 + i * 27, y, 23, 26, 6)
      g.fill()
    }
  })
  const jaw = group(
    mesh(box(W - 0.09, 0.3, 0.05, 0.02), plate, [0, 0.15, 0]),
    mesh(new THREE.PlaneGeometry(W - 0.15, 0.255), toon(0xffffff, { map: label, rim: 0 }), [0, 0.15, 0.0262], [0, 0, 0], flat),
    mesh(lumpy(new THREE.SphereGeometry(0.2, 26, 16).scale(1.06, 0.2, 0.72), 0.006, 14), velvet, [0, 0.15, -0.045], [Math.PI / 2, 0, 0]),
  )
  moving(jaw)
  jaw.position.set(0, 0.11, D - 0.02)
  const glow = new THREE.MeshBasicMaterial({ color: 0xffd76a })
  const shine = moving(mesh(new THREE.PlaneGeometry(W - 0.12, 0.3), glow, [0, 0.26, D - 0.12], [0, 0, 0], flat))
  // Everybody wore one of these, back when he was forged.
  const curl = (cx, cy, cz, size, long) => mesh(new THREE.TorusGeometry(size, size * 0.52, 10, 22).scale(1, 1, long), wool, [cx, cy, cz])
  const wig = group(
    ...Array.from({ length: 9 }, (_, i) => mesh(lumpy(new THREE.SphereGeometry(0.115, 18, 12), 0.012, 14), wool, [Math.sin((i - 4) * 0.42) * 0.29, H + 0.02 + Math.cos((i - 4) * 0.42) * 0.09, D * 0.5 + (i % 2 ? 0.1 : -0.03)])),
    ...[-1, 1].flatMap((side) => [0, 1, 2].map((i) => curl(side * (W / 2 + 0.045), H - 0.09 - i * 0.135, D * 0.62, 0.052, 2.2))),
    // A quill, for when he thinks of something.
    mesh(lumpy(new THREE.SphereGeometry(0.05, 14, 12).scale(0.5, 3.2, 0.12), 0.003, 30), toon(0xff7db0, { rim: 0.7 }), [0.27, H + 0.24, 0.2], [0.1, 0.3, -0.45]),
  )
  const body = group(
    mesh(box(W, H - 0.44, D, 0.05, 0.004), steel, [0, 0.44 + (H - 0.44) / 2, D / 2]),
    ...[-1, 1].map((side) => mesh(box(0.05, 0.4, D, 0.02), steel, [side * (W / 2 - 0.025), 0.26, D / 2])),
    mesh(box(W, 0.4, 0.05, 0.02), steel, [0, 0.26, 0.03]),
    mesh(box(W, 0.07, D, 0.025), steel, [0, 0.085, D / 2]),
    mesh(box(W - 0.06, 0.32, 0.03, 0.01), velvet, [0, 0.26, D - 0.2]),
    mesh(box(W - 0.05, H - 0.5, 0.03, 0.03), plate, [0, 0.72, D]),
    ...[-1, 1].flatMap((side) => [0.05, D - 0.06].map((deep) => mesh(new THREE.SphereGeometry(0.05, 16, 12).scale(1, 0.8, 1), gold, [side * (W / 2 - 0.07), 0.035, deep]))),
    ...[-1, 1].flatMap((side) => [0.5, 0.86].map((y) => mesh(new THREE.SphereGeometry(0.014, 10, 8), gold, [side * (W / 2 - 0.05), y, D + 0.012], [0, 0, 0], flat))),
    // Eyebrows. He's skeptical.
    ...[-1, 1].map((side) => mesh(new THREE.CapsuleGeometry(0.015, 0.09, 4, 10), wool, [side * 0.12, 0.838 + (side > 0 ? 0.012 : 0), D + 0.05], [0, 0, Math.PI / 2 + side * (side > 0 ? 0.28 : -0.05)], flat)),
    wig, dial, jaw, shine, ...look, ...bulbs,
  )
  const { soap, lips } = createGoldie()
  body.add(soap)
  melt(jaw)
  melt(body)
  body.position.set(x, 0, z)
  body.rotation.y = turn
  const mouthAt = V(0, 0.34, D + 0.2).applyAxisAngle(V(0, 1, 0), turn).add(body.position)
  const middle = V(0, 0.62, D * 0.7).applyAxisAngle(V(0, 1, 0), turn).add(body.position)
  const squash = new Spring(1, 210, 8)
  const spin = new Spring(0, 40, 4)
  let open = 0
  let opened = false
  let there = true // whether she's still in there
  let lit = 0
  let flight = null // { from, to, time, then } on the way to his pocket
  let talking = 0
  let chatter = 0
  const [dim, bright] = [new THREE.Color(0x3b2a55), new THREE.Color(0xffe14d)]
  const spot = V()

  return {
    body, soap,
    mouth: mouthAt,
    pokeable: {
      who: null, // whoever puts him there says what he says
      center: middle, radius: 0.42, top: 1.2,
      react(world) {
        squash.speed = -3
        spin.speed += 16
        look.forEach((eye) => eye.kick(4 - Math.random() * 8, 6))
        world.sound.thud(0.3)
        world.sound.tick()
      },
    },
    // How many lamps are on. Says whether that's news.
    light(many) {
      if (many === lit) return false
      const news = many > lit
      lit = many
      bulbs.forEach(({ material }, i) => material.color.copy(i < lit ? bright : dim))
      return news
    },
    // open: with his mouth open. full: with her still in it.
    set(isOpen, full) {
      opened = isOpen
      open = isOpen && full ? 1 : 0
      there = full
      flight = null
    },
    open() {
      opened = true
      squash.speed = -4
      spin.speed += 40
    },
    // She flies off to wherever that is.
    release(to, then) {
      flight = { from: soap.getWorldPosition(V()), to, time: 0, then }
      there = false
    },
    get waiting() { return opened && there && open > 0.9 },
    set talking(on) { talking = on },
    set chatter(on) { chatter = on },
    showAll: () => (soap.visible = true),
    update(dt, t, { calm, lookAt, hop, particles }) {
      const wide = opened && (there || flight) ? 1 : 0
      open += clamp(wide - open, -dt * 2.6, dt * 1.7)
      if (hop) squash.speed -= 1.8
      const tall = clamp(squash.update(dt), 0.75, 1.25)
      body.scale.set(1 + (1 - tall) * 0.35, tall, 1 + (1 - tall) * 0.35)
      dial.rotation.z = -spin.update(dt) * 0.4 - (calm ? 0 : Math.sin(t * 0.7) * 0.3 + talking * Math.sin(t * 17) * 0.12)
      // Bounces once when it hits the end.
      const drop = smooth(0, 0.7, open) - 0.12 * Math.sin(clamp((open - 0.7) / 0.3) * Math.PI)
      jaw.rotation.x = drop * WIDE + (open ? 0 : talking * 0.13)
      glow.color.set(0xffd76a).multiplyScalar(0.55 + 0.45 * open)
      shine.visible = there || Boolean(flight)
      look.forEach((eye) => eye.update(dt, lookAt))
      lips.scale.y = 0.4 + chatter * 1.6
      soap.visible = there || Boolean(flight)
      if (flight) {
        flight.time += dt
        const k = clamp(flight.time / FLIES)
        spot.lerpVectors(flight.from, flight.to(), smooth(0, 1, k))
        spot.y += Math.sin(k * Math.PI) * 0.3
        soap.position.copy(body.worldToLocal(spot))
        soap.rotation.set(0, t * (calm ? 1 : 9), 0)
        soap.scale.setScalar(1 - 0.6 * k * k)
        particles.stars(flight.from.clone().lerp(flight.to(), k), 2, 0.12)
        if (k === 1) {
          const { then } = flight
          flight = null
          then()
        }
        return
      }
      const out = smooth(0.45, 1, open)
      soap.scale.setScalar(1)
      soap.position.set(0, 0.24 + out * 0.17 + (calm ? 0 : Math.sin(t * 2.1) * 0.012 * out), D - 0.13 + out * 0.27)
      soap.rotation.set(-0.12 * out, calm ? 0.25 : Math.sin(t * 0.9) * 0.55 * out, 0)
      if (there && out === 1 && Math.random() < dt * 5) particles.stars(soap.getWorldPosition(spot), 1, 0.26)
    },
  }
}
