// Puts it all together: input, the rules, the room, Clean and the sounds.
import * as THREE from 'three'
import { createSession } from './session.js'
import { BANANO, BEDWARD, BINJAMIN, CANDICE, CEILING, DESK, DESKMOND, MATT, PLAN, POSTER, RANKS, RUG, SNACKS, SOCK, WEBSTER, makeCrumbs, makeMess, makeScatter, makeWebs } from './content.js'
import { createDesk } from './desk.js'
import { createRug } from './rug.js'
import { createCeiling } from './ceiling.js'
import { createBin, createPointer } from './bin.js'
import { createBed } from './bed.js'
import { createLaundry } from './laundry.js'
import { memory } from './memory.js'
import { SNACK_TIME, createSnacks } from './snacks.js'
import { createRoom } from './room.js'
import { createClean } from './clean.js'
import { createParticles } from './particles.js'
import { createSound } from './sound.js'
import { createScreen } from './screen.js'

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const sound = createSound()
const pick = (lines, count) => lines[count % lines.length]

const TOOLS = ['rag', 'spray', 'vacuum', 'duster']
const FOLLOW = { rag: 34, vacuum: 15, duster: 13 } // how closely each tool keeps up with your aim
const REACTION = { rag: 'wiped', spray: 'sprayed', vacuum: 'vacuumed', duster: 'dusted' }
const RIGHT_TOOL = {
  desk: 'Deskmond needs the rag. Press <kbd>1</kbd>',
  rug: 'Crumbs need the vacuum. Press <kbd>3</kbd>',
  ceiling: 'Too high! Press <kbd>4</kbd> for the long duster',
}
const NEXT = {
  desk: 'Deskmond is still filthy. Press <kbd>1</kbd> and give him a rub',
  rug: 'Now the rug. Press <kbd>3</kbd> and vacuum up breakfast',
  ceiling: 'Now look up! Press <kbd>4</kbd> and dust those cobwebs',
  laundry: 'The laundry escaped! Press <kbd>E</kbd> to grab it, then <kbd>E</kbd> to throw it in the basket',
  bed: 'Bedward is a mess. Press <kbd>E</kbd> on his covers to pull them up',
}
const LEGEND = {
  desk: '<b style="color:#4df2ff">Blue</b>: rag. <b style="color:#ff7db0">Pink</b>: spray, then rag.',
  rug: '<b style="color:#ffd21f">Yellow</b>: vacuum.',
  ceiling: '<b style="color:#6dff7a">Green</b>: duster.',
  laundry: '<b style="color:#ff9d52">Orange</b>: press E.',
  bed: '<b style="color:#ff9d52">Orange</b>: press E.',
}

const ALL_DONE = 'The WHOLE ROOM is spotless! Press <kbd>R</kbd> and Cleaner will mess it all up again.'

const FULL = {
  rag: 'Your rag is FILTHY. Click on <b>Washington</b>, the washing machine, to wash it',
  vacuum: "The vacuum is STUFFED. Click on <b>Bin-jamin</b>, the purple bin, to empty him",
  duster: 'The duster is all cobweb. Click on <b>Bin-jamin</b>, the purple bin, to shake it out',
}
const FULL_WORD = { rag: 'dirty', vacuum: 'full', duster: 'full' }
const CLEAN_IT = { rag: 'wash the rag', vacuum: 'empty the vacuum', duster: 'shake out the duster' }

let playing = false
let started = false
let locked = false // the mouse belongs to the game
const cursor = { x: innerWidth / 2, y: innerHeight / 2 }
const keys = new Set()
const scrub = { on: false, latched: false, since: 0, useful: false }
const squirts = { on: false, wait: 0 }
let tool = 'rag'

const settings = { speed: 1, volume: 0.7, wobble: calm ? 0 : 1 }
const wanted = memory.read('settings')
for (const name of Object.keys(settings)) if (Number.isFinite(wanted[name])) settings[name] = wanted[name]
const screen = createScreen({
  settings,
  onStart: play,
  onStartOver: startOver,
  onSetting(name, value, changed) {
    settings[name] = value
    if (name === 'volume') sound.setVolume(value)
    if (changed) memory.write('settings', settings)
  },
  onLetter: (speaker) => sound.babble(speaker.pitch),
})

// Painted signs need the lettering first, but never wait long for it.
await Promise.race([document.fonts.load('400 40px "Darumadrop One"', 'CLEANER').catch(() => {}), new Promise((go) => setTimeout(go, 2500))])

let renderer
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
} catch (error) {
  screen.broken('This browser has 3D graphics turned off. Try Chrome, or turn on hardware acceleration in its settings.')
  throw error
}
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.toneMapping = THREE.NeutralToneMapping
renderer.toneMappingExposure = 1.02
document.body.prepend(renderer.domElement)

