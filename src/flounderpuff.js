// The day Mr. Floorunder found the leak: he plugs it with himself, blows up like a balloon, and somebody has to let the air out.
import * as THREE from 'three'
import { AQUARIUM, HIGH, LEAK } from './aquariumhouse.js'
import { BUBBA } from './aquariumlines.js'
import { FLOORUNDER } from './flounderlines.js'
import { FLOUNDER_PROBLEMS } from './flounderproblems.js'
import { clamp, ease, mix, smooth } from './look.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const COMES = 3.1 // meters: this close, Clean has seen him look at it
const LINGERS = 0.9 // seconds between spotting the leak and solving it
const PLUGS = 0.7
const TUGS = 0.75
const LIFTING = 0.45
const FLIES = 2.1 // seconds the very last of the air lasts
const LIES = 2.6 // and how long he enjoys the floor after that
const ROUNDISH = 0.34 // how round he stays until tomorrow, if he got as big as he gets
const HANGS = V(3.9, 0, -2.7) // where he drifts off to, on his hose
const lets = (size) => 0.055 + 0.105 * size // how much smaller that makes him in a second: 5 to 10 seconds in all
const around = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// id: the problem. fish, day: Mr. Floorunder, and what he does when nothing is wrong. bathroom: where the hose is. here(): the room Clean is in.
// soil(id): puts a mess in its place.
export function createPuffUp(game, { id: ID, fish, day, bathroom, here, soil }) {
  const { camera, clean, particles, say, screen, sound, session, world } = game
  const { tasks: [TASK], emergency: { starts: STARTS } } = FLOUNDER_PROBLEMS.find(({ id }) => id === ID)
  const state = () => session().emergency(ID)
  const solved = () => session().problems('floorunder').some((each) => each.id === ID && each.solved)
  const picked = () => session().chosen() === ID && !solved()
  const mayStart = () => picked() && !state().over && !state().underway && !session().doneForToday()

  let stage = 'free' // then 'plugs', 'fills', 'tugs', 'held', 'flies' and 'lies', and then he's free again
  let since = 0
  let lingers = 0
  let words = 0 // seconds until he has something to say about it again
  let blowing = false
  let blown = 0 // seconds of it
  let noise = 0
  let later = [] // [seconds, what to do then]
  let loops = 0
  const from = V()
  const goal = V()
  const spot = V()
  const way = V()
  const button = V() // where the hose goes in
  const hands = [V(), V()]
  const turn = new THREE.Quaternion()
  const tilt = new THREE.Euler(0, 0, 0, 'YXZ')

  const go = (next) => {
    stage = next
    since = 0
    from.set(fish.at.x, fish.at.y, fish.at.z)
  }
  // How round he should be. The first bit of air goes a long way.
  const round = () => clamp((state().size - 0.04) / 0.96) ** 0.8
  const inRoom = (name, at, room) => {
    const { minX, maxX, minZ, maxZ } = AQUARIUM.rooms[name]
    at.x = clamp(at.x, minX + room, maxX - room)
    at.z = clamp(at.z, minZ + room, maxZ - room)
    return at
  }
  // Somewhere on the floor of this room, where there's nothing in the way.
  function landing(room) {
    const { minX, maxX, minZ, maxZ } = AQUARIUM.rooms[room]
    let best = null
    for (let x = minX + 0.75; x <= maxX - 0.7; x += 0.4) for (let z = minZ + 0.75; z <= maxZ - 0.7; z += 0.4) {
      if (AQUARIUM.solids.some((c) => x > c.minX - 0.55 && x < c.maxX + 0.55 && z > c.minZ - 0.55 && z < c.maxZ + 0.55)) continue
      const far = Math.abs(Math.hypot(x - clean.body.x, z - clean.body.z) - 1.7)
      if (!best || far < best.far) best = { x, z, far }
    }
    return best ?? { x: clean.body.x, z: clean.body.z }
  }

  // --- What happens, in order ---
  function plugs() {
    if (!session().begin(ID)) return
    day.rest()
    go('plugs')
    words = 7
    say(FLOORUNDER, 'plugs')
    sound.stretch(0.4)
    game.save()
  }
  function tug() {
    session().hold(true)
    go('tugs')
    clean.reachFor(() => spot.set(fish.at.x, fish.at.y + 0.1, fish.at.z), TUGS)
    sound.stretch(1)
    fish.poke()
  }
  function lift() {
    go('held')
    blowing = false
    blown = 0
    words = 3.6 // let him finish
    clean.hold(null)
    sound.uncork()
    sound.bloop()
    particles.stars(button, 16, 0.6)
    bathroom.bubbles.burst(button, 24, 0.05)
    say(FLOORUNDER, 'pulled')
    screen.hint('Got him! Now <kbd>hold click</kbd> to let the AIR out. He goes wherever you look, and so do you', 14)
  }
  // The last of it.
  function out() {
    blowing = false
    game.handsFree()
    const room = here() === 'outside' ? 'bathroom' : here()
    const { x, z } = landing(room)
    goal.set(x, 0.02, z)
    go('flies')
    loops = Math.random() * 6
    sound.whoosh()
    sound.whee(1.3)
    bathroom.leak(0, true)
    soil('froth')
    const { turned } = state()
    later.push([0.15, () => soil('meadow')], [FLIES + 0.4, () => game.add(FLOORUNDER, turned ? 'leftRound' : 'empty')]) // one at a time, or the picture stutters
  }

  function blow(dt) {
    const { size } = state()
    blown += dt
    way.set(-Math.sin(clean.look.yaw) * Math.cos(clean.look.pitch), Math.sin(clean.look.pitch), -Math.cos(clean.look.yaw) * Math.cos(clean.look.pitch))
    clean.drift(way, (world.calm ? 3.2 : 10.5) * dt * mix(0.75, 1.1, size))
    if ((noise -= dt) <= 0) {
      noise = 0.085
      sound.raspberry(1 - size)
    }
    // It all comes out at the end he's held by.
    spot.set(fish.at.x, fish.at.y, fish.at.z).addScaledVector(way, -0.05)
    if (Math.random() < dt * (world.calm ? 14 : 50)) particles.bubbles(spot, 1, 0.9)
    if (Math.random() < dt * 7) fish.poke()
    if ((words -= dt) <= 0) {
      words = 3.3
      say(FLOORUNDER, size < 0.13 ? 'nearly' : 'leaking')
    }
    session().soothe(lets(size) * dt)
  }
  const reachable = (ray) => {
    const along = fish.center.clone().sub(ray.origin).dot(ray.direction)
    return along > 0 && along < 3.6 + fish.wide && ray.distanceToPoint(fish.center) < fish.wide + 0.2
  }
  const face = (dt, fast) => (fish.at.yaw += around(Math.atan2(clean.body.x - fish.at.x, clean.body.z - fish.at.z) - fish.at.yaw) * (1 - Math.exp(-fast * dt)))

  return {
    get busy() { return stage !== 'free' },
    get urgent() { return state().underway },
    get drags() { return stage === 'held' },
    // The one thing he does for now, and what he only does then.
    get stay() { return picked() && !state().over ? 'leak' : undefined },
    avoid: () => ['leak'],
    armful: {
      weight: 0.3, // he is mostly air
      get holding() { return stage === 'held' },
      // By the tail, like the balloon he is. Asked for every frame, right after the camera moved.
      hug() {
        if (stage !== 'held') return null
        const { yaw, pitch } = clean.look
        const k = smooth(0, LIFTING, since)
        const { puff } = fish
        turn.setFromEuler(tilt.set(clamp(pitch, -1.1, 1) * 0.75, yaw, 0))
        const shake = blowing && !world.calm ? Math.sin(game.time() * 47) * 0.012 : 0
        spot.set(shake, mix(-0.42, -0.3, puff), mix(-0.62, -0.78, puff)).applyQuaternion(turn).add(camera.position)
        fish.at.x = mix(from.x, spot.x, k)
        fish.at.y = mix(from.y, spot.y, k)
        fish.at.z = mix(from.z, spot.z, k)
        fish.at.yaw = yaw + (blowing && !world.calm ? Math.sin(game.time() * 23) * 0.09 : 0)
        fish.pitch = -0.42 - 0.5 * smooth(0, 1, blown > 0 && blowing ? 1 : 0) + pitch * 0.45 - (1 - puff) * 0.1
        hands.forEach((hand, i) => hand.set((i ? 0.075 : -0.075), -0.02, 0.04).applyQuaternion(turn).add(spot))
        return { hands, turn }
      },
      press: () => (blowing = true),
      release: () => (blowing = false),
      leave: () => say(FLOORUNDER, 'letGo'),
    },
    seek: () => (words = Math.min(words, 1)),
    mutter() {
      if (!state().underway) return false
      say(FLOORUNDER, here() === 'bathroom' ? (state().size === 1 ? 'ball' : 'swells') : 'calls')
      return true
    },
    // What he thinks of being talked to.
    mood(who, kind) {
      if (who === BUBBA && kind === 'poked' && (state().underway || mayStart())) return BUBBA.leaks
      if (who !== FLOORUNDER || !['poked', 'waiting', 'perfect'].includes(kind)) return null
      const { underway, over, turned, size } = state()
      if (underway) return size === 1 ? FLOORUNDER.ball : FLOORUNDER.swells
      return turned && over ? FLOORUNDER.leftToday : null
    },

    reset() {
      if (stage === 'held') game.handsFree()
      blowing = false
      session().hold(false)
      stage = 'free'
      later = []
      Object.assign(fish, { pitch: 0, roll: 0 })
    },
    // The way things are when he comes in.
    show() {
      this.reset()
      const { underway, over, turned } = state()
      lingers = 0
      fish.puff = underway ? round() : over && turned ? ROUNDISH : 0
      bathroom.leak(underway ? 1 : mayStart() ? 0.55 : 0, !underway && !mayStart())
      if (!underway) return
      day.rest()
      stage = 'fills'
      Object.assign(fish.at, { x: HANGS.x, y: 1.2, z: HANGS.z })
      words = 3
    },
    showAll() {
      fish.puff = 1
      fish.update(0.001, { calm: true })
    },
    hide() {
      fish.puff = state().underway ? round() : state().over && state().turned ? ROUNDISH : 0
    },
    // That's as big as he gets.
    turned() {
      sound.boing()
      sound.uncork()
      fish.scare()
      say(FLOORUNDER, 'ball')
      screen.hint('He is completely ROUND! He is fine. He has just never had this many sides before', 9)
    },
    out,

    // What the free hand could do here.
    hand(ray) {
      if (screen.talking || stage !== 'fills' || here() !== 'bathroom' || !reachable(ray)) return null
      return { words: 'pull him off the hose', run: tug }
    },
    guide() {
      if (stage === 'held' || !(stage === 'fills' || stage === 'plugs' || mayStart())) return null
      if (here() === 'bathroom' && Math.hypot(clean.body.x - fish.at.x, clean.body.z - fish.at.z) < 3) return null
      return stage === 'free' ? V(LEAK.x, 1.8, LEAK.z + 0.4) : fish.center.clone().setY(Math.min(HIGH - 0.5, fish.center.y + 0.2))
    },

    update(dt, t, { drawn }) {
      const { size, over } = state()
      since += dt
      for (const each of later) if ((each[0] -= dt) <= 0) each[1]()
      later = later.filter(([left]) => left > 0)
      if (stage === 'free') {
        const mays = mayStart()
        bathroom.leak(mays ? 0.55 : 0, !mays)
        // It starts when somebody comes to look, and not a moment before.
        if (mays && day.doing === 'leak' && day.there && here() === 'bathroom' && !screen.talking && Math.hypot(fish.at.x - clean.body.x, fish.at.z - clean.body.z) < COMES) {
          if ((lingers += dt) > LINGERS) plugs()
        } else lingers = 0
        return
      }
      const { calm } = world
      // Where the air goes in: in the middle of his back.
      way.set(-Math.sin(fish.at.yaw), 0, -Math.cos(fish.at.yaw))
      button.copy(fish.center).addScaledVector(way, fish.wide * 0.92)
      if (stage === 'plugs') {
        const k = clamp(since / PLUGS)
        fish.stand(1)
        fish.at.x = mix(from.x, LEAK.x + 0.12, smooth(0, 1, k))
        fish.at.y = mix(from.y, LEAK.y - 0.6, smooth(0, 1, k)) + Math.sin(k * Math.PI) * 0.35
        fish.at.z = mix(from.z, LEAK.z + 0.14, smooth(0, 1, k))
        face(dt, 9)
        bathroom.leak(1 - k, false)
        if (k === 1) {
          go('fills')
          sound.squelch()
          sound.thud(0.3)
          fish.scare()
          particles.stars(fish.center, 12, 0.5)
          screen.hint(TASK.next, 14)
        }
      }
      if (stage === 'fills' || stage === 'tugs') {
        // Up he goes, as far as the hose lets him.
        fish.stand(1)
        fish.puff = ease(fish.puff, round(), 3, dt)
        const free = smooth(0.1, 0.55, fish.puff)
        const high = HIGH - 0.14 - 2.08 * fish.wide
        fish.at.x = ease(fish.at.x, mix(LEAK.x + 0.12, HANGS.x, free) + (calm ? 0 : Math.sin(t * 0.43) * 0.22 * free), 1.1, dt)
        fish.at.z = ease(fish.at.z, mix(LEAK.z + 0.14, HANGS.z, free) + (calm ? 0 : Math.cos(t * 0.37) * 0.18 * free), 1.1, dt)
        fish.at.y = ease(fish.at.y, mix(LEAK.y - 0.55, high, free) + (calm ? 0 : Math.sin(t * 1.9) * 0.05), 1.3, dt)
        fish.roll = calm ? 0 : Math.sin(t * 1.3) * 0.1 * free
        fish.wriggling = calm ? 0 : 0.35 * fish.puff
        face(dt, 2.2)
        bathroom.leak(0.12, false, button)
        if (stage === 'fills') {
          if (size < 1 && here() === 'bathroom' && (noise -= dt) <= 0) {
            noise = 1.7 + Math.random()
            sound.stretch(size)
            fish.poke()
          }
          if ((words -= dt) <= 0 && !screen.busy) {
            const inside = here() === 'bathroom'
            words = inside ? 9 : 17
            say(FLOORUNDER, inside ? (size === 1 ? 'ball' : 'swells') : 'calls', false)
          }
        } else {
          // One... two... POP.
          fish.at.y -= calm ? 0 : Math.abs(Math.sin((since / TUGS) * Math.PI * 2)) * 0.02
          if (since > TUGS) lift()
        }
      }
      if (stage === 'held') {
        fish.stand(1)
        fish.puff = ease(fish.puff, round(), 7, dt)
        fish.wriggling = blowing ? 1 : 0.25
        bathroom.leak(1, false)
        if (blowing && since > LIFTING) blow(dt)
        else if ((words -= dt) < -6 && !screen.busy) {
          words = 0
          say(FLOORUNDER, 'letGo', false)
        }
      }
      if (stage === 'flies') {
        // Around, and around, and into a corner, and around.
        const k = clamp(since / FLIES)
        const loose = (1 - k) * smooth(0, 0.12, k)
        const a = loops + since * (calm ? 2 : 9.5)
        spot.lerpVectors(from, goal, smooth(0.1, 1, k))
        spot.x += Math.cos(a) * 1.15 * loose
        spot.z += Math.sin(a * 1.31) * 1.15 * loose
        spot.y = mix(spot.y + Math.max(0, 1.6 - spot.y) * loose + Math.sin(a * 0.83) * 0.5 * loose, goal.y, smooth(0.8, 1, k))
        inRoom(AQUARIUM.roomAt(goal.x, goal.z, 0.5), spot, 0.5)
        const [dx, dz] = [spot.x - fish.at.x, spot.z - fish.at.z]
        if (Math.hypot(dx, dz) > 0.004) fish.at.yaw += around(Math.atan2(dx, dz) - fish.at.yaw) * (1 - Math.exp(-14 * dt))
        fish.at.x = spot.x
        fish.at.y = Math.max(0.02, Math.min(HIGH - 1.2, spot.y))
        fish.at.z = spot.z
        fish.puff = ease(fish.puff, state().turned ? ROUNDISH : 0, 5, dt)
        fish.stand(1 - smooth(0.05, 0.3, k))
        fish.pitch = 0
        fish.roll = calm ? 0 : Math.sin(since * 13) * 0.7 * loose
        fish.wriggling = 1 - k
        if (k < 0.85) {
          if (Math.random() < dt * (calm ? 10 : 45)) particles.bubbles(fish.center, 1, 0.7)
          if ((noise -= dt) <= 0) (noise = 0.1, sound.raspberry(0.8 + k * 0.7))
        }
        if (k === 1) {
          go('lies')
          sound.flop(0.8)
          sound.thud(0.3)
          fish.poke()
          particles.bubbles(fish.center, 18, 0.8)
        }
      }
      if (stage === 'lies') {
        Object.assign(fish, { roll: 0, wriggling: 0 })
        fish.stand(0)
        if (since > LIES && !screen.talking) {
          stage = 'free'
          Object.assign(fish, { pitch: 0, roll: 0 })
          day.resume()
        }
      }
      if (!over && drawn.includes('bathroom') && stage === 'fills' && Math.random() < dt * 2) bathroom.bubbles.burst(button, 1)
    },
    parts: { get stage() { return stage }, button },
  }
}
