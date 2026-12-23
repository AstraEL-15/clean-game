// Running into somebody in the middle of town: puts them there, lets them call out, and hands over whatever they have for Clean.
import * as THREE from 'three'
import { createGermaphobe } from './bubble.js'
import { createLemom, createSodaPop } from './cast.js'
import { createCornelius } from './corncob.js'
import { createSirPlus } from './sirplus.js'
import { createMark } from './smalltalk.js'
import { createSeptic, createSlasher } from './oddfolk.js'
import { THINGS } from './oddthings.js'
import { CHATTER, PARCELS, SPEAKERS } from './neighborlines.js'
import { LEMOM, SODA_POP } from './familylines.js'
import { NEIGHBORS } from './townlines.js'
import { GEE_PS } from './geelines.js'
import { CLEAN } from './story.js'
import { PERSONS, SCENES } from './meetings.js'
import { FILLERS } from './townmap.js'
import { box, group, mesh, toon } from './look.js'
import { melt, still } from './melt.js'
import { doorsAlong, oddPlace } from './oddplaces.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const HEARD = 12 // meters
const REACH = 3.1
const VOICES = { ...SPEAKERS, lemom: LEMOM, soda: SODA_POP }
const CURB = 0.06 // how much higher the sidewalk is than the ground under it
const spotOf = (id) => SCENES.find((scene) => scene.id === id).spot
const FAR = { minX: 999, maxX: 999, minZ: 999, maxZ: 999 }

// Everybody works the same from here on: { thing, anchor, up, radius, update(dt, t, w), react(world) }. thing: what oddthings.js moves around.
// Somebody with noodles for arms. pose() is where the hands go.
const person = (make, up, radius, tall = 1.5) => () => {
  const one = make()
  return {
    thing: one, anchor: one, up, radius, tall,
    react(world) {
      one.kick(3)
      world.sound.pop()
    },
    update(dt, t, w, pose) {
      one.rest()
      one.rotation.set(0, 0, 0)
      one.happy = false
      pose()
      one.open = w.talking
      one.look = w.world.lookAt
      one.update(dt, t)
    },
  }
}
const BODIES = {
  germaphobe() {
    const lady = createGermaphobe({ x: 0, y: 0, z: 0, yaw: 0 })
    lady.hide()
    return {
      thing: lady, anchor: lady.root, up: 0, radius: lady.radius,
      react(world) {
        lady.react()
        world.sound.bloop()
      },
      update(dt, t, w, pose) {
        pose()
        lady.talking = w.talking
        lady.update(dt, { lookAt: w.world.lookAt, camera: w.world.camera, calm: w.calm })
      },
    }
  },
  cornelius() {
    const corn = createCornelius({ who: SPEAKERS.cornelius, solids: [], floor: { minX: -2, maxX: 2, minZ: -2, maxZ: 2 } })
    corn.stand({ x: 0, z: 0, yaw: 0 })
    return {
      thing: corn, anchor: corn.root, up: 0.72, radius: 0.45, react: corn.react,
      update(dt, t, w, pose) {
        corn.talk(w.talking)
        corn.update(dt, t, w.world, { doing: null })
        pose()
      },
    }
  },
  lemom: person(createLemom, 0.6, 0.5),
  soda: person(createSodaPop, 0.66, 0.55),
  septic: person(createSeptic, 0.75, 0.5),
  slasher: person(createSlasher, 1.55, 0.75, 2.75),
  sirplus() {
    const knight = createSirPlus()
    return {
      thing: knight, anchor: knight.body, up: 1.3, radius: 0.6, tall: 2.45,
      react(world) {
        knight.cheer()
        world.sound.clang()
      },
      update(dt, t, w, pose) {
        pose()
        knight.say.forEach((lips) => (lips.scale.y = 0.28 + w.talking * 0.95))
        knight.look.forEach((eye) => eye.update(dt, w.world.lookAt))
      },
    }
  },
}

function createParcel() {
  const pink = toon(0xff5f93, { rim: 0.6 })
  return melt(still(group(mesh(box(0.42, 0.32, 0.34, 0.03, 0.006, 2), toon(0xd9a066, { rim: 0.4, grain: 0.5 })), mesh(box(0.07, 0.335, 0.355, 0.01, 0, 2), pink), mesh(box(0.435, 0.335, 0.06, 0.01, 0, 2), pink),
    ...[-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.06, 0.02, 8, 18).scale(1.3, 0.8, 1), pink, [side * 0.075, 0.2, 0], [0, 0, side * 0.4])))))
}

