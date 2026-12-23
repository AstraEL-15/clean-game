// Walks around Ms. Germaphobe's house with real key presses. Import from the console on localhost, once he's at her place.
import { binTissues, cleanBubble, cleanPartyRug, cleanTable, click, goOut, key, listen, lookAt, stand, step, tap, thing, timing, verb } from './helpers.browser.js'
import { Matrix4 } from 'three'
const T = window.testing
const { plan } = T.home
const where = () => plan.roomAt(T.clean.body.x, T.clean.body.z, T.clean.body.y)
const floorOf = (name) => plan.rooms[name].floor ?? 0
const drawn = () => Object.entries(T.home.parts.roots).filter(([, root]) => root.visible).map(([name]) => name)
const round = (list) => list.map((n) => +n.toFixed(2))

// Ways through the house, as spots to walk to.
const GATE = [11.6, 4]
export const WAYS = {
  in: [[4.5, 4], [0.9, 4]],
  living: [[0.9, 4], [0.9, 2], [0.9, 0.9]],
  kitchen: [[0.9, 3.9], [1.25, 4.3], [1.25, 6], [0.9, 8]],
  laundry: [[1.25, 6], [1.25, 4.3], [-2.05, 4.3], [-2.05, 6.2], [-3.2, 7]],
  up: [[-2.05, 6.2], [-2.05, 4.3], [-2.6, 3.46], [-5.9, 3.46], [-5.9, 4.57], [-2.4, 4.57]],
  bedroom: [[-0.6, 4], [-0.6, 1.6], [0.6, 0.6]],
  bathroom: [[-0.6, 1.6], [-0.6, 4], [0.5, 4.2], [0.5, 6.4]],
  down: [[0.5, 4.2], [-2.4, 4.57], [-5.9, 4.57], [-5.9, 3.46], [-2.6, 3.46]],
  out: [[-0.5, 4], [4.2, 4]],
  garage: [[4.6, -5.1], [2.7, -5.1], [2.2, -3.6]],
  around: [[4.6, -5.1], [4.6, -9], [-3, -9], [-3, -4.4], [-7.6, -2], [-7.6, 6.6], [-5.6, 10.8], [4.6, 11], [4.6, 5]],
  home: [GATE],
}

// Turns toward each spot and walks there. Says how long it took, or where he got stuck.
export function walk(spots, look = () => {}) {
  let frames = 0
  for (const [x, z] of spots) {
    key('keydown', 'KeyW')
    let left = 420
    while (Math.hypot(T.clean.body.x - x, T.clean.body.z - z) > 0.16 && left--) {
      T.clean.look.yaw = Math.atan2(T.clean.body.x - x, T.clean.body.z - z)
      T.clean.look.pitch = -0.05
      step()
      frames++
      look()
    }
    if (left < 0) {
      key('keyup', 'KeyW')
      return { stuck: T.clean.body.toArray().map((n) => +n.toFixed(2)), goingTo: [x, z] }
    }
  }
  key('keyup', 'KeyW')
  const room = where()
  step(20) // until he stands still
  return { room, seconds: +(frames / 60).toFixed(1) }
}

// Through every door, up and down the stairs and all the way around the house, watching which rooms are drawn.
export function tour() {
  const seen = new Set()
  const look = () => seen.add(`${where()}: ${drawn().join('+')}`)
  stand(...GATE, Math.PI / 2, 0)
  return { ...Object.fromEntries(Object.entries(WAYS).map(([name, spots]) => [name, walk(spots, look)])), seen: [...seen] }
}

// Up and down the stairs. How much his eyes jump from one frame to the next says how smooth it is.
export function stairs({ run = false, jump = false } = {}) {
  stand(-2.2, 3.46, Math.PI / 2, 0)
  if (run) key('keydown', 'ShiftLeft')
  const steps = []
  let last = T.clean.body.y
  let frames = 0
  const look = () => {
    steps.push(Math.abs(T.clean.body.y - last))
    last = T.clean.body.y
    if (jump && ++frames % 25 === 0) tap('Space')
  }
  const up = walk(WAYS.up.slice(2), look)
  const down = walk(WAYS.down.slice(1), look)
  key('keyup', 'ShiftLeft')
  return { up, down, biggest: +Math.max(...steps).toFixed(3), end: round(T.clean.body.toArray()) }
}

