// Mr. Floorunder's place: a job nobody phones about, a driveway full of paint, and somebody flat lying on it.
import * as THREE from 'three'
import { createDaylight } from './daylight.js'
import { createSky } from './sky.js'
import { ANNE, CONNIE, FLOORUNDER, OCTAVIA, OPHELIA, RICKY } from './flounderlines.js'
import { DRIVEWAY, GLASS, PARKING } from './driveway.js'
import { FLOUNDER_HOUSE, OUTSIDE } from './flounderhouse.js'
import { FRONT, createFishTank } from './fishtank.js'
import { JOBS } from './jobs.js'
import { LETTERS } from './talk.js'
import { LOOKS, createLaundry } from './laundry.js'
import { clamp, group, mesh, painting, smooth, toon } from './look.js'
import { createBin } from './bin.js'
import { createFlounder } from './flounder.js'
import { createFlounderYard } from './flounderyard.js'
import { createHousehold } from './folks.js'
import { createNooks, inReach } from './nooks.js'
import { createPatch } from './patch.js'
import { glitterBits } from './starprints.js'
import { createScoot } from './scoot.js'
import { createShowoff } from './showoff.js'
import { createTelling } from './telling.js'
import { createWords } from './townland.js'
import { leadsTo, wantedBy } from './homes.js'
import { melt } from './melt.js'
import { sign } from './sterile.js'
import { sunshine } from './walls.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const JOB = JOBS.floorunder
const UNDERFOOT = { x: 0.25, z: 3.2 } // where he lies the first time, right in the way
const SPOT = { x: (PARKING.minX + PARKING.maxX) / 2, z: (PARKING.minZ + PARKING.maxZ) / 2 + 0.05 }
const TOO_CLOSE = 0.85 // meters between a boot and his face
const FALLS = 0.75 // seconds for tomorrow's paper to come down
const SHOWS_OFF = { x: -3.55, z: 0.9 } // on the grass, where nobody has to walk around him
const HATCH = V(0, 1.22, FRONT + 0.3) // the way in, for anybody who can hold his breath

// Three arrows that chase each other around his lid.
const arrows = () => Array.from({ length: 3 }, (_, i) => {
  const white = toon(0xffffff, { rim: 0.4 })
  const made = group(mesh(new THREE.TorusGeometry(0.13, 0.02, 8, 18, 1.35).rotateX(Math.PI / 2), white), mesh(new THREE.ConeGeometry(0.045, 0.08, 12).rotateX(Math.PI / 2), white, [0.13, 0, 0.01]))
  made.position.set(0, 0.105, 0.22)
  made.rotation.y = (i * Math.PI * 2) / 3
  return made
})
const leaves = () => ({
  leaf: [new THREE.SphereGeometry(0.062, 10, 6).scale(1, 0.14, 0.52).translate(0, 0.012, 0), 40, ({ hue }) => [0xe08a2b, 0xc9502a, 0xf0c03a, 0x8fa53a][hue]],
  twig: [new THREE.CapsuleGeometry(0.009, 0.15, 4, 7).rotateZ(Math.PI / 2).translate(0, 0.012, 0), 14, () => 0x7a5232],
})

