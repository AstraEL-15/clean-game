// Clean's family house: his parents, his bed, his breakfast, and every way out. The town starts at the gate.
import * as THREE from 'three'
import { BEDROOM, DRAWING, FAMILY_CASH, FAMILY_HOUSE, GARAGE, KITCHEN, LIVING, OUTSIDE, UPSTAIRS, fixed } from './familyhouse.js'
import { BACH, BILL, BINDERELLA, DOORBELLA, EUDOORA, KNOCKOLAS, LEMOM, MATADOOR, PANCAKES, PHIL, ROLF, SODA_POP, THEODOOR, VROOMHILDA } from './familylines.js'
import { DEEP, LEMON, SODA, SUN, TURQUOISE } from './cardboard.js'
import { CALLS, JOBS } from './jobs.js'
import { BREAKFAST, createBreakfast } from './breakfast.js'
import { createFamilyGarage, createFamilyLaundry } from './familywork.js'
import { createFamilyKitchen, createFamilyLiving } from './familyrooms.js'
import { createFamilyYard } from './familyyard.js'
import { createBoysRoom, createParentsRoom } from './familyup.js'
import { createInterior } from './interior.js'
import { createKeepsakes } from './keepsakes.js'
import { createMirror } from './mirror.js'
import { createParents } from './familyday.js'
import { box, group, mesh, toon } from './look.js'
import { moving } from './melt.js'
import { createSponge } from './sponge.js'
import { leadsTo, letterFor, thrownBy, worksFor } from './homes.js'
import { LETTERS } from './letters.js'
import { SNACK_TIME } from './snacks.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const AWAY = { minX: 999, maxX: 999, minZ: 999, maxZ: 999 }