// Walks up to her and hears her out, so he has his tools and the tissues show.
export function meet() {
  stand(1.35, 0.3, 0, 0)
  const her = T.home.guide()
  if (her) lookAt(her.x, her.y, her.z)
  tap('KeyE')
  return listen(60)
}

// Presses (and jumps) against every wall, fence and railing, to find gaps.
export function push(jumping = false) {
  const draw = T.renderer.render
  T.renderer.render = () => {} // nobody's watching
  const escaped = []
  const spots = Object.entries(plan.rooms).filter(([name]) => name !== 'outside').map(([name, box]) => [name, (box.minX + box.maxX) / 2, (box.minZ + box.maxZ) / 2])
  for (const spot of [[6, 9], [8, -9], [-9, -8], [-9, 10], [-8, 2], [10, 1]]) spots.push(['outside', ...spot])
  for (const along of [-3.8, -5, -6]) spots.push(['stairwell', along, 3.4], ['stairwell', along, 4.6])
  for (const [name, x, z] of spots) {
    for (let i = 0; i < 16; i++) {
      stand(x, z, (i / 16) * Math.PI * 2, 0, plan.ground(x, z, name === 'stairwell' ? 4 : floorOf(name)))
      key('keydown', 'KeyW')
      for (let n = 0; n < (name === 'outside' ? 7 : 3); n++) {
        if (jumping) tap('Space')
        step(38)
      }
      key('keyup', 'KeyW')
      step(30)
      const { x: ax, y: ay, z: az } = T.clean.body
      const between = plan.doors.some((door) => Math.hypot(ax - door.x, az - door.z) < door.width / 2 + 0.2 && Math.abs(ay - door.floor) < 0.5)
      const { bounds } = plan
      if ((!where() && !between) || ay < -0.01 || Math.abs(ay - plan.ground(ax, az, ay + 0.1)) > 1.6 || ax < bounds.minX || ax > bounds.maxX || az < bounds.minZ || az > bounds.maxZ) escaped.push([name, i, ...round([ax, ay, az])])
    }
  }
  T.renderer.render = draw
  return escaped.length ? escaped : `nobody got through a wall, from ${spots.length * 16} tries`
}

// Runs and jumps around blindly, like someone who found the keyboard with an elbow. He should never fall through, get out or get stuck.
export function wander(from, minutes = 2, seed = 1) {
  const draw = T.renderer.render
  T.renderer.render = () => {}
  let n = seed
  const roll = () => (n = (n * 16807) % 2147483647) / 2147483647
  const [x, z, y = 0] = from
  stand(x, z, 0, 0, y)
  key('keydown', 'KeyW')
  key('keydown', 'ShiftLeft')
  const been = {}
  const trouble = []
  let box = null
  for (let second = 0; second < minutes * 60; second++) {
    T.clean.look.yaw = roll() * Math.PI * 2
    if (roll() < 0.6) tap('Space')
    step(60)
    const { x: ax, y: ay, z: az } = T.clean.body
    been[where() ?? 'doorway'] = (been[where() ?? 'doorway'] ?? 0) + 1
    if (ay < -0.01 || ay < plan.ground(ax, az, ay + 0.1) - 0.05) trouble.push(['fell', ...round([ax, ay, az])])
    box = second % 15 ? { minX: Math.min(box.minX, ax), maxX: Math.max(box.maxX, ax), minZ: Math.min(box.minZ, az), maxZ: Math.max(box.maxZ, az) } : { minX: ax, maxX: ax, minZ: az, maxZ: az }
    if (second % 15 === 14 && Math.max(box.maxX - box.minX, box.maxZ - box.minZ) < 0.5) trouble.push(['stuck', ...round([ax, ay, az])])
  }
  key('keyup', 'KeyW')
  key('keyup', 'ShiftLeft')
  T.renderer.render = draw
  return { been, trouble }
}

