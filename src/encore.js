// The night Mr. Slasher plugged in all four plugs. It's a lullaby. His head doesn't know that.
import * as THREE from 'three'
import { AMPHONY } from './treelines.js'
import { BAND, BANG } from './music.js'
import { CABINS_IN, SUDS } from './treehouse.js'
import { ENCORE, TREE_PROBLEMS } from './treeproblems.js'
import { MR_SLASHER } from './slasherlines.js'
import { clamp, ease, mix, smooth } from './look.js'
import { inReach } from './nooks.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const COMES = 3.8 // meters: this close, and he feels brave enough
const LINGERS = 0.6
const TESTS = 1.9 // one, two, one, two, thr
const STOPS = 3 // seconds it takes the room to stand still
const ALL = Object.keys(CABINS_IN)
const at = V(SUDS.x, CABINS_IN.stage.floor, SUDS.z - 0.09)

// man: from slasherhome.js. rooms: from treerooms.js. net: from annette.js. home: everybody else. here(): the cabin Clean is in, or 'net'.
// climbs(): whether he's holding on to something. soil(id): puts a mess in its place.
export function createEncore(game, { man, rooms, net, home, here, climbs, soil }) {
  const { clean, particles, say, screen, sound, session, world } = game
  const { tasks: [TASK] } = TREE_PROBLEMS.find(({ id }) => id === ENCORE)
  const state = () => session().emergency(ENCORE)
  const solved = () => session().problems('slasher').some((each) => each.id === ENCORE && each.solved)
  // Walking onto the stage is as good as picking it. So is having nothing else left.
  const invited = () => !session().chosen() && (here() === 'stage' || session().problems('slasher').filter((each) => !each.solved).length === 1)
  const picked = () => !solved() && (session().chosen() === ENCORE || invited())
  const mayStart = () => picked() && !state().over && !state().underway && !session().doneForToday()

  let stage = 'free' // then 'tests', 'bangs', 'stops', and then he's free again
  let since = 0
  let lingers = 0
  let bangs = 0
  let words = 0
  let nod = 0
  let yaw = -Math.PI / 2
  let later = []
  const out = Object.fromEntries(ALL.map((name) => [name, 0])) // how far every plug is out of the wall
  const pulled = new Set()
  const go = (now) => {
    stage = now
    since = 0
  }

  function tests() {
    if (!session().begin(ENCORE)) return
    pulled.clear()
    ALL.forEach((name) => BAND.add(name))
    go('tests')
    screen.say(MR_SLASHER, MR_SLASHER.tests[0])
    sound.tick()
    game.save()
  }
  function starts() {
    go('bangs')
    bangs = 0
    words = 2
    sound.thud(1)
    sound.kettle()
    clean.toss(world.calm ? 0 : 2.4)
    home.shake(5)
    particles.dust(at.clone().setY(at.y + 1), V(0, 1.4, 0), 40)
    screen.say(AMPHONY, AMPHONY.loud[0])
    screen.hint(TASK.next, 16)
  }
  // Every nod shakes the whole tree.
  function bang() {
    const { size } = state()
    const calm = world.calm
    const near = here()
    home.shake(1 + size * 2)
    if (!calm) {
      if (bangs % 2 === 0 && clean.grounded && !climbs()) clean.toss(0.8 + size * 1.5)
      if (near === 'net') net.catch(clean.body, size)
      if (near !== 'net') {
        const { minX, maxX, minZ, maxZ, floor } = CABINS_IN[near]
        for (let i = 0; i < 2; i++) particles.dust(V(mix(minX, maxX, Math.random()), floor + 2.85, mix(minZ, maxZ, Math.random())), V(0, -0.5, 0), 2)
      }
      if (near === 'stage') particles.notes(at.clone().setY(at.y + 2.1), V((Math.random() - 0.5) * 1.6, 1, (Math.random() - 0.5) * 1.6), 2)
      // It comes out of his hair.
      if (near === 'stage' && bangs % 3 === 0) particles.bubbles(at.clone().setY(at.y + 1.8), 8, 1.1)
    }
    if ((words -= 1) > 0 || screen.busy) return
    words = 11
    say(MR_SLASHER, near === 'stage' ? 'banging' : bangs % 3 ? 'banging' : 'calls', false)
  }
  function pull(name) {
    if (pulled.has(name)) return
    pulled.add(name)
    BAND.delete(name)
    const { at: spot } = rooms.plugs[name]
    clean.reachFor(() => spot, 0.5)
    sound.uncork()
    sound.unplugged()
    particles.stars(spot, 26, 0.8)
    home.shake(3)
    words = 9
    if (pulled.size < ALL.length) {
      session().soothe(Math.max(0, Math.min(0.1, state().size - 0.05)))
      screen.say(AMPHONY, AMPHONY.unplugged[pulled.size - 1])
      const left = ALL.length - pulled.size
      screen.hint(`Pop! <b>${left}</b> ${left === 1 ? 'plug' : 'plugs'} to go. Follow the arrow. Falling is the fastest way down`, 9)
      return
    }
    session().soothe(1)
  }
  function pose(who) {
    const { calm } = world
    const t = game.time()
    if (stage === 'tests') {
      who.look.set(at.x - 2, at.y + 1.4, at.z)
      who.hands[0].set(-0.16, 1.32, 0.44)
      who.hands[1].set(0.3, 1.1 + smooth(0.9, 1.2, since) * 0.5, 0.4)
      who.lift = 0.6
      return
    }
    if (stage === 'stops') {
      // The head has stopped. The rest hasn't heard yet.
      const left = 1 - clamp(since / STOPS)
      who.body.rotation.x = calm ? 0 : Math.sin(since * 7) * 0.16 * left
      who.body.rotation.z = calm ? 0 : Math.sin(since * 4.4) * 0.2 * left
      who.hands[0].set(-0.42, 1.62, 0.12)
      who.hands[1].set(0.42, 1.62, 0.12)
      who.sleep = 0.4 * left
      return
    }
    const deep = calm ? 0.12 : nod
    who.body.rotation.x = -0.12 + deep * 0.72
    who.body.position.y -= deep * 0.12
    who.hair.rotation.x = deep * 0.35 - 0.1
    who.hands[0].set(-0.62, 1.55 + (calm ? 0 : Math.sin(t * 13.6) * 0.1), 0.3)
    who.hands[1].set(0.62, 1.2 + deep * 0.3, 0.42)
    who.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.31, 0, 0.04))
    who.look.set(at.x - 2, at.y + 0.9, at.z)
    Object.assign(who, { sleep: 0, lift: 1 })
  }

  return {
    get busy() { return stage !== 'free' },
    get loud() { return stage === 'bangs' },
    get urgent() { return state().underway },
    get pinned() { return stage === 'free' ? null : { at, yaw, pose } },
    get stay() { return picked() && !state().over ? 'hush' : undefined },
    seek: () => (words = 0),
    mutter() {
      if (!state().underway) return false
      say(MR_SLASHER, here() === 'stage' ? 'banging' : 'calls')
      return true
    },
    mood(who, kind) {
      if (who === AMPHONY && kind === 'poked' && state().over && picked()) return AMPHONY.after
      if (who !== MR_SLASHER || !['poked', 'perfect', 'hello', 'nothingLeft'].includes(kind)) return null
      const { underway, over, turned } = state()
      return underway ? MR_SLASHER.banging : over && turned ? MR_SLASHER.leftToday : null
    },
    reset() {
      stage = 'free'
      later = []
      nod = 0
      pulled.clear()
      ALL.forEach((name) => (BAND.add(name), (out[name] = 0)))
      man.body.hair.rotation.x = 0
    },
    // The way things are when he comes in.
    show() {
      this.reset()
      lingers = 0
      if (!state().underway) return
      go('bangs')
      ;[bangs, words] = [0, 3]
    },
    // Twelve. There is no twelve.
    turned() {
      home.shake(9)
      sound.thud(1)
      sound.kettle()
      if (!climbs()) clean.toss(world.calm ? 0.4 : 4)
      particles.dust(clean.body.clone().setY(clean.body.y + 0.2), V(0, 1, 0), 40)
      say(MR_SLASHER, 'biggest')
      screen.hint('It went to TWELVE. Everything is fine. Everything is a little further to the left', 9)
    },
    // Silence. Listen to that.
    out() {
      go('stops')
      screen.dismissHint()
      sound.sploort()
      later.push([0.5, () => { soil('suds'); sound.splat() }], [0.95, () => { soil('bill'); sound.splat() }], [1.7, () => { sound.ting(); rooms.tinged = 1 }])
    },
    hand(ray, far) {
      if (stage !== 'bangs' || screen.talking) return null
      const name = here()
      if (name === 'net' || pulled.has(name)) return null
      return inReach(ray, { center: rooms.plugs[name].at, radius: 0.34 }, Math.min(3, far + 0.4)) ? { words: '<b>pull the plug</b>', run: () => pull(name) } : null
    },
    guide() {
      if (mayStart()) return here() === 'stage' && Math.hypot(clean.body.x - man.body.position.x, clean.body.z - man.body.position.z) < COMES - 0.6 ? null : man.center.clone().setY(man.top + 1.3)
      if (stage !== 'bangs') return null
      const where = here()
      const left = ALL.filter((name) => !pulled.has(name)).sort((a, b) => (b === where) - (a === where) || CABINS_IN[a].floor - CABINS_IN[b].floor)
      return left.length ? rooms.plugs[left[0]].at.clone().add(V(0, 0.42, 0)) : null
    },
    update(dt, t) {
      since += dt
      for (const each of later) if ((each[0] -= dt) <= 0) each[1]()
      later = later.filter(([left]) => left > 0)
      for (const [name, { plug, ring }] of Object.entries(rooms.plugs)) {
        const gone = pulled.has(name)
        out[name] = gone ? Math.min(1, out[name] + dt * 2.6) : 0
        const k = out[name]
        plug.position.set(0, -0.44 * k * k + Math.sin(k * Math.PI) * 0.2, k * 0.42)
        plug.rotation.set(k * 1.5, k * 2.4, 0)
        ring.visible = stage === 'bangs' && !gone
        if (ring.visible) ring.scale.setScalar(1 + (world.calm ? 0 : 0.14 * Math.sin(t * 6.8)))
      }
      if (stage === 'free') {
        const far = Math.hypot(man.body.position.x - clean.body.x, man.body.position.z - clean.body.z)
        if (mayStart() && !man.flying && man.cabin === 'stage' && here() === 'stage' && !screen.talking && far < COMES) {
          if ((lingers += dt) > LINGERS) tests()
        } else lingers = 0
        return
      }
      if (stage === 'tests' && since > TESTS) starts()
      if (stage === 'bangs') {
        const beat = Math.floor(since / BANG)
        if (beat > bangs) {
          bangs = beat
          bang()
        }
        nod = Math.sin(((since / BANG) % 1) * Math.PI) ** 1.4
        rooms.cone.scale.x = 1 + nod * 0.25
      } else rooms.cone.scale.x = ease(rooms.cone.scale.x, 1, 9, dt)
      if (stage === 'stops') {
        man.body.hair.rotation.x = ease(man.body.hair.rotation.x, 0, 4, dt)
        if (since > STOPS) {
          stage = 'free'
          man.life.settle('hush')
          man.put(at, yaw)
          man.life.at.y = at.y
        }
      }
    },
    parts: { pull, tests, pulled, get stage() { return stage } },
  }
}
