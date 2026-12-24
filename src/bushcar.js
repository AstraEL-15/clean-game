// The morning after: glitter footprints all through town, and at the end of them a car that says it's a bush. Soap helps.
import * as THREE from 'three'
import { BUSH, BUSH_FANS } from './mischieflines.js'
import { Spring, box, clamp, group, lumpy, mesh, toon } from './look.js'
import { bubbleMaterial } from './particles.js'
import { createCar } from './street.js'
import { createCleaner, createFan, createGoldSponge, green, leaf } from './cast.js'
import { createPrints } from './starprints.js'
import { getaway } from './getaway.js'
import { melt } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const NOWHERE = { minX: 999, maxX: 999, minZ: 999, maxZ: 999 }
const SEATS = [[-0.34, 0.72, 0.2], [-0.98, 0.72, -0.44], [-0.92, 0.72, 0.02], [-0.98, 0.72, 0.46]]
const ENOUGH = 5 // bars of soap
const THROWS = 9.5 // meters
const FLIES = 0.42 // seconds, a bar of soap
const HEARS = 9 // meters
const PAVED = 0.075 // how much higher the street is than the ground
const WATCHES = 46 // farther than this, nobody can see whether they move
// Where the foam goes: [x, y, z, how big].
const FOAM = [[1.25, 0.86, 0.1, 1], [-0.45, 0.62, 0.86, 0.9], [0.5, 1.1, 0, 0.82], [-0.45, 0.62, -0.86, 0.9], [-1.62, 0.98, 0, 1.05]]
const BALLS = 15 // in each
const GLASS = 2 // which of those is the windshield
const RISES = 11.5 // seconds until he's a dot
const BODY = new THREE.Box3(V(-2.2, 0, -1), V(2.3, 2.15, 1))

// Something to hide behind. It isn't enough.
function twig(size) {
  const made = group(mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.42 * size, 7), toon(0x7a5230), [0, 0.2 * size, 0]))
  for (let i = 0; i < 6; i++) made.add(mesh(leaf(0.95 * size), green(), [0, (0.12 + i * 0.055) * size, 0], [0.7, i * 2.4, i % 2 ? 0.5 : -0.5]))
  return made
}

