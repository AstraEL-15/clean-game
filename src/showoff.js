// Cleaner drives up while Clean is working: a car full of music, a very loud bottle, and three fans who can't stay on their feet.
import * as THREE from 'three'
import { CLEANER, FANS, FAR_AWAY } from './cleanerlines.js'
import { clamp, group } from './look.js'
import { createCar } from './street.js'
import { createCleaner, createFan, createGoldSponge } from './cast.js'
import { createShow } from './rival.js'
import { backwards, createTrail } from './trail.js'
import { inReach } from './nooks.js'
import { melt } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const FROM = -40 // where the car comes from, and it goes away just as far
const PARKS_IN = 3.2
const EARSHOT = 4 // walk further than this from where he asked, and you've left him standing there
const GETS_OUT = 1.7 // seconds after he yelled
const SEATS = [[-0.34, 0.72, 0.2], [-0.98, 0.72, -0.44], [-0.92, 0.72, 0.02], [-0.98, 0.72, 0.46]]
const LATE = 3 // which one always misses the car
const PULLS_OUT = 5.2 // seconds after he has had enough
const shortest = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// curb: where the car stops. path: spots from the curb to where he shows off, the last one is his. around: where the fans stand.
// onReminds(): somebody else has to bring up the old days. onGone(): it's quiet again.
export function createShowoff(game, { curb, path, around, onReminds, onGone }) {
  const { clean, particles, screen, session, sound, world } = game
  const car = createCar()
  const sponge = createGoldSponge()
  sponge.root.position.set(1.42, 0.88, 0)
  sponge.root.rotation.y = Math.PI / 2 - 0.25
  sponge.root.scale.setScalar(0.62)
  sponge.awake = 1
  melt(car.root)
  car.root.add(sponge.root)
  car.root.position.set(FROM, 0, curb.z)
  const cleaner = createCleaner()
  const fans = [0xff9dc8, 0xffe066, 0xa6f0d0].map(createFan)
  const root = group(car.root, cleaner, ...fans)
  root.visible = false

  const crowd = [cleaner, ...fans].map((one, i) => {
    const [x, y, z] = SEATS[i]
    const seat = [curb.x + x, y, curb.z + z]
    const own = i ? around[i - 1] : path.at(-1)
    const there = [seat, [curb.x + x * 0.4 + 0.2, 0, curb.z - 1.45, 1], ...path.slice(0, -1), own]
    const home = i === LATE ? [...backwards(there).slice(0, -2), [2.4, 0, curb.z - 0.9], [-FROM, 0, curb.z]] : backwards(there)
    one.rotation.order = 'YXZ'
    return {
      one, there: createTrail(there), home: createTrail(home), waits: i * 0.5 + (i ? 0.25 : 0), pace: i ? 2.5 : 2.3,
      far: 0, steps: 0, riding: true, arrived: false, flying: false, aside: V(), center: V(), swoon: null, soaked: 0, radius: i ? 0.36 : 0.62, up: i ? 0.39 : 0.92,
    }
  })
  const [boss, ...club] = crowd

  let show = null
  let why = 'working'
  let since = 0 // since it became like this
  let clock = 0
  let covers = 0 // seconds he still holds on to his star
  let asked = 0
  let mine = false // whether it's him who's waiting for an answer
  let turn = 0 // whose turn it is to faint
  let shook = 0 // how much of the handshake his hand has done so far
  let sighed = false // whether he said what he was thinking
  const askedAt = V()
  const between = V()
  const at = V()

  const settled = () => Boolean(show) && boss.arrived && show.state === 'struts'
  function faint(who = club[turn++ % club.length]) {
    if (who.swoon === null && who.arrived) who.swoon = 0
  }
  function shout(kind) {
    game.say(CLEANER, kind, false)
    game.add(FANS, 'swoons')
    faint()
  }
  const happens = {
    comes() {
      sound.honk()
      sound.engine(true)
      screen.hint('Somebody very LOUD is parking outside', 6)
    },
    yells() {
      game.say(CLEANER, why === 'late' ? 'late' : 'yells', false)
      game.add(FANS, 'arrives')
      sound.crowd(0.35)
      boss.one.kick(4)
      if (game.firstTime('Cleaner came by')) screen.hint('That is <b>Cleaner</b>. Let him shout and just keep going, or go over and press <kbd>E</kbd>', 11)
    },
    heckles: ({ about }) => shout(why === 'late' ? 'resting' : about),
    reminds: () => onReminds(),
    quiet() {
      session().cameBy()
      game.save()
      ;[shook, sighed] = [0, false]
      club.forEach((fan) => (fan.swoon = null))
      game.say(FANS, 'worried', false)
    },
    leaves() {
      game.say(CLEANER, 'leaves', false)
      game.add(FANS, 'leaves')
      crowd.forEach((each) => Object.assign(each, { far: 0, arrived: false }))
      club[LATE - 1].swoon = 0
    },
    gone() {
      show = null
      root.visible = false
      onGone()
    },
  }

  // When Clean comes over to say something back.
  function answer() {
    if (screen.talking) return screen.hurry()
    const { ask, replies } = CLEANER.asks[asked++ % CLEANER.asks.length]
    askedAt.copy(clean.body)
    mine = true
    screen.dismissHint()
    if (game.firstTime('somebody asked him something')) screen.hint('Press <kbd>1</kbd>, <kbd>2</kbd> or <kbd>3</kbd> to say something back. What you say matters!', 12)
    screen.converse([{
      speaker: CLEANER, text: ask, replies: replies.map(({ say }) => ({ say })),
      pick(i) {
        mine = false
        const { back, oldDays } = replies[i]
        if (!oldDays) return faint(), [{ speaker: CLEANER, text: back }]
        show?.remember()
        return []
      },
    }])
  }

  // Wherever they are, Clean comes first: they step aside for him.
  function makeRoom(each, dt) {
    const [dx, dz] = [at.x - clean.body.x, at.z - clean.body.z]
    const [far, room] = [Math.hypot(dx, dz), each === boss ? 1.25 : 0.85]
    const push = each.riding || each.flying ? 0 : Math.max(0, room - far) / Math.max(0.05, far)
    each.aside.lerp(V(dx * push, 0, dz * push), 1 - Math.exp(-dt * 9))
    at.add(each.aside)
  }
  function travel(each, dt) {
    const { one } = each
    const leaving = show.state === 'leaves'
    const trail = leaving ? each.home : each.there
    const last = leaving && each === crowd[LATE]
    const off = show.state !== 'comes' && since > (leaving ? (last ? 2.7 : each.waits * 0.5 + 0.4) : show.state === 'struts' ? GETS_OUT + each.waits : 0)
    let way = null
    if (each.riding && (!off || leaving)) {
      const [x, y, z] = SEATS[crowd.indexOf(each)]
      at.set(car.root.position.x + x, y, curb.z + z)
    } else {
      if (each.riding) each.riding = false
      const before = each.far
      if (off) each.far = Math.min(trail.long, each.far + dt * each.pace * (leaving ? (last ? 2.1 : 1.35) : 1))
      each.steps += (each.far - before) * (each === boss ? 1.9 : 3.2)
      const now = trail.at(each.far, at)
      if (now.flying !== each.flying) {
        each.flying = now.flying
        if (now.flying) each === boss ? sound.whoosh() : sound.pop()
        else {
          one.kick(-3)
          particles.dust(at.clone(), V(0, 0.5, 0), 4)
        }
      }
      each.arrived = each.far >= trail.long
      if (!each.arrived && each.far > before) way = now.way
      if (leaving && each.arrived && !last) each.riding = true
      makeRoom(each, dt)
    }
    one.position.copy(at)
    return way
  }
  const facing = (one, to) => Math.atan2(to.x - one.position.x, to.z - one.position.z)
  const swing = (one, to, dt, fast = 8) => (one.rotation.y += shortest(to - one.rotation.y) * (1 - Math.exp(-dt * fast)))

  function drive(dt, still) {
    const before = car.root.position.x
    let x = curb.x
    if (show.state === 'comes') x = curb.x + (FROM - curb.x) * (1 - clamp(since / PARKS_IN)) ** 2
    if (show.state === 'leaves') x = curb.x + 42 * clamp((since - PULLS_OUT) / 2.6) ** 1.9
    const speed = (x - before) / Math.max(dt, 0.001)
    car.root.position.set(x, still ? 0 : Math.abs(Math.sin(x * 7)) * 0.012, curb.z)
    car.root.rotation.z = still ? 0 : clamp(show.state === 'comes' ? -speed * 0.0016 : speed * 0.004, -0.05, 0.05)
    for (const wheel of car.wheels) wheel.rotation.z = -x / 0.33
    if (show.state === 'leaves' && speed > 1 && speed < 30) particles.dust(V(x - 2.1, 0.2, curb.z), V(-1.6, 0.5, 0), 2)
    if (show.state === 'leaves' && since >= PULLS_OUT && since - dt < PULLS_OUT) {
      sound.engine(true)
      sound.honk()
    }
    car.lamps.forEach((lamp) => lamp.update(dt, car.look))
    sponge.look.copy(world.lookAt)
    sponge.update(dt)
  }

  // The handshake, by one hand, with nobody at the other end.
  const SHAKE = [[0.22, 0.62, 0.62], [0.22, 1.12, 0.62], [0.22, 0.86, 0.86], [0.42, 0.86, 0.6], [0.06, 0.86, 0.6], [0.22, 0.98, 0.74]]
  function actBig(dt, { still, mouth }) {
    const { one } = boss
    const [left, right] = one.hands
    const loud = mouth.speaker === CLEANER
    const sway = still ? 0 : 1
    one.rest()
    one.sleep = 0.35
    one.look.copy(world.lookAt)
    one.open = mouth.speaker?.name === CLEANER.name ? mouth.open : 0
    one.smile = 0.9
    const way = travel(boss, dt)
    if (show.state === 'quiet') {
      // Somewhere else, a long time ago.
      swing(one, facing(one, clean.body) + 0.75, dt, 2.2)
      one.look.set(one.position.x + Math.sin(one.rotation.y) * 1.6, 0.1, one.position.z + Math.cos(one.rotation.y) * 1.6)
      one.smile = since > 1.4 && since < 4.3 ? 0.25 : -0.25
      ;[one.brow, one.lift, one.sleep] = [-0.7, 0.5, 0.5]
      one.body.rotation.x = 0.1
      const step = Math.floor((since - 1.4) / 0.46)
      if (step >= 0 && step < SHAKE.length) {
        right.set(...SHAKE[step])
        if (step >= shook) {
          shook = step + 1
          sound.squeak(0.5)
        }
      } else if (since > 4.3) {
        // Did anybody see that?
        if (shook < 99) {
          shook = 99
          one.kick(2.5)
        }
        left.set(-0.3, 0.6, -0.34)
        right.set(0.3, 0.6, -0.34)
      }
      if (since > 4.8 && !sighed) {
        sighed = true
        game.say(FAR_AWAY, 'quiet', false)
      }
    } else if (way !== null) {
      swing(one, way, dt)
      if (boss.flying) {
        left.set(-0.72, 1.35, 0.1)
        right.set(0.72, 1.35, 0.1)
        one.feet.forEach((foot) => (foot.y = 0.16))
      } else one.walk(boss.steps, 1.15)
    } else {
      swing(one, boss.riding && show.state !== 'struts' ? (show.state === 'leaves' ? Math.PI / 2 : Math.PI) : facing(one, clean.body), dt)
      const pose = Math.floor(clock / 3.1) % 3
      if (loud) {
        one.lift = 0.7
        one.brow = 0.3
        left.set(-0.56, 0.62, 0.14)
        right.set(0.3 + 0.05 * Math.sin(clock * 9) * sway, 1.02 + 0.07 * Math.sin(clock * 7) * sway, 0.78)
      } else if (boss.riding || pose === 0) {
        left.set(-0.66, 1.34 + 0.03 * Math.sin(clock * 5) * sway, 0.12)
        right.set(0.66, 1.34 - 0.03 * Math.sin(clock * 5) * sway, 0.12)
      } else if (pose === 1) {
        left.set(-0.56, 0.62, 0.14)
        right.set(0.28 + 0.045 * Math.cos(clock * 11) * sway, 0.8 + 0.045 * Math.sin(clock * 11) * sway, 0.36)
      } else {
        left.set(-0.56, 0.62, 0.14)
        right.set(0.56, 0.62, 0.14)
      }
      one.body.rotation.z = Math.sin(clock * 2.4) * 0.05 * sway
      if (settled() && Math.random() < dt * 0.9) particles.stars(boss.center.clone().add(V(0, 0.3, 0)), 1, 0.8)
    }
    // Whatever happens, nobody gets to see what's under that star.
    if ((covers -= dt) > 0) {
      left.set(0.12, 0.7, 0.42)
      right.set(0.25, 0.79, 0.34)
      one.brow = -0.8
      one.smile = -0.4
      one.body.rotation.z = Math.sin(clock * 30) * 0.03 * sway
    }
    one.tilt.value = Math.sin(clock * 6) * (way === null ? 0.05 : 0.22) * sway
    one.update(dt, clock)
  }
  function actFan(each, i, dt, { still, mouth }) {
    const { one } = each
    const [left, right] = one.hands
    const sway = still ? 0 : 1
    const worried = show.state === 'quiet'
    one.rest()
    one.look.copy(boss.one.position).setY(1.1)
    one.smile = worried ? -0.3 : 1
    one.brow = worried ? -0.8 : 0
    one.open = mouth.speaker === FANS && i === turn % club.length ? mouth.open : 0
    each.soaked = Math.max(0, each.soaked - dt * 0.12)
    one.scale.setScalar(1 + 0.4 * each.soaked)
    const way = travel(each, dt)
    let [falls, up] = [0, 0]
    if (each.swoon !== null) {
      const t = (each.swoon += dt)
      if (t - dt <= 0) particles.hearts(each.center, 3)
      falls = t < 2.9 ? clamp((t - 0.55) / 0.45) ** 2 : 1 - clamp((t - 2.9) / 0.28)
      up = t > 2.9 ? Math.sin(Math.PI * clamp((t - 2.9) / 0.45)) * 0.3 : 0
      if (t >= 1 && t - dt < 1) {
        sound.flop(0.35)
        particles.hearts(each.center, 4)
        particles.dust(one.position.clone().setY(0.08), V(0, 0.4, 0), 5)
      }
      if (t >= 2.9 && t - dt < 2.9) sound.boing()
      if (t > 3.35) each.swoon = null
      one.happy = t > 0.3 && t < 2.9
      left.set(-0.2, 0.62, 0.2) // back of the hand to the forehead
      right.set(0.34, 0.5 - falls * 0.1, -0.05)
    } else if (way !== null) {
      swing(one, way, dt, 10)
      one.happy = !worried
      if (each.flying) one.hands.forEach((hand, h) => hand.set((h ? 1 : -1) * 0.34, 0.66, 0))
      else one.walk(each.steps, 0.9)
    } else {
      swing(one, facing(one, between.copy(boss.one.position).lerp(clean.body, 0.35)), dt) // so that Clean gets to see those faces
      const beat = clock * 9 + i * 2.1
      if (worried) one.hands.forEach((hand, h) => hand.set((h ? 1 : -1) * 0.07, 0.3, 0.3))
      else {
        one.happy = Math.sin(clock * 1.7 + i * 2) > -0.2
        up = Math.max(0, Math.sin(beat)) * 0.12 * sway
        one.hands.forEach((hand, h) => hand.set((h ? 1 : -1) * 0.2, 0.62 + Math.sin(clock * 15 + i + h) * 0.05 * sway, 0.22))
      }
    }
    one.rotation.x = -1.45 * falls
    one.position.y += up + 0.24 * falls
    one.update(dt, clock)
  }

  return {
    root,
    pokeables: crowd.map((each) => ({
      get who() { return each !== boss ? FANS : show?.state === 'quiet' ? FAR_AWAY : CLEANER },
      center: each.center, radius: each.radius, get top() { return each.center.y + each.radius + 0.2 }, get gone() { return !show },
      react() {
        each.one.kick(each === boss ? 3 : 5)
        each === boss ? sound.thud(0.2) : sound.squeak(1.2)
      },
    })),
    get here() { return Boolean(show) },
    // What's coming out of his car, or null.
    get mood() { return !show ? null : show.state === 'quiet' ? 'hush' : show.state === 'struts' && since > GETS_OUT ? 'stereo' : 'cleaner' },
    get state() { return show?.state ?? 'away' },
    start(reason) {
      show = createShow()
      why = reason
      ;[since, asked, mine, covers, turn] = [0, 0, false, 0, 0]
      crowd.forEach((each) => Object.assign(each, { far: 0, steps: 0, riding: true, arrived: false, flying: false, swoon: null, soaked: 0 }))
      crowd.forEach(({ aside, one }) => (aside.set(0, 0, 0), one.rotation.set(0, Math.PI, 0)))
      car.root.position.x = FROM
      root.visible = true
    },
    // As if he never came.
    reset() {
      show = null
      mine = false
      root.visible = false
    },
    showAll: () => (root.visible = true),
    // Whether somebody's boots are about to come down there.
    crowds: (x, z, room = 0.75) => Boolean(show) && crowd.some((each) => !each.riding && !each.flying && Math.hypot(each.one.position.x - x, each.one.position.z - z) < room),
    hosed(spot, dt) {
      if (!show) return
      if (spot.distanceTo(boss.center) < 0.8) covers = 1.3
      for (const fan of club) if (spot.distanceTo(fan.center) < 0.5) {
        fan.soaked = Math.min(1, fan.soaked + dt)
        if (Math.random() < dt * 14) particles.bubbles(fan.center, 2, 0.7)
      }
    },
    hand: (ray, far) => (settled() && inReach(ray, { center: boss.center, radius: 0.7 }, Math.min(3, far + 0.3)) ? { words: `talk to ${CLEANER.name}`, run: answer } : null),
    // waits: somebody nearby isn't done talking to him.
    update(dt, { calm: still, mouth, working, waits }) {
      if (!show) return
      clock += dt
      const before = show.state
      since += dt
      const came = show.update(dt, { working, hushed: waits || screen.busy })
      if (show.state !== before) since = 0
      if (came) happens[came.type](came)
      if (!show) return
      if (mine && !screen.asking && !screen.talking) mine = false
      if (mine && screen.asking && askedAt.distanceTo(clean.body) > EARSHOT) {
        mine = false
        screen.leaveIt()
      }
      drive(dt, still)
      actBig(dt, { still, mouth })
      club.forEach((each, i) => actFan(each, i, dt, { still, mouth }))
      for (const each of crowd) each.center.copy(each.one.position).setY(each.one.position.y + each.up)
    },
    parts: { car, boss, club, answer, get show() { return show } },
  }
}
