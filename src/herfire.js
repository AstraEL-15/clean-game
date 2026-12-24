// The day Corn-elius cooked: what everybody in the kitchen does about it, and where the extinguisher is.
import * as THREE from 'three'
import { createCornelius } from './corncob.js'
import { createExtinguisher } from './extinguisher.js'
import { createFlame } from './flame.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { HER_HOUSE, KITCHEN, LAUNDRY } from './herhouse.js'
import { GERMAPHOBE } from './jobs.js'
import { CORNELIUS, FLAMBERT, HOOKLYN, HOSEPH, KITCHEN_FIRE } from './kitchenfire.js'
import { COLORS, Spring, box, group, mesh, painting, smooth, toon } from './look.js'
import { melt } from './melt.js'

const { id: ID, tasks: [TASK] } = KITCHEN_FIRE
const INTRO = 2.6 // seconds between "watch and learn" and FWOOMP
const calms = (size) => 0.06 + 0.1 * size // how much smaller he gets in a second of foam: about 4 seconds in all when he's small, 11 when he's huge
const REACHES = 5 // meters
const HOB = [KITCHEN.stove.x + 0.17, 0.985, KITCHEN.stove.z - 0.1]
// Where Corn-elius stands: at the stove, flat against the wall, or in nobody's way.
const COOKS = { x: KITCHEN.stove.x, z: 8.68, yaw: 0 }
const HIDES = { x: KITCHEN.minX + 0.25, z: 8.25, yaw: Math.PI / 2 }
const FLOATS = { x: KITCHEN.minX + 0.44, z: 8.25, yaw: Math.PI / 2 } // clouds need more room
const VISITS = { x: 2.46, z: 6.12, yaw: -Math.PI / 2 }
const AROUND = [{ x: 0.3, z: 8.08 }, { x: 1.35, z: 7.15 }, VISITS]

// Somebody whose lines depend on how things are going.
const moody = (who, lines) => Object.defineProperties({ ...who }, Object.fromEntries(Object.entries(lines).map(([kind, get]) => [kind, { get, enumerable: true }])))
const next = ({ x, y, z }, ray, radius, far = 2.95) => {
  const spot = new THREE.Vector3(x, y, z)
  const along = spot.clone().sub(ray.origin).dot(ray.direction)
  return along > 0 && along < far && ray.distanceToPoint(spot) < radius ? along : null
}

