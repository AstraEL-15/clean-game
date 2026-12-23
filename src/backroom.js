// The room behind the laundromat: who lives there, what there is to do, and what they all say about it.
import * as THREE from 'three'
import { BANANO, BEDWARD, BINJAMIN, CANDICE, CEILING, DESK, DESKMOND, MATT, PLAN, RUG, SNACKS, SOCK, WEBSTER, makeCrumbs, makeMess, makeScatter, makeWebs } from './content.js'
import { JOBS } from './jobs.js'
import { createBed } from './bed.js'
import { createBin } from './bin.js'
import { createCeiling } from './ceiling.js'
import { createDesk } from './desk.js'
import { createLaundry } from './laundry.js'
import { COLORS } from './look.js'
import { createRoom } from './room.js'
import { breakfast, createRug } from './rug.js'
import { SNACK_TIME, createSnacks } from './snacks.js'

export function createBackRoom(game) {
  const { camera, clean, particles, screen, sound, say, session, world } = game
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x55c8f5)
  const room = createRoom(scene)
  const desk = createDesk()
  const rug = createRug({
    who: MATT, size: RUG, at: [0, 0.62], bits: breakfast,
    colors: { wool: COLORS.pink, ring: COLORS.cream, ink: 0x5a0f3c, base: 0xc93a68, tassels: COLORS.cream },
  })
  const ceiling = createCeiling()
  const bin = createBin({ who: BINJAMIN, at: [2.18, -0.78], turn: -0.85, paint: 0x8c5bd6, trim: 0x5c36a8 })
  const bed = createBed()
  const laundry = createLaundry(PLAN, game.bounced)
  const snackKind = (item) => (item.kind === 'can' ? CANDICE : BANANO)
  const snacks = createSnacks({
    onBite(item, count) {
      if (item.kind === 'can') sound.glug(count)
      else sound.bite(count)
      particles.stars(clean.freeHandAt, 3, 0.12)
      game.fillUp(count)
      if (count === 2) {
        sound.ahh()
        particles.bubbles(clean.freeHandAt, 14, 0.8)
      }
    },
    // The peel sails into Bin-jamin.
    onFling(item, flight) {
      clean.fling()
      sound.whoosh()
      bin.take(world, flight + 0.1)
    },
    onEaten: () => say(BINJAMIN, 'leftovers', false),
  })
  scene.add(desk.root, rug.root, ceiling.root, bin.root, bed.root, laundry.root, snacks.root)
  rug.onCrumb = game.crumb
  ceiling.onLanded = (at) => particles.fluff(at, new THREE.Vector3(0, 0.9, 0), 4)
  desk.germs.onScared = () => sound.eek()
  desk.germs.onGone = game.germGone

  const places = { desk, rug, ceiling }
  const pokeables = [
    ...room.pokeables,
    bin,
    bed,
    ...snacks.pokeables,
    {
      who: DESKMOND, get center() { return desk.face.center }, radius: desk.face.radius,
      react() {
        desk.poke()
        sound.giggle(300)
      },
    },
  ]
  const lostSock = pokeables.find((thing) => thing.who === SOCK)
  const basketTop = new THREE.Vector3(PLAN.basket.x, PLAN.basket.rim + 0.1, PLAN.basket.z)
  const nextCover = () => Object.entries(session().covers()).find(([, up]) => up < 1)?.[0]
  let lastTug = -9
  const door = { box: new THREE.Box3(new THREE.Vector3(-1.42, 0, 2.35), new THREE.Vector3(-0.38, 2.12, 2.6)), top: new THREE.Vector3(-0.9, 1.75, 2.1) }
  const lastJob = () => Object.entries(session().jobs()).at(-1) ?? []

  function eat(snack) {
    const who = snackKind(snack)
    if (session().eat(snack.id)) {
      snacks.eat(snack.id)
      clean.reachFor(() => snacks.handSpot(snack, game.mouthSpot()), SNACK_TIME)
      sound.pop()
      say(who, 'eaten')
      screen.dismissHint()
    } else {
      snacks.refuse(snack.id)
      sound.boing()
      say(who, 'full')
    }
  }

  // He only sleeps once he has done a job, and not by accident: the last pull on the blanket is the same key.
  const tired = () => Object.values(session().jobs()).includes('done')
  const bedtime = () => tired() && session().cleanliness('bed') === 1 && !session().held() && game.time() - lastTug > 1.2
  // Everything wrong at the house he goes to now, that nobody has solved yet.
  const waiting = () => session().problems(lastJob()[0]).filter(({ solved }) => !solved)
  let upAndAbout = 0 // seconds the arrow keeps pointing at the door on a new day

  function tug() {
    if (game.time() - lastTug <= 0.32) return
    lastTug = game.time()
    const cover = session().tug()
    bed.tug(cover)
    clean.reachFor(bed.edge, 0.6)
    sound.fwump()
    particles.dust(bed.middle(), new THREE.Vector3(0, 0.5, 0), 8)
    say(BEDWARD, cover)
    if (!nextCover() && session().cleanliness('bed') < 1) screen.hint(BEDWARD.missing, 9)
  }

  return {
    scene, places, pokeables,
    plan: PLAN,
    start: { x: 0.1, z: 1.35, yaw: 0, pitch: -0.2 },
    arrive: { x: -0.9, z: 1.85, yaw: 0, pitch: -0.1 },
    door,
    colliders: [...room.colliders, ...desk.colliders, bin.collider, bed.collider, snacks.collider],
    // Everything there is to do: who it belongs to, how to find it, where its middle is and how it celebrates.
    chores: {
      ...game.choresFrom(places),
      bed,
      laundry: { who: SOCK, find: laundry.find, middle: () => basketTop.clone(), celebrate: () => lostSock.react(world) },
    },
    words: {
      fresh: { title: 'This room is filthy', blurb: 'The desk is sticky, the rug is full of breakfast, the laundry has escaped, and somebody lives on the ceiling. Sort it all out.', go: 'Grab the rag' },
      dirty: 'So did the dirt. It never left.',
      spotless: 'The room is still spotless. It missed you.',
      rightTool: {
        desk: 'Deskmond needs the rag. Press <kbd>1</kbd>',
        rug: 'Crumbs need the vacuum. Press <kbd>3</kbd>',
        ceiling: 'Too high! Press <kbd>4</kbd> for the long duster',
      },
      next: {
        desk: 'Deskmond is still filthy. Press <kbd>1</kbd> and give him a rub',
        rug: 'Now the rug. Press <kbd>3</kbd> and vacuum up breakfast',
        ceiling: 'Now look up! Press <kbd>4</kbd> and dust those cobwebs',
        laundry: 'The laundry escaped! Press <kbd>E</kbd> to grab it, then <kbd>E</kbd> to throw it in the basket',
        bed: 'Bedward is a mess. Press <kbd>E</kbd> on his covers to pull them up',
      },
      legend: {
        desk: '<b style="color:#4df2ff">Blue</b>: rag. <b style="color:#ff7db0">Pink</b>: spray, then rag.',
        rug: '<b style="color:#ffd21f">Yellow</b>: vacuum.',
        ceiling: '<b style="color:#6dff7a">Green</b>: duster.',
        laundry: '<b style="color:#ff9d52">Orange</b>: press E.',
        bed: '<b style="color:#ff9d52">Orange</b>: press E.',
      },
      allDone: 'The WHOLE ROOM is spotless! Press <kbd>R</kbd> and Cleaner will mess it all up again.',
      full: {
        rag: 'Your rag is FILTHY. Click on <b>Washington</b>, the washing machine, and toss it in',
        vacuum: 'The vacuum is STUFFED. Click on <b>Bin-jamin</b>, the purple bin, to empty him',
        duster: 'The duster is all cobweb. Click on <b>Bin-jamin</b>, the purple bin, to shake it out',
      },
      takeRag: 'Now a clean one! Press <kbd>E</kbd> on <b>Foldilocks</b>, on the little shelf next to Washington',
      binFull: 'Bin-jamin is FULL. Press <kbd>E</kbd> to pick him up and take him out',
      carry: 'Got him! Carry him to <b>Chutney</b>, the hatch by the door, and press <kbd>E</kbd> to tip him out',
      goes: { basket: 'toss it in the basket', bed: 'throw it on the bed' },
      basket: 'the basket',
    },
    bin, binRoom: scene, curb: room.chute, pile: room.pile,
    hello: () => say(DESKMOND, 'hello'),
    arrived() {
      if (!session().doneForToday()) return say(DESKMOND, 'welcome')
      say(BEDWARD, 'bedtime')
      screen.hint(session().cleanliness('bed') === 1 ? 'What a day. Press <kbd>E</kbd> on <b>Bedward</b> to go to bed' : 'What a day. Make <b>Bedward</b> first, and then go to bed', 12)
    },
    // While his eyes are still closed.
    wake() {
      snacks.restock(session().snacks())
      Object.assign(clean.look, { yaw: -Math.PI / 2 })
    },
    woke() {
      say(BEDWARD, 'morning')
      upAndAbout = 12
      const left = waiting().length
      if (left) screen.hint(`${left} ${left === 1 ? 'problem' : 'problems'} left at ${JOBS[lastJob()[0]].place}. Press <kbd>Tab</kbd> to pick one, then go through the purple door`, 14)
    },
    // Tab, from home.
    tomorrow: () => screen.hint('One problem a day. Go to bed first: press <kbd>E</kbd> on <b>Bedward</b>', 7),
    picked() {
      upAndAbout = 10
      screen.hint('Good choice. Go through the purple door and press <kbd>E</kbd>', 8)
    },
    ready: () => true,
    mayMess: () => true,
    // Where the door leads: to whoever called.
    leadsTo: () => lastJob()[0] ?? null,
    // Points the way to a new job until he has been there once.
    guide() {
      const [id, state] = lastJob()
      if (screen.talking) return null
      if (session().doneForToday()) return bed.center.clone().setY(bed.top)
      return (state === 'accepted' && !game.visited(id)) || upAndAbout > 0 ? door.top : null
    },

    // A new mess: what the rules need to know, and how to show it.
    open(seed) {
      const mess = { desk: makeMess(seed), rug: makeCrumbs(seed), ceiling: makeWebs(seed) }
      return {
        room: PLAN,
        calls: Object.values(JOBS).map(({ id, after }) => ({ id, after })),
        things: makeScatter(seed),
        snacks: SNACKS,
        surfaces: [
          { id: 'desk', ...DESK, dirt: mess.desk.dirt, sticky: mess.desk.sticky, lines: DESKMOND.whileCleaning },
          { id: 'rug', ...RUG, mess: 'crumbs', dirt: mess.rug.dirt, lines: MATT.whileCleaning },
          { id: 'ceiling', ...CEILING, mess: 'cobwebs', dirt: mess.ceiling.dirt, lines: WEBSTER.whileCleaning },
        ],
        show() {
          for (const [id, place] of Object.entries(places)) place.soil(session().dirtPicture(id), mess[id], session().cleanliness(id) === 1)
          laundry.scatter(session().things())
          bed.reset(session().covers(), session().cleanliness('bed') === 1)
          snacks.restock(session().snacks())
        },
      }
    },
    messAgain(count) {
      sound.thud(0.4)
      for (let i = 0; i < 40; i++) particles.dust(desk.toWorld([Math.random() * DESK.width, Math.random() * DESK.height], 0.03), new THREE.Vector3(0, 0.9, 0), 2)
      desk.poke()
      screen.say(DESKMOND, ['Oh, COME ON. I just got pretty!', "He's back. He used BOTH pinkies.", 'I was clean for a whole minute. Personal best.'][count % 3])
    },

    // What the free hand would do here: { words, run }.
    hand(ray) {
      const snack = snacks.busy ? null : snacks.aim(ray)
      if (snack) return { words: snack.kind === 'can' ? 'drink Can-dice' : 'eat a Banano', run: () => eat(snack) }
      const cover = nextCover()
      if (cover && bed.aim(ray)) return { words: `pull up the ${cover}`, run: tug }
      return bedtime() && bed.aim(ray) ? { words: 'go to bed', run: game.sleep } : null
    },
    // Whether this thing was thrown at this someone on purpose.
    belongs: (thing, target) => (target === lostSock && thing.goes === 'basket') || (target === bed && thing.goes === 'bed'),
    landed({ thing, in: where }) {
      if (where === 'basket') {
        sound.swish()
        particles.stars(basketTop, 12, 0.5)
        lostSock.react(world)
        say(SOCK, thing === 'red sock' ? 'twin' : 'laundered')
      } else {
        sound.fwump()
        bed.bounce()
        particles.fluff(new THREE.Vector3(PLAN.bed.minX + 0.5, PLAN.bed.top + 0.2, PLAN.bed.minZ + 0.36), new THREE.Vector3(0, 1.4, 0), 18)
        say(BEDWARD, 'pillowed')
      }
    },
    tired() {
      const [next] = session().snacks()
      if (!next) return false
      screen.hint('Clean is pooped. Press <kbd>E</kbd> on a snack, or stop for a breather', 9)
      say(snackKind(SNACKS.find((snack) => snack.id === next)), 'tired', false)
      return true
    },
    get eating() { return snacks.busy },
    snackSpot: () => (session().snacks().length && !snacks.busy ? snacks.top : null),
    jolt: () => desk.poke(),

    update(dt, { calm, helper, job, lookAt, mouth, stuffed, things, time, weary }) {
      const open = (who) => (mouth.speaker === who ? mouth.open : 0)
      upAndAbout = Math.max(0, upAndAbout - dt)
      snacks.talking = { who: mouth.speaker, open: mouth.open }
      snacks.update(dt, { hand: clean.freeHandAt, yaw: clean.look.yaw, bin: bin.mouth, lookAt, wanted: weary > 0, calm })
      bed.talking = open(bed.who)
      bed.update(dt, { covers: session().covers(), lookAt, calm })
      laundry.update(dt, { things, hand: clean.freeHandAt, yaw: clean.look.yaw, aimed: job?.grabs, bedTop: PLAN.bed.top, pileAt: bed.pileAt, calm })
      bin.talking = open(bin.who)
      bin.update(dt, { lookAt, calm, hungry: stuffed && helper === bin, onMunch: () => sound.munch() })
      room.talk(mouth.speaker, mouth.open)
      room.update(dt, time, world)
    },
    parts: { desk, rug, ceiling, bin, bed, laundry, snacks, room },
  }
}
