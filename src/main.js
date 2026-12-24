// Puts it all together: input, the rules, the places to be, Clean and the sounds.
import * as THREE from 'three'
import { createSession } from './session.js'
import { DREAMS, GLITTERY, MORNINGS, POSTER, RANKS, ROBBED } from './content.js'
import { createPointer } from './bin.js'
import { memory } from './memory.js'
import { createLean } from './aura.js'
import { BECOMES } from './glancelines.js'
import { FOLKS, HOUSES, JOBS, PROBLEMS } from './jobs.js'
import { FLOUNDER_FRIENDSHIP } from './flounderchats.js'
import { GOSSIP } from './gossip.js'
import { SECOND_WIND } from './herchats.js'
import { createBackRoom } from './backroom.js'
import { createFamilyPlace } from './family.js'
import { createGermaphobePlace } from './germaphobe.js'
import { createFloorunderPlace } from './floorunder.js'
import { createAquariumPlace } from './aquarium.js'
import { createHighNote } from './highnote.js'
import { createSpareArm } from './sparearm.js'
import { createTreehousePlace } from './trunkydory.js'
import { createTownPlace } from './town.js'
import { createShopPlace } from './shop.js'
import { createSlasherPlace } from './slasher.js'
import { createTemplePlace } from './temple.js'
import { CAR, howFar } from './wares.js'
import { ASLEEP, SHH } from './nightlines.js'
import { NOON, setDaylight } from './daylight.js'
import { homeOf, houseOf, letsIn, placesOf, wakesUpAt, worksFor } from './homes.js'
import { createAftermath } from './aftermath.js'
import { createBlessing } from './blessing.js'
import { createNose } from './nose.js'
import { createSerenade } from './serenade.js'
import { createCash } from './cash.js'
import { createHaul } from './haul.js'
import { createSidekick } from './sidekick.js'
import { createFlop, fetchPhysics } from './flop.js'
import { LENS, createClean } from './clean.js'
import { createParticles } from './particles.js'
import { createJet } from './jet.js'
import { PIERRE } from './shoplines.js'
import { MERRY } from './slasherlines.js'
import { createSound } from './sound.js'
import { createScreen } from './screen.js'
import { createCinema } from './cinema.js'
import { DAYDREAM, INVITED, LESSONS, THE_END } from './story.js'
import { STANDS_OUT } from './filth.js'
import { createKeys } from './keys.js'
import { createSettingsPage, sizeText } from './settings-page.js'
import { createLessons, createOpening, tooSoon } from './opening.js'
import { knowsNow } from './souvenirs.js'
import { TOWN } from './townmap.js'
import { createTreats } from './treats.js'
import { TROUBLES } from './munchlines.js'
import { WAITING } from './crewlines.js'
import { createTogether } from './together.js'

let calm = matchMedia('(prefers-reduced-motion: reduce)').matches // less motion, see onSetting()
const sound = createSound()
const pick = (lines, count) => lines[count % lines.length]

const TOOLS = ['rag', 'spray', 'vacuum', 'duster', 'washer']
const FOLLOW = { rag: 34, vacuum: 15, duster: 13, washer: 16 } // how closely each tool keeps up with your aim
const REACTION = { rag: 'wiped', spray: 'sprayed', vacuum: 'vacuumed', duster: 'dusted', washer: 'washed' }
// What somebody says about the tool he's holding. Not everybody has thought about being hosed down.
const reaction = (who) => (tool === 'washer' && !who.washed ? 'sprayed' : REACTION[tool])
const FAR = 5.2 // meters that the water still has some strength left
const FULL_WORD = { rag: 'dirty', vacuum: 'full', duster: 'full' }
// Every place there is, by the name it's saved under. He starts in the first one.
const PLACES = { room: createBackRoom, family: createFamilyPlace, germaphobe: createGermaphobePlace, floorunder: createFloorunderPlace, aquarium: createAquariumPlace, septic: createTemplePlace, slasher: createSlasherPlace, treehouse: createTreehousePlace, town: createTownPlace, shop: createShopPlace }
// What the way to somewhere looks like, if nobody there is paying him.
const WALKS = {
  home: ['Home', "You didn't touch a single railing. She'd be proud."],
  family: ['Home', 'It smells like lemons. It gets fizzier. Somebody is at the window.'],
  room: ['The laundromat', 'You can hear Bin-jamin complaining through the door.'],
  aquarium: ["Inside Mr. Floorunder's", 'Breathe in. Hold it. No, longer than that.'],
  treehouse: ["Up in Mr. Slasher's tree", 'Do not look down. ...You looked. Everybody looks.'],
  out: ['Up you go', 'Shake yourself off. Not on HIM.'],
  shop: ["Sir Plus's shop", 'A bell rings. Then nine more bells ring. He bought a lot of bells.'],
}
// Going out for a walk. Muckingham has a few things to say about itself.
const OUTINGS = ['Population: a lot, if you count the ducks.', 'Please keep off the ring. It is historical.', 'Twinned with a sink in Belgium.', 'Mind the plug.', 'Best kept bathtub, three years in a row. There was one bathtub.', 'Now with one (1) street.']
const PUFFS = { dust: 260, crumbs: 90, cobwebs: 420, fog: 0, grime: 34 } // how much flies up as each kind of mess comes off
const CLEAN_IT = { rag: 'toss the rag in the wash', vacuum: 'empty the vacuum', duster: 'shake out the duster' }

let playing = false
let started = false
let locked = false // the mouse belongs to the game
const cursor = { x: innerWidth / 2, y: innerHeight / 2 }
const keys = new Set()
const scrub = { on: false, latched: false, since: 0, useful: false }
const squirts = { on: false, owed: false, wait: 0 } // owed: even the quickest tap gets one squirt
let tool = 'rag'

