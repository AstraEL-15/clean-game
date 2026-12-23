// Muckingham on foot: one street, a lot of opinions, and Gee P.S. on Clean's palm, pointing the way.
import * as THREE from 'three'
import { FOUND, GEE_PS } from './geelines.js'
import { EMPTY, LITTERALLY, NEIGHBORS, SOMEBODY } from './townlines.js'
import { FILLERS, PLACES, PLAZA, POND, STANDS, TOWN, TUB, WATER, bounded, createGuide, doorstep, ground, inset, onStreet, standsAt, toSolids } from './townmap.js'
import { FRONTS } from './townfronts.js'
import { CALLS, JOBS } from './jobs.js'
import { createFeelings } from './feelings.js'
import { createGadget } from './geeps.js'
import { createStreetfolk } from './townfolk.js'
import { createHeavens, createLand, createPond, createWords, greenery, trees } from './townland.js'
import { house, laundromat } from './townhouses.js'
import { homeOf, letsIn, nextStop, wantedBy } from './homes.js'
import { group } from './look.js'
import { melt, still } from './melt.js'
import { sunshine } from './walls.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const NAMES = { room: 'The laundromat', family: 'Home' }
const nameOf = (id) => JOBS[id]?.place ?? NAMES[id]
const DOORS = 2.4 // how close he has to be to a door
const AREA = 27 // how far around him things have a shadow
const DAY = { sun: 0xffe2ad, power: 3.9, above: 0xf4fbff, below: 0x9fd98f, fill: 2.05, fog: 0xcfeef2 }
const DUSK = { sun: 0xffa066, power: 3.2, above: 0xe6c4ff, below: 0xb98a9a, fill: 1.95, fog: 0xf5b48c }

// A box around a front door or a gate, for somebody who stands in front of it.
function doorBox({ x, z, y, turn }) {
  const across = Math.abs(Math.cos(turn)) > 0.5
  return new THREE.Box3().setFromCenterAndSize(V(x, y + 0.95, z), V(across ? 1.6 : 0.7, 2.5, across ? 0.7 : 1.6))
}

