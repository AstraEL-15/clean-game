// Mr. Slasher's tree house: four cabins, no stairs, one net. You go up by hand, and down by accident.
import * as THREE from 'three'
import { ABEL, ANNETTE, HOO, KEITH, LINEN, OWLBERT, OWLIVIA, PRICKOLAS, RHONDA, SCARF } from './treelines.js'
import { CABINS_IN, HATCH, LINES, TREE_HOUSE, TRUNK, cabinAt, wayUp } from './treehouse.js'
import { ENCORE } from './treeproblems.js'
import { JOBS } from './jobs.js'
import { MR_SLASHER } from './slasherlines.js'
import { TROUBLE } from './treetrouble.js'
import { createClimbing, marks, rebound } from './climb.js'
import { createConcert } from './treeparty.js'
import { createDusk } from './slasherdusk.js'
import { createEncore } from './encore.js'
import { createEtta, createJury, createNet, createWaysUp } from './annette.js'
import { createHousehold } from './folks.js'
import { createNooks, inReach } from './nooks.js'
import { createNoteLesson } from './highnote.js'
import { createPatch } from './patch.js'
import { createRooms, createSurroundings } from './treerooms.js'
import { createSlasherHome } from './slasherhome.js'
import { createSmallTalk } from './smalltalk.js'
import { createWords } from './townland.js'
import { ease } from './look.js'
import { leadsTo } from './homes.js'
import { melt } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const JOB = JOBS.slasher
const PLACE = JOB.inside.place
const PULL = 11 // what brings everybody down
const RUNG = 0.33
const LOW = 1.5 // meters: less than that isn't a fall, it's a step
const ROPES = { den: RHONDA, kitchen: SCARF, bedroom: LINEN, stage: ABEL }
// Where he can stand and talk in every cabin. By what he does there.
const ANSWERS = { sorry: [PRICKOLAS, 'thanks'], story: [KEITH, 'shy'] }
const COMES = { den: 'sorry', kitchen: 'tea', bedroom: 'comb', stage: 'hush' }