const settings = { speed: 1, volume: 0.7, wobble: calm ? 0 : 1, text: 1, plain: 0, calm: Number(calm) }
const wanted = memory.read('settings')
for (const name of Object.keys(settings)) if (Number.isFinite(wanted[name])) settings[name] = wanted[name]
let still = null // the world, as soon as there is one
const keyboard = createKeys(memory.read('keys'))
const screen = createScreen({
  settings,
  onStart: () => play(),
  onWatch: () => watch(),
  onSkip: () => endStory(),
  onStartOver: startOver,
  onSetting(name, value, changed) {
    settings[name] = value
    if (name === 'volume') sound.setVolume(value)
    if (name === 'text') sizeText(value)
    if (name === 'plain') STANDS_OUT.value = value
    if (name === 'calm') {
      calm = value > 0
      if (still) still.calm = calm
      document.body.classList.toggle('calm', calm)
    }
    if (changed) memory.write('settings', settings)
  },
  onLetter: (speaker) => speaker.pitch && sound.babble(speaker.pitch), // no babbling while he sings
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

const camera = new THREE.PerspectiveCamera(LENS, 1, 0.04, 110)
const crew = new THREE.Group() // whatever comes along from place to place: Clean, bubbles, the pointing arrow
const clean = createClean(crew, camera)
const particles = createParticles(crew)
const jet = createJet(crew, particles)
const pointer3d = createPointer()
crew.add(pointer3d.root)
let owed = 0 // money that is still in the air
let wages = 0 // what a customer is about to pay him, once she's done talking
let meal = null // and the snack that comes with it
const cash = createCash(crew, (worth) => {
  owed = Math.max(0, owed - worth)
  sound.coin(worth)
})
const world = (still = {
  camera, particles, sound, calm, lookAt: new THREE.Vector3(), gaze: new THREE.Vector3(), session: () => session,
  near: (spot, within = 2.8) => Math.hypot(clean.body.x - spot.x, clean.body.z - spot.z) < within,
  told: (who, doing) => together.told(who.name, doing), // what they're doing on a friend's computer, if that one decides
})

// --- Who is in bed ---

let snorts = 0 // how many things anybody said in their sleep
let roused = 0
const dozing = (who) => Boolean(home?.dozes?.() && home.sleepers.includes(who))
// Nobody minds. They're up for a while now, and if he leaves them alone they go right back to bed.
function rouse(who) {
  session.wake(houseOf(at))
  ;(home.pokeables.find((each) => each.who === who)?.react ?? home.shake)?.(world)
  screen.say(who, pick(ASLEEP[who.name].woken, roused++))
}
// Whoever has something to say about his work can't have been that asleep.
function stirs({ speaker, words }) {
  if (words && dozing(speaker) && !ASLEEP[speaker.name].mumbles.includes(words)) session.wake(houseOf(at))
}
// He comes in, and all he hears is snoring.
function tiptoe() {
  const [who] = home.sleepers
  say(who, 'mumbles', false)
  screen.hint(pick(SHH, roused + snorts).replace('{who}', home.sleepers.length > 1 ? 'Everybody' : who.name), 12)
}

// Everyone works through their own lines in order, and nobody forgets which ones they told you.
const told = new Map()
function nextLine(who, kind) {
  if (dozing(who)) return pick(ASLEEP[who.name].mumbles, snorts++)
  // Some days there's something better to talk about than usual.
  const special = home?.mood?.(who, kind)
  const key = `${who.name} ${special ? 'today' : kind}`
  told.set(key, (told.get(key) ?? -1) + 1)
  return pick(special ?? who[kind] ?? who.poked, told.get(key))
}
// What everybody is talking about today, if something got out of hand. Each of them brings it up once.
const heard = new Set()
function gossip(who, kind) {
  if (!['poked', 'waiting', 'chat'].includes(kind)) return null
  const topic = GOSSIP[PROBLEMS.find(({ id, emergency }) => emergency && session.emergency(id).turned && session.emergency(id).over)?.emergency.gossip]
  const key = `${session.day()} ${who.name}`
  if (!topic || topic[who.name] === null || heard.has(key)) return null
  heard.add(key)
  return topic[who.name] ?? pick(topic.anyone, heard.size)
}
function say(who, kind, urgent = true) {
  if (!screen.talking) screen.say(who, gossip(who, kind) ?? nextLine(who, kind), urgent) // nobody wastes a good line on a conversation
}

// The same, but only after whoever is talking now.
const add = (who, kind) => screen.add(who, nextLine(who, kind))

// What every place needs from the game.
const mouthAt = new THREE.Vector3()
const between = new THREE.Ray()
const game = {
  add, camera, cash, clean, particles, screen, sound, say, world,
  session: () => session,
  free: () => free(),
  home: () => home,
  at: () => at,
  look: () => together.look, // his soap and his foam, see crewlook.js
  time: () => time,
  // Just under Clean's nose, where snacks go.
  mouthSpot: () => camera.localToWorld(mouthAt.set(-0.09, -0.17, -0.42)),
  // The soap grows a bit with every bite.
  fillUp: (bite) => screen.soapBar.grow(session.soap(), 1 / (3 - bite)),
  bounced(at, bump) {
    sound.flop(Math.min(1, bump / 6))
    if (bump > 2) particles.dust(at, new THREE.Vector3(), 2)
  },
  crumb() {
    sound.rattle()
    clean.gulp()
  },
  germGone(at) {
    sound.germPop()
    particles.stars(at, 4, 0.08)
    particles.bubbles(at, 3, 0.5)
  },
  // Money flies out of a spot and into Clean's pocket. Says how long that takes.
  pocket(from, amount) {
    owed += amount
    return cash.pay(from, amount)
  },
  // Hands over his pay the same way.
  payUp(from) {
    const amount = wages
    wages = 0
    if (meal) {
      treats.give(meal, from)
      treats.meet(meal)
    }
    meal = null
    return game.pocket(from, amount)
  },
  // Shows the tools he can pick from here. some: only these, while the rest are still on their way.
  showTools(some = session.tools()) {
    const { kept } = session.pockets()
    screen.tools(some, kept, session.kind)
    clean.owns(kept, session.kind)
  },
  choose: (next) => choose(next),
  waterer: () => waterer(),
  // What he's holding, and whether there's a wall or a closed door between two spots.
  tool: () => tool,
  wallBetween(from, to) {
    between.origin.copy(from)
    const far = between.direction.copy(to).sub(from).length()
    between.direction.divideScalar(far)
    return sight(between) < far
  },
  wearArm: () => spare.wear(true),
  // Clean can hold something else again.
  handsFree: () => clean.hold(tool),
  // Where something would hit that comes out of a hose: { ray, far, someone }. far: until the first wall, floor or piece of furniture.
  stream() {
    const ray = gazeRay()
    return { ray, far: Math.min(sight(ray), landing(ray).at.distanceTo(ray.origin)), someone: pokeTarget(ray) }
  },
  save: () => save(),
  // Whatever he has in his hands or was in the middle of, he isn't any more.
  dropAll() {
    stopScrubbing()
    squirts.on = false
    treats.putBack()
    haul.drop?.()
    if (home.armful?.holding) home.armful.leave()
    if (session.held()) toss(session.held(), landing(gazeRay()))
    clean.hold(null)
  },
  // Whether this is a friend's town.
  visiting: () => together.guest,
  busyArms: () => Boolean(armful()) || session.carryingBin(),
  visited: (name) => Boolean(records[name].room),
  // Whether his parents have yet to hear about his first pay.
  awaited: () => homeOf(session.jobs()) === 'family' && !records.family.room,
  // Whether he owns what it takes for a first job there.
  equipped: (id) => !JOBS[id].needs || session.tools().includes(JOBS[id].needs),
  sleep: () => goToBed(),
  // For things people only say one time, ever.
  once: (who, kind) => told.has(`${who.name} ${kind}`) || say(who, kind),
  // Whether something happened before, ever, and the same but only the first time.
  toldBefore: (what) => told.has(what),
  firstTime: (what) => !told.has(what) && Boolean(told.set(what, 0)),
  // Every surface is a chore that belongs to whoever it is.
  choresFrom: (places) => Object.fromEntries(Object.entries(places).map(([id, place]) => {
    const middle = [place.size.width / 2, place.size.height / 2]
    return [id, { who: place.who, find: place.find, middle: () => place.toWorld(middle, 0.1), celebrate: (spot) => place.celebrate(spot ?? middle) }]
  })),
}
// How far it is to whatever is straight ahead of Clean, up to a bit more than an arm's length.
function roomAhead() {
  const [dx, dz] = [-Math.sin(clean.look.yaw), -Math.cos(clean.look.yaw)]
  const inTheWay = home.blocks?.(clean.body.y) ?? home.colliders
  const { minX, maxX, minZ, maxZ } = home.plan.bounds
  for (let far = 0.2; far < 1; far += 0.05) {
    const [x, z] = [clean.body.x + dx * far, clean.body.z + dz * far]
    if (x < minX || x > maxX || z < minZ || z > maxZ || inTheWay.some((c) => x > c.minX && x < c.maxX && z > c.minZ && z < c.maxZ)) return far
  }
  return 1
}
const haul = createHaul(game, crew, roomAhead)
const sidekick = (game.sidekick = createSidekick(game, {
  crew,
  lookedAt: (ray, reach) => lookedAt(ray, reach),
  loose: (ray, reach) => thingBefore(ray, session.things(), reach),
  inside: (x, z, y) => (home.blocks?.(y) ?? home.colliders).some((c) => x > c.minX && x < c.maxX && z > c.minZ && z < c.maxZ)
    || (home.shut?.() ?? []).some(({ min, max }) => x > min.x - 0.2 && x < max.x + 0.2 && z > min.z - 0.2 && z < max.z + 0.2 && y < max.y && y > min.y - 0.5),
  grab: (thing) => grab(thing),
  friends: () => together.friends.map(({ id }) => together.nameFor(id)),
}))
// What people gave him for later.
const blessing = (game.blessing = createBlessing(game))
// What Cleaner left behind, if he was here.
const aftermath = createAftermath(game, crew, nextLine)
// Who he's turning into, a little at a time.
const flop = (game.flop = createFlop(game, {
  friends: () => together.limp(),
  tell: (what, more) => together.tell(what, more),
  blocks: (y) => [...(home.blocks?.(y) ?? home.colliders), ...(home.shut?.() ?? []).map(({ min, max }) => ({ minX: min.x, maxX: max.x, minZ: min.z, maxZ: max.z, bottom: min.y, top: max.y }))],
}))
const lean = (game.lean = createLean(() => session.path()))
let settled = 0 // seconds he has been here, with nothing else going on
function becoming(dt) {
  lean.update(dt)
  clean.becomes(lean.now, time, world.calm)
  settled = !free() || screen.busy || screen.talking || session.emergency(session.chosen())?.underway ? 0 : settled + dt
  if (settled < 6) return
  settled = 0
  const { side, stage } = session.path()
  if (!stage || !game.firstTime(`becomes ${side} ${stage}`)) return
  sound[side === 'weirdo' ? 'cackle' : 'chime']()
  particles.stars(camera.localToWorld(new THREE.Vector3(0, 0.12, -0.8)), 18, 0.5)
  screen.hint(`${BECOMES[side][stage - 1]}. The big mirror in your room at home shows all of it`, 11)
  save()
}
const highNote = (game.highNote = createHighNote(game, (reach) => {
  const hit = lookedAt(gazeRay(), reach)
  return hit && { id: hit.id, place: home.places[hit.id], at: home.places[hit.id].toWorld(hit.spot) }
}))
// Whether he has a hand and a nose free, and whether there's really nothing else going on.
const able = () => free() && !screen.talking && !clean.visiting && !home.riding && !armful() && !session.carryingBin() && !home.staged?.() && !highNote.busy && !treats.busy
const nose = (game.nose = createNose(game, {
  crew, able: () => able() && !serenade.busy, holding: () => tool,
  idle: () => able() && !serenade.busy && !screen.busy && home.ready() && !session.emergency(session.chosen())?.underway && !home.busy,
  aimed: (ray, reach) => lookedAt(ray, reach),
}))
const serenade = (game.serenade = createSerenade(game, { crew, able: () => able() && !nose.busy }))
const spare = createSpareArm(crew, camera)
const treats = (game.treats = createTreats(game, { crew, holding: () => tool, take: () => choose('rag') }))
// Whatever he has in both his arms: a bin, or something this place gave him. { holding, hug(), press(), release(), leave() }
// job(ray): what E does with it. drag: how much it slows him down, 0 to 1.
const armful = () => (haul.holding ? haul : home.armful?.holding ? home.armful : null)
// Places are built the first time Clean goes there.
const built = {}
let at = '' // the name of the place he's in
let home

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
let wiped = null // { id, spot }: where the tool in use is, in that surface's own coordinates

// What was saved, by name: a room each, and Clean's pockets. Kept here too, for browsers that refuse to remember.
const records = Object.fromEntries([...Object.keys(PLACES), 'pockets'].map((name) => [name, memory.read(name)]))
const messOf = ({ mess }) => (Number.isInteger(mess) && mess >= 0 && mess < 1e6 ? mess : 0) // which mess it is, which also decides what it looks like

// Walks Clean into a place, the way he last left it. through: he came in by the door.
function enter(name, { through = false, pockets } = {}) {
  haul.reset()
  flop.reset()
  jet.reset()
  blessing.stop()
  highNote.stop()
  nose.stop()
  serenade.stop()
  home?.leave?.()
  home?.scene.remove(crew)
  const from = at
  at = name
  home = built[name] ??= PLACES[name](game)
  layout = layOut(home.plan)
  home.scene.add(crew)
  camera.far = home.far ?? 110
  camera.updateProjectionMatrix()
  clean.enter({ bounds: home.plan.bounds, colliders: home.colliders, blocks: home.blocks, ground: home.plan.ground, within: home.within, water: home.water, highest: home.plan.top, at: through ? home.arriveFrom?.(from) ?? home.arrive : home.startsAt?.(records[name]) ?? home.start })
  sound.dive(Boolean(home.water))
  begin({ mess: messOf(records[name]), saved: records[name].room, pockets })
  together.entered(session, name)
  sidekick.entered()
  settled = 0
  lean.jump()
  warmUp()
}
// Draws everything there is in a place, in one tiny dot, so nothing stutters when it's first seen.
function warmUp() {
  home.showAll?.()
  treats.showAll()
  aftermath.showAll()
  clean.showAll()
  jet.showAll()
  const cautious = []
  home.scene.traverse((thing) => {
    if (thing.frustumCulled) cautious.push(thing)
    thing.frustumCulled = false
  })
  renderer.setViewport(0, 0, 1, 1)
  renderer.render(home.scene, camera)
  renderer.setViewport(0, 0, innerWidth, innerHeight)
  for (const thing of cautious) thing.frustumCulled = true
  treats.reset()
  jet.reset()
  home.hideAgain?.()
  aftermath.show(at)
}
let mess = 0
let refresh = () => {} // makes the place look the way the rules say it is
function begin(setup) {
  const { show, ...room } = home.open((mess = setup.mess), setup.pockets)
  refresh = show
  session = createSession({ ...room, problems: PROBLEMS, houses: HOUSES, folks: FOLKS, saved: setup.saved, pockets: setup.pockets })
  show()
  screen.soapBar.set(session.soap())
  promotion = null
  thrown = null
  hosed = 0
  nextWord = 2
  binNews = 0
  wiped = null
  toldToWipe = false
  screen.rank(RANKS[session.rank()])
  screen.golden(session.treasures().includes('golden soap'))
  screen.wise(session.treasures().includes('pearl'))
  screen.holy((clean.light.halo = session.treasures().includes('spare halo')))
  spare.wear(session.treasures().includes('spare arm'))
  screen.longer(session.powers().includes(SECOND_WIND.name))
  if (!session.tools().includes(tool)) choose('rag')
  game.showTools()
}
// Messes this place up again. Clean gets his breath back and clean tools, and keeps everything he earned.
function messUp() {
  haul.reset()
  begin({ mess: mess + 1, saved: home.keeps?.(), pockets: { ...session.pockets(), bar: { ...session.pockets().bar, left: 1 }, carried: {} } })
}
const unfinished = () => (home.toDo?.() ?? Object.keys(home.chores)).filter((id) => session.cleanliness(id) < 1)
// What to suggest next. A full bin is hard to work around, so he goes first.
const nextUp = (left) => {
  const id = left.includes('curb') && session.binFullness() === 1 ? 'curb' : left[0]
  return aftermath.next(id) ?? home.words.next[id]
}

function pickUpWhereWeLeftOff() {
  const { pockets, room } = records
  const lines = pockets.told ?? room.told // older saves kept these with the room
  if (Array.isArray(lines)) for (const line of lines) if (Array.isArray(line) && Number.isInteger(line[1]) && line[1] >= 0) told.set(String(line[0]), line[1])
  sidekick.load(pockets.smidge)
  // Only customers who exist. A damaged save could name anyone.
  if (pockets.jobs && typeof pockets.jobs === 'object') pockets.jobs = Object.fromEntries(Object.entries(pockets.jobs).filter(([id]) => Object.hasOwn(JOBS, id)))
  enter(wakesUpAt(pockets.at, pockets.jobs ?? {}, Object.keys(PLACES)), { pockets })
}
let unsaved = 0 // seconds of play since the last save
const packs = (about) => ({ version: 1, mess, done: Object.keys(home.chores).filter((id) => session.cleanliness(id) === 1), room: session.save(about), ...home.remembers?.() })
function save() {
  unsaved = 0
  if (together.guest) return keepOwn()
  records[at] = packs()
  records.pockets = { version: 1, at, told: [...told], smidge: sidekick.save(), ...session.pockets() }
  memory.write(at, records[at])
  memory.write('pockets', records.pockets)
}
// In somebody else's town, only what's in his own pockets is his to keep.
function keepOwn() {
  const { records: mine } = together.own()
  mine.pockets = { version: 1, ...mine.pockets, ...session.theirs(), told: knowsNow(mine.pockets?.told, told), smidge: sidekick.save() }
  memory.write('pockets', mine.pockets)
}
const untouched = () => at === 'room' && !mess && !session.practice() && !told.size

const page = createSettingsPage({ keys: keyboard, onKeys: () => keys.clear(), keep: () => started && save() })
function describe() {
  screen.novice(!session.knowsStory())
  page.novice(!session.knowsStory())
  if (together.invited && !together.on && !started) return screen.menuWords({ ...INVITED, invited: true, saves: memory.works, fresh: untouched() })
  const rank = `Clean is ${RANKS[session.rank()]}.`
  const more = session.untilPromoted()
  const next = more ? ` ${more} more ${more === 1 ? 'chore' : 'chores'} until a promotion.` : ''
  screen.menuWords({
    saves: memory.works,
    fresh: untouched(),
    ...(untouched() || (isNew() && !started) ? home.words.fresh
      : started ? { title: 'Tea break', blurb: `The dirt will wait. It has nowhere to be. ${rank}${next}`, go: 'Back to work' }
        : { title: 'You came back!', blurb: `${unfinished().length ? home.words.dirty : home.words.spotless} ${rank}${next}`, go: 'Back to work' }),
  })
}

function startOver() {
  if (together.guest) return screen.hint('Go home first. This is somebody else\'s town', 5)
  together.leave()
  const seen = session.knowsStory()
  for (const name of Object.keys(records)) {
    memory.forget(name)
    records[name] = {}
  }
  told.clear()
  sidekick.load(null)
  screen.hush()
  onCall = null
  cash.catchAll()
  owed = wages = 0
  started = false
  enter('room')
  // Nobody has to see the film twice. It's in the menu for whoever wants to.
  if (seen) session.hearStory()
  opening = createOpening()
  lessons = null
  welcome()
}

// --- The story ---------------------------------------------------------------

let show = null // { film, on: 'playing' or 'ending', time, from, opens, back } while there is one. back: he was in the middle of playing
let curtain = 0 // seconds until the suds have opened on the room again
let comesBack = false // and whether he goes on where he was then
let regrabs = false // the mouse got away while he couldn't help it, so the next click takes it back
// Everybody gets the menu. Somebody new gets one that gives nothing away.
const welcome = () => describe()
function roll(about = {}) {
  sound.start()
  show = { on: 'playing', time: 0, opens: 0, back: false, ...about, film: createCinema({ sound, screen, calm, renderer, wobble: () => settings.wobble }) }
  screen.menu(false)
  screen.story(true)
  document.activeElement?.blur()
}
// From the menu.
function watch() {
  if (show || dream || trip || curtain) return // the suds are busy
  roll()
}
// Over, or skipped. Either way he knows it now.
function endStory() {
  if (!show || show.on === 'ending') return
  screen.hush()
  Object.assign(show, { from: show.film.suds, on: 'ending', time: 0 })
  sound.mood('home')
  if (session.knowsStory()) return
  session.hearStory()
  save()
}
function project(dt) {
  const { film } = show
  setDaylight(NOON) // every film is shot by daylight
  if (show.on === 'playing') {
    film.update(dt)
    if (show.opens > 0) screen.trip(Math.max(0, (show.opens -= dt)) / SUDS, DAYDREAM)
    if (film.over) endStory()
  }
  if (together.on) {
    // His friends go on without him.
    session.pass(dt, { paused: true, goesOn: true, waits: together.waits })
    together.pass(dt, { tool, free: false, reach: null })
  }
  if (show?.on !== 'ending') return
  show.time += dt
  const closed = show.from + show.time / 0.35
  screen.trip(Math.min(1, closed), THE_END)
  if (closed < 1 || show.time < 1.7) return
  film.close()
  comesBack = show.back
  show = null
  curtain = SUDS
  if (!comesBack) describe()
}
function reveal(dt) {
  curtain = Math.max(0, curtain - dt)
  screen.trip(curtain / SUDS)
  if (curtain) return
  screen.story(false)
  if (comesBack && document.hasFocus()) {
    comesBack = false
    playing = true
    if (!locked) grabMouse()
    home.wakes?.()
    const left = unfinished()
    return screen.hint(left.length ? nextUp(left) : home.words.allDone, 8)
  }
  if (comesBack) describe()
  comesBack = false
  screen.menu(true)
  screen.ready()
}

// --- Somebody new ------------------------------------------------------------

const SNIFF = 1.1 // seconds with his nose in the rag
let opening = createOpening()
let lessons = null // { where, all }: what he still gets told, at home or at a friend's
let strolled = 0
let patience = 4 // seconds he may read something else before a hint for beginners pushes in
let handy = false // he used his hand just now
let dream = null // seconds since his thoughts wandered off
const isNew = () => !session.knowsStory() && !together.guest && at === 'room'
const shines = () => Object.keys(home.chores).filter((id) => session.cleanliness(id) === 1).length
const tooEarly = () => !together.guest && at === 'room' && !mess && tooSoon({ knows: session.knowsStory(), jobs: Object.keys(session.jobs()).length, done: shines(), practice: session.practice() })
function firstSteps(dt, { walk, wiping }) {
  if (session.knowsStory()) return
  const where = together.guest ? 'away' : 'home'
  if (lessons?.where !== where) lessons = { where, all: createLessons(Object.keys(LESSONS[where]).filter((id) => !told.has(`learned ${id}`))) }
  if (!free()) return
  if (walk.x || walk.z) strolled += dt
  const did = Object.entries({ walk: strolled > 0.8, rub: wiping, hand: handy, wave: together.waving }).filter(([, does]) => does).map(([id]) => id)
  handy = false
  for (const id of did) game.firstTime(`learned ${id}`)
  const says = lessons.all.pass(dt, { did, busy: screen.hinting && (where === 'home' || (patience -= dt) > 0) })
  if (says) patience = 4
  if (says) screen.hint(LESSONS[where][says].replace('NAME', together.friends[0] ? together.nameFor(together.friends[0].id) : 'your friend'), 10)
  if (isNew() && opening.pass(dt, { knows: false, wiping, done: shines(), busy: screen.talking })) daydream()
}
// Friends share their tools, so what he can use changes as they come and go.
let toolbox = ''
const PATTERNS = '<b>Stripes</b>: rag. <b>Checks</b>: spray, then rag. <b>Dots</b>: vacuum. <b>Zigzag</b>: duster. <b>Waves</b>: power washer.'
function sorts() {
  const now = session.tools()
  if (toolbox === (toolbox = now.join())) return
  if (!now.includes(tool)) choose('rag')
  game.showTools()
}
// That rag smells like something. He's off to when it all started.
function daydream() {
  letGo()
  playing = false
  dream = 0
  const nose = new THREE.Vector3()
  clean.reachFor(() => camera.localToWorld(nose.set(0.02, -0.13, -0.3)), SNIFF + SUDS)
  sound.sniff()
  screen.dismissHint()
  together.tell('dreams')
}
function dozesOff(dt) {
  dream += dt
  screen.trip(Math.min(1, Math.max(0, dream - SNIFF) / SUDS), DAYDREAM)
  if (dream < SNIFF + SUDS + 1.9) return
  dream = null
  roll({ back: true, opens: SUDS })
}

// --- The phone, the job's list and getting there ----------------------------

let onCall = null // the job somebody is on the phone about
let ringIn = 0
function answer() {
  if (onCall) return screen.hurry()
  const id = session.answer()
  const job = JOBS[id]
  if (!job) return
  onCall = job
  sound.pickup()
  // Everything was perfect there, and now there's a note on the board.
  const again = session.jobs()[id] === 'done'
  const call = again ? [job.who.callsAgain, job.who.onTheBoard, job.who.callEnds].map((lines) => pick(lines, session.day())) : job.call
  screen.converse(call.map((text) => ({ speaker: job.who, text })), {
    onEnd() {
      onCall = null
      sound.hangup()
      screen.hint(again ? `${job.who.name}'s note hangs on the <b>job board</b>, on the square in town` : `Your first job! ${home.words.wayOut} and press <kbd>E</kbd>`, 12)
    },
  })
  save()
}

// The same for the board on the square, when that's all there is to do.
function boardList() {
  const notes = session.board()
  return {
    title: 'The job board', day: session.day(), sum: notes.length > 1 ? `$${notes[0].pays} each` : `Pays $${notes[0].pays}`, note: 'On the square in town',
    tasks: notes.map(({ house, problem }) => ({ words: JOBS[house].problems.find(({ id }) => id === problem).words, done: false, kind: 'problem' })),
  }
}
// What the sticky note says: the job he's on, until he's paid and gone.
let settling = false // whether they're still talking about the job he just did
function jobList() {
  // The house he's in. Anywhere else, the one that needs him most.
  const jobs = session.jobs()
  const hit = !session.chosen() && !Object.values(jobs).includes('accepted') && session.mischief()?.house
  const needy = jobs[houseOf(at)] ? houseOf(at) : hit || worksFor(session, game.equipped)
  if (!needy && !onCall && session.board().length) return boardList()
  const id = needy ?? Object.keys(jobs).at(-1)
  const state = jobs[id]
  const job = JOBS[id]
  if (!job || onCall) return null
  const here = houseOf(at) === id
  const did = (task) => (here && Object.hasOwn(home.chores, task) ? session.cleanliness(task) === 1 : placesOf(id).some((place) => records[place]?.done?.includes?.(task)))
  const paid = state === 'done'
  if (!screen.talking) settling = false
  if (paid && !wages && !owed && !(here && settling)) {
    // Everything wrong in that house, with the one he picked opened up.
    const problems = session.problems(id)
    const left = problems.filter(({ solved }) => !solved)
    const { party, prize, back, all } = job.perfect ?? {}
    // Something else comes first.
    const extra = aftermath.list(id).filter(({ done }) => !done)
    const partying = here && !left.length && !session.celebrated(id)
    const chasing = here && left.length && extra.length === 1 // that part is out in town
    if (extra.length && !session.chosen() && !partying && !chasing) return aftermath.note(id)
    if (session.perfect(id) && !left.length) {
      const todo = !session.celebrated(id) ? party : session.treasure(id) === 'open' ? prize : null
      if (!todo && !here) return null
      const solved = [job, ...problems.map(({ id: each }) => job.problems.find((problem) => problem.id === each))].map(({ words }) => ({ words, done: true, kind: 'problem' }))
      return { title: job.list, day: session.day(), tasks: [...solved, ...(todo ? [{ words: todo, done: false, kind: 'picked' }] : [])], sum: todo ? 'Pays a surprise' : all, paid: !todo, note: todo ? '' : session.board().length ? 'Somebody left a note on the job board, on the square' : 'If something breaks again, it hangs on the job board' }
    }
    if (left.length) {
      return {
        title: job.list, day: session.day(),
        tasks: [
          { words: job.words, done: true, kind: 'problem' },
          ...extra,
          ...problems.flatMap(({ id: each, solved, chosen, again }) => {
            const { words, tasks } = job.problems.find((problem) => problem.id === each)
            return [{ words: again ? `${words}. ${back}` : words, done: solved, kind: chosen ? 'picked' : 'problem' }, ...(chosen ? tasks.map((task) => ({ words: task.words, done: did(task.id), kind: 'task' })) : [])]
          }),
        ],
        pays: left[0].pays,
        note: left.length > 1 ? `<kbd>Tab</kbd> ${session.chosen() ? 'pick another' : 'pick one'}` : session.chosen() ? '' : '<kbd>Tab</kbd> pick it',
      }
    }
  }
  if (paid && (at !== id || mess || !job.tasks.every((task) => did(task.id)))) return null
  return { title: job.list, pays: job.pays, paid: paid && !wages, tasks: job.tasks.map(({ id: task, words }) => ({ words, done: did(task) })), note: game.equipped(id) ? '' : job.lacking }
}

const SUDS = 0.55 // seconds for the suds to close in, and to open up again
const READING = 1.1 // seconds to read what it says on the suds
let outings = Math.floor(Math.random() * OUTINGS.length)
let trip = null // { to, time, there } while he's on his way
function setOff(to) {
  save()
  treats.putBack()
  stopScrubbing()
  keys.clear()
  sound.door()
  together.goes(to)
  const words = houseOf(at) === to && at !== to ? JOBS[to].inside.out ?? WALKS.out : to === 'town' ? [TOWN, pick(OUTINGS, outings++)] : JOBS[to]?.walk ?? WALKS[to === 'room' && homeOf(session.jobs()) === 'room' ? 'home' : to]
  trip = { to, from: at, time: 0, there: false, words }
}
// A friend's town, or back to his own. pockets(): what he brings, if that isn't simply everything.
function whisk(to, words, pockets) {
  if (show) {
    show.film.close()
    show = null
    screen.story(false)
  }
  treats.putBack()
  stopScrubbing()
  keys.clear()
  sound.start()
  sound.door()
  dream = null
  playing = started = true
  screen.menu(false)
  document.activeElement?.blur()
  if (!locked) grabMouse()
  clean.look.pitch = 0
  trip = { to, from: '', time: 0, there: false, words, pockets }
}
const placeName = (place) => (place === 'town' ? TOWN : JOBS[houseOf(place)]?.place ?? WALKS[place]?.[0].replace(/^The /, 'the ') ?? 'the laundromat')
const together = createTogether({
  game, scene: crew, records, wordsFor: placeName,
  packs: () => packs({ sharp: true }),
  begin: (place) => whisk(place, ['Off to a friend', 'Wipe your feet']),
  home(place, words) {
    const { pockets } = records
    const knows = knowsNow(pockets.told, told)
    told.clear()
    for (const [what, times] of knows) told.set(what, times)
    const theirs = session.theirs()
    whisk(place, ['Home again', words], () => ({ ...pockets, ...theirs }))
  },
  describe: () => !playing && describe(),
  refresh: () => refresh(),
  // How many walls and shut doors there are between him and a spot.
  wallsTo(spot) {
    const far = spot.distanceTo(camera.position)
    earshot.set(camera.position, spot.clone().sub(camera.position).normalize())
    return [...layout.partitions, ...(home.shut?.() ?? [])].filter((area) => earshot.intersectBox(area, wallAt) && wallAt.distanceTo(earshot.origin) < far).length
  },
})
function travel(dt) {
  trip.time += dt
  const { time: gone, there, to, words } = trip
  if (!there) {
    screen.trip(Math.min(1, gone / SUDS), words)
    // One frame of nothing but suds first: building a whole house takes a moment.
    if (gone < SUDS + 0.1 || !together.ready()) return
    cash.catchAll()
    owed = wages = 0
    const pockets = trip.pockets?.() ?? together.pockets(session.theirs()) ?? session.pockets()
    screen.hush()
    screen.dismissHint()
    enter(to, { through: true, pockets })
    save()
    Object.assign(trip, { there: true, time: 0 })
    return
  }
  const left = 1 - Math.max(0, gone - READING) / SUDS
  screen.trip(left, words)
  if (left > 0) return
  const { from } = trip
  trip = null
  sound.door()
  screen.dismissHint()
  if (aftermath.greets(at, from)) return
  if (isNew()) return home.hello()
  if (home.dozes?.()) return tiptoe()
  if (!home.dozes) session.wake(houseOf(at)) // out there, nobody sleeps through him coming in
  home.arrived?.(from)
}
// Picks the next problem on the list.
function nextProblem() {
  // In a house, that's what is wrong there. Anywhere else, it's everybody's.
  const houses = session.jobs()[houseOf(at)] ? [houseOf(at)] : Object.keys(session.jobs())
  const left = houses.filter((house) => !session.stolen(house)).flatMap((house) => session.problems(house)).filter(({ solved }) => !solved)
  if (screen.talking) return
  if (!left.length) return session.board().length ? screen.hint('Nobody is waiting for you. There is something new on the <b>job board</b>, on the square in town', 8) : undefined
  const { id } = left[(left.findIndex(({ chosen }) => chosen) + 1) % left.length]
  if (!session.choose(id)) return home.urgent?.()
  sound.tick()
  home.picked(id)
  save()
}

// --- Bed ---

const DOZING = 1.15 // seconds for his eyes to close, and to open again
const NIGHT = 3.1
const MORNING = 2.2
let dreams = 0
function goToBed() {
  flop.reset()
  save()
  treats.putBack()
  stopScrubbing()
  keys.clear()
  screen.hush()
  screen.dismissHint()
  sound.yawn()
  trip = { night: true, time: 0, there: false, words: ['Good night', ''], waits: together.friends.length > 0 }
  if (trip.waits) together.bed(true)
}
// Somebody else is still up, and he doesn't feel like waiting.
function getUp() {
  together.bed(false)
  trip = null
  screen.trip(0)
  home.woke?.()
}
function sleep(dt) {
  const before = trip.time
  trip.time += dt
  const { time: gone, there } = trip
  clean.look.pitch += (0.75 - clean.look.pitch) * (1 - Math.exp(-2.4 * dt)) * (there ? 0 : 1) // up at the ceiling
  if (!there) {
    screen.trip(Math.min(1, gone / DOZING), trip.words, 'night')
    for (const at of [1.3, 2.5]) if (before < at && gone >= at) sound.snore()
    if (before < 1.7 && gone >= 1.7) trip.words = ['Good night', pick(DREAMS, session.day() + dreams++)]
    if (gone < DOZING + NIGHT) return
    if (trip.waits ? !trip.morning : !session.sleep()) return void (trip.words = WAITING)
    save()
    sound.dawn()
    Object.assign(trip, { there: true, time: 0, words: [`Day ${session.day()}`, session.mischief()?.since === session.day() ? pick(session.mischief().kind === 'steals' ? ROBBED : GLITTERY, session.day()) : pick(MORNINGS, session.day())] })
    clean.look.pitch = 0.75
    home.wake?.()
    return
  }
  const left = 1 - Math.max(0, gone - MORNING) / DOZING
  screen.trip(left, trip.words, 'morning')
  if (gone > MORNING) clean.look.pitch += (0 - clean.look.pitch) * (1 - Math.exp(-3 * dt))
  if (left > 0) return
  trip = null
  home.woke?.()
}
// A friend started something, or finished it.
function changed({ what, by, about: [id] }) {
  if (what === 'answer') return together.answered(by)
  const house = what === 'party' || what === 'note' ? id : PROBLEMS.find((problem) => problem.id === id)?.house ?? houseOf(at)
  if (what === 'party') {
    screen.hint(`Party at <b>${JOBS[house].who.name}</b>'s! That's <b>$${HOUSES[house].bonus}</b> for everybody`, 8)
    sound.finished()
  }
  if (house !== houseOf(at)) return
  if (what === 'begin') sound.fwoomp()
  refresh()
}
// The sun is up again, and he never went to bed.
function sunrise(day) {
  unsaved = 9
  sound.dawn()
  screen.award(`Day ${day}`, 'You stayed up! Hello,')
  home.dawn?.()
}
// The first time it gets really dark, somebody should tell him what a bed is for. And that he doesn't need one.
function firstNight() {
  if (session.clock().phase !== 'night' || !free() || screen.talking || screen.busy || !game.firstTime('first night')) return
  screen.hint('It\'s NIGHT! Everybody is snoring, but every door stays open and every job still counts. Tired of the dark? <b>Vroomhilda</b>, your bed at home, takes you straight to morning', 16)
}
const free = () => playing && !trip // whether Clean can do anything right now
const doorway = new THREE.Vector3()
function doorJob(ray) {
  if (screen.talking) return null
  for (const { box, to: leads } of home.ways ?? [{ box: home.door.box, to: home.leadsTo }]) {
    const to = leads()
    if (!to || !ray.intersectBox(box, doorway) || doorway.distanceTo(ray.origin) > Math.min(2.4, sight(ray) + 0.2)) continue
    return { words: houseOf(to) !== to ? JOBS[houseOf(to)].inside.goIn : houseOf(at) === to ? JOBS[to].inside.goOut : to === 'town' ? 'go out into town' : to === homeOf(session.jobs()) ? 'go home' : to === 'room' ? 'go to the laundromat' : `go into ${JOBS[to]?.place ?? WALKS[to][0]}`, run: () => setOff(to) }
  }
  return null
}
const SQUIRT = 0.17 // seconds between squirts while you hold the trigger

// --- Input ---------------------------------------------------------------

// Taking the mouse can be refused. Then the hand follows the cursor and the screen edges turn you, until the next click.
function grabMouse() {
  regrabs = true
  try {
    renderer.domElement.requestPointerLock?.()?.then?.(() => (regrabs = false), () => {})
  } catch { /* cursor mode still works */ }
}
function play() {
  sound.start()
  playing = started = true
  screen.menu(false)
  document.activeElement?.blur()
  clean.look.pitch = Math.min(clean.look.pitch, 0)
  grabMouse()
  const left = unfinished()
  if (!home.ready()) screen.hint(home.words.meet, 8)
  else if (isNew()) screen.dismissHint() // see firstSteps()
  else if (untouched()) screen.hint('Walk up to the desk, <kbd>hold click</kbd> and rub', 8)
  else if (left.length) screen.hint(nextUp(left), 8)
  else screen.hint(home.words.allDone, 8)
  if (untouched()) home.hello()
}

function letGo() {
  pressed = false
  treats.putBack()
  stopScrubbing()
  keys.clear()
  sound.scrub(0, 0)
  sound.vacuum(false, 0)
  sound.washer(false, 0)
}
function pause() {
  if (!playing) return
  playing = false
  letGo()
  if (document.pointerLockElement) document.exitPointerLock()
  save()
  describe()
  screen.menu(true)
}

function stopScrubbing() {
  resumes = Infinity
  scrub.on = scrub.latched = squirts.on = squirts.owed = false
  home.armful?.release()
}

function choose(next) {
  if (flop.down || clean.visiting || session.carryingBin() || armful() || home.riding) return
  if (next === tool) return other()
  if (!session.tools().includes(next)) return
  tool = next
  stopScrubbing()
  resumes = SWAPS
  emptying = null
  clean.hold(tool)
  screen.tool(tool)
  sound.pop()
}

// He has two of some tools: a normal one, and one there's only one of. The same key again swaps them.
const SWAPPED = { plain: 'Your own, normal one. Nobody will look twice', blessed: 'The BLESSED one. It glows. People notice that', evil: 'Bloody Merry! She is LOUD, and she looks like TROUBLE. People notice that' }
function other() {
  const kind = session.swap(tool)
  if (!kind) return
  stopScrubbing()
  clean.trade()
  game.showTools()
  sound[{ plain: 'pop', blessed: 'chime', evil: 'cackle' }[kind]]()
  screen.hint(SWAPPED[kind], 4)
}

// How far you can see that way before there's a wall or a closed door. Nobody reaches through those.
const wallAt = new THREE.Vector3()
const earshot = new THREE.Ray()
function sight(ray) {
  let far = Infinity
  for (const area of [...layout.partitions, ...(home.shut?.() ?? [])]) if (ray.intersectBox(area, wallAt)) far = Math.min(far, wallAt.distanceTo(ray.origin))
  return far
}

// What you're pointing at: a cleanable surface, or someone in front of it.
function lookedAt(ray, reach) {
  let best = null
  const far = sight(ray)
  for (const [id, place] of Object.entries(home.places)) {
    const spot = ['dust', 'fog'].includes(place.mess) ? place.aim(ray, reach ?? (tool === 'rag' ? 2.6 + spare.further : undefined)) : place.mess === 'grime' ? place.aim(ray, tool === 'washer' ? FAR : 2.6) : place.aim(ray)
    if (!spot) continue
    const along = place.toWorld(spot).distanceTo(ray.origin)
    if (place.patch && layout.furniture.some((solid) => !solid.water && ray.intersectBox(solid, wallAt) && wallAt.distanceTo(ray.origin) < along - 0.2)) continue // there's something in front of it, and it isn't water
    if (along < far && (!best || along < best.along)) best = { id, spot, along }
  }
  return best
}
function someoneBefore(hit, ray) {
  const target = pokeTarget(ray, tool === 'washer' ? FAR : undefined)
  return target && (!hit || target.along < hit.along) ? target : null
}

// Whether this someone would clean the held tool, and it needs it.
const helps = (someone) => Boolean(someone?.thing.cleans?.includes(tool)) && session.fullness(tool) > 0.03 && (tool === 'rag' || session.binFullness() < 1)

// What to do about a full tool. If the bin is full too, that comes first.
const whenFull = (name) => (name === 'rag' && session.pocket()['fresh rag'] ? 'Your rag is FILTHY. Press <kbd>F</kbd> for the sealed clean one in your pocket' : name !== 'rag' && session.binFullness() === 1 ? home.words.binFull : home.words.full[name])

let emptying = null // { into, left } while the vacuum or duster is being emptied
function cleanTool({ thing }) {
  screen.dismissHint()
  if (tool === 'rag' && thing.rinses) {
    // In, out, and as good as new.
    sound.whoosh()
    clean.visit(thing.mouth, true, () => {
      session.washRag()
      session.takeRag()
      thing.take(world, 0.9)
      sound.wash()
      say(thing.who, 'ragCleaned')
    }, 0.8)
  } else if (tool === 'rag') {
    session.washRag()
    sound.whoosh()
    clean.visit(thing.mouth, true, () => {
      thing.take(world, 2.2)
      sound.wash()
      say(thing.who, 'ragCleaned')
      screen.hint(home.words.takeRag, 12)
    })
  } else {
    say(thing.who, `${tool}Cleaned`)
    session.empty(tool)
    emptying = { into: thing, left: 0.85 }
    thing.take(world, 0.95)
    sound.ptooey()
  }
}
// A clean rag off the pile.
function takeRag() {
  session.takeRag()
  choose('rag')
  screen.dismissHint()
  sound.pop()
  clean.visit(home.pile.hand, false, () => {
    home.pile.give(world)
    say(home.pile.who, 'given')
  }, 0.4)
}
// How close he has to be to tip somebody out, and how far away he gets a hint about it.
const TIPS_FROM = 2.3
function curbJob(ray) {
  const { curb, bin } = home
  const away = Math.hypot(clean.body.x - curb.center.x, clean.body.z - curb.center.z)
  const along = curb.center.clone().sub(ray.origin).dot(ray.direction)
  if (away < TIPS_FROM && along > 0 && ray.distanceToPoint(curb.center) < curb.radius + 0.35) return { words: `tip out ${bin.who.name}`, run: haul.tip }
  return { words: `put ${bin.who.name} down`, run: haul.drop }
}

// --- The free hand: grab, throw, and make the bed ---

const cube = ({ minX, maxX, minZ, maxZ, top, bottom = 0, water }) => Object.assign(new THREE.Box3(new THREE.Vector3(minX, bottom, minZ), new THREE.Vector3(maxX, top, maxZ)), { water })
// Where thrown things can come down in this place.
function layOut({ basket, bed, bounds, solids, partitions = [] }) {
  const { x, z, radius, rim } = basket
  return {
    targets: { basket: cube({ minX: x - radius, maxX: x + radius, minZ: z - radius, maxZ: z + radius, top: rim }), ...(bed && { bed: cube(bed) }) },
    walls: cube({ ...bounds, top: bounds.height }),
    furniture: solids.map(cube),
    partitions: partitions.map(cube),
  }
}
let layout
let thrown = null // { id, told } the last thing to leave the hand
let throws = 0

// Where a throw in this direction should come down, and which box it's meant for.
function landing(ray) {
  let best = { at: ray.intersectBox(layout.walls, new THREE.Vector3()) ?? ray.at(2, new THREE.Vector3()), on: null }
  let along = best.at.distanceTo(ray.origin)
  const consider = (area, on) => {
    const at = ray.intersectBox(area, new THREE.Vector3())
    if (!at || at.distanceTo(ray.origin) >= along) return
    along = at.distanceTo(ray.origin)
    best = { at, on }
  }
  for (const [on, area] of Object.entries(layout.targets)) consider(area, on)
  for (const area of [...layout.furniture, ...(home.shut?.() ?? [])]) consider(area, null)
  return best
}

// The loose thing you're pointing at, if it's close enough to grab.
const spot = new THREE.Vector3()
function thingBefore(ray, things, reach = 3) {
  let best = null
  const far = Math.min(reach, sight(ray))
  for (const thing of things) {
    if (thing.state === 'away' || thing.state === 'held') continue
    spot.set(thing.x, thing.y, thing.z)
    const along = spot.clone().sub(ray.origin).dot(ray.direction)
    const miss = ray.distanceToPoint(spot)
    if (along < 0 || along > far || miss > (thing.goes === 'bed' ? 0.3 : 0.24)) continue
    if (!best || miss + along * 0.1 < best.score) best = { thing, score: miss + along * 0.1 }
  }
  return best?.thing ?? null
}

// What the free hand would do here: { words, run }. grabs: the loose thing it would pick up.
function handJob(ray) {
  if (flop.down) return flop.joking ? { words: 'get up', run: flop.stands } : null
  const limp = haul.holding || armful() ? null : flop.before(ray)
  if (limp) return { words: flop.holding ? `dragging ${limp.name}` : `slide ${limp.name}. Hold it to drag`, run: () => flop.grabs(limp) }
  if (haul.holding) return curbJob(ray)
  if (armful()) return armful().job?.(ray) ?? doorJob(ray)
  const id = session.held()
  const things = session.things()
  if (id) {
    const at = landing(ray)
    const { goes } = things.find((thing) => thing.id === id)
    return { words: at.on === goes ? home.words.goes[goes] : throws < 3 ? 'throw' : '', run: () => toss(id, at) }
  }
  const thing = home.ready() ? thingBefore(ray, things) : null
  if (thing) return { words: `grab the ${plainly(thing.id)}`, grabs: thing.id, run: () => grab(thing) }
  const someone = pokeTarget(ray)?.thing
  if (someone && someone === home.pile && session.bare() && !clean.visiting) return { words: 'grab a clean rag', run: takeRag }
  if (someone && someone === home.bin && session.binFullness() === 1 && home.ready()) return { words: `pick up ${home.bin.who.name}`, run: pickUpBin }
  const stain = sidekick.hand(ray)
  if (stain) return stain
  const offer = home.hand(ray, sight(ray))
  const sleeper = offer && home.dozes?.() && home.sleepers.find(({ name }) => offer.words === `talk to ${name}`)
  if (sleeper) return { words: `wake ${sleeper.name}`, run: () => rouse(sleeper) }
  return offer ?? doorJob(ray)
}
function pickUpBin() {
  stopScrubbing()
  emptying = null
  binNews = 0
  haul.lift()
}
let binNews = 0 // seconds the arrow keeps pointing at a bin that just filled up
const plainly = (id) => id.replace(/ \d+$/, '') // nobody grabs "the tissue 3"

// The walls around him right now. In a house, that's the room he's in.
const roomBounds = () => {
  const { bounds, height, rooms, roomAt } = home.plan
  const room = rooms?.[roomAt(clean.body.x, clean.body.z, clean.body.y)]
  if (!room) return bounds
  const { floor = 0, tall = height } = room
  return { ...room, floor, height: floor + tall }
}

function useHand() {
  handy = true
  if (free() && screen.asking) return screen.hurry()
  if (flop.down) return void (free() && flop.stands())
  if (free()) handJob(gazeRay())?.run()
}
function toss(id, { at: where, on }) {
  const bounds = roomBounds()
  const from = clean.freeHandAt
  const inside = (value, low, high) => Math.min(high - 0.12, Math.max(low + 0.12, value))
  session.toss({ from: [inside(from.x, bounds.minX, bounds.maxX), Math.max((bounds.floor ?? 0) + 0.12, from.y), inside(from.z, bounds.minZ, bounds.maxZ)], to: where.toArray() })
  thrown = { id, told: false }
  throws++
  home.tossed?.(on)
  clean.fling()
  sound.whoosh()
}
function grab({ id, goes, x, y, z }) {
  session.grab(id)
  const place = new THREE.Vector3(x, y + 0.12, z)
  clean.reachFor(() => place)
  sound.pop()
  if (!throws && goes === 'basket') screen.hint(`Got it! Look at ${home.words.basket} and press <kbd>E</kbd> to throw`, 7)
}

// Laundry in someone's face gets an opinion. Its own basket and bed don't count.
function checkHits(things) {
  if (!thrown || thrown.told) return
  const thing = things.find((each) => each.id === thrown.id)
  if (thing.state !== 'flying') return
  spot.set(thing.x, thing.y, thing.z)
  const target = (home.targets ?? home.pokeables).find((each) => !each.gone && each.center.distanceTo(spot) < each.radius + 0.06)
  if (!target || home.belongs(thing, target)) return
  thrown.told = true
  target.react(world)
  particles.stars(spot, 6, 0.2)
  say(target.who, 'thrown')
}

// Why the held tool won't work there, or null if it will.
function refusal(id) {
  if (!home.ready()) return 'not yet'
  const { problem } = session.stroke({ surface: id, tool, from: [0, 0], to: [0, 0], dt: 0 })
  return problem === 'sticky' ? null : problem
}

function complain(id) {
  if (!home.ready()) return home.notYet()
  if (refusal(id) === 'emergency') return home.urgent()
  if (tool === 'rag' && session.bare()) return screen.hint(home.words.takeRag, 7)
  const place = home.places[id]
  place.poke()
  say(place.who, reaction(place.who))
  const lacks = session.lacks(id)
  screen.hint(lacks ? `That needs a ${lacks === 'washer' ? 'power washer' : lacks}, and you don't have one YET. Try something else` : home.words.rightTool[id], 6)
  if (tool === 'vacuum') sound.slurp()
  else if (place.mess === 'dust') sound.giggle(place.giggle)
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
  const place = home.places[hit?.id]
  if (place && ['dust', 'fog'].includes(place.mess) && !someone && refusal(hit.id) !== 'emergency') {
    session.stroke({ surface: hit.id, tool: 'spray', from: hit.spot, to: hit.spot, dt: SQUIRT })
    place.show(session.dirtPicture(hit.id))
    const at = place.toWorld(hit.spot, 0.02)
    particles.mist(nozzle, at)
    if (++sprayed % 4 === 0 && !toldToWipe) {
      toldToWipe = true
      screen.hint('Nice and foamy! Press <kbd>1</kbd> and wipe it all away', 6)
    }
    particles.bubbles(at, 2, 0.5)
    if (time - lastSoaking > 9 && !screen.busy) say(place.who, 'sprayed')
    if (time - lastSoaking > 1.2) place.poke()
    lastSoaking = time
    return
  }
  const far = someone ? someone.along * 0.9 : Math.min(hit?.along ?? 2.2, 2.2, sight(ray))
  particles.mist(nozzle, ray.origin.clone().addScaledVector(ray.direction, far))
  if (time - lastSoaking < 1.2) return
  if (someone) {
    someone.thing.react(world)
    say(someone.thing.who, 'sprayed')
  } else if (hit) complain(hit.id)
  if (someone || hit) lastSoaking = time
}

document.addEventListener('pointerlockchange', () => {
  const had = locked
  locked = document.pointerLockElement === renderer.domElement
  if (!had || locked) return
  // Esc gets the mouse back and never arrives as a key.
  if (show?.on === 'playing') return void (document.hasFocus() && endStory())
  pause()
})
addEventListener('blur', () => {
  together.talkKey(false) // or a held key would stay down for good
  if (playing) pause()
})
// Closing the page can happen without warning, so save on the way out as well as every few seconds.
addEventListener('pagehide', () => started && save())
document.addEventListener('visibilitychange', () => document.hidden && started && save())
addEventListener('mousemove', (event) => {
  cursor.x = event.clientX
  cursor.y = event.clientY
  if (screen.wheel.open) return screen.wheel.pull(event.movementX, event.movementY) && sound.tick()
  if (!free() || !locked) return
  // Browsers sometimes report one giant jump; ignore the excess.
  const limit = (value) => Math.max(-180, Math.min(180, value))
  clean.turn(limit(event.movementX) * 0.0021 * settings.speed, limit(event.movementY) * 0.0021 * settings.speed)
})
renderer.domElement.addEventListener('mousedown', (event) => {
  if (show) return show.on === 'playing' && show.film.next()
  if (regrabs && free() && !locked && event.button === 0) grabMouse()
  if (screen.wheel.open) return treats.choose()
  if (event.button === 2) return useHand()
  if (event.button === 0 && screen.replyNow()) return
  if (event.button === 0) [pressed, resumes] = [true, 0]
  if (!free() || event.button !== 0 || emptying || clean.visiting || flop.down) return
  if (home.riding) return home.honk()
  if (haul.holding) return haul.squeeze()
  if (session.carryingBin()) return // he's just going over the edge
  if (armful()) return home.armful.press()
  if (tool === 'spray') {
    squirts.on = squirts.owed = true
    squirts.wait = 0
    return
  }
  if (scrub.latched) return stopScrubbing()
  const ray = gazeRay()
  const hit = lookedAt(ray)
  const someone = someoneBefore(hit, ray)
  const long = ['vacuum', 'duster', 'washer'].includes(tool)
  if (helps(someone)) return cleanTool(someone)
  if (someone?.thing === home.pile && session.bare()) return takeRag()
  if (tool === 'washer') lastSoaking = -9 // whatever he hits first is news
  else if (someone) bother(someone, ray)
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
  pressed = false
  squirts.on = false
  home.armful?.release()
  if (!scrub.on || scrub.latched) return
  if (scrub.useful && performance.now() - scrub.since < 220) scrub.latched = true
  else stopScrubbing()
})
addEventListener('wheel', (event) => {
  if (!free() || performance.now() - lastWheel < (screen.asking || screen.wheel.open ? 130 : 260)) return
  if (screen.wheel.open) {
    lastWheel = performance.now()
    return void (screen.wheel.turn(Math.sign(event.deltaY)) && sound.tick())
  }
  if (screen.asking) screen.replyNext(Math.sign(event.deltaY))
  else if (armful()) return
  lastWheel = performance.now()
  if (screen.asking) return
  const there = session.tools()
  const step = event.deltaY < 0 ? there.length - 1 : 1
  choose(there[(there.indexOf(tool) + step) % there.length])
}, { passive: true })
addEventListener('contextmenu', (event) => event.preventDefault())
addEventListener('keydown', (event) => {
  const code = keyboard.means(event.code)
  if (show?.on === 'playing') return watching(event)
  if (!playing || event.metaKey || event.ctrlKey || event.altKey) return
  if (code === 'Escape') return pause()
  if (event.code === 'Tab') event.preventDefault()
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault()
  if (code === 'KeyM' && !event.repeat) together.talkKey(true)
  if (trip?.waits && !trip.there && code === 'KeyE') return getUp()
  if (event.repeat || trip || !code) return
  keys.add(code)
  if (code === 'Space') {
    const how = flop.down ? flop.hop() : home.riding ? home.leap() : clean.hop()
    if (how) sound[how === 'flap' ? 'flap' : 'boing']()
  }
  if (screen.wheel.open && /^Digit[1-9]$/.test(code)) return screen.wheel.pick(code.at(-1) - 1) && treats.choose()
  if (screen.asking && /^Digit[1-9]$/.test(code)) return screen.reply(code.at(-1) - 1)
  if (/^Digit[1-5]$/.test(code)) {
    if (home.armful?.holding) home.armful.leave()
    choose(TOOLS[code.at(-1) - 1])
  }
  if (code === 'KeyC' && !flop.down) bellySlide()
  if (code === 'KeyL') lieDown()
  if (code === 'KeyE') useHand()
  if (code === 'KeyF') treats.press()
  if (code === 'KeyH' && !home.riding) highNote.use()
  if (code === 'KeyG') serenade.sing()
  if (code === 'KeyT') nose.tickle()
  if (code === 'KeyV' && together.wave()) clean.cheer()
  if (code === 'KeyX') pointOut()
  if (code === 'KeyZ' && free() && !screen.talking) sidekick.call(gazeRay())
  if (code === 'KeyB' && !screen.talking) blessing.use(houseOf(at), JOBS[houseOf(at)]?.place)
  if (code === 'Tab') nextProblem()
  if (code === 'KeyP') screen.talking && !onCall ? screen.hurry() : answer()
  if (code === 'KeyQ' && home.ask) home.ask()
  else if (code === 'KeyQ' && !home.ready()) screen.hint(home.words.meet, 6)
  else if (code === 'KeyQ') {
    const left = unfinished()
    if (left.length) {
      for (const id of left) home.chores[id].find()
      home.seek?.()
      sound.chime()
      screen.hint([...new Set(left.map((id) => home.words.legend[id]))].join(' ') + (settings.plain ? `<br>${PATTERNS}` : ''), settings.plain ? 10 : 6)
    } else screen.hint(home.words.nothing ?? 'Nothing left to find. The whole room is spotless.', 6)
  }
  if (code === 'KeyR' && together.friends.length) screen.hint('Messing it all up again? Not while your friends are cleaning it', 4)
  else if (code === 'KeyR' && !screen.talking && home.mayMess()) {
    stopScrubbing()
    messUp()
    save()
    home.messAgain(mess)
  }
})
// Shows the others where: whatever he's looking at.
function pointOut() {
  const ray = gazeRay()
  const hit = lookedAt(ray, 9)
  const far = Math.min(sight(ray), hit?.along ?? Infinity, landing(ray).at.distanceTo(ray.origin), 9)
  if (!together.point(ray.origin.clone().addScaledVector(ray.direction, far - 0.06))) screen.hint('Nobody to show it to. Invite a friend from the menu', 4)
}
function watching(event) {
  const code = keyboard.means(event.code)
  if (code === 'Escape') return endStory()
  const pressing = event.target.closest?.('button') // the Skip button takes its own keys
  if (event.repeat || pressing || event.metaKey || event.ctrlKey || event.altKey) return
  if (!['KeyE', 'Space', 'Enter', 'ArrowRight'].includes(code)) return
  event.preventDefault()
  show.film.next()
}
addEventListener('keyup', (event) => {
  const code = keyboard.means(event.code)
  keys.delete(code)
  if (code === 'KeyM') together.talkKey(false)
  if (code === 'KeyE') flop.release()
  if (code === 'KeyF' && free()) treats.up()
})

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

function pokeTarget(ray, reach = 2.9 + spare.further) {
  let best = null
  const far = Math.min(reach, sight(ray) + 0.25) // people stand right up against walls
  for (const thing of [...home.pokeables, ...sidekick.pokeables]) {
    if (thing.gone) continue
    const center = thing.center
    const along = center.clone().sub(ray.origin).dot(ray.direction)
    if (along < 0 || along > far || ray.distanceToPoint(center) > thing.radius || home.sees?.(thing) === false) continue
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
  if (thing === home.bin && session.binFullness() === 1) {
    say(thing.who, 'full')
    screen.hint(home.words.binFull, 8)
  } else if (thing.who.dirtyRag && tool === 'rag' && !session.bare() && session.fullness('rag') > 0.3) {
    say(thing.who, 'dirtyRag')
    screen.hint(home.words.full.rag, 8)
  } else say(thing.who, tool === 'rag' ? 'poked' : reaction(thing.who))
}

// --- The belly-slide ---

let slid = {} // where he was on every floor he's sliding over
// For no reason at all.
function lieDown() {
  if (!free() || screen.talking) return
  if (flop.down) return void flop.stands()
  if (home.riding || home.water || clean.visiting || session.carryingBin() || !clean.grounded || home.staged?.()) return
  fetchPhysics().then(() => free() && !flop.down && flop.lie())
}
function bellySlide() {
  if (home.water || !session.powers().includes(FLOUNDER_FRIENDSHIP.power.name) || armful() || session.carryingBin()) return
  if (!clean.slide()) return clean.sliding || screen.hint('For a belly-slide, run first: hold <kbd>Shift</kbd> and then press <kbd>C</kbd>', 5)
  stopScrubbing()
  slid = {}
  sound.squeaky()
  sound.whee(0.9)
}
// Whatever is under his belly comes along with it.
function swab(dt) {
  const now = {}
  for (const [id, place] of Object.entries(home.places)) {
    const spot = place.under?.(clean.body)
    if (!spot) continue
    now[id] = spot
    if (!slid[id] || !home.ready() || !session.slide({ surface: id, from: slid[id], to: spot })) continue
    place.show(session.dirtPicture(id))
    particles.dust(place.toWorld(spot, 0.05), new THREE.Vector3(), 2)
  }
  slid = now
  if (Math.random() < dt * 55) particles.bubbles(nearby.copy(clean.body).setY(clean.body.y + 0.1), 2, 0.7)
}
const nearby = new THREE.Vector3()

// --- The power washer ---

const water = { to: new THREE.Vector3(), normal: new THREE.Vector3(), hits: false, someone: null }
const UP = new THREE.Vector3(0, 1, 0)
// Which way a box faces, at a spot on the outside of it.
function facing({ min, max }, at, out) {
  let near = Infinity
  for (const axis of ['x', 'y', 'z']) {
    for (const [side, wall] of [[-1, min], [1, max]]) {
      const off = Math.abs(at[axis] - wall[axis])
      if (off >= near) continue
      near = off
      out.set(0, 0, 0)[axis] = side
    }
  }
  return out
}
// Where the water would go: onto the mess, onto somebody, or onto whatever is behind that.
function hose(ray, hit, someone, spot) {
  water.someone = someone
  water.hits = true
  if (hit && !someone) {
    const place = home.places[hit.id]
    water.to.copy(place.toWorld(spot ?? hit.spot, 0.01))
    water.normal.copy(place.normal?.(hit.spot) ?? UP)
    return
  }
  if (someone) {
    water.to.copy(ray.origin).addScaledVector(ray.direction, someone.along * 0.92)
    water.normal.copy(ray.direction).negate()
    return
  }
  let far = FAR + 1.6
  water.hits = false
  for (const area of [...layout.partitions, ...layout.furniture, ...(home.shut?.() ?? [])]) {
    if (!ray.intersectBox(area, wallAt)) continue
    const along = wallAt.distanceTo(ray.origin)
    if (along >= far) continue
    far = along
    water.hits = true
    facing(area, wallAt, water.normal)
  }
  // The floor, whatever shape that has.
  const { ground } = home.plan
  for (let along = 0.4; along < far; along += 0.15) {
    water.to.copy(ray.origin).addScaledVector(ray.direction, along)
    if (water.to.y > (ground?.(water.to.x, water.to.z, clean.body.y) ?? 0)) continue
    const over = ray.direction.y < -0.02 ? ((ground?.(water.to.x, water.to.z, clean.body.y) ?? 0) - water.to.y) / -ray.direction.y : 0
    far = Math.max(0.3, along - over)
    water.hits = true
    water.normal.copy(UP)
    break
  }
  water.to.copy(ray.origin).addScaledVector(ray.direction, far)
}
const overhead = (place) => place.normal?.([0, 0]).y < -0.5
// Whoever makes the water: she's on his back if he took her out, and can't keep quiet either.
const waterer = () => (session.kind('washer') === 'evil' ? MERRY : PIERRE)
// Pierre can't keep quiet while he's working.
let hosed = 0 // seconds of it
let nextWord = 2 // and when he has something to say again
function pierreWorks(dt) {
  hosed += dt
  if (hosed < nextWord || screen.busy) return
  say(waterer(), nextWord < 3 ? 'start' : 'working', false)
  nextWord = hosed + 12 + Math.random() * 10
}
// Whoever gets wet has something to say about it.
let soaked = null // who complained last, and when
function soak(dt, hit) {
  const { someone } = water
  home.hosed?.(water.to, dt)
  if (time - lastSoaking < 1.2) return
  if (someone) {
    someone.thing.react(world)
    if (soaked?.thing !== someone.thing || time - soaked.at > 7) { // squirming, they can do all day
      say(someone.thing.who, someone.thing === home.bin && session.binFullness() === 1 ? 'full' : reaction(someone.thing.who))
      soaked = { thing: someone.thing, at: time }
    }
    sound.sploort()
  } else if (hit && refusal(hit.id)) complain(hit.id)
  else return
  lastSoaking = time
}

// Under water, a long tool just floats along in front of him, until it bumps into something.
function floats(ray) {
  const at = camera.position.clone().addScaledVector(ray.direction, 0.5)
  const step = ray.direction.clone().multiplyScalar(0.07)
  for (let i = 0; i < 12; i++) {
    at.add(step)
    if (!layout.furniture.some((solid) => solid.containsPoint(at))) continue
    at.sub(step)
    break
  }
  return at.addScaledVector(nearby.set(Math.cos(clean.look.yaw), 0, -Math.sin(clean.look.yaw)), 0.16).setY(at.y - 0.16)
}
// Where the end of a long tool goes when it isn't cleaning.
function restingReach(ray, hit, fits) {
  const inTheWay = home.blocks?.(clean.body.y) ?? home.colliders
  const bounds = tool === 'vacuum' ? home.plan.bounds : roomBounds() // the vacuum rolls through doorways, and bumps into walls by itself
  const inRoom = (at) => at.set(
    Math.min(bounds.maxX - 0.1, Math.max(bounds.minX + 0.1, at.x)),
    Math.min(bounds.height - 0.06, Math.max((bounds.floor ?? 0) + 0.01, at.y)),
    Math.min(bounds.maxZ - 0.1, Math.max(bounds.minZ + 0.1, at.z)),
  )
  if (fits) return { at: home.places[hit.id].toWorld(hit.spot, tool === 'duster' ? 0.24 : 0), grounded: true, above: overhead(home.places[hit.id]) }
  const someone = scrub.on && someoneBefore(hit, ray)
  if (someone) return { at: inRoom(ray.origin.clone().addScaledVector(ray.direction, someone.along * 0.85)), grounded: false }
  if (scrub.on && hit && home.places[hit.id].mess !== 'cobwebs' && home.places[hit.id].mess !== 'crumbs') return { at: home.places[hit.id].toWorld(hit.spot, 0.06), grounded: false }
  const ahead = new THREE.Vector3(-Math.sin(clean.look.yaw), 0, -Math.cos(clean.look.yaw))
  if (home.water && tool !== 'duster') return { at: inRoom(floats(ray)), grounded: false }
  if (tool === 'duster') {
    const at = camera.position.clone().addScaledVector(ray.direction, 1.05).addScaledVector(new THREE.Vector3(-ahead.z, 0, ahead.x), 0.34)
    at.y += 0.27
    return { at: inRoom(at), grounded: false }
  }
  // The vacuum rolls along the floor and stops at furniture.
  const down = ray.direction.y < -0.02 ? (clean.body.y + 0.02 - ray.origin.y) / ray.direction.y : 9
  const far = Math.min(1.9, Math.max(0.75, down < 9 ? down * Math.hypot(ray.direction.x, ray.direction.z) : 1.4))
  const at = clean.body.clone()
  for (let step = 0; step < 24; step++) {
    const next = at.clone().addScaledVector(ahead, far / 24)
    if (inTheWay.some((c) => next.x > c.minX - 0.1 && next.x < c.maxX + 0.1 && next.z > c.minZ - 0.1 && next.z < c.maxZ + 0.1)) break
    at.copy(next)
  }
  at.y = (home.plan.ground?.(at.x, at.z, clean.body.y) ?? 0) + 0.01 // it rolls up and down stairs, too
  return { at: inRoom(at), grounded: true }
}

// --- What his soap has to say ---

const WORRIES = [['hungry', 0.4], ['dirty', 0.5], ['cold', 0.25], ['bruised', 0.15]] // from when on it shows on his face
const NEEDS = { hungry: 'snack time?', dirty: 'rinse?', cold: 'brrr!', bruised: 'ouch!', loaded: 'heavy!' }
function bothers(of) {
  const { who, sound: noise, first, short } = TROUBLES[of]
  sound[noise]()
  const news = game.firstTime(`bothered by ${of}`)
  const helps = of === 'hungry' && session.fits(tool) ? '. Press <kbd>F</kbd> to eat something from your pocket' : ''
  screen.hint((news ? first : short) + helps, news ? 13 : 6)
  if (!screen.talking && (news || !screen.busy)) screen.say(who, news ? who.lines[0] : pick(who.lines, session.day() + Math.floor(time)), false)
}
// He hits something, or the ground.
function hurts(much) {
  if (!session.bruise(much)) return
  screen.soapBar.bump(6)
  sound.bonk()
  particles.stars(camera.localToWorld(new THREE.Vector3(0, 0.05, -0.8)), 14, 0.7)
}
game.hurts = hurts

// --- A button that stays down ---

const ADMIRES = 0.7 // seconds to look at something that's finished before he starts on the next
const SWAPS = 0.25 // and to get another tool out
let pressed = false
let resumes = 0 // seconds until he may go on by himself
function resumable(hit, fits, ray) {
  if (emptying || clean.visiting || home.riding || armful() || session.carryingBin() || screen.wheel.open || screen.asking) return false
  return fits && session.cleanliness(hit.id) < 1 && !someoneBefore(hit, ray)
}

// --- The loop --------------------------------------------------------------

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
let soapBefore = 1
let promotion = null // { rank, wait } a promotion about to be announced
let rubbed = 0 // seconds a beginner has been cleaning the same thing
let fruitless = 0 // seconds of cleaning that cleaned nothing
pickUpWhereWeLeftOff()
welcome()

function tick(dt) {
  const hour = session.clock()
  setDaylight(hour)
  sound.late(hour.phase === 'night')
  time += dt
  const walk = {
    x: free() ? down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') : 0,
    z: free() ? down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp') : 0,
    up: free() && home.water ? down('Space') - down('KeyC') : 0,
    run: !scrub.on && down('ShiftLeft', 'ShiftRight') > 0,
    drag: armful()?.drag, // some things don't want to come along
  }
  if (trip) (trip.night ? sleep : travel)(dt)
  if (free() && !locked && !screen.wheel.open) {
    // Cursor mode: the outer edges of the window turn your head.
    const edge = (value) => Math.sign(value) * Math.max(0, Math.abs(value) - 0.62) ** 1.4
    const pace = dt * settings.speed * (scrub.on ? 0.8 : 6)
    clean.turn(edge((cursor.x / innerWidth) * 2 - 1) * pace, edge((cursor.y / innerHeight) * 2 - 1) * pace * 0.7)
  }
  if (!playing && !started) clean.look.yaw = calm ? 0.1 : Math.sin(time * 0.35) * 0.1
  flop.update(free() || flop.down ? dt : 0, { walk, soap: session.soap().left, calm, free: free() })
  if (flop.down) Object.assign(walk, { x: 0, z: 0, up: 0 })
  const ride = flop.ride() ?? home.ride?.(free() ? dt : 0, { push: -walk.z, turn: walk.x, calm, time }) ?? null

  const ray = gazeRay()
  const hit = free() ? lookedAt(ray) : null
  const fits = Boolean(hit) && tool !== 'spray' && !armful() && !refusal(hit.id)

  // The button is still down, so he carries on as soon as there's something to do. Nobody has to click again for every table.
  if (pressed && free() && !scrub.on && (resumes -= dt) <= 0 && resumable(hit, fits, ray)) {
    scrub.on = scrub.useful = true
    scrub.since = 0
  }
  const weary = session.weariness()
  let wipe = null
  let speed = 0
  if (scrub.on && fits) {
    const { id } = hit
    const place = home.places[id]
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

    if (tool === 'washer') {
      place.splash?.(spot, jet.lands ? 0.36 : 0)
      hose(ray, hit, null, spot)
    }
    if (tool === 'washer' ? jet.lands : clean.contact > 0.5) {
      const was = session.cleanliness(id)
      const wasStuck = stuck
      stuck = session.stroke({ surface: id, tool, from: before, to: spot, dt }).problem === 'sticky'
      if (stuck && !wasStuck && time - lastStuck > 0.9) {
        sound.schlup()
        if (time - lastStuck > 7) {
          say(place.who, 'stuck')
          screen.hint('Too sticky for a dry rag. Press <kbd>2</kbd> and spray it first', 6)
          place.jeer()
          sound.jeer()
        }
        lastStuck = time
      }
      const gained = session.cleanliness(id) - was
      const at = place.toWorld(spot, 0.03)
      if (was < 1 || place.mess === 'crumbs') place.show(session.dirtPicture(id)) // a clean rug still takes new lines
      if (was < 1) {
        place.rub(dx, dy, dt, at)
        // On his first day everybody has advice.
        if (!session.rank() && !stuck && (rubbed += dt) > 4 && !screen.busy && !told.has(`${place.who.name} newbie`)) say(place.who, 'newbie')
        fruitless = gained > 0.00002 ? 0 : fruitless + dt
        if (was > 0.8 && fruitless > 1.6 && !place.endless) {
          screen.hint('So close! Press <kbd>Q</kbd> to find the last bits', 6)
          fruitless = -8 // leave the hint up a while
        } else if (!stuck && time - lastStuck > 6 && fruitless >= 0 && session.fullness(tool) < 1 && time - lastTired > 9) screen.dismissHint()
        const flick = new THREE.Vector3(dx, 0, dy).multiplyScalar(0.35 / Math.max(dt, 0.001)).clampLength(0, 1.6)
        const amount = Math.floor(gained * PUFFS[place.mess] + Math.random())
        if (place.mess === 'cobwebs') {
          particles.fluff(at, flick.multiplyScalar(0.6), amount)
          if (amount && Math.random() < 0.4) particles.dust(at, new THREE.Vector3(), 1)
        } else particles.dust(at, flick, amount)
        if ((place.mess === 'dust' || place.mess === 'fog') && Math.random() < dt * (4 + speed * 5)) particles.bubbles(at, 1, 0.5)
        if (gained && session.kind(tool) === 'blessed' && Math.random() < dt * 16) particles.stars(at, 1, 0.3)
        if (gained < 0.0004 && speed > 0.5 && Math.random() < dt * 9) particles.stars(at, 1, 0.2)
      } else if (Math.random() < speed * dt * 9) particles.stars(at, 1, 0.25)
      if (speed > 0.35) {
        const [hx, hy] = [dx, dy].map((d) => d / (Math.hypot(dx, dy) || 1))
        if (heading.x * hx + heading.y * hy < 0.1) {
          sound.squeak(session.cleanliness(id))
          if (was < 1 && Math.random() < 0.13) {
            if (place.giggle) sound.giggle(place.giggle * (0.95 + Math.random() * 0.25))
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
      normal: place.normal?.(held),
    }
  } else {
    wiped = null
    stuck = false
  }
  const running = free() && scrub.on && tool === 'vacuum'
  const hosing = free() && scrub.on && tool === 'washer'
  if (tool === 'washer') {
    if (!wipe) hose(ray, hit, scrub.on ? someoneBefore(hit, ray) : null)
    if (hosing && jet.lands) soak(dt, hit)
    if (hosing && wipe) pierreWorks(dt)
  }
  // Under water, everything pushes back.
  if (hosing) clean.drift(ray.direction, -2.2 * dt)
  if (running) clean.drift(ray.direction, 0.9 * dt)
  for (const id of session.scrubbed()) home.places[id]?.show(session.dirtPicture(id)) // soap that carries on by itself, or somebody else with a rag
  sound.washer(hosing, jet.lands && water.hits ? 1 : 0)
  sound.vacuum(running, wipe ? Math.min(1, 0.35 + speed * 0.5) : 0)
  if (free() && (squirts.on || squirts.owed) && (squirts.wait -= dt) <= 0) {
    squirts.owed = false
    squirts.wait += SQUIRT
    squirt()
  }
  sound.scrub(wipe && clean.contact > 0.5 ? speed * { rag: 1, vacuum: 0, duster: 0.45, washer: 0 }[tool] : 0, wiped ? session.cleanliness(wiped.id) : 0)

  const crossedOff = []
  let restored = null // whatever Cleaner did, undone
  const news = session.takeEvents()
  const payday = news.some(({ type }) => type === 'paid' || type === 'solved') // the customer has something to say first
  for (const event of news) {
    sidekick.hears(event.type === 'promoted' ? { ...event, name: RANKS[event.rank] } : event)
    if (event.type === 'ringing') {
      screen.hint('Your phone! Press <kbd>P</kbd> to answer', 12)
      ringIn = 0
      continue
    }
    if (event.type === 'missed') {
      screen.hint(JOBS[event.call] && session.missed() === event.call ? 'Too late, they hung up. Press <kbd>P</kbd> whenever you like, and call them back' : 'Too late, they hung up. It was about the <b>job board</b>, on the square', 9)
      sound.hangup()
      continue
    }
    // A friend did that, somewhere else.
    if ((event.type === 'paid' && houseOf(at) !== event.job) || (event.type === 'solved' && houseOf(at) !== PROBLEMS.find(({ id }) => id === event.problem)?.house)) {
      unsaved = 9
      together.elsewhere(event.type, event.amount)
      sound.coin(1)
      continue
    }
    if (event.type === 'solved' || (event.type === 'paid' && event.job === at)) together.brings({ ...event, house: houseOf(at) }, at, packs())
    if (event.type === 'paid') {
      unsaved = 9
      wages = event.amount
      meal = event.gives ?? null
      settling = true
      home.paid()
      continue
    }
    if (event.type === 'calmed') {
      home.calmed()
      continue
    }
    if (home.fight?.(event)) continue
    if (event.type === 'won') {
      unsaved = 9
      home.won(event)
      continue
    }
    if (event.type === 'restored') {
      restored = event
      continue
    }
    if (event.type === 'solved') {
      unsaved = 9
      wages = event.amount
      meal = event.gives ?? null
      settling = true
      home.solved(event.problem)
      continue
    }
    if (event.type === 'tipped' || event.type === 'delivered') {
      home.hears?.(event)
      continue
    }
    if (event.type === 'changed') {
      changed(event)
      continue
    }
    if (event.type === 'new day' || (event.type === 'dawn' && trip?.waits)) {
      if (trip?.waits) trip.morning = true
      continue // his eyes are still closed
    }
    if (event.type === 'dawn') {
      sunrise(event.day)
      continue
    }
    if (event.type === 'perfect') {
      unsaved = 9 // she'll want to say something about it herself
      continue
    }
    if (event.type === 'turned') {
      home.turned(event.problem)
      continue
    }
    if (event.type === 'full') {
      screen.hint(whenFull(event.tool), 12)
      sound.stuffed()
      lastNag = time
      continue
    }
    if (event.type === 'bin full') {
      say(home.bin.who, 'full')
      screen.hint(home.words.binFull, 12)
      binNews = 14
      continue
    }
    if (event.type === 'tired') {
      lastTired = time
      sound.yawn()
      const { hungry } = session.soap()
      if (session.fits(tool)) screen.hint(`Clean is ${hungry > 0.5 ? 'pooped and hungry' : 'pooped'}. Press <kbd>F</kbd> to eat something from your pocket`, 9)
      else if (session.powers().includes(SECOND_WIND.name) && !screen.busy && Math.random() < 0.6) say(SECOND_WIND, 'puffs', false)
      else if (!home.tired()) screen.hint(hungry > 0.5 ? 'Clean is pooped, and too hungry to rest it off. Find him something to <b>eat</b>' : 'Clean is pooped. Stop for a breather, or find him a snack', 9)
      continue
    }
    if (event.type === 'trouble') {
      bothers(event.of)
      continue
    }
    if (event.type === 'splash') {
      const { x, y, z } = session.things().find(({ id }) => id === event.thing)
      sound.sploort()
      particles.bubbles(spot.set(x, y, z), 14, 0.7)
    }
    if (event.type === 'landed') {
      home.landed(event)
      continue
    }
    if (event.type === 'promoted') {
      promotion = { rank: event.rank, wait: 1.3 } // once the cheering dies down
      continue
    }
    const chore = home.chores[event.surface]
    if (event.type === 'said') screen.say(home.voices?.[event.who] ?? chore.who, event.text, session.cleanliness(event.surface) === 1)
    if (event.type === 'finished') {
      unsaved = 9 // worth writing down right away
      chore.celebrate(wiped?.id === event.surface ? wiped.spot : undefined)
      if (chore.who.finished) say(chore.who, 'finished')
      crossedOff.push(event.surface)
      clean.cheer()
      together.cheer()
      sound.finished()
      if (!together.on || !wiped || wiped.id === event.surface) {
        stopScrubbing()
        resumes = ADMIRES
      }
      const left = unfinished()
      for (const party of left.length ? [chore] : home.party?.(event.surface).map((id) => home.chores[id]) ?? Object.values(home.chores)) {
        const at = party.middle()
        particles.stars(at, left.length ? 46 : 30, 1.8)
        particles.bubbles(at, left.length ? 60 : 50, 1.7)
      }
      if (left.length) screen.hint(nextUp(left), 14)
      else if (payday || session.jobs()[at] === 'accepted' || session.chosen()) screen.dismissHint()
      else screen.hint(home.words.allDone, 14)
    }
  }

  if (restored) aftermath.restored(restored)
  else for (const id of crossedOff) home.crossedOff?.(id)

  if (free() && (unsaved += dt) > 5) save()
  const load = haul.holding ? 0.8 : armful()?.weight ?? 0
  session.pass(dt, { paused: !free() || screen.talking, busy: home.staged?.() || tooEarly(), load, goesOn: together.on, waits: together.waits, at: [clean.body.x, clean.body.z], others: together.spots() })
  if (haul.holding && !session.carryingBin()) haul.reset() // a friend was faster
  together.pass(dt, { tool, free: playing, reach: hosing ? jet.lands && water.to : wipe ? wipe.at : null })
  if (home.wet?.() && session.rinse() > 0.03) {
    sound.splash()
    particles.bubbles(nearby.copy(clean.body).setY(clean.body.y + 0.6), 20, 1.1)
    screen.hint('Splash! All that hair is off your soap', 4)
  }
  const things = session.things()
  for (const thing of things) if (thing.by) thing.hand = thing.by === 'smidge' ? sidekick.grip : together.body(thing.by)?.grip
  checkHits(things)
  const job = free() ? handJob(ray) : null

  // A full tool barely cleans, so say so again if you carry on with it.
  const fullness = session.fullness(tool)
  const stuffed = fullness === 1
  if (stuffed && wipe && time - lastNag > 14) {
    screen.hint(whenFull(tool), 7)
    lastNag = time
  }
  for (const name of ['rag', 'vacuum', 'duster']) screen.full(name, session.fullness(name), name === 'rag' && session.bare() ? 'in the wash' : FULL_WORD[name], name === 'rag' && session.bare())
  const helper = home.pokeables.find((thing) => thing.cleans?.includes(tool))
  const someone = free() ? someoneBefore(hit, ray) : null
  screen.offer(scrub.on ? '' : helps(someone) && !session.held() && !armful() && !clean.visiting ? `Click to ${someone.thing.rinses && tool === 'rag' ? 'rinse the rag' : CLEAN_IT[tool]}` : job?.words ? `<kbd>E</kbd> ${job.words}` : '')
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
  const soap = session.soap()
  const recovering = soap.left > soapBefore
  soapBefore = soap.left
  const eating = home.eating || treats.eating
  const worst = soap.loaded > 0.02 ? 'loaded' : WORRIES.filter(([of, from]) => soap[of] > from).sort((a, b) => soap[b[0]] - soap[a[0]])[0]?.[0]
  screen.soap(dt, soap, {
    mood: eating ? 'eating' : recovering && soap.left < soap.most - 0.01 ? 'resting' : worst ?? (weary > 0 ? 'tired' : 'fine'),
    needs: eating ? '' : weary > 0 || soap.loaded > 0.02 ? NEEDS[worst] ?? (recovering ? '' : 'breather?') : '',
    holds: eating,
  })
  if (weary > 0.2 && wipe && Math.random() < dt * 2.5) particles.bubbles(camera.localToWorld(new THREE.Vector3((Math.random() - 0.5) * 0.7, 0.24, -0.6)), 1, 0.3) // sweat, but soapy

  // Whoever is still dirty gets chatty if you just stand there.
  const dirty = unfinished()
  quiet = free() && !wipe && !screen.busy && dirty.length ? quiet + dt : 0
  if (quiet > (waits ? 16 : 7)) {
    const { who } = home.chores[pick(dirty, waits++)]
    if (!home.ready()) home.nag()
    else if (!home.mutter?.(who)) say(home.earshot?.(who) ?? who, 'waiting')
    quiet = 0
  }

  const mouth = screen.update(dt)
  stirs(mouth)
  clean.update(dt, {
    walk, ride, wipe: hosing ? null : wipe, scrubbing: speed > 0.2, calm,
    hosing, buddy: mouth.speaker?.name === waterer().name && session.tools().includes('washer') ? mouth.open : null,
    aimAt: tool === 'washer' ? water.to : tool === 'spray' && free() ? (hit ? home.places[hit.id].toWorld(hit.spot) : ray.origin.clone().addScaledVector(ray.direction, 2.2)) : null,
    reach: wipe ? { at: wipe.at, grounded: true, above: wipe.normal?.y < -0.5 }
      : emptying ? { at: emptying.into.mouth.clone().setY(emptying.into.mouth.y + 0.3 + (calm ? 0 : 0.05 * Math.sin(time * 38))), grounded: false }
        : restingReach(ray, hit, fits),
    running: running || Boolean(emptying && tool === 'vacuum'),
    full: fullness,
    carry: Boolean(session.held() || home.holding),
    weary,
    wobble: settings.wobble,
    bare: session.bare(),
    hug: () => flop.hug() ?? armful()?.hug(),
    sways: flop.unsteady(soap.left),
    show: Boolean(home.showing),
    onStep() {
      if (!home.wet?.()) return sound.footstep()
      sound.drip()
      particles.bubbles(spot.copy(clean.body).setY(clean.body.y + 0.3), 4, 0.5)
    },
    onLand: (fell, going) => {
      if (home.falls?.(fell, keys.has('Space'))) return
      sound.thud(0.22)
      if (!calm) home.jolt()
      if (clean.light.on) return
      const bruise = flop.falls(fell, going)
      if (bruise) hurts(bruise)
    },
    onHop: () => sound.boing(),
    // On his belly, into something.
    onBump() {
      hurts(0.16)
      sound.thud(0.5)
      sound.boing()
      particles.stars(camera.localToWorld(new THREE.Vector3(0, -0.1, -0.7)), 12, 0.6)
      if (!calm) home.jolt()
    },
  })
  if (clean.sliding) swab(dt)
  jet.update(dt, { on: hosing, from: clean.nozzle(), to: water.to, normal: water.hits ? water.normal : null, calm, broad: session.kind('washer') === 'evil' ? 1.63 : 1 })
  haul.update(dt)
  const fallen = free() && !flop.down ? flop.before(ray) : null
  const rubs = pressed && tool === 'rag' && !session.bare() ? fallen : null
  flop.helps(dt, rubs)
  sidekick.update(dt, { mouth, time, free: free() })
  if (together.on) sorts()
  firstSteps(dt, { walk, wiping: Boolean(wipe) && speed > 0.05 })
  screen.sends(fallen ? rubs ? `Rubbing ${fallen.name}` : `Hold the mouse to rub ${fallen.name} back to life` : free() && !scrub.on && !flop.down ? sidekick.offer(ray, dt, Boolean(wipe) || hosing) : '')
  treats.update(dt, { calm, lookAt: camera.position })
  blessing.update(dt)
  highNote.update(dt)
  nose.update(dt, { calm })
  serenade.update(dt, { calm })
  becoming(dt)
  spare.update(dt, { calm, time, cheers: clean.cheering, busy: Boolean(ride) || Boolean(clean.sliding) || scrub.on })
  camera.getWorldDirection(world.gaze)
  world.lookAt.copy(wipe ? wipe.at : running ? clean.tip : camera.position)
  const nozzle = running && (home.water || clean.tip.y - clean.body.y < 0.3) ? clean.tip : null
  for (const place of Object.values(home.places)) {
    place.talking = mouth.speaker === place.who ? mouth.open : 0
    place.update(dt, { lookAt: world.lookAt, camera, calm, nozzle })
  }
  home.update(dt, { calm, helper, job, lookAt: world.lookAt, mouth, stuffed, things, time, weary })
  together.draw(dt, { camera, calm, mouth })
  binNews = Math.max(0, binNews - dt)
  const over = (someone) => pointAt.copy(someone.center).setY(someone.top)
  const pointing = !free() ? null
    : haul.holding ? over(home.curb)
      : home.pile && session.bare() && tool === 'rag' && !clean.visiting ? over(home.pile)
        : (stuffed && !armful() && !emptying && helper && !helper.gone) ? over(helper)
          : binNews > 0 && home.bin && !home.bin.gone ? over(home.bin)
            : ((weary > 0 || (soap.hungry > 0.5 && !session.fits(tool))) && home.snackSpot()) || home.guide()
  pointer3d.update(dt, pointing && (home.wayTo?.(pointing) ?? pointing), calm, camera.position)
  particles.update(dt, camera)
  cash.update(dt, camera, calm)

  const caller = JOBS[session.phone()]
  if (caller && free() && (ringIn -= dt) <= 0) {
    sound.ring()
    ringIn = 2.1
  }
  const missed = JOBS[session.missed()]
  const line = caller ?? onCall ?? missed
  screen.phone(line ? { name: line.who.name, ringing: Boolean(caller), missed: line === missed && !onCall, talking: Boolean(onCall) && mouth.open > 0 } : null)
  const note = jobList()
  screen.list(note && { ...note, blessed: session.blessed().includes(houseOf(at)) })
  const purse = session.money() || Object.keys(session.jobs()).length ? session.money() - owed - wages : null
  screen.money(purse)
  screen.hour(session.clock())
  firstNight()
  screen.road(purse !== null && letsIn('shop', session.jobs()) ? { far: howFar(purse), left: Math.max(0, CAR - purse) } : null)
  screen.aim(Boolean(hit) || Boolean(free() && pokeTarget(ray)), hit ? session.cleanliness(hit.id) : 0, locked ? undefined : [cursor.x, cursor.y])
  sound.update()
}

let last = performance.now()
renderer.setAnimationLoop((now) => {
  const real = (now - last) / 1000
  last = now
  const dt = Math.min(0.05, Math.max(0.001, real))
  if (show) project(dt)
  else {
    if (curtain) reveal(dt)
    if (dream !== null) dozesOff(dt)
    if (!show) tick(dt)
  }
  if (show) renderer.render(show.film.scene, show.film.camera)
  else renderer.render(home.scene, camera)
  // If this computer struggles, trade a little sharpness for smoothness.
  slow = real > 0.024 && real < 0.2 ? slow + 1 : Math.max(0, slow - 2)
  if (slow > 90 && sharpness > 1) {
    sharpness = Math.max(1, sharpness - 0.4)
    slow = 0
    resize()
  }
})
renderer.domElement.addEventListener('webglcontextlost', () => pause())
// With friends around, everything goes on while he looks at another window.
let since = performance.now()
setInterval(() => {
  const gone = Math.min(2, (performance.now() - since) / 1000)
  since = performance.now()
  if (!document.hidden || !together.on) return
  for (let left = gone; left > 0; left -= 0.05) session.pass(Math.min(left, 0.05), { paused: true, goesOn: true, waits: together.waits })
  together.pass(gone, { tool, free: false, reach: null })
}, 200)
addEventListener('pagehide', () => {
  if (!together.on) return
  save()
  together.crew().leave()
})
screen.ready()

// A test helper that only exists while making the game.
if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  window.testing = {
    clean, lean, particles, choose, squirts, screen, settings, save, renderer, camera, scrub, cursor,
    session: () => session,
    get home() { return home },
    get at() { return at },
    get trip() { return trip },
    get show() { return show },
    get dream() { return dream },
    daydream, watch,
    // Runs the story by hand, the way the screen would.
    play(seconds, fps = 60) {
      for (let i = 0; i < seconds * fps; i++) {
        if (show) project(1 / fps)
        else if (dream !== null) dozesOff(1 / fps)
        else if (curtain) reveal(1 / fps)
      }
    },
    keyboard, memory, records, answer, together, sidekick, flop, setOff, goToBed, cash, haul, treats, jet, water, nose, serenade,
    // What the crosshair is on right now.
    aimed() {
      const ray = gazeRay()
      return { surface: lookedAt(ray)?.id, someone: pokeTarget(ray)?.thing.who.name, offer: handJob(ray)?.words }
    },
    get scene() { return home.scene },
    get places() { return home.places },
    get pokeables() { return home.pokeables },
    run(seconds, fps = 60) {
      for (let i = 0; i < seconds * fps; i++) tick(1 / fps)
      renderer.render(home.scene, camera)
    },
  }
}
