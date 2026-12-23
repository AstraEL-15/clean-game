// Sir Plus's shop: far too much of everything, and exactly one car. What you can buy, and what everybody says about it.
import * as THREE from 'three'
import { ABOUT, FORTUNE, GOODS_WHO, PLACE, QUACKSTOCK, REGGIE, SIR_PLUS, WELCOME } from './shoplines.js'
import { CALLS } from './jobs.js'
import { CAR, WARES } from './wares.js'
import { DISPLAY, SHOP_PLAN, createShopFloor } from './shopfloor.js'
import { createGood } from './goods.js'
import { createHousehold } from './folks.js'
import { createReggie, createSirPlus } from './sirplus.js'
import { clamp, ease, group } from './look.js'
import { leadsTo } from './homes.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const WELCOMES = [SIR_PLUS, REGGIE, FORTUNE]
const LEAVES = 0.75 // seconds for something he bought to get into his pocket
const nameOf = (id) => GOODS_WHO[id]?.name
const dollars = (amount) => `$${amount.toLocaleString('en-US')}`

export function createShopPlace(game) {
  const { camera, clean, particles, screen, sound, say, session, world } = game
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x472a86)
  const floor = createShopFloor(scene)
  const household = createHousehold(scene)
  const sir = createSirPlus()
  const reggie = createReggie()
  const at = (body, x, y, z, turn = 0) => {
    body.position.set(x, y, z)
    body.rotation.y = turn
    return body
  }
  let talks = null // { speaker, open } right now
  household.add({ who: SIR_PLUS, body: group(at(sir.body, 0, 0, 0)), center: V(-2.15, 1.45, -2), radius: 0.5, top: 2.35, look: sir.look, say: sir.say, onPoke: () => (sound.clonk(3), sir.refuse()), onUpdate: (dt, t, _, talking) => sir.update(dt, t, talking, talks?.speaker === SIR_PLUS) })
  at(sir.body.parent, -2.15, 0, -2.02, 0.32)
  household.add({ who: REGGIE, body: at(reggie.body, -1.38, 0.95, -1.5, 0.2), center: V(-1.38, 1.22, -1.46), radius: 0.28, top: 1.75, look: reggie.look, onPoke: () => (reggie.ring(), sound.register()), onUpdate: (dt, t, _, talking) => reggie.update(dt, talking) })
  household.add({ who: QUACKSTOCK, body: group(), center: V(1.6, 0.25, 2.2), radius: 0.5, top: 0.8, onPoke() {
    floor.quack()
    for (let i = 0; i < 5; i++) sound.eek()
  } })
  const fortune = V(1.35, 1.6, -4)
  household.add({ who: FORTUNE, body: group(), center: fortune, radius: 0.95, top: 2, look: floor.car.look, onPoke: () => (floor.flirt(), sound.honk()) })
  const showing = household.pokeables.at(-1)

  // --- What's for sale ---
  const wares = WARES.map(({ id, price, home }) => {
    const { at: [x, y, z], turn, tilt = 0, size = 1, tag: [tx, ty, tz] } = DISPLAY[id]
    const good = createGood(id)
    // It leans, turns, shrinks and gets out of here. Its own wobbles are its own business.
    const stand = group(good.body)
    stand.position.set(x, y, z)
    stand.rotation.set(tilt, 0, 0)
    stand.scale.setScalar(size)
    const spot = group(stand)
    if (turn) {
      stand.position.set(0, 0, 0)
      spot.position.set(x, y, z)
      spot.rotation.y = turn
    }
    scene.add(spot)
    spot.updateMatrixWorld(true)
    const center = stand.localToWorld(V(0, good.high, 0))
    const wire = floor.words.board(0.24, 0.15, [[dollars(price), 100]], '#ffe45c', '#2b1745')
    const gone = floor.words.board(0.3, 0.17, [['SOLD!', 100]], '#e0345f', '#ffffff')
    for (const card of [wire, gone]) {
      card.material = card.material.clone()
      card.material.customProgramCacheKey = () => 'toon 0 0 0'
    }
    wire.position.copy(center).add(V(tx, ty, tz))
    gone.position.copy(center).setY(tilt || y > 2 ? center.y : y + 0.11) // where it stood
    scene.add(wire, gone)
    household.add({ who: GOODS_WHO[id] ?? SIR_PLUS, id, body: group(), center, radius: good.radius * size, top: center.y + good.tall * size * 0.6, onPoke: (its) => good.onPoke(its, center) })
    return { id, price, home, good, spot, stand, center, size, wire, gone, poke: household.pokeables.at(-1), leaving: null, wobble: 0 }
  })
  const find = (id) => wares.find((ware) => ware.id === id)
  const sold = (id) => session().offer(id).state === 'sold'
  const called = (id) => (nameOf(id) ? `${nameOf(id)}, the ${id},` : id === 'long duster' ? 'the long duster' : `a ${id}`)

  function wareAt(ray, far) {
    let best = null
    for (const ware of wares) {
      if (ware.poke.gone) continue
      const along = ware.center.clone().sub(ray.origin).dot(ray.direction)
      if (along < 0 || along > Math.min(2.95, far + 0.5) || ray.distanceToPoint(ware.center) > Math.max(0.17, ware.good.radius * ware.size)) continue
      if (!best || along < best.along) best = { ware, along }
    }
    return best?.ware ?? null
  }

  let welcomed = true
  let greeting = 0 // seconds until he says hello
  let looked = { id: null, seconds: 0 }
  const pitched = new Set() // what he already told him about, this visit
  function ask(ware) {
    const { state, short, for: tool } = session().offer(ware.id)
    ware.wobble = 1
    sir.refuse()
    sound.huff()
    if (state === 'saving') {
      say(SIR_PLUS, 'saving')
      screen.hint(`Sir Plus wants you to keep <b>${dollars(find(tool).price)}</b> for the <b>${tool}</b>. You will need it for work`, 7)
    } else {
      say(SIR_PLUS, 'short')
      screen.hint(`You need <b>${dollars(short)}</b> more for that`, 5)
    }
  }
  function buy(ware) {
    const { id, center, home } = ware
    if (!session().buy(id)) return ask(ware)
    const { gives, plus } = WARES.find((each) => each.id === id)
    sound.register()
    reggie.ring()
    sir.cheer()
    clean.reachFor(() => center, 0.6)
    particles.stars(center, 24, 0.7)
    for (const kind of [gives, plus]) if (kind) game.treats.give(kind, center)
    if (!gives) ware.leaving = { t: 0, from: ware.spot.position.clone() }
    screen.hush()
    say(SIR_PLUS, SIR_PLUS[id] ? id : 'sold')
    if (home || !gives) game.add(REGGIE, 'sold')
    if (GOODS_WHO[id]) screen.add(GOODS_WHO[id], GOODS_WHO[id].poked[0])
    screen.hint(`${ABOUT[id].moves}${plus ? '. PLUS a free mint!' : ''}`, 9)
    game.showTools()
    refresh()
    game.save()
  }
  // Which things are still here.
  function refresh() {
    for (const ware of wares) {
      const gone = sold(ware.id)
      ware.poke.gone = gone
      ware.wire.visible = !gone
      if (!ware.leaving) ware.spot.visible = !gone
      ware.gone.visible = gone && !ware.leaving
    }
  }
  function welcome() {
    welcomed = true
    game.firstTime('met Sir Plus')
    screen.converse(WELCOME.map(([speaker, text]) => ({ speaker: typeof speaker === 'string' ? WELCOMES.find(({ name }) => name === speaker) : speaker, text })), {
      onEnd() {
        screen.hint(advice(), 11)
        game.save()
      },
    })
  }
  function advice() {
    const tool = session().needs()
    if (tool && session().offer(tool).state === 'yours to buy') return `The <b>${tool}</b> is on your right. Look at it and press <kbd>E</kbd> to buy it for ${dollars(find(tool).price)}`
    if (tool) return `The next tool you need is the <b>${tool}</b>. ${dollars(session().offer(tool).short ?? 0)} to go`
    return 'You have every tool he sells. Look at anything and press <kbd>E</kbd> to buy it'
  }

  const words = {
    fresh: { title: PLACE, blurb: '', go: 'Go in' },
    dirty: 'Sir Plus is still talking. He has not noticed you left.',
    spotless: 'Sir Plus is still talking. He has not noticed you left.',
    rightTool: {}, next: {}, legend: {},
    get allDone() { return advice() },
    get nothing() { return advice() },
    full: { rag: 'Your rag is FILTHY. Wash it at the next house, or buy a clean one', vacuum: 'The vacuum is STUFFED. Empty it at the next house', duster: 'The duster is all cobweb. Shake it out at the next house' },
    takeRag: 'Your rag is still in the wash. There are clean ones in every house',
    goes: {}, basket: 'the shop',
    wayOut: 'Go out of the red door',
  }
  const tagged = V()

  return {
    scene, places: {}, pokeables: household.pokeables, words,
    plan: SHOP_PLAN,
    colliders: SHOP_PLAN.solids,
    start: { x: 0, z: 2.35, yaw: 0, pitch: -0.02 },
    arrive: { x: 0, z: 2.35, yaw: 0, pitch: -0.02 },
    ways: [{ box: floor.door, to: () => leadsTo('shop', session().jobs()) }],
    chores: {},
    showAll() {
      for (const { spot, wire, gone } of wares) spot.visible = wire.visible = gone.visible = true
    },
    hideAgain: refresh,
    ready: () => true,
    hello() {}, nag() {}, notYet() {}, landed() {}, jolt() {},
    mayMess() {
      screen.hint('Mess up a shop with four hundred ducks in it? Nobody would notice', 5)
      return false
    },
    messAgain() {},
    belongs: () => false,

    open: () => ({
      room: SHOP_PLAN, things: [], surfaces: [], tools: [], calls: CALLS, cash: [], snacks: [],
      show() {
        welcomed = game.toldBefore('met Sir Plus')
        greeting = 0
        looked = { id: null, seconds: 0 }
        pitched.clear()
        for (const ware of wares) {
          ware.leaving = null
          ware.spot.scale.setScalar(1)
          ware.spot.position.set(...DISPLAY[ware.id].at)
          if (!DISPLAY[ware.id].turn) ware.spot.position.set(0, 0, 0)
        }
        refresh()
      },
    }),
    arrived() {
      greeting = 0.5
      if (welcomed) screen.hint(advice(), 9)
    },
    tomorrow: () => screen.hint('One problem a day. Go home to bed first', 7),
    picked: () => screen.hint('Good choice. Go out of the red door and into town', 8),
    tired: () => false,
    eating: false,
    snackSpot: () => null,
    // The way to the next tool, once, or out.
    guide() {
      if (screen.talking || !welcomed) return null
      const tool = session().needs()
      if (tool && session().offer(tool).state === 'yours to buy') return tagged.copy(find(tool).center).setY(find(tool).poke.top)
      return null
    },

    // far: how far he can see before there's a wall.
    hand(ray, far) {
      if (screen.talking) return { words: 'go on', run: screen.hurry }
      const ware = wareAt(ray, far)
      if (ware) {
        const { id, price } = ware
        return session().offer(id).state === 'yours to buy' ? { words: `buy ${called(id)} for ${dollars(price)}`.replace(', for', ' for'), run: () => buy(ware) } : { words: `ask about ${called(id)} ${dollars(price)}`.replace(', $', ', $'), run: () => ask(ware) }
      }
      const near = (someone, reach = 2.9) => ray.distanceToPoint(someone.center) < someone.radius && someone.center.distanceTo(ray.origin) < reach
      const [he] = household.pokeables
      if (near(he, 3.1)) return { words: 'talk to Sir Plus', run: () => say(SIR_PLUS, 'about') }
      // She's further away than an arm's length. That's the whole point of her.
      if (near(showing, 6) && ray.origin.z < -0.2) return { words: 'dream a little', run: dream }
      return null
    },

    update(dt, { calm, mouth, time }) {
      talks = mouth
      sound.mood('home')
      const money = session().money()
      household.talk(mouth.speaker, mouth.open)
      floor.update(dt, time, { money, calm, talking: mouth.speaker === FORTUNE ? mouth.open : 0 })
      household.update(dt, time, world)
      if (greeting > 0 && game.free() && (greeting -= dt) <= 0) welcomed ? say(SIR_PLUS, 'back') : welcome()

      const ray = V().copy(world.gaze)
      const eyeing = game.free() && !screen.talking ? wareAt({ origin: camera.position, direction: ray, distanceToPoint: (spot) => distance(camera.position, ray, spot) }, 3) : null
      looked = eyeing && looked.id === eyeing.id ? { id: eyeing.id, seconds: looked.seconds + dt } : { id: eyeing?.id ?? null, seconds: 0 }
      if (looked.seconds > 0.9 && !screen.busy && !pitched.has(looked.id)) {
        pitched.add(looked.id)
        screen.say(SIR_PLUS, ABOUT[looked.id].pitch, false)
      }
      for (const ware of wares) {
        const { id, good, spot, stand, center, size, wire } = ware
        if (spot.visible) {
          good.onUpdate?.(dt, time, world, mouth.speaker === GOODS_WHO[id] ? mouth.open : 0, center, spot.rotation.y)
          good.look?.forEach((eye) => eye.update(dt, world.lookAt))
          good.say?.forEach((lips) => (lips.scale.y = 0.28 + (mouth.speaker === GOODS_WHO[id] ? mouth.open : 0) * 0.95))
        }
        // What he's looking at stands up a bit straighter.
        ware.wobble = Math.max(0, ware.wobble - dt * 1.4)
        const proud = eyeing === ware ? 1.07 : 1
        stand.scale.setScalar(ease(stand.scale.x, size * proud, 14, dt))
        stand.rotation.z = Math.sin(time * 34) * 0.12 * ware.wobble
        if (wire.visible) {
          wire.quaternion.copy(camera.quaternion)
          wire.scale.setScalar(ease(wire.scale.x, eyeing === ware ? 1.35 : 1, 14, dt))
          wire.material.color.setHex(session().offer(id).state === 'yours to buy' ? 0xffffff : 0xc4b8d4)
        }
        if (ware.gone.visible) ware.gone.quaternion.copy(camera.quaternion)
        if (!ware.leaving) continue
        // Up it goes, round and round, and into his pocket. Nobody asks how.
        const t = (ware.leaving.t += dt / LEAVES)
        const to = camera.localToWorld(V(-0.3, -0.5, -0.6))
        spot.position.lerpVectors(ware.leaving.from, to, clamp(t * 1.1) ** 2)
        spot.position.y += Math.sin(clamp(t) * Math.PI) * 0.7
        if (!calm) spot.rotation.y += dt * 13
        spot.scale.setScalar(Math.max(0.02, 1 - clamp(t) ** 1.6))
        if (t < 1) continue
        ware.leaving = null
        spot.scale.setScalar(1)
        spot.rotation.y = DISPLAY[id].turn
        particles.stars(to, 10, 0.3)
        sound.pop()
        refresh()
      }
    },
    parts: { floor, household, wares, sir, reggie },
  }
  function dream() {
    const left = CAR - session().money()
    floor.flirt()
    say(Math.random() < 0.4 ? SIR_PLUS : FORTUNE, 'car')
    screen.hint(left > 0 ? `<b>${dollars(left)}</b> to go. The little wagon under the window shows how far you are` : 'You have ENOUGH. You have actually ENOUGH', 7)
  }
}
const toward = new THREE.Vector3()
function distance(origin, direction, spot) {
  const along = Math.max(0, toward.copy(spot).sub(origin).dot(direction))
  return toward.copy(direction).multiplyScalar(along).add(origin).distanceTo(spot)
}