export function createFamilyPlace(game) {
  const { clean, particles, screen, sound, say, session, world } = game
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x55c8f5)
  const roots = Object.fromEntries(Object.keys(FAMILY_HOUSE.rooms).map((name) => [name, group()]))
  const { mirror: glass, bed: bedAt } = BEDROOM
  const mirror = createMirror(game, {
    at: [glass.x - 0.012, UPSTAIRS + glass.tall / 2 + 0.12, glass.z], turn: -Math.PI / 2, wide: glass.wide, tall: glass.tall,
    // Nobody can see the rest of the house in it, so nobody has to draw that twice.
    only() {
      const shown = Object.entries(roots).filter(([name, root]) => root.visible && name !== 'bedroom')
      shown.forEach(([, root]) => (root.visible = false))
      return () => shown.forEach(([, root]) => (root.visible = true))
    },
  })
  const rooms = {
    living: createFamilyLiving(roots.living), kitchen: createFamilyKitchen(roots.kitchen), laundry: createFamilyLaundry(roots.laundry), garage: createFamilyGarage(roots.garage),
    parents: createParentsRoom(roots.parents), bedroom: createBoysRoom(roots.bedroom, mirror), outside: createFamilyYard(roots.outside),
  }
  roots.bedroom.add(mirror.root)
  const looks = {
    Doorbella: { who: DOORBELLA, paint: TURQUOISE, panel: 0x8fe8dc, says: [[['OUTSIDE', 80], ['TAKE A SNACK', 52]], [['COME IN', 84], ['YOU LIVE HERE', 52]]] },
    Eudoora: { who: EUDOORA, paint: 0x7fd9f5, panel: 0xc4f1ff, says: [[['LAUNDRY', 80], ['WE ARE SORRY', 54]], [['KITCHEN', 80], ['FOLLOW THE ZEST', 48]]] },
    Matadoor: { who: MATADOOR, paint: SODA, panel: 0xff9aac, says: [[['GARAGE', 80], ['(NO CAR)', 60]], [['INSIDE', 80], ['WIPE YOUR FEET', 50]]] },
    Rolf: { who: ROLF, paint: LEMON, panel: 0xfff3a0, says: [[['OUTSIDE', 80], ['VROOM', 66]], [['CAR GOES', 72], ['HERE. SOMEDAY', 52]]] },
    Bach: { who: BACH, paint: 0x9fd84a, panel: 0xd6f5a0, says: [[['KITCHEN', 80], ['SMELL IT?', 58]], [['BACKYARD', 78], ['MIND THE AUNTS', 50]]] },
    Theodoor: { who: THEODOOR, paint: 0xff9d3c, panel: 0xffc98a, says: [[['THE HOUSE', 76], ['STILL THERE', 54]], [['MOM + DAD', 76], ['KNOCK FIRST', 56]]] },
    Knockolas: { who: KNOCKOLAS, paint: 0x4f6fe8, panel: 0x9db1ff, says: [[['THE WORLD', 76], ['GOOD LUCK', 56]], [['KEEP OUT', 84], ['(NOT YOU)', 54]]] },
  }
  const lit = {
    living: [0xffe9b8, LIVING.lamp.x, LIVING.lamp.y - 0.3, LIVING.lamp.z], kitchen: [0xfff3c4, 0.1, 2.2, -4.1], laundry: [0xe6f4ff, 4.4, 2.2, -4], garage: [0xffe6b0, GARAGE.car.x - 0.4, 2.3, 0.3],
    parents: [0xffd9c4, -1.4, UPSTAIRS + 2.2, -4], bedroom: [0xffe9c4, 1.45, UPSTAIRS + 2.2, -3.8],
  }
  const inside = createInterior(game, {
    scene, house: FAMILY_HOUSE, roots, rooms, looks, lit,
    style: { frame: DEEP, top: LEMON, knob: SODA, gloves: false, gap: 0.02 },
    sky: [0xfff4e0, 0xffc98f, 2.15], heavens: true,
    sun: { toward: SUN, wide: 8, tall: 6, at: (room, { x, y, z }) => (room === 'outside' ? [Math.round(x), 1, Math.round(z)] : [1.6, y > 2 ? 1 + UPSTAIRS : 1, -1.6]) },
  })
  const { doors, here } = inside

  // A fresh coat of paint for the front door, one day.
  const { width, height } = FAMILY_HOUSE.doors.find(({ id }) => id === 'Doorbella')
  const gold = mesh(box(width - 0.01, height - 0.01, 0.078, 0.012, 0.002), toon(0xffd21f, { rim: 1, grain: 0.05, emissive: 0xffa800, emissiveIntensity: 0.28 }), [width / 2, height / 2, 0])
  doors.leaf('Doorbella').add(gold)

  const drawing = { ...DRAWING } // in the way, until somebody looks behind it
  const { hatch } = rooms.living
  const { bin, pile } = rooms.laundry
  const { curb } = rooms.outside
  const folks = createParents(game, { scene, here, use: { flip: rooms.kitchen.flip, fridge: rooms.kitchen.fridge } })
  const breakfast = createBreakfast({
    onBite(count) {
      sound.bite(count)
      particles.stars(clean.freeHandAt, 3, 0.12)
      game.fillUp(count)
      if (count === 2) {
        sound.ahh()
        if (!session().snacks().length) game.add(LEMOM, 'fed')
      }
    },
  })
  roots.kitchen.add(breakfast.root)
  const keepsakes = createKeepsakes(game, roots)
  const sponge = createSponge()
  sponge.root.position.set(KITCHEN.sink.x - 0.48, KITCHEN.counter + 0.03, KITCHEN.sink.z + 0.14)
  sponge.root.rotation.y = 0.25
  roots.kitchen.add(moving(sponge.root))
  const pokeables = [...inside.pokeables, sponge, bin, breakfast.pokeable, ...folks.both, ...keepsakes.pokeables]
  const ground = (x, z, y) => Math.max(FAMILY_HOUSE.ground(x, z, y), y < 2 || !FAMILY_HOUSE.ground(x, z, y) ? keepsakes.ground(x, z, y) : 0)

  const jobs = () => session().jobs()
  const caller = () => worksFor(session(), game.equipped) // whoever needs him most, or nobody
  const pooped = () => session().soap().left < 0.35 // they can tell, just by looking at him
  const waiting = () => session().problems(caller()).filter(({ solved }) => !solved)
  // Somebody's house is perfect, and there's still a party to go to or something to take.
  const invited = () => {
    const id = caller()
    return Boolean(id) && jobs()[id] === 'done' && session().perfect(id) && (!session().celebrated(id) || session().treasure(id) === 'open')
  }
  const dozes = () => welcomed && session().asleep('family')
  const gate = V(OUTSIDE.gate.x, 1.6, OUTSIDE.maxZ - 0.1)
  const bed = rooms.bedroom.bed
  const bedTop = bed.center.clone().setY(bed.top)
  let welcomed = true
  let greeted = false // since he came in
  let cameFrom = null
  let upAndAbout = 0 // seconds the arrow keeps pointing at the gate
  let morning = 0 // seconds breakfast stays the most important thing in the world
  let chatted = [0, 0] // seconds each of them still stands still for him
  let dry = false
  let golden = false

  // What's next, in one sentence.
  // Somebody wrote him, and Bill can't keep it to himself.
  const { mail } = rooms.outside
  const post = () => letterFor(jobs())
  function read() {
    const from = post()
    const { who } = JOBS[from]
    const { bill, text, after } = LETTERS[from]
    const paper = { ...who, name: `${who.name}, in writing` }
    sound.flop(0.3)
    screen.converse([
      ...bill.map((words) => ({ speaker: BILL, text: words })), () => (sound.crinkle(), 0.4), ...text.map((words) => ({ speaker: paper, text: words })),
      () => {
        if (!session().accept(from)) return 0
        sound.chime()
        particles.stars(mail.top, 24, 0.7)
        particles.hearts(mail.top, 8)
        game.save()
        return 0.6
      },
      { speaker: BILL, text: after },
    ], { onEnd: () => ((upAndAbout = 30), screen.hint(nextUp(), 14)) })
  }
  function nextUp() {
    if (welcomed && post()) return 'You have MAIL! Real mail! <b>Bill</b>, the blue mailbox by the front gate, can not stop hopping. Look at him and press <kbd>E</kbd>'
    if (!welcomed) return 'HOME! Go inside. Somebody has been standing at the window since you left'
    if (invited()) return `Something is waiting for you in the living room at ${JOBS[caller()].place}! Go out of the front gate and into town`
    const id = caller()
    if (jobs()[id] === 'accepted') return `You have a job at ${JOBS[id].place}! Go out of the front gate and into town`
    const left = waiting().length
    if (left) return `${left} ${left === 1 ? 'problem' : 'problems'} left at ${JOBS[id].place}. ${session().chosen() ? 'Go' : 'Press <kbd>Tab</kbd> to pick one, then go'} out of the front gate`
    if (thrownBy(jobs())) return 'Nobody needs you right now. Go for a <b>walk in town</b>! It is lovely out. Mind your head'
    if (session().board().length) return 'There is a note for you on the <b>job board</b>, on the square! Go out of the front gate and into town'
    return 'Nobody needs you right now. Enjoy it! There is a whole town out there, and <b>Vroomhilda</b> is up the stairs if you feel like a nap'
  }

  function eat(item) {
    if (!session().eat(item.id)) return
    breakfast.eat(item.id)
    clean.reachFor(() => breakfast.handSpot(item, game.mouthSpot()), SNACK_TIME)
    sound.pop()
    say(PANCAKES, 'eaten')
    if (morning) {
      morning = 0
      upAndAbout = 12
      screen.hint(`Full of pancake: you will not get tired so fast today. ${nextUp()}`, 14)
    } else screen.dismissHint()
  }
  function lift() {
    hatch.open()
    Object.assign(drawing, AWAY)
    sound.schlup()
    sound.creak()
    particles.dust(hatch.center, V(0.6, 0.3, 0), 14)
    screen.hint('There is a DOOR behind the drawing!', 6)
  }
  function goToBed() {
    bed.bounce()
    sound.fwump()
    say(VROOMHILDA, 'bedtime')
    game.sleep()
  }
  function chat(i) {
    if (screen.talking) return screen.hurry()
    const { who, body } = folks.both[i]
    body.kick(2)
    chatted[i] = 5
    if (!welcomed) return welcome()
    say(who, pooped() && Math.random() < 0.4 ? 'bedtime' : 'chat')
  }
  // The day he comes home with his first pay.
  function welcome() {
    welcomed = greeted = true
    game.firstTime('Lemom welcome')
    screen.converse(LEMOM.welcome.map((step) => (step === 'hug' ? () => folks.hug() : { speaker: step[0] === SODA_POP || step[0].name === SODA_POP.name ? SODA_POP : LEMOM, text: step[1] })), {
      onEnd() {
        news()
        screen.hint(nextUp(), 14)
        game.save()
      },
    })
  }
  // Whatever got nicer since the last time.
  function news() {
    const fresh = fixed(session().pockets()).filter((name) => game.firstTime(`Soda Pop ${name}`))
    if (fresh.length) screen.add(SODA_POP, SODA_POP[fresh.at(-1)])
    const moved = keepsakes.news((id) => game.firstTime(`${id} moved in`))
    if (moved) screen.add(moved.who === LEMOM.name ? LEMOM : SODA_POP, moved.text)
  }
  function greet() {
    greeted = true
    const [one, other] = Math.random() < 0.5 ? [LEMOM, SODA_POP] : [SODA_POP, LEMOM]
    say(one, cameFrom === 'room' ? 'back' : 'home')
    if (pooped()) game.add(other, 'bedtime')
    news()
  }
  // It gets nicer as he earns.
  function spruceUp() {
    const done = fixed(session().pockets())
    rooms.living.fix(done)
    rooms.outside.fix(done)
    rooms.bedroom.fix(done, session().treasures())
    golden = done.includes('paint')
    dry = done.includes('roof')
  }

  const words = {
    fresh: { title: 'Home', blurb: '', go: 'Go in' },
    dirty: 'Lemom kept a pancake warm for you.',
    spotless: 'Lemom kept a pancake warm for you.',
    rightTool: {}, next: {}, legend: {},
    get allDone() { return nextUp() },
    nothing: 'Nothing to clean here. Lemom got up at five and did everything twice.',
    full: {
      rag: 'Your rag is FILTHY. Follow the arrow to <b>Wishy Washy</b>, in the laundry room, and click to toss it in',
      vacuum: 'The vacuum is STUFFED. Follow the arrow to <b>Binderella</b>, in the laundry room, and click to empty it',
      duster: 'The duster is all cobweb. Follow the arrow to <b>Binderella</b>, in the laundry room, and click to shake it out',
    },
    takeRag: 'Now a clean one! Press <kbd>E</kbd> on <b>Ragnar</b>, the pile on the crate next to Wishy Washy',
    binFull: 'Binderella is FULL. Press <kbd>E</kbd> to pick her up. She goes out to the curb, by the front gate',
    carry: 'Got her! Follow the arrow out to <b>Humpty Dumpster</b>, at the curb, and press <kbd>E</kbd> to tip her out',
    goes: { basket: 'toss it in Binderella' },
    basket: 'Binderella',
    wayOut: 'Go out of the front gate',
  }

  return {
    scene, places: {}, pokeables, words, bin, binRoom: roots.laundry, curb, pile,
    plan: { ...FAMILY_HOUSE, ground },
    start: { x: 1, z: 1.5, yaw: 0.35, pitch: 0 },
    arriveFrom: (from) => (from === 'room' ? { x: OUTSIDE.minX + 1.3, z: OUTSIDE.side.z, yaw: -Math.PI / 2, pitch: 0.02 } : { x: OUTSIDE.gate.x, z: OUTSIDE.maxZ - 1.3, yaw: 0, pitch: 0.06 }),
    // Every way out: into town, and the back way to the laundromat.
    ways: [
      { box: new THREE.Box3(V(OUTSIDE.gate.x - 0.7, 0, OUTSIDE.maxZ - 0.15), V(OUTSIDE.gate.x + 0.7, 1.6, OUTSIDE.maxZ + 0.25)), to: () => leadsTo('family', jobs()) },
      { box: new THREE.Box3(V(OUTSIDE.minX - 0.25, 0, OUTSIDE.side.z - 0.7), V(OUTSIDE.minX + 0.15, 1.6, OUTSIDE.side.z + 0.7)), to: () => leadsTo('family', jobs(), 'side') },
    ],
    blocks: (y) => [drawing, bin.collider, ...keepsakes.blocks(y), ...FAMILY_HOUSE.blocks(y)].filter((solid) => solid !== drawing || y < 2),
    chores: {},
    shut: doors.shut, sees: inside.sees, wayTo: inside.wayTo,
    showAll() {
      inside.showAll()
      folks.showAll()
      keepsakes.showAll()
      gold.visible = true
      mirror.warm()
    },
    hideAgain: () => keepsakes.show(session().bought()),
    sleepers: [LEMOM, SODA_POP], dozes,
    ready: () => true,
    hello() {}, nag() {}, notYet() {}, landed({ in: where }) {
      if (where !== 'basket') return
      sound.swish()
      bin.swallow()
      say(BINDERELLA, 'swallowed')
    },
    mayMess() {
      screen.hint('Mess up HOME? With your mother standing right there?', 5)
      return false
    },
    messAgain() {},
    belongs: (thing, hit) => hit === bin,
    mood: (who, kind) => (dry && who === PHIL && kind === 'poked' ? PHIL.dry : undefined),

    open: () => ({
      room: FAMILY_HOUSE, things: [], surfaces: [], tools: [], calls: CALLS, cash: FAMILY_CASH, snacks: BREAKFAST,
      show() {
        welcomed = game.toldBefore('Lemom welcome')
        greeted = false
        morning = upAndAbout = 0
        spruceUp()
        keepsakes.show(session().bought())
        // Once the tin is empty, everybody knows about the door.
        const known = !session().hidden().includes('in the tin')
        known ? hatch.open(true) : hatch.shut()
        Object.assign(drawing, known ? AWAY : DRAWING)
        breakfast.restock(session().snacks())
        folks.show(!welcomed, dozes())
        if (dozes()) greeted = true // nobody shouts across the house at this hour
      },
    }),
    // from: where he was before this.
    arrived(from) {
      cameFrom = from
      screen.hint(nextUp(), 11)
    },
    // While his eyes are still closed. The first thing he sees is himself.
    wake() {
      keepsakes.hush()
      clean.enter({ bounds: FAMILY_HOUSE.bounds, blocks: this.blocks, ground, at: { x: bedAt.x + 0.98, y: UPSTAIRS, z: glass.z, yaw: -Math.PI / 2, pitch: 0.75 } })
      breakfast.restock(session().snacks())
      folks.settle(['flip', 'peek'])
      greeted = true
    },
    dawn: () => breakfast.restock(session().snacks()),
    woke() {
      say(VROOMHILDA, 'morning')
      morning = 90
      screen.hint('Good morning! Breakfast is on the table. Follow the arrow down to the kitchen', 14)
    },
    picked() {
      upAndAbout = 10
      screen.hint('Good choice. Go out of the front gate and into town', 8)
    },
    tired() {
      if (!session().snacks().length) return false
      screen.hint('Clean is pooped. There are pancakes on the kitchen table', 9)
      return true
    },
    get eating() { return breakfast.busy },
    snackSpot: () => (session().snacks().length && !breakfast.busy ? breakfast.top : null),
    jolt() {},
    guide() {
      if (screen.talking) return null
      if (!welcomed) return folks.her.center.setY(folks.her.top)
      if (morning && session().snacks().length) return breakfast.top
      if (invited()) return gate
      if (post()) return mail.top
      if (Math.hypot(clean.body.x - gate.x, clean.body.z - gate.z) < 2.2) upAndAbout = 0
      return upAndAbout > 0 ? (caller() || session().board().length || thrownBy(jobs()) ? gate : bedTop) : null
    },

    // far: how far he can see before there's a wall.
    hand(ray, far) {
      const reach = Math.min(2.3, far + 0.2)
      const close = folks.both.map((one, i) => ({ i, along: folks.hugs.on ? null : inside.inReach(ray, one, reach) })).filter(({ along }) => along).sort((a, b) => a.along - b.along)[0]
      const atMail = (room) => room === 'outside' && inside.inReach(ray, mail, reach)
      if (screen.talking) return close || atMail(here()) ? { words: 'go on', run: screen.hurry } : null
      if (post() && welcomed && atMail(here())) return { words: 'read the letter', run: read }
      const item = breakfast.busy ? null : breakfast.aim(ray)
      if (item && far > 0.6) return { words: 'eat a pancake', run: () => eat(item) }
      if (!hatch.isOpen && inside.inReach(ray, hatch, reach)) return { words: 'look behind the drawing', run: lift }
      const nook = inside.nookAt(ray, far)
      if (nook) return nook
      if (close) return { words: `talk to ${folks.both[close.i].who.name}`, run: () => chat(close.i) }
      if (!session().held() && here() === 'bedroom' && inside.inReach(ray, bed, 2.4)) return { words: 'go to bed', run: goToBed }
      return null
    },

    // Somebody brought a stain.
    smells: () => game.add(sponge.who, 'smelled'),
    update(dt, { calm, helper, lookAt, mouth, stuffed, time, weary }) {
      const room = here()
      gold.visible = golden
      mail.waiting = welcomed && Boolean(post())
      upAndAbout = Math.max(0, upAndAbout - dt)
      morning = Math.max(0, morning - dt)
      chatted = chatted.map((left) => Math.max(0, left - dt))
      const talks = screen.talking && [LEMOM, SODA_POP].includes(mouth.speaker)
      if (room === 'living' && !screen.busy && !greeted) welcomed ? cameFrom !== null && greet() : welcome()
      const drawn = inside.look(dt, { residents: folks.walkers, mouth, time })
      folks.update(dt, time, {
        drawn, mouth,
        held: folks.both.map((_, i) => chatted[i] > 0 || talks || (screen.talking && !welcomed)),
        stay: !welcomed ? folks.both.map(({ welcome: spot }) => spot) : morning && room !== 'outside' ? ['flip', 'peek'] : dozes() ? ['sleep', 'sleep'] : [],
        dozes: dozes(),
      })
      keepsakes.update(dt, time, world, { drawn, mouth, calm, room, reading: folks.him.life.there && folks.him.life.doing === 'paper' })
      rooms.kitchen.savings.level = 1 - Math.exp(-session().money() / 320)
      breakfast.talking = mouth.speaker === PANCAKES ? mouth.open : 0
      if (drawn.includes('kitchen')) {
        sponge.talking = mouth.speaker === sponge.who ? mouth.open : 0
        sponge.update(dt, { lookAt })
      }
      if (drawn.includes('kitchen') || breakfast.busy) breakfast.update(dt, { hand: clean.freeHandAt, yaw: clean.look.yaw, lookAt, eager: morning > 0 || weary > 0, calm })
      bin.talking = mouth.speaker === BINDERELLA ? mouth.open : 0
      bin.update(dt, { lookAt, calm, hungry: stuffed && helper === bin, onMunch: () => sound.munch() })
      pile.update(dt, { lookAt, calm, wanted: session().bare(), time })
      inside.glow(dt, keepsakes.dim)
    },
    parts: { inside, rooms, folks, breakfast, mirror, hatch, roots, bin, doors, keepsakes },
  }
}