const roomOf = ({ x, y = 0, z }) => plan.roomAt(x, z, y)
// A spot in the same room, about as far from someone as a visitor would stand, with nothing in between.
function before({ x, y = 0, z }, away = 1.25) {
  const room = roomOf({ x, y, z })
  let best = null
  for (let i = 0; i < 48; i++) {
    const [px, pz] = [x + Math.sin((i / 24) * Math.PI) * away * (i < 24 ? 1 : 1.35), z + Math.cos((i / 24) * Math.PI) * away * (i < 24 ? 1 : 1.35)]
    if (plan.roomAt(px, pz, y) !== room) continue
    const floor = plan.ground(px, pz, room === 'stairwell' ? 9 : floorOf(room)) // on the stairs, never under them
    if (room === 'stairwell' && Math.abs(floor - y) > 1) continue
    if (T.home.blocks(floor).some((c) => px > c.minX - 0.3 && px < c.maxX + 0.3 && pz > c.minZ - 0.3 && pz < c.maxZ + 0.3)) continue
    const box = plan.rooms[room]
    const middle = Math.hypot(px - (box.minX + box.maxX) / 2, pz - (box.minZ + box.maxZ) / 2) * (room === 'outside' ? -1 : 1)
    if (!best || middle < best.middle) best = { middle, at: [px, pz], floor }
  }
  return best && [...best.at, 0, 0, best.floor]
}

// Clicks on every door from both sides.
export async function knock() {
  const out = {}
  for (const door of plan.doors.filter(({ arch }) => !arch)) {
    out[door.id] = []
    for (const side of [-1, 1]) {
      const [x, z] = door.across === 'x' ? [door.x + side * 1.5, door.z] : [door.x, door.z + side * 1.5]
      const someone = T.pokeables.find(({ who }) => who.name === (door.id === 'Lucinda' ? 'Loo-cinda' : door.id))
      stand(x, z, 0, 0, door.floor)
      T.screen.hush()
      await click(someone.who.name)
      step(10)
      out[door.id].push(`${where()}: ${document.getElementById('says').children[0].textContent}`)
      step(90)
    }
  }
  return out
}

// Clicks on everyone with each tool he has, and checks that they're the one who answers.
export async function everyone(tools = ['Digit1']) {
  const out = {}
  for (const { who, center } of T.pokeables) {
    const at = before(center)
    if (!at) {
      out[who.name] = 'nowhere to stand'
      continue
    }
    stand(...at)
    out[who.name] = []
    for (const tool of tools) {
      tap(tool)
      step(40)
      T.screen.hush()
      await click(who.name)
      step(20)
      const [name, words] = document.getElementById('says').children
      step(150)
      out[who.name].push(name.textContent === who.name ? words.textContent : `WRONG: ${name.textContent}: ${words.textContent}`)
    }
  }
  return out
}

// Looks in every direction from many spots. Nobody in a room he can't see into may be in reach.
export function reaches(turns = 12) {
  const wrong = new Set()
  let looks = 0
  let found = 0
  for (const [name, box] of Object.entries(plan.rooms)) {
    const spots = name === 'outside'
      ? [[3.6, 1], [3.6, 7], [3.6, -5], [1, -7.9], [-3.5, 0], [-1.5, -5], [-7.1, 4], [-5.2, 7], [1, 10.4], [-1.6, 9], [3.6, 4], [12, 4]]
      : [0.08, 0.3, 0.5, 0.7, 0.92].flatMap((across) => [0.1, 0.5, 0.9].map((along) => [box.minX + (box.maxX - box.minX) * across, box.minZ + (box.maxZ - box.minZ) * along]))
    for (const [x, z] of spots) {
      stand(x, z, 0, 0, plan.ground(x, z, name === 'stairwell' ? 4 : floorOf(name)))
      for (let i = 0; i < turns; i++) for (const pitch of [-0.7, -0.25, 0.1, 0.8]) {
        Object.assign(T.clean.look, { yaw: (i / turns) * Math.PI * 2, pitch })
        T.run(1 / 60)
        const here = where()
        const seen = drawn()
        const { surface, someone, offer } = T.aimed()
        const who = T.pokeables.find((each) => each.who.name === someone)
        looks++
        if (someone || surface || offer) found++
        if (who && !plan.doors.some((door) => door.id === someone || who.who.name === 'Loo-cinda') && !seen.includes(roomOf(who.center))) wrong.add(`${here}: ${someone}`)
        const hers = T.home.parts.day.rooms().some((room) => seen.includes(room))
        if (surface && !(surface === 'bubble' ? hers : seen.includes('living'))) wrong.add(`${here}: ${surface}`)
        if (offer && (/Germaphobe/.test(offer) ? !hers : /cushion|Grandpa|pot/.test(offer) && !seen.includes('living'))) wrong.add(`${here}: ${offer}`)
      }
    }
  }
  return { looks, found, wrong: [...wrong] }
}