// What's in tomorrow's paper, folded open over a face with two big eyes.
function frontPage() {
  const page = new THREE.PlaneGeometry(0.94, 0.74, 34, 26).rotateX(-Math.PI / 2)
  const p = page.attributes.position
  for (let i = 0; i < p.count; i++) {
    const [x, z] = [p.getX(i), p.getZ(i)]
    const nose = [-0.12, 0.12].reduce((most, eye) => Math.max(most, Math.exp(-((((x - eye) / 0.15) ** 2 + ((z + 0.03) / 0.16) ** 2) ** 2))), 0)
    p.setY(i, 0.1 + 0.2 * nose + 0.012 * Math.sin(x * 19 + z * 13))
  }
  page.computeVertexNormals()
  const print = painting(740, 580, (g) => {
    g.fillStyle = '#f7f1de'
    g.fillRect(0, 0, 740, 580)
    g.fillStyle = '#2b1745'
    g.textAlign = 'center'
    const big = (text, y, size) => {
      g.font = `400 ${size}px "Darumadrop One", "Comic Sans MS", sans-serif`
      g.fillText(text, 370, y, 690)
    }
    big('THE DAILY SOAP', 66, 58)
    g.fillRect(24, 82, 692, 6)
    big('FISH HIT BY PAPER', 178, 92)
    big('"NOT AGAIN", SAYS FISH', 236, 48)
    for (let column = 0; column < 4; column++) for (let row = 0; row < 15; row++) if (column !== 1 || row > 8) {
      g.globalAlpha = 0.55
      g.fillRect(28 + column * 174, 268 + row * 20, 156 - ((row * 37 + column * 53) % 60), 9)
      g.globalAlpha = 1
    }
    // A picture of what is happening right now.
    g.fillStyle = '#cbbfe0'
    g.fillRect(202, 264, 156, 160)
    g.fillStyle = '#ffb52e'
    g.beginPath()
    g.ellipse(280, 352, 48, 60, 0, 0, 7)
    g.fill()
    for (const x of [262, 298]) {
      g.fillStyle = '#ffffff'
      g.beginPath()
      g.arc(x, 318, 17, 0, 7)
      g.fill()
      g.fillStyle = '#2b1745'
      g.beginPath()
      g.arc(x, 318, 8, 0, 7)
      g.fill()
    }
  })
  return mesh(page, toon(0xffffff, { map: print, side: THREE.DoubleSide, rim: 0.1, grain: 0.1 }))
}

