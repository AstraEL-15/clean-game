// What's in front of the crosshair: how far he can see, what he points at, who stands in the way, and where things come down that
// leave his hand. Nobody reaches through a wall or a closed door.
import * as THREE from 'three'

const FAR = 5.2 // meters that the water still has some strength left
const UP = new THREE.Vector3(0, 1, 0)

const cube = ({ minX, maxX, minZ, maxZ, top, bottom = 0, water }) => Object.assign(new THREE.Box3(new THREE.Vector3(minX, bottom, minZ), new THREE.Vector3(maxX, top, maxZ)), { water })
// Where thrown things can come down in a place.
function layOut({ basket, bed, bounds, solids, partitions = [] }) {
  const { x, z, radius, rim } = basket
  return {
    targets: { basket: cube({ minX: x - radius, maxX: x + radius, minZ: z - radius, maxZ: z + radius, top: rim }), ...(bed && { bed: cube(bed) }) },
    walls: cube({ ...bounds, top: bounds.height }),
    furniture: solids.map(cube),
    partitions: partitions.map(cube),
  }
}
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

// further(): how much longer his arm is than usual. others(): who came along, next to everybody who belongs here.
export function createAim(game, { further, others }) {
  const { camera, clean } = game
  const water = { to: new THREE.Vector3(), normal: new THREE.Vector3(), hits: false, someone: null }
  const wallAt = new THREE.Vector3()
  const between = new THREE.Ray()
  const spot = new THREE.Vector3()
  let layout
  const shut = () => game.home().shut?.() ?? []
  const inTheWay = () => game.home().blocks?.(clean.body.y) ?? game.home().colliders

  // How far you can see that way before there's a wall or a closed door.
  function sight(ray) {
    let far = Infinity
    for (const area of [...layout.partitions, ...shut()]) if (ray.intersectBox(area, wallAt)) far = Math.min(far, wallAt.distanceTo(ray.origin))
    return far
  }
  function wallBetween(from, to) {
    between.origin.copy(from)
    const far = between.direction.copy(to).sub(from).length()
    between.direction.divideScalar(far)
    return sight(between) < far
  }
  // How many walls and shut doors there are between him and a spot.
  function wallsTo(spot) {
    const far = spot.distanceTo(camera.position)
    between.set(camera.position, spot.clone().sub(camera.position).normalize())
    return [...layout.partitions, ...shut()].filter((area) => between.intersectBox(area, wallAt) && wallAt.distanceTo(between.origin) < far).length
  }

  // How far he gets with what he's holding. undefined: as far as that mess allows.
  function reachTo({ mess }, asked) {
    if (['dust', 'fog'].includes(mess)) return asked ?? (game.tool() === 'rag' ? 2.6 + further() : undefined)
    if (mess === 'grime') return game.tool() === 'washer' ? FAR : 2.6
  }
  // What you're pointing at: a cleanable surface, or null.
  function lookedAt(ray, reach) {
    let best = null
    const far = sight(ray)
    for (const [id, place] of Object.entries(game.home().places)) {
      const spot = place.aim(ray, reachTo(place, reach))
      if (!spot) continue
      const along = place.toWorld(spot).distanceTo(ray.origin)
      if (place.patch && layout.furniture.some((solid) => !solid.water && ray.intersectBox(solid, wallAt) && wallAt.distanceTo(ray.origin) < along - 0.2)) continue // there's something in front of it, and it isn't water
      if (along < far && (!best || along < best.along)) best = { id, spot, along }
    }
    return best
  }
  function pokeTarget(ray, reach = 2.9 + further()) {
    let best = null
    const { pokeables, sees } = game.home()
    const far = Math.min(reach, sight(ray) + 0.25) // people stand right up against walls
    for (const thing of [...pokeables, ...others()]) {
      if (thing.gone) continue
      const center = thing.center
      const along = center.clone().sub(ray.origin).dot(ray.direction)
      if (along < 0 || along > far || ray.distanceToPoint(center) > thing.radius || sees?.(thing) === false) continue
      if (!best || along < best.along) best = { thing, along, center }
    }
    return best
  }
  // Somebody in front of what he's pointing at.
  function someoneBefore(hit, ray) {
    const target = pokeTarget(ray, game.tool() === 'washer' ? FAR : undefined)
    return target && (!hit || target.along < hit.along) ? target : null
  }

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
    for (const area of [...layout.furniture, ...shut()]) consider(area, null)
    return best
  }
  // The loose thing you're pointing at, if it's close enough to grab.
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

  // The walls around him right now. In a house, that's the room he's in.
  function roomBounds() {
    const { bounds, height, rooms, roomAt } = game.home().plan
    const room = rooms?.[roomAt(clean.body.x, clean.body.z, clean.body.y)]
    if (!room) return bounds
    const { floor = 0, tall = height } = room
    return { ...room, floor, height: floor + tall }
  }
  // How far it is to whatever is straight ahead of Clean, up to a bit more than an arm's length.
  function roomAhead() {
    const [dx, dz] = [-Math.sin(clean.look.yaw), -Math.cos(clean.look.yaw)]
    const solid = inTheWay()
    const { minX, maxX, minZ, maxZ } = game.home().plan.bounds
    for (let far = 0.2; far < 1; far += 0.05) {
      const [x, z] = [clean.body.x + dx * far, clean.body.z + dz * far]
      if (x < minX || x > maxX || z < minZ || z > maxZ || solid.some((c) => x > c.minX && x < c.maxX && z > c.minZ && z < c.maxZ)) return far
    }
    return 1
  }

  // Where the water would go: onto the mess, onto somebody, or onto whatever is behind that. It's in water, afterwards.
  function hose(ray, hit, someone, spot) {
    water.someone = someone
    water.hits = true
    if (hit && !someone) {
      const place = game.home().places[hit.id]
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
    for (const area of [...layout.partitions, ...layout.furniture, ...shut()]) {
      if (!ray.intersectBox(area, wallAt)) continue
      const along = wallAt.distanceTo(ray.origin)
      if (along >= far) continue
      far = along
      water.hits = true
      facing(area, wallAt, water.normal)
    }
    // The floor, whatever shape that has.
    const { ground } = game.home().plan
    const floorAt = ({ x, z }) => ground?.(x, z, clean.body.y) ?? 0
    for (let along = 0.4; along < far; along += 0.15) {
      water.to.copy(ray.origin).addScaledVector(ray.direction, along)
      if (water.to.y > floorAt(water.to)) continue
      const over = ray.direction.y < -0.02 ? (floorAt(water.to) - water.to.y) / -ray.direction.y : 0
      far = Math.max(0.3, along - over)
      water.hits = true
      water.normal.copy(UP)
      break
    }
    water.to.copy(ray.origin).addScaledVector(ray.direction, far)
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
    return at.addScaledVector(spot.set(Math.cos(clean.look.yaw), 0, -Math.sin(clean.look.yaw)), 0.16).setY(at.y - 0.16)
  }
  // Where the end of a long tool goes when it isn't cleaning. fits: whether it could clean what he points at. on: whether he's trying to.
  function restingReach(ray, hit, fits, on) {
    const home = game.home()
    const tool = game.tool()
    const bounds = tool === 'vacuum' ? home.plan.bounds : roomBounds() // the vacuum rolls through doorways, and bumps into walls by itself
    const inRoom = (at) => at.set(
      Math.min(bounds.maxX - 0.1, Math.max(bounds.minX + 0.1, at.x)),
      Math.min(bounds.height - 0.06, Math.max((bounds.floor ?? 0) + 0.01, at.y)),
      Math.min(bounds.maxZ - 0.1, Math.max(bounds.minZ + 0.1, at.z)),
    )
    const place = home.places[hit?.id]
    if (fits) return { at: place.toWorld(hit.spot, tool === 'duster' ? 0.24 : 0), grounded: true, above: place.normal?.([0, 0]).y < -0.5 }
    const someone = on && someoneBefore(hit, ray)
    if (someone) return { at: inRoom(ray.origin.clone().addScaledVector(ray.direction, someone.along * 0.85)), grounded: false }
    if (on && hit && place.mess !== 'cobwebs' && place.mess !== 'crumbs') return { at: place.toWorld(hit.spot, 0.06), grounded: false }
    const ahead = new THREE.Vector3(-Math.sin(clean.look.yaw), 0, -Math.cos(clean.look.yaw))
    if (home.water && tool !== 'duster') return { at: inRoom(floats(ray)), grounded: false }
    if (tool === 'duster') {
      const at = camera.position.clone().addScaledVector(ray.direction, 1.05).addScaledVector(new THREE.Vector3(-ahead.z, 0, ahead.x), 0.34)
      at.y += 0.27
      return { at: inRoom(at), grounded: false }
    }
    // The vacuum rolls along the floor and stops at furniture.
    const solid = inTheWay()
    const down = ray.direction.y < -0.02 ? (clean.body.y + 0.02 - ray.origin.y) / ray.direction.y : 9
    const far = Math.min(1.9, Math.max(0.75, down < 9 ? down * Math.hypot(ray.direction.x, ray.direction.z) : 1.4))
    const at = clean.body.clone()
    for (let step = 0; step < 24; step++) {
      const next = at.clone().addScaledVector(ahead, far / 24)
      if (solid.some((c) => next.x > c.minX - 0.1 && next.x < c.maxX + 0.1 && next.z > c.minZ - 0.1 && next.z < c.maxZ + 0.1)) break
      at.copy(next)
    }
    at.y = (home.plan.ground?.(at.x, at.z, clean.body.y) ?? 0) + 0.01 // it rolls up and down stairs, too
    return { at: inRoom(at), grounded: true }
  }

  return {
    // He just walked into a place.
    enter: () => void (layout = layOut(game.home().plan)),
    sight, wallBetween, wallsTo, lookedAt, pokeTarget, someoneBefore, landing, thingBefore, roomBounds, roomAhead, water, hose, restingReach,
  }
}
