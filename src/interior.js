// What every whole house needs, whoever lives there: rooms that are only drawn when you can see into them,
// three lamps that go where they're needed, sunshine that follows Clean around, and money in funny places.
import * as THREE from 'three'
import { DARK, createDaylight } from './daylight.js'
import { ease } from './look.js'
import { createDoors } from './doors.js'
import { createNooks, inReach } from './nooks.js'
import { createSky } from './sky.js'
import { sunshine } from './walls.js'

const LAMPS = 3 // as many as three, always, so opening a door never makes the computer stop and think
const SHINE = 3.4 // how bright they are

// house: from createHouse(). roots: { room: group }. rooms: { room: what its builder gave back }.
// looks, style: what the doors look like, see createDoors(). lit: { room: [color, x, y, z] } where a lamp hangs.
// sky: [color from above, color from below, how bright]. sun: { toward, wide, tall, at(room, body) } where the shadows are.
// night: what the dark looks like here, see createDaylight(). heavens: whether there's a real sky over the garden.
// tune(lamp, dt, stays): how bright a lamp is right now, if there's something special going on. Can also move and tint it.
export function createInterior(game, { scene, house, roots, rooms, looks, style, lit, sky: [above, below, bright], sun: { toward, wide, tall, at: middleOf }, tune, night, heavens = false }) {
  const { camera, clean, world } = game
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
      lamp.light.intensity = ease(lamp.light.intensity, stays ? power * (1 + 0.22 * DARK.value) : 0, stays ? 9 : 16, dt)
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
  const hour = createDaylight({ sun, fill: sky, air: [scene.background, scene.fog?.color].filter(Boolean), night: { shines: 0.3, fills: 0.52, ...night }, much: 0.8 }) // cozy, with the lamps on
  const firmament = heavens && createSky()
  if (firmament) scene.add(firmament.root)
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

  const nooks = createNooks(game, Object.entries(rooms).flatMap(([room, each]) => (each.nooks ?? []).map((nook) => ({ ...nook, room }))))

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
      if (door?.round) return new THREE.Vector3(door.x, door.floor + door.height / 2, door.z)
      return door ? new THREE.Vector3(door.x, door.floor + 1.75, door.z).lerp(new THREE.Vector3(clean.body.x, clean.body.y + 1.75, clean.body.z), 0.14) : at
    },
    nookAt: (ray, far) => nooks.at(ray, far, ({ room }) => roots[room].visible),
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
      if (firmament) {
        firmament.root.visible = drawn.includes('outside')
        if (firmament.root.visible) firmament.update(dt, time, { from: camera.position, calm: world.calm })
      }
      return drawn
    },
    // Light and hidden money. Do this after everything has moved. dark: how far the lights are down, 0 to 1.
    glow(dt, dark = 0) {
      const room = here()
      hour(dark)
      for (const { shade, between } of shades) shade.visible = !between.every((name) => drawn.includes(name))
      for (const picture of views) picture.visible = !drawn.includes('outside')
      light(dt)
      follow()
      nooks.update(dt, (nook) => nook.room === room)
    },
  }
}
