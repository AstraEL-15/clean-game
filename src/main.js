// Puts it all together: input, the rules, the room, Clean and the sounds.
import * as THREE from 'three'
import { createSession } from './session.js'
import { DESK, DESKMOND, makeMess } from './content.js'
import { createDesk } from './desk.js'
import { createRoom } from './room.js'
import { createClean } from './clean.js'
import { createParticles } from './particles.js'
import { createSound } from './sound.js'
import { createScreen } from './screen.js'

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const sound = createSound()
const pick = (lines, count) => lines[count % lines.length]

let playing = false
let started = false
let locked = false // the mouse belongs to the game
let mouseSpeed = 1
const cursor = { x: innerWidth / 2, y: innerHeight / 2 }
const keys = new Set()
const scrub = { on: false, latched: false, since: 0 }
const squirts = { on: false, wait: 0 }
let tool = 'rag'

const screen = createScreen({
  onStart: play,
  onSpeed: (value) => (mouseSpeed = value),
  onVolume: (value) => sound.setVolume(value),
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
scene.add(desk.root)
desk.onGermScared = () => sound.eek()
desk.onGermGone = (at) => {
  sound.germPop()
  particles.stars(at, 4, 0.08)
  particles.bubbles(at, 3, 0.5)
}
const particles = createParticles(scene)
const clean = createClean(scene, camera, room.bounds, [...room.colliders, ...desk.colliders])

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
let messes = 0
let wiped = null // where the rag is, in desk coordinates
function newMess() {
  const mess = makeMess(messes++)
  session = createSession({ surfaces: [{ id: 'desk', ...DESK, dirt: mess.dirt, sticky: mess.sticky, lines: DESKMOND.whileCleaning }] })
  desk.soil(session.dirtPicture('desk'), mess)
  wiped = null
  toldToWipe = false
}

const pokeables = [
  ...room.pokeables,
  {
    who: DESKMOND, get center() { return desk.face.center }, radius: desk.face.radius,
    react() {
      desk.poke()
      sound.giggle(300)
    },
  },
]
const pokes = new Map()
const soaked = new Map()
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
  if (messes === 1 && session.cleanliness('desk') === 0) screen.hint('Walk up to him, <kbd>hold click</kbd> and rub', 8)
}

function pause() {
  if (!playing) return
  playing = false
  stopScrubbing()
  keys.clear()
  sound.scrub(0, 0)
  if (document.pointerLockElement) document.exitPointerLock()
  screen.menu(true, true)
}

function stopScrubbing() {
  scrub.on = scrub.latched = squirts.on = false
}

function choose(next) {
  if (next === tool) return
  tool = next
  stopScrubbing()
  clean.hold(tool)
  screen.tool(tool)
  sound.pop()
}

let coldCount = 0
let sprayed = 0
let lastSoaking = -9
function squirt() {
  const ray = gazeRay()
  const spot = desk.aim(ray, 3)
  const nozzle = clean.squirt()
  sound.squirt()
  if (spot) {
    session.stroke({ surface: 'desk', tool: 'spray', from: spot, to: spot, dt: SQUIRT })
    desk.show(session.dirtPicture('desk'))
    const at = desk.toWorld(spot, 0.02)
    particles.mist(nozzle, at)
    if (++sprayed % 4 === 0 && !toldToWipe) {
      toldToWipe = true
      screen.hint('Nice and foamy! Press <kbd>1</kbd> and wipe it all away', 6)
    }
    particles.bubbles(at, 2, 0.5)
    if (time - lastSoaking > 9 && !screen.busy) screen.say(DESKMOND, pick(DESKMOND.sprayed, coldCount++))
    if (time - lastSoaking > 1.2) desk.poke()
    lastSoaking = time
    return
  }
  const target = pokeTarget(ray)
  particles.mist(nozzle, target ? ray.origin.clone().addScaledVector(ray.direction, target.along * 0.9) : ray.origin.clone().addScaledVector(ray.direction, 2.2))
  if (target && time - lastSoaking > 1.2) {
    lastSoaking = time
    const { thing } = target
    const count = soaked.get(thing) ?? 0
    soaked.set(thing, count + 1)
    thing.react(world)
    screen.say(thing.who, pick(thing.who.sprayed, count))
  }
}

document.addEventListener('pointerlockchange', () => {
  const had = locked
  locked = document.pointerLockElement === renderer.domElement
  if (had && !locked) pause()
})
addEventListener('blur', () => playing && pause())
addEventListener('mousemove', (event) => {
  cursor.x = event.clientX
  cursor.y = event.clientY
  if (!playing || !locked) return
  // Browsers sometimes report one giant jump; ignore the excess.
  const limit = (value) => Math.max(-180, Math.min(180, value))
  clean.turn(limit(event.movementX) * 0.0021 * mouseSpeed, limit(event.movementY) * 0.0021 * mouseSpeed)
})
renderer.domElement.addEventListener('mousedown', (event) => {
  if (!playing || event.button !== 0) return
  if (tool === 'spray') {
    squirts.on = true
    squirts.wait = 0
    return
  }
  if (scrub.latched) return stopScrubbing()
  const ray = gazeRay()
  if (desk.aim(ray)) {
    scrub.on = true
    scrub.since = performance.now()
  } else poke(ray)
})
addEventListener('mouseup', () => {
  squirts.on = false
  if (!scrub.on || scrub.latched) return
  if (performance.now() - scrub.since < 220) scrub.latched = true
  else stopScrubbing()
})
addEventListener('wheel', () => {
  if (!playing || performance.now() - lastWheel < 260) return
  lastWheel = performance.now()
  choose(tool === 'rag' ? 'spray' : 'rag')
}, { passive: true })
addEventListener('contextmenu', (event) => event.preventDefault())
addEventListener('keydown', (event) => {
  if (!playing || event.metaKey || event.ctrlKey || event.altKey) return
  if (event.code === 'Escape') return pause()
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault()
  if (event.repeat) return
  keys.add(event.code)
  if (event.code === 'Space' && clean.hop()) sound.boing()
  if (event.code === 'Digit1') choose('rag')
  if (event.code === 'Digit2') choose('spray')
  if (event.code === 'KeyQ') {
    if (session.cleanliness('desk') === 1) screen.hint("Nothing left to find. He's spotless.", 4)
    else {
      desk.find()
      sound.chime()
      screen.hint('<b style="color:#4df2ff">Blue</b> just needs wiping. <b style="color:#ff7db0">Pink</b> is sticky, so spray it first.', 5)
    }
  }
  if (event.code === 'KeyR') {
    stopScrubbing()
    newMess()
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
    const center = thing.center
    const along = center.clone().sub(ray.origin).dot(ray.direction)
    if (along < 0 || along > 2.9 || ray.distanceToPoint(center) > thing.radius) continue
    if (!best || along < best.along) best = { thing, along, center }
  }
  return best
}

function poke(ray) {
  const target = pokeTarget(ray)
  if (!target) return
  const { thing, along } = target
  const count = pokes.get(thing) ?? 0
  pokes.set(thing, count + 1)
  clean.jab()
  sound.pop()
  thing.react(world)
  particles.stars(ray.origin.clone().addScaledVector(ray.direction, along * 0.85), 5, 0.2)
  screen.say(thing.who, pick(thing.who.poked, count))
}

// --- The loop --------------------------------------------------------------

const world = { camera, particles, sound, calm, lookAt: new THREE.Vector3(), gaze: new THREE.Vector3(), session: () => session }
const heading = new THREE.Vector2()
let time = 0
let quiet = 0
let waits = 0
let slow = 0
let stuck = false
let stuckCount = 0
let lastStuck = -9
newMess()

function tick(dt) {
  time += dt
  const walk = {
    x: playing ? down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') : 0,
    z: playing ? down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp') : 0,
  }
  if (playing && !locked) {
    // Cursor mode: the outer edges of the window turn your head.
    const edge = (value) => Math.sign(value) * Math.max(0, Math.abs(value) - 0.62) ** 1.4
    const pace = dt * mouseSpeed * (scrub.on ? 0.8 : 6)
    clean.turn(edge((cursor.x / innerWidth) * 2 - 1) * pace, edge((cursor.y / innerHeight) * 2 - 1) * pace * 0.7)
  }
  if (!playing && !started) clean.look.yaw = calm ? 0.1 : Math.sin(time * 0.35) * 0.1

  const ray = gazeRay()
  const target = playing ? desk.aim(ray) : null
  const cleaning = scrub.on && target && session.cleanliness('desk') < 1
  const buffing = scrub.on && target && !cleaning

  let wipe = null
  let speed = 0
  if (cleaning || buffing) {
    if (!wiped) wiped = [...target]
    const before = [...wiped]
    const follow = 1 - Math.exp(-(stuck ? 5 : 34) * dt) // slime grabs the rag
    wiped[0] += (target[0] - wiped[0]) * follow
    wiped[1] += (target[1] - wiped[1]) * follow
    const dx = wiped[0] - before[0]
    const dy = wiped[1] - before[1]
    speed = Math.hypot(dx, dy) / Math.max(dt, 0.001)

    if (clean.contact > 0.5) {
      if (cleaning) {
        const was = session.cleanliness('desk')
        const wasStuck = stuck
        stuck = session.stroke({ surface: 'desk', tool: 'rag', from: before, to: wiped, dt }).stuck
        if (stuck && !wasStuck && time - lastStuck > 0.9) {
          sound.schlup()
          if (time - lastStuck > 7) {
            screen.say(DESKMOND, pick(DESKMOND.stuck, stuckCount++))
            screen.hint('Too sticky for a dry rag. Press <kbd>2</kbd> and spray it first', 6)
            desk.jeer()
            sound.jeer()
          }
          lastStuck = time
        }
        const gained = session.cleanliness('desk') - was
        desk.show(session.dirtPicture('desk'))
        desk.rub(dx, dy, dt)
        if (!stuck && time - lastStuck > 6) screen.dismissHint()
        const at = desk.toWorld(wiped, 0.03)
        const flick = new THREE.Vector3(dx, 0, dy).multiplyScalar(0.35 / Math.max(dt, 0.001)).clampLength(0, 1.6)
        const amount = gained * 260
        particles.dust(at, flick, Math.floor(amount + Math.random()))
        if (Math.random() < dt * (4 + speed * 5)) particles.bubbles(at, 1, 0.5)
        if (gained < 0.0004 && speed > 0.5 && Math.random() < dt * 9) particles.stars(at, 1, 0.2)
      } else if (Math.random() < speed * dt * 9) particles.stars(desk.toWorld(wiped, 0.03), 1, 0.25)
      if (speed > 0.35) {
        const [hx, hy] = [dx, dy].map((d) => d / (Math.hypot(dx, dy) || 1))
        if (heading.x * hx + heading.y * hy < 0.1) {
          sound.squeak(session.cleanliness('desk'))
          if (cleaning && Math.random() < 0.13) sound.giggle(290 + Math.random() * 80)
        }
        heading.set(hx, hy)
      }
    }
    // A little circling when you hold still, so the hand always looks busy.
    const idle = calm ? 0 : Math.max(0, 1 - speed * 2.5) * 0.02
    const spot = [wiped[0] + Math.cos(time * 19) * idle, wiped[1] + Math.sin(time * 19) * idle]
    wipe = { at: desk.toWorld(spot, 0.05), drag: [dx / Math.max(dt, 0.001) * 0.03, dy / Math.max(dt, 0.001) * 0.03] }
  } else {
    wiped = null
    stuck = false
  }
  if (playing && squirts.on && (squirts.wait -= dt) <= 0) {
    squirts.wait += SQUIRT
    squirt()
  }
  sound.scrub(wipe && clean.contact > 0.5 ? speed : 0, session.cleanliness('desk'))

  for (const event of session.takeEvents()) {
    if (event.type === 'said') screen.say(DESKMOND, event.text, session.cleanliness('desk') === 1)
    if (event.type === 'finished') {
      const at = wiped ?? [DESK.width / 2, DESK.height / 2]
      desk.celebrate(at)
      clean.cheer()
      sound.finished()
      stopScrubbing()
      const middle = desk.toWorld([DESK.width / 2, DESK.height / 2], 0.1)
      particles.stars(middle, 46, 1.8)
      particles.bubbles(middle, 60, 1.7)
      screen.hint('Spotless! Press <kbd>R</kbd> and Cleaner will mess him up again.', 12)
    }
  }

  // Deskmond gets chatty if you just stand there.
  quiet = playing && !wipe && !screen.busy && session.cleanliness('desk') < 1 ? quiet + dt : 0
  if (quiet > (waits ? 16 : 7)) {
    screen.say(DESKMOND, pick(DESKMOND.waiting, waits++))
    quiet = 0
  }

  clean.update(dt, {
    walk, wipe, scrubbing: speed > 0.2, calm,
    aimAt: tool === 'spray' && playing ? (target ? desk.toWorld(target) : ray.origin.clone().addScaledVector(ray.direction, 2.2)) : null,
    onStep: () => sound.footstep(),
    onLand: () => {
      sound.thud(0.22)
      if (!calm) desk.poke()
    },
  })
  camera.getWorldDirection(world.gaze)
  world.lookAt.copy(wipe ? wipe.at : camera.position)
  const mouth = screen.update(dt)
  desk.talking = mouth.speaker === DESKMOND ? mouth.open : 0
  desk.update(dt, { lookAt: world.lookAt, camera, calm })
  room.update(dt, time, world)
  particles.update(dt, camera)
  screen.aim(Boolean(target) || Boolean(playing && pokeTarget(ray)), target ? session.cleanliness('desk') : 0, locked ? undefined : [cursor.x, cursor.y])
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
screen.ready()

// A test helper that only exists while making the game.
if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  window.testing = {
    clean, desk, room, choose, squirts, screen, renderer, scene, camera, scrub, cursor,
    session: () => session,
    run(seconds, fps = 60) {
      for (let i = 0; i < seconds * fps; i++) tick(1 / fps)
      renderer.render(scene, camera)
    },
  }
}
