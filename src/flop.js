// What a limp piece of soap does on a wet floor: everything. When it happens is in limp.js. The physics come from Rapier, and only once somebody needs them.
import * as THREE from 'three'
import { clamp, ease } from './look.js'
import { createLimp, unsteady } from './limp.js'

const RAPIER = 'https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.19.3/rapier.mjs'
const STEP = 1 / 60
const AROUND = 7 // meters: whatever is further away, he won't hit
const LOW = 1.04 - 0.24 // how far under his eyes his middle is, see SITTING in clean.js
const PULLS = 0.45 // seconds that one tug lasts
const WORLD = 0x0001ffff
const TRUNK = 0x00020001
const LIMB = 0x00040001
// Where his arms and legs are fastened, how long they are, and how thick.
const LIMBS = [[-0.24, 0.2, 0.2, 0.055], [0.24, 0.2, 0.2, 0.055], [-0.1, -0.32, 0.14, 0.065], [0.1, -0.32, 0.14, 0.065]]

let physics = null
let coming = null
// Gets them ready, long before anybody hits the floor if there's time.
export const fetchPhysics = () => (coming ??= import(RAPIER).then(async (all) => {
  const api = all.World ? all : all.default
  await api.init()
  physics = api
}).catch(() => (coming = null))) // no internet, maybe later