const scene = new THREE.Scene()
scene.background = new THREE.Color(0x55c8f5)
const camera = new THREE.PerspectiveCamera(72, 1, 0.04, 30)
const room = createRoom(scene)
const desk = createDesk()
const rug = createRug()
const ceiling = createCeiling()
const places = { desk, rug, ceiling }
const bin = createBin()
const pointer3d = createPointer()
const bed = createBed()
const laundry = createLaundry({
  onBounce(at, bump) {
    sound.flop(Math.min(1, bump / 6))
    if (bump > 2) particles.dust(at, new THREE.Vector3(), 2)
  },
})
const snackKind = (item) => (item.kind === 'can' ? CANDICE : BANANO)
const snacks = createSnacks({
  onBite(item, count) {
    if (item.kind === 'can') sound.glug(count)
    else sound.bite(count)
    particles.stars(clean.freeHandAt, 3, 0.12)
    energyShown += (session.energy() - energyShown) / (3 - count) // the soap grows a bit with every bite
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
  onEaten: () => screen.say(BINJAMIN, nextLine(BINJAMIN, 'leftovers'), false),
})
scene.add(desk.root, rug.root, ceiling.root, bin.root, pointer3d.root, bed.root, laundry.root, snacks.root)
rug.onCrumb = () => {
  sound.rattle()
  clean.gulp()
}
ceiling.onLanded = (at) => particles.fluff(at, new THREE.Vector3(0, 0.9, 0), 4)
desk.onGermScared = () => sound.eek()
desk.onGermGone = (at) => {
  sound.germPop()
  particles.stars(at, 4, 0.08)
  particles.bubbles(at, 3, 0.5)
}
const particles = createParticles(scene)
const colliders = [...room.colliders, ...desk.colliders, bin.collider, bed.collider, snacks.collider]
const clean = createClean(scene, camera, room.bounds, colliders)

let sharpness = Math.min(devicePixelRatio, 2)
function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.fov = camera.aspect < 1 ? 86 : 72
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(sharpness)
  renderer.setSize(innerWidth, innerHeight)
}
addEventListener('resize', resize)
resize()

let session
let toldToWipe = false
let messes = 0 // how many rooms there have been, which also decides what the next one looks like
let wiped = null // { id, spot }: where the tool in use is, in that surface's own coordinates
// practice: chores Clean has ever finished, kept from one mess to the next. saved: this same mess, the way it was left last time.
function newMess({ practice = session?.practice(), saved } = {}) {
  const seed = messes++
  const mess = { desk: makeMess(seed), rug: makeCrumbs(seed), ceiling: makeWebs(seed) }
  session = createSession({
    room: PLAN,
    things: makeScatter(seed),
    snacks: SNACKS,
    practice,
    saved,
    surfaces: [
      { id: 'desk', ...DESK, dirt: mess.desk.dirt, sticky: mess.desk.sticky, lines: DESKMOND.whileCleaning },
      { id: 'rug', ...RUG, mess: 'crumbs', dirt: mess.rug.dirt, lines: MATT.whileCleaning },
      { id: 'ceiling', ...CEILING, mess: 'cobwebs', dirt: mess.ceiling.dirt, lines: WEBSTER.whileCleaning },
    ],
  })
  for (const [id, place] of Object.entries(places)) place.soil(session.dirtPicture(id), mess[id], session.cleanliness(id) === 1)
  laundry.scatter(session.things())
  bed.reset(session.covers(), session.cleanliness('bed') === 1)
  snacks.restock(session.snacks())
  energyShown = session.energy()
  promotion = null
  thrown = null
  wiped = null
  toldToWipe = false
  screen.rank(RANKS[session.rank()])
}
const unfinished = () => Object.keys(chores).filter((id) => session.cleanliness(id) < 1)

// Everyone works through their own lines in order, and nobody forgets which ones they told you.
const told = new Map()

const past = memory.read('room')
function pickUpWhereWeLeftOff() {
  if (Number.isInteger(past.mess) && past.mess >= 0 && past.mess < 1e6) messes = past.mess
  if (Array.isArray(past.told)) for (const line of past.told) if (Array.isArray(line) && Number.isInteger(line[1]) && line[1] >= 0) told.set(String(line[0]), line[1])
  newMess({ saved: past.room })
}
let unsaved = 0 // seconds of play since the last save
function save() {
  unsaved = 0
  memory.write('room', { version: 1, mess: messes - 1, told: [...told], room: session.save() })
}
const untouched = () => messes === 1 && !session.practice() && !told.size

function describe() {
  const rank = `Clean is ${RANKS[session.rank()]}.`
  const more = session.untilPromoted()
  const next = more ? ` ${more} more ${more === 1 ? 'chore' : 'chores'} until a promotion.` : ''
  screen.menuWords({
    saves: memory.works,
    fresh: untouched(),
    ...(untouched() ? { title: 'This room is filthy', blurb: 'The desk is sticky, the rug is full of breakfast, the laundry has escaped, and somebody lives on the ceiling. Sort it all out.', go: 'Grab the rag' }
      : started ? { title: 'Tea break', blurb: `The dirt will wait. It has nowhere to be. ${rank}${next}`, go: 'Back to work' }
        : { title: 'You came back!', blurb: `${unfinished().length ? 'So did the dirt. It never left.' : 'The room is still spotless. It missed you.'} ${rank}${next}`, go: 'Back to work' }),
  })
}

function startOver() {
  memory.forget('room')
  told.clear()
  messes = 0
  started = false
  newMess({ practice: 0 })
  describe()
}
function nextLine(who, kind) {
  const key = `${who.name} ${kind}`
  told.set(key, (told.get(key) ?? -1) + 1)
  return pick(who[kind] ?? who.poked, told.get(key))
}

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

// Everything there is to do: who it belongs to, how to find it, where its middle is and how it celebrates.
const chores = {
  ...Object.fromEntries(Object.entries(places).map(([id, place]) => {
    const middle = [place.size.width / 2, place.size.height / 2]
    return [id, { who: place.who, find: place.find, middle: () => place.toWorld(middle, 0.1), celebrate: (spot) => place.celebrate(spot ?? middle) }]
  })),
  bed,
  laundry: { who: SOCK, find: laundry.find, middle: () => basketTop.clone(), celebrate: () => lostSock.react(world) },
}
const SQUIRT = 0.17 // seconds between squirts while you hold the trigger

// --- Input ---------------------------------------------------------------

