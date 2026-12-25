// His house is perfect, and Mr. Floorunder has nothing to worry about. He owns a stick. He has been saving it.
import * as THREE from 'three'
import { AQUARIUM, HIGH } from './aquariumhouse.js'
import { CHESTER, OCTAVIA_AT_HOME, PEARL, REMY_AT_HOME } from './aquariumlines.js'
import { FLOORUNDER } from './flounderlines.js'
import { LIMBO } from './flounderhome.js'
import { BEAT, createParty } from './party.js'
import { Spring, clamp, ease, group, mesh, mix, smooth, toon } from './look.js'
import { FLIES, createChester } from './chester.js'
import { moving } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const STICK = { x: -0.35, z: 3.55, long: 1.75 } // it lies along z, and he goes under it along x
const HEIGHTS = { up: 1.35, floor: 0.045 }
const LANE = [1.55, -2.35] // where he starts, and where he ends up
const GOES = 1.5 // seconds to get under it
const around = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// Two poles, and a stick with stripes. It goes up and down.
function limboStick() {
  const [pink, white, gold] = [toon(0xff5f93, { rim: 0.6 }), toon(0xffffff, { rim: 0.5 }), toon(0xffc21a, { rim: 0.9 })]
  const pole = (z) => group(
    mesh(new THREE.CylinderGeometry(0.028, 0.034, 1.7, 14), gold, [0, 0.85, z]), mesh(new THREE.SphereGeometry(0.055, 18, 12), pink, [0, 1.73, z]), mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.06, 24), white, [0, 0.03, z]),
  )
  const stick = moving(group(...Array.from({ length: 9 }, (_, i) => mesh(new THREE.CylinderGeometry(0.022, 0.022, STICK.long / 9, 12).rotateX(Math.PI / 2), i % 2 ? white : pink, [0, 0, (i - 4) * (STICK.long / 9)]))))
  const root = group(pole(-STICK.long / 2 + 0.06), pole(STICK.long / 2 - 0.06), stick)
  root.position.set(STICK.x, 0, STICK.z)
  root.visible = false
  return { root, stick }
}

