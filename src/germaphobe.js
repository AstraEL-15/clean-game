// Ms. Germaphobe's place: what there is to do, how she reacts, and where the money is.
import * as THREE from 'three'
import { DORIAN, DORIS, GARAGE, HALLWAY, HER_HABITS, HER_HOUSE, HER_SIZE, ISADORA, KNOX, LIVING_ROOM, MISTY, OUTSIDE, RINSEWORTH, UPSTAIRS } from './herhouse.js'
import { DUMPLING, LUCINDA, ROLANDA, SNOREEN, THE_TAPS } from './herlines.js'
import { DUSTIN, GERMAPHOBE, JOBS, PARTY_RUG, RUGBERT, SPRITZ, TABLETHA, VLAD } from './jobs.js'
import { BIG_DAY } from './bigday.js'
import { createBin } from './bin.js'
import { createGermaphobe } from './bubble.js'
import { createCoffeeTable } from './coffeetable.js'
import { createDoors } from './doors.js'
import { createGarage } from './garage.js'
import { createFlood } from './herflood.js'
import { LAUNDRY_FLOOD, SOCKRATES } from './flood.js'
import { createGarden } from './garden.js'
import { createHallway, soapyStripes } from './hallway.js'
import { createBigDay } from './herbigday.js'
import { createHerDay } from './herday.js'
import { createKitchenFire } from './herfire.js'
import { createHerKitchen } from './herkitchen.js'
import { createPoolTrouble } from './herpool.js'
import { TROUBLE } from './hertrouble.js'
import { KITCHEN_FIRE } from './kitchenfire.js'
import { createLaundry } from './laundry.js'
import { createLaundryRoom } from './laundryroom.js'
import { createLife } from './life.js'
import { SUN, createLivingRoom } from './livingroom.js'
import { ease, group, mesh, toon } from './look.js'
import { createPatch } from './patch.js'
import { createPaths } from './paths.js'
import { POOL_TROUBLE } from './pooltrouble.js'
import { confetti, createRug } from './rug.js'
import { createStairwell } from './stairwell.js'
import { createSprayBottle, createVacuum } from './tools.js'
import { createBathroom, createBedroom, createLanding } from './upstairs.js'
import { sunshine } from './walls.js'

const JOB = JOBS.germaphobe

// Two spare lids, worn as hats.
function hats() {
  const tin = toon(0x8fe3cf, { rim: 0.6 })
  const knob = toon(0xff5f93)
  return [0.14, 0.2].map((y, i) => {
    const size = 0.17 - i * 0.055
    const hat = group(
      mesh(new THREE.SphereGeometry(size, 26, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.42, 1), tin),
      mesh(new THREE.CylinderGeometry(size * 1.05, size * 1.05, 0.016, 26), knob),
    )
    hat.position.set(i * 0.02 - 0.01, y, 0.17)
    hat.rotation.z = i ? 0.14 : -0.08
    return hat
  })
}