function play() {
  sound.start()
  playing = started = true
  screen.menu(false)
  document.activeElement?.blur()
  clean.look.pitch = Math.min(clean.look.pitch, 0)
  // Taking the mouse can be refused. Then the hand follows the cursor and the screen edges turn you.
  try {
    renderer.domElement.requestPointerLock?.()?.catch?.(() => {})
  } catch { /* cursor mode still works */ }
  const left = unfinished()
  if (messes === 1 && !session.cleanliness('desk')) screen.hint('Walk up to the desk, <kbd>hold click</kbd> and rub', 8)
  else if (left.length) screen.hint(NEXT[left[0]], 8)
  else screen.hint(ALL_DONE, 8)
  if (untouched()) screen.say(DESKMOND, nextLine(DESKMOND, 'hello'))
}

function pause() {
  if (!playing) return
  playing = false
  stopScrubbing()
  keys.clear()
  sound.scrub(0, 0)
  sound.vacuum(false, 0)
  if (document.pointerLockElement) document.exitPointerLock()
  save()
  describe()
  screen.menu(true)
}

function stopScrubbing() {
  scrub.on = scrub.latched = squirts.on = false
}

function choose(next) {
  if (next === tool) return
  tool = next
  stopScrubbing()
  emptying = null
  clean.hold(tool)
  screen.tool(tool)
  sound.pop()
}

// What you're pointing at: a cleanable surface, or someone in front of it.
function lookedAt(ray, deskReach) {
  let best = null
  for (const [id, place] of Object.entries(places)) {
    const spot = id === 'desk' ? place.aim(ray, deskReach) : place.aim(ray)
    if (!spot) continue
    const along = place.toWorld(spot).distanceTo(ray.origin)
    if (!best || along < best.along) best = { id, spot, along }
  }
  return best
}
function someoneBefore(hit, ray) {
  const target = pokeTarget(ray)
  return target && (!hit || target.along < hit.along) ? target : null
}

// Whether this someone would clean the held tool, and it needs it.
const helps = (someone) => Boolean(someone?.thing.cleans?.includes(tool)) && session.fullness(tool) > 0.03

let emptying = null // { into, left } while the vacuum or duster is being emptied
function cleanTool({ thing }) {
  session.freshen(tool)
  screen.say(thing.who, nextLine(thing.who, `${tool}Cleaned`))
  screen.dismissHint()
  if (tool === 'rag') {
    clean.lend(1.3)
    thing.take(world, 1.3)
    sound.wash()
  } else {
    emptying = { into: thing, left: 0.85 }
    thing.take(world, 0.95)
    sound.ptooey()
  }
}

// --- The free hand: grab, throw, and make the bed ---

const cube = ({ minX, maxX, minZ, maxZ, top }) => new THREE.Box3(new THREE.Vector3(minX, 0, minZ), new THREE.Vector3(maxX, top, maxZ))
const { basket: hoop } = PLAN
const targets = {
  basket: cube({ minX: hoop.x - hoop.radius, maxX: hoop.x + hoop.radius, minZ: hoop.z - hoop.radius, maxZ: hoop.z + hoop.radius, top: hoop.rim }),
  bed: cube(PLAN.bed),
}
const walls = cube({ ...PLAN.bounds, top: PLAN.bounds.height })
const furniture = PLAN.solids.map(cube)
const GOES = { basket: 'toss it in the basket', bed: 'throw it on the bed' }
let thrown = null // { id, told } the last thing to leave the hand
let throws = 0
let lastTug = -9

// Where a throw in this direction should come down, and which box it's meant for.
function landing(ray) {
  let best = { at: ray.intersectBox(walls, new THREE.Vector3()) ?? ray.at(2, new THREE.Vector3()), on: null }
  let along = best.at.distanceTo(ray.origin)
  const consider = (area, on) => {
    const at = ray.intersectBox(area, new THREE.Vector3())
    if (!at || at.distanceTo(ray.origin) >= along) return
    along = at.distanceTo(ray.origin)
    best = { at, on }
  }
  for (const [on, area] of Object.entries(targets)) consider(area, on)
  for (const area of furniture) consider(area, null)
  return best
}

// The loose thing you're pointing at, if it's close enough to grab.
const spot = new THREE.Vector3()
function thingBefore(ray, things) {
  let best = null
  for (const thing of things) {
    if (thing.state === 'away' || thing.state === 'held') continue
    spot.set(thing.x, thing.y, thing.z)
    const along = spot.clone().sub(ray.origin).dot(ray.direction)
    const miss = ray.distanceToPoint(spot)
    if (along < 0 || along > 3 || miss > (thing.goes === 'bed' ? 0.3 : 0.24)) continue
    if (!best || miss + along * 0.1 < best.score) best = { thing, score: miss + along * 0.1 }
  }
  return best?.thing ?? null
}

const nextCover = () => Object.entries(session.covers()).find(([, up]) => up < 1)?.[0]

// What the free hand would do here: throw, grab or tug.
function handJob(ray) {
  const id = session.held()
  const things = session.things()
  if (id) {
    const { on } = landing(ray)
    const { goes } = things.find((thing) => thing.id === id)
    return { does: 'throw', id, words: on === goes ? GOES[goes] : throws < 3 ? 'throw' : '' }
  }
  const thing = thingBefore(ray, things)
  if (thing) return { does: 'grab', id: thing.id, thing, words: `grab the ${thing.id}` }
  const snack = snacks.busy ? null : snacks.aim(ray)
  if (snack) return { does: 'eat', snack, words: snack.kind === 'can' ? 'drink Can-dice' : 'eat a Banano' }
  const cover = nextCover()
  if (cover && bed.aim(ray)) return { does: 'tug', words: `pull up the ${cover}` }
  return null
}

