// Clean himself: walking, jumping, looking, and two stretchy arms in big rubber gloves.
import * as THREE from 'three'
import { createBalance } from './limp.js'
import { COLORS, Spring, box, clamp, ease, group, mesh, mix, smooth, toon } from './look.js'
import { NoodleArm } from './noodle.js'
import { pushOut } from './bump.js'
import { BODY } from './swim.js'
import { createSlide } from './slide.js'
import { createHops } from './hops.js'
import { createLightness } from './lightness.js'
import { createDuster, createLance, createSprayBottle, createVacuum } from './tools.js'
import { createGood } from './goods.js'
import { createMerry } from './merry.js'
import { dressGlove, dyeSkin } from './aura.js'

const EYES = 1.36
const SITTING = 1.04 // the same, in a wagon
const ON_BELLY = 0.36 // and on his belly
const RADIUS = 0.26
const WALK = 2.7 // meters a second
const RUN = 4.5
export const LENS = 72 // how wide he sees
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

// Lays a palm flat on a surface that faces any way, fingers pointing up it.
const palmOn = (() => {
  const x = V()
  const z = V()
  const basis = new THREE.Matrix4()
  const out = new THREE.Quaternion()
  const lean = new THREE.Quaternion()
  return (normal, drag) => {
    z.set(0, -1, 0).addScaledVector(normal, normal.y).normalize()
    x.crossVectors(normal, z)
    return out.setFromRotationMatrix(basis.makeBasis(x, normal, z)).multiply(lean.setFromAxisAngle(z.set(0, 1, 0), -drag.x * 3.5))
  }
})()

// A cartoon rubber glove. Fingers point along -Z, palm faces down.
export function glove(side) {
  const rubber = toon(COLORS.glove, { grain: 0.08, rim: 0.55 })
  const shade = toon(COLORS.gloveDark, { grain: 0.08, rim: 0.4 })
  const hand = group(
    mesh(box(0.155, 0.075, 0.15, 0.036), rubber),
    mesh(new THREE.CylinderGeometry(0.055, 0.066, 0.1, 20, 1, true), rubber, [0, 0, 0.11], [Math.PI / 2, 0, 0]),
    mesh(new THREE.TorusGeometry(0.066, 0.015, 10, 24), shade, [0, 0, 0.16]),
  )
  const fingers = [-1, 0, 1].map((slot) => {
    const finger = group(mesh(new THREE.CapsuleGeometry(0.029, 0.075, 6, 14), rubber, [0, 0, -0.045], [Math.PI / 2, 0, 0]))
    finger.position.set(slot * 0.052, 0, -0.062)
    finger.rotation.y = -slot * 0.17
    hand.add(finger)
    return finger
  })
  const thumb = group(mesh(new THREE.CapsuleGeometry(0.03, 0.055, 6, 14), rubber, [0, 0, -0.035], [Math.PI / 2, 0, 0]))
  thumb.position.set(-side * 0.072, -0.004, 0.015)
  thumb.rotation.y = side * 0.95
  hand.add(thumb)
  hand.scale.setScalar(0.88)
  return {
    hand, rubber, shade,
    pose(curl, time, wiggle) {
      fingers.forEach((finger, i) => (finger.rotation.x = -curl + Math.sin(time * 11 + i * 1.1) * wiggle))
      thumb.rotation.x = -curl * 0.6
    },
  }
}

