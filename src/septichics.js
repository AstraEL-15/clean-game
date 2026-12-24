// The day Auntie Septic tasted the sauce: every HIC makes something fly, and only a good fright helps.
import * as THREE from 'three'
import { AUNTIE_SEPTIC } from './septiclines.js'
import { HICCUPS, SEPTIC_PROBLEMS } from './septicproblems.js'
import { KITCHEN, TEMPLE } from './templehouse.js'
import { Spring, clamp, ease, mix, smooth } from './look.js'
import { boo, ears, sneaky } from './hiccups.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const COMES = 3.6 // meters: this close, he has seen her do it
const LINGERS = 0.7
const TASTES = 1.5
const REACH = 2.5
const SCARED = 1.25 // seconds she's up there, thinking about her life
const STOPS = 1.7 // seconds of holding her breath, once it's over
const UP = 0.42 // how high she stays until tomorrow, if it got as bad as it gets
const SPOTS = [[-4.7, -8.9], [-3.4, -8.7], [-2.7, -8], [-3.3, -7.2], [-4.6, -7.1], [-5.3, -7.9], [-4, -8]]
const around = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// auntie: her, and what she does when nothing is wrong. kitchen: what flies around in it. here(): the room Clean is in.
// soil(id): puts a mess in its place. sound of the temple jumping: onJump().
export function createHiccups(game, { auntie, kitchen, here, soil, onJump }) {
  const { clean, particles, say, screen, sound, session, world } = game
  const { tasks: [TASK] } = SEPTIC_PROBLEMS.find(({ id }) => id === HICCUPS)
  const { body } = auntie
  const state = () => session().emergency(HICCUPS)
  const solved = () => session().problems('septic').some((each) => each.id === HICCUPS && each.solved)
  const picked = () => session().chosen() === HICCUPS && !solved()
  const mayStart = () => picked() && !state().over && !state().underway && !session().doneForToday()

  let stage = 'free' // then 'tastes', 'hics', 'scared', 'stops', and then she's free again
  let since = 0
  let lingers = 0
  let next = 0 // seconds until the next one
  let words = 0
  let told = 0 // times he tried it from in front
  let little = 6
  let later = []
  let spot = 0
  const at = V()
  const goal = V()
  let yaw = 0
  let turns = 0 // how fast she's spinning around, from the fright
  let high = 0
  let rises = 0
  const halo = new Spring(0, 70, 5)
  const crooked = body.halo.rotation.clone()
  const pinned = { at, get yaw() { return yaw }, pose }

  const go = (now) => {
    stage = now
    since = 0
  }
  const face = () => Math.atan2(clean.body.x - at.x, clean.body.z - at.z)
  const lid = () => at.clone().add(V(0, 1.5, 0))

  // --- What happens, in order ---
  function tastes() {
    if (!session().begin(HICCUPS)) return
    at.copy(body.position)
    yaw = auntie.yaw
    go('tastes')
    screen.say(AUNTIE_SEPTIC, AUNTIE_SEPTIC.tastes[0])
    sound.slurp()
    game.save()
  }
  function hic() {
    const { size } = state()
    next = mix(3, 1.7, size) * (0.85 + Math.random() * 0.3)
    rises = 1.5 + size * 1.5
    halo.speed = 3 + size * 3
    // Off she goes, a little further from him if she can.
    const far = SPOTS.map(([x, z], i) => [i, Math.hypot(x - at.x, z - at.z) - Math.min(2.4, Math.hypot(x - clean.body.x, z - clean.body.z)) * 0.7 + (i === spot ? 9 : 0) + Math.random() * 0.8]).sort((a, b) => a[1] - b[1])
    spot = far[0][0]
    goal.set(SPOTS[spot][0], 0, SPOTS[spot][1])
    body.kick(4 + size * 3)
    const near = here() === 'kitchen'
    kitchen.hic(size)
    if (near) {
      sound.hic(size)
      sound.boing()
      particles.stars(lid(), 4 + Math.round(size * 8), 0.5)
      if (size > 0.6 && !world.calm) clean.toss(0.5 + size * 0.6)
    }
    if ((words -= 1) <= 0 && !screen.busy) {
      words = near ? 2 : 6
      say(AUNTIE_SEPTIC, near ? (Math.random() < 0.6 ? 'hic' : 'hiccing') : 'calls', false)
    }
  }
  // BOO!
  function scare() {
    const from = around(face() + Math.PI - yaw)
    clean.cheer()
    sound.boo()
    if (!sneaky(from)) {
      told++
      say(AUNTIE_SEPTIC, 'saw')
      body.kick(2)
      sound.giggle?.()
      next = Math.max(next, 0.8)
      if (told % 2) screen.hint('She saw you coming! Walk around her, slowly, until you are <b>behind</b> her. Then <kbd>E</kbd>', 7)
      session().soothe(boo(from))
      return
    }
    go('scared')
    rises = 3.1
    turns = (Math.random() < 0.5 ? -1 : 1) * 15
    halo.speed = 13
    body.kick(9)
    sound.scream(0.4)
    particles.stars(lid(), 40, 1.2)
    clean.toss(world.calm ? 0 : 0.35)
    session().soothe(boo(from))
    if (state().size > 0) say(AUNTIE_SEPTIC, 'booed')
    next = 1.5
  }
  // Everything that was up comes down.
  function out() {
    go('stops')
    screen.dismissHint()
    session().hold(false)
    later.push([0.5, () => (kitchen.floating = 0)], [1.05, () => { soil('rice'); sound.rattle?.(); particles.dust(V(KITCHEN.rice.x, 0.3, KITCHEN.rice.z), V(0, 0.8, 0), 24) }], [1.25, () => { soil('tea'); sound.splat?.() }])
  }

  // How she looks while it lasts.
  function pose(who) {
    const { calm } = world
    const t = game.time()
    const up = clamp(high * 1.5)
    who.look.copy(stage === 'tastes' ? V(KITCHEN.pot.x, 1.2, KITCHEN.pot.z) : world.camera.position)
    who.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.1, mix(0, -0.03 + (calm ? 0 : Math.sin(t * 13 + i * 3) * 0.05), up), (calm ? 0 : Math.sin(t * 11 + i * 3.1) * 0.08) * up))
    if (stage === 'tastes') {
      const sip = smooth(0.2, 0.7, since) * (1 - smooth(1, 1.25, since))
      who.hands[0].set(-0.1, mix(0.46, 0.7, sip), mix(0.36, 0.3, sip))
      who.hands[1].set(0.24, 0.4, 0.26)
      who.sleep = sip > 0.5 ? 0.8 : 0
      who.open = since > 1.1 ? 1 : 0.1
      return
    }
    if (stage === 'scared') {
      who.hands.forEach((hand, i) => hand.set((i ? 1 : -1) * 0.42, 1.02 + (calm ? 0 : Math.sin(t * 30 + i * 2) * 0.05), 0.08))
      Object.assign(who, { sleep: 0, lift: 1, open: 1 })
      return
    }
    if (stage === 'stops') {
      // Not breathing. Listening. One eye at a time.
      who.hands.forEach((hand, i) => hand.set((i ? 1 : -1) * 0.1, 0.44, 0.3))
      who.sleep = since < 0.9 ? 0.05 : 0.4
      who.lift = 0.6
      return
    }
    // Hands on her lid, because that's where it comes from.
    const pops = clamp(1 - next / 3) // the closer the next one, the rounder her eyes
    who.hands.forEach((hand, i) => hand.set((i ? 1 : -1) * mix(0.13, 0.4, up), mix(0.47, 0.84, up), mix(0.29, 0.12, up)))
    Object.assign(who, { sleep: 0.1, lift: 0.4 + pops * 0.6 })
    who.open = high > 0.12 ? 0.8 : who.open
  }

  return {
    get busy() { return stage !== 'free' },
    get urgent() { return state().underway },
    get pinned() { return stage === 'free' ? null : pinned },
    // The one thing she does for now.
    get stay() { return picked() && !state().over ? 'cook' : undefined },
    // How high she floats on the day it got as bad as it gets.
    get hover() { return stage === 'free' && state().over && state().turned ? UP : 0 },
    seek: () => (words = 0),
    mutter() {
      if (!state().underway) return false
      say(AUNTIE_SEPTIC, here() === 'kitchen' ? 'hiccing' : 'calls')
      return true
    },
    mood(who, kind) {
      if (who !== AUNTIE_SEPTIC || !['poked', 'perfect', 'hello', 'nothingLeft'].includes(kind)) return null
      const { underway, over, turned } = state()
      return underway ? AUNTIE_SEPTIC.hiccing : over && turned ? AUNTIE_SEPTIC.leftToday : null
    },
    reset() {
      stage = 'free'
      later = []
      high = rises = turns = 0
      kitchen.rest()
      body.halo.rotation.copy(crooked)
      body.halo.position.y = 1.2
    },
    // The way things are when he comes in.
    show() {
      this.reset()
      lingers = told = 0
      if (!state().underway) return
      go('hics')
      ;[spot, next, words] = [1, 2, 0]
      at.set(SPOTS[1][0], 0, SPOTS[1][1])
      goal.copy(at)
      yaw = 0
      kitchen.floating = state().size
    },
    // That's as bad as it gets. Even the temple jumped.
    turned() {
      rises = 3.4
      halo.speed = 16
      sound.hic(1)
      sound.gong(true)
      sound.thud(1)
      kitchen.hic(1.6)
      onJump()
      clean.toss(world.calm ? 0.6 : 2.6)
      particles.dust(clean.body.clone().setY(clean.body.y + 0.2), V(0, 0.8, 0), 40)
      say(AUNTIE_SEPTIC, 'biggest')
      screen.hint('That one moved the TEMPLE. She is fine. The temple is fine. It came down a little to the left', 9)
    },
    out,

    hand(ray) {
      if (screen.talking || stage !== 'hics' || here() !== 'kitchen') return null
      const heart = at.clone().add(V(0, 0.8, 0))
      const along = heart.clone().sub(ray.origin).dot(ray.direction)
      if (along < 0 || along > REACH + 0.5 || ray.distanceToPoint(heart) > 0.62 || Math.hypot(at.x - clean.body.x, at.z - clean.body.z) > REACH) return null
      return { words: sneaky(around(face() + Math.PI - yaw)) ? '<b>BOO!</b> She has no idea' : 'go BOO. But she can SEE you', run: scare }
    },
    guide() {
      if (!(mayStart() || (stage === 'hics' && here() !== 'kitchen'))) return null
      return here() === 'kitchen' && Math.hypot(clean.body.x - body.position.x, clean.body.z - body.position.z) < 2.6 ? null : body.position.clone().setY(body.position.y + 1.9)
    },

    update(dt, t) {
      since += dt
      for (const each of later) if ((each[0] -= dt) <= 0) each[1]()
      later = later.filter(([left]) => left > 0)
      const tilt = halo.update(dt)
      const bad = stage !== 'free' || state().underway
      const off = this.hover ? 0.5 : 0
      body.halo.position.y = 1.2 + Math.max(0, tilt) * 0.5
      body.halo.rotation.set(crooked.x + tilt * 0.9 + off * 0.7, 0, crooked.z + tilt * 0.5 + off)
      if (stage === 'free') {
        if (mayStart() && auntie.doing === 'cook' && here() === 'kitchen' && !screen.talking && Math.hypot(body.position.x - clean.body.x, body.position.z - clean.body.z) < COMES) {
          if ((lingers += dt) > LINGERS) tastes()
        } else lingers = 0
        if (this.hover && (little -= dt) < 0) {
          little = 9 + Math.random() * 9
          body.kick(3)
          if (Math.hypot(body.position.x - clean.body.x, body.position.z - clean.body.z) < 6) sound.hic(0.1)
          halo.speed = 3
        }
        return
      }
      const { calm } = world
      const { size } = state()
      if (stage === 'tastes') {
        if (since > 0.95 && Math.random() < dt * 40) particles.steam(lid(), 1, 0.8)
        if (since > TASTES) {
          go('hics')
          goal.copy(at)
          words = 3
          hic()
          screen.hint(TASK.next, 15)
        }
      }
      if (stage === 'hics' || stage === 'scared') {
        kitchen.floating = size * 0.9
        if ((next -= dt) < 0 && stage === 'hics' && !(screen.talking && screen.busy)) hic()
        // She turns to whoever she can hear. Tiptoes are fine.
        const quick = ears(clean.speed ?? 0)
        if (stage === 'hics') {
          const want = around(face() - yaw)
          yaw += clamp(want, -1, 1) * Math.min(Math.abs(want), quick * dt)
          if (clean.running && Math.abs(want) > 1.4 && (words -= dt) < -2 && !screen.busy) (words = 4, say(AUNTIE_SEPTIC, 'heard', false))
        }
        yaw += turns * dt
        turns = ease(turns, 0, 2.6, dt)
        if (high > 0.02) {
          const step = 1 - Math.exp(-2.4 * dt)
          at.x += (goal.x - at.x) * step
          at.z += (goal.z - at.z) * step
        }
        if (stage === 'scared' && since > SCARED) {
          go('hics')
          // With her back to him, if it can be helped. She's looking for whoever that was.
          turns = 0
        }
      }
      if (stage === 'stops') {
        yaw += around(face() - yaw) * (1 - Math.exp(-3 * dt))
        if (since > STOPS && high < 0.02) {
          stage = 'free'
          auntie.put(at, yaw)
          return
        }
      }
      // Up quickly, and down like a feather.
      const rest = stage === 'stops' ? 0 : size * 0.22
      rises -= (rises > 0 ? 6.4 : 2.6) * dt
      high += Math.max(-1.1, rises) * dt
      if (high < rest) {
        if (rises < -0.5 && rest < 0.05) sound.clink()
        high = ease(high, rest, 8, dt)
        rises = Math.max(0, rises)
      }
      high = Math.min(high, KITCHEN.tall - 1.75)
      at.y = high + (calm ? 0 : Math.sin(t * 2.3) * 0.02 * (rest ? 1 : 0))
      if (bad && !calm && size > 0.3 && Math.random() < dt * 3) particles.fluff(at.clone().setY(at.y + 0.1), V(0, -0.2, 0), 1)
      const room = TEMPLE.rooms.kitchen
      at.x = clamp(at.x, room.minX + 0.5, -2.4)
      at.z = clamp(at.z, room.minZ + 1.3, room.maxZ - 0.5)
    },
    parts: { at, get stage() { return stage }, get yaw() { return yaw }, scare, hic },
  }
}
