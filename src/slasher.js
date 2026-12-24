// Mr. Slasher's yard: red all over, arms and legs on the lawn, and the kindest man in town, behind a tree with very big scissors.
import * as THREE from 'three'
import { AUNTIE_OX, BASKET, DOUG, HAYDEN, IGGY, JUSTIN, MERRY, MR_SLASHER, PATTY, SHEDRICK } from './slasherlines.js'
import { LID, OUTSIDE, PATIO, SECRET, TREE, WALL, YARD } from './slasheryard.js'
import { CLEAN } from './story.js'
import { JOBS } from './jobs.js'
import { clamp, smooth } from './look.js'
import { createBasketCase, createDusk, createLadder, createMound } from './slasherdusk.js'
import { createHousehold } from './folks.js'
import { createIggy, createSlasherGarden } from './slashergarden.js'
import { createLaundry } from './laundry.js'
import { createNooks, inReach } from './nooks.js'
import { createPatch } from './patch.js'
import { glitterBits } from './starprints.js'
import { createSlasherDay } from './slasherday.js'
import { createWords } from './townland.js'
import { leadsTo, wantedBy } from './homes.js'
import { createSpotted } from './spotted.js'
import { melt } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const JOB = JOBS.slasher
const MOUND = V(SECRET.x, 0.25, SECRET.z)
const BEHIND = V(1.75, 0, TREE.z - 0.5) // where he waits until somebody comes who doesn't run
const NOTE_AT = 1.25 // seconds it takes to breathe in for it
const HITS_AT = 2.55 // and when the last ripe one lets go

// What's left of the ones that didn't make it.
const leftovers = () => ({
  stem: [new THREE.ConeGeometry(0.05, 0.1, 5).scale(1, 0.4, 1).translate(0, 0.02, 0), 40, () => 0x4fae5a],
  skin: [new THREE.SphereGeometry(0.06, 9, 5, 0, 6.283, 0, 1.3).scale(1, 0.5, 0.8), 40, ({ hue }) => [0xd9281f, 0xff8f26, 0xe64a8c, 0x9fce3f][hue]],
})