export function createBushCar(game, { words, ground }) {
  const { clean, particles, screen, session, sound, world } = game
  const root = group()
  const car = createCar()
  const sponge = createGoldSponge()
  sponge.root.position.set(1.42, 0.88, 0)
  sponge.root.rotation.y = Math.PI / 2 - 0.25
  sponge.root.scale.setScalar(0.62)
  // Leaves, everywhere he could reach. And a sign, in case somebody wonders.
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1
    const x = -1.9 + (i / 25) * 3.7
    const made = twig(0.8 + (i % 3) * 0.22)
    made.position.set(x, x > 0.55 ? 0.72 : 0.84, side * (x > 0.55 ? 0.62 : 0.76))
    made.rotation.set(side * (0.35 + (i % 4) * 0.12), i * 1.7, Math.sin(i * 5) * 0.4, 'YXZ')
    car.root.add(made)
  }
  for (const side of [1, -1]) {
    const sign = group(mesh(box(1.16, 0.4, 0.02, 0.008), toon(0xc99a62, { grain: 0.4 })), words.board(1.12, 0.36, [['THIS IS', 44], ['A BUSH', 62]], '#dcb27c', '#2b1745'))
    sign.children[1].position.z = 0.013
    sign.position.set(-0.42, 0.55, side * 0.9)
    sign.rotation.set(0, side > 0 ? 0 : Math.PI, side * 0.05)
    car.root.add(sign)
  }
  melt(car.root)
  car.root.add(sponge.root)
  // Wipers. He never had to use them before.
  const wipers = [-0.34, 0.22].map((z) => {
    const arm = group(mesh(box(0.02, 0.4, 0.03, 0.006).translate(0, 0.2, 0), toon(0x2b1745)))
    arm.position.set(0.63, 0.92, z)
    arm.rotation.order = 'ZYX'
    arm.rotation.z = 0.62
    car.root.add(arm)
    return arm
  })
  const cleaner = createCleaner()
  const fans = [0xff9dc8, 0xffe066, 0xa6f0d0].map(createFan)
  const crowd = [cleaner, ...fans]
  crowd.forEach((one, i) => {
    one.position.set(...SEATS[i])
    one.rotation.order = 'YXZ'
    car.root.add(one)
  })
  const twigs = cleaner.arms.map(({ hand }) => {
    const made = melt(twig(1.15))
    hand.add(made)
    return made
  })
  // One leaf each, on top. That's how you become a berry.
  fans.forEach((fan, i) => fan.body.add(mesh(leaf(1.5), green(), [0, 0.6, 0], [0.9, i, 0.4])))

  // --- Soap ---
  const lather = toon(0xffffff, { rim: 0.7, grain: 0.06, emissive: 0x9db4ff, emissiveIntensity: 0.28 })
  const foam = new THREE.InstancedMesh(lumpy(new THREE.SphereGeometry(1, 14, 10), 0.05, 3), lather, FOAM.length * BALLS)
  foam.castShadow = true
  foam.frustumCulled = false
  car.root.add(foam)
  const blobs = FOAM.flatMap(([x, y, z, big], slot) => Array.from({ length: BALLS }, (_, i) => {
    const [a, out] = [i * 2.4, Math.sqrt(i / BALLS) * 0.42 * big]
    const flat = Math.abs(z) > 0.5 // on a door
    return { slot, at: V(x + Math.cos(a) * out, y + (flat ? Math.sin(a) * out * 0.7 : 0.05 * Math.sin(i * 3)), z + (flat ? 0 : Math.sin(a) * out)), size: (0.2 - 0.1 * (i / BALLS)) * big }
  }))
  const grown = FOAM.map(() => new Spring(0, 120, 9))
  const matrix = new THREE.Matrix4()
  const turned = new THREE.Quaternion()
  const size = V()
  const at = V()
  const bars = Array.from({ length: 3 }, () => {
    const body = mesh(box(0.2, 0.09, 0.13, 0.04), toon(0xff9dd0, { rim: 0.8, grain: 0.1 }))
    body.visible = false
    root.add(body)
    return { body, t: 0, on: false, from: V(), to: V(), slot: 0, last: false }
  })
  const film = new THREE.InstancedMesh(new THREE.SphereGeometry(2.62, 48, 32), bubbleMaterial, 1)
  film.setMatrixAt(0, matrix.identity())
  film.position.y = 0.95
  film.renderOrder = 4
  film.frustumCulled = false
  film.visible = false
  car.root.add(film)

  const prints = createPrints(90)
  root.add(car.root, prints.root)

  let state = 'none' // then 'hides', 'rises' and 'gone'
  let plan = null
  let t = 0
  let hits = 0
  let thrown = 0
  let left = 0 // footprints that are still there
  let speaks = 0 // seconds until he says something again
  let covered = false // whether the foam still has to be drawn as it is
  let wiping = 0
  let noticed = false
  const home = V() // where the car stands
  const lift = V()
  const drift = V()
  const center = V()
  const chest = V()
  const back = V()
  const inside = new THREE.Ray()
  const turn = new THREE.Matrix4()
  const solid = { ...NOWHERE, top: 2.2 }

  // Puts the foam where it is by now.
  function froth() {
    blobs.forEach(({ slot, at: spot, size: big }, i) => {
      const smear = slot === GLASS && wiping > 0 ? Math.sin(wiping * 9 + i) * 0.05 : 0
      foam.setMatrixAt(i, matrix.compose(at.copy(spot).add(back.set(0, 0, smear * 3)), turned.identity(), size.setScalar(Math.max(0.0001, big * grown[slot].value * (slot === GLASS ? 1 + Math.min(0.55, wiping * 0.12) : 1)))))
    })
    foam.instanceMatrix.needsUpdate = true
  }
  function stand() {
    const { x, z, turn: way } = plan.car
    const [dx, dz] = [Math.cos(way), -Math.sin(way)]
    home.set(x, ground(x, z), z)
    car.root.position.copy(home)
    car.root.rotation.set(0, way, Math.atan2(ground(x + dx * 1.3, z + dz * 1.3) - ground(x - dx * 1.3, z - dz * 1.3), 2.6), 'YXZ')
    car.root.scale.setScalar(1)
    const [wide, deep] = [Math.abs(dx) * 2.05 + Math.abs(dz) * 0.95, Math.abs(dz) * 2.05 + Math.abs(dx) * 0.95]
    Object.assign(solid, { minX: x - wide, maxX: x + wide, minZ: z - deep, maxZ: z + deep })
  }
  function clear() {
    state = 'none'
    root.visible = film.visible = false
    Object.assign(solid, NOWHERE)
    ;[t, hits, thrown, speaks, wiping, noticed] = [0, 0, 0, 0, 0, false]
    twigs.forEach((each) => (each.visible = true))
    for (const spring of grown) Object.assign(spring, { value: 0, target: 0, speed: 0 })
    for (const bar of bars) bar.on = bar.body.visible = false
    froth()
  }
  // Where on the car he's looking, in its own coordinates, or null.
  function aim(ray) {
    if (state !== 'hides' || thrown >= ENOUGH || Math.hypot(home.x - ray.origin.x, home.z - ray.origin.z) > THROWS) return null
    car.root.updateWorldMatrix(true, false)
    inside.copy(ray).applyMatrix4(turn.copy(car.root.matrixWorld).invert())
    return inside.intersectBox(BODY, at) ? at : null
  }
  function toss() {
    const bar = bars.find(({ on }) => !on)
    if (!bar) return
    Object.assign(bar, { on: true, t: 0, slot: thrown++ })
    bar.from.copy(clean.freeHandAt)
    const [x, y, z] = FOAM[bar.slot]
    car.root.localToWorld(bar.to.set(x, y, z))
    bar.body.visible = true
    clean.fling()
    sound.swish()
    screen.dismissHint()
  }
  function hit({ slot, to }) {
    hits++
    grown[slot].target = 1
    grown[slot].speed = 9
    sound.splat()
    sound.foam()
    particles.bubbles(to, 26, 1.4)
    crowd.forEach((one) => one.kick(-4))
    speaks = 6
    if (hits === 3) {
      twigs.forEach((each) => (each.visible = false))
      particles.dust(to, V(0, 1.4, 0), 8)
      sound.squeak(0.7)
    }
    if (hits < ENOUGH) {
      game.say(BUSH, `hit${hits}`)
      if (hits % 2) game.add(BUSH_FANS, 'swoons')
      if (hits === 1) screen.hint('It STICKS! Give him more: <kbd>E</kbd>', 5)
      return
    }
    // That's plenty.
    state = 'rises'
    t = 0
    Object.assign(solid, NOWHERE)
    film.visible = true
    film.scale.setScalar(0.01)
    drift.set(home.x - clean.body.x, 0, home.z - clean.body.z).normalize()
    lift.set(0, 0, 0)
    sound.fwoomp()
    particles.bubbles(center, 50, 2.4)
    session().soapCar()
    game.save()
  }
  function rise(dt, still) {
    const before = t
    t += dt
    const pop = clamp(t / 0.55)
    film.scale.setScalar(Math.max(0.01, pop * (1 + 0.16 * Math.sin(pop * Math.PI)) + (still ? 0 : 0.018 * Math.sin(t * 6))))
    const up = Math.max(0, t - 0.8)
    lift.set(drift.x, 0, drift.z).multiplyScalar(0.12 * Math.max(0, up - 2.2) ** 2.05).setY(0.5 * up + 0.24 * up ** 2)
    car.root.position.copy(home).add(lift)
    car.root.rotation.y += dt * 0.32 * clamp(up)
    if (!still) {
      car.root.rotation.z = Math.sin(t * 1.3) * 0.12 * clamp(up)
      car.root.rotation.x = Math.sin(t * 1.7) * 0.09 * clamp(up)
    }
    car.root.scale.setScalar(1 - 0.75 * clamp((t - RISES + 3) / 3) ** 2)
    const when = (moment, run) => before < moment && t >= moment && run()
    when(0.9, () => {
      sound.whee(1.2)
      game.say(BUSH, 'floats')
    })
    when(1.6, () => {
      clean.cheer()
      screen.hint('<b>Up, up and away!</b> Cleaner will leave you alone for a few days', 9)
    })
    when(4.6, () => game.say(BUSH, 'away'))
    when(7.6, () => game.add(BUSH_FANS, 'swoons'))
    if (up < 3 && Math.random() < dt * 9) particles.bubbles(at.copy(car.root.position).add(V(0, -0.8, 0)), 2, 1)
    // His footprints go with him, the last one first.
    left = Math.max(0, left - dt * plan.prints.length * 0.16)
    prints.keep(left)
    if (t < RISES) return
    sound.ting()
    particles.stars(car.root.position, 14, 1.6)
    state = 'gone'
    car.root.visible = false
  }
  function act(dt, time, { still, mouth }) {
    const near = Math.hypot(home.x - clean.body.x, home.z - clean.body.z)
    const spotted = near < HEARS || state === 'rises'
    const sway = still ? 0 : 1
    back.copy(world.lookAt)
    crowd.forEach((one, i) => {
      one.rest()
      one.look.copy(back)
      if (!spotted) one.look.copy(car.root.localToWorld(at.set(9, 1, SEATS[i][2]))) // nothing to see here
      const [left3, right3] = one.hands
      if (one === cleaner) {
        one.sleep = 0.3
        one.open = mouth.speaker?.name === BUSH.name ? mouth.open : 0
        const facing = spotted ? Math.atan2(clean.body.x - home.x, clean.body.z - home.z) - car.root.rotation.y : Math.PI / 2
        one.rotation.y += Math.atan2(Math.sin(facing - one.rotation.y), Math.cos(facing - one.rotation.y)) * (1 - Math.exp(-dt * 5))
        if (state === 'rises') {
          one.brow = -0.9
          one.smile = -0.5
          one.lift = 0.6
          left3.set(-0.5, 1.2 + 0.1 * Math.sin(time * 14) * sway, 0.3)
          right3.set(0.5, 1.2 + 0.1 * Math.cos(time * 14) * sway, 0.3)
        } else if (hits >= 3) {
          // Rubbing makes it better, somebody told him once.
          one.brow = -0.7
          one.smile = -0.3
          left3.set(-0.2 + 0.18 * Math.sin(time * 11) * sway, 0.85, 0.62)
          right3.set(0.2 + 0.18 * Math.sin(time * 11) * sway, 0.95, 0.62)
        } else {
          one.smile = spotted ? 0.95 : 0.2
          one.brow = spotted ? 0.7 : 0
          const rustle = spotted ? 0.05 * Math.sin(time * 16) * sway : 0.012 * Math.sin(time * 2) * sway
          left3.set(-0.36, 0.86 + rustle, 0.34)
          right3.set(0.36, 0.86 - rustle, 0.34)
        }
      } else {
        one.open = mouth.speaker?.name === BUSH_FANS.name && i === 1 + (Math.floor(time / 4) % 3) ? mouth.open : 0
        one.happy = hits > 0 && Math.sin(time * 1.7 + i * 2) > -0.3
        one.rotation.y = cleaner.rotation.y
        const beat = hits ? 0.1 : 0.02
        one.position.y = SEATS[i][1] + Math.max(0, Math.sin(time * 8 + i * 2)) * beat * sway
        left3.set(-0.2, 0.5 + Math.sin(time * 13 + i) * beat * sway, 0.18)
        right3.set(0.2, 0.5 - Math.sin(time * 13 + i) * beat * sway, 0.18)
      }
      one.update(dt, time)
    })
  }

  clear()
  return {
    root, solid,
    // For the wagon and for fingers.
    pokeables: [
      { who: BUSH, center, radius: 0.62, get top() { return center.y + 1 }, get gone() { return state !== 'hides' }, react() { cleaner.kick(4); sound.thud(0.2); particles.dust(center, V(0, 0.8, 0), 4) } },
      { who: BUSH_FANS, center: chest, radius: 0.5, get top() { return chest.y + 0.7 }, get gone() { return state !== 'hides' }, react() { fans.forEach((fan) => fan.kick(5)); sound.squeak(1.2) } },
    ],
    get state() { return state },
    get hits() { return hits },
    get plan() { return plan },
    // The way things are this morning. Nothing happens to anybody who isn't up to something.
    show() {
      clear()
      const act = session().mischief()
      if (act?.kind !== 'dirties' || act.soaped) return
      plan = getaway(act.house)
      if (!plan) return
      state = 'hides'
      root.visible = car.root.visible = true
      stand()
      prints.lay(plan.prints, (x, z) => ground(x, z) + PAVED)
      left = plan.prints.length
      cleaner.rotation.y = Math.PI / 2
      center.copy(car.root.localToWorld(V(-0.34, 1.5, 0.2)))
      chest.copy(car.root.localToWorld(V(-0.98, 1.05, 0)))
    },
    showAll() {
      root.visible = car.root.visible = film.visible = true
      bars.forEach(({ body }) => (body.visible = true))
    },
    // Whether he's following the trail, or found what's at the end of it.
    chased: (x, z) => state === 'rises' || (state === 'hides' && (Math.hypot(home.x - x, home.z - z) < 13 || plan.prints.some((print) => Math.hypot(print.x - x, print.z - z) < 3.5))),
    // Where the pointer goes, once he's close to it.
    guide: (x, z) => (state === 'hides' && Math.hypot(home.x - x, home.z - z) < 17 ? V(home.x, home.y + 2.75, home.z) : null),
    hand: (ray) => (aim(ray) ? { words: hits ? 'throw more soap' : 'throw soap at the bush', run: toss } : null),
    update(dt, time, { calm: still, mouth, free }) {
      if (state === 'none' || state === 'gone') return false
      const { x, z } = clean.body
      const far = Math.hypot(home.x - x, home.z - z)
      for (const bar of bars) {
        if (!bar.on) continue
        bar.t += dt
        const k = clamp(bar.t / FLIES)
        bar.body.position.lerpVectors(bar.from, bar.to, k).y += Math.sin(k * Math.PI) * 0.9
        bar.body.rotation.set(bar.t * 14, bar.t * 9, 0)
        if (Math.random() < dt * 30) particles.bubbles(bar.body.position, 1, 0.3)
        if (k < 1) continue
        bar.on = bar.body.visible = false
        hit(bar)
      }
      if (state === 'rises') rise(dt, still)
      if (state === 'gone') return true
      if (hits >= 3) {
        wiping += dt
        wipers.forEach((arm, i) => (arm.rotation.x = Math.sin(time * 9) * 0.75 + (i ? 0.1 : -0.1)))
      } else wipers.forEach((arm) => (arm.rotation.x = 1.25))
      const moving = grown.some((spring) => Math.abs(spring.target - spring.value) > 0.004 || Math.abs(spring.speed) > 0.02)
      if (moving) for (const spring of grown) spring.update(dt)
      if (moving || (wiping > 0 && !still) || covered) froth()
      covered = moving
      // Glitter does what glitter does.
      if (!still && plan.prints.length && Math.random() < dt * 5) {
        const { x: px, z: pz } = plan.prints[Math.floor(Math.random() * Math.max(1, left - 1))]
        if (Math.hypot(px - x, pz - z) < 16) particles.stars(at.set(px, ground(px, pz) + 0.08, pz), 1, 0.3)
      }
      if (far > WATCHES && state === 'hides') return false
      act(dt, time, { still, mouth })
      car.lamps.forEach((lamp) => lamp.update(dt, far < HEARS ? world.lookAt : car.look))
      sponge.look.copy(world.lookAt)
      sponge.update(dt)
      if (state !== 'hides') return true
      speaks = Math.max(0, speaks - dt)
      if (far > HEARS || !free || screen.busy || speaks) return far < HEARS
      speaks = 8
      if (!noticed) {
        noticed = true
        sound.honk()
        screen.hint('That bush has WHEELS. Look at it and press <kbd>E</kbd> to throw soap at it', 14)
      }
      game.say(BUSH, 'hides', false)
      if (Math.random() < 0.5) game.add(BUSH_FANS, 'hides')
      return true
    },
    parts: { car, cleaner, fans, toss },
  }
}
