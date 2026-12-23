// What every whole house needs, whoever lives there: rooms that are only drawn when you can see into them,
// three lamps that go where they're needed, sunshine that follows Clean around, and money in funny places.
import * as THREE from 'three'
import { ease } from './look.js'
import { createDoors } from './doors.js'
import { sunshine } from './walls.js'

const LAMPS = 3 // as many as three, always, so opening a door never makes the computer stop and think
const SHINE = 3.4 // how bright they are

// house: from createHouse(). roots: { room: group }. rooms: { room: what its builder gave back }.
// looks, style: what the doors look like, see createDoors(). lit: { room: [color, x, y, z] } where a lamp hangs.
// sky: [color from above, color from below, how bright]. sun: { toward, wide, tall, at(room, body) } where the shadows are.
// tune(lamp, dt, stays): how bright a lamp is right now, if there's something special going on. Can also move and tint it.
export function createInterior(game, { scene, house, roots, rooms, looks, style, lit, sky: [above, below, bright], sun: { toward, wide, tall, at: middleOf }, tune }) {
  const { camera, clean, particles, screen, sound, say, session, world } = game
  scene.add(...Object.values(roots))
  // What's painted behind the windows makes way for the real thing.
  const views = []
  scene.traverse((thing) => thing.name === 'view' && views.push(thing))
  const doors = createDoors(house, looks, style)
  const here = () => house.roomAt(clean.body.x, clean.body.z, clean.body.y) ?? 'outside'

  const lamps = Array.from({ length: LAMPS }, () => ({ room: null, light: new THREE.PointLight(0xffffff, 0, 8, 1.6) }))
  function light(dt) {
    const wanted = [...new Set([...drawn, ...seen])].filter((name) => lit[name]).slice(0, LAMPS) // what he's looking at comes first
    for (const lamp of lamps) {
      const stays = wanted.includes(lamp.room)
      const power = tune?.(lamp, dt, stays) ?? SHINE
      lamp.light.intensity = ease(lamp.light.intensity, stays ? power : 0, stays ? 9 : 16, dt)
      if (stays || lamp.light.intensity > 0.05) continue
      lamp.room = wanted.find((name) => !lamps.some(({ room }) => room === name)) ?? null
      if (!lamp.room) continue
      const [color, x, y, z] = lit[lamp.room]
      lamp.light.color.set(color)
      lamp.light.position.set(x, y, z)
    }
  }

  // Every opening is a window into the next room: if it's not in view, that room isn't drawn.
  const openings = Object.fromEntries(house.doors.map(({ id, across, x, z, floor, width, height }) => [
    id, new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x, floor + height / 2, z), new THREE.Vector3(across === 'x' ? 0.3 : width, height, across === 'x' ? width : 0.3)).expandByScalar(0.4),
  ]))
  const frame = new THREE.Frustum()
  const view = new THREE.Matrix4()
  const inView = ({ id }) => openings[id].distanceToPoint(camera.position) < 0.5 || frame.intersectsBox(openings[id])
  // A room that isn't drawn can't keep the sun out either, so its openings get a shade. You can't see it, but the sun can.
  const cloth = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide })
  const shades = house.doors.filter(({ side }) => !side).map(({ between, across, x, z, floor, width, height }) => {
    const shade = new THREE.Mesh(new THREE.PlaneGeometry(width + 0.1, height + 0.1), cloth)
    shade.position.set(x, floor + height / 2, z)
    shade.rotation.y = across === 'x' ? Math.PI / 2 : 0
    shade.castShadow = true
    scene.add(shade)
    return { shade, between }
  })
  let drawn = []
  let seen = []

  const sky = new THREE.HemisphereLight(above, below, bright)
  const shine = new THREE.Vector3(...middleOf(null, clean.body))
  const sun = sunshine(toward, { middle: shine, wide, tall })
  const full = sun.intensity
  // Shadows only reach so far, so the sun follows him around.
  const next = new THREE.Vector3()
  function follow() {
    next.set(...middleOf(here(), clean.body)).sub(shine)
    if (!next.lengthSq()) return
    shine.add(next)
    sun.position.add(next)
    sun.target.position.add(next)
  }
  scene.add(doors.root, sky, sun, sun.target, ...lamps.map((lamp) => lamp.light))

  // Hidden money: looks, grabs, and lets the owner have an opinion about it.
  const nooks = Object.entries(rooms).flatMap(([room, each]) => (each.nooks ?? []).map((nook) => ({ ...nook, room })))
  const hidden = new Set()
  const findable = ({ id, ready }) => hidden.has(id) && (ready?.() ?? true) // some are behind something else first
  let glint = 2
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
  // Whether something is right in front of him, and how far. far: as far as he can see or reach.
  const inReach = (ray, { center, radius }, far = 2.95) => {
    const along = center.clone().sub(ray.origin).dot(ray.direction)
    return along > 0 && along < far && ray.distanceToPoint(center) < radius ? along : null
  }

  return {
    roots, rooms, doors, lamps, shades, sun, sky, here, inReach,
    get drawn() { return drawn },
    pokeables: [...Object.values(rooms).flatMap((each) => each.pokeables ?? []), ...doors.pokeables],
    // Someone's room: the middle of it, for pointing at.
    middle(name) {
      const { minX, maxX, minZ, maxZ, floor = 0 } = house.rooms[name]
      return new THREE.Vector3((minX + maxX) / 2, floor + 1.4, (minZ + maxZ) / 2)
    },
    // Whether someone is in a room you can look into. Doors are in both of theirs.
    sees(someone) {
      const { x, y, z } = someone.center
      return doors.pokeables.includes(someone) || (roots[house.roomAt(x, z, y)]?.visible ?? true)
    },
    showAll: () => Object.values(roots).forEach((root) => (root.visible = true)),
    // The way to a spot in another room starts at a door.
    wayTo(at) {
      const door = house.way(here(), house.roomAt(at.x, at.z, at.y) ?? 'outside')
      return door ? new THREE.Vector3(door.x, door.floor + 1.75, door.z).lerp(new THREE.Vector3(clean.body.x, clean.body.y + 1.75, clean.body.z), 0.14) : at
    },
    // The hiding place he's looking at, if there's still something in it: { words, run }.
    nookAt(ray, far) {
      const [found] = nooks.filter((nook) => findable(nook) && roots[nook.room].visible).map((each) => ({ each, along: inReach(ray, each, Math.min(2.95, far + 0.2)) })).filter(({ along }) => along).sort((a, b) => a.along - b.along)
      return found ? { words: found.each.words, run: () => search(found.each) } : null
    },
    // Opens doors, and works out what he can see from here. Do this before anything else in the house moves.
    // flying: things in the air. residents: whoever lives here and is on the move.
    look(dt, { flying = [], residents = [], mouth, time }) {
      doors.update(dt, world, { body: clean.body, flying, residents, speaker: mouth.speaker, open: mouth.open })
      const room = here()
      seen = house.seen(room, doors.open())
      frame.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
      drawn = house.seen(room, doors.open(), inView)
      for (const [name, each] of Object.entries(rooms)) {
        roots[name].visible = drawn.includes(name)
        if (!roots[name].visible) continue
        each.talk?.(mouth.speaker, mouth.open)
        each.update?.(dt, time, world)
      }
      doors.show(drawn)
      return drawn
    },
    // Light and hidden money. Do this after everything has moved. dark: how far the lights are down, 0 to 1.
    glow(dt, dark = 0) {
      const room = here()
      sky.intensity = bright * (1 - 0.68 * dark)
      sun.intensity = full * (1 - 0.94 * dark)
      for (const { shade, between } of shades) shade.visible = !between.every((name) => drawn.includes(name))
      for (const picture of views) picture.visible = !drawn.includes('outside')
      light(dt)
      follow()
      // Hidden things give themselves away, a little.
      hidden.clear()
      for (const id of session().hidden()) hidden.add(id)
      for (const { id, restless } of nooks) restless(hidden.has(id))
      const shy = nooks.filter((nook) => nook.room === room && findable(nook))
      if (shy.length && (glint -= dt) < 0) {
        glint = 2.6 + Math.random() * 2
        particles.stars(shy[Math.floor(Math.random() * shy.length)].from, 2, 0.16)
      }
    },
  }
}