function useHand() {
  if (!playing) return
  const ray = gazeRay()
  const job = handJob(ray)
  if (!job) return
  if (job.does === 'throw') {
    const from = clean.freeHandAt
    const inside = (value, low, high) => Math.min(high - 0.12, Math.max(low + 0.12, value))
    session.toss({
      from: [inside(from.x, PLAN.bounds.minX, PLAN.bounds.maxX), Math.max(0.12, from.y), inside(from.z, PLAN.bounds.minZ, PLAN.bounds.maxZ)],
      to: landing(ray).at.toArray(),
    })
    thrown = { id: job.id, told: false }
    throws++
    clean.fling()
    sound.whoosh()
  } else if (job.does === 'grab') {
    session.grab(job.id)
    const at = new THREE.Vector3(job.thing.x, job.thing.y + 0.12, job.thing.z)
    clean.reachFor(() => at)
    sound.pop()
    if (!throws && job.thing.goes === 'basket') screen.hint('Got it! Look at the basket and press <kbd>E</kbd> to throw', 7)
  } else if (job.does === 'eat') {
    const { snack } = job
    const who = snackKind(snack)
    if (session.eat(snack.id)) {
      snacks.eat(snack.id)
      clean.reachFor(() => snacks.handSpot(snack, mouthSpot()), SNACK_TIME)
      sound.pop()
      screen.say(who, nextLine(who, 'eaten'))
      screen.dismissHint()
    } else {
      snacks.refuse(snack.id)
      sound.boing()
      screen.say(who, nextLine(who, 'full'))
    }
  } else if (time - lastTug > 0.32) {
    lastTug = time
    const cover = session.tug()
    bed.tug(cover)
    clean.reachFor(bed.edge, 0.6)
    sound.fwump()
    particles.dust(bed.middle(), new THREE.Vector3(0, 0.5, 0), 8)
    screen.say(BEDWARD, nextLine(BEDWARD, cover))
    if (!nextCover() && session.cleanliness('bed') < 1) screen.hint(BEDWARD.missing, 9)
  }
}

// Just under Clean's nose, where snacks go.
const mouthAt = new THREE.Vector3()
const mouthSpot = () => camera.localToWorld(mouthAt.set(-0.09, -0.17, -0.42))

// Laundry in someone's face gets an opinion. Its own basket and bed don't count.
function checkHits(things) {
  if (!thrown || thrown.told) return
  const thing = things.find((each) => each.id === thrown.id)
  if (thing.state !== 'flying') return
  spot.set(thing.x, thing.y, thing.z)
  const target = pokeables.find((each) => !each.gone && each.center.distanceTo(spot) < each.radius + 0.06)
  if (!target || (target === lostSock && thing.goes === 'basket') || (target === bed && thing.goes === 'bed')) return
  thrown.told = true
  target.react(world)
  particles.stars(spot, 6, 0.2)
  screen.say(target.who, nextLine(target.who, 'thrown'))
}

function landed({ thing, in: where }) {
  if (where === 'basket') {
    sound.swish()
    particles.stars(basketTop, 12, 0.5)
    lostSock.react(world)
    screen.say(SOCK, nextLine(SOCK, thing === 'red sock' ? 'twin' : 'laundered'))
  } else {
    sound.fwump()
    bed.bounce()
    particles.fluff(new THREE.Vector3(PLAN.bed.minX + 0.5, PLAN.bed.top + 0.2, PLAN.bed.minZ + 0.36), new THREE.Vector3(0, 1.4, 0), 18)
    screen.say(BEDWARD, nextLine(BEDWARD, 'pillowed'))
  }
}

// Why the held tool won't work there, or null if it will.
function refusal(id) {
  const { problem } = session.stroke({ surface: id, tool, from: [0, 0], to: [0, 0], dt: 0 })
  return problem === 'sticky' ? null : problem
}

function complain(id) {
  const { who } = places[id]
  places[id].poke()
  screen.say(who, nextLine(who, REACTION[tool]))
  screen.hint(RIGHT_TOOL[id], 6)
  if (tool === 'vacuum') sound.slurp()
  else if (id === 'desk') sound.giggle(300)
  else sound.pop()
}

let sprayed = 0
let lastSoaking = -9
function squirt() {
  const ray = gazeRay()
  const hit = lookedAt(ray, 3)
  const someone = someoneBefore(hit, ray)
  const nozzle = clean.squirt()
  sound.squirt()
  if (hit?.id === 'desk' && !someone) {
    session.stroke({ surface: 'desk', tool: 'spray', from: hit.spot, to: hit.spot, dt: SQUIRT })
    desk.show(session.dirtPicture('desk'))
    const at = desk.toWorld(hit.spot, 0.02)
    particles.mist(nozzle, at)
    if (++sprayed % 4 === 0 && !toldToWipe) {
      toldToWipe = true
      screen.hint('Nice and foamy! Press <kbd>1</kbd> and wipe it all away', 6)
    }
    particles.bubbles(at, 2, 0.5)
    if (time - lastSoaking > 9 && !screen.busy) screen.say(DESKMOND, nextLine(DESKMOND, 'sprayed'))
    if (time - lastSoaking > 1.2) desk.poke()
    lastSoaking = time
    return
  }
  const far = someone ? someone.along * 0.9 : Math.min(hit?.along ?? 2.2, 2.2)
  particles.mist(nozzle, ray.origin.clone().addScaledVector(ray.direction, far))
  if (time - lastSoaking < 1.2) return
  if (someone) {
    someone.thing.react(world)
    screen.say(someone.thing.who, nextLine(someone.thing.who, 'sprayed'))
  } else if (hit) complain(hit.id)
  if (someone || hit) lastSoaking = time
}

