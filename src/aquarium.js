// Inside Mr. Floorunder's: four rooms full of water, three guests who never left, and somebody flat who is glad you came. And worried.
import * as THREE from 'three'
import { AQUARIUM, ENTRY, HATCH, LAMP, TUB } from './aquariumhouse.js'
import { ENID, OCTAVIA_AT_HOME, REMY_AT_HOME } from './aquariumlines.js'
import { FLOORUNDER } from './flounderlines.js'
import { JOBS } from './jobs.js'
import { LIMBO } from './flounderhome.js'
import { createAquariumBathroom } from './aquariumbathroom.js'
import { createAquariumBedroom } from './aquariumbedroom.js'
import { createAquariumGuests } from './aquariumguests.js'
import { createAquariumKitchen } from './aquariumkitchen.js'
import { createAquariumParlor } from './aquariumparlor.js'
import { createFlounder } from './flounder.js'
import { createFlounderDay } from './flounderday.js'
import { createInterior } from './interior.js'
import { createLimbo } from './flounderlimbo.js'
import { createPatch } from './patch.js'
import { createPuffUp } from './flounderpuff.js'
import { createSlideLesson } from './slidelesson.js'
import { createSmallTalk } from './smalltalk.js'
import { createWater } from './swim.js'
import { TROUBLE } from './floundertrouble.js'
import { group } from './look.js'
import { createSnooze } from './snooze.js'
import { leadsTo } from './homes.js'
import { ripple } from './aquariumlook.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const JOB = JOBS.floorunder
const { place: PLACE } = JOB.inside
const LEAK = 'his bathroom'
const TEAL = 0x1c8f94

