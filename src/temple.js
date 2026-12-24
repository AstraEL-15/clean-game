// Auntie Septic's temple: a job that came by mail, a gong that takes your weight away, a hen with a secret, and four more doors.
import * as THREE from 'three'
import { AUNTIE_SEPTIC } from './septiclines.js'
import { GONGRAD, HENNIFER, RAFFERTY, RUNNER as RUG_WHO, TABLET as STONE_WHO, WATT as WATT_WHO, WELLINGTON } from './templelines.js'
import { ADOORA, MATADOOR, SALVADOOR, THEODOOR } from './templeroomlines.js'
import { FRONT, GONG, HALL, NEST, RUNNER, TABLET, TEMPLE, TOWER, WEBS } from './templehouse.js'
import { CLEAN } from './story.js'
import { JOBS } from './jobs.js'
import { GOLD, RED, V } from './templelook.js'
import { HICCUPS } from './septicproblems.js'
import { TROUBLE } from './septictrouble.js'
import { UPLIFTING } from './septichome.js'
import { createBlessingLesson } from './blessing.js'
import { SUN, createTempleHall } from './templehall.js'
import { createDishes } from './dishes.js'
import { createHiccups } from './septichics.js'
import { createInterior } from './interior.js'
import { createLaundry } from './laundry.js'
import { createPatch } from './patch.js'
import { glitterBits } from './starprints.js'
import { createSepticDay } from './septicday.js'
import { createSmallTalk } from './smalltalk.js'
import { createTempleBath } from './templebath.js'
import { createTempleGarden } from './templegarden.js'
import { createTempleKitchen } from './templekitchen.js'
import { createTempleTower } from './templetower.js'
import { createUplifting } from './septicparty.js'
import { createWellington } from './wellington.js'
import { ease, group } from './look.js'
import { leadsTo } from './homes.js'

const JOB = JOBS.septic
const DUSTER = JOB.hides
const each = (colors) => ({ hue }) => colors[hue % colors.length]
const litter = () => ({
  ash: [new THREE.IcosahedronGeometry(0.016, 0).scale(1, 0.55, 1).translate(0, 0.006, 0), 260, each([0x8d8594, 0xa8a0ae, 0x6f6878])],
  rice: [new THREE.CapsuleGeometry(0.006, 0.018, 3, 6).rotateZ(Math.PI / 2).translate(0, 0.006, 0), 110, each([0xfffdf2, 0xfff3d8])],
  feather: [new THREE.SphereGeometry(0.045, 10, 6).scale(1, 0.1, 0.34).translate(0, 0.01, 0), 60, each([0xffd44f, 0xfff4d6, 0xffe08a])],
})