// friends(): who's here and limp: [{ who, name, at }]. tell(what, more): the others hear about it. blocks(y): what's in the way.
export function createFlop(game, { friends, tell, blocks, settings }) {
  const { clean, particles, screen, sound } = game
  const limp = createLimp()
  const at = new THREE.Vector3()
  const was = new THREE.Vector3()
  const turn = new THREE.Quaternion()
  const flat = new THREE.Quaternion()
  const up = new THREE.Vector3()
  const slope = new THREE.Vector3()
  const straight = new THREE.Vector3(0, 1, 0)
  const spot = new THREE.Vector3()
  const hands = [new THREE.Vector3(), new THREE.Vector3()]
  let world = null
  let trunk = null
  let slab = null
  let limbs = []
  let owed = 0
  let lean = 0
  let wriggles = 0
  let speed = 0
  let slides = 0
  let tugged = null // { x, z, left } where a friend wants him
  let rubbed = 0 // seconds a friend's last rub still counts
  let looks = 0
  let holds = null // { who, since, told } the friend he's holding on to
  const V = (x, y, z) => ({ x, y, z })
  const ground = (x, z, y) => game.home().plan.ground?.(x, z, y) ?? 0

  function lets() {
    world?.free()
    world = trunk = slab = null
    limbs = []
    tugged = null
  }
  // Lies down, or gets thrown down. push: how fast he goes, x, y and z.
  function starts([px, py, pz]) {
    lets()
    if (!physics) return void fetchPhysics()
    const { body, look } = clean
    world = new physics.World(V(0, -13, 0))
    const fixed = world.createRigidBody(physics.RigidBodyDesc.fixed())
    const wall = (minX, maxX, minY, maxY, minZ, maxZ) => {
      if (maxX - minX < 0.01 || maxZ - minZ < 0.01 || maxY - minY < 0.01) return
      world.createCollider(physics.ColliderDesc.cuboid((maxX - minX) / 2, (maxY - minY) / 2, (maxZ - minZ) / 2)
        .setTranslation((minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2).setRestitution(0.5).setFriction(0.05).setCollisionGroups(WORLD), fixed)
    }
    const { minX, maxX, minZ, maxZ } = game.home().plan.bounds
    const [low, high] = [body.y - 6, body.y + 5]
    wall(minX - 1, minX, low, high, minZ, maxZ)
    wall(maxX, maxX + 1, low, high, minZ, maxZ)
    wall(minX, maxX, low, high, minZ - 1, minZ)
    wall(minX, maxX, low, high, maxZ, maxZ + 1)
    for (const each of blocks(body.y)) {
      if (each.minX > body.x + AROUND || each.maxX < body.x - AROUND || each.minZ > body.z + AROUND || each.maxZ < body.z - AROUND) continue
      wall(each.minX, each.maxX, Math.max(low, each.bottom ?? body.y - 0.5), Math.min(high, each.top ?? body.y + 2.4), each.minZ, each.maxZ)
    }
    // One piece of floor, that stays under him wherever he goes.
    slab = world.createRigidBody(physics.RigidBodyDesc.fixed().setTranslation(body.x, body.y - 0.25, body.z))
    world.createCollider(physics.ColliderDesc.cuboid(4, 0.25, 4).setFriction(0.05).setRestitution(0.3).setFrictionCombineRule(physics.CoefficientCombineRule.Min).setCollisionGroups(WORLD), slab)

    flat.setFromAxisAngle(straight, look.yaw + Math.PI)
    const middle = V(body.x, body.y + 0.72, body.z)
    trunk = world.createRigidBody(physics.RigidBodyDesc.dynamic().setTranslation(middle.x, middle.y, middle.z).setRotation(flat)
      .setLinearDamping(0.5).setAngularDamping(0.8).setLinvel(px, py, pz).setCcdEnabled(true))
    trunk.setAngvel(V((Math.random() - 0.5) * 5 - pz, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 5 + px), true)
    // Wet soap.
    world.createCollider(physics.ColliderDesc.roundCuboid(0.15, 0.27, 0.07, 0.06).setFriction(0.05).setRestitution(0.42).setDensity(9).setCollisionGroups(TRUNK), trunk)
    limbs = LIMBS.map(([x, y, long, thick]) => {
      const off = spot.set(x, y - long * 0.6, 0).applyQuaternion(flat)
      const limb = world.createRigidBody(physics.RigidBodyDesc.dynamic().setTranslation(middle.x + off.x, middle.y + off.y, middle.z + off.z).setRotation(flat).setLinvel(px, py, pz).setAngularDamping(1.6).setLinearDamping(0.2))
      world.createCollider(physics.ColliderDesc.capsule(long / 2, thick).setFriction(0.25).setRestitution(0.3).setDensity(1.4).setCollisionGroups(LIMB), limb)
      world.createImpulseJoint(physics.JointData.spherical(V(x, y, 0), V(0, long * 0.6, 0)), trunk, limb, true)
      return limb
    })
    at.set(middle.x, middle.y, middle.z)
    was.copy(at)
    owed = lean = slides = 0
  }
  const kicks = (x, y, z) => {
    if (!trunk) return
    const { x: vx, y: vy, z: vz } = trunk.linvel()
    trunk.setLinvel(V(clamp(vx + x, -9, 9), clamp(vy + y, -9, 5), clamp(vz + z, -9, 9)), true)
  }
  function steps(dt, { calm }) {
    const { x: vx, y: vy, z: vz } = trunk.linvel()
    for (owed = Math.min(0.1, owed + dt); owed >= STEP; owed -= STEP) {
      const now = trunk.translation()
      const floor = ground(now.x, now.z, now.y - 0.1)
      const tilt = (dx, dz) => {
        const up1 = ground(now.x + dx, now.z + dz, now.y) - ground(now.x - dx, now.z - dz, now.y)
        return Math.abs(up1) > 0.5 ? 0 : up1 / 0.5 // that's an edge, not a hill
      }
      slope.set(-tilt(0.25, 0), 1, -tilt(0, 0.25)).normalize()
      flat.setFromUnitVectors(straight, slope)
      slab.setRotation(flat, true)
      slab.setTranslation(V(now.x - slope.x * 0.25, floor - slope.y * 0.25, now.z - slope.z * 0.25), true)
      if (tugged) {
        const [dx, dz] = [tugged.x - now.x, tugged.z - now.z]
        const far = Math.hypot(dx, dz)
        if (far > 0.12) trunk.applyImpulse(V(dx * 34 * STEP * trunk.mass(), 0, dz * 34 * STEP * trunk.mass()), true)
        const is = trunk.linvel()
        trunk.setLinvel(V(is.x * 0.9, is.y, is.z * 0.9), true)
      }
      world.timestep = STEP
      world.step()
      // Through the floor is not a place.
      const then = trunk.translation()
      const least = ground(then.x, then.z, then.y + 0.3) + 0.08
      if (then.y < least - 0.3) trunk.setTranslation(V(then.x, least + 0.15, then.z), true), trunk.setLinvel(V(vx, 0.5, vz), true)
    }
    was.copy(at)
    at.copy(trunk.translation())
    turn.copy(trunk.rotation())
    const is = trunk.linvel()
    speed = Math.hypot(is.x, is.z)
    // It's not a quiet way to travel.
    const hit = Math.hypot(is.x - vx, is.y - vy, is.z - vz)
    if (hit > 2.2) {
      hit > 4.5 ? sound.thud(clamp(hit / 14, 0.15, 0.6)) : sound.boing()
      sound.squeak(3 + Math.random() * 4)
      particles.bubbles(at, Math.min(16, 3 + Math.round(hit * 2)), 0.7)
    }
    slides += speed * dt
    if (slides > 1.3 && at.y - ground(at.x, at.z, at.y) < 0.5) {
      slides = 0
      sound.squeak(1.5)
      particles.bubbles(spot.copy(at).setY(at.y - 0.1), 4, 0.4)
    }
    up.set(0, 1, 0).applyQuaternion(turn)
    const side = up.x * Math.cos(clean.look.yaw) - up.z * Math.sin(clean.look.yaw)
    lean = ease(lean, clamp(-side, -1, 1) * 0.42, 7, dt)
    limbs.slice(0, 2).forEach((limb, i) => {
      const { x, y, z } = limb.translation()
      spot.set(0, -0.2, 0).applyQuaternion(flat.copy(limb.rotation()))
      hands[i].set(x + spot.x, y + spot.y, z + spot.z)
    })
  }

  function goesDown(push) {
    game.dropAll()
    starts(push)
    game.sidekick?.hears({ type: 'flopped' })
  }
  const ride = { at: new THREE.Vector3(), speed: 0, lean: 0, rattle: 0, grip: null, limp: true }

  const flop = {
    get down() { return limp.down },
    get joking() { return limp.joking },
    get state() { return limp.state },
    get foamy() { return limp.foamy },
    get at() { return at },
    // How he's lying there, for the others: x, y, z, and the turn in three numbers.
    lies() {
      if (!trunk) return null
      const flip = turn.w < 0 ? -1 : 1
      return [at.x, at.y, at.z, turn.x * flip, turn.y * flip, turn.z * flip]
    },
    // What clean.js needs to know about it: he sits in something that moves by itself, only this time it's him.
    ride() {
      if (!limp.down || !trunk) return null
      ride.at.set(at.x, at.y - LOW, at.z)
      ride.speed = speed
      ride.lean = lean
      return ride
    },
    hug() {
      if (!limp.down || !trunk) return null
      turn.normalize()
      return { hands, turn: flat.setFromAxisAngle(straight, clean.look.yaw) }
    },
    // On purpose. True if that changed anything.
    lie() {
      if (limp.limp) return limp.stands() ? (up1(), true) : false
      if (!limp.flops()) return false
      const [dx, dz] = [-Math.sin(clean.look.yaw), -Math.cos(clean.look.yaw)]
      goesDown([dx * 1.8, 1.6, dz * 1.8])
      sound.whee(0.4)
      sound.sploort()
      screen.hint(game.firstTime('flopped') ? 'You went limp. You\'re wet soap now: <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> wriggles, <kbd>Space</kbd> flops, and friends can slide you around. <kbd>E</kbd> gets you up' : '<kbd>E</kbd> gets you up', 10)
      return true
    },
    // E, while he's down.
    stands() {
      if (limp.stands()) return up1(), true
      if (limp.limp) screen.hint('Your soap is all gone. Only a friend with a rag can get you up', 5)
      return false
    },
    // He landed after falling this far, at this speed. Says how much it bruises.
    falls(meters, velocity) {
      const bruise = limp.falls(meters)
      if (!bruise || limp.limp) return bruise
      goesDown([velocity.x * 1.1 + (Math.random() - 0.5), 3.4, velocity.z * 1.1 + (Math.random() - 0.5)])
      sound.whee(0.5)
      particles.bubbles(clean.body, 26, 1.2)
      particles.stars(spot.copy(clean.body).setY(clean.body.y + 0.8), 14, 0.7)
      return bruise
    },
    hop() {
      if (!limp.limp || wriggles > 0 || !trunk) return
      wriggles = 0.7
      kicks((Math.random() - 0.5) * 1.4, 3.6, (Math.random() - 0.5) * 1.4)
      trunk.setAngvel(V((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 14), true)
      sound.boing()
    },
    // A friend did something to him: see the bottom of this file.
    feels(what, more) {
      if (!limp.down) return
      if (what === 'shove' && more.every(Number.isFinite)) {
        const [dx, dz] = more
        kicks(dx, 0.7, dz)
        sound.whee(0.8)
        sound.squeaky()
        particles.bubbles(at, 14, 0.8)
      }
      if (what === 'drag' && more.every(Number.isFinite)) tugged = { x: more[0], z: more[1], left: PULLS }
      if (what === 'rub') {
        if (!rubbed) sound.squeaky()
        rubbed = PULLS
        particles.bubbles(at, 3, 0.4)
      }
    },
    reset() {
      limp.reset()
      lets()
      holds = null
      rubbed = 0
    },
    // walk: which way he'd like to go. soap: how much is left, from 0 to 1.
    update(dt, { walk, soap, calm, free }) {
      // If he might fall, better have it ready.
      if (!physics && !coming && (looks -= dt) < 0) {
        looks = 0.6
        const { x, y, z } = clean.body
        if (friends().length || [[2, 0], [-2, 0], [0, 2], [0, -2]].some(([dx, dz]) => ground(x + dx, z + dz, y) < y - 2.8)) fetchPhysics()
      }
      const deep = Boolean(game.home().deep)
      if (deep && soap < 0.4) fetchPhysics()
      rubbed = Math.max(0, rubbed - dt)
      for (const { type } of limp.pass(dt, { left: soap, deep, rubbed: rubbed > 0 })) {
        if (type === 'limp') {
          goesDown([0, 0.4, 0])
          sound.sigh()
          sound.sploort()
          screen.hint('That was the last of your soap. You can still look around, talk and wriggle. A friend with a rag can get you foamy again', 12)
        }
        if (type === 'revived') {
          up1()
          game.session().foam?.(0.25)
          sound.ahh()
          particles.bubbles(at, 40, 1.4)
          screen.hint('Foamy again! Find yourself some soap, quick', 6)
        }
      }
      if (!limp.down && world) up1()
      if (limp.down && !world && physics) starts([0, 0, 0])
      if (!world) return
      wriggles = Math.max(0, wriggles - dt)
      if (tugged && (tugged.left -= dt) <= 0) tugged = null
      if (limp.limp && free && (walk.x || walk.z) && wriggles <= 0) {
        // Like a fish, but with less of a plan.
        wriggles = 0.42
        const [s, c] = [Math.sin(clean.look.yaw), Math.cos(clean.look.yaw)]
        kicks((walk.x * c + walk.z * s) * 1.05, 1.5, (walk.z * c - walk.x * s) * 1.05)
        const spin = trunk.angvel()
        trunk.setAngvel(V(spin.x + (Math.random() - 0.5) * 5, spin.y + (Math.random() - 0.5) * 5, spin.z + (Math.random() - 0.5) * 5), true)
        sound.squeak(2 + Math.random() * 3)
      }
      steps(dt, { calm })
    },
    // How much his legs disagree with him, from 0 to 1.
    unsteady: (soap) => (limp.down ? 0 : unsteady(soap)),

    // --- For whoever is still standing ---

    // The limp friend he's looking at, if there's one close enough.
    before(ray) {
      let best = null
      for (const each of friends()) {
        const along = spot.copy(each.at).sub(ray.origin).dot(ray.direction)
        if (along < 0 || along > 2.9 || ray.distanceToPoint(each.at) > 0.6) continue
        if (!best || along < best.along) best = { ...each, along }
      }
      return best
    },
    // E on him: a tap sends him off, holding it drags him along.
    grabs(friend) {
      holds = { ...friend, since: 0, told: 0 }
      sound.squeak(2)
      clean.reachFor(() => friends().find(({ who }) => who === holds?.who)?.at ?? friend.at, 0.5)
    },
    release() {
      if (!holds) return
      const { who, since } = holds
      holds = null
      if (since > 0.28) return
      const [dx, dz] = [-Math.sin(clean.look.yaw), -Math.cos(clean.look.yaw)]
      tell('shove', [who, dx * 6.2, dz * 6.2].map((value) => (typeof value === 'number' ? Math.round(value * 100) / 100 : value)))
      clean.fling()
      sound.whoosh()
      sound.squeaky()
    },
    get holding() { return holds && holds.since > 0.28 ? holds.name : null },
    // Every frame, for whoever he's dragging or rubbing. rubs: the limp friend under his rag right now.
    helps(dt, rubs) {
      if (holds) {
        holds.since += dt
        const is = friends().find(({ who }) => who === holds.who)
        if (!is || Math.hypot(is.at.x - clean.body.x, is.at.z - clean.body.z) > 4) holds = null
        else if (holds.since > 0.28 && (holds.told -= dt) <= 0) {
          holds.told = 0.12
          tell('drag', [holds.who, clean.body.x - Math.sin(clean.look.yaw) * 1.05, clean.body.z - Math.cos(clean.look.yaw) * 1.05].map((value) => (typeof value === 'number' ? Math.round(value * 100) / 100 : value)))
        }
      }
      if (rubs && (looks -= dt) <= 0) {
        looks = 0.2
        tell('rub', [rubs.who])
        particles.bubbles(rubs.at, 5, 0.5)
        sound.squeak(1.2)
      }
    },
  }
  // Back on his feet, right where he is.
  function up1() {
    if (trunk) {
      clean.body.set(at.x, ground(at.x, at.z, at.y), at.z)
      sound.pop()
    }
    lets()
    game.handsFree()
  }
  return flop
}
