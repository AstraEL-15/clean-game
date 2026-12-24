// Muckingham on foot: one street, a lot of opinions, and Gee P.S. on Clean's palm, pointing the way.
import * as THREE from 'three'
import { ADOPTED, FOUND, GEE_PS } from './geelines.js'
import { FLOORUNDER } from './flounderlines.js'
import { CORKY, EMPTY, LITTERALLY, NEIGHBORS, SOMEBODY, WAGGLES } from './townlines.js'
import { FILLERS, PLACES, PLAZA, POND, STANDS, TOWN, TUB, WATER, bounded, createGuide, doorstep, ground, inset, onRunway, onStreet, standsAt, toSolids } from './townmap.js'
import { FRONTS } from './townfronts.js'
import { CALLS, JOBS } from './jobs.js'
import { createAirmail } from './airmail.js'
import { createBushCar } from './bushcar.js'
import { createCleanOff } from './cleanoff.js'
import { createPulp } from './pulp.js'
import { createEncounters } from './encounters.js'
import { createFeelings } from './feelings.js'
import { createGadget } from './geeps.js'
import { createStreetfolk } from './townfolk.js'
import { createRamps, createWaggles } from './waggles.js'
import { createWagon } from './wagon.js'
import { createClouds, createLand, createPond, createWords, greenery, trees } from './townland.js'
import { house, laundromat } from './townhouses.js'
import { homeOf, letsIn, nextStop, worksFor } from './homes.js'
import { LATE } from './nightlines.js'
import { LIGHT_FROM, createDaylight } from './daylight.js'
import { createSeals } from './blessing.js'
import { createJobBoard } from './jobboard.js'
import { createSky } from './sky.js'
import { createTownNight } from './townnight.js'
import { chunky, chunkyFence } from './chunky.js'
import { fresh } from './facets.js'
import { ease, group } from './look.js'
import { melt, still } from './melt.js'
import { sunshine } from './walls.js'
import { WARES } from './stolenlines.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const NAMES = { room: 'The laundromat', family: 'Home', shop: "Sir Plus's shop", market: 'The fruit stall', board: 'The job board' }
const nameOf = (id) => JOBS[id]?.place ?? NAMES[id]
const DOORS = 2.4 // how close he has to be to a door
const SEAT = 0.17 // how far back he sits in the wagon
const AREA = 27 // how far around him things have a shadow
const CRASH = 6 // from this many meters per second on, it hurts

// A box around a front door or a gate, for somebody who stands in front of it.
function doorBox({ x, z, y, turn }) {
  const across = Math.abs(Math.cos(turn)) > 0.5
  return new THREE.Box3().setFromCenterAndSize(V(x, y + 0.95, z), V(across ? 1.6 : 0.7, 2.5, across ? 0.7 : 1.6))
}