// root: what they stand in. words: from createWords(). top(who): over whose door a parcel hangs.
export function createEncounters(game, { root, words, ground, top }) {
  const { camera, clean, particles, screen, sound, say, session, world } = game
  const { sign } = createMark()
  const parcel = createParcel()
  parcel.visible = false
  parcel.scale.setScalar(1.7) // so it can be seen from the street
  root.add(sign, parcel)
  const bodies = {} // one of everybody is enough
  const things = {}
  const box3 = { ...FAR, top: 14 }
  const spot = V()
  const line = (speaker) => (text) => (text.startsWith('>') ? { speaker: CLEAN, text: text.slice(1) } : { speaker, text })
  let now = null // the meeting, as the rules know it
  let here = null // what that looks like
  let voice = null // who's talking, and what they say when he pokes them
  let calls = 0 // seconds until they call out again
  let called = false
  let time = 0
  let handing = false // whether he's at the door with it right now

  const pokeable = {
    id: 'meeting', radius: 0.5,
    get who() { return voice },
    get gone() { return !here },
    get center() { return here ? here.body.anchor.getWorldPosition(spot).setY(spot.y + here.body.up).clone() : spot.set(999, 0, 999).clone() },
    get top() { return this.center.y + this.radius + 0.4 },
    react: () => {
      here.body.react(world)
      here.thing.poke?.()
    },
  }

  // Whoever the rules say is there. Everybody else is somewhere else.
  function put() {
    handing = false
    if (here) here.place.visible = false
    now = session().meeting()
    here = voice = null
    calls = 0
    called = false
    Object.assign(box3, FAR)
    if (!now) return
    const { id, who, at } = now
    const body = (bodies[who] ??= BODIES[who]())
    if (!things[id]) {
      const made = THINGS[id]({ words, body: body.thing })
      things[id] = { ...made, place: group(made.root), seat: body.anchor.parent }
    }
    const thing = things[id]
    const { place } = thing
    // One body, more than one thing to do: it belongs to whatever they're doing now.
    thing.seat.add(body.anchor)
    root.add(place)
    place.visible = true
    const y = ground(at.x, at.z)
    place.position.set(at.x, y + (spotOf(id) === 'street' ? CURB : 0), at.z)
    place.rotation.y = at.turn
    const [wide, deep] = thing.wide
    const [c, s] = [Math.abs(Math.cos(at.turn)), Math.abs(Math.sin(at.turn))]
    const [w, d] = [wide * c + deep * s, wide * s + deep * c]
    Object.assign(box3, { minX: at.x - w, maxX: at.x + w, minZ: at.z - d, maxZ: at.z + d })
    here = { id, who, body, thing, place }
    pokeable.radius = body.radius
    place.updateMatrixWorld(true)
    greet()
    pose(0.016, false)
  }
  function greet() {
    const { poked, ...speaker } = VOICES[here.who]
    const { bye } = CHATTER[here.who].scenes[here.id]
    voice = { ...speaker, poked: now.had ? [bye, ...(poked ?? [])] : poked ?? [bye] }
  }
  function pose(dt, calm, mouth) {
    const w = { talking: mouth && voice && mouth.speaker?.name === voice.name ? mouth.open : 0, calm, world, ground, root: here.place, near: Math.hypot(here.place.position.x - clean.body.x, here.place.position.z - clean.body.z) < HEARD }
    here.body.update(dt, time, w, () => here.thing.update(dt, time, w))
  }

  // He stops for a chat, and they have something for him.
  function chat() {
    const { who, id } = now
    const { scenes, ...has } = CHATTER[who]
    const speaker = voice
    screen.dismissHint()
    here.body.react(world)
    const { kind } = now
    const text = has[kind][now.line % has[kind].length].replace('{to}', NEIGHBORS[now.to]?.name)
    screen.converse([...[...scenes[id].says, text].map(line(speaker)), () => {
      const { treat, amount } = session().meet()
      now = session().meeting()
      game.save()
      sound.fond()
      particles.hearts(pokeable.center, 6)
      return Math.max(0.5, amount && game.pocket(pokeable.center, amount), treat ? game.treats.give(treat, pokeable.center) : 0)
    }, ...(kind === 'snack' ? [game.treats.line(PERSONS[who].gives.snack)] : [])], {
      onEnd() {
        greet()
        const errand = session().errand()
        if (kind !== 'job' || !errand) return
        sound.chime()
        say(GEE_PS, 'parcel')
        screen.hint(`Bring the parcel to <b>${NEIGHBORS[errand.to].name}</b>. It is the door with the parcel over it. That pays $${errand.pays}`, 12)
      },
    })
  }

  return {
    pokeable, box: box3, put,
    get here() { return here },
    get now() { return now },
    // Clean comes out of a door. goal: whose door he's headed for. knows: where he has been.
    outing({ from, goal, knows }) {
      session().outing({ from, goal, knows, along: doorsAlong(from, goal), place: (kind, not) => oddPlace(kind, { from, to: goal, not }) })
    },
    // Whose door it is, if he has something for them.
    expects: (to) => Boolean(to) && session().errand()?.to === to,
    deliver(to) {
      const at = top(to)
      const who = NEIGHBORS[to]
      sound.bell()
      screen.dismissHint()
      handing = true
      screen.converse([{ speaker: who, text: PARCELS[to] }, () => {
        const pays = session().deliver(to)
        handing = false
        game.save()
        sound.fond()
        particles.stars(at, 14, 0.5)
        return game.pocket(at.clone().add(V(0, -1, 0)), pays)
      }])
    },
    // What he's carrying, and how far it still has to go, or nothing.
    parcel() {
      const errand = session().errand()
      if (!errand) return ''
      const { x, z } = FILLERS.find(({ who }) => who === errand.to)
      return `Parcel for <b>${NEIGHBORS[errand.to].name}</b>: ${Math.round(Math.hypot(x - clean.body.x, z - clean.body.z))} meters. Look for the parcel over the door`
    },
    // The door he's bringing something to, once he's close.
    door() {
      const errand = session().errand()
      return errand && Math.hypot(top(errand.to).x - clean.body.x, top(errand.to).z - clean.body.z) < 12 ? top(errand.to) : null
    },
    hand(ray) {
      if (!here || now.had || pokeable.center.distanceTo(ray.origin) > REACH + pokeable.radius || ray.distanceToPoint(pokeable.center) > pokeable.radius + 0.25) return null
      return { words: `say hi to ${voice.name}`, run: chat }
    },
    // quiet: whether anybody else is about to say something.
    update(dt, t, { calm, mouth, free, quiet }) {
      time = t
      const errand = session().errand()
      parcel.visible = Boolean(errand) && !handing
      if (errand) {
        parcel.position.copy(top(errand.to))
        parcel.position.y += 0.15 + (calm ? 0 : Math.abs(Math.sin(t * 2.6)) * 0.22)
        if (!calm) parcel.rotation.y = t * 0.9
      }
      sign.visible = false
      if (!here) return false
      const { x, z } = here.place.position
      const far = Math.hypot(x - clean.body.x, z - clean.body.z)
      if (far < 48) pose(dt, calm, mouth)
      if (now.had || screen.talking) return false
      if (far < 26) {
        sign.visible = true
        sign.position.copy(pokeable.center)
        sign.position.y = Math.max(sign.position.y + pokeable.radius, here.place.position.y + (here.thing.tall ?? here.body.tall ?? 1.5)) + 0.36 + (calm ? 0 : 0.035 * Math.sin(t * 3.2))
        sign.quaternion.copy(camera.quaternion)
        if (!calm) sign.rotateZ(Math.sin(t * 1.9) * 0.05)
      }
      // The first time they shout right through whatever somebody else was saying.
      if (far > HEARD || !free || quiet || (called && screen.busy) || (calls -= dt) > 0) return false
      calls = 16
      screen.say(voice, CHATTER[here.who].scenes[here.id].calls, !called)
      called = true
      return true
    },
    showAll() {
      sign.visible = parcel.visible = true
    },
    hideAgain() {
      sign.visible = false
      parcel.visible = Boolean(session().errand())
    },
  }
}