// fish, day: Mr. Floorunder, and what he does on other days. dancers: whoever else hops, as functions to call on every beat.
export function createLimbo(game, { house, count, root, fish, day, guests, here, dancers, onTaken }) {
  const { camera, clean, particles, screen, sound, session, world } = game
  const { parlor } = AQUARIUM.rooms
  const party = createParty({ bounds: parlor, height: HIGH, ball: [-1.55, 3.2], sign: { words: 'NO WORRIES', at: [-0.2, 2.75, parlor.minZ + 0.08], width: 3 } })
  const chest = createChester({
    lamps: count,
    onBubble(at) {
      if (here() !== 'parlor') return
      sound.bloop()
      particles.bubbles(at, 9, 0.7)
    },
  })
  const { root: poles, stick } = limboStick()
  root.add(party.root, chest.body, poles)

  const invited = () => session().perfect(house) && !session().celebrated(house)
  const treasure = () => session().treasure(house)
  const solved = () => (session().jobs()[house] === 'done' ? 1 : 0) + session().problems(house).filter((problem) => problem.solved).length
  const chester = Object.defineProperty({ ...CHESTER }, 'poked', { enumerable: true, get: () => CHESTER[{ locked: 'locked', open: 'offers', taken: 'empty' }[treasure()]] })
  chest.pokeable.who = chester
  const { react } = chest.pokeable
  chest.pokeable.react = (now) => {
    react(now)
    if (treasure() === 'locked') screen.hint(`Treasure Chester opens when every problem in the house is solved. <b>${solved()} of ${count}</b> of his pearls are lit`, 7)
  }

  let afterwards = null // what the others say once he's done
  let stage = 'rests' // or 'talks', 'comes', 'goes', 'wins', 'dances', 'pays'
  let since = 0
  let height = 0 // how high the stick is
  let wants = HEIGHTS.up
  let rises = 0 // how far the poles are out of the floor
  let lane = 1 // which way he goes next
  const jolt = new Spring(0, 260, 7)
  const from = V()
  const go = (next) => {
    stage = next
    since = 0
    from.set(fish.at.x, fish.at.y, fish.at.z)
  }
  const words = {
    invited: 'Every problem is solved! Follow the arrow to the <b>parlor</b>. He has a STICK',
    opened: 'Somebody was snoring in <b>Treasure Chester</b>! Press <kbd>E</kbd> on the pearl',
  }
  const line = (text, speaker = FLOORUNDER) => ({ speaker, text })

  // As soon as Clean is there. Nobody likes to wait for a party.
  function begin() {
    if (day.room() !== 'parlor') day.settle('telly')
    day.rest()
    screen.dismissHint()
    lane = 1
    go('comes')
    const under = () => {
      go('goes')
      sound.whoosh()
      return GOES + 0.2
    }
    screen.converse([
      () => {
        party.dim()
        sound.winch()
        rises = 0.001
        height = wants = HEIGHTS.up
        return 0.9
      },
      line(LIMBO.stick),
      () => {
        sound.uncork()
        party.begin()
        clean.cheer()
        particles.bubbles(V(STICK.x, 0.4, STICK.z), 40, 1.6)
        go('goes')
        sound.whoosh()
        return GOES
      },
      line(LIMBO.high),
      () => {
        wants = HEIGHTS.floor
        sound.winch()
        return 0.5
      },
      line(LIMBO.floor),
      line(LIMBO.floorWho, OCTAVIA_AT_HOME),
      () => {
        go('goes')
        sound.stretch(0.7)
        return GOES + 0.1
      },
      () => {
        go('wins')
        sound.fanfare()
        sound.crowd()
        clean.cheer()
        particles.stars(fish.center, 60, 1.6)
        particles.bubbles(fish.center, 60, 1.8)
        guests.hop()
        return 0.3
      },
      line(LIMBO.wins),
      () => (go('dances'), 2),
      () => {
        party.end()
        rises = -1
        // Straight out of the chest, and straight into his pocket. They can talk about it afterwards.
        go('pays')
        chest.open()
        sound.creak()
        particles.bubbles(chest.mouth, 34, 1.3)
        pay()
        return 0.7
      },
      () => (take(), FLIES + 1.4),
      line(LIMBO.him),
      line(LIMBO.bonus),
    ], { onEnd: rest })
  }
  function pay() {
    const bonus = session().celebrate(house)
    game.save()
    sound.register()
    fish.poke()
    return bonus ? game.pocket(fish.center.clone().add(V(0, 0.1, 0.2)), bonus) : 0.5
  }
  // Back to an ordinary, perfect day.
  function rest() {
    if (stage === 'rests') return
    go('rests')
    Object.assign(fish, { pitch: 0, roll: 0, wriggling: 0 })
    fish.leap(0, 0)
    poles.visible = false
    rises = 0
    day.resume()
    afterwards?.()
    afterwards = null
  }
  function take() {
    if (!session().claim(house)) return
    clean.reachFor(() => chest.pearl.getWorldPosition(V()), 0.5)
    sound.reveal()
    screen.dismissHint()
    chest.release(() => camera.localToWorld(V(-0.42, -0.3, -0.75)), () => {
      sound.fanfare()
      screen.wise(true)
      screen.award('Pearl of Wisdom', 'You found the')
      clean.cheer()
      const near = camera.localToWorld(V(0, -0.05, -1.1))
      particles.stars(near, 40, 1.2)
      particles.bubbles(near, 26, 1.2)
      const chat = () => {
        for (const text of PEARL.out) screen.add(PEARL, text)
        screen.add(REMY_AT_HOME, LIMBO.castle)
      }
      if (stage === 'pays') afterwards = chat // he's still talking
      else chat()
      screen.hint('The <b>Pearl of Wisdom</b> is yours! From now on, every tool holds half as much again before it is full', 14)
    })
    game.save()
    onTaken()
  }

  return {
    words, news: LIMBO.news, still: LIMBO.still,
    pokeable: chest.pokeable,
    invited,
    get busy() { return stage !== 'rests' },
    // He's in front of the telly until somebody comes.
    get stay() { return invited() ? 'telly' : undefined },
    get dark() { return party.dark },
    tint: party.tint,
    show() {
      this.reset()
      party.hang(session().celebrated(house))
      chest.set(treasure() === 'open', treasure() !== 'taken')
      chest.light(solved())
    },
    showAll() {
      party.showAll()
      chest.showAll()
      poles.visible = true
    },
    hide: () => (poles.visible = stage !== 'rests'),
    // He's leaving, in the middle of it. Then it's still to come.
    reset() {
      poles.visible = false
      if (stage === 'rests') return
      party.end()
      rest()
    },
    invite() {
      screen.hint(words.invited, 14)
    },
    hand(ray) {
      if (!chest.waiting || treasure() !== 'open' || screen.talking || here() !== 'parlor') return null
      const spot = chest.pearl.getWorldPosition(V())
      const along = spot.clone().sub(ray.origin).dot(ray.direction)
      return along > 0 && along < 2.9 && ray.distanceToPoint(spot) < 0.3 ? { words: 'take the Pearl of Wisdom', run: take } : null
    },
    guide() {
      if (stage !== 'rests' || screen.talking) return null
      if (invited()) return here() === 'parlor' ? fish.center.clone().setY(1.75) : V(-1.5, 1.5, 2.6)
      return treasure() === 'open' ? chest.mouth.clone().setY(1.2) : null
    },
    // Says whether there was a beat, so everybody else can jump.
    update(dt, t, { mouth, drawn }) {
      since += dt
      const beat = party.update(dt, t, world)
      if (beat) {
        for (const dancer of dancers) dancer(party.beats)
        if (party.beats % 4 === 0) guests.hop()
      }
      if (stage === 'rests') {
        if (invited() && !screen.talking && here() === 'parlor') begin()
      } else limbo(dt, t)
      chest.light(solved())
      chest.talking = mouth.speaker === chester ? mouth.open : 0
      chest.chatter = mouth.speaker === PEARL ? mouth.open : 0
      if (drawn.includes('parlor')) chest.update(dt, t, { calm: world.calm, lookAt: world.lookAt, hop: beat, particles })
      return beat
    },
    parts: { party, chest, poles, begin, get stage() { return stage } },
  }

  function limbo(dt, t) {
    const { calm } = world
    // The poles grow out of the floor, and go back to where they came from.
    if (rises > 0) rises = Math.min(1, rises + dt / 0.9)
    if (rises < 0) rises = Math.min(0, rises + dt / 0.7)
    poles.visible = rises !== 0
    const up = smooth(0, 1, Math.abs(rises))
    poles.scale.set(1, Math.max(0.001, up), 1)
    height = ease(height, wants, 5, dt)
    stick.position.y = height + Math.abs(jolt.update(dt))
    fish.look = world.lookAt
    fish.shut = 0
    fish.wriggling = 0
    const face = Math.atan2(clean.body.x - fish.at.x, clean.body.z - fish.at.z)
    const turnTo = (yaw, rate) => (fish.at.yaw += around(yaw - fish.at.yaw) * (1 - Math.exp(-rate * dt)))
    const [start, end] = lane > 0 ? LANE : [LANE[1], LANE[0]]
    if (stage === 'comes') {
      const k = smooth(0, 1.5, since)
      fish.at.x = mix(from.x, start, k)
      fish.at.y = mix(from.y, 0.05, k) + Math.sin(k * Math.PI) * 0.7
      fish.at.z = mix(from.z, STICK.z, k)
      fish.stand(1)
      turnTo(face, 5)
    }
    if (stage === 'goes') {
      const k = clamp(since / GOES)
      // Back, back, back... and under. On the last one there's nothing to lean back for, so he just gets even flatter.
      const last = wants === HEIGHTS.floor
      const lies = last ? smooth(0, 0.2, k) * (1 - smooth(0.86, 1, k)) : smooth(0.08, 0.34, k) * (1 - smooth(0.7, 0.95, k)) * 0.45
      const x = mix(start, end, last ? smooth(0.08, 0.95, k) : smooth(0.1, 0.92, k))
      const passes = Math.abs(x - STICK.x) < 0.45
      fish.at.x = x
      fish.at.y = 0.04
      fish.at.z = STICK.z
      fish.stand(1 - lies)
      turnTo(lane > 0 ? -Math.PI / 2 : Math.PI / 2, 9)
      fish.wriggling = calm ? 0 : passes ? 0.5 : 0.1
      if (last && passes) {
        jolt.target = 0.11 // over the hill
        if (Math.random() < dt * 12) sound.squeaky?.()
      } else jolt.target = 0
      if (k === 1) {
        lane = -lane
        jolt.target = 0
        go('waits')
      }
    }
    if (stage === 'waits') {
      fish.stand(1)
      fish.at.y = 0.05 + (calm ? 0 : Math.abs(Math.sin(since * 5)) * 0.04)
      turnTo(face, 6)
    }
    if (stage === 'wins' || stage === 'dances') {
      fish.stand(1)
      const lively = calm ? 0.25 : 1
      fish.leap(Math.abs(Math.sin((since / BEAT) * Math.PI)) * 0.34 * lively, 0)
      fish.roll = Math.sin((since / BEAT) * Math.PI) * 0.3 * lively
      fish.at.yaw += calm ? 0 : dt * (stage === 'dances' ? 5.2 * smooth(0, 1, since) : 0)
      if (stage === 'wins') turnTo(face, 6)
      fish.wear(party.beats % 2 ? 'himself' : 'yellow')
      if (Math.random() < dt * 9) particles.bubbles(fish.center, 1, 0.8)
    }
    if (stage === 'pays') {
      fish.leap(0, 0)
      fish.wear('himself')
      fish.roll = ease(fish.roll, 0, 6, dt)
      fish.stand(1)
      turnTo(face, 6)
    }
  }
}