export function createSlasherPlace(game) {
  const { clean, particles, screen, sound, say, session, world } = game
  const calm = () => world.calm
  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(0xb888b8, 22, 74)
  const household = createHousehold(scene)
  const add = (...things) => (scene.add(...things), things[0])
  const words3d = createWords()
  const dusk = createDusk(add)
  const garden = createSlasherGarden(household, add, words3d)
  const basket = createBasketCase(household)
  const iggy = createIggy(words3d)
  iggy.body.position.set(1.62, 0, OUTSIDE.maxZ - 0.55)
  iggy.body.rotation.y = -2.5
  iggy.body.scale.setScalar(0.9)
  iggy.note.visible = iggy.letter.visible = false // he has been read
  household.add({ who: IGGY, body: iggy.body, center: V(1.62, 0.25, OUTSIDE.maxZ - 0.55), radius: 0.36, top: 0.95, look: iggy.look, say: [iggy.lips], onPoke: () => sound.thud(0.3) })
  const mound = createMound(add)
  const ladder = createLadder(add, words3d)
  const spotted = createSpotted(game, {
    id: JOB.id, who: MR_SLASHER, scene,
    body: { get center() { return man.center }, get yaw() { return man.body.rotation.y }, radius: 0.6, tall: 1.42, lid: (out) => out.copy(man.body.position).setY(man.body.position.y + 2.4), bump: (hard) => man.body.kick(hard * 1.4) },
  })
  melt(scene)
  const nooks = createNooks(game, household.nooks)

  const slabs = createPatch({ who: PATTY, size: PATIO, at: [PATIO.x, 0.024, PATIO.z], faces: 'up', mess: 'grime', bits: { ...leftovers(), ...glitterBits() } })
  const shed = createPatch({ who: SHEDRICK, size: WALL, at: [WALL.x + 0.028, WALL.y, WALL.z], faces: Math.PI / 2, mess: 'grime' })
  const lid = createPatch({ who: JUSTIN, size: LID, at: [LID.x, LID.y, LID.z + 0.05], faces: 0, mess: 'dust' })
  slabs.onCrumb = game.crumb
  const places = { slabs, shed, lid }
  let made = {}
  const soil = (id) => places[id].soil(session().dirtPicture(id), session().ruined(id) ? made.glitter : made[id], session().cleanliness(id) === 1)
  const wool = createLaundry(YARD, game.bounced)
  scene.add(slabs.root, shed.root, lid.root, wool.root)
  const man = createSlasherDay({ world, particles, sound })
  scene.add(man.root)

  const accepted = () => Boolean(session().jobs()[JOB.id])
  const done = () => session().jobs()[JOB.id] === 'done'
  // Whether there's something to do up in the tree.
  const inside = () => done() && wantedBy(session(), JOB.id) && (session().perfect(JOB.id) || !session().doneForToday())
  const equipped = () => game.equipped(JOB.id)
  const dug = () => session().specials().includes(JOB.hides)
  const spotless = (id) => session().cleanliness(id) === 1
  const next = () => JOB.tasks.find(({ id }) => session().cleanliness(id) < 1)?.id
  const line = (text, speaker = MR_SLASHER) => ({ speaker, text })

  let show = null // what he's doing for somebody to look at: { at, yaw, pose }
  let chatted = 0
  let leaving = false
  let seeking = 0
  let waited = 0
  let quietly = 7 // seconds until the ground laughs again
  let laughs = 0
  let washed = 0
  let ripe = null // the last one, on its way to his face: seconds since it let go
  let wiping = null
  const tomato = garden.tomatoes.last
  const flying = V()

  // --- Things he does on purpose ---
  // Walks along some spots, and says how long that takes. then: the pose when he's there.
  function stroll(spots, seconds, then) {
    const route = new THREE.CatmullRomCurve3(spots, false, 'catmullrom', 0.3)
    let t = 0
    const at = spots[0].clone()
    show = {
      at, yaw: man.yaw,
      step(dt) {
        t = Math.min(1, t + dt / seconds)
        route.getPointAt(t, at)
        const way = route.getTangentAt(t)
        this.yaw = t < 0.93 ? Math.atan2(way.x, way.z) : Math.atan2(clean.body.x - at.x, clean.body.z - at.z)
      },
      pose(body) {
        if (t < 1) body.walk(t * route.getLength() / 0.55, 1)
        then?.(body, t)
      },
    }
    return seconds
  }
  const release = () => {
    if (show) man.put(show.at, show.yaw)
    show = null
    man.shears.root.visible = false
  }
  // Held in front of him, like a bunch of flowers.
  const withShears = (snipping) => (body) => {
    const snip = calm() ? 0.4 : snipping() ? 0.5 + 0.5 * Math.sin(game.time() * 7) : 0.25
    man.shears.root.visible = true
    man.shears.open(snip)
    man.shears.root.position.set(0.06, 1.12, 0.64)
    man.shears.root.rotation.set(-0.25, 0, -0.95) // so you can see his face over them
    body.hands[0].set(-0.17, 1.02, 0.55)
    body.hands[1].set(0.17, 1.02, 0.55)
  }
  function welcome() {
    const { body } = clean
    const away = V(TREE.x + 1.2 - body.x, 0, TREE.z - body.z).normalize()
    const target = V(body.x + away.x * 2.3, 0, body.z + away.z * 2.3)
    let coming = false
    show = { at: BEHIND.clone(), yaw: 0.35, pose: withShears(() => true) }
    const acts = {
      'steps out'() {
        coming = true
        for (let i = 0; i < 4; i++) sound.tick()
        sound.creak()
        const long = stroll([BEHIND.clone(), V(2.1, 0, TREE.z + 1.2), V(1.5, 0, (target.z + TREE.z) / 2 + 0.5), target], 3.6, withShears(() => coming))
        return long + 0.2
      },
    }
    screen.converse(MR_SLASHER.meeting.map((step) => acts[step] ?? line(step)), {
      onEnd() {
        release()
        if (!equipped()) screen.add(MR_SLASHER, MR_SLASHER.noWater[0])
        screen.hint(whatNow(), 14)
        game.save()
      },
    })
  }
  function chat() {
    if (screen.talking) return screen.hurry()
    man.body.kick(2)
    const { doing } = man
    chatted = 4
    if (inside() && !leaving) return (say(MR_SLASHER, 'comeUp'), screen.hint(words.inside, 9))
    say(MR_SLASHER, !equipped() ? 'noWater' : Math.random() < 0.62 && MR_SLASHER[doing] ? doing : done() ? 'chat' : 'waiting')
    if (!done()) screen.hint(whatNow(), 9)
  }

  // --- What's under the ground ---
  function dig() {
    if (screen.talking) return screen.hurry()
    const n = mound.dig()
    garden.doug.nod()
    clean.reachFor(() => MOUND, 0.4)
    sound.thud(0.34)
    sound.crinkle()
    particles.dust(MOUND.clone(), V(0, 1.6, 0.4), 16)
    screen.say(DOUG, DOUG.digs[n - 1])
    if (n < 3) return void (sound.giggle(520), (quietly = 9))
    const speakers = { her: MERRY, clean: CLEAN }
    const geyser = () => {
      mound.rise()
      sound.splash()
      sound.cackle()
      particles.stars(MOUND.clone().setY(0.8), 40, 1)
      particles.dust(MOUND.clone().setY(0.4), V(0, 3, 0), 22)
      if (!calm()) for (let i = 0; i < 90; i++) particles.drop(MOUND.clone(), V((Math.random() - 0.5) * 2.4, 3 + Math.random() * 3.4, (Math.random() - 0.5) * 2.4))
      return 1.5
    }
    const takeHer = () => {
      session().uncover(JOB.hides)
      mound.off()
      sound.cackle()
      sound.finished()
      game.showTools()
      game.choose('washer')
      clean.cheer()
      game.save()
      return 1.2
    }
    screen.converse([() => 0.7, geyser, ...MERRY.freed.map(([whose, text]) => ({ speaker: speakers[whose], text })), takeHer, line(MR_SLASHER.dugUp[0])], {
      onEnd() {
        const other = session().swap('washer')
        if (other) session().swap('washer')
        screen.hint(`<b>Bloody Merry</b>! Twice as much water, and she is no work at all. ${other ? 'Press <kbd>5</kbd> again to swap her with Pierre' : 'Hold the button and point her at something red'}`, 16)
      },
    })
  }

  // --- Payday ---
  const acts = {
    pay: () => (sound.register(), man.body.kick(3), game.payUp(man.center.clone().setY(1.5))),
    'high note'() {
      let t = 0
      show = {
        at: man.body.position.clone().setY(0), yaw: Math.atan2(clean.body.x - man.body.position.x, clean.body.z - man.body.position.z),
        step(dt) {
          const was = t
          t += dt
          const passes = (when) => was < when && t >= when
          if (passes(0.1)) (sound.huff(), garden.scared = true, screen.say(AUNTIE_OX, AUNTIE_OX.scared[0]))
          if (passes(NOTE_AT)) sound.highNote()
          if (t > NOTE_AT && t < HITS_AT && !calm() && Math.random() < dt * 26) particles.notes(man.center.clone().setY(1.7), V(0, 1.2, 0), 2)
          if (passes(HITS_AT - 0.42)) ripe = 0
        },
        pose(body) {
          const breath = smooth(0, NOTE_AT, t)
          const loud = t > NOTE_AT && t < HITS_AT ? 1 : 0
          const shake = calm() ? 0 : Math.sin(t * 46) * 0.012 * loud
          body.body.scale.multiplyScalar(1 + 0.05 * breath * (1 - loud))
          body.body.rotation.x = -0.16 * breath + 0.1 * (t > HITS_AT ? 1 : 0)
          body.hands[0].set(-0.35 - 0.5 * loud, 1.2 + 0.65 * loud + shake, 0.4)
          body.hands[1].set(0.35 + 0.5 * loud, 1.2 + 0.65 * loud - shake, 0.4)
          body.lift = breath
          body.sleep = loud ? 0.9 : 0
          body.body.position.y += 0.06 * loud
        },
      }
      return HITS_AT + 1.1
    },
    wipes() {
      wiping = 0
      return 2
    },
  }
  function pulpUpdate(dt) {
    const face = man.pulp.getWorldPosition(flying)
    if (ripe !== null) {
      ripe += dt
      const t = clamp(ripe / 0.42)
      const from = garden.tomatoes.at
      tomato.visible = true
      tomato.position.set(from.x + (face.x - from.x) * t, from.y + (face.y - from.y) * t + Math.sin(t * Math.PI) * 1.1, from.z + (face.z - from.z) * t)
      tomato.rotation.set(t * 9, t * 5, 0)
      if (t === 1) {
        ripe = null
        tomato.visible = false
        man.pulp.visible = true
        man.pulp.scale.setScalar(1)
        man.body.kick(6)
        garden.scared = false
        sound.splat()
        if (!calm()) for (let i = 0; i < 40; i++) particles.drop(face.clone(), V((Math.random() - 0.5) * 3, 1 + Math.random() * 2, (Math.random() - 0.5) * 3))
      }
    }
    if (wiping === null) return
    const was = wiping
    wiping += dt
    if (was < 0.3 && wiping >= 0.3) sound.squeaky()
    if (was < 0.95 && wiping >= 0.95) sound.squeaky()
    man.pulp.scale.setScalar(Math.max(0.001, 1 - smooth(0.3, 1.5, wiping)))
    if (show) show.pose = (body) => {
      const rub = calm() ? 0 : Math.sin(wiping * 9) * 0.16
      body.hands[0].set(-0.05 + rub, 1.86, 0.52)
      body.hands[1].set(0.5, 0.75, 0.15)
      body.sleep = 0.8
    }
    if (wiping < 1.7) return
    wiping = null
    man.pulp.visible = false
    man.pulp.scale.setScalar(1)
    particles.stars(face.clone(), 14, 0.4)
  }

  const withWater = (hint) => (equipped() ? hint : words.noWater)
  const whatNow = () => (inside() ? words.inside : words.next[next()] ?? words.allDone)
  const water = () => withWater('Water! Press <kbd>5</kbd> for the power washer')
  const words = {
    fresh: { title: "Mr. Slasher's", blurb: '', go: 'Go in' },
    dirty: 'Red. Everywhere. And an arm. Do not run, he hates it when they run.',
    spotless: 'The nicest yard on the street. The tomatoes are nervous, but proud.',
    get rightTool() { return { slabs: water(), shed: water(), lid: 'That is dust and coffee. Press <kbd>1</kbd> for the rag. Coffee needs a <b>spray</b> first' } },
    noWater: 'All this red takes a <b>power washer</b>. Sir Plus sells one, for $40. Or listen to the ground. Behind the tree',
    next: {
      get slabs() { return withWater('Press <kbd>5</kbd> for the <b>power washer</b>, hold the button and wash the patio. There is something under all that red') },
      get shed() { return withWater('Now the shed. Wash it, and then read it AGAIN') },
      lid: 'Dust, rings and coffee on the coffin. Press <kbd>1</kbd> for the <b>rag</b>, and <b>right click</b> to spray the sticky bits',
      laundry: 'Arms and legs! They are only wool. Press <kbd>E</kbd> to grab one, then <kbd>E</kbd> to throw it in <b>Basket Case</b>',
    },
    legend: {
      slabs: '<b style="color:#4df2ff">Blue</b>: power washer.', shed: '<b style="color:#4df2ff">Blue</b>: power washer.',
      lid: '<b style="color:#4df2ff">Blue</b>: rag.', laundry: '<b style="color:#ff9d52">Orange</b>: press E.',
    },
    inside: 'There is a <b>rope ladder</b> now, on the left side of the tree. Look at it and press <kbd>E</kbd>',
    get pick() { return inside() ? words.inside : 'Everything is done here. For now' },
    tomorrow: 'That is enough for one day. Go home and get some sleep',
    get nothing() { return this.allDone },
    get allDone() { return inside() ? words.inside : dug() ? 'Not one drop of red. Follow the arrow to the gate, or press <kbd>R</kbd> to get everything dirty again for fun' : 'Not one drop of red. You could go home... but something behind the tree is GIGGLING' },
    full: { rag: 'Your rag is FILTHY. Rinse it in <b>Bert Bath</b>, the one with the ducks', vacuum: 'The vacuum is STUFFED. Empty it at the next house', duster: 'The duster is all cobweb. Shake it out at the next house' },
    takeRag: 'Your rag is still in the wash. There are clean ones in every house',
    goes: { basket: 'toss it in Basket Case' },
    basket: 'Basket Case',
    meet: 'Nobody has asked you to clean this yet',
    wayOut: 'Go out of the gate',
  }
  household.pokeables.push({
    who: MR_SLASHER, get center() { return man.center }, radius: 0.6, get top() { return man.body.position.y + 2.75 }, get gone() { return !accepted() },
    react: (where) => man.react(where),
  })

  // The ground, when it thinks nobody is listening.
  function mutters(dt) {
    if (dug() || screen.busy || !game.free()) return
    const far = Math.hypot(clean.body.x - SECRET.x, clean.body.z - SECRET.z)
    if (far > 6.5 || (quietly -= dt) > 0) return
    quietly = 13 + Math.random() * 9
    mound.giggle()
    sound.giggle(560)
    if (far < 3.2) screen.say(MERRY, MERRY.under[laughs++ % MERRY.under.length], false)
  }

  return {
    scene, places, pokeables: household.pokeables, words, ready: accepted,
    targets: household.pokeables,
    plan: YARD,
    colliders: [],
    blocks: (y) => YARD.blocks(y),
    start: { x: 0.3, z: 5.5, yaw: 0, pitch: 0.02 },
    arrive: { x: 0.3, z: 5.5, yaw: 0, pitch: 0.02 },
    // Down the ladder, or in by the gate.
    arriveFrom: (from) => (from === JOB.inside.place ? { x: ladder.at.x, z: ladder.at.z + 0.75, yaw: Math.PI, pitch: 0 } : { x: 0.3, z: 5.5, yaw: 0, pitch: 0.02 }),
    get ways() {
      return [{ box: this.door.box, to: this.leadsTo }, { box: ladder.box, to: () => (ladder.down ? leadsTo(JOB.id, session().jobs(), 'hatch') : null) }]
    },
    door: { box: new THREE.Box3(V(-1.2, 0, OUTSIDE.maxZ - 0.1), V(1.2, 1.4, OUTSIDE.maxZ + 0.25)), top: V(0, 1.45, OUTSIDE.maxZ - 0.1) },
    chores: {
      ...game.choresFrom(places),
      laundry: { who: BASKET, find: wool.find, middle: () => basket.top.clone(), celebrate: basket.swallow },
    },
    hello() {},
    nag() {},
    leadsTo: () => leadsTo(JOB.id, session().jobs()),
    showAll() {
      for (const place of Object.values(places)) place.showAll()
      man.showAll()
      mound.showAll()
      ladder.showAll()
      spotted.showAll()
      garden.arms.visible = garden.machine.cup.visible = garden.tomatoes.last.visible = man.pulp.visible = man.shears.root.visible = true
    },
    hideAgain() {
      ladder.show(done())
      spotted.reset()
      garden.tomatoes.last.visible = man.pulp.visible = man.shears.root.visible = garden.machine.cup.visible = false
      garden.arms.visible = spotless('laundry')
      mound.off()
      mound.show(dug() ? 3 : 0)
    },

    open(seed) {
      const { mess, grown, ...setup } = JOB.open(seed)
      made = mess
      return {
        ...setup,
        show() {
          for (const id of Object.keys(places)) soil(id)
          wool.scatter(session().things())
          ;[show, chatted, leaving, seeking, waited, quietly, laughs, washed, ripe, wiping] = [null, 0, false, 0, 0, 7, 0, 0, null, null]
          man.life.settle(done() ? ['knit', 'sing', 'ducks', 'hug', 'coffee'][session().day() % 5] : 'sing')
          man.jump()
          garden.arms.visible = spotless('laundry')
          ladder.show(done())
          mound.show(dug() ? 3 : 0)
          mound.off()
        },
      }
    },
    arrived(from) {
      if (from === JOB.inside.place) {
        sound.thud(0.25)
        ladder.swings()
        leaving = !inside()
        say(MR_SLASHER, 'cameDown')
        return screen.hint(inside() ? words.inside : 'Solid ground! Follow the arrow to the gate', 9)
      }
      if (inside()) return (say(MR_SLASHER, 'comeUp'), screen.hint(words.inside, 14))
      if (accepted() && game.firstTime('slasher welcome')) return welcome()
      say(MR_SLASHER, done() ? 'chat' : equipped() ? 'hello' : 'noWater')
      if (!done()) screen.hint(whatNow(), 12)
    },
    mayMess() {
      if (done()) return true
      screen.hint('It is messy enough. Even he thinks so. Finish his list first', 5)
      return false
    },
    messAgain() {
      sound.croon()
      say(MR_SLASHER, 'messAgain')
    },
    notYet: () => screen.hint(words.meet, 7),
    picked: () => screen.hint(words.pick, 6),
    tomorrow: () => screen.hint(words.tomorrow, 7),
    crossedOff(id) {
      screen.add(MR_SLASHER, MR_SLASHER.taskDone[id][0])
      man.body.kick(3)
      if (id === 'slabs') game.add(game.waterer(), 'done')
      if (id === 'lid') {
        garden.machine.pour()
        sound.sploort()
        screen.add(JUSTIN, JUSTIN.serves[0])
      }
      if (id !== 'laundry') return
      garden.arms.visible = true
      sound.fanfare()
      particles.stars(V(-6.75, 1.4, 4.35), 24, 0.6)
      screen.add(HAYDEN, HAYDEN.arms[0])
    },
    paid() {
      const near = man.body.position.clone().setY(0)
      const spot = V(clamp(clean.body.x, -1.4, 1.4), 0, clamp(clean.body.z, 0.4, 3.6))
      const goal = near.distanceTo(clean.body.clone().setY(0)) < 2.6 ? near : clean.body.z > 2 ? V(spot.x, 0, spot.z - 2.4) : V(spot.x, 0, spot.z + 2.4)
      const comes = () => {
        const long = near.distanceTo(goal)
        if (long < 0.4) return 0.2
        return stroll([near, near.clone().lerp(goal, 0.5).add(V(0.02, 0, 0.02)), goal], clamp(long / 2.1, 0.8, 3.2)) + 0.2
      }
      const unrolls = () => {
        ladder.unroll()
        sound.creak()
        sound.whoosh()
        return 1.5
      }
      screen.converse([() => 0.6, comes, ...MR_SLASHER.paying.map((step) => acts[step] ?? line(step)), unrolls, line(MR_SLASHER.ladder[0])], {
        now: false,
        onEnd() {
          release()
          leaving = dug() && !inside()
          man.pulp.visible = false
          ripe = wiping = null
          garden.scared = false
          screen.hint(words.allDone, 14)
        },
      })
    },
    hosed(at) {
      if (washed > 0 || !accepted() || show || Math.hypot(at.x - man.body.position.x, at.z - man.body.position.z) > 0.7) return
      washed = 6
      man.body.kick(5)
    },

    // far: how far he can see before there's a wall.
    hand(ray, far) {
      if (screen.talking) return { words: 'go on', run: screen.hurry }
      const nook = nooks.at(ray, far)
      if (nook) return nook
      if (!dug() && inReach(ray, { center: MOUND, radius: 0.55 }, Math.min(2.6, far + 0.3))) return { words: ['dig here', 'dig deeper', 'dig ONE more time'][mound.digs] ?? 'dig', run: dig }
      if (accepted() && !show && inReach(ray, { center: man.center, radius: 0.62 }, Math.min(3, far + 0.2))) return { words: `talk to ${MR_SLASHER.name}`, run: chat }
      return null
    },
    belongs: (thing, hit) => hit?.who === BASKET,
    tossed: () => false,
    landed() {
      sound.swish()
      particles.stars(basket.top, 12, 0.5)
      basket.swallow()
      say(BASKET, 'swallowed')
    },
    toDo: () => JOB.tasks.map(({ id }) => id),
    tired: () => false,
    eating: false,
    snackSpot: () => null,
    jolt: () => man.body.kick(3),
    guide() {
      if (screen.talking) return null
      if (inside() && !leaving) return ladder.top
      if (seeking > 0 && next() === 'shed') return V(WALL.x + 0.3, 2.9, WALL.z)
      if (seeking > 0 && next() === 'lid') return V(LID.x, 2.9, LID.z + 0.2)
      if (Math.hypot(clean.body.x, clean.body.z - OUTSIDE.maxZ) < 1.6) leaving = false
      return leaving || (!equipped() && waited > 25) ? this.door.top : null
    },
    seek: () => (seeking = 7),

    update(dt, { calm: still, job, lookAt, mouth, things, time }) {
      sound.mood('slasher')
      seeking = Math.max(0, seeking - dt)
      chatted = Math.max(0, chatted - dt)
      washed = Math.max(0, washed - dt)
      waited += dt
      household.talk(mouth.speaker, mouth.open)
      household.update(dt, time, world)
      garden.update(dt, time, { calm: still, humming: !show && man.doing === 'sing' })
      dusk.update(time, still)
      nooks.update(dt)
      mutters(dt)
      show?.step?.(dt)
      const near = Math.hypot(clean.body.x - man.body.position.x, clean.body.z - man.body.position.z) < 7
      const news = man.update(dt, time, { loud: near, world, mouth, visitor: clean.body, held: chatted > 0 || spotted.staring || (screen.talking && mouth.speaker === MR_SLASHER), stay: null, pinned: show })
      for (const { type, habit } of news) if (type === 'meets' && !screen.busy && game.free()) say(MR_SLASHER, man.life.arrived && MR_SLASHER[habit] ? habit : 'hello', false)
      pulpUpdate(dt)
      ladder.update(dt, time, still)
      spotted.update(dt, { calm: still, seen: !show })
      mound.update(dt, time, { calm: still, lookAt }, mouth.speaker === MERRY ? mouth.open : 0)
      wool.update(dt, { things, hand: clean.freeHandAt, yaw: clean.look.yaw, aimed: job?.grabs, bedTop: 99, pileAt: () => 0, calm: still })
    },
    parts: { man, mound, ladder, spotted, garden, household, basket, wool, places, dig, welcome, chat, get show() { return show } },
  }
}