export function createTreehousePlace(game) {
  const { clean, particles, screen, sound, say, session, world } = game
  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(0xb888b8, 26, 80)
  const add = (...things) => (scene.add(...things), things[0])
  const household = createHousehold(scene)
  const words3d = createWords()
  const dusk = createDusk(add)
  createSurroundings(add)
  const rooms = createRooms(household, add, words3d)
  const net = createNet(household, add)
  createWaysUp(household, add, words3d)
  const jury = createJury(household, scene)
  melt(scene)
  const etta = createEtta(add, scene)
  const nooks = createNooks(game, household.nooks)
  // One lamp in every cabin. They're knitted, too.
  for (const { minX, maxX, minZ, maxZ, floor } of Object.values(CABINS_IN)) {
    const lamp = new THREE.PointLight(0xffc98a, 9, 7.5, 1.5)
    lamp.position.set((minX + maxX) / 2, floor + 2.35, (minZ + maxZ) / 2)
    add(lamp)
  }

  const here = () => cabinAt(clean.body)
  const climb = createClimbing(LINES)
  const climbs = () => Boolean(climb.on)

  // --- Everything that goes wrong up there ---
  const patches = {}
  const messes = {}
  for (const { id: problem, patches: list } of JOB.problems) for (const mess of list) {
    messes[mess.id] = { ...mess, problem }
    patches[mess.id] = createPatch({ leans: 0.4, ...mess, ...TROUBLE[mess.id]() })
    patches[mess.id].onCrumb = game.crumb
    scene.add(patches[mess.id].root)
  }
  let made = {}
  let grown = {}
  const soil = (id) => patches[id].soil(session().dirtPicture(id), (session().emergency(messes[id].problem)?.grew && grown[id]) || made[id], session().cleanliness(id) === 1)

  const man = createSlasherHome({ world, particles, sound, onSwing: () => !screen.busy && say(MR_SLASHER, 'wheee', false) })
  man.rocks = () => (rooms.sat ? rooms.rock ?? 0 : 0)
  man.onTing = () => {
    rooms.tinged = 1
    if (Math.hypot(clean.body.x - man.body.position.x, clean.body.z - man.body.position.z) < 9) sound.ting()
  }
  scene.add(man.root, man.rope)
  const { body } = man
  const figure = {
    get center() { return man.center }, get yaw() { return body.rotation.y }, radius: 0.6, tall: 1.42, heat: 0, boiling: false,
    lid: (out) => out.copy(body.position).setY(body.position.y + 2.4),
    bump: (hard) => body.kick(hard * 1.4),
  }
  const lesson = createNoteLesson(game, { id: JOB.id, man })
  const talk = createSmallTalk(game, { id: JOB.id, who: MR_SLASHER, body: figure, scene, out: () => handsOver(), best: lesson.steps })
  const encore = createEncore(game, { man, rooms, net, home: household, here, climbs, soil })
  const concert = createConcert(game, { house: JOB.id, add, man, net, jury, home: household, here, climbs, onTaken: () => (leaving = true) })
  const himself = {
    who: MR_SLASHER, get center() { return man.center }, radius: 0.62, get top() { return body.position.y + 2.75 },
    react: (w) => (body.kick(3), w.sound.pop()),
  }
  const pokeables = [...household.pokeables, etta, himself]

  const problem = (id) => JOB.problems.find((one) => one.id === id)
  const problemWith = (task) => JOB.problems.find((one) => one.tasks.some(({ id }) => id === task))
  const next = () => problem(session().chosen())?.tasks.find(({ id }) => session().cleanliness(id) < 1)?.id
  const again = () => session().trouble(JOB.id)
  const pickLine = ({ id, pick, picks }) => (again()?.problem === id ? picks[(again().round - 1) % picks.length] : pick)
  const stillOpen = () => session().problems(JOB.id).filter(({ solved }) => !solved)
  // He stays where he is on a big day, so nobody has to run after him.
  const staying = () => encore.stay ?? concert.stay ?? (talk.close ? 'sorry' : undefined)
  const line = (text, speaker = MR_SLASHER) => ({ speaker, text })
  const middleOf = (id) => (id === 'encore' ? man.center.clone() : patches[id].toWorld([patches[id].size.width / 2, patches[id].size.height / 2], 0.5))
  // From here to there, the way somebody without wings goes.
  const wayTo = (spot) => {
    const { x, y, z } = wayUp(clean.body, spot)
    return V(x, y, z)
  }
  const handsOver = () => (man.cabin === here() ? man.center.clone().add(V(0, 0.2, 0)) : wayTo(man.center).add(V(0, 0.4, 0)))

  let leaving = false
  let seeking = 0
  let fuming = 0
  let chatted = 0
  let cooled = false
  let waving = 0 // seconds he still stands at the edge on the first visit
  let repeats = 0
  let caught = 0
  let later = []

  // --- Up ---
  const sitting = { at: V(), speed: 0, lean: 0, rattle: 0, grip: V(), other: V(), stands: true }
  const holdsAt = [V(), V()]
  // Hand over hand: the right one takes the even rungs, the left one the odd ones.
  function grips(on, snap, dt) {
    const side = [Math.cos(on.yaw), -Math.sin(on.yaw)]
    const r = climb.reach
    ;[sitting.grip, sitting.other].forEach((grip, i) => {
      const rung = i ? 2 * Math.round((r + 3.5) / 2) + 1 : 2 * Math.round((r + 4.5) / 2)
      holdsAt[i].set(on.x - Math.sign(on.x) * 0.06 + side[0] * (i ? -0.15 : 0.15), Math.min(on.high + 0.5, rung * RUNG), on.z + side[1] * (i ? -0.15 : 0.15))
      snap ? grip.copy(holdsAt[i]) : grip.lerp(holdsAt[i], 1 - Math.exp(-15 * dt))
    })
  }

  // --- Down ---
  let turned = 0 // radians since his feet left something
  let looked = 0
  let since = 9 // seconds since the last marks
  let opinions = 0
  function judge(fell, spun) {
    since = 0
    const given = marks(fell, spun)
    const good = given.reduce((sum, mark) => sum + mark, 0) / 3
    const kind = good >= 9.4 ? 'best' : good >= 5 ? 'good' : 'small'
    jury.birds.forEach((bird, i) => later.push([0.45 + i * 0.28, () => (bird.show(given[i], 4.4), sound.hoot(given[i] / 10))]))
    if (kind === 'best') later.push([1.2, () => (sound.fanfare(), clean.cheer(), particles.stars(V(0, 3.2, TRUNK.radius + 1), 60, 1.6))])
    if (game.firstTime('first fall')) {
      later.push([1.5, () => say(ANNETTE, 'hint')])
      return screen.hint('You can fall off EVERYTHING here. Hold <kbd>Space</kbd> when you land, and Annette throws you higher. Turn around in the air for extra marks', 13)
    }
    const talks = [OWLBERT, OWLIVIA, HOO][opinions++ % 3]
    later.push([1.45, () => !screen.busy && say(talks, kind, false)])
  }

  // --- Talking ---
  function whatNow(boiling) {
    if (boiling) return screen.hint('Uh-oh. His HAIR is standing up. Your pay is safe, but there are no extras until he cools down. Talk to him again', 11)
    screen.hint(next() ? words.next[next()] : words.allDone, 10)
    if (next()) seeking = 9
  }
  function invite() {
    screen.hint('Mr. Slasher wants to show his <b>best friend</b> something LOUD. Follow the arrow to him and press <kbd>E</kbd>', 16)
    fuming = 40
  }
  function chat() {
    if (screen.talking) return screen.hurry()
    if (encore.busy || concert.busy) return
    body.kick(2)
    chatted = 4
    if (concert.invited()) return (screen.say(MR_SLASHER, concert.still), concert.invite())
    if (talk.start(whatNow)) return
    if (!stillOpen().length) return say(MR_SLASHER, session().celebrated(JOB.id) ? 'perfect' : 'nothingLeft')
    if (session().doneForToday()) return say(MR_SLASHER, 'tomorrow')
    const chosen = problem(session().chosen())
    screen.say(MR_SLASHER, chosen ? pickLine(chosen) : again() ? MR_SLASHER.morningAgain[1] : MR_SLASHER.homeMorning[1])
    screen.hint(chosen ? words.next[next()] : words.pick, 10)
    if (chosen) seeking = 9
  }

  const perMess = (tell) => Object.fromEntries(Object.values(messes).map((mess) => [mess.id, tell(mess)]))
  const words = {
    fresh: { title: "Mr. Slasher's tree house", blurb: '', go: 'Go up' },
    dirty: 'Four cabins, no stairs, and one net. The net gets used a LOT.',
    get spotless() { return stillOpen().length ? 'It looks fine from down here. Everything looks fine from down here.' : 'Everything is perfect. Even the owls agree.' },
    rightTool: perMess(({ mess }) => ({
      crumbs: 'That needs the vacuum. Press <kbd>3</kbd>', grime: 'That needs the power washer. Press <kbd>5</kbd>', cobwebs: 'That needs the duster. Press <kbd>4</kbd>',
      dust: 'That needs the rag. Press <kbd>1</kbd>. If it is sticky, spray it first with <kbd>2</kbd>',
    })[mess]),
    next: {
      ...perMess((mess) => mess.next),
      get encore() { return encore.busy ? problem(ENCORE).tasks[0].next : problem(ENCORE).tasks[0].before },
    },
    legend: {
      ...perMess(({ mess }) => ({ crumbs: '<b style="color:#ffd21f">Yellow</b>: vacuum.', grime: '<b style="color:#4df2ff">Blue</b>: power washer.', cobwebs: 'Cobwebs, on the ceiling: the duster.', dust: '<b style="color:#4df2ff">Blue</b>: rag. <b style="color:#ff7db0">Pink</b>: spray, then rag.' })[mess]),
      encore: problem(ENCORE).tasks[0].legend,
    },
    pick: 'Something is wrong in every cabin. Press <kbd>Tab</kbd> to pick one, or just start cleaning',
    tomorrow: 'That is enough for one day. Down through the red hatch in the net, home, and into bed',
    get nothing() { return !stillOpen().length ? 'Nothing left to find. The owls checked.' : session().doneForToday() ? words.tomorrow : words.pick },
    get allDone() {
      if (concert.invited()) return concert.words.invited
      if (session().treasure(JOB.id) === 'open') return concert.words.opened
      if (!stillOpen().length) return 'Everything is perfect! Follow the arrow to the red hatch in the net'
      return session().doneForToday() ? 'That is plenty for one day! Jump into the net, follow the arrow to the red hatch, go home, and get some sleep' : words.pick
    },
    full: {
      rag: 'Your rag is FILTHY. Click on <b>Buck Etta</b>, the bucket on the rope, and she rinses it',
      vacuum: 'The vacuum is STUFFED. Click on <b>Buck Etta</b>, the bucket on the rope. She follows you everywhere',
      duster: 'The duster is all cobweb. Click on <b>Buck Etta</b>, the bucket on the rope, to shake it out',
    },
    takeRag: '', binFull: '', goes: {}, basket: 'Buck Etta',
    meet: 'Finish his yard first', wayOut: 'Go down through the red hatch',
  }

  const doorTop = V(HATCH.x, 0.95, HATCH.z)
  // The first time, he waves from the edge of the den. Carefully.
  const edge = { at: V(-2.62, CABINS_IN.den.floor, 3.2), get yaw() { return Math.atan2(clean.body.x + 2.62, clean.body.z - 3.2) }, pose(one) {
    one.look.copy(world.camera.position)
    one.hands[1].set(0.62, 1.62 + (world.calm ? 0 : Math.sin(game.time() * 4.4) * 0.09), 0.3)
    one.hands[0].set(-0.42, 0.98, 0.3)
    one.body.rotation.x = 0.08
  } }

  return {
    scene, places: patches, pokeables, words, ready: () => true,
    targets: pokeables, bin: etta, plan: TREE_HOUSE, colliders: [], blocks: (y) => TREE_HOUSE.blocks(y), far: 120,
    start: { x: 0.35, z: 4.15, yaw: 0.3, pitch: 0.34 }, arrive: { x: 0.35, z: 4.15, yaw: 0.3, pitch: 0.34 },
    door: { box: new THREE.Box3(V(HATCH.x - 0.6, -0.1, HATCH.z - 0.6), V(HATCH.x + 0.6, 0.16, HATCH.z + 0.6)), top: doorTop },
    chores: {
      ...game.choresFrom(patches),
      encore: { who: MR_SLASHER, find: encore.seek, middle: () => man.center.clone(), celebrate: encore.out },
    },
    voices: {},
    hello() {},
    nag: () => say(MR_SLASHER, 'nag'),
    leadsTo: () => leadsTo(PLACE, session().jobs()),
    wayTo,
    showAll() {
      Object.values(patches).forEach((patch) => patch.showAll())
      man.showAll()
      man.rope.visible = true
      concert.showAll()
      talk.showAll()
    },
    hideAgain() {
      man.jump()
      concert.hide()
      talk.hide()
    },
    leave() {
      climb.reset()
      encore.reset()
      concert.reset()
    },
    turned: () => encore.turned(),
    mutter: () => encore.mutter(),
    // Who hears it when he sings.
    listener: talk,
    mood: (who, kind) => encore.mood(who, kind) ?? (encore.busy ? null : talk.mood(who, kind) ?? (who === MR_SLASHER && kind === 'waiting' ? MR_SLASHER.nag : null)),
    // Only whoever is in the same cabin says that he's still waiting.
    earshot: (who) => (Object.keys(patches).some((id) => patches[id].who === who && cabinAt(middleOf(id)) === here()) ? who : MR_SLASHER),
    toDo: () => (problem(session().chosen())?.tasks ?? []).map(({ id }) => id).filter((id) => !patches[id] || session().has(id)),
    party: (task) => (problemWith(task)?.tasks ?? []).map(({ id }) => id),
    keeps: () => session().keep(),
    tomorrow: () => (say(MR_SLASHER, 'tomorrow'), screen.hint(words.tomorrow, 8)),
    urgent() {
      say(MR_SLASHER, 'firstThings')
      screen.hint(words.next.encore, 8)
      encore.seek()
    },
    picked(id) {
      seeking = 9
      if (!screen.talking) screen.say(MR_SLASHER, pickLine(problem(id)))
      screen.hint(words.next[next()] ?? words.pick, 13)
    },

    open(seed) {
      const { mess, grown: bigger, ...setup } = JOB.inside.open(seed)
      made = mess
      grown = bigger
      return {
        ...setup,
        show() {
          for (const id of Object.keys(patches)) {
            if (session().has(id)) soil(id)
            else patches[id].clear()
          }
          climb.reset()
          later = []
          ;[leaving, seeking, fuming, chatted, cooled, waving, turned, since] = [false, 0, 0, 0, false, 0, 0, 9]
          jury.birds.forEach((bird) => bird.hush())
          etta.jump('net')
          concert.show()
          man.life.settle(staying() ?? ['rock', 'tea', 'story', 'sorry', 'bake', 'comb', 'ting'][session().day() % 7])
          man.jump()
          encore.show()
        },
      }
    },
    arrived() {
      if (screen.talking) return
      if (game.firstTime('treehouse welcome')) {
        waving = 60
        screen.converse([() => 0.8, ...MR_SLASHER.tour.map((text) => line(text))], {
          onEnd() {
            waving = 0
            man.life.settle('sorry')
            man.put(edge.at, edge.yaw)
            man.life.at.y = edge.at.y
            screen.hint('Walk up to a <b>rope</b> and hold <kbd>W</kbd> to climb. Every room has a problem: <kbd>Tab</kbd> picks one. Down is easy', 15)
          },
        })
        return
      }
      if (talk.boils && !encore.urgent && !concert.invited()) {
        const { over } = session().friend(JOB.id).upset
        screen.say(MR_SLASHER, over === 'words' ? MR_SLASHER.boiling[0] : over)
        screen.hint('His hair is standing UP, and it is not even your fault. Find him and press <kbd>E</kbd> to calm him down, or just get to work', 14)
        fuming = 14
        return
      }
      if (concert.invited()) return (screen.say(MR_SLASHER, concert.still), concert.invite())
      if (encore.urgent) return (say(MR_SLASHER, 'calls'), screen.hint(words.next.encore, 12))
      if (talk.close) return (say(MR_SLASHER, 'closer'), invite())
      if (!stillOpen().length) return say(MR_SLASHER, 'perfect')
      if (session().doneForToday()) return this.tomorrow()
      say(MR_SLASHER, again() ? 'morningAgain' : session().friend(JOB.id)?.best === 'yes' ? 'greets' : 'homeMorning')
      screen.hint(session().chosen() ? words.next[next()] : words.pick, 14)
      if (session().chosen()) seeking = 9
    },
    mayMess() {
      screen.hint('He makes enough of a mess by standing still. Go down to the yard for that', 5)
      return false
    },
    messAgain() {},
    notYet() {},
    crossedOff(id) {
      if (!MR_SLASHER.done[id]) return
      screen.add(MR_SLASHER, MR_SLASHER.done[id][0])
      body.kick(4)
    },
    paid() {},
    solved(id) {
      const { solved, solvedLate = solved } = problem(id)
      const lines = session().emergency(id)?.turned ? solvedLate : solved
      if (session().celebrated(JOB.id)) return this.thank(MR_SLASHER.solvedAgain[repeats++ % MR_SLASHER.solvedAgain.length])
      this.thank([...lines, ...(stillOpen().length ? [MR_SLASHER.enough] : concert.news)])
    },
    calmed: () => (cooled = true),
    // Whatever he says when something's done, with the pay somewhere in the middle. He brings it himself.
    thank(steps) {
      const comes = () => {
        const cabin = here()
        return cabin === 'net' || man.cabin === cabin || encore.busy ? 0.6 : man.comesTo(COMES[cabin]) * 0.86
      }
      const pay = () => {
        sound.register()
        body.kick(3)
        return game.payUp(handsOver())
      }
      const all = steps.map((step) => (step === 'pay' ? pay : line(step)))
      all.splice(steps.indexOf('pay') + 2, 0, ...talk.asking('paid'))
      if (cooled) all.unshift(line(MR_SLASHER.cooled[0]))
      cooled = false
      screen.converse([() => 0.7, comes, ...all], {
        now: false,
        onEnd() {
          if (concert.invited()) return concert.invite()
          leaving = true
          if (talk.boils) return whatNow(true)
          if (talk.close) return invite()
          screen.hint(words.allDone, 14)
        },
      })
    },

    // --- Going up, and going down ---
    get riding() { return climbs() },
    honk: () => climb.on && say(ROPES[climb.on.id], 'poked'),
    leap() {
      if (!climb.leap()) return false
      clean.toss(1.9)
      return 'hop'
    },
    ride(dt, { push, calm }) {
      if (!dt && !climb.on) return null
      if (dt) {
        const line = climb.on
        const news = climb.update(dt, { push: concert.busy ? 0 : push, body: clean.body, yaw: clean.look.yaw })
        if (news === 'grabs') {
          sound.creak()
          grips(climb.on, true)
        }
        if (news === 'rung' && Math.floor(climb.reach) % 2) climb.on.id === 'den' ? sound.tick() : sound.footstep()
        if (news === 'top') (sound.fwump(), (leaving = false), etta.swallow())
        if (!climb.at) return null
        if (climb.on || line) grips(climb.on ?? line, false, dt)
      }
      const { x, y, z } = climb.at
      sitting.at.set(x, y, z)
      sitting.lean = calm ? 0 : Math.sin(climb.reach * Math.PI) * 0.02
      return sitting
    },
    // Says whether that was the net. eager: he's holding the space bar.
    falls(fell, eager) {
      const spun = turned
      turned = 0
      if (here() !== 'net') return false
      net.catch(clean.body, fell)
      fell > 0.4 ? sound.boing() : sound.thud(0.1)
      if (fell > LOW) {
        if (!world.calm) particles.fluff(clean.body.clone().setY(0.2), V(0, 1.4, 0), Math.round(8 + fell * 5))
        if (since > 3.6 && !concert.busy) judge(fell, spun)
        else if (++caught % 3 === 0 && !screen.busy && !concert.busy) say(ANNETTE, 'caught', false)
      }
      const up = world.calm ? 0 : rebound(fell, eager && !concert.busy)
      if (up) clean.toss(Math.sqrt(2 * PULL * up))
      return true
    },

    // far: how far he can see before there's a wall.
    hand(ray, far) {
      const hot = encore.hand(ray, far) ?? concert.hand(ray)
      if (hot) return hot
      if (screen.talking) return { words: 'go on', run: screen.hurry }
      if (climbs()) return null
      const nook = nooks.at(ray, far)
      if (nook) return nook
      if (!encore.busy && !concert.busy && inReach(ray, { center: man.center, radius: 0.62 }, Math.min(3, far + 0.2))) return { words: `talk to ${MR_SLASHER.name}`, run: chat }
      return null
    },
    belongs: () => false,
    tossed() {},
    landed() {},
    tired: () => false,
    eating: false,
    snackSpot: () => null,
    jolt: () => body.kick(2),
    guide() {
      if (screen.talking) return null
      const hot = encore.guide() ?? concert.guide()
      if (hot || encore.urgent) return hot
      if (fuming > 0 && (talk.boils || talk.close)) return man.center.clone().setY(body.position.y + 2.6)
      if (leaving) {
        if (Math.hypot(clean.body.x - HATCH.x, clean.body.z - HATCH.z) < 1.1 && here() === 'net') leaving = false
        return doorTop
      }
      const task = next()
      if (seeking <= 0 || !task) return null
      const spot = middleOf(task)
      return cabinAt(spot) === here() ? null : spot
    },
    seek: () => (seeking = 8),

    update(dt, { calm, helper, lookAt, mouth, stuffed, time: t }) {
      sound.mood(concert.dark > 0.05 ? 'party' : encore.loud ? 'encore' : 'slasher')
      seeking = Math.max(0, seeking - dt)
      fuming = Math.max(0, fuming - dt)
      chatted = Math.max(0, chatted - dt)
      since += dt
      for (const each of later) if ((each[0] -= dt) <= 0) each[1]()
      later = later.filter(([left]) => left > 0)
      // How far he has turned around on the way down.
      const { yaw } = clean.look
      if (!clean.grounded && !climbs()) turned += Math.atan2(Math.sin(yaw - looked), Math.cos(yaw - looked))
      looked = yaw
      const room = here()
      if (concert.busy && climbs()) climb.leap()
      household.talk(mouth.speaker, mouth.open)
      household.update(dt, t, world)
      rooms.update(dt, t, { calm })
      dusk.update(t, calm)
      encore.update(dt, t)
      concert.update(dt, t)
      nooks.update(dt, ({ center }) => cabinAt(center) === room)

      const near = man.cabin === room
      const greets = waving > 0
      const talks = screen.talking && mouth.speaker === MR_SLASHER
      const news = man.update(dt, t, {
        loud: near, world, mouth, visitor: clean.body, stay: staying(),
        fury: figure.heat,
        held: !greets && (chatted > 0 || talks || talk.listening || talk.spotted.staring || (fuming > 0 && (talk.boils || talk.close))),
        pinned: encore.pinned ?? concert.pinned ?? (greets ? edge : null),
      })
      rooms.sat = man.doing === 'rock' && !man.flying
      // Somebody always has something to say about what he does.
      for (const { type, habit } of news) if (type === 'starts' && near && !screen.busy && !encore.busy && ANSWERS[habit]) later.push([5, () => !screen.busy && man.doing === habit && say(...ANSWERS[habit], false)])
      for (const { type, habit } of news) if (type === 'meets' && !screen.busy && !encore.busy && game.free()) say(MR_SLASHER, man.life.arrived && MR_SLASHER[habit] ? habit : 'hello', false)
      figure.heat = ease(figure.heat, figure.boiling ? 1 : 0, 2, dt)
      body.bristle(figure.heat)

      etta.talking = mouth.speaker === etta.who ? mouth.open : 0
      etta.update(dt, t, { calm, lookAt, hungry: stuffed && helper === etta, cabin: room, sound })
      net.update(dt, { body: clean.body, stands: room === 'net' && clean.grounded && !climbs(), calm })
      // What there is to say about a cabin, the first time he's in it.
      if (room !== 'net' && !screen.busy && !encore.busy && !greets && clean.grounded && game.free()) game.once(MR_SLASHER, room)
      talk.update(dt, { calm, seen: true, cold: greets || encore.busy || encore.urgent || concert.busy || man.flying, free: !concert.invited() })
    },
    parts: { man, rooms, net, jury, etta, climb, encore, concert, talk, household, patches, soil, chat, judge, here },
  }
}