export function createFloorunderPlace(game) {
  const { clean, particles, screen, sound, say, session, world } = game
  const calm = () => world.calm
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x63cdf2)
  const household = createHousehold(scene)
  const add = (...things) => (scene.add(...things), things[0])
  const words3d = createWords()
  const tank = createFishTank(add, words3d)
  const yard = createFlounderYard(household, add, words3d)
  // Pressed flat against the inside of the window, as soon as anybody can see in.
  for (const { who, look, say: lips, at, root, made } of tank.guests) {
    const center = V(at.x, at.y, FRONT + 0.02)
    household.add({
      who, body: root, center, radius: 0.34, top: at.y + 0.6, look, say: lips,
      onPoke() {
        made.kick = 1
        sound.bloop()
        if (who === ANNE) made.puff()
        if (who === OCTAVIA) made.wave = 2.4
      },
    })
    Object.defineProperty(household.pokeables.at(-1), 'gone', { get: () => session().cleanliness('glass') < 1 })
  }
  melt(scene)
  const sun = sunshine(V(-0.42, -0.8, -0.44).normalize(), { middle: V(0, 0.5, 0), wide: 10, tall: 8 })
  const fill = new THREE.HemisphereLight(0xe8f8ff, 0xb8e0a0, 2.1)
  const heavens = createSky()
  scene.add(fill, sun, sun.target, heavens.root)
  const hour = createDaylight({ sun, fill, air: [scene.background] })
  const nooks = createNooks(game, household.nooks)
  const hatchBox = new THREE.Box3(HATCH.clone().subScalar(0.9), HATCH.clone().addScalar(0.9)).expandByVector(V(0, 0, -0.5))
  const hatchTop = V(0, 2.95, FRONT + 0.7)

  const drive = createPatch({ who: CONNIE, size: DRIVEWAY, at: [DRIVEWAY.x, 0.022, DRIVEWAY.z], faces: 'up', mess: 'grime', bits: { ...leaves(), ...glitterBits() } })
  const glass = createPatch({ who: OPHELIA, size: GLASS, at: [GLASS.x, GLASS.y, FRONT + 0.03], faces: 0, mess: 'grime' })
  drive.onCrumb = game.crumb
  const places = { drive, glass }
  let made = {}
  const soil = (id) => places[id].soil(session().dirtPicture(id), session().ruined(id) ? made.glitter : made[id], session().cleanliness(id) === 1)
  const { bin: binAt } = OUTSIDE
  const ricky = createBin({ who: RICKY, at: [binAt.x, binAt.z], turn: -1.35, paint: 0x2f9be0, trim: 0x1f6fb0, extras: arrows() })
  const papers = createLaundry({ ...FLOUNDER_HOUSE, basket: { ...FLOUNDER_HOUSE.basket, swallows: true } }, game.bounced)
  const binTop = V(binAt.x, FLOUNDER_HOUSE.basket.rim + 0.1, binAt.z)
  scene.add(drive.root, glass.root, ricky.root, papers.root)
  const fish = createFlounder()
  scene.add(fish.root)
  const scoot = createScoot(fish, {
    bounds: { minX: OUTSIDE.minX, maxX: OUTSIDE.maxX, minZ: OUTSIDE.minZ + 0.2, maxZ: OUTSIDE.maxZ }, solids: [...FLOUNDER_HOUSE.furniture, { minX: binAt.x - 0.3, maxX: binAt.x + 0.3, minZ: binAt.z - 0.3, maxZ: binAt.z + 0.3 }],
    onBump: (speed) => speed > 0.6 && (sound.boing(), fish.poke()),
  })
  // Tomorrow's paper. It arrives early.
  const [paperShape, paperPaint] = LOOKS['soggy newspaper']()
  const paper = mesh(paperShape, paperPaint)
  const news = frontPage()
  paper.visible = news.visible = false
  scene.add(paper, news)
  let falling = null // { t, on: 'air', 'face' or 'bin' }
  // Cleaner and his fan club. They come in over the gate, like it says on it.
  const visit = createShowoff(game, {
    curb: { x: -2.4, z: 9.4 },
    path: [[-0.3, 0, OUTSIDE.maxZ + 0.75], [-0.3, 0, OUTSIDE.maxZ - 0.75, 1.05], [-1.75, 0, 4.9], [-2.95, 0, 3.1], [SHOWS_OFF.x, 0, SHOWS_OFF.z]],
    around: [[-3.2, 0, 2.4], [-3.65, 0, -0.6], [-2.95, 0, -1.55]],
    onReminds() {
      fish.poke()
      telling = createTelling(FLOORUNDER.oldDays, (text) => text.length / LETTERS + 0.6)
    },
    onGone: () => say(FLOORUNDER, 'afterwards', false),
  })
  scene.add(visit.root)
  // Once he has a friend, the sign has to go.
  const welcome = mesh(new THREE.PlaneGeometry(1.36, 0.5), toon(0xffffff, { rim: 0, map: sign(680, 250, '#fff3a8', '#d1286a', [['ONE VISITOR', 92], ['bring your own breath', 46]]) }), [0, 2.62, FRONT + 0.085], [0, 0, 0.04], { cast: false })
  welcome.visible = false
  scene.add(welcome)

  const accepted = () => Boolean(session().jobs()[JOB.id])
  const done = () => session().jobs()[JOB.id] === 'done'
  const equipped = () => game.equipped(JOB.id)
  // Whether he needs Clean indoors: a problem, a party or a present.
  const inside = () => done() && wantedBy(session(), JOB.id)
  const ready = accepted
  const line = (text, speaker = FLOORUNDER) => ({ speaker, text })
  const distance = () => Math.hypot(clean.body.x - fish.at.x, clean.body.z - fish.at.z)

  let waited = 0 // seconds that nobody has stepped on him yet
  let blinked = false
  let meeting = false // whether he's on his feet and in the middle of something
  let parked = false // back on his own spot
  let startled = 0 // seconds until he can scream again
  let bored = 6 // seconds until he moves along
  let standing = 0 // seconds he still stands up for a chat
  let slid = 0 // seconds since he was last washed down the driveway
  let whee = 0
  let hinted = 0 // seconds until he comments on his own hiding again
  let settled = true
  let leaving = false
  let seeking = 0
  let telling = null // what he's trying to remind somebody of
  let washing = 0 // seconds since the last water
  let stayed = 0 // seconds he has been here

  // How dirty it is where he'd lie, from 0 to 1.
  function gunk(x, z) {
    const { cols, rows, cells } = session().dirtPicture('drive')
    let sum = 0
    for (const [dx, dz] of [[0, 0], [-0.25, 0], [0.25, 0], [0, -0.3], [0, 0.3]]) {
      const [col, row] = [((x + dx - DRIVEWAY.x) / DRIVEWAY.width + 0.5) * cols, ((z + dz - DRIVEWAY.z) / DRIVEWAY.height + 0.5) * rows].map(Math.floor)
      sum += cells[clamp(row, 0, rows - 1) * cols + clamp(col, 0, cols - 1)]
    }
    return Math.min(1, sum / 5)
  }
  const onDrive = (x, z, edge = 0) => Math.abs(x - DRIVEWAY.x) < DRIVEWAY.width / 2 - edge && Math.abs(z - DRIVEWAY.z) < DRIVEWAY.height / 2 - edge
  const inSpot = ({ x, z }) => Math.hypot(x - SPOT.x, z - SPOT.z) < 0.35
  // Whatever he's lying on is what he looks like.
  const match = () => (parked || (inSpot(fish.at) && gunk(fish.at.x, fish.at.z) < 0.2) ? 'yellow' : !onDrive(fish.at.x, fish.at.z) ? 'lawn' : gunk(fish.at.x, fish.at.z) > 0.3 ? 'grime' : 'driveway')
  function settle(atOnce = false) {
    settled = true
    fish.wear(match(), atOnce)
    bored = 7 + Math.random() * 7
  }
  // Somewhere to lie. He can't resist a bit that has just been washed.
  function hideout() {
    let best = null
    for (let i = 0; i < 26; i++) {
      const lawn = i % 5 === 0
      const side = Math.random() < 0.5 ? -1 : 1
      const [x, z] = lawn ? [side * (2.7 + Math.random() * 0.9), -2 + Math.random() * 6] : [(Math.random() - 0.5) * (DRIVEWAY.width - 1.1), DRIVEWAY.z + (Math.random() - 0.5) * (DRIVEWAY.height - 1.4)]
      const [boots, wet] = [Math.hypot(x - clean.body.x, z - clean.body.z), Math.hypot(x - hosedAt.x, z - hosedAt.z)]
      if (boots < 1.7 || (slid < 3 && wet < 1.4)) continue
      const good = (lawn ? 0.25 : gunk(x, z) < 0.12 ? 1.2 : 0.4) - Math.hypot(x - fish.at.x, z - fish.at.z) * 0.12 + Math.random() * 0.3
      if ((!best || good > best.good) && !(visit.here && Math.hypot(x - SHOWS_OFF.x, z - SHOWS_OFF.z) < 2.2)) best = { x, z, good }
    }
    return best
  }
  const hosedAt = V(99, 0, 99)
  function moveAlong(speed) {
    const next = hideout()
    if (!next) return void (bored = 2)
    settled = false
    fish.wear('himself')
    scoot.go(next.x, next.z, { speed, yaw: Math.random() * 6 })
  }
  function shriek(hard = 0.5) {
    sound.scream(hard)
    fish.scare()
  }
  // A boot came down right next to his face.
  function panic() {
    startled = 8
    settled = false
    shriek(0.4 + Math.random() * 0.3)
    fish.wear('panic', true)
    scoot.jump(0.34, 0, 0.42)
    const away = V(fish.at.x - clean.body.x, 0, fish.at.z - clean.body.z).normalize()
    if (away.lengthSq() < 0.5) away.set(1, 0, 0)
    scoot.push(away.x * 3, away.z * 3)
    if (!screen.busy) say(FLOORUNDER, 'scream', false)
  }

  // The first time. He has been waiting for somebody to step on him all morning.
  function meet() {
    if (meeting || accepted() || screen.talking) return
    meeting = true
    settled = false
    fish.shut = 0
    fish.wear('panic', true)
    screen.dismissHint()
    shriek(1)
    scoot.jump(0.85, 1, 0.8)
    scoot.stand(1)
    // Backwards, so there's room to look at each other.
    const away = V(fish.at.x - clean.body.x, 0, fish.at.z - clean.body.z).normalize()
    const far = Math.max(0, 2 - distance())
    scoot.go(fish.at.x + away.x * far, fish.at.z + away.z * far, { speed: 2.4 })
    particles.dust(V(fish.at.x, 0.1, fish.at.z), V(0, 1.4, 0), 14)
    clean.hop() // anybody would
    const accept = () => {
      session().accept(JOB.id)
      sound.fanfare()
      particles.stars(fish.center.clone(), 18, 0.8)
      game.save()
      return 0.5
    }
    const recover = () => (fish.wear('himself'), 0.05) // his color comes back after the first line
    const steps = FLOORUNDER.meeting.flatMap((step, i) => (step === 'accept' ? [accept] : i === 1 ? [recover, line(step)] : [line(step)]))
    screen.converse([() => 1.1, ...steps, ...(equipped() ? [] : FLOORUNDER.unready.map((text) => line(text)))], {
      onEnd() {
        meeting = false
        startled = 4
        standing = 1.2
        screen.hint(words.next.drive, 14)
        game.save()
      },
    })
  }
  function chat() {
    if (screen.talking) return screen.hurry()
    if (!accepted()) return meet()
    fish.poke()
    fish.wear('himself')
    scoot.stop()
    settled = false
    standing = 5
    say(FLOORUNDER, inside() ? 'inside' : done() ? 'chat' : equipped() ? 'waiting' : 'noWater')
    if (!done() || inside()) screen.hint(whatNow(), 9)
  }
  const next = () => JOB.tasks.find(({ id }) => session().cleanliness(id) < 1)?.id
  const whatNow = () => (inside() ? words.inside : words.next[next()] ?? words.allDone)
  const withWater = (hint) => (equipped() ? hint : words.noWater)
  const words = {
    fresh: { title: "Mr. Floorunder's", blurb: '', go: 'Go in' },
    dirty: 'Somebody is lying on the driveway. Do not ask where.',
    spotless: 'Mr. Floorunder is parked. He has never been happier, or flatter.',
    get rightTool() {
      const water = withWater('Water! Press <kbd>5</kbd>, for Pierre')
      return { drive: water, glass: water }
    },
    noWater: 'This takes a <b>power washer</b>. Sir Plus sells one, for $40. Go out of the gate and follow the pink arrow',
    next: {
      get drive() { return withWater('Press <kbd>5</kbd> for the <b>power washer</b>, hold the button and wash the driveway, strip by strip') },
      get glass() { return withWater('The front window is next. Hose off all that green') },
      laundry: 'Soggy newspapers! Press <kbd>E</kbd> to grab one, then <kbd>E</kbd> to throw it in <b>Ricky Cycle</b>, the blue bin',
    },
    legend: {
      drive: '<b style="color:#4df2ff">Blue</b>: power washer.',
      glass: '<b style="color:#4df2ff">Blue</b>: power washer.',
      laundry: '<b style="color:#ff9d52">Orange</b>: press <kbd>E</kbd>.',
    },
    get pick() { return inside() ? words.inside : 'Everything is done here. For now' },
    inside: 'Something is wrong INSIDE the house. Follow the arrow to the <b>red hatch</b> and press <kbd>E</kbd> to swim in',
    get nothing() { return this.allDone },
    get allDone() { return inside() ? words.inside : 'You can see his spot from SPACE. Follow the arrow to the gate, or press <kbd>R</kbd> to get everything dirty again for fun' },
    full: { rag: 'Your rag is FILTHY. Wash it at the next house', vacuum: 'The vacuum is STUFFED. Empty it at the next house', duster: 'The duster is all cobweb. Shake it out at the next house' },
    takeRag: 'Your rag is still in the wash. There are clean ones in every house',
    goes: { basket: 'toss it in Ricky Cycle' },
    basket: 'Ricky Cycle',
    meet: 'Nobody has asked you to clean this yet. Find out who lives here. Try looking DOWN',
    wayOut: 'Go out of the gate',
  }

  // --- Paying ---
  const acts = {
    // It fits. Of course it fits. He measured himself.
    park() {
      scoot.stand(0)
      const long = Math.hypot(fish.at.x - SPOT.x, fish.at.z - SPOT.z)
      scoot.go(SPOT.x, SPOT.z, {
        speed: Math.max(1.4, long / 1.5), yaw: 0,
        then() {
          parked = true
          settle()
          sound.flop(1)
          sound.chime()
          particles.stars(V(SPOT.x, 0.2, SPOT.z), 26, 0.9)
        },
      })
      return 2.9
    },
    pay: () => (sound.register(), game.payUp(V(fish.at.x, 0.45, fish.at.z))),
    splat() {
      falling = { t: 0, on: 'air' }
      paper.visible = true
      sound.whoosh()
      return FALLS + 1.3
    },
  }
  function paperRoute(dt) {
    if (!falling) return
    const face = V(fish.at.x, 0.2, fish.at.z - 0.24)
    if (falling.on === 'air') {
      falling.t += dt / FALLS
      const t = clamp(falling.t)
      paper.position.set(face.x + (1 - t) * 1.4, face.y + 7 * (1 - t * t), face.z + (1 - t) * 3)
      paper.rotation.set(t * 9, 0.7, t * 3)
      paper.scale.setScalar(1.25)
      if (t < 1) return
      falling.on = 'face'
      paper.visible = false
      news.visible = true
      sound.splat()
      fish.poke()
      fish.wear('panic', true)
      particles.bubbles(face, 14, 0.8)
    } else if (falling.on === 'face') {
      falling.t += dt
      const flutter = calm() ? 0 : Math.exp(-(falling.t - 1) * 3) * Math.sin(falling.t * 30) * 0.12
      news.position.set(face.x, 0.03 + 0.02 * fish.talking, face.z)
      news.rotation.set(flutter, 0.16, 0)
      news.scale.set(1, 1 + flutter * 2, 1)
    } else {
      // He flicks it straight into Ricky. It's the best thing he has ever done.
      const t = clamp((falling.t += dt / 0.8))
      news.position.lerpVectors(face, binTop, t)
      news.position.y += Math.sin(t * Math.PI) * 1.9
      news.rotation.set(t * 11, t * 4, t * 5)
      news.scale.setScalar(1 - 0.55 * smooth(0, 0.5, t) - 0.44 * smooth(0.85, 1, t))
      if (t < 1) return
      falling = null
      news.visible = false
      ricky.swallow()
      sound.swish()
      particles.stars(binTop, 14, 0.5)
      game.add(RICKY, 'swallowed')
    }
  }

  // Everything he does when nobody is talking to him.
  function live(dt) {
    waited += dt
    slid += dt
    startled = Math.max(0, startled - dt)
    hinted = Math.max(0, hinted - dt)
    whee = Math.max(0, whee - dt)
    const near = distance()
    fish.look = fish.up > 0.4 || near < 3 ? world.lookAt : null
    // Until somebody steps on him, all you could notice is a blink.
    if (!accepted() && !meeting) fish.shut = waited % 4.6 > 4.1 ? 0 : 1
    else fish.shut = falling ? fish.shut : settled && !parked && near < 2.6 && !standing ? 0.55 : 0
    if (meeting) return void scoot.face(clean.body)
    if (!accepted()) {
      if (game.free() && near < 1.05 && waited > 0.6) meet()
      if (!blinked && waited > 13 && !screen.talking) {
        blinked = true
        sound.bloop()
        fish.poke()
        screen.hint('Something on the driveway just BLINKED', 8)
      }
      return
    }
    if (standing > 0) {
      scoot.face(clean.body)
      if (!screen.busy || standing > 1) standing -= dt
      scoot.stand(standing > 0)
      if (standing > 0) return
      if (parked) return settle()
    }
    if (parked) {
      // Back to where he belongs, wherever the water took him.
      if (scoot.still && !inSpot(fish.at)) scoot.go(SPOT.x, SPOT.z, { speed: 1.3, yaw: 0, then: () => (settle(), sound.flop(0.6)) })
      return
    }
    if (near < TOO_CLOSE && !startled && fish.up < 0.2 && game.free()) return panic()
    if (!scoot.still) return
    if (visit.crowds(fish.at.x, fish.at.z)) {
      if (!screen.busy) say(FLOORUNDER, 'crowd', false)
      return moveAlong(3)
    }
    if (!settled) return settle()
    if (near < 2.3 && !hinted && !screen.busy && slid > 5 && !visit.here) {
      hinted = 34
      say(FLOORUNDER, 'hiding', false)
    }
    if ((bored -= dt) < 0) moveAlong(1.5)
  }

  household.pokeables.push(ricky, ...visit.pokeables, {
    who: FLOORUNDER, get center() { return fish.center }, radius: 0.5, get top() { return fish.center.y + 0.5 },
    get gone() { return !accepted() || slid < 0.5 },
    react() { fish.poke(); sound.squelch() },
  })
  const target = household.pokeables.at(-1)

  return {
    scene, places, pokeables: household.pokeables, words, ready,
    targets: household.pokeables,
    plan: FLOUNDER_HOUSE,
    colliders: [],
    blocks: (y) => [...FLOUNDER_HOUSE.blocks(y), ricky.collider],
    start: { x: 0, z: 5.5, yaw: 0, pitch: -0.12 },
    arrive: { x: 0, z: 5.5, yaw: 0, pitch: -0.12 },
    // Out of the hatch, or in by the gate.
    arriveFrom: (from) => (from === JOB.inside.place ? { x: 0, z: FRONT + 1.5, yaw: Math.PI, pitch: 0 } : { x: 0, z: 5.5, yaw: 0, pitch: -0.12 }),
    get ways() {
      return [{ box: this.door.box, to: this.leadsTo }, { box: hatchBox, to: () => leadsTo(JOB.id, session().jobs(), 'hatch') }]
    },
    door: { box: new THREE.Box3(V(-1.3, 0, OUTSIDE.maxZ - 0.1), V(1.3, 1.4, OUTSIDE.maxZ + 0.25)), top: V(0, 1.45, OUTSIDE.maxZ - 0.1) },
    chores: {
      ...game.choresFrom(places),
      laundry: { who: RICKY, find: papers.find, middle: () => binTop.clone(), celebrate: () => ricky.swallow() },
    },
    hello() {},
    nag() {},
    leadsTo: () => leadsTo(JOB.id, session().jobs()),
    showAll() {
      drive.showAll()
      glass.showAll()
      welcome.visible = true
      paper.visible = news.visible = true
      visit.showAll()
    },
    hideAgain() {
      visit.reset()
      paper.visible = news.visible = false
      welcome.visible = done()
    },

    open(seed) {
      const { mess, grown, ...setup } = JOB.open(seed)
      made = mess
      return {
        ...setup,
        show() {
          soil('drive')
          soil('glass')
          papers.scatter(session().things())
          ;[waited, blinked, meeting, startled, standing, slid, whee, hinted, leaving, seeking] = [0, false, false, 2, 0, 9, 0, 12, false, 0]
          hosedAt.set(99, 0, 99)
          ;[washing, stayed, telling] = [99, 0, null]
          visit.reset()
          falling = null
          paper.visible = news.visible = false
          parked = done() && session().cleanliness('drive') === 1
          if (parked) scoot.put(SPOT.x, SPOT.z, 0)
          else if (!accepted()) scoot.put(UNDERFOOT.x, UNDERFOOT.z, 0.25)
          else {
            const { x, z } = hideout() ?? { x: 0, z: 0 }
            scoot.put(x, z, Math.random() * 6)
          }
          settle(true)
          welcome.visible = done()
        },
      }
    },
    arrived(from) {
      if (from === JOB.inside.place) {
        particles.bubbles(clean.body.clone().setY(1), 40, 1.1)
        sound.sploort()
        leaving = !inside()
        say(FLOORUNDER, 'sawOut')
        return screen.hint(inside() ? words.inside : 'Phew, AIR! Follow the arrow to the gate', 9)
      }
      if (inside()) return (say(FLOORUNDER, 'inside'), screen.hint(words.inside, 14))
      if (!accepted()) return screen.hint('Hello? There is nobody home. Or IS there? Watch your step', 9)
      say(FLOORUNDER, done() ? 'chat' : equipped() ? 'waiting' : 'noWater')
      if (!done()) screen.hint(whatNow(), 12)
    },
    mayMess() {
      if (done()) return true
      screen.hint('Mr. Floorunder would SCREAM. He does that anyway, but still. Finish his list first', 5)
      return false
    },
    messAgain() {
      sound.jeer()
      say(FLOORUNDER, 'messAgain')
    },
    notYet() {
      if (!screen.talking) screen.hint(words.meet, 7)
    },
    picked: () => screen.hint(words.pick, 6),
    crossedOff(id) {
      screen.add(FLOORUNDER, FLOORUNDER.taskDone[id][0])
      if (id === 'drive') game.add(game.waterer(), 'done')
    },
    paid() {
      meeting = true
      settled = false
      scoot.stop()
      scoot.stand(1)
      fish.wear('himself')
      screen.converse([() => 0.9, ...FLOORUNDER.paying.map((step) => acts[step] ?? line(step))], {
        now: false,
        onEnd() {
          meeting = false
          leaving = true
          welcome.visible = true
          if (falling) falling = { t: 0, on: 'bin' }
          paper.visible = false
          news.visible = Boolean(falling)
          settle()
          sound.boing()
          fish.poke()
          screen.hint(words.allDone, 14)
        },
      })
    },
    // Whoever gets in the way of the water goes with it. He says he hates it.
    hosed(at, dt) {
      hosedAt.copy(at)
      washing = 0
      visit.hosed(at, dt)
      if (!accepted() || meeting || Math.hypot(at.x - fish.at.x, at.z - fish.at.z) > 0.62 || at.y > 0.6) return
      const way = V(fish.at.x - clean.body.x, 0, fish.at.z - clean.body.z).normalize()
      if (slid > 1.5) {
        sound.whee(0.8)
        fish.wear('himself')
      }
      if (standing) scoot.stand(0)
      standing = 0
      scoot.push(way.x * 15 * dt, way.z * 15 * dt)
      ;[slid, settled, startled] = [0, false, Math.max(startled, 3)]
      if (!whee && !screen.busy) {
        whee = 14
        say(FLOORUNDER, 'washed', false)
      }
      if (!calm() && Math.random() < dt * 20) particles.bubbles(fish.center, 1, 0.6)
    },

    // far: how far he can see before there's a wall.
    hand(ray, far) {
      if (screen.talking) return { words: 'go on', run: screen.hurry }
      const nook = nooks.at(ray, far)
      if (nook) return nook
      const hello = visit.hand(ray, far)
      if (hello) return hello
      if (!inReach(ray, target.gone && accepted() ? { center: fish.center, radius: 0 } : { center: fish.center, radius: 0.5 }, Math.min(2.7, far + 0.2))) return null
      return accepted() ? { words: `talk to ${FLOORUNDER.name}`, run: chat } : { words: 'poke the driveway', run: meet }
    },
    belongs: (thing, hit) => hit === ricky,
    tossed: (on) => on === 'basket' && ricky.take(world, 0.8),
    landed() {
      sound.swish()
      particles.stars(binTop, 12, 0.5)
      ricky.swallow()
      say(RICKY, 'swallowed')
    },
    toDo: () => JOB.tasks.map(({ id }) => id),
    tired: () => false,
    eating: false,
    snackSpot: () => null,
    jolt: () => fish.poke(),
    guide() {
      if (screen.talking) return null
      if (!accepted()) return waited > 24 ? V(fish.at.x, 0.75, fish.at.z) : null
      if (inside() && !leaving) return hatchTop
      if (seeking > 0 && next() === 'glass') return V(GLASS.x, GLASS.y + 0.4, FRONT + 0.4)
      if (Math.hypot(clean.body.x, clean.body.z - OUTSIDE.maxZ) < 1.8) leaving = false
      return leaving || (!equipped() && waited > 6) ? this.door.top : null
    },
    seek: () => (seeking = 7),

    update(dt, { calm: still, job, lookAt, mouth, things, time }) {
      sound.mood(visit.mood ?? 'town')
      seeking = Math.max(0, seeking - dt)
      household.talk(mouth.speaker, mouth.open)
      household.update(dt, time, world)
      hour()
      heavens.update(dt, time, { from: world.camera.position, calm: still })
      yard.update(dt, time, { calm: still })
      tank.update(dt, time, { calm: still })
      nooks.update(dt)
      live(dt)
      washing += dt
      // He can't stand it when somebody else is getting noticed.
      if (!visit.here && accepted() && !meeting && !inside() && game.free() && (stayed += dt) > 6) {
        const why = session().showsUp(JOB.id, 'drive')
        if (why) visit.start(why)
      }
      if (telling) {
        const text = telling.next(dt, { heard: mouth.speaker === FLOORUNDER, busy: screen.busy })
        if (text) screen.say(FLOORUNDER, text, false)
        if (telling.over || visit.state !== 'struts') telling = null
        else if (!parked) standing = 2 // this is worth getting up for
      }
      visit.update(dt, { calm: still, mouth, waits: Boolean(telling), working: washing < 1.5 || Boolean(session().held()) })
      scoot.update(dt, { calm: still })
      fish.talking = mouth.speaker === FLOORUNDER ? mouth.open : 0
      fish.update(dt, { calm: still })
      paperRoute(dt)
      ricky.talking = mouth.speaker === RICKY ? mouth.open : 0
      ricky.update(dt, { lookAt, calm: still, hungry: Boolean(session().held()), onMunch: () => sound.munch() })
      papers.update(dt, { things, hand: clean.freeHandAt, yaw: clean.look.yaw, aimed: job?.grabs, bedTop: 99, pileAt: () => 0, calm: still })
    },
    parts: { fish, visit, scoot, tank, household, ricky, papers, drive, glass, meet, get parked() { return parked }, get falling() { return falling } },
  }
}
