// Sofia goes to see the pool. She hangs between whoever carries her, and she has opinions about all of it. The rules are in sofa.js.
import * as THREE from 'three'
import { SOFIA } from './jobs.js'
import { Spring, clamp, ease } from './look.js'
import { LONG, opens } from './sofa.js'

const LIFT = 0.2
const DUCKS = 0.2 // she makes herself small in somebody's arms, so they can see over her
const FALLS = 1.7 // seconds on her back before she hops up again
const HANDY = 0.42 // how close to an end he has to point

// couch: from createLivingRoom(). roots: the rooms, by name, to put her in. ready(): whether the house is in the mood.
export function createSofaTrip(game, { couch, roots, house, ready }) {
  const { clean, particles, say, screen, sound, world } = game
  const { root } = couch
  const open = opens(house)
  const lifts = [new Spring(0, 130, 11), new Spring(0, 130, 11)]
  const roll = new Spring(0, 70, 7)
  const ends = [new THREE.Vector3(), new THREE.Vector3()]
  const middle = new THREE.Vector3()
  const spot = new THREE.Vector3()
  const turn = new THREE.Quaternion()
  const up = new THREE.Vector3(0, 1, 0)
  const hands = [new THREE.Vector3(), new THREE.Vector3()]
  const reach = new THREE.Vector3()
  let by = [null, null]
  let fresh = true
  let glide = 0 // seconds she still slides into place by herself
  let lying = 0 // seconds left on her back
  let moved = 0 // meters since the last squeak
  let breath = 0 // how much she breathes in, for doors
  let quiet = 0 // seconds until she says something about how it's going
  let asks = 14 // seconds until she asks to go out
  let squashed = 0
  let doors = 0
  let duck = 0
  let later = null // { kind, wait }: what she'll say, unless something bigger is going on
  const session = () => game.session()
  const now = () => session().sofa()
  const mine = () => session().end()
  const goal = () => {
    const { wants } = now() ?? {}
    return wants ? couch.goals[wants] : null
  }
  const speak = (kind, wait = 5) => {
    if (screen.busy && !['tipped', 'pool', 'home'].includes(kind)) return
    quiet = wait
    say(SOFIA, kind)
  }

  function take(end) {
    if (!session().takeEnd(end)) return
    clean.hold(null)
    screen.hint(explains(now()), 11)
  }
  // What he should know, with an end of her in his arms.
  function explains({ by: held, wants }) {
    if (held.every(Boolean)) return 'Together! Stay close to each other, or she tips over. <kbd>E</kbd> lets go'
    const off = { pool: 'Off to the pool', home: 'Back to the living room' }[wants]
    if (game.sidekick?.helps) return `${off ?? 'She\'s heavy'}! Press <kbd>Z</kbd>, and <b>Smidge</b> takes the other end. <kbd>E</kbd> lets go`
    if (!off) return '<kbd>E</kbd> lets go of her'
    return `${off}! Follow the arrow. ${wants === 'pool' ? 'With a friend on the other end she is twice as fast. ' : ''}<kbd>E</kbd> lets go`
  }
  function drop() {
    if (session().letGo()) game.handsFree()
  }
  // Somebody took an end, or let go of one. It doesn't matter at which computer.
  function notices(is) {
    is.forEach((who, end) => {
      if (Boolean(who) === Boolean(by[end])) return
      if (who) {
        sound.pop()
        sound.squeak(4)
        lifts[end].speed += 2.2
        speak(is.every(Boolean) ? 'together' : 'lifted')
      } else if (!lying && !glide) {
        sound.thud(0.5)
        particles.dust(ends[end], up, 7)
        couch.squash(-2.5)
        later = { kind: is.some(Boolean) ? 'halfway' : 'dropped', wait: 0.2 }
      }
      if (by[end] === 'me' && who !== 'me') game.handsFree()
    })
    by = is
  }

  return {
    drop,
    get away() { return Boolean(now()) && (by.some(Boolean) || ends[0].distanceTo(couch.home[0]) > 0.12) },
    // Whoever opens doors by walking up to them. She does, too.
    get visitor() { return by.some(Boolean) ? [{ x: middle.x, y: 0, z: middle.z, outdoors: true }] : [] },
    guide: () => (mine() !== null && goal() ? new THREE.Vector3(goal().x, 0.6, goal().z) : null),
    hand(ray, far) {
      const sofa = now()
      if (!sofa?.carry || !ready() || mine() !== null || lying || session().held()) return null
      for (const end of [0, 1]) {
        if (sofa.by[end]) continue
        reach.copy(ends[end]).lerp(middle, 0.1).setY(0.5 + lifts[end].value)
        const along = reach.clone().sub(ray.origin).dot(ray.direction)
        if (along > 0 && along < Math.min(2.4, far) && ray.distanceToPoint(reach) < HANDY) return { words: sofa.by.some(Boolean) ? "take Sofia's other end" : 'take an end of Sofia', run: () => take(end) }
      }
      return null
    },
    armful: {
      get holding() { return mine() !== null },
      get weight() { return now()?.load ?? 0 },
      get drag() { return 1 - (now()?.pace ?? 1) },
      job: () => ({ words: 'let go of Sofia', run: drop }),
      hug() {
        const end = mine()
        if (end === null) return null
        const [dx, dz] = [ends[end].x - clean.body.x, ends[end].z - clean.body.z]
        const far = Math.hypot(dx, dz) || 1
        const [fx, fz] = [dx / far, dz / far]
        turn.setFromAxisAngle(up, Math.atan2(-fx, -fz))
        hands.forEach((hand, i) => hand.set(ends[end].x - fz * (i ? 0.33 : -0.33) - fx * 0.12, 0.34 + lifts[end].value, ends[end].z + fx * (i ? 0.33 : -0.33) - fz * 0.12))
        return { hands, turn }
      },
      press() {
        couch.react(world)
        speak('carried')
      },
      release() {},
      leave: drop,
    },
    hears({ type, to, amount }) {
      later = null
      if (type === 'tipped') {
        lying = FALLS
        roll.speed = 5
        sound.boing()
        sound.thud(0.9)
        for (const end of ends) particles.dust(end, up, 9)
        return speak('tipped', 8)
      }
      glide = 1.1
      sound.coin(1)
      sound.chime()
      particles.stars(spot.copy(middle).setY(1), 26, 0.9)
      screen.hint(`Sofia is ${to === 'pool' ? 'at the pool' : 'home again'}. $${amount} for everybody who is here. She'll want to go ${to === 'pool' ? 'back in' : 'out again'} tomorrow`, 9)
      speak(to, 10)
      game.save()
    },
    // He just came in.
    show() {
      fresh = true
      by = now()?.by ?? [null, null]
      lying = glide = 0
      asks = 14
      later = null
    },
    update(dt, time, { near }) {
      const sofa = now()
      if (!sofa) return
      const calm = world.calm
      const targets = [sofa.a, sofa.b]
      const pace = fresh ? 1 : 1 - Math.exp(-(glide > 0 ? 5 : 26) * dt)
      const before = middle.clone()
      ends.forEach((end, i) => {
        end.x += (targets[i][0] - end.x) * pace
        end.z += (targets[i][1] - end.z) * pace
      })
      middle.x += (sofa.middle[0] - middle.x) * pace
      middle.z += (sofa.middle[1] - middle.z) * pace
      if (!fresh) notices(sofa.by)
      if (later && (later.wait -= dt) < 0) {
        speak(later.kind)
        later = null
      }
      quiet = Math.max(0, quiet - dt)
      glide = Math.max(0, glide - dt)
      if (lying > 0 && (lying -= dt) <= 0) {
        lying = 0
        roll.speed = -7
        sound.boing()
      }

      const step = fresh ? 0 : Math.hypot(middle.x - before.x, middle.z - before.z)
      const held = sofa.by.filter(Boolean).length
      if (held && (moved += step) > (held === 2 ? 1.1 : 0.55)) {
        moved = 0
        sound.squeak(held === 2 ? 2 : 5)
        lifts.forEach((lift, i) => sofa.by[i] && (lift.speed += 0.5))
        if (held === 1) particles.dust(ends[sofa.by[0] ? 1 : 0], up, 2)
        if (!quiet) speak(held === 2 ? 'ride' : 'alone', 13)
      }
      // The further apart they are, the harder she pulls both of them back.
      const { x, z, hard } = sofa.tugs
      if (hard) {
        clean.body.x += x * hard * 0.7 * dt
        clean.body.z += z * hard * 0.7 * dt
        if (hard > 0.35 && quiet < 9) {
          sound.squeak(8)
          speak('tugged', 14)
        }
      }
      const chord = [ends[1].x - ends[0].x, ends[1].z - ends[0].z]
      const long = Math.hypot(...chord) || 1
      const [cx, cz] = [chord[0] / long, chord[1] / long]
      const [sx, sz] = [-cz * 0.62, cx * 0.62]
      const tight = held && !open(middle.x + sx, middle.z + sz) && !open(middle.x - sx, middle.z - sz)
      if (tight && breath < 0.1 && !doors) {
        doors = 25
        speak('door', 8)
      }
      doors = Math.max(0, doors - dt)
      breath = ease(breath, tight ? 1 : 0, 9, dt)

      const [low, high] = lifts.map((lift, i) => {
        lift.target = sofa.by[i] ? LIFT : 0
        return fresh ? (lift.value = lift.target) : Math.max(-0.02, lift.update(dt))
      })
      roll.target = lying > 0 ? 1.35 : 0
      const over = fresh ? (roll.value = 0) : clamp(roll.update(dt), -0.25, 1.6)
      const hop = glide > 0 && !calm ? Math.abs(Math.sin(glide * 9)) * 0.16 : 0
      const sway = held && !calm ? Math.sin(time * 5) * Math.min(0.03, (step / Math.max(dt, 1e-3)) * 0.02) : 0
      const [ox, oz] = [(ends[0].x + ends[1].x) / 2, (ends[0].z + ends[1].z) / 2]
      root.rotation.order = 'YXZ'
      root.position.set(ox, (low + high) / 2 + hop + Math.sin(clamp(over, 0, 1.4)) * 0.3, oz)
      root.rotation.set(-over, -Math.atan2(cz, cx), Math.atan2(high - low, LONG) + sway)
      const [mx, mz] = [middle.x - ox, middle.z - oz]
      couch.bend(LONG / 2, long / 2, mx * cx + mz * cz, -mx * cz + mz * cx)
      duck = fresh ? 0 : ease(duck, held ? 1 : 0, 7, dt)
      couch.breathe(breath, duck * DUCKS)
      couch.moves(root, middle)
      const room = house.roomAt(middle.x, middle.z, 0)
      if (room && roots[room] !== root.parent) roots[room].add(root)

      // She's soft enough to walk right over, if she's not where she belongs.
      squashed = Math.max(0, squashed - dt)
      if (!held && !lying && this.away && !squashed && Math.hypot(clean.body.x - middle.x, clean.body.z - middle.z) < 0.7 && clean.body.y < 0.4) {
        squashed = 2.5
        couch.squash(-4)
        sound.squeak(9)
        speak('squashed', 6)
      }
      if (near && sofa.wants && !held && !screen.busy && ready() && (asks -= dt) < 0) {
        asks = 100
        say(SOFIA, sofa.wants === 'pool' ? 'wants' : 'tanned')
        screen.hint('Sofia wants to be carried. Point at one of her ends and press <kbd>E</kbd>', 9)
      }
      fresh = false
    },
  }
}