// Finds every bit of hidden money the way a player would: stand near, look, press E.
export function treasures() {
  const out = {}
  for (const [id, at] of Object.entries(T.home.plan.nooks)) {
    const near = before({ x: at[0], y: at[1], z: at[2] }, 0.95) ?? before({ x: at[0], y: at[1], z: at[2] }, 1.75)
    if (!near) { out[id] = 'nowhere to stand'; continue }
    stand(...near)
    T.screen.hush()
    lookAt(...at)
    step(4)
    const offered = verb()
    const was = T.session().money()
    tap('KeyE')
    step(150)
    lookAt(...at)
    out[id] = `${offered} -> $${T.session().money() - was}, then "${verb()}"`
  }
  return out
}

// The whole job, on foot: in at the garden gate, through the list, paid, and out again.
export async function wholeJob(seed = 0) {
  const out = { arrived: T.at, room: where() }
  out.toHer = walk([...WAYS.in, [0.9, 2], [1.35, 0.3]])
  const her = T.home.guide()
  if (her) lookAt(her.x, her.y, her.z)
  out.offered = verb()
  tap('KeyE')
  out.talk = listen(60)
  out.tools = T.session().tools()
  out.table = await cleanTable(seed)
  out.rug = await cleanPartyRug()
  out.tissues = await binTissues()
  out.curb = carryOut()
  out.bubble = await cleanBubble()
  out.paying = listen(60)
  out.money = T.session().money()
  out.hint = document.getElementById('hint').textContent
  out.arrow = (T.home.guide() || null)?.toArray()
  out.toGate = walk([[1, 1], [0.9, 2], [0.9, 4], [4.2, 4]])
  out.arrowOutside = (T.home.guide() || null)?.toArray()
  walk([GATE])
  out.arrowAfter = Boolean(T.home.guide())
  lookAt(12.9, 0.8, 4)
  out.door = verb()
  out.home = goOut()
  return out
}

// Carries the full bin out to the curb on foot, and comes back in. Says what was offered and what he had to say.
export function carryOut() {
  const heard = new Set()
  const listen = () => {
    const [who, words] = document.getElementById('says').children
    if (who.textContent === 'Dustin Bin' && words.textContent.length > 12) heard.add(words.textContent.slice(0, 13))
  }
  stand(1.5, 0.35, 0, 0)
  lookAt(...T.home.bin.center.toArray())
  const out = { offered: verb() }
  tap('KeyE')
  step(20)
  out.carrying = T.haul.holding
  out.there = walk([[0.9, 1.6], [0.9, 4], [4.2, 4], [10.8, 3.2]], listen)
  lookAt(...T.home.curb.center.toArray())
  out.atCurb = verb()
  tap('KeyE')
  step(130)
  out.done = T.session().cleanliness('curb')
  out.back = walk([[4.2, 4], [0.9, 4], [0.9, 1.6]])
  return { ...out, heard: [...heard], home: !T.home.bin.gone }
}

