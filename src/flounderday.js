// What Mr. Floorunder does all day, in a house where he never has to touch the floor. He mostly does it lying down.
import * as THREE from 'three'
import { AQUARIUM, HATCH, HIS_SPOTS, LEAK, WEEDS, WINDOW } from './aquariumhouse.js'
import { clamp, ease, mix, smooth } from './look.js'
import { createSwimmer } from './glide.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const SETTLES = 1.1 // seconds to lie down, or to get up again
const STAYS = [26, 44] // seconds he keeps at it
const NOTICES = 3 // meters
const around = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// fish: from createFlounder(). use: the things he uses, by what he does with them.
export function createFlounderDay(fish, { world, use }) {
  const swimmer = createSwimmer(AQUARIUM)
  let doing = 'telly'
  let from = null // what he's getting up from
  let settled = 1 // from 0 to 1: how much he's lying, sitting or hanging where he wants to be
  let going = false
  let left = STAYS[0]
  let met = false // whether he has said something about it
  let turned = 0 // how far he has turned to whoever is talking to him
  let time = 0
  const spot = V()
  const look = V()

  const random = (list) => list[Math.floor(Math.random() * list.length)]
  // Where he ends up, and where he turns around for it.
  function pose() {
    const { at, up, yaw, from } = HIS_SPOTS[doing]
    const k = smooth(0, 1, settled)
    fish.at.x = mix(going ? swimmer.at.x : from.x, at.x, k)
    fish.at.y = mix(going ? swimmer.at.y : from.y, at.y, k)
    fish.at.z = mix(going ? swimmer.at.z : from.z, at.z, k)
    fish.stand(up * k)
    fish.at.yaw = swimmer.at.yaw + around(yaw - swimmer.at.yaw) * k
    fish.pitch = swimmer.at.pitch * (1 - k)
  }
  function leave(next) {
    use[doing]?.stop?.()
    ;[from, doing, going, met] = [doing, next, true, false] // out of there first, and then on his way
  }

  const habits = {
    telly() {
      fish.look = look.set(WINDOW.x + Math.sin(time * 0.4) * 0.8, WINDOW.y - 0.1, HATCH.z)
    },
    // Nobody here but a painting. It blinks.
    portrait(near) {
      fish.wear(near ? 'waves' : 'himself')
      fish.look = near ? world.lookAt : null
      fish.shut = near && time % 5 < 0.3 ? 1 : 0
    },
    watering() {
      fish.look = look.set(WEEDS.x, 0.9, WEEDS.z)
    },
    iron() {
      fish.look = null
      fish.shut = 0.7
    },
    sand(near) {
      fish.wear('sand')
      fish.shut = near ? 0 : time % 6 < 5 ? 0.85 : 0
      fish.look = near ? world.lookAt : null
    },
    leak() {
      fish.look = look.set(LEAK.x, LEAK.y, LEAK.z)
    },
    bath() {
      fish.look = null
      fish.shut = time % 9 < 7 ? 0.6 : 0
    },
  }

  return {
    swimmer,
    get doing() { return doing },
    // Whether he's busy with it, instead of on his way.
    get there() { return !going && settled === 1 },
    get going() { return going },
    // Which rooms he can be seen from.
    room: () => AQUARIUM.roomAt(fish.at.x, fish.at.z, Math.max(0.4, fish.at.y)),
    // Straight there, before anybody looks.
    settle(id = random(Object.keys(HIS_SPOTS).filter((each) => each !== 'leak'))) {
      use[doing]?.stop?.()
      doing = id
      from = null
      going = met = false
      settled = 1
      left = STAYS[0] + Math.random() * (STAYS[1] - STAYS[0])
      swimmer.put({ ...HIS_SPOTS[id].from, yaw: HIS_SPOTS[id].yaw })
      fish.wear(id === 'sand' ? 'sand' : 'himself', true)
      pose()
    },
    // Drops everything, wherever that is. From here on, somebody else moves him.
    rest() {
      use[doing]?.stop?.()
      swimmer.stop()
      Object.assign(fish, { shut: 0, wriggling: 0, pitch: 0, look: null })
      fish.wear('himself')
    },
    // Off to do something else. Says nothing if he's already on it.
    go: (id) => id !== doing && !going && leave(id),
    // Takes over from wherever he is now.
    resume(id = 'telly') {
      swimmer.put({ x: fish.at.x, y: Math.max(0.4, fish.at.y), z: fish.at.z, yaw: fish.at.yaw })
      ;[doing, from, going, settled, met] = [id, null, true, 0, false]
      swimmer.go(HIS_SPOTS[id].from)
    },
    // visitor: where Clean is. held: he's talking. stay: the one thing he should be doing. avoid: what he can't do now.
    // asleep: he doesn't notice a thing.
    // Says 'meets' when Clean finds him doing something.
    update(dt, { visitor, held: talks, stay, avoid = [], calm, asleep = false }) {
      const held = talks && !asleep
      time += dt
      const away = Math.hypot(fish.center.x - visitor.x, fish.center.y - visitor.y, fish.center.z - visitor.z)
      const near = !asleep && away < NOTICES && AQUARIUM.roomAt(visitor.x, visitor.z, visitor.y) === this.room()
      turned = ease(turned, held && near ? 1 : 0, 5, dt)
      let news = null
      if (from) {
        // Getting up.
        const was = HIS_SPOTS[from]
        settled = Math.max(0, settled - dt / SETTLES)
        const k = smooth(0, 1, settled)
        Object.assign(fish.at, { x: mix(was.from.x, was.at.x, k), y: mix(was.from.y, was.at.y, k), z: mix(was.from.z, was.at.z, k) })
        fish.stand(was.up * k)
        fish.pitch = 0
        if (settled === 0) {
          from = null
          swimmer.put({ ...was.from, yaw: fish.at.yaw })
          swimmer.go(HIS_SPOTS[doing].from)
          fish.wear('himself')
        }
      } else if (going) {
        if (!held) swimmer.update(dt)
        const arrived = !swimmer.going
        settled = arrived ? Math.min(1, settled + dt / SETTLES) : 0
        pose()
        if (arrived && settled === 1) {
          going = false
          left = STAYS[0] + Math.random() * (STAYS[1] - STAYS[0])
        }
      } else {
        settled = 1
        pose()
        if (!held) left -= dt
        const could = Object.keys(HIS_SPOTS).filter((id) => id !== doing && !avoid.includes(id))
        if (stay ? stay !== doing : (left <= 0 && !near) || left < -20 || avoid.includes(doing)) leave(stay ?? random(could))
      }
      const { up } = HIS_SPOTS[from ?? doing]
      fish.wriggling = calm ? 0 : clamp(swimmer.speed / 1.2) * (1 - settled)
      fish.shut = 0
      fish.look = near ? world.lookAt : null
      if (!from && !going) {
        habits[doing](near)
        if (asleep) fish.shut = 1
        use[doing]?.update?.(dt, time, { calm, near })
        if (near && !met) {
          met = true
          news = 'meets'
        }
      } else if (from) use[from]?.stop?.()
      if (turned > 0.02) {
        fish.look = world.lookAt
        fish.shut *= 1 - turned
        if (turned > 0.5 && doing !== 'sand') fish.wear('himself')
        if (up || going || from) {
          // Upright, and face to face.
          if (!['bath'].includes(doing) || going) {
            const facing = Math.atan2(visitor.x - fish.at.x, visitor.z - fish.at.z)
            fish.at.yaw += around(facing - fish.at.yaw) * turned
          }
          if (going || from) {
            const flat = 1 - fish.up
            fish.stand(Math.max(fish.up, turned))
            fish.at.y -= 0.62 * turned * flat
          }
        }
      }
      if (!calm && !this.there && Math.random() < dt * 3) world.particles.bubbles(spot.copy(fish.center), 1, 0.4)
      return news
    },
    parts: { get settled() { return settled }, get left() { return left }, set left(value) { left = value } },
  }
}