// The rag: flat and crumply on a surface, floppy when it hangs.
export class Rag extends THREE.Mesh {
  constructor() {
    const checks = document.createElement('canvas')
    checks.width = checks.height = 128
    const g = checks.getContext('2d')
    g.fillStyle = '#ffffff'
    g.fillRect(0, 0, 128, 128)
    g.fillStyle = 'rgba(255, 70, 120, .5)'
    for (let i = 0; i < 4; i++) {
      g.fillRect(i * 32 + 8, 0, 16, 128)
      g.fillRect(0, i * 32 + 8, 128, 16)
    }
    const map = new THREE.CanvasTexture(checks)
    map.colorSpace = THREE.SRGBColorSpace
    const grime = { value: 0 }
    super(new THREE.PlaneGeometry(1, 1, 16, 16), toon(0xffffff, {
      map, side: THREE.DoubleSide, rim: 0.1,
      patch(shader) {
        shader.uniforms.uGrime = grime
        shader.fragmentShader = shader.fragmentShader
          .replace('void main() {', 'uniform float uGrime;\nvoid main() {')
          .replace('#include <color_fragment>', `#include <color_fragment>
            // Smudges start in the middle and spread. Bits of slime and jam join in later.
            float blotch = noise3(vec3(vMapUv * 6., 2.)) * .65 + noise3(vec3(vMapUv * 17., 7.)) * .35;
            float reach = uGrime * 1.5 - distance(vMapUv, vec2(.5)) * .75;
            float soiled = smoothstep(.0, .22, reach - blotch * .62);
            vec3 muck = mix(vec3(.3, .19, .12), vec3(.14, .085, .06), noise3(vec3(vMapUv * 11., 4.)));
            muck = mix(muck, vec3(.27, .5, .07), smoothstep(.66, .74, noise3(vec3(vMapUv * 9., 12.))));
            muck = mix(muck, vec3(.5, .03, .12), smoothstep(.7, .77, noise3(vec3(vMapUv * 8., 31.))));
            diffuseColor.rgb = mix(diffuseColor.rgb, muck, soiled * (.55 + .4 * uGrime));`)
      },
    }))
    this.grime = grime
    this.castShadow = this.receiveShadow = true
    this.frustumCulled = false
    this.spots = Array.from({ length: this.geometry.attributes.position.count }, (_, i) => [
      this.geometry.attributes.position.getX(i),
      this.geometry.attributes.position.getY(i),
    ])
  }
  drape(flat, time, dragX, dragZ, swing) {
    const p = this.geometry.attributes.position
    this.spots.forEach(([u, v], i) => {
      const r = Math.hypot(u, v)
      const a = Math.atan2(v, u)
      const ruffle = Math.sin(a * 5 + r * 9) * 0.5 + 0.5
      // On the desk.
      const lag = r * r * 0.9
      const fx = u * 0.31 - dragX * lag
      const fz = v * 0.31 - dragZ * lag
      const fy = -0.036 + ruffle * r * 0.032 * (1 + Math.min(1.5, Math.hypot(dragX, dragZ) * 14)) + Math.max(0, r - 0.5) * 0.02
      // Hanging from the fist.
      const fold = 0.028 + r * 0.1 * (0.7 + 0.45 * Math.sin(a * 5))
      const hx = Math.cos(a) * fold + swing * r * 0.5
      const hz = Math.sin(a) * fold - 0.05
      const hy = 0.03 - r * 0.42 + Math.sin(time * 2 + a * 2) * r * 0.012
      p.setXYZ(i, hx + (fx - hx) * flat, hy + (fy - hy) * flat, hz + (fz - hz) * flat)
    })
    p.needsUpdate = true
    this.geometry.computeVertexNormals()
  }
}