export function createTownPlace(game) {
  const { clean, particles, screen, sound, say, session, world } = game
  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(0xcfeef2, 60, 215)
  const add = (...things) => (scene.add(...things), things[0])
  const fill = add(new THREE.HemisphereLight(0xf4fbff, 0x9fd98f, 2.05))
  const from = LIGHT_FROM.clone() // where the light came from when the shadows were last put down
  const sun = sunshine(from.clone().negate(), { wide: AREA, tall: AREA })
  sun.color.set(0xffe2ad)
  sun.intensity = 3.9
  sun.shadow.normalBias = 0.05
  add(sun, sun.target)
  const hour = createDaylight({ sun, fill, air: [scene.fog.color] })

  // --- Everything that never moves ---
  const words3d = createWords()
  const land = createLand(words3d)
  add(land.root)
  const sky = createSky()
  const clouds = createClouds()
  const pond = createPond()
  add(sky.root, clouds.root, pond.root)
  const homes = [...Object.values(PLACES), ...FILLERS].map(({ lot }) => lot)
  const clear = ({ x, z }, room = 0.35) => !onStreet(x, z) && !onRunway(x, z, -0.2) && homes.every(({ minX, maxX, minZ, maxZ }) => x < minX - room || x > maxX + room || z < minZ - room || z > maxZ + room) && Object.values(STANDS).every((each) => Math.hypot(each.x - x, each.z - z) > each.radius + room)
  trees(add)
  greenery(add, land, clear)
  const settle = (part, { x, z, y, turn }) => {
    part.position.set(x, y, z)
    part.rotation.y = turn
    return add(part)
  }
  // The first street has the new look already.
  const renews = ({ z }) => fresh(z) === 1
  for (const filler of FILLERS) {
    const home = house(filler.kind, filler.tint ?? 0, words3d)
    settle(melt(still(renews(filler) ? chunky(home, { bend: 0.045 }) : home)), filler)
  }
  const front = laundromat(words3d)
  chunky(front.root, { walls: front.walls })
  settle(front.root, PLACES.room)
  const busy = [] // fronts with something going on
  const shutters = [] // fronts that look different once they let him in
  for (const [id, build] of Object.entries(FRONTS)) {
    const place = PLACES[id]
    // How far the lot goes to either side of the gate, for somebody looking at it.
    const along = Math.abs(Math.cos(place.turn)) > 0.5
    const { minX, maxX, minZ, maxZ } = place.lot
    const [low, high] = along ? [place.x - minX, maxX - place.x] : [place.z - minZ, maxZ - place.z]
    const swapped = place.side === 'south' || place.side === 'west'
    const made = build(words3d, { left: swapped ? high : low, right: swapped ? low : high, deep: along ? maxZ - minZ : maxX - minX })
    if (renews(place)) chunky(made.root)
    settle(melt(made.still === false ? made.root : still(made.root)), place)
    for (const fence of made.fences ?? []) settle(renews(place) ? chunkyFence(fence) : fence, place)
    if (made.update) busy.push({ ...made, id })
    if (made.open) shutters.push({ id, open: settle(melt(still(made.open)), place), shut: settle(melt(still(made.shut)), place) })
  }

  createRamps(words3d).forEach((ramp) => add(ramp))

  // --- Everybody who does ---
  const crowd = group()
  const folk = createStreetfolk(crowd, words3d)
  melt(crowd)
  add(crowd)
  const board = createJobBoard(game, {
    body: folk.corky, root: scene,
    onTake(house) {
      setGoal(whereTo())
      hello = 0
      quiet = 8
      screen.hint(`On your list! ${plainly()}${board.full ? '. Or take another note along' : ''}`, 11)
    },
  })
  const litterally = folk.pokeables.find(({ id }) => id === 'bin')
  const corky = folk.pokeables.find(({ id }) => id === 'board')
  const waggles = createWaggles(words3d)
  add(waggles.rope)
  folk.add({ who: WAGGLES, id: 'waggles', body: waggles.root, center: V(), radius: 0.5, look: waggles.look, say: [waggles.lips], faces: waggles.faces, onPoke: () => (waggles.cheer(), sound.honk()) })
  const puppy = folk.pokeables.at(-1)
  const gadget = createGadget(clean.leftHand)
  const pocketed = () => game.serenade.busy || game.nose.tickling || stall.busy || stall.holding // there's only room for one thing in that hand
  let stowed = 0 // from 0 to 1: how far he's in there
  const feelings = createFeelings()

  // --- Doors ---
  const jobs = () => session().jobs()
  const opens = (id) => letsIn(id, jobs()) && !show.shuts(id)
  const knocks = [
    ...Object.entries(PLACES).map(([id, place]) => ({ id, box: doorBox(place), top: V(place.x, place.y + 2.35, place.z) })),
    ...FILLERS.map((place) => ({ who: NEIGHBORS[place.who] ?? SOMEBODY, mail: place.who, box: doorBox(place), top: V(place.x + Math.sin(place.turn) * 0.95, place.y + 2.3, place.z + Math.cos(place.turn) * 0.95) })),
  ]
  const night = createTownNight(knocks, { sound, asleep: (id) => session().asleep(id) })
  add(night.root)
  const seals = createSeals(Object.entries(PLACES).map(([id, { turn }]) => ({ id, top: knocks.find((each) => each.id === id).top, out: turn })))
  scene.add(seals.root)
  const touched = V()
  const doorAt = (ray) => knocks.find(({ box }) => ray.intersectBox(box, touched) && touched.distanceTo(ray.origin) < DOORS)
  const rung = {} // how often he already did that, by door
  const late = (mail) => {
    const lines = LATE[mail] ?? LATE.anybody
    rung[mail] = (rung[mail] ?? -1) + 1
    return lines[rung[mail] % lines.length]
  }
  function knock({ id, who, mail }) {
    if (people.expects(mail)) return people.deliver(mail)
    sound.bell()
    if (who && session().clock().phase === 'night') return screen.say(who, late(mail))
    if (who) return say(who, 'ring')
    if (show.shuts(id)) return show.ring()
    screen.hint(EMPTY[id], 6)
  }

  // --- Whoever is out and about ---
  const people = createEncounters(game, { root: scene, words: words3d, ground, top: (who) => knocks.find(({ mail }) => mail === who).top })
  folk.pokeables.push(people.pokeable)
  // And whoever comes out of the sky.
  const rock = createAirmail(game, {
    words: words3d, ground,
    free: (x, z) => inset(x, z) < -TUB.lip - 1 && Math.hypot(x - POND.x, z - POND.z) > POND.radius + 1 && !solids.some((solid) => x > solid.minX - 0.6 && x < solid.maxX + 0.6 && z > solid.minZ - 0.6 && z < solid.maxZ + 0.6),
    onRead() {
      setGoal(whereTo())
      hello = 3
      quiet = 8
      screen.hint(plainly(), 14)
    },
  })
  add(rock.root)
  folk.pokeables.push(rock.pokeable)
  // And whoever was up all night.
  const bush = createBushCar(game, { words: words3d, ground })
  add(bush.root)
  folk.pokeables.push(...bush.pokeables)
  // And whoever has a customer that isn't his.
  const show = createCleanOff(game, { words: words3d, ground, onOpen: openUp })
  add(show.root)
  folk.pokeables.push(...show.pokeables)
  // And whoever can't stop slicing.
  const stall = createPulp(game, { words: words3d })
  add(stall.root)
  folk.pokeables.push(...stall.pokeables)
  const places = { portrait: show.patch, ...stall.places }

  // --- Where to ---
  let met = false
  let goal = null
  let guide = null
  let hop = null // where he's pointing: a few steps further on
  let left = null
  let cameFrom = null
  let hello = 0 // seconds until he says where they're going
  let [noticed, stayedUp] = ['', false] // the last time of day he mentioned, and whether they saw the night together
  // He's proud of knowing what time it is. Once an evening, once a night, and once if they made it to the morning.
  function tellsTime() {
    const { phase } = session().clock()
    const news = phase === 'morning' && stayedUp ? 'dawn' : phase === 'evening' || phase === 'night' ? phase : null
    stayedUp = phase === 'night'
    const when = `${news} ${session().day()}`
    if (!news || when === noticed) return false
    noticed = when
    say(GEE_PS, news, false)
    return true
  }
  let arrived = false
  let quiet = 0 // seconds he keeps his remarks to himself
  let calls = 0 // seconds until the bin asks for help again
  let grass = 0 // seconds in somebody's grass
  let mumbled = 0
  let checked = 0
  let screamed = false // whether somebody behind a gate already did, this time
  const door = V()
  const seen = V(999, 0, 999)
  function whereTo() {
    const all = jobs()
    // Somebody who never called, and needs exactly what Clean has on his back.
    const stranger = Object.values(JOBS).find(({ id, needs }) => needs && !all[id] && letsIn(id, all) && game.equipped(id))?.id
    return nextStop(session(), { awaited: game.awaited(), stranger, ready: game.equipped, shopping: Boolean(session().needs()) && session().offer(session().needs()).state === 'yours to buy', curious: !game.toldBefore('met Sir Plus') })
  }
  function setGoal(next) {
    if (next === goal) return
    goal = next
    guide = goal && createGuide(goal)
    arrived = false
    if (goal === 'board') door.copy(corky.center).setY(corky.top)
    else if (goal) door.copy(knocks.find(({ id }) => id === goal).top)
  }
  function openUp() {
    for (const { id, open, shut } of shutters) {
      open.visible = opens(id)
      shut.visible = !open.visible
    }
  }
  const plainly = () => (goal === 'board' && guide.left(clean.body.x, clean.body.z) < 4 ? 'Look at a <b>note</b> on Corky and press <kbd>E</kbd> to take it along' : goal ? `${nameOf(goal)}: ${Math.max(1, Math.round(guide.left(clean.body.x, clean.body.z)))} meters. ${met ? 'Follow the pink arrow' : 'Follow the street'}` : `Nobody needs you right now. Have a look around ${TOWN}!`)

  // Everything he has a remark about, once.
  const sights = [
    ...Object.entries(STANDS).map(([id, spot]) => ({ id, ...spot, near: 5 })), ...FILLERS.filter(({ who }) => who).map(({ who, x, z }) => ({ id: who, x, z, near: 5.6 })),
    { id: 'plaza', ...PLAZA, near: 8 }, { id: 'pond', ...POND, near: 10.5 }, { id: 'slasher', x: PLACES.slasher.x, z: PLACES.slasher.z, near: 19 },
  ]
  function remark(x, z) {
    const id = inset(x, z) > -TUB.lip + 1 ? 'edge' : sights.find((spot) => Math.hypot(spot.x - x, spot.z - z) < spot.near && !game.toldBefore(`passed ${spot.id}`))?.id
    if (!id || !game.firstTime(`passed ${id}`)) return
    say(GEE_PS, `by ${id}`, false)
    gadget.nudge()
    quiet = 9
  }

  // --- The bin, and what's in it ---
  const binSpot = V()
  const binBox = { minX: 0, maxX: 0, minZ: 0, maxZ: 0, top: 14 }
  const duckBox = { minX: 0, maxX: 0, minZ: 0, maxZ: 0, top: 3 } // Bob has right of way
  const wagonBox = { minX: 0, maxX: 0, minZ: 0, maxZ: 0, top: 14 } // only while she's waiting
  const { bin: still3d } = STANDS
  const houses = [...toSolids().filter((solid) => !(solid.minX < still3d.x && solid.maxX > still3d.x && solid.minZ < still3d.z && solid.maxZ > still3d.z)), binBox, duckBox, people.box, bush.solid, ...show.solids, ...stall.solids]
  const solids = [...houses, wagonBox]
  // He stands by the first door Clean ever came out of, and never moved since. Literally.
  function putBin() {
    const id = Object.keys(PLACES).find((each) => each !== 'room' && game.toldBefore(`Litterally by ${each}`))
    const { x, z, turn } = id ? PLACES[id] : {}
    const side = show.shuts(id) ? -3.7 : 2.7 // somebody needed the room
    const [bx, bz] = id ? [x + Math.cos(turn) * side + Math.sin(turn) * 0.75, z - Math.sin(turn) * side + Math.cos(turn) * 0.75] : [still3d.x, still3d.z]
    binSpot.set(bx, ground(bx, bz), bz)
    folk.bin.body.position.copy(binSpot)
    folk.bin.body.rotation.y = id ? turn : Math.PI // he looks at the street
    litterally.center.copy(binSpot).setY(binSpot.y + 0.62)
    litterally.top = binSpot.y + 1.45
    Object.assign(binBox, { minX: bx - 0.34, maxX: bx + 0.34, minZ: bz - 0.34, maxZ: bz + 0.34 })
    const bin = sights.find((spot) => spot.id === 'bin')
    Object.assign(bin, { x: bx, z: bz })
  }
  function dig() {
    met = true
    folk.bin.rattles = 0
    game.firstTime('met Gee P.S.')
    game.firstTime('passed bin') // nobody wants to go straight back to that
    clean.reachFor(() => litterally.center, 0.7)
    litterally.react(world)
    sound.rattle()
    particles.stars(litterally.center, 14, 0.5)
    screen.dismissHint()
    screen.converse([() => 0.45, () => {
      gadget.root.visible = true
      gadget.nudge(9)
      sound.chime()
      return 0.6
    }, ...FOUND.map(([speaker, text]) => ({ speaker, text }))], {
      onEnd() {
        hello = 0.5
        screen.hint('That is <b>Gee P.S.</b> Follow his pink arrow. Lost? Press <kbd>Q</kbd> and ask him', 12)
        game.save()
      },
    })
  }
  // --- The wagon ---
  const wagon = createWagon({ ground, solids: () => houses, within: bounded, water: (x, z) => (Math.hypot(x - POND.x, z - POND.z) < POND.radius + 2 ? WATER : -Infinity) })
  let here = false // whether she's in town yet
  let adopted = false
  let savedWagon = null
  let record = 0 // seconds
  let chatter = 0 // seconds until somebody has something to say about it again
  let cruising = 0 // seconds at full speed
  let climbing = 0
  let squeaks = 0
  let trail = 0
  let visits = 0
  let missed = 0 // seconds until she says so
  const hip = V()
  const sitting = { at: V(), speed: 0, lean: 0, rattle: 0, grip: V() }
  // They take turns, because they'd never shut up otherwise. first: something they always mention the first time.
  let geesTurn = false
  function comment(kind) {
    const first = !game.toldBefore(`wagon ${kind}`)
    if (screen.talking || (chatter > 0 && !first) || (screen.busy && !(first && ['lands', 'splash'].includes(kind)))) return
    game.firstTime(`wagon ${kind}`)
    chatter = 9
    quiet = Math.max(quiet, 7)
    geesTurn = !geesTurn
    if (geesTurn && !feelings.sulking) {
      say(GEE_PS, `wagon ${kind}`)
      gadget.nudge(8)
    } else if (WAGGLES[kind]) say(WAGGLES, kind)
  }
  // Next to the door he just came out of, or wherever there's room.
  function waitBy(id) {
    const { x, z, turn } = PLACES[id]
    const [ax, az] = [Math.cos(turn), -Math.sin(turn)]
    const [bx, bz] = [Math.sin(turn), Math.cos(turn)]
    for (const [across, out] of [[-2.2, 1.35], [2.2, 1.6], [-2.8, 1.5], [3.4, 1.6], [-1.7, 2.3], [1.7, 2.6], [0, 3.2]]) {
      const [dx, dz] = [ax * across + bx * (out - 1), az * across + bz * (out - 1)] // from where he comes out
      if (wagon.restore({ x: x + dx + bx, z: z + dz + bz, heading: Math.atan2(dx, dz), mode: 'waits' })) return true
    }
    return false
  }
  function park() {
    const box = wagon.mode === 'waits' && here ? 0.42 : -1
    Object.assign(wagonBox, box < 0 ? { minX: 999, maxX: 999, minZ: 999, maxZ: 999 } : { minX: wagon.x - box, maxX: wagon.x + box, minZ: wagon.z - box, maxZ: wagon.z + box })
  }
  function adopt() {
    game.firstTime('met Waggles')
    adopted = true
    screen.dismissHint()
    waggles.cheer(20)
    puppy.react(world)
    screen.converse(ADOPTED.map(([speaker, text]) => ({ speaker, text })), {
      onEnd() {
        waggles.sale = false
        particles.hearts(puppy.center, 8)
        sound.chime()
        wagon.follow()
        park()
        chatter = 8
        screen.hint('You have a wagon! She comes along by herself. Press <kbd>E</kbd> to hop on', 12)
        game.save()
      },
    })
  }
  function hopOn() {
    wagon.hopOn()
    park()
    waggles.cheer()
    waggles.bump(3)
    sound.whoosh()
    sound.honk()
    particles.hearts(puppy.center, 3)
    cruising = climbing = 0
    if (game.firstTime('rode Waggles')) screen.hint('<kbd>W</kbd> is go and <kbd>S</kbd> is brake. She rolls to where you look. <kbd>Space</kbd> hops, a click honks, <kbd>E</kbd> gets you off', 14)
    else screen.dismissHint()
    comment('on')
  }
  // Whatever just happened to her, and to him in her.
  function happens({ what, hard = 0, air = 0, to }) {
    const { center } = puppy
    if (what === 'bonk') {
      game.sidekick?.hears({ type: 'crash' })
      sound.clonk(hard)
      waggles.bump(2 + hard * 0.5)
      if (hard > CRASH) game.hurts(Math.min(0.3, (hard - CRASH) * 0.06 + 0.1))
      particles.stars(center, 8 + Math.round(hard * 2), 0.6)
      const victim = folk.pokeables.find((one) => one !== puppy && !one.gone && Math.hypot(one.center.x - wagon.x, one.center.z - wagon.z) < 1.9)
      if (victim) {
        victim.react(world)
        if (!screen.talking) say(victim.who, 'poked')
        chatter = Math.max(chatter, 5)
      } else comment('bonk')
    } else if (what === 'lands') {
      sound.thud(Math.min(0.6, 0.2 + air * 0.4))
      waggles.bump(3 + air * 4)
      particles.dust(V(wagon.x, wagon.y + 0.05, wagon.z), V(0, 1.1, 0), 12)
      if (air < 0.56) return
      waggles.cheer()
      waggles.twirl()
      particles.stars(center, 18, 0.9)
      if (air > record + 0.02) {
        if (record) sound.finished()
        record = air
        screen.hint(`<b>${air.toFixed(1)} seconds in the air!</b> That is your new record`, 5)
      }
      comment('lands')
    } else if (what === 'splash') {
      sound.plunge()
      particles.bubbles(center, 26, 1.3)
      waggles.bump(5)
      comment('splash')
    } else if (what === 'wet') {
      if (met && !feelings.sulking) say(GEE_PS, 'wagon wet')
      screen.hint('Not in the middle of the pond! Paddle to the beach first', 5)
    } else if (what === 'cramped') screen.hint('There is no room to get off here. Roll on a bit', 4)
    else if (what === 'off') {
      clean.body.set(to.x, ground(to.x, to.z), to.z)
      sound.thud(0.25)
      waggles.bump(-2)
      waggles.cheer()
      if (!feelings.sulking) feelings.cheer()
      comment('off')
    } else if (what === 'skips') {
      waggles.skip()
      if (Math.hypot(clean.body.x - wagon.x, clean.body.z - wagon.z) < 9 && !screen.busy && chatter <= 0) {
        say(WAGGLES, 'skips', false)
        chatter = 20
      }
    }
  }
  function apologize() {
    feelings.cheer()
    say(GEE_PS, 'sorry')
    sound.chime()
    gadget.nudge(7)
    particles.hearts(clean.freeHandAt, 5)
  }

  const words = {
    fresh: { title: TOWN, blurb: '', go: 'Go' },
    dirty: `${TOWN} is right where you left it: in the bathtub.`,
    spotless: `${TOWN} is right where you left it: in the bathtub.`,
    rightTool: { portrait: WARES.wrong, ...stall.rightTool }, next: { portrait: WARES.next }, legend: { portrait: WARES.leftovers },
    get allDone() { return show.busy ? WARES.done : plainly() },
    full: { rag: 'Your rag is FILTHY. Wash it at the next house', vacuum: 'The vacuum is STUFFED. Empty it at the next house', duster: 'The duster is all cobweb. Shake it out at the next house' },
    takeRag: 'Your rag is still in the wash. There are clean ones in every house',
    goes: {}, basket: 'Litterally',
    wayOut: 'Follow the arrow to the door',
  }
  // street: Clean can see everybody's front door from here, and Cleaner knows it.
  const plan = { street: true, bounds: { minX: -TUB.x, maxX: TUB.x, minZ: -TUB.z, maxZ: TUB.z, height: 60 }, height: 60, solids, partitions: [], basket: { x: STANDS.bin.x, z: STANDS.bin.z, radius: 0.3, rim: 14 }, ground }
  const at = ({ x, z, yaw }) => ({ x, y: ground(x, z), z, yaw, pitch: 0 })

  return {
    scene, places, pokeables: folk.pokeables, words,
    far: 235, // you can see a long way out here
    plan,
    blocks: () => solids,
    within: bounded,
    start: at(doorstep('room')),
    startsAt(saved) {
      savedWagon = saved?.wagon
      record = Number.isFinite(saved?.record) ? saved.record : 0
      return at(standsAt(saved?.spot) ? { ...saved.spot, yaw: Number.isFinite(saved.spot.yaw) ? saved.spot.yaw : 0 } : doorstep('room'))
    },
    remembers: () => ({ spot: { x: clean.body.x, z: clean.body.z, yaw: clean.look.yaw }, record, ...(adopted && { wagon: { x: wagon.x, z: wagon.z, heading: wagon.heading, mode: 'follows' } }) }),
    arriveFrom(from) {
      cameFrom = from
      return at(doorstep(PLACES[from] ? from : 'room'))
    },
    ways: knocks.filter(({ id }) => id).map(({ id, box }) => ({ box, to: () => (opens(id) ? id : null) })),
    chores: game.choresFrom(places),
    // Corky talks about what's pinned on him.
    mood: (who, kind) => (who !== CORKY || kind !== 'poked' ? null : board.full ? CORKY.full : session().celebrated('germaphobe') ? [...CORKY.bare, ...CORKY.poked] : null),
    toDo: () => (show.house && session().has('portrait') ? ['portrait'] : []),
    mutter: () => !show.busy, // nobody hears a painting from across town
    won: show.won,
    // Slices, coconuts, and what they do to whom. Says whether it was any of that.
    fight: stall.happened,
    get holding() { return stall.holding },
    // Nobody phones in the middle of a show.
    staged: () => show.busy || stall.fighting || bush.chased(clean.body.x, clean.body.z),
    showAll() {
      gadget.root.visible = true
      for (const { faces = [] } of folk.pokeables) faces.forEach((eye) => (eye.visible = true))
      for (const { open, shut } of shutters) open.visible = shut.visible = true
      people.showAll()
      seals.showAll()
      board.showAll()
      rock.showAll()
      bush.showAll()
      show.showAll()
      stall.showAll()
    },
    hideAgain() {
      gadget.root.visible = met
      openUp()
      people.hideAgain()
      rock.reset()
      bush.show()
      show.show()
      stall.show()
      seals.show(session().blessed())
      board.refresh()
    },
    leave() {
      gadget.root.visible = false
      stall.leave()
      sound.wheels(0)
      sound.mood('home')
    },
    ready: () => true,
    hello() {}, nag() {}, notYet() {}, landed() {}, jolt() {},
    mayMess() {
      screen.hint('Mess up the whole TOWN? It is a bathtub. Somebody already did', 5)
      return false
    },
    messAgain() {},
    belongs: () => false,

    open: (mess, pockets) => ({
      room: plan, things: [], surfaces: [show.surface(pockets), ...stall.surfaces], tools: [], calls: CALLS, cash: [], snacks: [],
      show() {
        met = game.toldBefore('met Gee P.S.')
        if (!met && cameFrom && cameFrom !== 'room' && !game.toldBefore('Litterally by room')) game.firstTime(`Litterally by ${cameFrom}`)
        else if (!met && cameFrom === 'room' && !Object.keys(PLACES).some((id) => game.toldBefore(`Litterally by ${id}`))) game.firstTime('Litterally by room')
        show.show()
        stall.show()
        putBin()
        // She turns up once he knows his way around, and never lets him go anywhere without her again.
        adopted = game.toldBefore('met Waggles')
        if (!adopted || !wagon.restore(savedWagon)) here = met && waitBy(cameFrom ?? homeOf(jobs()))
        else here = true
        savedWagon = null
        if (adopted) wagon.follow()
        waggles.root.visible = here
        waggles.sale = !adopted
        puppy.gone = !here
        waggles.cheer(adopted ? 5 : 0)
        chatter = 4
        missed = adopted && cameFrom && visits++ % 2 === 0 ? 1.5 : 0
        park()
        folk.bin.rattles = met ? 0 : 1
        gadget.root.visible = met
        goal = undefined
        setGoal(whereTo())
        arrived = goal !== null && goal === cameFrom
        feelings.cheer()
        hello = 0.7
        quiet = 6
        calls = 1.2
        grass = checked = 0
        screamed = false
        seen.set(999, 0, 999)
        board.refresh()
        openUp()
        // Nobody else on the very first trip: he has enough to look at, and something is beeping. And nobody at night: they're all in bed.
        if (met && cameFrom && session().clock().phase !== 'night') people.outing({ from: cameFrom, goal, knows: { family: game.visited('family'), shop: game.visited('shop') } })
        people.put()
        rock.reset()
        cameFrom = null
      },
    }),
    arrived() {
      if (!met) screen.hint('Something is beeping. It is coming from that BIN', 9)
      else if (here && !adopted && Math.hypot(wagon.x - clean.body.x, wagon.z - clean.body.z) < 12) screen.hint('Somebody is wagging at you. She has WHEELS', 9)
      else screen.hint(plainly(), 8)
    },
    picked() {
      setGoal(whereTo())
      screen.hint(`Good choice. ${plainly()}`, 8)
    },
    tired: () => false,
    eating: false,
    snackSpot: () => null,
    // Q, out here: ask him.
    ask() {
      if (show.seek() || stall.seek()) return sound.chime()
      if (!met) return screen.hint(plainly(), 6)
      say(GEE_PS, feelings.sulking ? 'sulking' : goal ? 'asked' : 'nowhere')
      sound.chime()
      gadget.jump()
      screen.hint([plainly(), people.parcel()].filter(Boolean).join('<br>'), 8)
    },
    get showing() { return met && gadget.root.visible && !show.painting && !pocketed() }, // he needs both hands and a good look
    // --- Sitting in the wagon ---
    get riding() { return wagon.mode === 'ridden' },
    honk() {
      sound.honk()
      waggles.bump(2)
      waggles.cheer(1.5)
    },
    leap() {
      if (!wagon.hop()) return false
      waggles.bump(-3)
      return true
    },
    // push: 1 is go, -1 is brake. turn: 1 is right. Says where he sits, or nothing if he doesn't.
    // No time, no rolling: that's what a pause is.
    ride(dt, { push, turn, time }) {
      if (!here) return null
      if (wagon.mode !== 'ridden') {
        if (dt && wagon.mode === 'follows') wagon.update(dt, stall.busy ? stall.aside : clean.body).forEach(happens)
        return null
      }
      clean.look.yaw -= turn * 1.9 * dt
      if (dt) wagon.update(dt, { push, look: clean.look.yaw }).forEach(happens)
      if (wagon.mode !== 'ridden') return null
      const { speed, flying, afloat } = wagon
      const drift = Math.atan2(Math.sin(clean.look.yaw - wagon.heading), Math.cos(clean.look.yaw - wagon.heading))
      sitting.at.set(wagon.x + Math.sin(wagon.heading) * SEAT, wagon.y, wagon.z + Math.cos(wagon.heading) * SEAT)
      sitting.speed = speed
      sitting.lean += (Math.max(-0.07, Math.min(0.07, (drift * 0.35 + turn * -0.03) * Math.min(1, speed / 6))) - sitting.lean) * (1 - Math.exp(-6 * dt))
      sitting.rattle = flying || afloat ? 0 : Math.sin(time * 41) * 0.007 * Math.min(1, speed / 8)
      waggles.grip(sitting.grip, wagon)
      return sitting
    },
    // Whether he's standing in the pond.
    wet: () => Math.hypot(clean.body.x - POND.x, clean.body.z - POND.z) < POND.radius + 0.4 && clean.body.y < WATER - 0.02,
    // Points at the door once it's close, and at the bin until somebody looks in it.
    guide() {
      if (screen.talking) return null
      const { x, z } = clean.body
      if (here && !adopted && Math.hypot(wagon.x - x, wagon.z - z) < 11) return puppy.center.clone().setY(puppy.top)
      if (!met && Math.hypot(binSpot.x - x, binSpot.z - z) < 9) return binSpot.clone().setY(litterally.top)
      if (rock.lies) return rock.top()
      const look = bush.guide(x, z) ?? show.guide() ?? stall.guide()
      if (look) return look
      const bell = people.door()
      if (goal && left !== null && left < 13 && !bell) return door
      if (bell) return bell
      return !met && hop ? V(hop.x, ground(hop.x, hop.z) + 1.5, hop.z) : null
    },

    hand(ray) {
      if (screen.talking) return { words: 'go on', run: screen.hurry }
      if (!met && ray.distanceToPoint(litterally.center) < 0.65 && litterally.center.distanceTo(ray.origin) < 2.5) return { words: 'look in the bin', run: dig }
      if (here && !adopted && ray.distanceToPoint(puppy.center) < 0.75 && puppy.center.distanceTo(ray.origin) < 3) return { words: 'adopt the wagon', run: adopt }
      const note = wagon.mode !== 'ridden' && board.hand(ray)
      if (note) return note
      const mail = rock.hand(ray)
      if (mail) return mail
      const soap = bush.hand(ray)
      if (soap) return soap
      const fruit = wagon.mode !== 'ridden' && stall.hand(ray)
      if (fruit) return fruit
      const close = doorAt(ray)
      const there = close?.id === 'market' && stall.here ? null : close // nobody rings for somebody he's looking at
      if (there && (there.who || !opens(there.id))) return { words: people.expects(there.mail) ? 'deliver the parcel' : 'ring the bell', run: () => knock(there) }
      if (there) return null
      const hi = people.hand(ray)
      if (hi) return hi
      if (wagon.mode === 'ridden') return { words: wagon.leaving ? '' : 'hop off', run: wagon.hopOff }
      if (show.painting) return null
      if (met && feelings.sulking) return { words: 'say sorry to Gee P.S.', run: apologize }
      return adopted && Math.hypot(wagon.x - clean.body.x, wagon.z - clean.body.z) < 3.2 ? { words: 'hop on Waggles', run: hopOn } : null
    },

    update(dt, { calm, mouth, time }) {
      const { x, y, z } = clean.body
      const free = game.free()
      sound.mood(stall.mood ?? show.mood ?? 'town')
      // --- Where to, and how he feels about it ---
      if ((checked -= dt) <= 0) {
        checked = 0.4
        seals.show(session().blessed())
        setGoal(whereTo())
        for (const { center, faces = [], big } of folk.pokeables) {
          const near = big || Math.hypot(center.x - x, center.z - z) < 36
          faces.forEach((eye) => (eye.visible = near))
        }
        board.refresh()
      }
      left = goal ? guide.left(x, z) : null
      hop = null
      if (goal) {
        hop = left < 3 ? { x: door.x, z: door.z } : guide.ahead(x, z)
      }
      if (met && free && !screen.talking) {
        const wasSulking = feelings.sulking
        const felt = (wagon.mode === 'ridden' && !wasSulking) || bush.chased(x, z) || show.busy || stall.busy ? null : feelings.update(dt, { left, going: goal }) // on wheels, anything goes
        if (felt) {
          say(GEE_PS, felt)
          gadget.nudge(felt === 'forgives' ? 9 : 5)
          felt === 'sulks' ? sound.huff() : felt === 'forgives' ? sound.chime() : sound.tick()
          quiet = 8
        }
        if (hello > 0 && (hello -= dt) <= 0) {
          const kind = arrived ? 'justThere' : goal ? `to ${goal}` : 'nowhere'
          if (goal === 'shop' && game.firstTime('the shop opened')) {
            say(GEE_PS, 'shop open')
            screen.hint(`<b>${NAMES.shop}</b> is open! You can buy your own tools there. Follow the pink arrow`, 10)
          } else if (bush.state === 'hides' && game.firstTime(`glitter on day ${session().mischief().since}`)) {
            say(GEE_PS, 'glitter')
            screen.hint(`Glitter FOOTPRINTS! <b>Cleaner</b> was at ${nameOf(session().mischief().house)} last night. ${goal === session().mischief().house ? 'Clean up after him, or follow' : 'Follow'} the footprints to his car`, 14)
          } else if (show.shuts(show.house) && game.firstTime(`stolen on day ${session().mischief().since}`)) {
            say(GEE_PS, 'stolen')
            screen.hint(WARES.news(nameOf(show.house), Boolean(worksFor(session(), game.equipped))), 14)
          } else if (game.firstTime(`hello on day ${session().day()}`)) {
            say(GEE_PS, 'hello')
            game.add(GEE_PS, kind)
          } else say(GEE_PS, kind)
          gadget.nudge()
          gadget.jump()
        }
        if (goal && !arrived && left < 4.5 && hello <= 0 && !show.busy && !stall.busy && !(screamed && screen.busy)) {
          arrived = true
          say(GEE_PS, wasSulking ? 'toldYou' : goal === 'board' ? 'at board' : 'arrives')
          if (goal === 'board') screen.hint('When something goes wrong in a perfect house, they pin a <b>note</b> on Corky. Look at one and press <kbd>E</kbd> to take it along', 12)
          gadget.nudge(8)
          quiet = 6
        }
        grass = onStreet(x, z) || !goal || wagon.mode === 'ridden' ? 0 : grass + dt
        mumbled = Math.max(0, mumbled - dt)
        quiet = Math.max(0, quiet - dt)
        if (!feelings.sulking && !screen.busy) {
          if (grass > 2.6 && !mumbled) {
            say(GEE_PS, 'lawn', false)
            mumbled = 50
            quiet = 8
          } else if (!quiet && hello <= 0 && tellsTime()) {
            gadget.nudge(4)
            quiet = 9
          } else if (!quiet) remark(x, z)
        }
      }
      // An open gate, a scream, and nobody there.
      if (!screamed && free && !screen.busy && !jobs().floorunder && letsIn('floorunder', jobs()) && Math.hypot(PLACES.floorunder.x - x, PLACES.floorunder.z - z) < 9) {
        screamed = true
        quiet = 9
        sound.scream(0.45)
        say(FLOORUNDER, 'behind the gate')
        screen.hint('Somebody SCREAMED behind that gate. Go and have a look', 9)
      }
      if (!met && free && !screen.busy && (calls -= dt) <= 0 && Math.hypot(binSpot.x - x, binSpot.z - z) < 14) {
        say(LITTERALLY, 'calling', false)
        sound.rattle()
        calls = 7
      }

      // --- The wagon ---
      chatter = Math.max(0, chatter - dt)
      if (here) {
        const { speed, flying, afloat, mode } = wagon
        const ridden = mode === 'ridden'
        puppy.gone = ridden // nobody pokes what he's sitting in
        const { yaw } = clean.look
        hip.set(x + Math.cos(yaw) * 0.16 + Math.sin(yaw) * 0.12, y + 0.72, z - Math.sin(yaw) * 0.16 + Math.cos(yaw) * 0.12)
        waggles.update(dt, wagon, { him: hip, calm, time, talking: mouth.speaker === WAGGLES ? mouth.open : 0 })
        puppy.center.copy(waggles.root.position).y += 0.5
        puppy.top = waggles.root.position.y + 1.25
        sound.wheels(free || !ridden ? speed * (ridden ? 1 : 0.55) : 0, { flying, afloat })
        if (speed > 0.8 && !flying && !afloat && (squeaks -= dt * speed) <= 0) {
          squeaks = 3.4
          sound.axle(speed)
        }
        // She used to be full of soap.
        if (ridden && speed > 6.5 && (trail -= dt) <= 0) {
          trail = 0.09
          particles.bubbles(V(wagon.x + Math.sin(wagon.heading) * 0.6, wagon.y + 0.25, wagon.z + Math.cos(wagon.heading) * 0.6), 1, 0.35)
        }
        cruising = ridden && speed > 8 ? cruising + dt : 0
        climbing = ridden && speed < 2.6 && speed > 0.6 && !afloat && ground(x - Math.sin(wagon.heading), z - Math.cos(wagon.heading)) - y > 0.2 ? climbing + dt : 0
        if (cruising > 0.4) {
          if (cruising < 0.4 + dt * 1.5) sound.whee(0.9)
          comment('fast')
        }
        if (climbing > 1.6) comment('climbs')
        if (missed && free && !screen.busy && (missed -= dt) <= 0) {
          missed = 0
          say(WAGGLES, 'waited', false)
          waggles.cheer()
        }
        if (!adopted && free && !screen.busy && (calls -= dt) <= 0 && Math.hypot(wagon.x - x, wagon.z - z) < 13) {
          say(WAGGLES, 'wags', false)
          sound.honk()
          calls = 9
        }
      }

      // --- Everybody ---
      if (rock.update(dt, { may: met && free && !screen.busy && hello <= 0 && !stall.fighting, speed: wagon.mode === 'ridden' ? wagon.speed : 0, toward: PLACES.slasher, mouth })) quiet = 5
      seals.update(time, { calm }, particles)
      if (bush.update(dt, time, { calm, mouth, free: free && hello <= 0 })) quiet = Math.max(quiet, 6)
      if (show.update(dt, time, { calm, mouth, free: free && hello <= 0 })) quiet = Math.max(quiet, 6)
      if (stall.update(dt, time, { calm, mouth, free: free && hello <= 0 })) quiet = Math.max(quiet, 6)
      if (stall.busy) chatter = Math.max(chatter, 4)
      if (people.update(dt, time, { calm, mouth, free: free && !stall.busy, quiet: hello > 0 || !met })) quiet = 7
      board.update(dt, time)
      folk.talk(mouth.speaker, mouth.open)
      folk.update(dt, time, world)
      if (!calm) pond.uniforms.uTime.value = time
      pond.uniforms.uDrop.value = folk.pond.drop
      const { bob } = folk.pond
      Object.assign(duckBox, { minX: bob.x - 0.95, maxX: bob.x + 0.95, minZ: bob.z - 0.95, maxZ: bob.z + 0.95 })
      for (const { update } of busy) update(time, calm)
      if (!calm) front.washers.forEach((drum, i) => (drum.rotation.z = -time * (1.6 + i * 0.7)))
      hour()
      sky.update(dt, time, { from: world.camera.position, calm })
      night.update(dt, clean.body, { calm, time, quiet: screen.talking })
      if (!calm) clouds.puff(time)
      const hurry = wagon.mode === 'ridden' ? wagon.speed : 0
      const pace = clean.running ? 1.6 : 1 + hurry * 0.35
      const [dx, dz] = hop ? [hop.x - x, hop.z - z] : [0, 0]
      const { yaw } = clean.look
      stowed = ease(stowed, pocketed() ? 1 : 0, 26, dt)
      gadget.root.scale.setScalar(Math.max(0.001, 1 - stowed))
      gadget.update(dt, {
        way: hop ? Math.atan2(dx * Math.cos(yaw) - dz * Math.sin(yaw), -dx * Math.sin(yaw) - dz * Math.cos(yaw)) : null,
        meters: left, open: mouth.speaker === GEE_PS ? mouth.open : 0, calm, time, pace,
        mood: feelings.sulking ? 'sulking' : grass > 2 || hurry > 6.5 || wagon.flying ? 'worried' : 'happy',
      })
      // The sun comes along, one big step at a time, so shadows don't crawl.
      if (Math.hypot(seen.x - x, seen.z - z) > 5 || from.angleTo(LIGHT_FROM) > 0.012) {
        seen.set(x, y, z)
        from.copy(LIGHT_FROM)
        sun.position.copy(seen).addScaledVector(from, AREA + 3)
        sun.target.position.copy(seen).addScaledVector(from, -2)
      }
    },
    parts: { board, rock, bush, show, stall, folk, people, wagon, waggles, puppy, get adopted() { return adopted }, gadget, feelings, land, sky, night, clouds, front, get goal() { return goal }, get left() { return left }, get hop() { return hop }, get met() { return met }, dig },
  }
}
