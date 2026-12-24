// Rules for things you can pick up and throw. No graphics.

const GRAVITY = 9.8
const THICK = 0.06 // half the height of a thing lying down
const WIDE = 0.1 // how close its middle can get to a wall
const BOUNCE = 0.42
const GRIP = 0.55 // how much sideways speed survives a bounce on the floor
const SETTLED = 0.35 // meters per second
const TUGS = 2 // pulls it takes to straighten the sheet, and again for the blanket
const NEAR_MISS = 0.55 // meters from where it belongs that still count

// bounds, solids, basket and bed are plain boxes and circles, in meters. Solids stand on the floor, unless they have a bottom. Things float on the ones that are water.
// saved: what save() gave last time, if there was a last time.
export function createTossing({ things = [], bounds, solids = [], basket, bed, announce, saved }) {
  // Where each kind of thing belongs: aim for the middle, let go of it inside the box.
  const homes = {
    basket: basket && {
      minX: basket.x - basket.radius, maxX: basket.x + basket.radius,
      minZ: basket.z - basket.radius, maxZ: basket.z + basket.radius, top: basket.rim,
    },
    bed,
  }
  const obstacles = [...solids, ...Object.values(homes).filter(Boolean)]
  const all = things.map(({ id, goes, at: [x, y, z] }) => ({ id, goes, x, y: y + THICK, z, vx: 0, vy: 0, vz: 0, state: 'resting' }))
  for (const thing of all) {
    const was = saved?.things?.[thing.id]
    if (was === 'away') thing.state = 'away'
    else if (Array.isArray(was) && was.length === 3 && was.every(Number.isFinite)) {
      // Let go of it where it was, and it settles by itself.
      ;[thing.x, thing.y, thing.z] = was
      thing.state = 'flying'
    }
  }
  const find = (id) => all.find((thing) => thing.id === id)
  // by: whose hands it's in, if there's more than one person here.
  const held = (by) => all.find((thing) => thing.state === 'held' && thing.by === by) ?? null

  function step(thing, dt) {
    thing.vy -= GRAVITY * dt
    thing.x += thing.vx * dt
    thing.y += thing.vy * dt
    thing.z += thing.vz * dt
    const home = homes[thing.goes]
    if (home && thing.vy < 0 && thing.y < home.top + 2 * THICK && outside(home, thing.x, thing.z) < WIDE) return putAway(thing)
    stayInside(thing)
    for (const solid of obstacles) pushOut(thing, solid)
  }

  // How far a spot is from a box, seen from above.
  const outside = ({ minX, maxX, minZ, maxZ }, x, z) => Math.hypot(Math.max(minX - x, 0, x - maxX), Math.max(minZ - z, 0, z - maxZ))
  const middle = ({ minX, maxX, minZ, maxZ }) => [(minX + maxX) / 2, (minZ + maxZ) / 2]

  function putAway(thing) {
    thing.vx = thing.vy = thing.vz = 0
    thing.state = 'away'
    announce({ type: 'landed', thing: thing.id, in: thing.goes })
    if (thing.goes === 'bed') checkBed()
    else if (tidied('basket') === 1) announce({ type: 'finished', surface: 'laundry' })
  }

  // Making the bed: sheet, then blanket. The pillow can go on whenever you like.
  const pulls = { sheet: 0, blanket: 0 }
  for (const name of Object.keys(pulls)) if (Number.isInteger(saved?.pulls?.[name])) pulls[name] = Math.min(TUGS, Math.max(0, saved.pulls[name]))
  const made = () => (pulls.sheet + pulls.blanket + tidied('bed')) / (2 * TUGS + 1)
  const checkBed = () => made() === 1 && announce({ type: 'finished', surface: 'bed' })
  function tug() {
    const cover = Object.keys(pulls).find((name) => pulls[name] < TUGS)
    if (!cover) return null
    pulls[cover]++
    checkBed()
    return cover
  }
  // Somebody at another computer pulled it up this far.
  function tugged(cover, pulled) {
    if (!(pulls[cover] < pulled)) return
    pulls[cover] = Math.min(TUGS, pulled)
    checkBed()
  }
  // The share of things that belong somewhere and are there, from 0 to 1.
  function tidied(place) {
    const mine = all.filter((thing) => thing.goes === place)
    return mine.length ? mine.filter((thing) => thing.state === 'away').length / mine.length : 1
  }

  // Whether furniture is in the way during the next bit of time.
  function blocked({ x, y, z, vx, vy, vz }, time) {
    for (let t = 0; t < time; t += 0.02) {
      const at = [x + vx * t, y + vy * t - (GRAVITY * t * t) / 2, z + vz * t]
      if (solids.some((solid) => outside(solid, at[0], at[2]) === 0 && at[1] < solid.top && at[1] > (solid.bottom ?? 0))) return true
    }
    return false
  }

  // Bends a throw that would only just miss.
  function helpAlong(thing) {
    const home = homes[thing.goes]
    if (!home) return
    const drop = thing.vy ** 2 + 2 * GRAVITY * (thing.y - home.top)
    if (drop < 0) return // never gets that high
    const time = (thing.vy + Math.sqrt(drop)) / GRAVITY
    const [x, z] = [thing.x + thing.vx * time, thing.z + thing.vz * time]
    const [mx, mz] = middle(home)
    if (outside(home, x, z) > NEAR_MISS || blocked(thing, time)) return
    thing.vx = (mx - thing.x) / time
    thing.vz = (mz - thing.z) / time
  }

  function hit(thing, axis, push) {
    const speed = thing[`v${axis}`]
    if (speed * push < 0) thing[`v${axis}`] = -speed * BOUNCE
  }

  // Lands on something flat: hops a few times, then lies still.
  function land(thing, height) {
    thing.y = height
    if (thing.vy > 0) return
    hit(thing, 'y', 1)
    thing.vx *= GRIP
    thing.vz *= GRIP
    if (Math.hypot(thing.vx, thing.vy, thing.vz) > SETTLED) return
    thing.vx = thing.vy = thing.vz = 0
    thing.state = 'resting'
  }

  // No hopping on water.
  function splash(thing, height) {
    thing.y = height
    thing.vx = thing.vy = thing.vz = 0
    thing.state = 'resting'
    announce({ type: 'splash', thing: thing.id })
  }

  function stayInside(thing) {
    for (const [axis, low, high] of [['x', bounds.minX, bounds.maxX], ['z', bounds.minZ, bounds.maxZ]]) {
      if (thing[axis] < low + WIDE) {
        thing[axis] = low + WIDE
        hit(thing, axis, 1)
      } else if (thing[axis] > high - WIDE) {
        thing[axis] = high - WIDE
        hit(thing, axis, -1)
      }
    }
    if (thing.y > bounds.height - WIDE) {
      thing.y = bounds.height - WIDE
      hit(thing, 'y', -1)
    }
    if (thing.y < THICK) land(thing, THICK)
  }

  // Leaves a solid box through whichever side is nearest, but never into a wall.
  function pushOut(thing, { minX, maxX, minZ, maxZ, top, bottom = -Infinity, water }) {
    const { x, y, z } = thing
    if (x <= minX - WIDE || x >= maxX + WIDE || z <= minZ - WIDE || z >= maxZ + WIDE || y >= top + THICK || y <= bottom - THICK) return
    const ways = [
      ['x', minX - WIDE, -1, minX - 2 * WIDE > bounds.minX],
      ['x', maxX + WIDE, 1, maxX + 2 * WIDE < bounds.maxX],
      ['z', minZ - WIDE, -1, minZ - 2 * WIDE > bounds.minZ],
      ['z', maxZ + WIDE, 1, maxZ + 2 * WIDE < bounds.maxZ],
      ['y', top + THICK, 1, true],
      ['y', bottom - THICK, -1, true],
    ].filter((way) => way[3]).sort((a, b) => Math.abs(a[1] - thing[a[0]]) - Math.abs(b[1] - thing[b[0]]))
    const [axis, edge, push] = ways[0]
    if (axis === 'y' && push > 0) return water ? splash(thing, edge) : land(thing, edge)
    thing[axis] = edge
    hit(thing, axis, push)
  }

  return {
    // who: whoever is asking. Something in somebody else's hands says whose they are.
    list: (who) => all.map(({ id, goes, x, y, z, vx, vy, vz, state, by }) => ({ id, goes, x, y, z, speed: Math.hypot(vx, vy, vz), state, ...(state === 'held' && by !== who && { by }) })),
    held: (by) => held(by)?.id ?? null,
    holder: (id) => { const thing = find(id); return thing?.state === 'held' ? thing.by : null },
    // For whatever happened at another computer. give: it's in their hands now, wherever it was. away: it landed where it belongs.
    give(id, by) {
      const thing = find(id)
      if (!thing || thing.state === 'away') return false
      if (held(by) && held(by) !== thing) this.drop(by)
      Object.assign(thing, { state: 'held', by })
      return true
    },
    away: (id) => { const thing = find(id); if (thing && thing.state !== 'away') putAway(thing) },
    tugged,
    // Where everything is by now, for somebody else, and the way somebody else has it. Whatever is in the air will come down by itself.
    // named: what somebody is called there, or here.
    now: (named) => ({ things: Object.fromEntries(all.filter(({ state }) => state !== 'flying').map(({ id, state, by, x, y, z }) => [id, state === 'held' ? { by: named(by) } : state === 'away' ? 'away' : [x, y, z].map((each) => Math.round(each * 1000) / 1000)])), pulls: { ...pulls } }),
    adopt({ things: spots, pulls: pulled }, named) {
      for (const [cover, far] of Object.entries(pulled)) tugged(cover, far)
      for (const thing of all) {
        const spot = spots[thing.id]
        if (thing.state === 'away' || !spot) continue
        if (spot === 'away') putAway(thing)
        else if (spot.by) this.give(thing.id, named(spot.by))
        else if (thing.state === 'held') Object.assign(thing, { state: 'resting', by: undefined, x: spot[0], y: spot[1], z: spot[2] })
        else if (Array.isArray(spot) && thing.state === 'resting' && Math.hypot(spot[0] - thing.x, spot[1] - thing.y, spot[2] - thing.z) > 0.03) [thing.x, thing.y, thing.z] = spot
      }
    },
    pulls: () => ({ ...pulls }),
    save: () => ({
      things: Object.fromEntries(all.map(({ id, state, x, y, z }) => [id, state === 'away' ? 'away' : [x, y, z]])),
      pulls: { ...pulls },
    }),
    tidied,
    made,
    tug,
    // How far each cover is pulled up, from 0 to 1.
    covers: () => ({ sheet: pulls.sheet / TUGS, blanket: pulls.blanket / TUGS }),
    grab(id, by) {
      const thing = find(id)
      if (held(by) || !thing || thing.state === 'away' || thing.state === 'held') return false
      Object.assign(thing, { state: 'held', by })
      return true
    },
    // Whoever had it isn't here anymore, so it falls down where it came from.
    drop(by) {
      const thing = held(by)
      if (thing) Object.assign(thing, { state: 'flying', by: undefined })
    },
    // Throws the held thing in an arc that comes down where you aimed.
    toss({ from: [x, y, z], to }, by) {
      const thing = held(by)
      if (!thing) return
      const time = 0.28 + 0.13 * Math.hypot(to[0] - x, to[1] - y, to[2] - z)
      Object.assign(thing, {
        x, y, z, state: 'flying',
        vx: (to[0] - x) / time,
        vy: (to[1] - y) / time + (GRAVITY * time) / 2,
        vz: (to[2] - z) / time,
      })
      helpAlong(thing)
    },
    pass(dt) {
      const steps = Math.max(1, Math.ceil(dt * 240))
      for (const thing of all) for (let i = 0; i < steps && thing.state === 'flying'; i++) step(thing, dt / steps)
    },
  }
}
