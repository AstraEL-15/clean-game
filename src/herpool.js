// The day Ms. Germaphobe went to look at the pool: she falls in, soaks it up, and somebody has to wring her out.
import * as THREE from 'three'
import { createFoam } from './extinguisher.js'
import { HER_HOUSE, OUTSIDE } from './herhouse.js'
import { GERMAPHOBE } from './jobs.js'
import { clamp, ease, mix, smooth } from './look.js'
import { POOL_TROUBLE } from './pooltrouble.js'

const { id: ID, tasks: [TASK], emergency: { starts: STARTS } } = POOL_TROUBLE
const { pool } = OUTSIDE
const FLOOR = 0.03
const COMES = 3.6 // meters: this close, he has seen her standing there
const LINGERS = 2.6 // seconds between "I am only looking" and WHOA
const TEETERS = 1.15
const FALLS = 0.75
const TUGS = 0.8
const LIFTING = 0.5
const DRIES = 1.5
const BLOWS = 0.6 // seconds it takes to make a new bubble
const REACHES = 7.5 // meters
const PER_SECOND = 95
const PUFFY = 0.3 // how much of it stays until tomorrow, if she drank all of it
const wrings = (size) => 0.05 + 0.1 * size // how much smaller that makes her in a second: about 4 seconds in all when he's quick, 11 for a whole pool
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

// Seven colors, half a circle.
function rainbow() {
  const bands = [0xff5a5a, 0xffa24d, 0xffe15a, 0x74dc6c, 0x5cc8f5, 0x6f8cf2, 0xb583ee].map((color) => new THREE.Color(color))
  const ring = new THREE.RingGeometry(3.5, 4.7, 64, bands.length * 2, 0, Math.PI).toNonIndexed()
  const { position } = ring.attributes
  const colors = new Float32Array(position.count * 3)
  for (let i = 0; i < position.count; i += 3) {
    const far = [0, 1, 2].reduce((sum, n) => sum + Math.hypot(position.getX(i + n), position.getY(i + n)), 0) / 3
    const band = bands[clamp(Math.floor(((4.7 - far) / 1.2) * bands.length), 0, bands.length - 1)]
    for (let n = 0; n < 3; n++) band.toArray(colors, (i + n) * 3)
  }
  ring.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const arc = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }))
  arc.renderOrder = 1
  arc.visible = false
  return arc
}