export function createAquariumPlace(game) {
  const { clean, particles, screen, sound, say, session, world } = game
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(TEAL)
  scene.fog = new THREE.Fog(TEAL, 3.2, 19)
  const roots = Object.fromEntries(Object.keys(AQUARIUM.rooms).map((name) => [name, group()]))
  const patches = {}
  const rooms = {
    parlor: createAquariumParlor(roots.parlor, { flakes: () => patches.flakes }),
    kitchen: createAquariumKitchen(roots.kitchen),
    bedroom: createAquariumBedroom(roots.bedroom, { out: () => patches.sand }),
    bathroom: createAquariumBathroom(roots.bathroom),
  }
  const lit = {
    parlor: [0xffd9ec, LAMP.x, LAMP.y - 0.5, LAMP.z], kitchen: [0xffe2a8, 6.2, 2.7, 2.2],
    bedroom: [0xd9c9ff, -1, 2.6, -2.6], bathroom: [0xd8fff4, 3.6, 2.5, -2.6],
  }
  const party = new THREE.Color()
  const usual = new THREE.Color()
  function tune(lamp, dt, stays) {
    const dark = lamp.room === 'parlor' ? limbo.dark : 0
    if (dark || lamp.party) {
      lamp.light.color.lerp(usual.set(lit.parlor[0]).lerp(limbo.tint(party), dark * 0.8), dark ? 1 - Math.exp(-5 * dt) : 1)
      lamp.party = dark > 0
    }
    return stays ? 4 * (1 - 0.35 * dark) : 0
  }
  const inside = createInterior(game, {
    scene, house: AQUARIUM, roots, rooms, looks: {}, lit, tune,
    sky: [0xd6fff6, 0x57b8b4, 2.35], night: { sun: 0x8fd0ff, above: 0x8fc4ff, below: 0x3f6fae, air: 0x12406e, shines: 0.4 },
    sun: { toward: V(-0.22, -0.92, -0.32).normalize(), wide: 9, tall: 7, at: (room) => (room === 'kitchen' ? [6, 1, 2.4] : room === 'bedroom' ? [-1.2, 1, -2.6] : room === 'bathroom' ? [3.9, 1, -2.6] : [0, 1, 2.6]) },
  })
  const { here } = inside

  const messes = Object.fromEntries(JOB.problems.flatMap(({ id: problem, patches: each }) => each.map((mess) => [mess.id, { ...mess, problem }])))
  for (const { room, patches: each } of JOB.problems) for (const mess of each) {
    const patch = (patches[mess.id] = createPatch({ ...mess, ...TROUBLE[mess.id](), leans: 0.4 }))
    patch.onCrumb = game.crumb
    roots[room].add(patch.root)
  }
  let made = {} // what each mess looks like. grown: after an emergency that got as big as it gets
  const soil = (id) => {
    const big = session().emergency(messes[id].problem)?.grew
    patches[id].soil(session().dirtPicture(id), (big && made.grown[id]) || made.mess[id], session().cleanliness(id) === 1)
  }

  const { enid } = rooms.parlor
  const fish = createFlounder()
  scene.add(fish.root) // he ends up anywhere
  const day = createFlounderDay(fish, { world, use: { iron: ironing(), watering: watering(), sand: { update: () => Math.random() < 0.004 && rooms.bedroom.nudge() }, bath: bathing() } })
  const guests = createAquariumGuests(game, { rooms, here: () => here(), quiet: () => limbo.busy })
  const puff = createPuffUp(game, { id: LEAK, scene, fish, day, bathroom: rooms.bathroom, here: () => here(), soil })
  const limbo = createLimbo(game, { house: JOB.id, count: JOB.problems.length + 1, root: roots.parlor, fish, day, guests, here: () => here(), dancers: [() => enid.bop()], onTaken: () => (leaving = true) })

  const body = {
    get center() { return fish.center.clone() },
    get radius() { return 0.5 * (1 + fish.puff) },
    get yaw() { return fish.at.yaw },
    heat: 0,
    boiling: false,
    lid: (out) => out.copy(fish.center).setY(fish.center.y + 0.42),
    bump(hard) { hard > 0 ? fish.poke() : fish.scare() },
  }
  const handsOver = () => inside.wayTo(fish.center.clone().add(V(0, -0.1, 0)))
  const lesson = createSlideLesson(game, { id: JOB.id, fish, day, scene, here: () => here() })
  const talk = createSmallTalk(game, { id: JOB.id, who: FLOORUNDER, body, scene, out: handsOver, best: lesson.steps })

  const target = {
    who: FLOORUNDER, get center() { return fish.center }, get radius() { return fish.puff > 0.02 ? fish.wide : 0.46 }, get top() { return fish.center.y + 0.6 },
    get gone() { return puff.drags },
    react() { fish.poke(); sound.squelch() },
  }
  const pokeables = [...inside.pokeables, enid, target, limbo.pokeable]
  // The bed only talks for itself while it's in the bed.
  const problem = (id) => JOB.problems.find((each) => each.id === id)
  const problemWith = (task) => JOB.problems.find(({ tasks }) => tasks.some(({ id }) => id === task))
  const again = () => session().trouble(JOB.id)
  const pickLine = ({ id, pick, picks }) => (again()?.problem === id ? picks[(again().round - 1) % picks.length] : pick)
  const stillOpen = () => session().problems(JOB.id).filter(({ solved }) => !solved)
  const nextOf = (lines) => lines[session().doneToday() % lines.length]
  const nextTask = () => problem(session().chosen())?.tasks.find(({ id }) => session().cleanliness(id) < 1)?.id
  const middleOf = (id) => (patches[id] ? patches[id].toWorld([patches[id].size.width / 2, patches[id].size.height / 2], 0.25) : fish.center.clone())
  const line = (text, speaker = FLOORUNDER) => ({ speaker, text })

  const dozes = () => session().asleep(JOB.id) && game.toldBefore('first dive')
  const snooze = createSnooze()
  scene.add(snooze.root)
  let breath = 0 // seconds until he snores again
  let repeats = 0
  let cooled = false // whether his good work just calmed him down
  let leaving = false
  let seeking = 0 // seconds left of pointing at what's still dirty
  let fuming = 0 // and of pointing at him
  let chatted = 0 // seconds he still stays put
  let scold = 0
  let time = 0

  // --- What he does with his things ---
  function ironing() {
    const { iron, ironAt } = rooms.kitchen
    return {
      update(dt, t, { calm }) {
        // Slowly, all the way down himself, and back.
        const k = calm ? 0.5 : 0.5 + 0.5 * Math.sin(t * 0.9)
        iron.position.set(fish.at.x + (calm ? 0 : Math.sin(t * 3.1) * 0.1), fish.at.y + 0.19, fish.at.z - 0.05 + (k - 0.5) * 0.7)
        iron.rotation.y = calm ? 0 : Math.cos(t * 0.9) > 0 ? 0 : 0.25
        fish.at.y -= 0.02 * (1 - Math.abs(k - 0.5))
        if (Math.random() < dt * (calm ? 2 : 9)) rooms.kitchen.bubbles.burst(iron.position, 1, 0.02)
      },
      stop: () => (iron.position.copy(ironAt), (iron.rotation.y = 0)),
    }
  }
  function watering() {
    const { pourer, pourerAt } = rooms.kitchen
    return {
      update(dt, t, { calm }) {
        const tilt = calm ? 0.5 : 0.5 + 0.25 * Math.sin(t * 1.3)
        pourer.position.set(4.42, 1.36 + (calm ? 0 : Math.sin(t * 1.3) * 0.03), 0.78)
        pourer.rotation.set(0, 2.2, tilt) // the wrong way up, so the air falls out
        if (Math.random() < dt * (calm ? 3 : 12)) rooms.kitchen.bubbles.burst(V(4.24, 1.36, 0.56), 1, 0.022)
      },
      stop() {
        pourer.position.copy(pourerAt)
        pourer.rotation.set(0, 0, 0)
      },
    }
  }
  function bathing() {
    return {
      update(dt) {
        fish.wriggling = 0.12
        if (Math.random() < dt * 0.5) rooms.bathroom.bubbles.burst(V(TUB.x, 2.5, TUB.z), 2)
      },
    }
  }

  // --- Talking ---
  function whatNow(boiling) {
    if (boiling) return screen.hint('Uh-oh. He is BOILING, and he is already wet. Your pay is safe, but there are no extras until he cools down. Talk to him again', 11)
    if (!session().chosen()) return screen.hint(words.allDone, 9)
    if (nextTask()) screen.hint(words.next[nextTask()], 9)
  }
  function invite() {
    screen.hint('Mr. Floorunder has something for his <b>best friend</b>. Follow the arrow to him in the parlor and press <kbd>E</kbd>', 16)
    fuming = 40
  }
  function chat() {
    if (screen.talking) return screen.hurry()
    if (puff.busy || limbo.busy) return
    fish.poke()
    chatted = 4
    if (limbo.invited()) return (screen.say(FLOORUNDER, LIMBO.still), limbo.invite())
    if (talk.close && here() !== 'parlor') return (say(FLOORUNDER, 'closer'), invite())
    if (talk.start(whatNow)) return
    if (!stillOpen().length) return say(FLOORUNDER, session().celebrated(JOB.id) ? 'perfect' : 'nothingLeft')
    const chosen = problem(session().chosen())
    screen.say(FLOORUNDER, chosen ? pickLine(chosen) : again() ? FLOORUNDER.morningAgain[1] : FLOORUNDER.homeMorning[2])
    screen.hint(words.next[nextTask()] ?? words.pick, 9)
    if (chosen) seeking = 8
  }

  const each = (tell) => Object.fromEntries(JOB.problems.flatMap(({ patches: list }) => list.map((mess) => [mess.id, tell(mess)])))
  const tasks = (kind) => Object.fromEntries(JOB.problems.flatMap(({ tasks: list }) => list.filter((task) => task[kind]).map((task) => [task.id, task[kind]])))
  const words = {
    fresh: { title: "Inside Mr. Floorunder's", blurb: '', go: 'Dive in' },
    dirty: 'Mr. Floorunder is worried about the walls. And the ceiling. And you.',
    get spotless() { return stillOpen().length ? 'Nothing is dripping. Down here, that is hard to check.' : 'Everything is perfect. He is very worried about that.' },
    rightTool: each(({ mess }) => ({ crumbs: 'That needs the vacuum. Press <kbd>3</kbd>', grime: 'Water, in the water! Press <kbd>5</kbd>', dust: 'That needs the rag. Press <kbd>1</kbd>. If it is sticky, spray it first, and let the soap scrub' })[mess]),
    next: {
      ...each(({ next }) => next),
      ...tasks('next'),
      get puff() { return puff.busy ? problem(LEAK).tasks[0].next : problem(LEAK).tasks[0].before },
    },
    legend: {
      ...each(({ mess }) => ({ crumbs: '<b style="color:#ffd21f">Yellow</b>: vacuum.', grime: '<b style="color:#4df2ff">Blue</b>: power washer.', dust: '<b style="color:#4df2ff">Blue</b>: rag. <b style="color:#ff7db0">Pink</b>: spray, then rag.' })[mess]),
      ...tasks('legend'),
    },
    pick: 'Something is wrong in every room. Press <kbd>Tab</kbd> to pick one, or just start cleaning',
    get nothing() { return !stillOpen().length ? 'Nothing left to find. The whole tank is spotless.' : words.pick },
    get allDone() {
      if (limbo.invited()) return limbo.words.invited
      if (session().treasure(JOB.id) === 'open') return limbo.words.opened
      if (!stillOpen().length) return 'Everything is perfect! Follow the arrow to the red hatch, and get some air'
      return words.pick
    },
    full: {
      rag: 'Your rag is FILTHY. Hold still for a moment: down here, it rinses itself',
      vacuum: 'The vacuum is STUFFED. Click on <b>Enid Mone</b>, the pink one in the corner of the parlor. She eats ANYTHING',
      duster: 'The duster is all cobweb. Click on <b>Enid Mone</b>, in the parlor. She eats ANYTHING',
    },
    takeRag: 'Your rag is still in the wash. There are clean ones in every other house',
    binFull: '',
    goes: {},
    basket: 'Enid Mone',
    meet: '',
    wayOut: 'Swim out through the red hatch',
  }

  return {
    scene, places: patches, pokeables, words, sleepers: [FLOORUNDER], dozes, ready: () => true,
    targets: pokeables,
    water: createWater(AQUARIUM),
    bin: enid,
    plan: AQUARIUM,
    far: 40,
    start: { ...ENTRY, yaw: 0.35, pitch: -0.04 },
    arrive: { ...ENTRY, yaw: 0.35, pitch: -0.04 },
    door: { box: new THREE.Box3(V(HATCH.x - 0.75, HATCH.y - 0.75, HATCH.z - 0.4), V(HATCH.x + 0.75, HATCH.y + 0.75, HATCH.z + 0.1)), top: V(HATCH.x, 2.15, HATCH.z - 0.35) },
    blocks: (y) => AQUARIUM.blocks(y),
    chores: {
      ...game.choresFrom(patches),
      puff: { who: FLOORUNDER, find: puff.seek, middle: () => fish.center.clone(), celebrate: puff.out },
    },
    voices: { octavia: OCTAVIA_AT_HOME, remy: REMY_AT_HOME, him: FLOORUNDER },
    hello() {},
    nag() {},
    leadsTo: () => leadsTo(PLACE, session().jobs()),
    sees: inside.sees,
    showAll() {
      inside.showAll()
      Object.values(patches).forEach((patch) => patch.showAll())
      puff.showAll()
      limbo.showAll()
      lesson.showAll()
      talk.showAll()
    },
    hideAgain() {
      puff.hide()
      limbo.hide()
      lesson.hide()
      talk.hide()
      if (!puff.busy) day.settle(day.doing)
    },
    wayTo: inside.wayTo,
    get armful() { return puff.armful },
    leave() {
      puff.reset()
      limbo.reset()
      lesson.reset()
    },
    turned: () => puff.turned(),
    // Who hears it when he sings.
    listener: talk,
    mood: (who, kind) => puff.mood(who, kind) ?? (puff.busy ? null : talk.mood(who, kind)),
    mutter: () => puff.mutter(),
    earshot: (who) => (Object.values(patches).some((patch) => patch.who === who && patch.root.parent === roots[here()]) ? who : day.room() === here() ? FLOORUNDER : who),
    toDo: () => (problem(session().chosen())?.tasks ?? []).map(({ id }) => id).filter((id) => !patches[id] || session().has(id)),
    party: (task) => (problemWith(task)?.tasks ?? []).map(({ id }) => id),
    keeps: () => session().keep(),
    urgent() {
      say(FLOORUNDER, 'firstThings')
      screen.hint(words.next.puff, 8)
      puff.seek()
    },
    picked(id) {
      seeking = 9
      if (!screen.talking) screen.say(FLOORUNDER, pickLine(problem(id)))
      screen.hint(words.next[nextTask()] ?? words.pick, 13)
    },

    open(seed) {
      const { mess, grown, ...setup } = JOB.inside.open(seed)
      made = { mess, grown }
      return {
        ...setup,
        show() {
          for (const id of Object.keys(patches)) {
            if (session().has(id)) soil(id)
            else patches[id].clear()
          }
          rooms.bedroom.settle()
          ;[leaving, seeking, fuming, chatted, scold] = [false, 0, 0, 0, 0]
          limbo.show()
          guests.show()
          day.settle(limbo.stay ?? (dozes() ? 'sand' : talk.close ? 'telly' : undefined))
          puff.show()
        },
      }
    },
    arrived() {
      if (screen.talking) return
      if (talk.boils && !puff.urgent && !limbo.invited()) {
        const { over } = session().friend(JOB.id).upset
        screen.say(FLOORUNDER, over === 'words' ? FLOORUNDER.boiling[0] : over)
        screen.hint('He is BOILING, and it is not even your fault. Find him and press <kbd>E</kbd> to calm him down, or just get to work', 14)
        fuming = 14
        return
      }
      if (limbo.invited()) return (screen.say(FLOORUNDER, LIMBO.still), limbo.invite())
      if (talk.close) return (say(FLOORUNDER, 'closer'), invite())
      if (game.firstTime('first dive')) {
        for (const text of FLOORUNDER.welcome) screen.add(FLOORUNDER, text)
        return screen.hint('You can SWIM! You go wherever you look. <kbd>Space</kbd> takes you up, and <kbd>C</kbd> takes you down', 14)
      }
      if (!stillOpen().length) return say(FLOORUNDER, 'perfect')
      say(FLOORUNDER, again() ? 'morningAgain' : session().doneToday() ? 'more' : session().friend(JOB.id)?.best === 'yes' ? 'greets' : 'homeMorning')
      screen.hint(words.next[nextTask()] ?? words.pick, 14)
      if (session().chosen()) seeking = 9
    },
    mayMess() {
      screen.hint('Mr. Floorunder can make a mess all by himself, thank you', 5)
      return false
    },
    messAgain() {},
    notYet() {},

    hand(ray, far) {
      const hot = puff.hand(ray) ?? limbo.hand(ray)
      if (hot) return hot
      const talking = !puff.busy && !limbo.busy && inside.inReach(ray, target, Math.min(2.6, far))
      const nook = !talking && !screen.talking && inside.nookAt(ray, far)
      if (nook) return nook
      return talking ? { words: lesson.busy ? '' : screen.talking ? 'go on' : `talk to ${FLOORUNDER.name}`, run: chat } : null
    },
    belongs: () => false,
    tossed() {},
    landed() {},
    crossedOff(id) {
      if (FLOORUNDER.doneAtHome[id]) screen.add(FLOORUNDER, FLOORUNDER.doneAtHome[id][0])
    },
    paid() {},
    solved(id) {
      const { solved, solvedLate = solved } = problem(id)
      const lines = session().emergency(id)?.turned ? solvedLate : solved
      if (session().celebrated(JOB.id)) return this.thank(FLOORUNDER.solvedAgain[repeats++ % FLOORUNDER.solvedAgain.length])
      this.thank([...lines, ...(stillOpen().length ? [nextOf(FLOORUNDER.more)] : LIMBO.news)])
    },
    calmed: () => (cooled = true),
    thank(steps) {
      const pay = () => {
        sound.register()
        fish.poke()
        return game.payUp(handsOver())
      }
      const all = steps.map((step) => (step === 'pay' ? pay : line(step)))
      all.splice(steps.indexOf('pay') + 2, 0, ...talk.asking('paid'))
      if (cooled) all.unshift(line(FLOORUNDER.cooled[0]))
      cooled = false
      screen.converse([() => 0.8, ...all], {
        now: false,
        onEnd() {
          if (limbo.invited()) return limbo.invite()
          leaving = !stillOpen().length
          if (talk.boils) return whatNow(true)
          if (talk.close) return invite()
          screen.hint(words.allDone, 14)
        },
      })
    },
    tired: () => false,
    eating: false,
    snackSpot: () => null,
    jolt() {},
    guide() {
      if (Math.hypot(clean.body.x - HATCH.x, clean.body.z - HATCH.z) < 1.6) leaving = false
      if (screen.talking) return null
      if (fuming > 0 && (talk.boils || talk.close)) return fish.center.clone().add(V(0, 0.7, 0))
      const hot = puff.guide() ?? limbo.guide()
      if (hot || puff.urgent) return hot
      if (seeking > 0 && nextTask()) {
        const spot = middleOf(nextTask())
        return AQUARIUM.roomAt(spot.x, spot.z, spot.y) === here() ? null : spot
      }
      return leaving ? this.door.top : null
    },
    seek: () => (seeking = 8),

    update(dt, { calm, helper, lookAt, mouth, stuffed, time: t }) {
      time = t
      sound.mood(limbo.dark > 0.1 ? 'party' : 'aquarium')
      ripple(dt, calm)
      const room = here()
      seeking = Math.max(0, seeking - dt)
      fuming = Math.max(0, fuming - dt)
      chatted = Math.max(0, chatted - dt)
      const drawn = inside.look(dt, { mouth, time: t })
      if (!puff.busy && !limbo.busy && !lesson.busy) {
        const news = day.update(dt, {
          visitor: clean.body.clone().setY(clean.body.y + 0.36), calm,
          held: screen.talking || chatted > 0 || talk.listening || talk.spotted.staring || (talk.boils && fuming > 0),
          stay: puff.stay ?? limbo.stay ?? (dozes() ? 'sand' : talk.close ? 'telly' : undefined), avoid: puff.avoid(), asleep: dozes(),
        })
        if (news && !screen.busy) say(FLOORUNDER, day.doing === 'leak' ? 'poked' : day.doing, false)
      }
      puff.update(dt, t, { drawn })
      limbo.update(dt, t, { mouth, drawn })
      lesson.update(dt, t, { calm })
      guests.update(dt, t, { drawn })
      // Hot water rises. So does he.
      body.heat += ((body.boiling ? 1 : 0) - body.heat) * (1 - Math.exp(-2 * dt))
      if (body.heat > 0.4 && !puff.busy && !limbo.busy) fish.wear('panic')
      fish.root.visible = drawn.includes(day.room()) || puff.drags || (puff.busy && drawn.includes('bathroom')) || (limbo.busy && drawn.includes('parlor'))
      fish.talking = mouth.speaker === FLOORUNDER ? mouth.open : 0
      fish.update(dt, { calm })
      const snoring = dozes() && day.there && fish.root.visible
      snooze.update(t, { at: fish.center.clone().setY(fish.center.y + 0.3), on: snoring, camera: world.camera })
      if (snoring && (breath -= dt) <= 0) {
        breath = 3
        if (day.room() === room) sound.snore({ loud: 0.6, pitch: 1.5 })
        if (!calm) particles.bubbles(fish.center.clone().setY(fish.center.y + 0.15), 3, 0.35)
      }
      inside.glow(dt, limbo.dark)
      scold -= dt
      if (clean.running && scold < 0 && !screen.busy && !puff.busy && day.room() === room) {
        scold = 60
        say(FLOORUNDER, 'running', false)
      }
      if (FLOORUNDER[room] && !screen.busy && !puff.busy && !limbo.busy && game.toldBefore('first dive')) game.once(FLOORUNDER, room)
      enid.talking = mouth.speaker === ENID ? mouth.open : 0
      enid.update(dt, t, { calm, lookAt, hungry: stuffed && helper === enid, onBurp: () => screen.busy || say(ENID, 'burped', false) })
      talk.update(dt, { calm, seen: fish.root.visible && day.room() === room, cold: puff.busy || puff.urgent || limbo.busy || lesson.busy, free: !limbo.invited() && !dozes() })
      if (Math.random() < dt * (calm ? 0.4 : 1.1 + clean.speed * 1.6)) particles.bubbles(clean.body.clone().add(V((Math.random() - 0.5) * 0.7, 0.12, (Math.random() - 0.5) * 0.7)), 1, 0.35)
    },
    parts: { rooms, roots, inside, fish, day, guests, puff, limbo, lesson, talk, enid, patches, body, get time() { return time } },
  }
}