export function createClean(scene, camera) {
  let room
  let around = () => [] // what's in his way, for the height his feet are at
  let ground = () => 0
  let edge = () => {} // keeps him inside, in a place that isn't square
  camera.rotation.order = 'YXZ'
  const body = V(0.1, 0, 1.35)
  const velocity = V()
  let water = null // see swim.js: there is some, in a house full of it
  const him = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 } // where his eyes are, in there
  let rolling = 0 // how far he leans into a turn
  const balance = createBalance()
  let strokes = 0
  const slide = createSlide()
  const light = createLightness() // how much he weighs
  const hops = createHops() // and when he gets to push off
  let top = null // how high his head goes before it hits something
  let flapping = 0
  const belly = { x: 0, z: -1 } // which way he slides
  const look = { yaw: 0, pitch: -0.2 }
  const skin = toon(COLORS.soap, { rim: 0.8, grain: 0.1 })
  const arms = [1, -1].map((side) => {
    const arm = new NoodleArm(skin)
    const parts = glove(side)
    scene.add(arm, parts.hand)
    return { side, arm, ...parts, place: V(side * 0.35, 1, 0.8), sway: new Spring(0, 130, 11), lift: new Spring(0, 130, 11) }
  })
  const cuffs = arms.map((arm) => dressGlove(arm, -arm.side))
  const rag = new Rag()
  const sprayBottle = createSprayBottle()
  const { bottle, trigger } = sprayBottle
  bottle.position.set(0, 0.155, -0.045) // held round the belly, so the spray head shows above the glove
  bottle.scale.setScalar(1.25)
  bottle.visible = false
  arms[0].hand.add(rag, bottle)
  const NOZZLE = V(0, 0.135, -0.19)
  const { lance, nozzle: tipOfIt, update: aimLance, redden } = createLance()
  lance.position.set(0, -0.045, -0.03)
  lance.visible = false
  arms[0].hand.add(lance)
  // The rest of the power washer rides on his back, and looks over his shoulder when it has something to say.
  const riders = { plain: createGood('power washer'), evil: createMerry() }
  let rider = riders.plain
  const buddy = group(...Object.values(riders).map(({ body }) => body))
  riders.plain.body.scale.setScalar(0.44)
  riders.evil.body.scale.setScalar(0.42)
  riders.evil.body.visible = false
  buddy.visible = false
  scene.add(buddy)
  let peeking = 0
  let tool = 'rag'
  let swap = 0
  // The long tools live in the room, held at one end.
  const longTools = { vacuum: createVacuum(), duster: createDuster() }
  const hose = new NoodleArm(toon(COLORS.ink, { rim: 0.7 }), 0.028)
  for (const { root } of Object.values(longTools)) {
    root.visible = false
    scene.add(root)
  }
  hose.visible = false
  scene.add(hose)
  const tip = V()
  const grip = V()
  const reachGoal = V()
  const recoil = new Spring(0, 320, 15)
  const toTarget = new THREE.Matrix4()
  // Left and right palm, flat against the sides of whatever he's hugging.
  const palmIn = [1, -1].map((way) => new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, way * -0.12, way * 1.25)))

  const dip = new Spring(0, 210, 13)
  const nodding = new Spring(0, 90, 11) // how far his head is back, by itself
  let nodded = 0 // seconds until it goes back to where he's looking
  let stride = 0
  let bob = 0
  let contact = 0
  let cheer = 0
  let jab = 0
  let errand = null // { at, left, length, had, done } while the right hand puts something down or picks it up
  let hugging = 0 // from 0 to 1: how much both arms are round something big
  let riding = false // sitting in something with wheels
  const eye = V() // where his eyes were, and how far they still have to go after he hopped on or off
  let peak = 0 // how high up he was before he came down
  const leap = V()
  let leaping = 0
  let showing = 0 // from 0 to 1: how far his left palm is up in front of him
  const SHOWN = V(-0.26, -0.2, -0.6)
  const palmUp = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, 0, -1), V(0, -1, 0))) // fingers up, palm toward his nose
  // The left hand is free to grab, tug and throw while the right one works.
  let carrying = 0
  let droop = 0
  let flick = 0
  let stretch = null // { at(), left, length } while it reaches out for something
  let grounded = true
  let rushing = false
  let fresh = true // just arrived: the hands come along at once
  let time = 0
  const drag = V()
  const right = V()
  const forward = V()
  const up = V(0, 1, 0)
  const goal = V()
  const wheel = new THREE.Euler(0.3, 0.1, -0.35) // his hand on the end of a stick
  const toShow = V()
  const turn = new THREE.Quaternion()
  const tilt = new THREE.Euler()
  const tiltTurn = new THREE.Quaternion()

  function keepOutOfThings() {
    pushOut(body, around(body.y), RADIUS)
    edge(body)
    body.x = clamp(body.x, room.minX + RADIUS, room.maxX - RADIUS)
    body.z = clamp(body.z, room.minZ + RADIUS, room.maxZ - RADIUS)
  }

  return {
    body,
    look,
    // Everything of his that's in front of his own nose.
    parts: [...arms.flatMap(({ arm, hand }) => [arm, hand]), ...Object.values(longTools).map(({ root }) => root), hose, buddy],
    // Walks into a new place. bounds: its walls. at: where he stands and looks.
    // blocks: what's in his way with his feet at some height. ground: how high the floor is there. Without them, it's one flat room.
    // within(body): moves him back inside, if the walls aren't straight.
    // water: from createWater(), if he has to swim in there. Then y is how high his eyes are.
    enter({ bounds, colliders: solid, blocks = () => solid, ground: floor = () => 0, within = () => {}, water: pool = null, highest = null, at: { x, y = 0, z, yaw, pitch } }) {
      room = bounds
      ground = floor
      edge = within
      let last = NaN
      let list = []
      around = (feet) => {
        if (Math.abs(feet - last) > 0.02 || Number.isNaN(last)) list = blocks(last = feet)
        return list
      }
      water = pool
      Object.assign(him, { x, y, z, vx: 0, vy: 0, vz: 0 })
      body.set(x, water ? y - BODY.below : y, z)
      velocity.set(0, 0, 0)
      slide.bump()
      light.reset()
      top = highest
      rolling = 0
      Object.assign(look, { yaw, pitch })
      fresh = true
      errand = null
      hugging = showing = leaping = 0
      riding = false
    },
    get contact() { return contact },
    get running() { return rushing },
    get swims() { return Boolean(water) },
    get speed() { return velocity.length() },
    // Lying on his belly, on his way somewhere.
    get sliding() { return slide.on },
    // Throws himself on his belly, if he's quick enough. Says whether he did.
    slide() {
      const going = Math.hypot(velocity.x, velocity.z)
      if (water || riding || !grounded || !slide.start(going)) return false
      Object.assign(belly, { x: velocity.x / going, z: velocity.z / going })
      dip.speed -= 1
      return true
    },
    // The water takes him along.
    drift(way, hard) {
      if (water) water.push(him, way.x * hard, way.y * hard, way.z * hard)
    },
    tip,
    gulp: () => longTools.vacuum.gulp(),
    // The tools that are his own look different from the ones that belong to the laundromat.
    // kind(tool): 'plain', or whatever is so special about the one he uses.
    owns(kept, kind) {
      sprayBottle.dress(kept.includes('spray'))
      longTools.vacuum.dress(kept.includes('vacuum'))
      longTools.duster.bless(kind('duster') === 'blessed')
      const evil = kind('washer') === 'evil'
      redden(evil)
      rider = evil ? riders.evil : riders.plain
      for (const each of Object.values(riders)) each.body.visible = each === rider
    },
    // The hand goes down and comes back with the other one of the same tool.
    trade: () => (swap = 1),
    turn(dx, dy) {
      look.yaw -= dx
      look.pitch = clamp(look.pitch - dy, -1.35, 1.25)
      for (const arm of arms) {
        arm.sway.speed += dx * 5
        arm.lift.speed -= dy * 5
      }
    },
    // Swaps tools: the hand ducks out of sight and comes back with the new one.
    hold(next) {
      if (next === tool) return
      tool = next
      swap = 1
    },
    squirt() {
      recoil.speed = 3.2
      return arms[0].hand.localToWorld(NOZZLE.clone())
    },
    // Where the water comes out.
    nozzle: () => lance.localToWorld(tipOfIt.clone()),
    // Into the picture for a moment, so it's all ready once he needs it.
    showAll() {
      lance.visible = buddy.visible = riders.plain.body.visible = riders.evil.body.visible = true
      cuffs.forEach((cuff) => cuff.showAll())
    },
    // How holy and how weird he's getting: { holy, weird }. It shows on his gloves.
    becomes(now, t, calm) {
      cuffs.forEach((cuff) => cuff.update(now, t, calm))
      dyeSkin(skin, now)
    },
    cheer: () => (cheer = 2.4),
    get cheering() { return cheer > 0 },
    jab: () => (jab = 1),
    // Sends the right hand to a spot and back. had: whether it left with the rag. done(): it's there.
    visit(at, had, done, seconds = 0.5) {
      errand = { at, had, done, left: seconds, length: seconds }
      jab = 0
    },
    get visiting() { return Boolean(errand) },
    get freeHandAt() { return arms[1].place },
    leftHand: arms[1].hand,
    // Shoots the free hand out to a spot and back. at() is asked every frame, so it can follow something. flat: palm first, fingers up.
    reachFor: (at, seconds = 0.36, { flat = false } = {}) => (stretch = { at, flat, left: seconds, length: seconds }),
    // His head goes back a bit, or forward if that's below 0. hard: and with a jerk.
    nod(far, hard = 0) {
      nodding.target = far
      nodding.speed -= hard
      nodded = hard ? 0.12 : 1.2
    },
    fling() {
      flick = 1
      stretch = null
    },
    // Says what it was: a 'hop', or a 'flap' if he was in the air already and weighs next to nothing. A bit too early, and it happens once he lands: see onHop.
    hop() {
      if (water || slide.on) return false
      const feet = grounded || hops.late
      const up = light.hop(velocity.y, feet)
      if (up === null) return hops.press(), false
      const flap = !feet
      hops.left()
      if (flap) flapping = 1
      velocity.y = up
      grounded = false
      dip.speed += 0.5
      return flap ? 'flap' : 'hop'
    },
    light,
    // Something throws him up in the air. up: how fast.
    toss(up) {
      if (water) return water.push(him, 0, up * 0.5, 0)
      velocity.y = up
      grounded = false
      hops.left()
      dip.speed += 0.6
    },
    get grounded() { return grounded },

    // wipe: { at: world point, drag: [dx, dz], normal } while scrubbing, otherwise null. normal: which way the surface faces, if it isn't level.
    // aimAt: the point the spray bottle should face, if any.
    // reach: { at, grounded } where the end of a long tool should go. running: the trigger is held.
    // hosing: water is coming out of the lance. buddy: how wide open the mouth of whoever rides on his back is, or null if he has nothing to say.
    // carry: the free hand has something in it. weary: how tired Clean is, from 0 to 1.
    // wobble: how much the camera bobs and shakes, from 0 to 1.
    // full: how dirty the held tool is, from 0 to 1. bare: his rag is in the wash.
    // show: he's looking at something on his left palm.
    // ride: { at, speed, lean, rattle, grip } while he sits in something that moves by itself. grip: what his right hand holds on to.
    // stands: he's standing up in it, or hanging on it. other: what his left hand holds on to.
    // hug(): asked every frame while he has something big in his arms. Says where on it each hand goes, and which way it faces.
    update(dt, { sways = 0, walk, wipe, aimAt, reach, running, hosing, buddy: speaking = null, full, bare, hug, carry, show, ride, weary, scrubbing, calm, wobble, onStep, onLand, onHop, onBump }) {
      time += dt
      if (errand) {
        errand.left -= dt
        if (errand.done && errand.left < errand.length / 2) {
          const { done } = errand
          errand.done = null
          done()
        }
        if (errand?.left <= 0) errand = null
      }
      const outbound = errand?.done
      if (tool === 'rag' && !outbound) rag.grime.value = bare ? full : ease(rag.grime.value, full, 9, dt)
      const steps = Math.max(1, Math.ceil(dt / 0.012))
      const length = Math.hypot(walk.x, walk.z) || 1
      const sin = Math.sin(look.yaw)
      const cos = Math.cos(look.yaw)
      const fast = (walk.run ? RUN : WALK) * (1 - (walk.drag ?? 0))
      const wx = ((walk.x * cos + walk.z * sin) / Math.max(1, length)) * fast
      const wz = ((-walk.x * sin + walk.z * cos) / Math.max(1, length)) * fast
      // The less soap there is, the more his legs disagree with him.
      const swaying = balance.pass(dt, { off: ride || water || slide.on ? 0 : sways, moving: grounded ? Math.hypot(velocity.x, velocity.z) / WALK : 0 })
      const [ox, oz] = [cos * swaying.push, -sin * swaying.push]
      if (ride) {
        for (const { place } of arms) place.add(ride.at).sub(body) // his hands come along, however fast that is
        body.copy(ride.at)
        velocity.set(0, 0, 0)
        grounded = true
        peak = body.y
      }
      const swims = Boolean(water) && !ride
      if (swims) {
        water.step(him, { walk, look }, dt)
        body.set(him.x, him.y - BODY.below, him.z)
        velocity.set(him.vx, him.vy, him.vz)
        grounded = true
      }
      if (ride) slide.bump()
      const slippery = slide.update(dt)
      if (slippery) {
        // He can lean a bit. That's all.
        const lean = -walk.x * dt * 0.8
        ;[belly.x, belly.z] = [belly.x * Math.cos(lean) + belly.z * Math.sin(lean), belly.z * Math.cos(lean) - belly.x * Math.sin(lean)]
        velocity.x = belly.x * slippery
        velocity.z = belly.z * slippery
      }
      const [wasX, wasZ] = [body.x, body.z]
      for (let i = 0; i < steps && !ride && !swims; i++) {
        const h = dt / steps
        if (!slippery) {
          velocity.x = ease(velocity.x, wx + ox, grounded ? 13 : 4, h)
          velocity.z = ease(velocity.z, wz + oz, grounded ? 13 : 4, h)
        }
        body.x += velocity.x * h
        body.z += velocity.z * h
        keepOutOfThings()
        // Nobody who drifts up through a cloud should be yanked on top of it.
        const floor = ground(body.x, body.z, light.on && !grounded ? body.y - 0.34 : body.y)
        if (grounded && body.y - floor < 0.4) peak = body.y = floor // glides up and down stairs
        else {
          if (grounded) velocity.y = 0 // the floor ran out
          grounded = false
          velocity.y = light.fall(velocity.y, h)
          body.y = Math.max(floor, body.y + velocity.y * h)
          const roof = top ? top(body.x, body.z, body.y) - EYES : Infinity
          if (body.y > roof) {
            body.y = roof
            velocity.y = Math.min(0, velocity.y)
          }
          peak = Math.max(peak, body.y)
          if (body.y <= floor && velocity.y <= 0) {
            dip.speed -= 1.3
            grounded = true
            velocity.y = 0
            const fell = peak - floor
            peak = floor
            onLand(fell, velocity)
          }
        }
      }
      if (ride || swims) hops.left()
      else if (hops.step(dt, grounded) && this.hop()) onHop?.()
      if (slippery && (body.x - wasX) * belly.x + (body.z - wasZ) * belly.z < slippery * dt * 0.35) {
        slide.bump()
        dip.speed -= 1.2
        onBump?.(slippery)
      }
      const pace = grounded && !ride && !swims && !slippery ? Math.hypot(velocity.x, velocity.z) : 0
      const swimming = swims ? velocity.length() : 0
      const before = Math.floor(stride / Math.PI)
      stride += pace * dt * 4.3
      if (Math.floor(stride / Math.PI) !== before && pace > 0.6) onStep()
      bob = ease(bob, clamp(pace / WALK), 9, dt)
      rushing = pace > WALK + 0.6 || swimming > 3.1
      // The world stretches a little when he runs.
      const lens = LENS + (calm ? 0 : ride ? 15 * wobble * clamp((ride.speed - 4) / 8) : slippery ? 9 * wobble : rushing ? 5 * wobble : 0)
      if (Math.abs(camera.fov - lens) > 0.01) {
        camera.fov = ease(camera.fov, lens, 7, dt)
        camera.updateProjectionMatrix()
      }
      const sway = calm ? 0 : bob

      const breath = calm ? 0 : Math.sin(time * 3.4) * 0.011 * droop // puffing a bit
      const tall = ride && !ride.stands ? SITTING : swims ? BODY.below : mix(EYES, ON_BELLY, slide.low)
      // The water never quite leaves him alone.
      strokes += swimming * dt * 1.7
      const float = swims && !calm ? Math.sin(time * 1.05) * 0.016 + Math.sin(time * 0.62 + 1) * 0.009 : 0
      rolling = ease(rolling, swims && !calm ? clamp((velocity.x * cos - velocity.z * sin) * -0.022, -0.07, 0.07) + Math.sin(time * 0.7) * 0.007 : 0, 3, dt)
      camera.position.set(body.x, body.y + tall + (float + breath - 0.03 * droop + dip.update(dt) * 0.6 + Math.abs(Math.sin(stride)) * 0.032 * bob + (ride && !calm ? ride.rattle : 0)) * wobble, body.z)
      // Hops on and off in one big leap, instead of just being there.
      if (Boolean(ride) !== riding) {
        riding = !riding
        if (!fresh) {
          leap.copy(eye).sub(camera.position)
          leaping = 1
        }
      }
      if (leaping) {
        leaping = Math.max(0, leaping - dt * 3.2)
        camera.position.addScaledVector(leap, leaping ** 2 * (3 - 2 * leaping))
        camera.position.y += Math.sin(leaping * Math.PI) * 0.22 * wobble
      }
      eye.copy(camera.position)
      if ((nodded -= dt) <= 0) nodding.target = 0
      nodding.update(dt)
      camera.rotation.set(clamp(look.pitch + (calm ? 0 : nodding.value * wobble), -1.5, 1.5), look.yaw, Math.sin(stride) * 0.006 * bob * wobble + (ride && !calm ? ride.lean * wobble : 0) + rolling * wobble - (calm ? 0 : swaying.roll * wobble))
      camera.updateMatrixWorld()
      right.set(1, 0, 0).applyQuaternion(camera.quaternion)
      forward.set(0, 0, -1).applyQuaternion(camera.quaternion)

      const long = ride ? null : longTools[tool] // he needs that hand to steer
      const arrived = !long || (wipe && tip.distanceTo(wipe.at) < 0.14)
      contact = ease(contact, wipe && arrived ? 1 : 0, wipe ? 26 : 12, dt)
      cheer = Math.max(0, cheer - dt * (wipe || running || hosing ? 14 : 1)) // back to work cuts the party short
      jab = Math.max(0, jab - dt * 3.4)
      flapping = Math.max(0, flapping - dt * 2.7)
      swap = Math.max(0, swap - dt * 4.5)
      carrying = ease(carrying, carry ? 1 : 0, 16, dt)
      droop = ease(droop, weary, 3, dt)
      flick = Math.max(0, flick - dt * 4)
      if (stretch && (stretch.left -= dt) <= 0) stretch = null
      const reaching = stretch ? Math.min(1, 1.7 * Math.sin((1 - stretch.left / stretch.length) * Math.PI)) : 0
      if (swap < 0.5) {
        rag.visible = !ride && tool === 'rag' && (outbound ? errand.had : !bare)
        bottle.visible = !ride && tool === 'spray'
        lance.visible = !ride && tool === 'washer'
        for (const [name, { root }] of Object.entries(longTools)) {
          if (name === tool && !root.visible) tip.copy(arms[0].place).addScaledVector(forward, 0.3)
          root.visible = !ride && name === tool
        }
        hose.visible = !ride && (tool === 'vacuum' || tool === 'washer')
      }
      const held = hug?.()
      hugging = held ? ease(hugging, 1, 12, dt) : 0
      showing = ease(showing, show && !held ? 1 : 0, 9, dt)
      if (hosing && !calm) recoil.speed += (Math.random() - 0.35) * 26 * dt * 6 // it pushes back
      const kick = recoil.update(dt)
      aimLance(dt, { running: hosing, time, calm })
      trigger.rotation.x = clamp(kick * 4, 0, 0.6)
      const spraying = main => main && (bottle.visible || lance.visible)
      const holding = main => main && Boolean(long) && swap < 0.5 // the far end of a long tool
      const joy = held ? 0 : smooth(0, 0.35, cheer) * smooth(2.4, 2.15, cheer)
      const handing = errand ? Math.min(1, 1.5 * Math.sin((1 - errand.left / errand.length) * Math.PI)) : 0
      drag.x = ease(drag.x, wipe ? clamp(wipe.drag[0], -0.09, 0.09) : 0, 20, dt)
      drag.z = ease(drag.z, wipe ? clamp(wipe.drag[1], -0.09, 0.09) : 0, 20, dt)

      for (const arm of arms) {
        const { side, hand, place } = arm
        const main = side === 1
        const swaying = arm.sway.update(dt) * 0.05
        const lifting = arm.lift.update(dt) * 0.05
        const step = Math.sin(stride + (main ? 0 : Math.PI)) * 0.028 * sway
        // Where the hand wants to be, as seen by Clean.
        goal.set(
          side * (0.35 + 0.02 * joy) + swaying,
          -0.31 - 0.085 * droop - breath * 1.6 + step + lifting + Math.sin(time * 1.6 + side) * 0.006 + joy * (0.27 + 0.05 * Math.sin(time * 13 + side)),
          -0.68 - Math.abs(step) - joy * 0.05,
        )
        // Big, slow scoops of water, with whatever isn't busy. On his belly, both arms go out in front.
        const paddles = clamp(swimming / 2.2) * (1 - contact) * (main && tool !== 'rag' ? 0.25 : 1)
        if (paddles > 0.01) {
          const scoop = Math.sin(strokes)
          goal.x += side * (0.03 + 0.11 * Math.max(0, -Math.cos(strokes))) * paddles
          goal.y += (0.04 + 0.035 * scoop) * paddles
          goal.z += (0.16 * scoop - 0.06) * paddles
        }
        // Two rubber gloves are not much of a wing. It works anyway.
        if (flapping) {
          const beat = Math.sin(flapping * Math.PI) * (1 - contact) * (main && tool !== 'rag' ? 0.35 : 1)
          goal.x += side * 0.17 * beat
          goal.y += (0.3 * flapping - 0.12) * beat
        }
        if (slide.low > 0.01) {
          goal.x -= side * 0.1 * slide.low
          goal.y += 0.1 * slide.low
          goal.z -= 0.2 * slide.low
        }
        if (!main) {
          goal.y -= 0.05 * contact
          goal.x -= 0.03 * Math.sin(time * 9) * contact * (scrubbing ? 1 : 0)
          const poke = Math.sin(jab * Math.PI)
          goal.x += poke * 0.27
          goal.y += poke * 0.2
          goal.z -= poke * 0.42
          // Carries things up where you can see them, and throws overarm.
          const swing = Math.sin(flick * Math.PI)
          goal.x -= 0.03 * carrying - swing * 0.2
          goal.y += 0.1 * carrying + swing * 0.24
          goal.z -= 0.04 * carrying + swing * 0.42
          if (showing > 0.001) goal.lerp(toShow.copy(SHOWN).setY(SHOWN.y + step * 0.45 + lifting * 0.5 + joy * 0.12), showing * (1 - poke))
        }
        if (main) goal.y -= Math.sin(swap * Math.PI) * 0.55
        if (spraying(main)) {
          goal.x -= 0.07
          goal.y += (lance.visible ? -0.02 : 0.04) + kick * 0.12
          goal.z += kick * 0.35 + (lance.visible ? 0.12 : 0)
        }
        if (holding(main)) {
          goal.x -= 0.05
          goal.y += tool === 'duster' ? 0.02 : -0.03
          goal.z += 0.1
        }
        goal.applyMatrix4(camera.matrixWorld)
        tilt.set(0.35 - 0.5 * droop * (1 - carrying) + joy * 0.95, side * 0.22 + (main ? 0 : -Math.sin(jab * Math.PI) * 0.2), -side * 0.25 + joy * Math.sin(time * 12) * 0.35)
        if (spraying(main) && !joy) tilt.set(kick * 0.9, 0.12, -0.06)
        const flat = !main && stretch?.flat ? reaching : 0
        if (flat) tilt.set(mix(tilt.x, 1.42, flat), mix(tilt.y, 0, flat), mix(tilt.z, 0.06, flat))
        turn.copy(camera.quaternion).multiply(tiltTurn.setFromEuler(tilt))
        if (spraying(main) && aimAt && !joy) {
          toTarget.lookAt(place, aimAt, up)
          turn.setFromRotationMatrix(toTarget).multiply(tiltTurn.setFromEuler(tilt.set(kick * 0.9, 0, 0)))
        }

        if (holding(main)) {
          toTarget.lookAt(place, tip, up)
          turn.setFromRotationMatrix(toTarget)
        }

        const holds = ride && (main ? ride.grip : ride.other)
        if (holds && leaping < 0.5) {
          goal.copy(holds)
          turn.copy(camera.quaternion).multiply(tiltTurn.setFromEuler(wheel))
        }
        if (main && handing) goal.lerp(errand.at, handing)
        if (!main && reaching) goal.lerp(stretch.at(), reaching)
        if (main && !long && contact > 0.001) {
          if (wipe) arm.surface = wipe.at.clone()
          if (arm.surface) {
            goal.lerp(arm.surface, contact)
            tilt.set(-0.06 + drag.z * 1.5, look.yaw - drag.x * 3.5, -drag.x * 2.5, 'YXZ')
            turn.slerp(tiltTurn.setFromEuler(tilt), contact)
            tilt.order = 'XYZ'
            if (wipe) arm.normal = wipe.normal?.clone()
            if (arm.normal) turn.slerp(palmOn(arm.normal, drag), contact)
          }
        }
        if (!main && showing > 0.001) turn.slerp(tiltTurn.copy(camera.quaternion).multiply(palmUp), showing * (1 - Math.sin(jab * Math.PI)))
        if (held) {
          goal.lerp(held.hands[main ? 1 : 0], hugging)
          turn.slerp(tiltTurn.copy(held.turn).multiply(palmIn[main ? 1 : 0]), hugging)
        }
        // Near-instant on the desk so the rag is always where the cleaning is; loose and bouncy otherwise.
        const hold = fresh ? 1e4 : hugging > 0.9 ? 90 : main && !long ? 24 + 60 * contact + 16 * handing : 24 + 16 * (main ? 0 : reaching)
        place.x = ease(place.x, goal.x, hold, dt)
        place.y = ease(place.y, goal.y, hold, dt)
        place.z = ease(place.z, goal.z, hold, dt)
        if (holds && !leaping) place.copy(goal) // at that speed, a hand that's a bit late is a hand that's gone
        hand.position.copy(place)
        hand.quaternion.slerp(turn, 1 - Math.exp(-26 * dt))
        arm.pose(held ? 0.3 + 0.35 * hugging : holds ? 1.3 : spraying(main) ? (lance.visible ? 1.3 : 0.95) + kick - 0.8 * joy : holding(main) ? 1.35 : main ? 0.55 - 0.35 * contact - 0.3 * joy : 0.32 - 0.3 * joy - 0.2 * jab + 1.05 * Math.max(carrying, reaching > 0.9 && !flat ? 1 : 0) * (1 - flick) - 0.3 * flat, time, 0.05 + 0.4 * joy + 0.25 * flat)

        const wrist = V(0, 0, 0.115).applyQuaternion(hand.quaternion).add(place)
        const shoulder = camera.position.clone().addScaledVector(right, side * 0.3).addScaledVector(forward, -0.05)
        shoulder.y -= 0.5
        // Leave the cuff straight, then bend toward the shoulder.
        const reach = shoulder.distanceTo(wrist)
        const bend = V(0, 0.06 * contact, 1).applyQuaternion(hand.quaternion).multiplyScalar(reach * 0.5).add(wrist)
        bend.addScaledVector(right, side * 0.03 * Math.sin(time * 3))
        arm.arm.stretch(shoulder, bend, wrist)
      }
      fresh = false
      if (long && swap < 0.5) {
        const { hand, place } = arms[0]
        if (joy > 0.01) { // waves it about like a flag
          reachGoal.copy(camera.position).addScaledVector(forward, 1.15).addScaledVector(right, 0.25 + 0.3 * Math.sin(time * 9))
          reachGoal.y += 0.12 + 0.1 * Math.sin(time * 18)
          reachGoal.lerp(reach.at, 1 - joy)
        } else reachGoal.copy(reach.at)
        const quick = wipe ? 38 : 13
        tip.set(ease(tip.x, reachGoal.x, quick, dt), ease(tip.y, reachGoal.y, quick, dt), ease(tip.z, reachGoal.z, quick, dt))
        hand.updateMatrixWorld()
        hand.localToWorld(grip.set(0, -0.052, -0.02))
        long.place(dt, { hand: grip, tip, camera, running, calm, full, drag, pressed: contact, grounded: reach.grounded && joy < 0.01, above: reach.above })
        if (tool === 'vacuum') {
          const away = camera.position.clone().addScaledVector(right, 0.5).addScaledVector(forward, -0.35)
          away.y -= 0.95
          const loop = place.clone().addScaledVector(right, 0.42).addScaledVector(forward, -0.12)
          loop.y -= 0.32 + 0.02 * Math.sin(time * 40) * (running ? 1 : 0)
          hose.stretch(away, loop, hand.localToWorld(grip.set(0, -0.052, 0.07)))
        }
      }
      if (lance.visible && !long && swap < 0.5) {
        const { hand } = arms[0]
        hand.updateMatrixWorld()
        const over = camera.position.clone().addScaledVector(right, 0.42).addScaledVector(forward, -0.3)
        over.y -= 0.16
        const loop = arms[0].place.clone().addScaledVector(right, 0.34).addScaledVector(forward, -0.1)
        loop.y -= 0.2 + (hosing && !calm ? 0.012 * Math.sin(time * 53) : 0)
        hose.stretch(over, loop, hand.localToWorld(grip.set(0, -0.045, 0.075)))
      }
      peeking = ease(peeking, speaking === null ? 0 : 1, speaking === null ? 5 : 8, dt)
      buddy.visible = peeking > 0.02
      if (buddy.visible) {
        // On the left, where there's nothing to be in the way of.
        const wide = Math.min(1.7, camera.aspect) * 0.69
        buddy.position.set(mix(-wide - 0.35, -wide + 0.2, peeking), -0.62 + (calm ? 0 : 0.02 * Math.sin(time * 9) * (speaking ?? 0)), -0.98).applyMatrix4(camera.matrixWorld)
        buddy.quaternion.copy(camera.quaternion).multiply(tiltTurn.setFromEuler(tilt.set(0.1, 0.5, mix(0.5, -0.2, peeking))))
        for (const each of Object.values(riders)) each.body.visible = each === rider
        for (const lips of rider.say) lips.scale.y = 0.28 + (speaking ?? 0) * 0.95
        for (const eye of rider.look) eye.update(dt, camera.position)
        if (speaking > 0.4) rider.laugh?.()
        rider.onUpdate(dt, time)
      }
      rag.drape(long ? 0 : contact, time, drag.x, drag.z, arms[0].sway.value * 0.1 + Math.sin(stride) * 0.05 * sway)
    },
  }
}