export function createTemplePlace(game) {
  const { clean, particles, screen, sound, say, session, world } = game
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0xffdca6)
  scene.fog = new THREE.Fog(0xffd9a0, 11, 40)
  const roots = Object.fromEntries(Object.keys(TEMPLE.rooms).map((name) => [name, group()]))
  let ringing = null // what Gong-rad shouts about it, once he's done shaking
  const hall = createTempleHall(roots.hall, { world, clean, particles, sound, onRing: () => rung() })
  const well = createWellington(TEMPLE.basket, 2.35)
  roots.hall.add(well.root)
  const rooms = {
    hall,
    garden: createTempleGarden(roots.garden, { world, particles }),
    bath: createTempleBath(roots.bath, { world, particles }),
    kitchen: createTempleKitchen(roots.kitchen, { world, particles, sound }),
    tower: createTempleTower(roots.tower, { world, clean, particles, sound }),
  }
  const looks = {
    garden: { who: ADOORA, paint: 0x7fc98a, panel: 0xb9e8b4, says: [[['INSIDE', 84], ['WIPE YOUR FEET', 50]], [['OUTSIDE', 80], ['WITH A LID ON', 52]]] },
    bath: { who: THEODOOR, paint: 0x5fc9d8, panel: 0xa9e8ef, says: [[['BATH', 90], ['SHOES OFF. EGO OFF.', 44]], [['MAIN HALL', 74], ['DRY OFF FIRST', 50]]] },
    kitchen: { who: MATADOOR, paint: 0xe8574a, panel: 0xff9a80, says: [[['MAIN HALL', 74], ['OLE!', 80]], [['KITCHEN', 80], ['CHARGE!', 70]]] },
    tower: { who: SALVADOOR, paint: 0x9a7be0, panel: 0xcbb8ff, says: [[['MAIN HALL', 74], ['YOU ARE DOWN', 54]], [['BELL TOWER', 70], ['100 STEPS. NONE BUILT.', 40]]] },
  }
  const inside = createInterior(game, {
    scene, house: TEMPLE, roots, rooms, looks,
    style: { frame: 0x9c5a30, top: RED, knob: GOLD, gloves: false },
    lit: { hall: [0xffcf8a, 0, 4.1, 0.6], bath: [0xfff4ea, 7.4, 2.5, 0.9], kitchen: [0xffc98a, -3.2, 2.35, -8.1], tower: [0xffd9a0, 3, 5.2, -8.2] },
    sky: [0xfff2dc, 0xd9925a, 2.05], night: { below: 0x8a5f8a, air: 0x33286a },
    sun: { toward: SUN, wide: 9, tall: 8, at: (room) => ({ garden: [-8, 1.5, 1], bath: [7.5, 1.5, 0.9], kitchen: [-3.4, 1.5, -8.3], tower: [3, 2, -8.2] })[room] ?? [0, 1.5, 0] },
    // One lamp for a hall this big: it's Master Watt, mostly.
    tune(lamp, dt, stays) {
      const big = lamp.room === 'hall'
      const tall = lamp.room === 'tower'
      lamp.light.distance = big ? 15 : tall ? 11 : 8
      lamp.light.decay = big || tall ? 1.1 : 1.6
      return !stays ? 0 : big ? (5 + hall.watt.bright * 11) * (1 - uplifting.dark) : { tower: 6, bath: 7.5 }[lamp.room] ?? 4.4
    },
  })
  const { here } = inside

  const patches = {
    tablet: createPatch({ who: STONE_WHO, size: { width: TABLET.width, height: TABLET.height }, at: [TABLET.x, TABLET.y, TABLET.z], faces: 0, giggle: 250 }),
    mat: createPatch({ who: RUG_WHO, size: { width: RUNNER.width, height: RUNNER.height }, at: [RUNNER.x, 0.01, RUNNER.z], faces: 'up', mess: 'crumbs', bits: { ...litter(), ...glitterBits() } }),
    rafters: createPatch({ who: RAFFERTY, size: { width: WEBS.width, height: WEBS.height }, at: [WEBS.x, WEBS.y, WEBS.z], faces: 'down', mess: 'cobwebs', leans: 0.7 }),
  }
  for (const patch of Object.values(patches)) roots.hall.add(patch.root)
  // And everything that goes wrong behind the doors.
  const messes = Object.fromEntries(JOB.problems.flatMap(({ id: problem, patches: list }) => list.map((mess) => [mess.id, { ...mess, problem }])))
  for (const { room, patches: list } of JOB.problems) for (const mess of list) {
    patches[mess.id] = createPatch({ leans: 0.4, ...mess, ...TROUBLE[mess.id]() })
    roots[room].add(patches[mess.id].root)
  }
  for (const patch of Object.values(patches)) patch.onCrumb = game.crumb
  let made = {}
  let grown = {} // what's left after hiccups that got as big as they get
  const soil = (id) => patches[id].soil(session().dirtPicture(id), session().ruined(id) ? made.glitter : (messes[id] && session().emergency(messes[id].problem)?.grew && grown[id]) || made[id], session().cleanliness(id) === 1)
  const wishes = createLaundry({ basket: { ...TEMPLE.basket, swallows: true }, bed: null }, game.bounced)
  scene.add(wishes.root)

  const auntie = createSepticDay({ world, particles, sound, toe: hall.watt.toe })
  scene.add(auntie.root)
  const dishes = createDishes(scene)

  const { body } = auntie
  const figure = {
    get center() { return auntie.center },
    get yaw() { return body.rotation.y },
    radius: 0.5, tall: 1.12, heat: 0, boiling: false,
    lid: (out) => out.copy(body.position).setY(body.position.y + 1.42),
    bump: (hard) => body.kick(hard * 1.6),
  }
  const handsOver = () => auntie.center.clone().add(V(0, 0.15, 0))
  const lesson = createBlessingLesson(game, { id: JOB.id, auntie, cast: (...what) => game.blessing.cast(...what), name: JOB.place })
  const talk = createSmallTalk(game, { id: JOB.id, who: AUNTIE_SEPTIC, body: figure, scene, out: () => inside.wayTo(handsOver()), best: lesson.steps })
  const hics = createHiccups(game, { auntie, kitchen: rooms.kitchen, here, soil, onJump: () => hall.gong.ring(true) })
  const uplifting = createUplifting(game, { house: JOB.id, hall, auntie, dishes, here, onTaken: () => (leaving = true) })
  const herself = {
    who: AUNTIE_SEPTIC, get center() { return auntie.center }, radius: 0.48, get top() { return auntie.top }, get gone() { return !auntie.root.visible },
    react(w) { body.kick(3); w.sound.glassy?.() ?? w.sound.pop() },
  }
  const guest = {
    get who() { return dishes.today.who }, get center() { return dishes.today.center }, radius: 0.42, get top() { return dishes.today.top }, get gone() { return !roots.hall.visible },
    react(w) { dishes.today.body.kick(3); w.sound.clink() },
  }
  const pokeables = [...inside.pokeables, well, herself, guest]

  const done = () => session().jobs()[JOB.id] === 'done'
  const dozes = () => session().asleep(JOB.id) && game.toldBefore('temple welcome')
  const light = () => clean.light.on
  const armed = () => session().tools().includes('duster')
  const found = () => session().specials().includes(DUSTER)
  const tasks = JOB.tasks.map(({ id }) => id)
  const first = () => tasks.find((id) => session().cleanliness(id) < 1)
  const problem = (id) => JOB.problems.find((one) => one.id === id)
  const problemWith = (task) => JOB.problems.find((one) => one.tasks.some(({ id }) => id === task))
  const next = () => problem(session().chosen())?.tasks.find(({ id }) => session().cleanliness(id) < 1)?.id ?? first()
  const spotless = () => !first()
  const again = () => session().trouble(JOB.id)
  const pickLine = ({ id, pick, picks }) => (again()?.problem === id ? picks[(again().round - 1) % picks.length] : pick)
  const stillOpen = () => (done() ? session().problems(JOB.id).filter(({ solved }) => !solved) : [])
  const nextOf = (lines) => lines[session().doneToday() % lines.length]
  // After his first job there, everything that's wrong behind the doors comes out.
  function shows() {
    for (const id of Object.keys(messes)) if (session().has(id)) soil(id)
    hics.show()
    sound.reveal()
    return 0.9
  }
  // Everything up there needs somebody who weighs nothing.
  const HIGH = ['rafters', 'balcony']
  const line = (text, speaker = AUNTIE_SEPTIC) => ({ speaker, text })

  let leaving = false
  let seeking = 0
  let fuming = 0
  let chatted = 0
  let cooled = false
  let waving = 0 // seconds she still stands at the door on his first visit
  let lost = 0 // seconds until the next golden feather
  let flights = 0
  let time = 0
  let repeats = 0

  // --- The gong ---
  const middle = hall.gong.middle
  function rung() {
    const on = clean.light.ring()
    sound.gong(on)
    if (on) clean.toss(1.7)
    particles.stars(middle.clone().add(V(-0.3, 0, 0)), 34, 1.4)
    for (let i = 0; i < 3; i++) particles.notes(middle, V(-0.8, 0.5, 0), 3)
    if (on) particles.fluff(clean.body.clone().setY(clean.body.y + 0.7), V(0, 0.9, 0), 26)
    hall.watt.react()
    ringing = { line: on ? 'light' : 'heavy', wait: 0.75 }
    if (on) {
      flights++
      screen.hint(flights < 3 ? 'You weigh NOTHING! <kbd>Space</kbd> to hop, and <kbd>Space</kbd> again in the air to flap. The clouds hold you' : 'Light as a sock! <kbd>Space</kbd> hops, <kbd>Space</kbd> again flaps', 12)
    } else screen.hint('Back on the ground. Ring him again whenever you want to go up', 5)
  }

  // --- What Hennifer is sitting on ---
  function hatch() {
    if (screen.talking) return
    clean.light.hover = true // nobody falls down in the middle of a miracle
    const speakers = { her: HENNIFER, clean: CLEAN }
    const act = () => {
      hall.hen.hatch()
      sound.bok()
      session().uncover(DUSTER)
      const from = V(NEST.x + 0.3, NEST.y + 0.45, NEST.z + 0.3)
      particles.stars(from, 60, 1.2)
      particles.fluff(from, V(0, 1.2, 0.5), 40)
      sound.finished()
      game.showTools()
      game.choose('duster')
      clean.cheer()
      game.save()
      return 1.5
    }
    screen.converse(HENNIFER.hatch.map((step) => (step === 'hatch' ? act : { speaker: speakers[step[0]], text: step[1] })), {
      onEnd() {
        clean.light.hover = false
        const spare = session().swap('duster')
        if (spare) session().swap('duster')
        screen.hint(`The <b>blessed duster</b>! It sweeps wide, it never gets full, and it is no work at all. ${spare ? 'Press <kbd>4</kbd> again to swap it with your own' : 'Hold click on the cobwebs, up in the rafters'}`, 16)
        seeking = 10
      },
    })
  }

  // --- Talking ---
  function whatNow(boiling) {
    if (boiling) return screen.hint('Uh-oh. Her cap is RATTLING. Your pay is safe, but there are no extras until she cools down. Talk to her again', 11)
    screen.hint(next() ? words.next[next()] : words.allDone, 10)
    if (next()) seeking = 9
  }
  function invite() {
    screen.hint('Auntie Septic has something for her <b>best friend</b>. Follow the arrow to her and press <kbd>E</kbd>', 16)
    fuming = 40
  }
  function chat() {
    if (screen.talking) return screen.hurry()
    if (hics.busy || uplifting.busy) return
    body.kick(2)
    chatted = 4
    if (uplifting.invited()) return (screen.say(AUNTIE_SEPTIC, UPLIFTING.still), uplifting.invite())
    if (talk.start(whatNow)) return
    if (!done()) {
      say(AUNTIE_SEPTIC, next() && AUNTIE_SEPTIC[auntie.doing] ? auntie.doing : 'hello')
      if (next()) whatNow()
      return
    }
    if (!stillOpen().length) return say(AUNTIE_SEPTIC, session().celebrated(JOB.id) ? 'perfect' : 'nothingLeft')
    const chosen = problem(session().chosen())
    screen.say(AUNTIE_SEPTIC, chosen ? pickLine(chosen) : again() ? AUNTIE_SEPTIC.morningAgain[1] : AUNTIE_SEPTIC.homeMorning[1])
    screen.hint(chosen ? words.next[next()] : words.pick, 10)
    if (chosen) seeking = 9
  }
  function chatWithGuest() {
    if (screen.talking) return screen.hurry()
    const { today } = dishes
    today.body.kick(2)
    chatted = 3
    sound.clink()
    say(today.who, today.clean ? 'clean' : today.who[today.doing] ? today.doing : 'poked')
  }

  const perMess = (tell) => Object.fromEntries(JOB.problems.flatMap(({ patches: list }) => list.map((mess) => [mess.id, tell(mess)])))
  const words = {
    fresh: { title: "Auntie Septic's temple", blurb: '', go: 'Go in' },
    dirty: 'The main hall is waiting. It is very good at waiting.',
    get spotless() { return !done() ? 'Everything is clean. Auntie Septic has something for you.' : stillOpen().length ? 'The hall shines. The other four rooms are working on it.' : 'Everything is perfect. Even the echo.' },
    rightTool: {
      ...perMess(({ mess }) => ({ crumbs: 'That needs the vacuum. Press <kbd>3</kbd>', grime: 'That needs the power washer. Press <kbd>5</kbd>', dust: 'That needs the rag. Press <kbd>1</kbd>. If it is sticky, spray it first with <kbd>2</kbd>' })[mess]),
      get balcony() { return light() ? 'That needs the duster. Press <kbd>4</kbd>' : 'Far too high. Ring <b>Gong-rad</b> in the main hall first' },
      tablet: 'That needs the rag. Press <kbd>1</kbd>. If it is sticky, spray it first with <kbd>2</kbd>',
      mat: 'That needs the vacuum. Press <kbd>3</kbd>',
      get rafters() { return armed() ? 'That needs the duster. Press <kbd>4</kbd>' : light() ? 'You need a feather duster. Golden FEATHERS keep falling off Master Watt. Go and see who is up there' : 'Far too high. Ring <b>Gong-rad</b> first: look at him and press <kbd>E</kbd>' },
    },
    next: {
      ...perMess((mess) => mess.next),
      get hics() { return hics.busy ? problem(HICCUPS).tasks[0].next : problem(HICCUPS).tasks[0].before },
      get balcony() {
        return light() ? 'Now up! Hop from cloud to cloud, all the way up the <b>bell tower</b>. Then press <kbd>4</kbd> and dust the ceiling' : 'Cobwebs, all the way at the top. First go back to the main hall and ring <b>Gong-rad</b> with <kbd>E</kbd>'
      },
      tablet: 'Wipe the big stone Tablet, right in front of Master Watt. <kbd>1</kbd> is the rag. Pink is candle wax: spray that first with <kbd>2</kbd>',
      mat: 'Vacuum the long red runner. Press <kbd>3</kbd>, then hold click',
      laundry: 'Pick up the crumpled wishes with <kbd>E</kbd>, and click to throw them into <b>Wellington</b>, the well. One of them is on a cloud!',
      get rafters() {
        if (!light()) return 'Now the rafters. They are far too high. Look at <b>Gong-rad</b> and press <kbd>E</kbd>'
        if (!armed()) return 'Up! <kbd>Space</kbd> to hop, <kbd>Space</kbd> in the air to flap. You need a feather duster, and golden FEATHERS keep falling off Master Watt\'s head...'
        return 'Hop from cloud to cloud, up to <b>Cloud Nine</b>. Then press <kbd>4</kbd> and dust the ceiling'
      },
    },
    legend: {
      ...perMess(({ mess }) => ({ crumbs: '<b style="color:#ffd21f">Yellow</b>: vacuum.', grime: '<b style="color:#4df2ff">Blue</b>: power washer.', cobwebs: 'Cobwebs, way up: ring the gong, then the duster.', dust: '<b style="color:#4df2ff">Blue</b>: rag. <b style="color:#ff7db0">Pink</b>: spray, then rag.' })[mess]),
      hics: problem(HICCUPS).tasks[0].legend,
      tablet: '<b style="color:#4df2ff">Blue</b>: rag. <b style="color:#ff7db0">Pink</b>: spray, then rag.', mat: '<b style="color:#ffd21f">Yellow</b>: vacuum.',
      laundry: 'Wishes: into the well.', rafters: 'Cobwebs, way up: ring the gong, then the duster.',
    },
    pick: 'Something is wrong behind every door. Press <kbd>Tab</kbd> to pick one, or just start cleaning',
    get nothing() { return !done() ? 'Nothing left to find in here.' : !stillOpen().length ? 'Nothing left to find. Even the echo is clean.' : words.pick },
    get allDone() {
      if (!done()) return 'All done! Auntie Septic wants to say something'
      if (uplifting.invited()) return uplifting.words.invited
      if (session().treasure(JOB.id) === 'open') return uplifting.words.opened
      if (!stillOpen().length) return 'Everything is perfect! Follow the arrow to the red doors'
      return words.pick
    },
    full: {
      rag: 'Your rag is FILTHY. Click on <b>Wellington</b>, the well by the door, and he rinses it',
      vacuum: 'The vacuum is STUFFED. Click on <b>Wellington</b>, the well by the door. He goes all the way down',
      duster: 'The duster is all cobweb. Click on <b>Wellington</b>, the well by the door, to shake it out',
    },
    takeRag: '', binFull: '',
    goes: { basket: 'throw it in the well' },
    basket: 'Wellington', meet: 'Say hello to Auntie Septic first', wayOut: 'Go out of the red doors',
  }

  const doorTop = V(FRONT.x, 2, HALL.maxZ - 0.25)
  return {
    scene, places: patches, pokeables, words, sleepers: [AUNTIE_SEPTIC], dozes, ready: () => true,
    targets: pokeables, bin: well, plan: TEMPLE, colliders: [], blocks: (y) => TEMPLE.blocks(y), far: 60,
    start: { x: 0, z: 4.9, yaw: 0, pitch: 0.12 }, arrive: { x: 0, z: 4.9, yaw: 0, pitch: 0.12 },
    door: { box: new THREE.Box3(V(-FRONT.wide / 2, 0, HALL.maxZ - 0.2), V(FRONT.wide / 2, FRONT.tall, HALL.maxZ + 0.1)), top: doorTop },
    chores: {
      ...game.choresFrom(patches),
      laundry: { who: WELLINGTON, find: wishes.find, middle: () => well.mouth.clone(), celebrate: () => well.swallow() },
      hics: { who: AUNTIE_SEPTIC, find: hics.seek, middle: () => auntie.center.clone(), celebrate: hics.out },
    },
    voices: {},
    hello() {},
    nag: () => say(AUNTIE_SEPTIC, 'nag'),
    leadsTo: () => leadsTo(JOB.id, session().jobs()),
    sees: inside.sees, wayTo: inside.wayTo,
    turned: () => hics.turned(),
    mutter: () => hics.mutter(),
    showAll() {
      inside.showAll()
      hall.showAll()
      rooms.tower.showAll()
      uplifting.showAll()
      Object.values(patches).forEach((patch) => patch.showAll())
      auntie.showAll()
      dishes.all.forEach((one) => one.showAll())
      talk.showAll()
    },
    hideAgain() {
      dishes.show(session().day())
      uplifting.hide()
      talk.hide()
    },
    leave() {
      hics.reset()
      uplifting.reset()
      clean.light.reset()
    },
    // Who hears it when he sings.
    listener: talk,
    mood(who, kind) {
      if (who === GONGRAD && kind === 'poked') {
        ringing = null // he's saying it already
        return light() ? GONGRAD.light : GONGRAD.heavy
      }
      return who === WATT_WHO && kind === 'poked' && hall.watt.lit ? WATT_WHO.lit : who === HENNIFER && kind === 'poked' && found() ? HENNIFER.after : hics.mood(who, kind) ?? (hics.busy ? null : talk.mood(who, kind))
    },
    earshot: (who) => (messes[Object.keys(patches).find((id) => patches[id].who === who && messes[id])] || auntie.root.visible ? who : AUNTIE_SEPTIC),
    toDo: () => [...(problem(session().chosen())?.tasks.map(({ id }) => id) ?? []), ...tasks].filter((id) => !patches[id] || session().has(id)),
    party: (task) => (problemWith(task) ?? JOB).tasks.map(({ id }) => id),
    keeps: () => session().keep(),
    urgent() {
      say(AUNTIE_SEPTIC, 'firstThings')
      screen.hint(words.next.hics, 8)
      hics.seek()
    },
    picked(id) {
      seeking = 9
      if (!screen.talking) screen.say(AUNTIE_SEPTIC, pickLine(problem(id)))
      screen.hint(words.next[next()] ?? words.pick, 13)
    },

    open(seed) {
      const { mess, grown: bigger, ...setup } = JOB.open(seed)
      made = mess
      grown = bigger
      return {
        ...setup,
        show() {
          for (const id of Object.keys(patches)) {
            if (session().has(id)) soil(id)
            else patches[id].clear()
          }
          wishes.scatter(session().things())
          clean.light.reset()
          ;[leaving, seeking, fuming, chatted, cooled, waving, lost, ringing] = [false, 0, 0, 0, false, 0, 1, null]
          uplifting.show()
          hall.lit(done() && spotless(), true)
          auntie.life.settle(hics.stay ?? uplifting.stay ?? (dozes() ? 'meditate' : game.toldBefore('temple welcome') ? (done() ? ['rake', 'tea', 'soak', 'meditate', 'echo', 'polish', 'trim'] : ['tea', 'polish', 'meditate', 'trim'])[session().day() % (done() ? 7 : 4)] : 'wish'))
          auntie.jump()
          dishes.show(session().day())
          hics.show()
        },
      }
    },
    arrived() {
      if (screen.talking) return
      if (game.firstTime('temple welcome')) {
        waving = 60
        screen.converse([() => 0.7, ...AUNTIE_SEPTIC.meeting.map((text) => line(text))], {
          onEnd() {
            waving = 0
            whatNow()
          },
        })
        return
      }
      if (talk.boils && !hics.urgent && !uplifting.invited()) {
        const { over } = session().friend(JOB.id).upset
        screen.say(AUNTIE_SEPTIC, over === 'words' ? AUNTIE_SEPTIC.boiling[0] : over)
        screen.hint('Her cap is RATTLING, and it is not even your fault. Find her and press <kbd>E</kbd> to calm her down, or just get to work', 14)
        fuming = 14
        return
      }
      if (uplifting.invited()) return (screen.say(AUNTIE_SEPTIC, UPLIFTING.still), uplifting.invite())
      if (hics.urgent) return (say(AUNTIE_SEPTIC, 'calls'), screen.hint(words.next.hics, 12))
      if (talk.close) return (say(AUNTIE_SEPTIC, 'closer'), invite())
      if (!done() || !spotless()) {
        say(AUNTIE_SEPTIC, spotless() ? 'nothingLeft' : 'morning')
        if (next()) screen.hint(words.next[next()], 12)
        return
      }
      if (!stillOpen().length) return say(AUNTIE_SEPTIC, 'perfect')
      say(AUNTIE_SEPTIC, again() ? 'morningAgain' : session().doneToday() ? 'more' : session().friend(JOB.id)?.best === 'yes' && AUNTIE_SEPTIC.greets ? 'greets' : 'homeMorning')
      screen.hint(session().chosen() ? words.next[next()] : words.pick, 14)
      if (session().chosen()) seeking = 9
    },
    mayMess() {
      if (done()) return true
      screen.hint('One mess at a time, dear. Finish her list first', 5)
      return false
    },
    messAgain() {
      sound.jeer()
      say(AUNTIE_SEPTIC, 'morning')
    },
    notYet() {},
    crossedOff(id) {
      screen.add(AUNTIE_SEPTIC, AUNTIE_SEPTIC.done[id][0])
      body.kick(4)
    },
    paid() {
      const pay = () => {
        sound.register()
        body.kick(3)
        return game.payUp(handsOver())
      }
      const shine = () => {
        hall.lit(true)
        sound.finished()
        particles.stars(V(0, 3.6, -3.6), 70, 3)
        return 2.1
      }
      const steps = AUNTIE_SEPTIC.payday.map((step) => (step === 'pay' ? pay : line(step)))
      steps.splice(steps.indexOf(pay) + 2, 0, ...talk.asking('paid'))
      if (cooled) steps.unshift(line(AUNTIE_SEPTIC.cooled[0]))
      cooled = false
      screen.converse([() => 0.8, shine, ...steps, line(WATT_WHO.lit[0], WATT_WHO), shows, line(AUNTIE_SEPTIC.paidRest[0])], {
        now: false,
        onEnd() {
          leaving = !stillOpen().length
          if (talk.boils) return whatNow(true)
          screen.hint(words.allDone, 14)
        },
      })
    },
    solved(id) {
      if (id === 'the bell tower') [rooms.tower.ring(), sound.gong(true)]
      const { solved, solvedLate = solved } = problem(id)
      const lines = session().emergency(id)?.turned ? solvedLate : solved
      if (session().celebrated(JOB.id)) return this.thank(AUNTIE_SEPTIC.solvedAgain[repeats++ % AUNTIE_SEPTIC.solvedAgain.length])
      this.thank([...lines, ...(stillOpen().length ? [nextOf(AUNTIE_SEPTIC.more)] : UPLIFTING.news)])
    },
    calmed: () => (cooled = true),
    // Whatever she says when something's done, with his pay somewhere in the middle.
    thank(steps) {
      const pay = () => {
        sound.register()
        body.kick(3)
        return game.payUp(inside.wayTo(handsOver()))
      }
      const all = steps.map((step) => (step === 'pay' ? pay : line(step)))
      all.splice(steps.indexOf('pay') + 2, 0, ...talk.asking('paid'))
      if (cooled) all.unshift(line(AUNTIE_SEPTIC.cooled[0]))
      cooled = false
      screen.converse([() => 0.8, ...all], {
        now: false,
        onEnd() {
          if (uplifting.invited()) return uplifting.invite()
          leaving = !stillOpen().length
          if (talk.boils) return whatNow(true)
          if (talk.close) return invite()
          screen.hint(words.allDone, 14)
        },
      })
    },

    // far: how far he can see before there's a wall.
    hand(ray, far) {
      const hot = hics.hand(ray) ?? uplifting.hand(ray)
      if (hot) return hot
      if (screen.talking) return { words: 'go on', run: screen.hurry }
      const reach = Math.min(2.7, far + 0.3)
      if (!found() && here() === 'hall' && inside.inReach(ray, { center: hall.hen.center, radius: 0.55 }, Math.min(3.7, far + 0.6))) return { words: 'look under Hennifer', run: hatch }
      const nook = inside.nookAt(ray, far)
      if (nook) return nook
      const all = [
        ...(hics.busy || uplifting.busy || auntie.gone ? [] : [[auntie, `talk to ${AUNTIE_SEPTIC.name}`, chat]]), ...(here() === 'hall' ? [[dishes.today, `talk to ${dishes.today.who.name}`, chatWithGuest]] : []),
        [{ center: middle, radius: 0.75 }, light() ? 'ring the gong, and come back down' : 'ring the gong', () => (clean.reachFor(() => middle, 0.4), hall.gong.ring())],
      ].map(([who, text, run]) => ({ words: text, run, along: inside.inReach(ray, who, reach) })).filter(({ along }) => along).sort((a, b) => a.along - b.along)
      return all[0] ?? null
    },
    belongs: (thing, hit) => hit === well,
    tossed: (on) => on === 'basket' && well.take(world, 0.6),
    landed() {
      sound.plink()
      well.swallow()
      say(WELLINGTON, 'swallowed')
    },
    tired: () => false,
    eating: false,
    snackSpot: () => null,
    jolt() {},
    guide() {
      if (screen.talking) return null
      const hot = hics.guide() ?? uplifting.guide()
      if (hot || hics.urgent) return hot
      if (fuming > 0 && (talk.boils || talk.close)) return auntie.center.clone().setY(auntie.top)
      if (leaving) {
        if (Math.hypot(clean.body.x, clean.body.z - HALL.maxZ) < 1.8) leaving = false
        return doorTop
      }
      const task = next()
      if (HIGH.includes(task)) {
        if (!light()) return V(GONG.x, GONG.high + 0.35, GONG.z)
        if (!armed()) return V(NEST.x, NEST.y + 0.95, NEST.z)
      }
      if (seeking <= 0 || !task) return null
      if (messes[task]) {
        const spot = task === 'balcony' ? V(TOWER.webs.x, TOWER.webs.y - 0.6, TOWER.webs.z) : patches[task].toWorld([patches[task].size.width / 2, patches[task].size.height / 2], 0.5)
        return TEMPLE.roomAt(spot.x, spot.z, 0) === here() && task !== 'balcony' ? null : spot
      }
      return { tablet: V(TABLET.x, 2.6, TABLET.z + 0.2), mat: V(RUNNER.x, 0.8, RUNNER.z), laundry: V(TEMPLE.basket.x, 2.3, TEMPLE.basket.z), rafters: V(WEBS.x, WEBS.y - 0.5, WEBS.z) }[task]
    },
    seek: () => (seeking = 8),

    update(dt, { calm, helper, job, lookAt, mouth, stuffed, things, time: t }) {
      time = t
      sound.mood(uplifting.dark > 0.1 ? 'party' : 'temple')
      seeking = Math.max(0, seeking - dt)
      fuming = Math.max(0, fuming - dt)
      chatted = Math.max(0, chatted - dt)
      const drawn = inside.look(dt, { mouth, time: t, residents: [auntie.body.position, dishes.today.body.position] })
      const room = here()
      hics.update(dt, t)
      uplifting.update(dt, t)
      if (ringing && (ringing.wait -= dt) <= 0) {
        say(GONGRAD, ringing.line)
        if (ringing.line === 'light' && flights > 1 && Math.random() < 0.5) game.add(AUNTIE_SEPTIC, 'gonged')
        ringing = null
      }
      const near = (one) => Math.hypot(one.life.at.x - clean.body.x, one.life.at.z - clean.body.z) < 5.5 && drawn.includes(TEMPLE.roomAt(one.life.at.x, one.life.at.z, 0))
      const talks = screen.talking && mouth.speaker === AUNTIE_SEPTIC
      const greets = waving > 0
      const news = auntie.update(dt, t, {
        loud: near(auntie), world, mouth, visitor: clean.body, held: !greets && ((screen.talking && mouth.speaker === AUNTIE_SEPTIC) || chatted > 0 || talk.listening || talk.spotted.staring || (fuming > 0 && talk.boils)), stay: hics.stay ?? uplifting.stay ?? (dozes() ? 'meditate' : undefined), dozes: dozes(),
        avoid: done() ? [] : ['rake', 'soak', 'cook', 'echo'], // she doesn't mention those doors until the hall is done
        fury: figure.heat,
        extra: (auntie.doing === 'meditate' ? 0.34 : auntie.doing === 'soak' ? 0.62 : 0) + hics.hover,
        pinned: hics.pinned ?? uplifting.pinned ?? (greets ? { at: V(-0.2, 0, 2.25), yaw: Math.atan2(clean.body.x + 0.2, clean.body.z - 2.25), pose: (who) => { who.look.copy(world.camera.position); who.hands[1].set(0.34, 0.74 + (calm ? 0 : Math.sin(t * 5) * 0.05), 0.2) } } : null),
      })
      auntie.root.visible = hics.busy ? drawn.includes('kitchen') : drawn.includes(TEMPLE.roomAt(body.position.x, body.position.z, 0) ?? 'hall')
      for (const { type, habit } of news) if (type === 'meets' && !screen.busy && !hics.busy) say(AUNTIE_SEPTIC, auntie.life.arrived && AUNTIE_SEPTIC[habit] ? habit : 'hello', false)
      // Hot under the cap.
      figure.heat = ease(figure.heat, figure.boiling ? 1 : 0, 2, dt)

      const { today } = dishes
      today.root.visible = drawn.includes('hall')
      const events = today.update(dt, t, { loud: near(today), world, mouth, visitor: clean.body, held: !greets && screen.talking && mouth.speaker === today.who, avoid: today.clean ? ['confess', 'waits'] : auntie.life.doing === 'tea' ? ['tea'] : [] })
      const confessing = today.doing === 'confess'
      hall.booth.busy = confessing
      for (const { type, habit } of events) {
        if (type === 'starts' && habit === 'confess' && near(today) && !screen.busy) say(today.who, 'confess', false)
        if (type === 'meets' && !screen.busy) say(today.who, today.clean ? 'clean' : habit, false)
        if (type === 'leaves' && habit === 'confess' && !today.clean) {
          today.clean = true
          today.dirt.visible = false
          today.body.kick(5)
          particles.stars(today.center.clone(), 24, 0.7)
          particles.bubbles(today.center.clone(), 24, 0.8)
          if (near(today)) sound.chime()
          if (!screen.busy) say(today.who, 'clean', false)
        }
      }

      // Something up there is losing feathers.
      if (!found() && (lost -= dt) < 0) {
        lost = calm ? 2.4 : 1.1 + Math.random() * 0.8
        particles.feather(V(NEST.x + (Math.random() - 0.5) * 1.6, NEST.y + 0.2, NEST.z + 0.9 + Math.random() * 0.5), V((Math.random() - 0.5) * 0.5, 0, 0.55))
      }
      well.talking = mouth.speaker === WELLINGTON ? mouth.open : 0
      well.update(dt, t, { calm, lookAt, hungry: (stuffed && helper === well) || Boolean(session().held()) })
      wishes.update(dt, { things, hand: clean.freeHandAt, yaw: clean.look.yaw, aimed: job?.grabs, bedTop: 99, pileAt: () => 0, calm })
      if (light() && !clean.grounded && !calm && Math.random() < dt * 5) particles.fluff(clean.body.clone().setY(clean.body.y + 0.1), V(0, -0.2, 0), 1)
      // What there is to say about a room, the first time he's in it.
      if (room !== 'hall' && AUNTIE_SEPTIC[room] && !screen.busy && !hics.busy && done()) game.once(AUNTIE_SEPTIC, room)
      rooms.tower.landed = hall.landed = (cloud) => {
        sound.fwump()
        particles.bubbles(clean.body.clone(), 12, 0.7)
        if (!screen.busy) say(cloud.who, 'stood', false)
      }
      talk.update(dt, { calm, seen: auntie.root.visible, cold: greets || hics.busy || hics.urgent || uplifting.busy, free: !uplifting.invited() && !dozes() })
      inside.glow(dt, uplifting.dark)
    },
    parts: { inside, rooms, hall, well, hics, uplifting, lesson, talks: talk, soil, chat, auntie, dishes, patches, wishes, talk, hatch, rung, get time() { return time } },
  }
}