// How long frames take in every room and in every doorway.
export function speed(ratio = 2, only = null) {
  T.renderer.setPixelRatio(ratio)
  const spots = {
    living: [0.9, 2, 0.3], hallway: [2.5, 4, 1.57], 'hallway west': [-2.4, 4, -1.57], kitchen: [1.2, 5.8, 3.14], laundry: [-1.9, 5.8, 2.7],
    'living door': [0.9, 3.7, 0], 'kitchen door': [1.25, 4.4, 3.14], 'laundry door': [-2.05, 4.3, 3.14], 'three rooms': [1.25, 5.9, 0.15],
    stairs: [-3.5, 3.46, 1.57], turn: [-6, 4.4, -1.57, 1.55], landing: [-2.4, 4, -1.57, 3.1], bedroom: [0, 2.2, 0, 3.1], bathroom: [0.5, 5.8, 3.14, 3.1], 'bedroom door': [-0.6, 3.6, 0, 3.1], 'bathroom door': [0.5, 4.3, 3.14, 3.1],
    gate: [11.6, 4, 1.57], 'front door': [4, 4, 1.57], 'front door inside': [2, 4, -1.57], drive: [5, -5.1, 1.57], garage: [2.6, -3.6, -1.2], pool: [-15, 3, -1.57], corner: [11.5, 13, 0.75],
  }
  const out = { size: `${T.renderer.domElement.width}x${T.renderer.domElement.height}`, programs: T.renderer.info.programs.length }
  for (const [name, [x, z, yaw, y]] of Object.entries(spots)) {
    if (only && !only.includes(name)) continue
    stand(x, z, yaw, -0.1, y)
    step(30)
    const { average, p95 } = timing(60)
    const { calls, triangles } = T.renderer.info.render
    out[name] = `${average} ms, p95 ${p95}, ${calls} calls, ${Math.round(triangles / 1000)}k triangles, ${drawn().join('+')}`
  }
  out.programsAfter = T.renderer.info.programs.length
  T.renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  return out
}
// A walk through the whole house, frame by frame. Run it twice: only the first one can find things that weren't ready yet.
export function firstTour(ways = Object.keys(WAYS)) {
  stand(...GATE, Math.PI / 2, 0)
  const gl = T.renderer.getContext()
  const pixel = new Uint8Array(4)
  const all = []
  let last = performance.now()
  const look = () => {
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
    const now = performance.now()
    all.push([Math.round((now - last) * 10) / 10, where(), all.length])
    last = now
  }
  const ends = ways.map((name) => walk(WAYS[name], look)).map(({ room, stuck }) => room ?? stuck)
  const sorted = [...all].sort((a, b) => a[0] - b[0])
  return { ends, frames: all.length, median: sorted[Math.floor(all.length / 2)][0], p95: sorted[Math.floor(all.length * 0.95)][0], worst: sorted.slice(-6) }
}

// Carries a tissue around and throws it at closed doors, up and down the stairs, over the lawn and into the pool. Every one has to be findable again.
export function throwAround() {
  const out = {}
  const [{ id }] = T.session().things().filter(({ state }) => state !== 'away')
  const throws = {
    'closed living door': [[1.25, 3.35, 0], [0.9, 1.2, 2.8]], 'into the kitchen': [[1.25, 4.6, 0], [1.3, 0.4, 8.6]], 'laundry door': [[-2.05, 3.6, 0], [-2.05, 1.3, 5.2]],
    'up the stairs': [[-2.6, 3.46, 0], [-6, 2.2, 3.4]], 'from the turn, up': [[-6, 4.57, 1.55], [-3.4, 3.6, 4.57]], 'from the top, down': [[-2.7, 4.57, 3.1], [-6, 1.6, 4.57]], 'over the railing': [[-3.6, 4.57, 3.1], [-4, 1, 3.4]],
    bedroom: [[-0.6, 1.8, 3.1], [0, 3.9, -1.6]], bathroom: [[0.5, 6.4, 3.1], [2.35, 3.6, 8.45]], 'off the path': [[4, 4, 0], [8, 0.4, 7]], pool: [[-7.7, 3, 0], [-11.2, 0.4, 3]], 'at the fence': [[-13, 8, 0], [-16, 0.8, 9]], 'at the roof': [[5, 0, 0], [2, 7, 0]], garage: [[5, -5.1, 0], [2.6, 0.5, -3.6]],
  }
  for (const [name, [[x, z, y], at]] of Object.entries(throws)) {
    const from = thing(id)
    if (T.session().held() !== id) {
      const near = before(from, 0.9) ?? before(from, 1.5)
      if (!near) { out[name] = `nowhere to stand to pick it up at ${round([from.x, from.y, from.z])}`; continue }
      stand(...near)
      lookAt(from.x, from.y, from.z)
      tap('KeyE')
      step(14)
    }
    if (T.session().held() !== id) { out[name] = `could not pick it up at ${round([from.x, from.y, from.z])}`; continue }
    stand(x, z, 0, 0, y)
    lookAt(...at)
    tap('KeyE')
    step(170)
    const { state, ...end } = thing(id)
    out[name] = `${state} in ${roomOf(end)} at ${round([end.x, end.y, end.z])}, floor ${round([plan.ground(end.x, end.z, end.y)])}`
  }
  const last = thing(id)
  stand(...(before(last, 0.9) ?? before(last, 1.5)))
  lookAt(last.x, last.y, last.z)
  out.end = verb()
  return out
}