document.addEventListener('pointerlockchange', () => {
  const had = locked
  locked = document.pointerLockElement === renderer.domElement
  if (had && !locked) pause()
})
addEventListener('blur', () => playing && pause())
// Closing the page can happen without warning, so save on the way out as well as every few seconds.
addEventListener('pagehide', () => started && save())
document.addEventListener('visibilitychange', () => document.hidden && started && save())
addEventListener('mousemove', (event) => {
  cursor.x = event.clientX
  cursor.y = event.clientY
  if (!playing || !locked) return
  // Browsers sometimes report one giant jump; ignore the excess.
  const limit = (value) => Math.max(-180, Math.min(180, value))
  clean.turn(limit(event.movementX) * 0.0021 * settings.speed, limit(event.movementY) * 0.0021 * settings.speed)
})
renderer.domElement.addEventListener('mousedown', (event) => {
  if (event.button === 2) return useHand()
  if (!playing || event.button !== 0 || emptying || clean.lent) return
  if (tool === 'spray') {
    squirts.on = true
    squirts.wait = 0
    return
  }
  if (scrub.latched) return stopScrubbing()
  const ray = gazeRay()
  const hit = lookedAt(ray)
  const someone = someoneBefore(hit, ray)
  const long = tool === 'vacuum' || tool === 'duster'
  if (helps(someone)) return cleanTool(someone)
  if (someone) bother(someone, ray)
  else if (hit && refusal(hit.id)) {
    complain(hit.id)
    if (!long) clean.jab()
  }
  // The rag only starts on something it can wipe. Long tools run wherever you point them.
  scrub.useful = Boolean(hit && !someone && !refusal(hit.id))
  if (scrub.useful || long) {
    scrub.on = true
    scrub.since = performance.now()
  }
})
addEventListener('mouseup', () => {
  squirts.on = false
  if (!scrub.on || scrub.latched) return
  if (scrub.useful && performance.now() - scrub.since < 220) scrub.latched = true
  else stopScrubbing()
})
addEventListener('wheel', (event) => {
  if (!playing || performance.now() - lastWheel < 260) return
  lastWheel = performance.now()
  const step = event.deltaY < 0 ? TOOLS.length - 1 : 1
  choose(TOOLS[(TOOLS.indexOf(tool) + step) % TOOLS.length])
}, { passive: true })
addEventListener('contextmenu', (event) => event.preventDefault())
addEventListener('keydown', (event) => {
  if (!playing || event.metaKey || event.ctrlKey || event.altKey) return
  if (event.code === 'Escape') return pause()
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault()
  if (event.repeat) return
  keys.add(event.code)
  if (event.code === 'Space' && clean.hop()) sound.boing()
  if (/^Digit[1-4]$/.test(event.code)) choose(TOOLS[event.code.at(-1) - 1])
  if (event.code === 'KeyE') useHand()
  if (event.code === 'KeyQ') {
    const left = unfinished()
    if (left.length) {
      for (const id of left) chores[id].find()
      sound.chime()
      screen.hint([...new Set(left.map((id) => LEGEND[id]))].join(' '), 6)
    } else screen.hint('Nothing left to find. The whole room is spotless.', 4)
  }
  if (event.code === 'KeyR') {
    stopScrubbing()
    newMess()
    save()
    sound.thud(0.4)
    for (let i = 0; i < 40; i++) particles.dust(desk.toWorld([Math.random() * DESK.width, Math.random() * DESK.height], 0.03), new THREE.Vector3(0, 0.9, 0), 2)
    desk.poke()
    screen.say(DESKMOND, pick(['Oh, COME ON. I just got pretty!', "He's back. He used BOTH pinkies.", 'I was clean for a whole minute. Personal best.'], messes))
  }
})
addEventListener('keyup', (event) => keys.delete(event.code))

let lastWheel = 0
const down = (...codes) => (codes.some((code) => keys.has(code)) ? 1 : 0)
const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()
function gazeRay() {
  if (locked) pointer.set(0, 0)
  else pointer.set((cursor.x / innerWidth) * 2 - 1, 1 - (cursor.y / innerHeight) * 2)
  raycaster.setFromCamera(pointer, camera)
  return raycaster.ray
}

function pokeTarget(ray) {
  let best = null
  for (const thing of pokeables) {
    if (thing.gone) continue
    const center = thing.center
    const along = center.clone().sub(ray.origin).dot(ray.direction)
    if (along < 0 || along > 2.9 || ray.distanceToPoint(center) > thing.radius) continue
    if (!best || along < best.along) best = { thing, along, center }
  }
  return best
}

// Pokes someone, or goes for them with a long tool.
function bother({ thing, along }, ray) {
  if (tool === 'vacuum') sound.slurp()
  else {
    if (tool === 'rag') clean.jab()
    sound.pop()
  }
  thing.react(world)
  particles.stars(ray.origin.clone().addScaledVector(ray.direction, along * 0.85), 5, 0.2)
  screen.say(thing.who, nextLine(thing.who, tool === 'rag' ? 'poked' : REACTION[tool]))
}