// here(): the room he's in. roots: every room. soil(id): puts a mess in its place. heat(amount): how the stove feels about it.
export function createKitchenFire(game, { scene, roots, here, soil, heat }) {
  const { clean, particles, say, screen, sound, session, world } = game
  const state = () => session().emergency(ID)
  const invited = () => session().jobs().germaphobe === 'done'
  const mayStart = () => invited() && !state().over && !state().underway && !session().doneForToday()
  let lit = false
  let intro = 0
  let lingers = 0 // seconds he has been in the kitchen with nothing burning yet
  let known = false // where the extinguisher is
  let burning = 0 // seconds, while he was around to see it
  let told = 0 // how big the fire was when somebody last had something to say about it
  let fuss = 6 // seconds until she'll mention it
  let shout = 0
  let bothered = 0
  let first = true // the first foam since he picked him up
  let begged = false
  let later = [] // [seconds, what to do then]

  const CORN = moody(CORNELIUS, {
    poked: () => (corn.light ? CORNELIUS.popcorn : lit ? CORNELIUS.scared : state().over ? CORNELIUS.visiting : session().doneForToday() ? CORNELIUS.tomorrow : CORNELIUS.poked),
  })
  const FLAME = moody(FLAMBERT, { poked: () => (state().over ? FLAMBERT.spark : FLAMBERT.poked) })
  const HERO = moody(HOSEPH, { poked: () => (lit ? HOSEPH.ready : state().over ? HOSEPH.proud : HOSEPH.poked) })
  const HOOK = moody(HOOKLYN, { poked: () => (lit ? HOOKLYN.note : state().over ? HOOKLYN.after : HOOKLYN.poked) })

  const corn = createCornelius({ who: CORN, solids: HER_HOUSE.solids, floor: KITCHEN })
  const flame = createFlame({
    who: FLAME, at: HOB,
    spots: [[0.44, 0.955, 9.25, 0.26, 0.38], [1.22, 0.93, 9.3, 0.42, 0.4], [1.06, 0.93, 9.5, 0.55, 0.28], [-0.3, 1.92, 9.2, 0.68, 0.36], [1.45, 0.93, 9.22, 0.76, 0.26]],
  })
  const hose = createExtinguisher(game, {
    who: HERO, floor: (x, z, y) => HER_HOUSE.ground(x, z, y),
    line: { x: LAUNDRY.maxX - 0.42, y: LAUNDRY.line.y - 0.03, z: LAUNDRY.line.z - 0.03, drop: 0.3, yaw: Math.PI },
  })
  roots.kitchen.add(corn.root, corn.loose, flame.root)
  scene.add(hose.root, hose.foam.heap) // these end up anywhere
  roots.laundry.add(hose.pegs)

  // --- The hook he used to hang on ---
  const hooks = createHousehold(roots.kitchen)
  const hookAt = new THREE.Vector3(1.27, 1.5, KITCHEN.maxZ)
  {
    const board = painting(300, 440, (g) => {
      g.fillStyle = '#fff6e0'
      g.fillRect(0, 0, 300, 440)
      g.strokeStyle = '#e0345f'
      g.lineWidth = 9
      g.setLineDash([22, 15])
      g.beginPath()
      g.roundRect(92, 128, 116, 246, 40)
      g.moveTo(126, 126)
      g.lineTo(126, 92)
      g.lineTo(206, 92)
      g.stroke()
      g.fillStyle = '#e0345f'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = '400 48px "Darumadrop One", sans-serif'
      g.fillText('HOSEPH', 150, 412, 260)
    })
    const words = painting(300, 200, (g) => {
      g.fillStyle = '#ffe96b'
      g.fillRect(0, 0, 300, 200)
      g.fillStyle = '#2b1745'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = '400 58px "Darumadrop One", sans-serif'
      ;['TOO RED.', 'IN THE WASH'].forEach((line, i) => g.fillText(line, 150, 62 + i * 74, 280))
    })
    const chrome = toon(COLORS.chrome, { rim: 0.8 })
    const look = eyes(0.03, COLORS.chrome, [[-0.036, 0.135, 0.028], [0.036, 0.135, 0.028]])
    const lips = mouth(0.014, [0, 0.092, 0.03], 0x35506b)
    const note = mesh(new THREE.PlaneGeometry(0.17, 0.113), toon(0xffffff, { map: words, rim: 0, side: THREE.DoubleSide }), [0.012, -0.075, 0.034], [0, 0, -0.09], { cast: false })
    const body = group(
      mesh(box(0.31, 0.45, 0.018, 0.008), toon(0xe0345f), [0, 0.004, 0.006]),
      mesh(new THREE.PlaneGeometry(0.285, 0.42), toon(0xffffff, { map: board, rim: 0 }), [0, 0.004, 0.017], [0, 0, 0], { cast: false }),
      mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.02, 26).rotateX(Math.PI / 2), chrome, [0, 0.118, 0.016]),
      mesh(new THREE.TorusGeometry(0.026, 0.0085, 8, 18, 4.2).rotateZ(2.5).rotateY(Math.PI / 2), chrome, [0, 0.03, 0.05]),
      note, ...look, lips,
    )
    melt(body)
    body.position.copy(hookAt)
    body.rotation.y = Math.PI
    const droop = new Spring(0, 60, 4)
    hooks.add({
      who: HOOK, body, look, say: [lips], bounce: 240, center: hookAt.clone().setZ(hookAt.z - 0.04), radius: 0.23,
      onPoke(world) {
        droop.speed = 5
        world.sound.rattle()
        if (lit) read()
      },
      onUpdate: (dt, t, world) => (body.rotation.z = world.calm ? 0 : droop.update(dt) * 0.12),
    })
  }

  // The note says where to look. After that the arrow does, too.
  function read() {
    known = true
    screen.hint('Hoseph is in the <b>laundry room</b>, hanging out to dry! Follow the arrow', 10)
  }
  function start() {
    if (!session().begin(ID)) return
    intro = INTRO
    lit = known = begged = false
    burning = told = lingers = 0
    say(CORN, 'invite')
    game.save()
  }
  function fwoomp() {
    lit = true
    sound.fwoomp()
    particles.stars(new THREE.Vector3(...HOB), 26, 0.7)
    particles.dust(new THREE.Vector3(...HOB), new THREE.Vector3(0, 1.6, -0.6), 12)
    corn.go([HIDES])
    say(CORN, 'oops')
    game.add(FLAME, 'hello')
    screen.hint(TASK.next, 14)
  }
  function take() {
    known = first = true
    hose.take()
    say(HERO, 'taken')
    screen.hint('<kbd>Hold click</kbd> to spray! Aim at the fire. Or at anything, really', 12)
  }

  // Where the foam goes, and what it does there.
  let hitting = null
  function aim() {
    const { ray, far, someone } = game.stream()
    const { center, radius } = flame
    const along = center.clone().sub(ray.origin).dot(ray.direction)
    hitting = null
    if (lit && along > 0 && along < REACHES && along < far + 0.6 && ray.distanceToPoint(center) < radius + 0.16) {
      hitting = flame
      return { at: ray.at(Math.max(0.3, along - radius * 0.5), new THREE.Vector3()) }
    }
    if (someone && someone.along < far + 0.3) {
      hitting = someone.thing
      return { at: ray.at(Math.max(0.3, someone.along - someone.thing.radius * 0.7), new THREE.Vector3()) }
    }
    if (far <= REACHES) return { at: ray.at(far, new THREE.Vector3()) }
    const at = ray.at(REACHES, new THREE.Vector3())
    return { at: at.setY(Math.max(HER_HOUSE.ground(at.x, at.z, clean.body.y) + 0.02, at.y - 1)) }
  }
  function spray(dt) {
    shout -= dt
    bothered -= dt
    if (first) {
      first = false
      say(HERO, 'sprays')
      shout = 2.2
    }
    if (hitting === flame) {
      flame.hit()
      session().soothe(calms(state().size) * dt)
      if (Math.random() < dt * 22) particles.mist(flame.center, flame.center.add(new THREE.Vector3((Math.random() - 0.5) * 0.7, 0.8, -0.3)), 2)
      if (Math.random() < dt * 5) sound.steam()
      if (shout > 0 || state().over) return
      shout = 2.6
      const small = state().size < 0.13 && !begged
      if (small) begged = true
      say(FLAME, small ? 'small' : 'foamed')
    } else if (hitting && bothered <= 0) {
      bothered = 1.7
      hitting.react(world)
      say(hitting.who, hitting.who.foamed ? 'foamed' : 'sprayed')
      if (Math.random() < 0.5) game.add(HERO, 'friendly')
    }
  }

  return {
    pokeables: [corn, flame, hose, ...hooks.pokeables],
    get collider() { return corn.collider },
    // Whether she has something better to do than her day, and what in the house is taken.
    get urgent() { return state().underway && lit },
    avoid: () => (corn.gone || state().over ? [] : ['cook', 'fridge']),
    // How much of the kitchen's light comes from him.
    get glow() { return lit ? 0.35 + 0.65 * state().size : 0 },
    source: HOB,
    middle: () => flame.center,
    // Both his arms are full of Hoseph.
    armful: {
      weight: 0.4,
      get holding() { return hose.holding },
      hug: hose.hug,
      press: () => hose.trigger(true),
      release: () => hose.trigger(false),
      leave() {
        hose.leave()
        say(HERO, 'dropped')
      },
    },
    reset: () => hose.reset(),
    seek() {
      if (!lit) return
      known = true
    },
    // Whoever wants to say something while he stands around.
    mutter(who) {
      if (!lit) return false
      if (here() === 'kitchen') say(Math.random() < 0.5 && !corn.light ? CORN : FLAME, corn.light || Math.random() < 0.5 ? 'waiting' : 'poked')
      else say(GERMAPHOBE, 'fire')
      return true
    },

    // The way things are when he comes in.
    show() {
      const { underway, over, turned, size } = state()
      hose.reset()
      corn.sweep(true)
      later = []
      intro = lingers = burning = 0
      lit = underway
      known = false
      told = size
      corn.settle()
      corn.stand(!invited() ? null : over ? VISITS : underway ? (turned ? FLOATS : HIDES) : COOKS)
      if (!turned) return
      corn.burst(world, true)
      if (underway) corn.litter()
    },
    showAll() {
      corn.root.visible = true
      corn.showAll()
      flame.showAll()
      hose.showAll()
      hose.foam.heap.count = 1
    },
    // As big as it gets. That's no way to end a corn, so he doesn't.
    turned() {
      corn.burst(world)
      corn.go([FLOATS])
      sound.popcorn(46)
      sound.crowd(0.5)
      say(CORN, 'popped')
      screen.hint('Corn-elius is <b>popcorn</b> now! He feels great. Tomorrow he is corn again', 9)
    },
    // The last bit of him goes out.
    out() {
      lit = false
      const at = flame.center
      sound.pssh()
      for (let i = 0; i < 5; i++) particles.mist(at, at.clone().add(new THREE.Vector3((i - 2) * 0.4, 0.9, -0.5)), 16)
      soil('soot')
      corn.sweep()
      hose.foam.fade()
      corn.heat(0)
      later = [
        [0.15, () => soil('foam')], // one at a time, or the picture stutters
        [1.1, () => corn.go(AROUND)],
        [1.7, () => hose.holding && (game.add(HERO, 'over'), hose.leave())],
        [2.2, () => game.add(CORN, corn.light ? 'fluffy' : 'saved')],
      ]
    },

    // What the free hand could do here.
    hand(ray) {
      if (screen.talking) return null
      if (lit && !hose.gone && next(hose.center, ray, 0.3)) return { words: 'grab Hoseph, the fire extinguisher', run: take }
      if (lit && !known && next(hookAt, ray, 0.26)) return { words: 'read the note', run: () => (say(HOOK, 'note'), read()) }
      if (mayStart() && !corn.gone && !intro && next(corn.center, ray, corn.radius, 2.6)) return { words: 'ask what is cooking', run: start }
      return null
    },
    // Where to go, while it burns.
    guide() {
      if (!lit) return null
      if (hose.holding) return here() === 'kitchen' ? null : flame.center.setY(1.7)
      if (hose.gone) return null
      if (known) return hose.at.clone().setY(hose.at.y + 0.42)
      return burning < 14 ? hookAt.clone().add(new THREE.Vector3(0, 0.36, -0.12)) : null
    },

    update(dt, t, { mouth, drawn }) {
      const { underway, over, size } = state()
      const room = here()
      for (const each of later) if ((each[0] -= dt) <= 0) each[1]()
      later = later.filter(([left]) => left > 0)
      // It starts when he comes to look, and not a moment before.
      if (mayStart() && session().chosen() === ID && room === 'kitchen' && !screen.talking && !corn.gone) {
        if ((lingers += dt) > 0.9 && (!screen.busy || lingers > 4)) start()
      } else lingers = 0
      if (intro && (intro = Math.max(0, intro - dt)) === 0) fwoomp()
      if (underway && lit) {
        burning += dt
        if (burning > 45 || (room === 'laundry' && burning > 1)) known = true
        if (room !== 'kitchen' && !screen.busy && (fuss -= dt) <= 0) {
          fuss = 16
          say(GERMAPHOBE, 'fire', false)
        }
        if (room === 'kitchen') {
          fuss = Math.max(fuss, 4)
          // Whatever there is to say about how big it is by now.
          const news = [...FLAMBERT.grows.map((line) => ({ ...line, who: FLAME })), ...(corn.light ? [] : CORNELIUS.warm.map((line) => ({ ...line, who: CORN })))].filter(({ at }) => at > told && at <= size).sort((a, b) => b.at - a.at)[0]
          if (news && !screen.busy) {
            told = news.at
            screen.say(news.who, news.text, false)
          }
        }
        corn.heat(smooth(0.25, 1, size))
        if (Math.random() < dt * (3 + 9 * size) && drawn.includes('kitchen')) sound.crackle(size)
      }
      if (underway && !lit && !intro) lit = true

      const near = !corn.gone && world.near(corn.at, 3.4)
      if (!corn.busy) {
        const him = Math.atan2(clean.body.x - corn.at.x, clean.body.z - corn.at.z)
        if (intro > INTRO * 0.42 || (near && (over || !lit) && mouth.speaker?.name === CORN.name)) corn.face(him)
        else if (over && near) corn.face(him)
        else corn.face(lit ? Math.PI / 2 : over ? VISITS.yaw : COOKS.yaw)
      }
      const open = (who) => (mouth.speaker?.name === who.name ? mouth.open : 0)
      corn.talk(open(CORN))
      flame.talk(open(FLAME))
      hose.talk(open(HERO))
      hooks.talk(mouth.speaker, mouth.open)
      hooks.update(dt, t, world)
      heat(lit ? 0.4 + 0.6 * size : intro ? 0.5 : 0)
      corn.update(dt, t, world, { doing: lit ? 'panics' : over || corn.light ? null : 'cooks', how: size })
      flame.update(dt, t, world, { big: lit ? size : null, spark: over })
      hose.update(dt, t, world, { seen: drawn.includes('laundry'), aim })
      if (hose.spraying) spray(dt)
    },
    parts: { corn, flame, hose },
  }
}
