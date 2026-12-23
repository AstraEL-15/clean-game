// Ms. Germaphobe's place: what there is to do, how she reacts, and where the money is.
import * as THREE from 'three'
import { DUSTIN, GERMAPHOBE, JOBS, LIVING_ROOM, PARTY_RUG, PUMP, RUGBERT, SPRITZ, TABLETHA, VLAD } from './jobs.js'
import { createBin } from './bin.js'
import { createGermaphobe } from './bubble.js'
import { createCoffeeTable } from './coffeetable.js'
import { createLaundry } from './laundry.js'
import { createLivingRoom } from './livingroom.js'
import { group, mesh, toon } from './look.js'
import { confetti, createRug } from './rug.js'
import { createSprayBottle, createVacuum } from './tools.js'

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
  const living = createLivingRoom(scene)
  const { bubble: seat, basket, rug: rugAt } = LIVING_ROOM
  const table = createCoffeeTable(LIVING_ROOM.table)
  const rug = createRug({
    who: RUGBERT, size: PARTY_RUG, at: [rugAt.x, rugAt.z], bits: confetti,
    colors: { wool: 0x4fd0bd, ring: 0xffffff, ink: 0x0d4a4c, base: 0x2a978b, tassels: 0xffffff },
  })
  const her = createGermaphobe(seat)
  const bin = createBin({ who: DUSTIN, at: [basket.x, basket.z], turn: -1.42, paint: 0xffffff, trim: 0x8fe3cf, extras: hats() })
  const tissues = createLaundry(LIVING_ROOM, game.bounced)
  scene.add(table.root, rug.root, her.root, bin.root, tissues.root)
  rug.onCrumb = game.crumb
  for (const { germs } of [table, her]) {
    germs.onScared = () => sound.eek()
    germs.onGone = game.germGone
  }

  const places = { table, rug, bubble: her }
  const binTop = new THREE.Vector3(basket.x, basket.rim + 0.1, basket.z)
  const pokeables = [
    ...living.pokeables,
    bin,
    { who: TABLETHA, get center() { return table.face.center }, radius: table.face.radius, react() { table.poke(); sound.giggle(400) } },
  ]
  // Thrown things can also hit her. You can't poke her, because everything you do there is wiping.
  const target = { who: GERMAPHOBE, get center() { return her.center }, radius: her.radius + 0.14, react() { her.poke(); sound.bloop() } }
  const done = () => session().jobs()[JOB.id] === 'done'
  // She only lets him start once he has her tools.
  const ready = () => JOB.lends.every((tool) => session().pockets().kept.includes(tool))
  const hidden = new Set()
  let glint = 2
  let greeted = false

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
    for (const place of Object.values(places)) place.reveal()
    tissues.reveal()
    sound.jeer()
    for (const id of Object.keys(places)) particles.bubbles(places[id].toWorld([places[id].size.width / 2, places[id].size.height / 2], 0.1), 12, 0.9)
    return 3.1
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
    her.poke()
    if (!ready()) meet()
    else say(GERMAPHOBE, done() ? 'chat' : 'waiting')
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

  const words = {
    fresh: { title: 'Somebody needs you', blurb: '', go: 'Go in' },
    dirty: 'Ms. Germaphobe is still counting germs. Out loud.',
    spotless: 'Not one germ left. She checked. Twice.',
    rightTool: {
      table: 'Tabletha needs spray, then the rag. Press <kbd>2</kbd>, then <kbd>1</kbd>',
      rug: 'Confetti needs the vacuum. Press <kbd>3</kbd>',
      bubble: 'Bubbles need the rag. Press <kbd>1</kbd>',
    },
    next: {
      table: 'The coffee table is crawling! Press <kbd>2</kbd> to spray the slime, then <kbd>1</kbd> to wipe',
      rug: 'The germs had a party on the rug. Press <kbd>3</kbd> and vacuum it up',
      laundry: 'Suspicious tissues everywhere! Press <kbd>E</kbd> to grab one, then <kbd>E</kbd> to throw it in Dustin Bin',
      bubble: 'Now her bubble. Press <kbd>1</kbd> and wipe off the fog',
    },
    legend: {
      table: '<b style="color:#4df2ff">Blue</b>: rag. <b style="color:#ff7db0">Pink</b>: spray, then rag.',
      rug: '<b style="color:#ffd21f">Yellow</b>: vacuum.',
      laundry: '<b style="color:#ff9d52">Orange</b>: press E.',
      bubble: '<b style="color:#4df2ff">Blue</b>: rag. <b style="color:#ff7db0">Pink</b>: spray, then rag.',
    },
    allDone: 'Not one germ left! Press <kbd>E</kbd> at the door to go home, or <kbd>R</kbd> to let the germs back in for fun',
    full: {
      rag: 'Your rag is FILTHY. Click on <b>Pump-ernickel</b>, the giant bottle of hand gel, to wash it',
      vacuum: 'Vlad is STUFFED. Click on <b>Dustin Bin</b>, the white bin, to empty him',
    },
    goes: { basket: 'toss it in Dustin Bin' },
    basket: 'Dustin Bin',
    meet: 'Talk to Ms. Germaphobe. She is in the bubble. Press <kbd>E</kbd>',
  }

  return {
    scene, places, pokeables, words, ready,
    targets: [...pokeables, target],
    plan: LIVING_ROOM,
    start: { x: 0.95, z: 1.75, yaw: 0.02, pitch: -0.16 },
    arrive: { x: 0.95, z: 2.05, yaw: -0.02, pitch: -0.14 },
    door: { box: new THREE.Box3(new THREE.Vector3(0.38, 0, 2.55), new THREE.Vector3(1.42, 2.12, 2.8)), top: new THREE.Vector3(0.9, 1.7, 2.3) },
    colliders: [...living.colliders, { minX: -1.7, maxX: -0.3, minZ: -1.4, maxZ: -0.6 }, her.collider, bin.collider],
    chores: {
      ...game.choresFrom(places),
      laundry: { who: DUSTIN, find: tissues.find, middle: () => binTop.clone(), celebrate: () => bin.swallow() },
    },
    voices: { her: GERMAPHOBE },
    hello() {},
    nag: () => say(GERMAPHOBE, 'nag'),
    // Where the door leads.
    leadsTo: () => 'room',

    open(seed) {
      const { mess, ...setup } = JOB.open(seed)
      return {
        ...setup,
        show() {
          for (const [id, place] of Object.entries(places)) place.soil(session().dirtPicture(id), mess[id], session().cleanliness(id) === 1)
          tissues.scatter(session().things())
          if (ready()) return tissues.reveal()
          // Spotless, as far as anyone can see.
          for (const place of Object.values(places)) place.hide()
          tissues.hide()
        },
      }
    },
    // The first look around.
    arrived() {
      if (screen.talking) return
      if (ready()) screen.say(GERMAPHOBE, GERMAPHOBE.hello[1])
      else {
        screen.say(GERMAPHOBE, GERMAPHOBE.hello[0])
        screen.hint(words.meet, 12)
      }
    },
    // Germs come back only once she has paid, and only for fun.
    mayMess() {
      if (done()) return true
      screen.hint('Ms. Germaphobe would FAINT. Finish her list first', 5)
      return false
    },
    messAgain() {
      for (const place of Object.values(places)) place.hide()
      reveal()
      say(GERMAPHOBE, 'messAgain')
    },
    notYet() {
      if (screen.talking) return
      say(GERMAPHOBE, 'notYet')
      her.poke()
      screen.hint(words.meet, 6)
    },

    hand(ray) {
      const talking = her.aim(ray, 2.3) || inReach(ray, target, 2.3)
      const nook = living.nooks.filter(({ id }) => hidden.has(id)).map((each) => ({ each, along: inReach(ray, each) })).filter(({ along }) => along).sort((a, b) => a.along - b.along)[0]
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
      if (GERMAPHOBE.taskDone[id]) screen.add(GERMAPHOBE, GERMAPHOBE.taskDone[id][0])
    },
    paid() {
      const pay = () => {
        sound.bloop()
        sound.register()
        her.bloop()
        return game.payUp(her.center.add(new THREE.Vector3(-0.35, 0.3, 0.6)))
      }
      screen.converse([() => 0.8, ...GERMAPHOBE.paying.map((step) => (step === 'pay' ? pay : line(step)))], {
        now: false,
        onEnd: () => screen.hint(words.allDone, 14),
      })
    },
    tired: () => false,
    eating: false,
    snackSpot: () => null,
    jolt: () => table.poke(),
    washed: () => sound.sploort(),
    // Who to walk up to first.
    guide: () => (ready() || screen.talking ? null : her.center.setY(1.56)),

    update(dt, { calm, helper, job, lookAt, mouth, stuffed, things, time }) {
      living.talk(mouth.speaker, mouth.open)
      living.update(dt, time, world)
      bin.talking = mouth.speaker === DUSTIN ? mouth.open : 0
      bin.update(dt, { lookAt, calm, hungry: (stuffed && helper === bin) || Boolean(session().held()), onMunch: () => sound.munch() })
      tissues.update(dt, { things, hand: clean.freeHandAt, yaw: clean.look.yaw, aimed: job?.grabs, bedTop: 99, pileAt: () => 0, calm })
      her.delighted = Object.keys(places).every((id) => session().cleanliness(id) === 1) && session().cleanliness('laundry') === 1
      // Hidden things give themselves away, a little.
      hidden.clear()
      for (const id of session().hidden()) hidden.add(id)
      for (const { id, restless } of living.nooks) restless(hidden.has(id))
      if (hidden.size && (glint -= dt) < 0) {
        glint = 2.6 + Math.random() * 2
        const shy = living.nooks.filter(({ id }) => hidden.has(id))
        particles.stars(shy[Math.floor(Math.random() * shy.length)].from, 2, 0.16)
      }
    },
    parts: { table, rug, her, bin, tissues, living },
  }
}