// Where the end of a long tool goes when it isn't cleaning.
function restingReach(ray, hit, fits) {
  const { bounds } = room
  const inRoom = (at) => at.set(
    Math.min(bounds.maxX - 0.1, Math.max(bounds.minX + 0.1, at.x)),
    Math.min(CEILING.up - 0.06, Math.max(0.01, at.y)),
    Math.min(bounds.maxZ - 0.1, Math.max(bounds.minZ + 0.1, at.z)),
  )
  if (fits) return { at: places[hit.id].toWorld(hit.spot, tool === 'duster' ? 0.24 : 0), grounded: true }
  const someone = scrub.on && someoneBefore(hit, ray)
  if (someone) return { at: inRoom(ray.origin.clone().addScaledVector(ray.direction, someone.along * 0.85)), grounded: false }
  if (scrub.on && hit?.id === 'desk') return { at: desk.toWorld(hit.spot, 0.06), grounded: false }
  const ahead = new THREE.Vector3(-Math.sin(clean.look.yaw), 0, -Math.cos(clean.look.yaw))
  if (tool === 'duster') {
    const at = camera.position.clone().addScaledVector(ray.direction, 1.05).addScaledVector(new THREE.Vector3(-ahead.z, 0, ahead.x), 0.34)
    at.y += 0.27
    return { at: inRoom(at), grounded: false }
  }
  // The vacuum rolls along the floor and stops at furniture.
  const down = ray.direction.y < -0.02 ? (0.02 - ray.origin.y) / ray.direction.y : 9
  const far = Math.min(1.9, Math.max(0.75, down < 9 ? down * Math.hypot(ray.direction.x, ray.direction.z) : 1.4))
  const at = clean.body.clone().setY(0.01)
  for (let step = 0; step < 24; step++) {
    const next = at.clone().addScaledVector(ahead, far / 24)
    if (colliders.some((c) => next.x > c.minX - 0.1 && next.x < c.maxX + 0.1 && next.z > c.minZ - 0.1 && next.z < c.maxZ + 0.1)) break
    at.copy(next)
  }
  return { at: inRoom(at), grounded: true }
}

// --- The loop --------------------------------------------------------------

const world = { camera, particles, sound, calm, lookAt: new THREE.Vector3(), gaze: new THREE.Vector3(), session: () => session }
const heading = new THREE.Vector2()
const pointAt = new THREE.Vector3()
let time = 0
let quiet = 0
let waits = 0
let slow = 0
let stuck = false
let lastStuck = -9
let lastNag = 0
let lastTired = -99
let energyShown = 1
let energyBefore = 1
let promotion = null // { rank, wait } a promotion about to be announced
let rubbed = 0 // seconds a beginner has been cleaning the same thing
let fruitless = 0 // seconds of cleaning that cleaned nothing
pickUpWhereWeLeftOff()
describe()