export function createGermaphobePlace(game) {
  const { camera, cash, clean, particles, screen, sound, say, session, world } = game
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x55c8f5)
  // Every room is its own group, so the ones you can't see don't have to be drawn.
  const roots = Object.fromEntries(Object.keys(HER_HOUSE.rooms).map((name) => [name, group()]))
  const paper = soapyStripes()
  const rooms = {
    living: createLivingRoom(roots.living), hallway: createHallway(roots.hallway), kitchen: createHerKitchen(roots.kitchen, SUN), laundry: createLaundryRoom(roots.laundry),
    stairwell: createStairwell(roots.stairwell, paper), landing: createLanding(roots.landing, paper), bedroom: createBedroom(roots.bedroom), bathroom: createBathroom(roots.bathroom),
    garage: createGarage(roots.garage), outside: createGarden(roots.outside),
  }
  // What's painted behind the windows makes way for the real thing.
  const views = []
  scene.add(...Object.values(roots))
  scene.traverse((thing) => thing.name === 'view' && views.push(thing))
  const doors = createDoors(HER_HOUSE, {
    Doris: { who: DORIS, paint: 0x8fe3cf, panel: 0xc9f5e6, says: [[['HALLWAY', 80], ['WEAR A HAT', 50]], [['LIVING ROOM', 80], ['NO LIVING', 56]]] },
    Isadora: { who: ISADORA, paint: 0xffc93f, panel: 0xffe28a, says: [[['KITCHEN', 80], ['LOOK, DO NOT LICK', 46]], [['HALLWAY', 80], ['DID YOU RINSE?', 50]]] },
    Dorian: { who: DORIAN, paint: 0x4f9df0, panel: 0x8cc4ff, says: [[['LAUNDRY', 80], ['KNOCK. SOFTLY.', 50]], [['HALLWAY', 80], ['WAVE GOODBYE', 50]]] },
    Knox: { who: KNOX, paint: 0xe0345f, panel: 0xff6f8f, says: [[['OUTSIDE', 80], ['ARE YOU SURE?', 54]], [['DO NOT', 90], ['TOUCH', 90]]] },
    Snoreen: { who: SNOREEN, paint: 0xb69af5, panel: 0xd9c9ff, says: [[['BEDROOM', 80], ['NO SLEEPING', 56]], [['LANDING', 80], ['GOOD MORNING', 52]]] },
    Lucinda: { who: LUCINDA, paint: 0x37c8a8, panel: 0x9af0dc, says: [[['BATHROOM', 80], ['BRING SOAP', 56]], [['LANDING', 80], ['DID YOU WASH?', 52]]] },
    Rolanda: { who: ROLANDA, paint: 0xffc93f, panel: 0xffe28a, says: [[['OUTSIDE', 80], ['DIRT LIVES THERE', 46]], [['GARAGE', 84], ['NO CARS', 64]]] },
  })
  // Three lamps for the whole house. They go wherever there's a room to light, so ten rooms cost no more than three,
  // and there are always three, so opening a door never makes the computer stop and think.
  const hall = (HALLWAY.minZ + HALLWAY.maxZ) / 2
  const lit = {
    living: [0xffd9f0, -0.4, 2.2, 0.4], hallway: [0xffe3c2, -0.3, 2.2, hall], kitchen: [0xfff0c4, 0.7, 2.2, 7.3], laundry: [0xdcefff, -3, 2.2, 6.4],
    stairwell: [0xffe3c2, -4.9, 4.4, hall], landing: [0xffe3c2, 0, UPSTAIRS + 2.2, hall], bedroom: [0xffd9f0, 0.3, UPSTAIRS + 2.2, 0.6], bathroom: [0xd8fff4, 0.8, UPSTAIRS + 2.2, 7.2],
    garage: [0xfff0c4, GARAGE.car.x, 2.3, GARAGE.car.z],
  }
  const HOT = new THREE.Color(0xff7a26)
  const HEARTH = new THREE.Vector3(0.75, 1.75, 8.7)
  const disco = new THREE.Color()
  const party = new THREE.Color()
  const lamps = Array.from({ length: 3 }, () => ({ room: null, light: new THREE.PointLight(0xffffff, 0, 8, 1.6) }))
  function light(rooms, dt) {
    const wanted = [...new Set(rooms)].filter((name) => lit[name]).slice(0, lamps.length)
    for (const lamp of lamps) {
      const stays = wanted.includes(lamp.room)
      const glow = lamp.room === 'kitchen' ? fire.glow : 0
      const flicker = glow && !world.calm ? 1 + glow * (0.16 * Math.sin(game.time() * 13) + 0.1 * Math.sin(game.time() * 29)) : 1
      const dark = lamp.room === 'living' ? bigDay.dark : 0
      lamp.light.intensity = ease(lamp.light.intensity, stays ? (3.4 + 2.2 * glow) * flicker * (1 - 0.35 * dark) : 0, stays ? 9 : 16, dt)
      if (dark || lamp.party) {
        lamp.light.color.lerp(disco.set(lit.living[0]).lerp(bigDay.tint(party), dark * 0.8), dark ? 1 - Math.exp(-5 * dt) : 1)
        lamp.party = dark > 0
      }
      if (glow || lamp.lit) {
        // The fire borrows the lamp, because it lights the room better anyway.
        const [color, ...at] = lit.kitchen
        lamp.light.color.set(color).lerp(HOT, glow * 0.85)
        lamp.light.position.set(...at).lerp(HEARTH, glow * 0.75)
        lamp.lit = glow > 0
      }
      if (stays || lamp.light.intensity > 0.05) continue
      lamp.room = wanted.find((name) => !lamps.some(({ room }) => room === name)) ?? null
      if (!lamp.room) continue
      const [color, x, y, z] = lit[lamp.room]
      lamp.light.color.set(color)
      lamp.light.position.set(x, y, z)
    }
  }
  // Every opening is a window into the next room: if it's not in view, that room isn't drawn.
  const openings = Object.fromEntries(HER_HOUSE.doors.map(({ id, across, x, z, floor, width, height }) => [
    id, new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x, floor + height / 2, z), new THREE.Vector3(across === 'x' ? 0.3 : width, height, across === 'x' ? width : 0.3)).expandByScalar(0.4),
  ]))
  const frame = new THREE.Frustum()
  const view = new THREE.Matrix4()
  const inView = ({ id }) => openings[id].distanceToPoint(camera.position) < 0.5 || frame.intersectsBox(openings[id])
  // A room that isn't drawn can't keep the sun out either, so its openings get a shade. You can't see it, but the sun can.
  const cloth = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide })
  const shades = HER_HOUSE.doors.filter(({ side }) => !side).map(({ between, across, x, z, floor, width, height }) => {
    const shade = new THREE.Mesh(new THREE.PlaneGeometry(width + 0.1, height + 0.1), cloth)
    shade.position.set(x, floor + height / 2, z)
    shade.rotation.y = across === 'x' ? Math.PI / 2 : 0
    shade.castShadow = true
    scene.add(shade)
    return { shade, between }
  })
  const sky = new THREE.HemisphereLight(0xf2ecff, 0xffb7c9, 2.2)
  const sun = sunshine(SUN, { middle: new THREE.Vector3(-0.8, 1, 3.5), wide: 8, tall: 6 })
  // Shadows only reach so far, so the sun follows him around: the floor he's on, or the bit of garden he's in.
  const shine = new THREE.Vector3(-0.8, 1, 3.5)
  function follow(room) {
    const { x, y, z } = clean.body
    const at = room === 'outside' ? [Math.round(x), 1, Math.round(z)] : room === 'garage' ? [1, 1, -5] : [-0.8, y > 2 ? 1 + UPSTAIRS : 1, 3.5]
    if (shine.x === at[0] && shine.y === at[1] && shine.z === at[2]) return
    const move = new THREE.Vector3(...at).sub(shine)
    shine.add(move)
    sun.position.add(move)
    sun.target.position.add(move)
  }
  const bright = [sky, sun].map(({ intensity }) => intensity)
  scene.add(doors.root, sky, sun, sun.target, ...lamps.map(({ light }) => light))
  const { bubble: seat, basket, rug: rugAt } = LIVING_ROOM
  const table = createCoffeeTable(LIVING_ROOM.table)
  const rug = createRug({
    who: RUGBERT, size: PARTY_RUG, at: [rugAt.x, rugAt.z], bits: confetti,
    colors: { wool: 0x4fd0bd, ring: 0xffffff, ink: 0x0d4a4c, base: 0x2a978b, tassels: 0xffffff },
  })
  const her = createGermaphobe(seat)
  const bin = createBin({ who: DUSTIN, at: [basket.x, basket.z], turn: -1.42, paint: 0xffffff, trim: 0x8fe3cf, extras: hats() })
  const tissues = createLaundry(HER_HOUSE, game.bounced)
  roots.living.add(table.root, rug.root, bin.root)
  scene.add(tissues.root, her.root) // these end up anywhere
  rug.onCrumb = game.crumb
  for (const { germs } of [table, her]) {
    germs.onScared = () => sound.eek()
    germs.onGone = game.germGone
  }

  // The first job is in here. Every other problem has its own room.
  const first = { table, rug, bubble: her }
  const messes = Object.fromEntries(JOB.problems.flatMap(({ id: problem, patches }) => patches.map((mess) => [mess.id, { ...mess, problem }])))
  const patches = Object.fromEntries(JOB.problems.flatMap(({ room, patches: messes }) => messes.map((mess) => {
    const patch = createPatch({ ...mess, ...TROUBLE[mess.id]() })
    patch.onCrumb = game.crumb
    if (patch.folk) Object.assign(patch.folk, { onGone: game.germGone, onScared: () => sound.eek() })
    roots[room].add(patch.root)
    return [mess.id, patch]
  })))
  const places = { ...first, ...patches }
  let made = {} // what each mess looks like. grown: after an emergency that got as big as it gets.
  const soil = (id) => {
    const big = session().emergency(messes[id]?.problem)?.grew
    places[id].soil(session().dirtPicture(id), (big && made.grown[id]) || made.mess[id], session().cleanliness(id) === 1)
  }
  const fire = createKitchenFire(game, { scene, roots, here: () => here(), soil, heat: rooms.kitchen.heat })
  const binTop = new THREE.Vector3(basket.x, basket.rim + 0.1, basket.z)
  const nooks = Object.entries(rooms).flatMap(([room, each]) => each.nooks.map((nook) => ({ ...nook, room })))
  const pokeables = [
    ...Object.values(rooms).flatMap((each) => each.pokeables),
    ...doors.pokeables,
    ...fire.pokeables,
    bin,
    { who: TABLETHA, get center() { return table.face.center }, radius: table.face.radius, react() { table.poke(); sound.giggle(400) } },
  ]
  // Thrown things can also hit her. You can't poke her, because everything you do there is wiping.
  const someone = (who) => pokeables.find((each) => each.who === who)
  const life = createLife(HER_HOUSE, { habits: HER_HABITS, random: Math.random, paths: createPaths(HER_HOUSE, HER_SIZE) })
  const day = createHerDay(her, life, {
    house: HER_HOUSE, habits: HER_HABITS, world,
    use: {
      platter: { missing: rooms.kitchen.missing },
      fridge: { open: rooms.kitchen.fridge },
      soap: { rinse: () => someone(RINSEWORTH).react(world) },
      mist: { spray: () => rooms.hallway.spray(world) },
      wash: { run: () => someone(THE_TAPS).react(world) },
    },
  })
  const { basin, flowers } = rooms.outside
  const pool = createPoolTrouble(game, { scene, her, life, day, basin, flowers, here: () => here(), soil })
  const flood = createFlood(game, { scene, root: roots.laundry, room: rooms.laundry, here: () => here(), soil })
  pokeables.push(...flood.pokeables)
  // Lint all around him, and nobody can get at it if he's in the way.
  Object.defineProperty(pokeables.find(({ who }) => who.name === 'Dwain'), 'gone', { get: () => patches.whirl.there })
  const bigDay = createBigDay(game, { house: JOB.id, count: JOB.problems.length + 1, roots, her, life, day, bodies: [...rooms.living.dancers, () => table.bop(), () => bin.bop()], here: () => here(), onTaken: () => (leaving = true) })
  pokeables.push(bigDay.pokeable)
  // Whatever got out of hand has something to say about most things. Never more than one of them at a time.
  const dramas = { [KITCHEN_FIRE.id]: fire, [POOL_TROUBLE.id]: pool, [LAUNDRY_FLOOD.id]: flood }
  const raging = () => Object.values(dramas).find(({ urgent }) => urgent)
  const taken = () => Object.values(dramas).flatMap(({ avoid }) => avoid())
  const target = { who: GERMAPHOBE, get center() { return her.center }, radius: her.radius + 0.14, react() { her.poke(); sound.bloop() } }
  const { curb } = rooms.outside
  const curbTop = curb.center.clone().setY(1.3)
  const frontDoor = new THREE.Vector3(HALLWAY.maxX + 0.35, 1.5, OUTSIDE.path.z)
  const done = () => session().jobs()[JOB.id] === 'done'
  const problem = (id) => JOB.problems.find((each) => each.id === id)
  const problemWith = (task) => JOB.problems.find(({ tasks }) => tasks.some(({ id }) => id === task))
  // The one that came back, if any: { problem, round }.
  const again = () => session().trouble(JOB.id)
  const pickLine = ({ id, pick, picks }) => (again()?.problem === id ? picks[(again().round - 1) % picks.length] : pick)
  const stillOpen = () => session().problems(JOB.id).filter(({ solved }) => !solved)
  const inside = (problemId) => { // the middle of a problem's room
    const { room, spot } = problem(problemId)
    if (spot) return new THREE.Vector3(...spot)
    const { minX, maxX, minZ, maxZ, floor = 0 } = HER_HOUSE.rooms[room]
    return new THREE.Vector3((minX + maxX) / 2, floor + 1.4, (minZ + maxZ) / 2)
  }
  // The next thing with germs on it. Her bubble comes last.
  const untidy = () => ['table', 'rug', 'bubble'].find((id) => session().cleanliness(id) < 1)
  // She only lets him start once he has her tools.
  const ready = () => JOB.lends.every((tool) => session().pockets().kept.includes(tool))
  const here = () => HER_HOUSE.roomAt(clean.body.x, clean.body.z, clean.body.y) ?? 'outside'
  const hidden = new Set()
  let glint = 2
  let repeats = 0 // how often he has solved something twice
  let greeted = false
  let leaving = false // paid, and maybe wondering where the way out was
  let scold = 0 // seconds until she'll mention the running again
  let seeking = 0 // seconds left of pointing at what's still dirty
  let aimedAtHer = false
  const stood = new THREE.Vector3() // where he was, a moment ago
  let chatted = 0 // seconds she still stands still for him
  let glee = 0 // seconds of being happy about a clean house
  let floated = 0 // seconds until she'll mention being walked into again
  const herRoom = () => HER_HOUSE.roomAt(life.at.x, life.at.z, life.at.y)

  const line = (text, speaker = GERMAPHOBE) => ({ speaker, text })

  // Something floats out of her bubble and over to Clean.
  function lend(thing, after) {
    return () => {
      sound.bloop()
      her.bloop()
      return cash.gift(thing, her.center.add(new THREE.Vector3(-0.3, 0.35, 0.5)), (at) => {
        particles.bubbles(at, 26, 0.9)
        particles.stars(at, 14, 0.5)
        sound.pop()
        after()
      })
    }
  }
  function gifts() {
    const spritz = createSprayBottle()
    spritz.dress(true)
    spritz.bottle.position.y = 0.09
    spritz.bottle.scale.setScalar(1.25)
    const vlad = createVacuum()
    vlad.dress(true)
    vlad.head.position.y = -0.05
    vlad.head.rotation.x = 0.42 // so his face shows, not his nozzle
    vlad.head.scale.setScalar(1.05)
    return [
      lend(spritz.bottle, () => {
        session().borrow()
        game.showTools(['rag', 'spray'])
        sound.fanfare()
      }),
      line(SPRITZ.hello[0], SPRITZ),
      lend(vlad.head, () => {
        game.showTools()
        sound.organ()
      }),
      line(VLAD.hello[0], VLAD),
    ]
  }
  function reveal() {
    sound.reveal()
    for (const place of Object.values(first)) place.reveal()
    tissues.reveal()
    sound.jeer()
    for (const id of Object.keys(first)) particles.bubbles(places[id].toWorld([places[id].size.width / 2, places[id].size.height / 2], 0.1), 12, 0.9)
    return 3.1
  }

  // Gets on with her day, unless there's something to stand still for.
  function live(dt) {
    chatted = Math.max(0, chatted - dt)
    floated = Math.max(0, floated - dt)
    const still = stood.distanceTo(clean.body) < 0.6 * dt
    stood.copy(clean.body)
    if (pool.busy || bigDay.busy) return
    const wiping = her.touched < 1.6 || (aimedAtHer && still && session().cleanliness('bubble') < 1 && !session().held())
    aimedAtHer = false
    const lifted = life.lift
    const events = life.update(dt, {
      visitor: clean.body,
      held: !ready() || screen.talking || chatted > 0 || wiping,
      // Once her bubble is the last thing with germs on it, she waits where he can find her.
      stay: untidy() === 'bubble' && session().cleanliness('laundry') === 1 ? 'count' : fire.urgent ? 'mist' : pool.stay ?? bigDay.stay,
      avoid: taken(),
    })
    if (life.lift > 0.3 && lifted <= 0.3) {
      sound.bloop()
      her.bump(1.5)
      if (!floated && ready() && !screen.busy) say(GERMAPHOBE, 'floating', false)
      floated = 25
    }
    for (const { type, habit } of events) if (type === 'meets' && !screen.busy) say(GERMAPHOBE, life.arrived ? habit : 'rolling', false)
  }

  function meet() {
    const events = { reveal: [reveal], lend: gifts() }
    // Whatever she already gave him, she doesn't give twice.
    if (ready()) return
    greeted = true
    screen.converse(GERMAPHOBE.meeting.flatMap((step) => events[step] ?? [line(step)]), {
      onEnd() {
        screen.hint(words.next.table, 12)
        game.save()
      },
    })
  }
  function chat() {
    if (screen.talking) return screen.hurry()
    if (pool.busy || bigDay.busy) return
    her.poke()
    chatted = 4
    if (!ready()) meet()
    else if (fire.urgent) say(GERMAPHOBE, 'fire')
    else if (pool.chat() && Math.random() < 0.6) say(GERMAPHOBE, pool.chat())
    else if (bigDay.invited()) (screen.say(GERMAPHOBE, BIG_DAY.still), bigDay.invite())
    else if (!done() || !stillOpen().length) say(GERMAPHOBE, !done() ? 'waiting' : session().celebrated(JOB.id) ? 'perfect' : 'chat')
    else if (session().doneForToday()) say(GERMAPHOBE, 'tomorrow')
    else {
      const chosen = problem(session().chosen())
      screen.say(GERMAPHOBE, chosen ? pickLine(chosen) : again() ? GERMAPHOBE.morningAgain[1] : GERMAPHOBE.morning[2])
      screen.hint(chosen ? words.next[chosen.tasks.find(({ id }) => session().cleanliness(id) < 1)?.id] ?? words.pick : words.pick, 9)
      if (chosen) seeking = 8
    }
  }

  // Hidden money: looks, grabs, and lets the owner have an opinion about it.
  function search(nook) {
    nook.open()
    const amount = session().find(nook.id)
    clean.reachFor(() => nook.center, 0.6)
    sound.fwump()
    if (!amount) return
    say(nook.who, 'found')
    game.pocket(nook.from, amount)
    particles.stars(nook.from, 16, 0.4)
    screen.hint(`You found <b>$${amount}</b>! Finders keepers`, 5)
    game.save()
  }
  const inReach = (ray, { center, radius }, far = 2.95) => {
    const along = center.clone().sub(ray.origin).dot(ray.direction)
    return along > 0 && along < far && ray.distanceToPoint(center) < radius ? along : null
  }

  const each = (say) => Object.fromEntries(JOB.problems.flatMap(({ patches: messes }) => messes.map((mess) => [mess.id, say(mess)])))
  const tasks = (kind) => Object.fromEntries(JOB.problems.flatMap((problem) => problem.tasks.filter((task) => task[kind]).map((task) => [task.id, task[kind]])))
  const words = {
    fresh: { title: 'Somebody needs you', blurb: '', go: 'Go in' },
    dirty: 'Ms. Germaphobe is still counting germs. Out loud.',
    get spotless() { return stillOpen().length ? 'The living room is spotless. The REST of the house has news for you.' : 'Not one germ left. She checked. Twice.' },
    rightTool: {
      table: 'Tabletha needs spray, then the rag. Press <kbd>2</kbd>, then <kbd>1</kbd>',
      rug: 'Confetti needs the vacuum. Press <kbd>3</kbd>',
      bubble: 'Bubbles need the rag. Press <kbd>1</kbd>',
      ...each(({ mess }) => (mess === 'crumbs' ? 'That needs the vacuum. Press <kbd>3</kbd>' : 'That needs the rag. Press <kbd>1</kbd>. If it is sticky, spray it first')),
    },
    next: {
      table: 'The coffee table is crawling! Press <kbd>2</kbd> to spray the slime, then <kbd>1</kbd> to wipe',
      rug: 'The germs had a party on the rug. Press <kbd>3</kbd> and vacuum it up',
      laundry: 'Suspicious tissues everywhere! Press <kbd>E</kbd> to grab one, then <kbd>E</kbd> to throw it in Dustin Bin',
      curb: 'Dustin Bin is FULL! Press <kbd>E</kbd> to pick him up. He goes out to the curb, by the garden gate',
      bubble: 'Now her bubble. Press <kbd>1</kbd> and wipe off the fog',
      ...each(({ next }) => next),
      ...tasks('next'),
    },
    legend: {
      table: '<b style="color:#4df2ff">Blue</b>: rag. <b style="color:#ff7db0">Pink</b>: spray, then rag.',
      rug: '<b style="color:#ffd21f">Yellow</b>: vacuum.',
      laundry: '<b style="color:#ff9d52">Orange</b>: press E.',
      curb: '<b style="color:#ffffff">Dustin Bin</b>: out to the curb.',
      bubble: '<b style="color:#4df2ff">Blue</b>: rag. <b style="color:#ff7db0">Pink</b>: spray, then rag.',
      ...each(({ mess }) => (mess === 'crumbs' ? '<b style="color:#ffd21f">Yellow</b>: vacuum.' : '<b style="color:#4df2ff">Blue</b>: rag. <b style="color:#ff7db0">Pink</b>: spray, then rag.')),
      ...tasks('legend'),
    },
    pick: 'So many disasters, so little time. Press <kbd>Tab</kbd> to pick one, or just start cleaning',
    tomorrow: 'One disaster a day is plenty. Go home and get some sleep. Tomorrow you can pick the next one',
    get nothing() { return !stillOpen().length ? 'Nothing left to find. The whole house is spotless.' : session().doneForToday() ? words.tomorrow : words.pick },
    get allDone() {
      if (bigDay.invited()) return bigDay.words.invited
      if (session().treasure(JOB.id) === 'open') return bigDay.words.opened
      if (!stillOpen().length) return 'Not one germ left! Follow the arrow to the garden gate and press <kbd>E</kbd> to go home, or <kbd>R</kbd> to let the germs back in for fun'
      return session().doneForToday() ? 'That is enough for one day! Follow the arrow to the garden gate and press <kbd>E</kbd> to go home. Your bed is waiting' : words.pick
    },
    full: {
      rag: 'Your rag is FILTHY. Follow the arrow to <b>Lord Rinseworth</b>, in the laundry room, and click to toss it in',
      vacuum: 'Vlad is STUFFED. Click on <b>Dustin Bin</b>, the white bin, to empty him',
    },
    takeRag: 'Now a clean one! Press <kbd>E</kbd> on <b>Julius Creaser</b>, folded on top of the dryer',
    binFull: 'Dustin Bin is FULL. Press <kbd>E</kbd> to pick him up. He goes out to the curb, by the garden gate',
    carry: 'Got him! Follow the arrow out to <b>Dumpling</b>, at the curb, and press <kbd>E</kbd> to tip him out',
    goes: { basket: 'toss it in Dustin Bin' },
    basket: 'Dustin Bin',
    get meet() { return here() === 'living' ? 'Talk to Ms. Germaphobe. She is in the bubble. Press <kbd>E</kbd>' : words.follow },
    follow: 'Ms. Germaphobe is in the living room. Follow the arrow! Doors open by themselves',
  }

  return {
    scene, places, pokeables, words, ready,
    bin, binRoom: roots.living, curb, pile: rooms.laundry.pile,
    targets: [...pokeables, target],
    plan: HER_HOUSE,
    start: { x: 0.95, z: 1.75, yaw: 0.02, pitch: -0.16 },
    arrive: { x: OUTSIDE.gate.x - 1.3, z: OUTSIDE.gate.z, yaw: Math.PI / 2, pitch: 0.02 },
    door: { box: new THREE.Box3(new THREE.Vector3(OUTSIDE.maxX - 0.15, 0, OUTSIDE.gate.z - 0.7), new THREE.Vector3(OUTSIDE.maxX + 0.2, 1.5, OUTSIDE.gate.z + 0.7)), top: new THREE.Vector3(OUTSIDE.maxX - 0.1, 1.5, OUTSIDE.gate.z) },
    // What's in his way with his feet at y. The living room has its own, closer-fitting boxes.
    blocks: (y) => [
      fire.collider,
      ...(y < 2 ? [...rooms.living.colliders, { minX: -1.7, maxX: -0.3, minZ: -1.4, maxZ: -0.6 }, bin.collider] : []),
      ...HER_HOUSE.blocks(y).filter((solid) => !LIVING_ROOM.solids.includes(solid)),
    ],
    chores: {
      ...game.choresFrom(places),
      laundry: { who: DUSTIN, find: tissues.find, middle: () => binTop.clone(), celebrate: () => bin.swallow() },
      fire: { who: fire.pokeables[1].who, find: fire.seek, middle: fire.middle, celebrate: fire.out },
      dip: { who: GERMAPHOBE, find: pool.seek, middle: pool.middle, celebrate: pool.out },
      sock: { who: SOCKRATES, find: flood.seek, middle: flood.middle, celebrate: flood.out },
      curb: { who: DUMPLING, find: () => (bin.react(world), particles.stars(binTop, 16, 0.6)), middle: () => curbTop.clone(), celebrate() {} },
    },
    voices: { her: GERMAPHOBE },
    hello() {},
    nag: () => say(GERMAPHOBE, 'nag'),
    // Where the front door leads.
    leadsTo: () => 'room',
    // Doors you can't see past right now.
    shut: doors.shut,
    // Whether someone is in a room you can look into. Doors are in both of theirs.
    sees(someone) {
      const { x, y, z } = someone.center
      return doors.pokeables.includes(someone) || (roots[HER_HOUSE.roomAt(x, z, y)]?.visible ?? true)
    },
    showAll() {
      Object.values(roots).forEach((root) => (root.visible = true))
      Object.values(patches).forEach((patch) => patch.showAll())
      fire.showAll()
      pool.showAll()
      flood.showAll()
      bigDay.showAll()
      day.showAll()
    },
    // The way to a spot in another room starts at a door.
    wayTo(at) {
      const door = HER_HOUSE.way(here(), HER_HOUSE.roomAt(at.x, at.z, at.y) ?? 'outside')
      return door ? new THREE.Vector3(door.x, door.floor + 1.75, door.z).lerp(new THREE.Vector3(clean.body.x, clean.body.y + 1.75, clean.body.z), 0.14) : at
    },
    // Whatever fills both his arms, if it isn't Dustin.
    get armful() { return [pool.armful, flood.armful].find(({ holding }) => holding) ?? fire.armful },
    leave() {
      Object.values(dramas).forEach((drama) => drama.reset())
      bigDay.reset()
    },
    turned: (id) => dramas[id].turned(),
    mood: flood.mood,
    // With something on fire, nobody makes small talk.
    mutter: (who) => Object.values(dramas).some((drama) => drama.mutter(who)),
    // Whoever is close enough to be heard. She's always close enough.
    earshot: (who) => (here() === 'living' || Object.values(patches).some((patch) => patch.who === who && patch.root.parent === roots[here()]) ? who : GERMAPHOBE),
    // What matters now: today's problem, and the first job for as long as it isn't finished.
    toDo: () => [...(problem(session().chosen())?.tasks ?? []), ...JOB.tasks].map(({ id }) => id).filter((id) => !patches[id] || session().has(id)),
    // Everything that gets to celebrate when this was the last of it.
    party: (task) => (problemWith(task) ?? JOB).tasks.map(({ id }) => id),
    // The rest of the house stays the way it is when the living room is messed up again.
    keeps: () => session().keep(),
    // One problem a day.
    tomorrow() {
      say(GERMAPHOBE, 'tomorrow')
      screen.hint(words.tomorrow, 8)
    },
    // One emergency at a time, too.
    urgent() {
      const drama = raging()
      say(GERMAPHOBE, drama === pool ? 'firstWater' : 'firstThings')
      screen.hint(words.next[JOB.problems.find(({ id }) => dramas[id] === drama).emergency.task], 8)
      drama.seek()
    },
    picked(id) {
      seeking = 9
      if (!screen.talking) screen.say(GERMAPHOBE, pickLine(problem(id)))
      screen.hint(words.next[problem(id).tasks.find((task) => session().cleanliness(task.id) < 1)?.id] ?? words.pick, 12)
    },

    open(seed) {
      const { mess, grown, ...setup } = JOB.open(seed)
      made = { mess, grown }
      return {
        ...setup,
        show() {
          // Whatever she was up to while he was away. The first time, she's waiting for him.
          pool.show()
          flood.show()
          bigDay.show()
          const could = HER_HABITS.filter(({ id }) => !taken().includes(id))
          life.settle(pool.stay ?? bigDay.stay ?? (ready() && untidy() !== 'bubble' ? could[Math.floor(Math.random() * could.length)].id : 'count'))
          day.jump()
          for (const [id, place] of Object.entries(places)) {
            if (session().has(id)) soil(id)
            else place.clear()
          }
          fire.show()
          rooms.garage.beach(patches.splats.there)
          tissues.scatter(session().things())
          if (ready()) return tissues.reveal()
          // Spotless, as far as anyone can see.
          for (const place of Object.values(first)) place.hide()
          tissues.hide()
        },
      }
    },
    // The first look around.
    arrived() {
      if (screen.talking) return
      if (done() && stillOpen().length) {
        if (session().doneForToday()) return this.tomorrow()
        say(GERMAPHOBE, again() ? 'morningAgain' : 'morning')
        screen.hint(session().chosen() ? words.next[this.toDo().find((id) => session().cleanliness(id) < 1)] : words.pick, 14)
        if (session().chosen()) seeking = 9
        raging()?.seek()
      } else if (bigDay.invited()) {
        screen.say(GERMAPHOBE, BIG_DAY.still)
        bigDay.invite()
      } else if (ready()) screen.say(GERMAPHOBE, GERMAPHOBE.hello[1])
      else {
        screen.say(GERMAPHOBE, GERMAPHOBE.hello[0])
        screen.hint(words.follow, 12)
      }
    },
    // Germs come back only once she has paid, and only for fun.
    mayMess() {
      if (done()) return true
      screen.hint('Ms. Germaphobe would FAINT. Finish her list first', 5)
      return false
    },
    messAgain() {
      for (const place of Object.values(first)) place.hide()
      reveal()
      say(GERMAPHOBE, 'messAgain')
    },
    notYet() {
      if (screen.talking) return
      say(GERMAPHOBE, 'notYet')
      her.poke()
      screen.hint(words.meet, 6)
    },

    // far: how far he can see before there's a wall.
    hand(ray, far) {
      const hot = fire.hand(ray) ?? pool.hand(ray) ?? flood.hand(ray) ?? bigDay.hand(ray)
      if (hot) return hot
      const talking = !pool.busy && (her.aim(ray, Math.min(2.3, far)) || inReach(ray, target, Math.min(2.3, far)))
      aimedAtHer = Boolean(talking)
      const nook = nooks.filter(({ id, room }) => hidden.has(id) && roots[room].visible).map((each) => ({ each, along: inReach(ray, each, Math.min(2.95, far + 0.2)) })).filter(({ along }) => along).sort((a, b) => a.along - b.along)[0]
      if (nook && !talking && !screen.talking) return { words: nook.each.words, run: () => search(nook.each) }
      if (talking) return { words: screen.talking ? 'go on' : `talk to ${GERMAPHOBE.name}`, run: chat }
      return null
    },
    belongs: (thing, hit) => hit === bin,
    // Dustin opens up as soon as something is on its way.
    tossed: (on) => on === 'basket' && bin.take(world, 0.8),
    landed() {
      sound.swish()
      particles.stars(binTop, 12, 0.5)
      bin.swallow()
      say(DUSTIN, 'swallowed')
    },
    // One thing off her list.
    crossedOff(id) {
      if (id === 'curb') game.add(DUSTIN, 'emptied')
      if (GERMAPHOBE.taskDone[id]) screen.add(GERMAPHOBE, GERMAPHOBE.taskDone[id][0])
    },
    paid() {
      this.thank(GERMAPHOBE.paying)
    },
    solved(id) {
      if (id === 'her garage') rooms.garage.beach(false)
      if (dramas[id] === pool) pool.swims()
      const { solved, solvedLate = solved } = problem(id)
      const lines = session().emergency(id)?.turned ? solvedLate : solved
      if (session().celebrated(JOB.id)) return this.thank(GERMAPHOBE.solvedAgain[repeats++ % GERMAPHOBE.solvedAgain.length])
      this.thank([...lines, ...(stillOpen().length ? [GERMAPHOBE.enough] : BIG_DAY.news)])
    },
    // Whatever she says when something's done, with his pay somewhere in the middle.
    thank(steps) {
      const pay = () => {
        sound.bloop()
        sound.register()
        her.bloop()
        // Out in the garden, it comes flying out of the front door. If she's in another room, it comes around the corner.
        const from = her.center.add(new THREE.Vector3(-0.35, 0.3, 0.6))
        return game.payUp(life.outdoors && here() === 'outside' ? from : here() === 'outside' ? frontDoor : this.wayTo(from))
      }
      screen.converse([() => 0.8, ...steps.map((step) => (step === 'pay' ? pay : line(step)))], {
        now: false,
        onEnd() {
          if (bigDay.invited()) return bigDay.invite()
          leaving = true
          screen.hint(words.allDone, 14)
        },
      })
    },
    tired: () => false,
    eating: false,
    snackSpot: () => null,
    jolt: () => table.poke(),
    // Who to walk up to first.
    guide() {
      if (Math.hypot(clean.body.x - OUTSIDE.gate.x, clean.body.z - OUTSIDE.gate.z) < 2.5) leaving = false
      if (screen.talking) return null
      if (!ready()) return her.center.setY(1.56)
      const hot = fire.guide() ?? pool.guide() ?? flood.guide() ?? bigDay.guide()
      if (hot || raging()) return hot
      if (seeking > 0 && session().chosen()) {
        const spot = inside(session().chosen())
        return HER_HOUSE.roomAt(spot.x, spot.z, spot.y) === here() ? null : spot
      }
      if (seeking > 0) {
        // Only when it's in another room. In here, it glows.
        const tissue = session().things().find(({ state }) => state !== 'away')
        const spot = untidy() ? (untidy() === 'bubble' ? her.center : places[untidy()].toWorld([places[untidy()].size.width / 2, places[untidy()].size.height / 2])) : tissue ? new THREE.Vector3(tissue.x, tissue.y + 0.3, tissue.z) : session().cleanliness('curb') < 1 && !bin.gone && bin.center.clone().setY(bin.top)
        if (spot && HER_HOUSE.roomAt(spot.x, spot.z, spot.y) !== here()) return spot
      }
      return leaving && this.door.top
    },
    seek: () => (seeking = 8),

    update(dt, { calm, helper, job, lookAt, mouth, stuffed, things, time }) {
      const room = here()
      seeking = Math.max(0, seeking - dt)
      live(dt)
      doors.update(dt, world, { body: clean.body, flying: [...things.filter(({ state }) => state === 'flying'), ...flood.trail], resident: life.speed ? { ...life.at, outdoors: life.outbound } : null, speaker: mouth.speaker, open: mouth.open })
      const seen = HER_HOUSE.seen(room, doors.open())
      frame.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
      const drawn = HER_HOUSE.seen(room, doors.open(), inView)
      for (const [name, each] of Object.entries(rooms)) {
        roots[name].visible = drawn.includes(name)
        if (!roots[name].visible) continue
        each.talk(mouth.speaker, mouth.open)
        each.update(dt, time, world)
      }
      doors.show(drawn)
      fire.update(dt, time, { mouth, drawn })
      pool.update(dt, time, { drawn })
      flood.update(dt, time, { mouth, drawn })
      bigDay.update(dt, time, { mouth, drawn })
      sky.intensity = bright[0] * (1 - 0.68 * bigDay.dark)
      sun.intensity = bright[1] * (1 - 0.94 * bigDay.dark)
      her.root.visible = bigDay.busy ? drawn.includes('living') : pool.busy ? pool.drags || drawn.includes('outside') : day.rooms().some((name) => drawn.includes(name))
      if (!pool.busy && !bigDay.busy) day.update(dt, time, { loud: her.root.visible && Math.hypot(life.at.x - clean.body.x, life.at.z - clean.body.z) < 6 })
      for (const { shade, between } of shades) shade.visible = !between.every((name) => drawn.includes(name))
      for (const picture of views) picture.visible = !drawn.includes('outside')
      light([...drawn, ...seen], dt) // what he's looking at comes first
      follow(room)
      if (room === 'hallway') rooms.hallway.walk(dt, clean.body, () => screen.busy || say(MISTY, 'passed', false), world)
      else rooms.hallway.forget()
      // She can hear everything from in there.
      scold -= dt
      if (clean.running && room !== 'outside' && scold < 0 && !screen.busy) {
        scold = 50
        say(GERMAPHOBE, 'running', false)
      }
      if (GERMAPHOBE[room] && !screen.busy && !(ready() && (room === 'living' || room === herRoom()))) game.once(GERMAPHOBE, room)
      bin.talking = mouth.speaker === DUSTIN ? mouth.open : 0
      bin.update(dt, { lookAt, calm, hungry: (stuffed && helper === bin) || Boolean(session().held()), onMunch: () => sound.munch() })
      tissues.update(dt, { things, hand: clean.freeHandAt, yaw: clean.look.yaw, aimed: job?.grabs, bedTop: 99, pileAt: () => 0, calm })
      const spotless = !untidy() && session().cleanliness('laundry') === 1
      glee = spotless ? Math.max(0, glee - dt) : 9
      her.delighted = spotless && !bigDay.busy && (glee > 0 || screen.talking || life.chatting)
      // Hidden things give themselves away, a little.
      hidden.clear()
      for (const id of session().hidden()) hidden.add(id)
      for (const { id, restless } of nooks) restless(hidden.has(id))
      const shy = nooks.filter((nook) => nook.room === room && hidden.has(nook.id))
      if (shy.length && (glint -= dt) < 0) {
        glint = 2.6 + Math.random() * 2
        particles.stars(shy[Math.floor(Math.random() * shy.length)].from, 2, 0.16)
      }
    },
    parts: { fire: fire.parts, pool: pool.parts, flood: flood.parts, bigDay: bigDay.parts, table, rug, her, life, day, bin, tissues, doors, roots, lamps, shades, sun },
  }
}