export function createTownPlace(game) {
  const { clean, particles, screen, sound, say, session, world } = game
  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(DAY.fog, 60, 215)
  const add = (...things) => (scene.add(...things), things[0])
  const fill = add(new THREE.HemisphereLight(DAY.above, DAY.below, DAY.fill))
  const toward = V(-0.52, -0.78, -0.36).normalize()
  const sun = sunshine(toward, { wide: AREA, tall: AREA })
  sun.shadow.normalBias = 0.05
  add(sun, sun.target)

  // --- Everything that never moves ---
  const words3d = createWords()
  const land = createLand(words3d)
  add(land.root)
  const heavens = createHeavens()
  const pond = createPond()
  add(heavens.root, pond.root)
  const homes = [...Object.values(PLACES), ...FILLERS].map(({ lot }) => lot)
  const clear = ({ x, z }, room = 0.35) => !onStreet(x, z) && homes.every(({ minX, maxX, minZ, maxZ }) => x < minX - room || x > maxX + room || z < minZ - room || z > maxZ + room) && Object.values(STANDS).every((each) => Math.hypot(each.x - x, each.z - z) > each.radius + room)
  trees(add)
  greenery(add, land, clear)
  const settle = (part, { x, z, y, turn }) => {
    part.position.set(x, y, z)
    part.rotation.y = turn
    return add(part)
  }
  for (const filler of FILLERS) settle(melt(still(house(filler.kind, filler.tint ?? 0, words3d))), filler)
  const front = laundromat(words3d)
  settle(front.root, PLACES.room)
  const busy = [] // fronts with something going on
  for (const [id, build] of Object.entries(FRONTS)) {
    const place = PLACES[id]
    // How far the lot goes to either side of the gate, for somebody looking at it.
    const along = Math.abs(Math.cos(place.turn)) > 0.5
    const { minX, maxX, minZ, maxZ } = place.lot
    const [low, high] = along ? [place.x - minX, maxX - place.x] : [place.z - minZ, maxZ - place.z]
    const swapped = place.side === 'south' || place.side === 'west'
    const made = build(words3d, { left: swapped ? high : low, right: swapped ? low : high, deep: along ? maxZ - minZ : maxX - minX })
    settle(melt(made.still === false ? made.root : still(made.root)), place)
    for (const fence of made.fences ?? []) settle(fence, place)
    if (made.update) busy.push({ ...made, id })
  }

  // --- Everybody who does ---
  const crowd = group()
  const folk = createStreetfolk(crowd, words3d)
  melt(crowd)
  add(crowd)
  const litterally = folk.pokeables.find(({ id }) => id === 'bin')
  const gadget = createGadget(clean.leftHand)
  const feelings = createFeelings()

  // --- Doors ---
  const jobs = () => session().jobs()
  const knocks = [
    ...Object.entries(PLACES).map(([id, place]) => ({ id, box: doorBox(place), top: V(place.x, place.y + 2.35, place.z) })),
    ...FILLERS.map((place) => ({ who: NEIGHBORS[place.who] ?? SOMEBODY, box: doorBox(place) })),
  ]
  const touched = V()
  const doorAt = (ray) => knocks.find(({ box }) => ray.intersectBox(box, touched) && touched.distanceTo(ray.origin) < DOORS)
  function knock({ id, who }) {
    sound.bell()
    if (who) return say(who, 'ring')
    screen.hint(EMPTY[id], 6)
  }

  // --- Where to ---
  let met = false
  let goal = null
  let guide = null
  let hop = null // where he's pointing: a few steps further on
  let left = null
  let cameFrom = null
  let hello = 0 // seconds until he says where they're going
  let arrived = false
  let quiet = 0 // seconds he keeps his remarks to himself
  let calls = 0 // seconds until the bin asks for help again
  let grass = 0 // seconds in somebody's grass
  let mumbled = 0
  let checked = 0
  let evening = 0
  const door = V()
  const seen = V(999, 0, 999)
  function whereTo() {
    const all = jobs()
    const id = Object.keys(all).at(-1)
    const tired = session().doneForToday() || (homeOf(all) === 'family' && !game.visited('family'))
    return nextStop(all, { tired, wanted: Boolean(id) && wantedBy(session(), id) })
  }
  function setGoal(next) {
    if (next === goal) return
    goal = next
    guide = goal && createGuide(goal)
    arrived = false
    if (goal) door.copy(knocks.find(({ id }) => id === goal).top)
  }
  const plainly = () => (goal ? `${nameOf(goal)}: ${Math.max(1, Math.round(guide.left(clean.body.x, clean.body.z)))} meters. ${met ? 'Follow the pink arrow' : 'Follow the street'}` : `Nobody needs you right now. Have a look around ${TOWN}!`)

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
  const { bin: still3d } = STANDS
  const solids = [...toSolids().filter((solid) => !(solid.minX < still3d.x && solid.maxX > still3d.x && solid.minZ < still3d.z && solid.maxZ > still3d.z)), binBox, duckBox]
  // He stands by the first door Clean ever came out of, and never moved since. Literally.
  function putBin() {
    const id = Object.keys(PLACES).find((each) => each !== 'room' && game.toldBefore(`Litterally by ${each}`))
    const { x, z, turn } = id ? PLACES[id] : {}
    const [bx, bz] = id ? [x + Math.cos(turn) * 2.7 + Math.sin(turn) * 0.75, z - Math.sin(turn) * 2.7 + Math.cos(turn) * 0.75] : [still3d.x, still3d.z]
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
    rightTool: {}, next: {}, legend: {},
    get allDone() { return plainly() },
    full: { rag: 'Your rag is FILTHY. Wash it at the next house', vacuum: 'The vacuum is STUFFED. Empty it at the next house', duster: 'The duster is all cobweb. Shake it out at the next house' },
    takeRag: 'Your rag is still in the wash. There are clean ones in every house',
    goes: {}, basket: 'Litterally',
    wayOut: 'Follow the arrow to the door',
  }
  const plan = { bounds: { minX: -TUB.x, maxX: TUB.x, minZ: -TUB.z, maxZ: TUB.z, height: 60 }, height: 60, solids, partitions: [], basket: { x: STANDS.bin.x, z: STANDS.bin.z, radius: 0.3, rim: 14 }, ground }
  const at = ({ x, z, yaw }) => ({ x, y: ground(x, z), z, yaw, pitch: 0 })

  return {
    scene, places: {}, pokeables: folk.pokeables, words,
    far: 235, // you can see a long way out here
    plan,
    blocks: () => solids,
    within: bounded,
    start: at(doorstep('room')),
    startsAt: (saved) => at(standsAt(saved?.spot) ? { ...saved.spot, yaw: Number.isFinite(saved.spot.yaw) ? saved.spot.yaw : 0 } : doorstep('room')),
    remembers: () => ({ spot: { x: clean.body.x, z: clean.body.z, yaw: clean.look.yaw } }),
    arriveFrom(from) {
      cameFrom = from
      return at(doorstep(PLACES[from] ? from : 'room'))
    },
    ways: knocks.filter(({ id }) => id).map(({ id, box }) => ({ box, to: () => (letsIn(id, jobs()) ? id : null) })),
    chores: {},
    showAll() {
      gadget.root.visible = true
      for (const { faces = [] } of folk.pokeables) faces.forEach((eye) => (eye.visible = true))
    },
    hideAgain: () => (gadget.root.visible = met),
    leave() {
      gadget.root.visible = false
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

    open: () => ({
      room: plan, things: [], surfaces: [], calls: CALLS, cash: [], snacks: [],
      show() {
        met = game.toldBefore('met Gee P.S.')
        if (!met && cameFrom && cameFrom !== 'room' && !game.toldBefore('Litterally by room')) game.firstTime(`Litterally by ${cameFrom}`)
        else if (!met && cameFrom === 'room' && !Object.keys(PLACES).some((id) => game.toldBefore(`Litterally by ${id}`))) game.firstTime('Litterally by room')
        putBin()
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
        seen.set(999, 0, 999)
        evening = session().doneForToday() ? 1 : 0
        paint()
      },
    }),
    arrived() {
      if (!met) screen.hint('Something is beeping. It is coming from that BIN', 9)
      else screen.hint(plainly(), 8)
    },
    tomorrow: () => screen.hint('One problem a day. Go home to bed first. Follow the pink arrow', 7),
    picked() {
      setGoal(whereTo())
      screen.hint(`Good choice. ${plainly()}`, 8)
    },
    tired: () => false,
    eating: false,
    snackSpot: () => null,
    // Q, out here: ask him.
    ask() {
      if (!met) return screen.hint(plainly(), 6)
      say(GEE_PS, feelings.sulking ? 'sulking' : goal ? 'asked' : 'nowhere')
      sound.chime()
      gadget.jump()
      screen.hint(plainly(), 6)
    },
    get showing() { return met && gadget.root.visible },
    // Whether he's standing in the pond.
    wet: () => Math.hypot(clean.body.x - POND.x, clean.body.z - POND.z) < POND.radius + 0.4 && clean.body.y < WATER - 0.02,
    // Points at the door once it's close, and at the bin until somebody looks in it.
    guide() {
      if (screen.talking) return null
      const { x, z } = clean.body
      if (!met && Math.hypot(binSpot.x - x, binSpot.z - z) < 9) return binSpot.clone().setY(litterally.top)
      if (goal && left !== null && left < 13) return door
      return !met && hop ? V(hop.x, ground(hop.x, hop.z) + 1.5, hop.z) : null
    },

    hand(ray) {
      if (screen.talking) return { words: 'go on', run: screen.hurry }
      if (!met && ray.distanceToPoint(litterally.center) < 0.65 && litterally.center.distanceTo(ray.origin) < 2.5) return { words: 'look in the bin', run: dig }
      const there = doorAt(ray)
      if (there && (there.who || !letsIn(there.id, jobs()))) return { words: 'ring the bell', run: () => knock(there) }
      return !there && met && feelings.sulking ? { words: 'say sorry to Gee P.S.', run: apologize } : null
    },

    update(dt, { calm, mouth, time }) {
      const { x, y, z } = clean.body
      const free = game.free()
      sound.mood('town')
      // --- Where to, and how he feels about it ---
      if ((checked -= dt) <= 0) {
        checked = 0.4
        setGoal(whereTo())
        for (const { center, faces = [], big } of folk.pokeables) {
          const near = big || Math.hypot(center.x - x, center.z - z) < 36
          faces.forEach((eye) => (eye.visible = near))
        }
        const late = session().doneForToday() ? 1 : 0
        if (late !== evening) {
          evening = late
          paint()
        }
      }
      left = goal ? guide.left(x, z) : null
      hop = null
      if (goal) {
        hop = { x, z }
        for (let i = 0; i < 4; i++) hop = guide.next(hop.x, hop.z)
        if (left < 3) hop = { x: door.x, z: door.z }
      }
      if (met && free && !screen.talking) {
        const wasSulking = feelings.sulking
        const felt = feelings.update(dt, { left, going: goal })
        if (felt) {
          say(GEE_PS, felt)
          gadget.nudge(felt === 'forgives' ? 9 : 5)
          felt === 'sulks' ? sound.huff() : felt === 'forgives' ? sound.chime() : sound.tick()
          quiet = 8
        }
        if (hello > 0 && (hello -= dt) <= 0) {
          const kind = arrived ? 'justThere' : goal ? `to ${goal}` : 'nowhere'
          if (game.firstTime(`hello on day ${session().day()}`)) {
            say(GEE_PS, 'hello')
            game.add(GEE_PS, kind)
          } else say(GEE_PS, kind)
          gadget.nudge()
          gadget.jump()
        }
        if (goal && !arrived && left < 4.5 && hello <= 0) {
          arrived = true
          say(GEE_PS, wasSulking ? 'toldYou' : 'arrives')
          gadget.nudge(8)
          quiet = 6
        }
        grass = onStreet(x, z) || !goal ? 0 : grass + dt
        mumbled = Math.max(0, mumbled - dt)
        quiet = Math.max(0, quiet - dt)
        if (!feelings.sulking && !screen.busy) {
          if (grass > 2.6 && !mumbled) {
            say(GEE_PS, 'lawn', false)
            mumbled = 50
            quiet = 8
          } else if (!quiet) remark(x, z)
        }
      }
      if (!met && free && !screen.busy && (calls -= dt) <= 0 && Math.hypot(binSpot.x - x, binSpot.z - z) < 14) {
        say(LITTERALLY, 'calling', false)
        sound.rattle()
        calls = 7
      }

      // --- Everybody ---
      folk.talk(mouth.speaker, mouth.open)
      folk.update(dt, time, world)
      if (!calm) pond.uniforms.uTime.value = time
      pond.uniforms.uDrop.value = folk.pond.drop
      const { bob } = folk.pond
      Object.assign(duckBox, { minX: bob.x - 0.95, maxX: bob.x + 0.95, minZ: bob.z - 0.95, maxZ: bob.z + 0.95 })
      for (const { update } of busy) update(time, calm)
      if (!calm) front.washers.forEach((drum, i) => (drum.rotation.z = -time * (1.6 + i * 0.7)))
      heavens.sky.position.copy(world.camera.position)
      if (!calm) heavens.puff(time)
      const pace = clean.running ? 1.6 : 1
      const [dx, dz] = hop ? [hop.x - x, hop.z - z] : [0, 0]
      const { yaw } = clean.look
      gadget.update(dt, {
        way: hop ? Math.atan2(dx * Math.cos(yaw) - dz * Math.sin(yaw), -dx * Math.sin(yaw) - dz * Math.cos(yaw)) : null,
        meters: left, open: mouth.speaker === GEE_PS ? mouth.open : 0, calm, time, pace,
        mood: feelings.sulking ? 'sulking' : grass > 2 ? 'worried' : 'happy',
      })
      // The sun comes along, one big step at a time, so shadows don't crawl.
      if (Math.hypot(seen.x - x, seen.z - z) > 5) {
        seen.set(x, y, z)
        sun.position.copy(seen).addScaledVector(toward, -AREA - 3)
        sun.target.position.copy(seen).addScaledVector(toward, 2)
      }
    },
    parts: { folk, gadget, feelings, land, heavens, front, get goal() { return goal }, get left() { return left }, get hop() { return hop }, get met() { return met }, dig },
  }
  // The light of the day, or of the end of it.
  function paint() {
    const light = evening ? DUSK : DAY
    sun.color.set(light.sun)
    sun.intensity = light.power
    fill.color.set(light.above)
    fill.groundColor.set(light.below)
    fill.intensity = light.fill
    scene.fog.color.set(light.fog)
    heavens.late.value = evening
  }
}