function tick(dt) {
  time += dt
  const walk = {
    x: playing ? down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') : 0,
    z: playing ? down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp') : 0,
  }
  if (playing && !locked) {
    // Cursor mode: the outer edges of the window turn your head.
    const edge = (value) => Math.sign(value) * Math.max(0, Math.abs(value) - 0.62) ** 1.4
    const pace = dt * settings.speed * (scrub.on ? 0.8 : 6)
    clean.turn(edge((cursor.x / innerWidth) * 2 - 1) * pace, edge((cursor.y / innerHeight) * 2 - 1) * pace * 0.7)
  }
  if (!playing && !started) clean.look.yaw = calm ? 0.1 : Math.sin(time * 0.35) * 0.1

  const ray = gazeRay()
  const hit = playing ? lookedAt(ray) : null
  const fits = Boolean(hit) && tool !== 'spray' && !refusal(hit.id)

  const weary = session.weariness()
  let wipe = null
  let speed = 0
  if (scrub.on && fits) {
    const { id } = hit
    const place = places[id]
    if (wiped?.id !== id) {
      wiped = { id, spot: [...hit.spot] }
      rubbed = 0
    }
    const { spot } = wiped
    const before = [...spot]
    const follow = 1 - Math.exp(-(stuck ? 5 : FOLLOW[tool] * (1 - 0.6 * weary)) * dt) // slime grabs the rag, and tired arms lag
    spot[0] += (hit.spot[0] - spot[0]) * follow
    spot[1] += (hit.spot[1] - spot[1]) * follow
    const dx = spot[0] - before[0]
    const dy = spot[1] - before[1]
    speed = Math.hypot(dx, dy) / Math.max(dt, 0.001)

    if (clean.contact > 0.5) {
      const was = session.cleanliness(id)
      const wasStuck = stuck
      stuck = session.stroke({ surface: id, tool, from: before, to: spot, dt }).problem === 'sticky'
      if (stuck && !wasStuck && time - lastStuck > 0.9) {
        sound.schlup()
        if (time - lastStuck > 7) {
          screen.say(DESKMOND, nextLine(DESKMOND, 'stuck'))
          screen.hint('Too sticky for a dry rag. Press <kbd>2</kbd> and spray it first', 6)
          desk.jeer()
          sound.jeer()
        }
        lastStuck = time
      }
      const gained = session.cleanliness(id) - was
      const at = place.toWorld(spot, 0.03)
      if (was < 1 || id === 'rug') place.show(session.dirtPicture(id)) // a clean rug still takes new lines
      if (was < 1) {
        place.rub(dx, dy, dt, at)
        // On his first day everybody has advice.
        if (!session.rank() && !stuck && (rubbed += dt) > 4 && !screen.busy && !told.has(`${place.who.name} newbie`)) screen.say(place.who, nextLine(place.who, 'newbie'))
        fruitless = gained > 0.00002 ? 0 : fruitless + dt
        if (was > 0.8 && fruitless > 1.6) {
          screen.hint('So close! Press <kbd>Q</kbd> to find the last bits', 6)
          fruitless = -8 // leave the hint up a while
        } else if (!stuck && time - lastStuck > 6 && fruitless >= 0 && session.fullness(tool) < 1 && time - lastTired > 9) screen.dismissHint()
        const flick = new THREE.Vector3(dx, 0, dy).multiplyScalar(0.35 / Math.max(dt, 0.001)).clampLength(0, 1.6)
        const amount = Math.floor(gained * { desk: 260, rug: 90, ceiling: 420 }[id] + Math.random())
        if (id === 'ceiling') {
          particles.fluff(at, flick.multiplyScalar(0.6), amount)
          if (amount && Math.random() < 0.4) particles.dust(at, new THREE.Vector3(), 1)
        } else particles.dust(at, flick, amount)
        if (id === 'desk' && Math.random() < dt * (4 + speed * 5)) particles.bubbles(at, 1, 0.5)
        if (gained < 0.0004 && speed > 0.5 && Math.random() < dt * 9) particles.stars(at, 1, 0.2)
      } else if (Math.random() < speed * dt * 9) particles.stars(at, 1, 0.25)
      if (speed > 0.35) {
        const [hx, hy] = [dx, dy].map((d) => d / (Math.hypot(dx, dy) || 1))
        if (heading.x * hx + heading.y * hy < 0.1) {
          sound.squeak(session.cleanliness(id))
          if (was < 1 && Math.random() < 0.13) {
            if (id === 'desk') sound.giggle(290 + Math.random() * 80)
            if (id === 'rug') sound.giggle(170 + Math.random() * 40)
          }
        }
        heading.set(hx, hy)
      }
    }
    // A little circling when you hold still, so the hand always looks busy.
    const idle = calm || tool !== 'rag' ? 0 : Math.max(0, 1 - speed * 2.5) * 0.02
    const held = [spot[0] + Math.cos(time * 19) * idle, spot[1] + Math.sin(time * 19) * idle]
    wipe = {
      at: place.toWorld(held, tool === 'vacuum' ? 0 : 0.05),
      drag: [dx / Math.max(dt, 0.001) * 0.03, dy / Math.max(dt, 0.001) * 0.03],
    }
  } else {
    wiped = null
    stuck = false
  }
  const running = playing && scrub.on && tool === 'vacuum'
  sound.vacuum(running, wipe ? Math.min(1, 0.35 + speed * 0.5) : 0)
  if (playing && squirts.on && (squirts.wait -= dt) <= 0) {
    squirts.wait += SQUIRT
    squirt()
  }
  sound.scrub(wipe && clean.contact > 0.5 ? speed * { rag: 1, vacuum: 0, duster: 0.45 }[tool] : 0, wiped ? session.cleanliness(wiped.id) : 0)

  for (const event of session.takeEvents()) {
    if (event.type === 'full') {
      screen.hint(FULL[event.tool], 12)
      sound.stuffed()
      lastNag = time
      continue
    }
    if (event.type === 'tired') {
      lastTired = time
      sound.yawn()
      const [next] = session.snacks()
      if (next) {
        const who = snackKind(SNACKS.find((snack) => snack.id === next))
        screen.hint('Clean is pooped. Press <kbd>E</kbd> on a snack, or stop for a breather', 9)
        screen.say(who, nextLine(who, 'tired'), false)
      } else screen.hint('Clean is pooped. Stop for a breather and he perks right up', 9)
      continue
    }
    if (event.type === 'landed') {
      landed(event)
      continue
    }
    if (event.type === 'promoted') {
      promotion = { rank: event.rank, wait: 1.3 } // once the cheering dies down
      continue
    }
    const chore = chores[event.surface]
    if (event.type === 'said') screen.say(chore.who, event.text, session.cleanliness(event.surface) === 1)
    if (event.type === 'finished') {
      unsaved = 9 // worth writing down right away
      chore.celebrate(wiped?.id === event.surface ? wiped.spot : undefined)
      if (chore.who.finished) screen.say(chore.who, nextLine(chore.who, 'finished'))
      clean.cheer()
      sound.finished()
      stopScrubbing()
      const left = unfinished()
      for (const party of left.length ? [chore] : Object.values(chores)) {
        const at = party.middle()
        particles.stars(at, left.length ? 46 : 30, 1.8)
        particles.bubbles(at, left.length ? 60 : 50, 1.7)
      }
      if (left.length) screen.hint(NEXT[left[0]], 14)
      else screen.hint(ALL_DONE, 14)
    }
  }

  if (playing && (unsaved += dt) > 5) save()
  session.pass(dt)
  const things = session.things()
  checkHits(things)
  const job = playing ? handJob(ray) : null

  // A full tool barely cleans, so say so again if you carry on with it.
  const fullness = session.fullness(tool)
  const stuffed = fullness === 1
  if (stuffed && wipe && time - lastNag > 14) {
    screen.hint(FULL[tool], 7)
    lastNag = time
  }
  for (const name of ['rag', 'vacuum', 'duster']) screen.full(name, session.fullness(name), FULL_WORD[name])
  const helper = pokeables.find((thing) => thing.cleans?.includes(tool))
  const someone = playing ? someoneBefore(hit, ray) : null
  screen.offer(scrub.on ? '' : helps(someone) ? `Click to ${CLEAN_IT[tool]}` : job?.words ? `<kbd>E</kbd> ${job.words}` : '')
  if (emptying) {
    const { into } = emptying
    const amount = 1 + Math.floor(Math.random() * 3)
    const down = into.mouth.clone().sub(clean.tip).multiplyScalar(2.4)
    if (tool === 'duster') particles.fluff(clean.tip, down, amount)
    else particles.dust(clean.tip, down, amount + 1)
    if ((emptying.left -= dt) <= 0) emptying = null
  }

  if (promotion && (promotion.wait -= dt) <= 0) {
    screen.promote(RANKS[promotion.rank])
    sound.promoted()
    clean.cheer()
    particles.stars(camera.localToWorld(new THREE.Vector3(0, 0.1, -1.1)), 26, 1.1)
    particles.bubbles(camera.localToWorld(new THREE.Vector3(0, -0.2, -1.1)), 24, 1.2)
    screen.say(POSTER, POSTER.promoted[promotion.rank - 1], false)
    promotion = null
  }

  // The soap follows the real thing smoothly, except mid-snack, when it grows bite by bite.
  const energy = session.energy()
  const recovering = energy > energyBefore
  energyBefore = energy
  if (!snacks.busy) energyShown += (energy - energyShown) * (1 - Math.exp(-9 * dt))
  screen.energy(energyShown, snacks.busy ? 'eating' : recovering && energy < 1 ? 'resting' : weary > 0 ? 'tired' : 'fine')
  if (weary > 0.2 && wipe && Math.random() < dt * 2.5) particles.bubbles(camera.localToWorld(new THREE.Vector3((Math.random() - 0.5) * 0.7, 0.24, -0.6)), 1, 0.3) // sweat, but soapy

  // Whoever is still dirty gets chatty if you just stand there.
  const dirty = unfinished()
  quiet = playing && !wipe && !screen.busy && dirty.length ? quiet + dt : 0
  if (quiet > (waits ? 16 : 7)) {
    const { who } = chores[pick(dirty, waits++)]
    screen.say(who, nextLine(who, 'waiting'))
    quiet = 0
  }

  clean.update(dt, {
    walk, wipe, scrubbing: speed > 0.2, calm,
    aimAt: tool === 'spray' && playing ? (hit ? places[hit.id].toWorld(hit.spot) : ray.origin.clone().addScaledVector(ray.direction, 2.2)) : null,
    reach: wipe ? { at: wipe.at, grounded: true }
      : emptying ? { at: emptying.into.mouth.clone().setY(emptying.into.mouth.y + 0.3 + (calm ? 0 : 0.05 * Math.sin(time * 38))), grounded: false }
        : restingReach(ray, hit, fits),
    running: running || Boolean(emptying && tool === 'vacuum'),
    full: fullness,
    carry: Boolean(session.held()),
    weary,
    wobble: settings.wobble,
    offer: clean.lent ? helper.mouth : null,
    onReturn() {
      sound.burp()
      particles.stars(clean.handAt, 9, 0.35)
      particles.bubbles(clean.handAt, 8, 0.7)
    },
    onStep: () => sound.footstep(),
    onLand: () => {
      sound.thud(0.22)
      if (!calm) desk.poke()
    },
  })
  camera.getWorldDirection(world.gaze)
  world.lookAt.copy(wipe ? wipe.at : running ? clean.tip : camera.position)
  const mouth = screen.update(dt)
  const nozzle = running && clean.tip.y < 0.3 ? clean.tip : null
  for (const place of Object.values(places)) {
    place.talking = mouth.speaker === place.who ? mouth.open : 0
    place.update(dt, { lookAt: world.lookAt, camera, calm, nozzle })
  }
  snacks.talking = { who: mouth.speaker, open: mouth.open }
  snacks.update(dt, { hand: clean.freeHandAt, yaw: clean.look.yaw, bin: bin.mouth, lookAt: world.lookAt, wanted: weary > 0, calm })
  bed.talking = mouth.speaker === bed.who ? mouth.open : 0
  bed.update(dt, { covers: session.covers(), lookAt: world.lookAt, calm })
  laundry.update(dt, { things, hand: clean.freeHandAt, yaw: clean.look.yaw, aimed: job?.does === 'grab' ? job.id : null, bedTop: PLAN.bed.top, pileAt: bed.pileAt, calm })
  bin.talking = mouth.speaker === bin.who ? mouth.open : 0
  bin.update(dt, { lookAt: world.lookAt, calm, hungry: stuffed && helper === bin, onMunch: () => sound.munch() })
  const pointing = !playing ? null
    : stuffed && !clean.lent && !emptying && helper ? pointAt.copy(helper.center).setY(helper.top)
      : weary > 0 && session.snacks().length && !snacks.busy ? snacks.top : null
  pointer3d.update(dt, pointing, calm)
  room.update(dt, time, world)
  particles.update(dt, camera)
  screen.aim(Boolean(hit) || Boolean(playing && pokeTarget(ray)), hit ? session.cleanliness(hit.id) : 0, locked ? undefined : [cursor.x, cursor.y])
  sound.update()
}

let last = performance.now()
renderer.setAnimationLoop((now) => {
  const real = (now - last) / 1000
  last = now
  tick(Math.min(0.05, Math.max(0.001, real)))
  renderer.render(scene, camera)
  // If this computer struggles, trade a little sharpness for smoothness.
  slow = real > 0.024 && real < 0.2 ? slow + 1 : Math.max(0, slow - 2)
  if (slow > 90 && sharpness > 1) {
    sharpness = Math.max(1, sharpness - 0.4)
    slow = 0
    resize()
  }
})
renderer.domElement.addEventListener('webglcontextlost', () => pause())
renderer.compile(scene, camera) // get every tool ready now, so none of them stutters when first picked up
screen.ready()

// A test helper that only exists while making the game.
if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  window.testing = {
    clean, desk, rug, ceiling, bin, bed, laundry, snacks, room, places, particles, choose, pokeables, squirts, screen, settings, save, renderer, scene, camera, scrub, cursor,
    session: () => session,
    run(seconds, fps = 60) {
      for (let i = 0; i < seconds * fps; i++) tick(1 / fps)
      renderer.render(scene, camera)
    },
  }
}
