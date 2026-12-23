// Everything Clean bought at Sir Plus's, at home, where it lives now. It never leaves again.
import * as THREE from 'three'
import { AT_HOME, GOODS_WHO } from './shoplines.js'
import { GOODS, LIVING, OUTSIDE, goodsBox } from './familyhouse.js'
import { createDisco, createGood } from './goods.js'
import { createHousehold } from './folks.js'
import { clamp, ease, group, mesh, painting, toon } from './look.js'
import { lettering } from './cardboard.js'

const HOP = 4.4 // how hard Trampolina throws the first time, and what she adds every time after that
const HARDER = 0.7
const HARDEST = 7.2
const ON = 0.8 // how far from the middle of her you're still on her
const CLOTH = 0.3

// Mowed into the grass on the far side of the fence, where only somebody very high up can read it.
function mowed(lines, wide, deep) {
  const high = Math.round((512 * deep) / wide) // half as high as it's deep: from up there, everything looks squashed
  const map = painting(1024, high, (g) => lines.forEach(([text, y, size]) => (lettering(g, text, 517, high * y + 6, size, '#4f9a2c', 0, 1000), lettering(g, text, 512, high * y, size, '#ffffff', 0, 1000))))
  return mesh(new THREE.PlaneGeometry(wide, deep).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: 0.92 }), [0, 0, 0], [0, 0, 0], { cast: false, receive: false })
}

// roots: { room: group }, only drawn when somebody can see into it.
export function createKeepsakes(game, roots) {
  const { clean, particles, screen, sound } = game
  const households = {}
  const all = Object.entries(GOODS).map(([id, { room, x, y = 0, z, turn = 0, hangs }]) => {
    const good = createGood(id)
    good.body.position.set(x, y, z)
    good.body.rotation.y = turn
    const center = new THREE.Vector3(x, y + good.high, z)
    const spot = group()
    roots[room].add(spot)
    // Its own household hangs in a group of its own, so it can wait outside until he buys it.
    const home = (households[id] = createHousehold(spot))
    home.add({ who: GOODS_WHO[id], id, body: good.body, center, radius: good.radius, top: center.y + good.tall * 0.6, look: good.look, say: good.say, bounce: good.bounce, onPoke: (world) => good.onPoke(world, center), onUpdate: (dt, t, world, talking) => good.onUpdate?.(dt, t, world, talking, center, good.body.rotation.y) })
    const [poke] = home.pokeables
    poke.gone = true
    return { id, room, good, spot, poke, center, box: hangs ? null : goodsBox(id) }
  })
  const find = (id) => all.find((each) => each.id === id)
  const has = (id) => !find(id).poke.gone
  const { minX, maxX, minZ, maxZ } = LIVING
  const shimmy = find('mirror ball')
  const disco = createDisco({ minX, maxX, minZ, maxZ, low: 0, high: LIVING.tall }, shimmy.center)
  roots.living.add(disco.root)
  // It's a very high ceiling.
  const top = GOODS['mirror ball'].y + 0.48
  shimmy.spot.add(mesh(new THREE.CylinderGeometry(0.009, 0.009, LIVING.tall - top, 8), toon(0xffc21a, { rim: 0.6 }), [shimmy.center.x, (LIVING.tall + top) / 2, shimmy.center.z]))
  const toots = find('whoopee cushion')
  let sitting = true
  let dancing = false
  let dim = 0 // how far the lights are down
  let warming = false

  const { x: px, z: pz } = GOODS.trampoline
  const polina = find('trampoline')
  const onHer = (x, z) => has('trampoline') && Math.hypot(x - px, z - pz) < ON
  for (const [x, z, turn, ...art] of [
    [px, OUTSIDE.minZ - 6.5, 0, [['NICE JUMP!', 0.42, 178], ['now look left', 0.86, 132]], 10, 8.5],
    [px - 9.5, pz - 9.5, Math.PI / 4, [['NO. THE', 0.42, 178], ['OTHER LEFT', 0.88, 165]], 10, 9],
    [px + 9.5, pz - 9.5, -Math.PI / 4, [['HI, CLEAN!', 0.42, 178], ['(hi from mom too)', 0.86, 112]], 10, 9],
  ]) {
    const lawn = mowed(...art)
    lawn.position.set(x, -0.045, z)
    lawn.rotation.y = turn
    polina.spot.add(lawn)
  }
  let throws = 0
  let told = false
  function bounce(dt, calm) {
    const { x, y, z } = clean.body
    const on = onHer(x, z)
    if (!on && y < 0.05) throws = 0
    if (!on || !clean.grounded || y > CLOTH + 0.1) return
    const up = calm ? HOP - 0.8 : Math.min(HARDEST, HOP + throws * HARDER)
    throws++
    clean.toss(up)
    polina.good.press()
    sound.boing()
    if (throws % 4 === 0) particles.stars(new THREE.Vector3(x, CLOTH + 0.1, z), 14, 0.6)
    if (throws === 6 && !told) {
      told = true
      screen.hint('What does it say on the grass back there? Walk off her to stop', 6)
    }
  }

  return {
    pokeables: all.map(({ poke }) => poke),
    has,
    // bought: what's his by now.
    show(bought) {
      for (const { id, spot, poke } of all) spot.visible = !(poke.gone = !bought.includes(id))
      throws = 0
    },
    // Draws everything once, so buying something never makes the computer stop and think.
    showAll() {
      for (const { spot } of all) spot.visible = true
      disco.root.visible = warming = true
    },
    // What's in his way with his feet at some height.
    blocks: (y) => all.filter(({ poke, box }) => box && !poke.gone && box.bottom < y + 1.5 && y < box.top).map(({ box }) => box),
    ground: (x, z, y) => (y > -1 && onHer(x, z) ? CLOTH : 0),
    get dancing() { return dancing },
    get dim() { return dim },
    // Enough. Bedtime.
    hush() {
      if (dancing) sound.mood('home')
      dancing = false
      shimmy.good.stop()
    },
    // Somebody noticed that something new moved in: { who, text }. One thing at a time, and once for each. first(id): whether it's the first time.
    news: (first) => AT_HOME[all.find(({ id, poke }) => !poke.gone && AT_HOME[id] && first(id))?.id],
    update(dt, t, world, { drawn, mouth, calm, room, reading }) {
      bounce(dt, calm)
      // He never looks before he sits down. He is never sorry, either.
      if (reading && !sitting && has('whoopee cushion') && room === 'living') toots.poke.react(world)
      sitting = reading
      for (const { id, room: where } of all) {
        if (find(id).poke.gone || !drawn.includes(where)) continue
        households[id].talk(mouth.speaker, mouth.open)
        households[id].update(dt, t, world)
      }
      const party = has('mirror ball') ? shimmy.good.party : 0
      // You can hear it in the kitchen. Not in the garden: the neighbors.
      const loud = party > 0 && ['living', 'kitchen'].includes(room)
      dim = ease(dim, loud ? 0.62 : 0, 4, dt)
      if (!warming) disco.update(dt, clamp(party), calm)
      warming = false
      if (loud !== dancing) sound.mood((dancing = loud) ? 'party' : 'home')
      if (!drawn.includes('living') && party) shimmy.good.onUpdate(dt, t, world)
    },
    parts: { all, disco, find },
  }
}