// Looks around from many spots and draws each view twice: only the rooms he's facing, and every room he could see. The pictures have to match.
export function sameView(spots = null, turns = 8) {
  const places = spots ?? [
    [0.9, 3.7], [0.9, 2], [1.25, 4.4], [1.25, 5.9], [-2.05, 4.4], [-2.05, 5.9], [2.2, 4], [4.2, 4], [-2.4, 3.6], [-3.6, 3.46], [-6, 4, 1.55], [-3.6, 4.57, 2.7], [-2.4, 4.5, 3.1], [-0.6, 3.6, 3.1], [-0.6, 1.8, 3.1], [0.5, 4.4, 3.1], [0.5, 6, 3.1], [4.4, -5.1], [2.4, -3.6],
  ]
  T.renderer.setPixelRatio(0.4)
  const gl = T.renderer.getContext()
  const [w, h] = [gl.drawingBufferWidth, gl.drawingBufferHeight]
  const shot = () => {
    T.renderer.render(T.home.scene, T.camera)
    const pixels = new Uint8Array(w * h * 4)
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
    return pixels
  }
  const { roots, doors } = T.home.parts
  const out = { views: 0, skipped: 0, different: [] }
  for (const [x, z, y = 0] of places) for (let i = 0; i < turns; i++) for (const pitch of [-0.5, 0.1]) {
    stand(x, z, (i / turns) * Math.PI * 2, pitch, y)
    step(20)
    const few = drawn()
    const all = plan.seen(where(), doors.open())
    out.views++
    if (few.length === all.length) continue
    out.skipped += all.length - few.length
    const a = shot()
    for (const name of all) roots[name].visible = true
    const { root: hers } = T.home.parts.her
    const shown = hers.visible
    hers.visible = T.home.parts.day.rooms().some((name) => all.includes(name))
    const shaded = T.home.parts.inside.shades.map(({ shade }) => shade.visible)
    for (const { shade, between } of T.home.parts.inside.shades) shade.visible = !between.every((name) => all.includes(name))
    doors.show(all)
    const b = shot()
    doors.show(few)
    hers.visible = shown
    for (const name of all) roots[name].visible = few.includes(name)
    T.home.parts.inside.shades.forEach(({ shade }, n) => (shade.visible = shaded[n]))
    let off = 0
    for (let p = 0; p < a.length; p += 4) if (Math.abs(a[p] - b[p]) + Math.abs(a[p + 1] - b[p + 1]) + Math.abs(a[p + 2] - b[p + 2]) > 24) off++
    if (off > (w * h) / 2000) out.different.push([where(), ...round([x, z, y]), i, pitch, `${((off / (w * h)) * 100).toFixed(2)}%`, `without ${all.filter((name) => !few.includes(name)).join('+')}`])
  }
  T.renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  return out
}
// Anything drawn once to get it ready has to be put away again: heaps that still show a piece where nobody ever put one.
export function leftovers() {
  step(3)
  const matrix = new Matrix4()
  const nowhere = new Matrix4()
  const out = []
  T.scene.traverse((thing) => {
    for (let up = thing; up; up = up.parent) if (!up.visible) return
    if (!thing.isInstancedMesh) return
    for (let i = 0; i < thing.count; i++) {
      thing.getMatrixAt(i, matrix)
      if (matrix.equals(nowhere)) return out.push([thing.geometry.type, thing.material.color?.getHexString(), i, thing.count])
    }
  })
  return out
}