// her: Ms. Germaphobe. life, day: what she does when nothing is wrong. basin: the water in the pool. flowers: the lawn.
// here(): the room he's in. soil(id): puts a mess in its place.
export function createPoolTrouble(game, { scene, her, life, day, basin, flowers, here, soil }) {
  const { camera, clean, particles, say, screen, sound, session, world } = game
  const { soaked } = her
  const state = () => session().emergency(ID)
  const solved = () => session().problems('germaphobe').some((each) => each.id === ID && each.solved)
  const picked = () => session().jobs().germaphobe === 'done' && session().chosen() === ID && !solved()
  const mayStart = () => picked() && !state().over && !state().underway && !session().doneForToday()

  let stage = 'free' // then 'slips', 'soaks', 'tugs', 'held' and 'dries', and then she's free again
  let since = 0
  let lingers = 0
  let asked = false // the first time, she'd rather not
  let told = 0 // how big she was when she last had something to say about it
  let calls = 5 // seconds until she can be heard inside
  let squeezing = false
  let squeezed = 0 // seconds, since he picked her up
  let chatter = 0
  let bothered = 0
  let owed = 0
  let noise = 0
  let drip = 0
  let treat = false // she's allowed to swim now, and it's the first thing she does
  let later = [] // [seconds, what to do then]
  let glow = 0 // seconds the rainbow still stays
  const from = { at: V(), turn: new THREE.Quaternion() }
  const goal = V()
  const goalTurn = new THREE.Quaternion()
  const flat = new THREE.Quaternion()
  const tilt = new THREE.Euler(0, 0, 0, 'YXZ')
  const TIPPED = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.98, 0, 0))
  const hands = [V(), V()]
  const top = V()
  const spot = V()
  const act = { left: V(), right: V(), leftTurn: new THREE.Euler(), rightTurn: new THREE.Euler(), look: null, sleepy: 0, bigEye: 1, spin: 0, nod: 0 }

  const water = createFoam({ color: 0x8fe0ff, blobs: 340, speed: 8, stays: 0.4, arc: 0.75, onLand: lands })
  const arc = rainbow()
  arc.position.set(pool.x - 2.2, -0.5, pool.z)
  scene.add(water.heap, arc)

  function lands({ x, y, z }) {
    if (y > 0.2) return
    if (HER_HOUSE.roomAt(x, z, 0) !== 'outside') return
    if (flowers.sprinkle(x, z)) sound.bloom(Math.floor(Math.random() * 5) * 2)
  }
  const go = (next) => {
    stage = next
    since = 0
    from.at.copy(her.root.position)
    from.turn.copy(her.root.quaternion)
  }
  // How much of the pool is in her, 0 to 1.
  const share = () => clamp((state().size - STARTS) / (1 - STARTS))
  const surface = () => FLOOR + basin.level * (pool.water - 0.05)
  // How high the middle of her bubble would be, if she still had one.
  const floats = () => {
    const ball = 0.265 * (1 + 2.2 * soaked.puff)
    return Math.max(FLOOR + ball * 0.94, surface() + ball * 0.55) - 0.17
  }
  function splash(at, count, wide, high = 1) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * 6.283
      const far = wide * (0.35 + Math.random() * 0.65)
      water.fly(at, spot.set(at.x + Math.cos(a) * far, 0.02, at.z + Math.sin(a) * far), 0.7 + Math.random() * high)
    }
    basin.wave = 1
  }

  // --- What happens, in order ---
  function slips() {
    if (!session().begin(ID)) return
    day.rest()
    asked = false
    told = STARTS
    go('slips')
    say(GERMAPHOBE, 'slips')
    game.save()
  }
  function plunges() {
    go('soaks')
    sound.pop()
    sound.plunge()
    particles.bubbles(her.center, 40, 1.4)
    soaked.film = 0
    soaked.wet = 1
    splash(V(pool.x, surface(), pool.z), 90, 3.1, 1.2)
    later.push([1.5, () => say(GERMAPHOBE, 'soaked')])
    screen.hint(TASK.next, 14)
  }
  function tug() {
    if (!asked) {
      asked = true
      say(GERMAPHOBE, 'gloves')
      her.poke()
      her.bump(-3)
      sound.squelch()
      splash(her.center, 18, 1.6, 0.6)
      return screen.hint('She said FINE. Press <kbd>E</kbd> again, and pull', 8)
    }
    session().hold(true)
    go('tugs')
    clean.reachFor(() => her.center, TUGS)
    sound.squelch()
  }
  function lift() {
    go('held')
    squeezing = false
    squeezed = 0
    clean.hold(null)
    sound.bloop()
    sound.plunge()
    splash(V(pool.x, surface(), pool.z), 50, 2.4)
    particles.stars(her.center, 16, 0.6)
    say(GERMAPHOBE, 'pulled')
    screen.hint('The plug came with her! Now <kbd>hold click</kbd> to WRING HER OUT. Aim her at the lawn', 14)
  }
  // The last drop.
  function out() {
    const { turned } = state()
    squeezing = false
    game.handsFree()
    day.rest()
    life.settle('lawn')
    go('dries')
    sound.whoosh()
    flowers.bloom(clean.body)
    glow = Math.max(glow, 9)
    ;[0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24].forEach((high, i) => later.push([0.1 + i * 0.13, () => sound.bloom(high)]))
    soil('slime')
    later.push(
      [0.15, () => soil('weed')], // one at a time, or the picture stutters
      [DRIES + BLOWS + 0.3, () => game.add(GERMAPHOBE, turned ? 'puffy' : 'dry')],
    )
  }

  // Where the water goes, and who's in the way.
  let hitting = null
  function aim() {
    const { ray, far, someone } = game.stream()
    hitting = null
    if (someone && someone.along < Math.min(far + 0.3, REACHES)) {
      hitting = someone.thing
      return ray.at(Math.max(0.3, someone.along - someone.thing.radius * 0.7), goal)
    }
    if (far <= REACHES) return ray.at(far, goal)
    ray.at(REACHES, goal)
    return goal.setY(Math.max(0.02, goal.y - 2.2))
  }
  function wring(dt) {
    const { size } = state()
    const outdoors = here() === 'outside'
    if ((chatter -= dt) <= 0) {
      chatter = 3.4
      say(GERMAPHOBE, !outdoors ? 'indoors' : size < 0.09 ? 'nearly' : 'wrung')
    }
    if (!outdoors) return
    squeezed += dt
    glow = 6
    if ((noise -= dt) <= 0) {
      noise = 0.13
      sound.sprinkle()
      if (Math.random() < 0.3) sound.squelch()
    }
    const at = aim()
    for (owed += PER_SECOND * dt * (world.calm ? 0.6 : 1); owed > 1; owed--) {
      const loose = 0.1 + top.distanceTo(at) * 0.075
      spot.set(at.x + (Math.random() - 0.5) * 2 * loose, at.y, at.z + (Math.random() - 0.5) * 2 * loose)
      water.fly(top, spot, 0.9 + soaked.puff * 0.9)
    }
    bothered -= dt
    if (hitting && bothered <= 0) {
      bothered = 1.8
      const { who } = hitting
      hitting.react(world)
      say(who, 'sprayed')
      if (Math.random() < 0.6) game.add(GERMAPHOBE, 'splashes')
      chatter = Math.max(chatter, 2.4)
    }
    session().soothe(wrings(size) * dt)
  }

  const reachable = (ray) => {
    const head = her.center.add(V(0, 0.17, 0))
    const along = head.clone().sub(ray.origin).dot(ray.direction)
    return along > 0 && along < 3.7 && ray.distanceToPoint(head) < her.wide + 0.22
  }
  const paddling = (t, hard) => {
    const wave = world.calm ? 0 : t * hard
    act.left.set(-her.wide - 0.12, 0.02 + Math.sin(wave) * 0.16, 0.2 + Math.cos(wave) * 0.08)
    act.right.set(her.wide + 0.12, 0.02 - Math.sin(wave) * 0.16, 0.2 - Math.cos(wave) * 0.08)
    act.leftTurn.set(0, 0, 0.9)
    act.rightTurn.set(0, 0, -0.9)
    act.bigEye = 1.25
    her.act(act)
  }

  return {
    // Whether it's up to this what she does. Otherwise, she gets on with her day.
    get busy() { return stage !== 'free' },
    get urgent() { return state().underway },
    get drags() { return stage === 'held' },
    // The one thing she does for now, and what she isn't ready for.
    get stay() { return !picked() ? (treat ? 'swim' : undefined) : state().over ? 'lawn' : 'edge' },
    avoid: () => ['edge', 'lawn', ...(solved() ? [] : ['swim'])],
    middle: () => her.center,
    armful: {
      weight: 1, // she soaked up a whole pool
      get holding() { return stage === 'held' },
      // Where she is in Clean's arms: like a hose with an opinion. Asked for every frame, right after the camera moved.
      hug() {
        if (stage !== 'held') return null
        const { yaw, pitch } = clean.look
        const { puff } = soaked
        goalTurn.setFromEuler(tilt.set(clamp(pitch, -1.1, 0.7) * 0.8 + 0.04, yaw, 0))
        const pull = squeezing && !world.calm ? Math.sin(game.time() * 9) * 0.02 : 0
        spot.set(pull, mix(-0.6, -1.36, puff), mix(-0.78, -1.5, puff)).applyQuaternion(goalTurn).add(camera.position)
        flat.copy(goalTurn).multiply(TIPPED)
        const k = smooth(0, LIFTING, since)
        her.root.position.lerpVectors(from.at, spot, k)
        her.root.position.y += Math.sin(k * Math.PI) * 0.35
        her.root.quaternion.slerpQuaternions(from.turn, flat, k)
        her.root.updateMatrixWorld()
        const twist = soaked.twist * 0.09 * (world.calm ? 0.4 : Math.sin(game.time() * 9))
        hands.forEach((hand, i) => her.root.localToWorld(hand.set((i ? 0.07 : -0.07) + (i ? twist : -twist), i ? -0.22 : -0.36, 0.045)))
        her.root.localToWorld(top.set(0, her.crown, 0))
        return { hands, turn: goalTurn }
      },
      press: () => (squeezing = true),
      release: () => (squeezing = false),
      leave: () => say(GERMAPHOBE, 'back'),
    },
    seek: () => (calls = Math.min(calls, 1)),
    // Whoever wants to say something while she's in there.
    mutter() {
      if (!state().underway) return false
      say(GERMAPHOBE, here() === 'outside' ? 'dip' : 'calls')
      return true
    },
    // What she thinks of being talked to.
    chat: () => (state().underway ? 'firstWater' : state().turned && state().over ? 'puffed' : null),
    // She's allowed to go back in. In a bubble.
    swims() {
      treat = true
    },

    reset() {
      if (stage === 'held') game.handsFree()
      if (stage !== 'free') her.root.rotation.set(0, 0, 0)
      squeezing = false
      session().hold(false)
      water.clear()
      stage = 'free'
      her.act(null)
    },
    // The way things are when he comes in.
    show() {
      this.reset()
      const { underway, over, turned, size } = state()
      later = []
      lingers = glow = 0
      asked = treat = false
      told = size
      const wet = underway ? 1 : 0
      Object.assign(soaked, { puff: underway ? size : over && turned ? PUFFY : 0, wet, twist: 0, film: 1 - wet })
      basin.level = underway ? 1 - share() : over && session().cleanliness('slime') < 1 ? 0 : 1
      basin.green = underway ? 0.5 : over ? (1 - session().cleanliness('slime')) * 0.8 : 0
      flowers.set(over)
      if (!underway) return
      stage = 'soaks'
      her.root.position.set(pool.x, floats(), pool.z)
      her.root.rotation.set(0, Math.PI / 2, 0)
    },
    showAll() {
      water.heap.count = 1
      arc.visible = true
      flowers.showAll()
    },
    // That was all of it.
    turned() {
      sound.gurgle()
      sound.squelch()
      say(GERMAPHOBE, 'drank')
      screen.hint('She drank the whole POOL! She is fine. She is just very, very ABSORBENT', 9)
    },
    out,

    // What the free hand could do here.
    hand(ray) {
      if (screen.talking || stage !== 'soaks' || here() !== 'outside' || !reachable(ray)) return null
      return { words: asked ? 'pull her out anyway' : 'pull her out', run: tug }
    },
    // Where to go, while she's in there, or about to be.
    guide() {
      if (stage === 'held') return here() === 'outside' ? null : V(OUTSIDE.path.z + 2, 1.6, OUTSIDE.path.z)
      if (stage !== 'soaks' && !mayStart()) return null
      const at = V(pool.x, 0, pool.z)
      if (Math.hypot(clean.body.x - at.x, clean.body.z - at.z) < 3.4) return null
      return at.setY(stage === 'soaks' ? her.root.position.y + her.crown + 0.45 : 1.6)
    },

    update(dt, t, { drawn }) {
      const { over, size } = state()
      const outdoors = here() === 'outside'
      since += dt
      for (const each of later) if ((each[0] -= dt) <= 0) each[1]()
      later = later.filter(([left]) => left > 0)
      const { x, z } = clean.body

      // It starts when he comes to look, and not a moment before.
      if (stage === 'free' && mayStart() && life.doing === 'edge' && life.there && outdoors && !screen.talking && Math.hypot(life.at.x - x, life.at.z - z) < COMES) {
        if (!lingers) say(GERMAPHOBE, 'edge')
        if ((lingers += dt) > LINGERS) slips()
      } else lingers = 0

      // --- The water ---
      const wants = stage === 'soaks' ? 1 - share() : stage === 'tugs' ? basin.level : stage === 'held' || (over && session().cleanliness('slime') < 1) ? 0 : 1
      if (basin.level !== wants) {
        const rate = stage === 'soaks' ? 2 : wants ? 0.22 : 0.42
        basin.level = basin.level < wants ? Math.min(wants, basin.level + rate * dt) : Math.max(wants, basin.level - rate * dt)
        if (outdoors && stage !== 'soaks' && (drip -= dt) <= 0) {
          drip = 0.34
          wants ? sound.trickle(0.4) : sound.gurgle()
          basin.wave = Math.max(basin.wave, 0.5)
        }
      }
      // Everything she left behind sinks to the bottom.
      basin.green = ease(basin.green, over ? (1 - session().cleanliness('slime')) * 0.8 : stage === 'free' ? 0 : 0.8 - 0.3 * basin.level, 2, dt)
      basin.mood = stage === 'soaks' || stage === 'tugs' ? (basin.level < 0.1 ? 'empty' : 'soaking') : stage === 'held' || basin.level < 0.5 ? 'empty' : solved() ? 'proud' : null

      // --- Her ---
      const { root } = her
      if (stage !== 'free') day.rest() // both her hands are busy
      if (stage === 'slips') {
        her.shape(1, 0)
        if (since < TEETERS) {
          // Forward, back, forward, and that was one too many.
          const k = since / TEETERS
          const lean = world.calm ? 0.2 * k : Math.sin(k * 11) * 0.34 * k + k * k * 0.3
          root.position.set(life.at.x - Math.max(0, lean) * 0.4, 0.76 + Math.abs(lean) * 0.12, life.at.z)
          her.shape(1, lean)
          act.left.set(-0.42, 0.18 + Math.sin(t * 19) * 0.16, 0.1)
          act.right.set(0.42, 0.18 - Math.sin(t * 19) * 0.16, 0.1)
          act.leftTurn.set(0, 0, 0.9)
          act.rightTurn.set(0, 0, -0.9)
          act.bigEye = 1.4
          her.act(act)
          if (since - dt <= 0.35 && since > 0.35) sound.eek()
          from.at.copy(root.position)
        } else {
          const k = Math.min(1, (since - TEETERS) / FALLS)
          root.position.lerpVectors(from.at, spot.set(pool.x, surface() + 0.3, pool.z), k)
          root.position.y += Math.sin(k * Math.PI) * 1.05
          her.shape(1, world.calm ? 0.4 * k : 0.3 + k * 6.2)
          if (k === 1) {
            her.shape(1, 0)
            plunges()
          }
        }
      }
      if (stage === 'soaks' || stage === 'tugs') {
        her.shape(1, 0)
        soaked.puff = ease(soaked.puff, size, 3, dt)
        const bob = world.calm ? 0 : Math.sin(t * 2.2) * 0.035 * (0.3 + basin.level)
        root.position.x = ease(root.position.x, pool.x + (world.calm ? 0 : Math.sin(t * 0.37) * 0.3 * (1 - soaked.puff)), 1.5, dt)
        root.position.z = ease(root.position.z, pool.z + (world.calm ? 0 : Math.cos(t * 0.29) * 0.2 * (1 - soaked.puff)), 1.5, dt)
        root.position.y = ease(root.position.y, floats() + bob, 6, dt)
        const him = Math.atan2(x - root.position.x, z - root.position.z)
        root.rotation.set(0, root.rotation.y + Math.atan2(Math.sin(him - root.rotation.y), Math.cos(him - root.rotation.y)) * (1 - Math.exp(-2.4 * dt)), world.calm ? 0 : Math.sin(t * 1.7) * 0.07)
        paddling(t, stage === 'tugs' ? 22 : 8)
        if (!outdoors && (calls -= dt) <= 0 && !screen.busy) {
          calls = 17
          say(GERMAPHOBE, 'calls', false)
        }
        if (outdoors) {
          calls = Math.max(calls, 5)
          const news = GERMAPHOBE.swells.findLast(({ at }) => at > told && at <= size)
          if (news && !screen.busy) {
            told = news.at
            screen.say(GERMAPHOBE, news.text, false)
          }
          if (size < 1 && (noise -= dt) <= 0) {
            noise = 1.5 + Math.random()
            sound.gurgle()
            her.bump(1.2)
            particles.bubbles(spot.set(root.position.x + (Math.random() - 0.5) * her.wide * 2, surface(), root.position.z + (Math.random() - 0.5) * her.wide * 2), 4, 0.5)
          }
        }
      }
      if (stage === 'tugs') {
        // One... two... PLOP.
        const k = since / TUGS
        root.position.y += world.calm ? 0 : Math.abs(Math.sin(k * Math.PI * 2)) * 0.12
        soaked.twist = 0.5 * Math.sin(Math.min(1, k) * Math.PI)
        if (since > TUGS) lift()
      }
      if (stage === 'held') {
        her.shape(1, 0)
        const presses = squeezing && since > LIFTING
        soaked.puff = ease(soaked.puff, size, 5, dt)
        soaked.wet = ease(soaked.wet, clamp(0.25 + size * 2), 3, dt)
        soaked.twist = ease(soaked.twist, presses && outdoors ? 1 : 0, 9, dt)
        act.bigEye = presses ? 1.45 : 1.2
        paddling(t, presses ? 24 : 9)
        if (presses) wring(dt)
        // She drips, whatever he does.
        else if (outdoors && Math.random() < dt * 9) water.fly(top, spot.set(top.x + (Math.random() - 0.5) * 0.3, 0.02, top.z + (Math.random() - 0.5) * 0.3), 0.8)
      }
      if (stage === 'dries') {
        // Through the air like a wet dog, and into a brand-new bubble.
        const k = Math.min(1, since / DRIES)
        const last = state().turned ? PUFFY : 0
        root.position.lerpVectors(from.at, spot.set(life.at.x, 0.76, life.at.z), smooth(0, 1, k))
        root.position.y += Math.sin(k * Math.PI) * 1.5
        flat.setFromEuler(tilt.set(0, life.yaw - (world.calm ? 0 : (1 - k) ** 2 * 26), 0))
        root.quaternion.slerpQuaternions(from.turn, flat, smooth(0, 0.35, k))
        soaked.twist = ease(soaked.twist, 0, 5, dt)
        soaked.puff = ease(soaked.puff, last, 4, dt)
        soaked.wet = ease(soaked.wet, 0, 3, dt)
        paddling(t, 20)
        if (k < 0.8 && Math.random() < dt * 40) splash(her.center, 2, 2.2, 0.3)
        if (since > DRIES) {
          if (soaked.film === 0) {
            sound.bloop()
            her.bloop()
            her.bump(2)
          }
          soaked.film = Math.min(1, soaked.film + dt / BLOWS)
        }
        if (soaked.film === 1) {
          stage = 'free'
          Object.assign(soaked, { puff: last, wet: 0, twist: 0 })
          root.rotation.set(0, life.yaw, 0)
          day.jump()
          her.act(null)
          sound.pop()
          particles.bubbles(her.center, 16, 0.8)
        }
      }
      water.update(dt)
      flowers.update(dt, t, world)

      // --- Sun and water. It can't be helped ---
      glow = Math.max(0, glow - dt)
      const faint = arc.material.opacity
      arc.material.opacity = ease(faint, glow > 2 && outdoors ? 0.42 : 0, glow > 2 ? 1.6 : 0.8, dt)
      arc.visible = arc.material.opacity > 0.01 && drawn.includes('outside')
      // Over the pool, and always the right way around.
      if (arc.visible) arc.rotation.y = Math.atan2(x - arc.position.x, z - arc.position.z)
    },
    parts: { water, arc, flowers, get level() { return basin.level }, get stage() { return stage } },
  }
}
