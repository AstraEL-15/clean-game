// Walks around Ms. Germaphobe's house with real key presses. Import from the console on localhost, once he's at her place.
import { binTissues, cleanBubble, cleanPartyRug, cleanTable, click, goOut, key, listen, lookAt, stand, step, tap, thing, timing, verb } from './helpers.browser.js'
const T = window.testing
const where = () => T.home.plan.roomAt(T.clean.body.x, T.clean.body.z)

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
  return { room: where(), seconds: +(frames / 60).toFixed(1) }
}

// Through every door and back, watching which rooms are drawn.
export function tour() {
  const seen = new Set()
  const look = () => seen.add(`${where()}: ${Object.entries(T.home.parts.roots).filter(([, root]) => root.visible).map(([name]) => name).join('+')}`)
  stand(2.55, 4, Math.PI / 2, 0)
  return {
    living: walk([[0.9, 4], [0.9, 2], [0.9, 0.9]], look),
    kitchen: walk([[0.9, 3.9], [1.25, 4.3], [1.25, 6], [0.9, 8]], look),
    laundry: walk([[1.25, 6], [1.25, 4.3], [-2.05, 4.3], [-2.05, 6.2], [-3.2, 7]], look),
    out: walk([[-2.05, 6.2], [-2.05, 4.3], [0, 4.1], [2.6, 4]], look),
    seen: [...seen],
  }
}

// Presses against every wall from the inside, to find gaps.
export function push() {
  const escaped = []
  for (const [name, box] of Object.entries(T.home.plan.rooms)) {
    const [x, z] = [(box.minX + box.maxX) / 2, (box.minZ + box.maxZ) / 2]
    for (let i = 0; i < 16; i++) {
      stand(x, z, (i / 16) * Math.PI * 2, 0)
      key('keydown', 'KeyW')
      step(110)
      key('keyup', 'KeyW')
      const { x: ax, z: az } = T.clean.body
      const inside = Object.values(T.home.plan.rooms).some((b) => ax > b.minX && ax < b.maxX && az > b.minZ && az < b.maxZ)
      const between = T.home.plan.doors.some((door) => Math.hypot(ax - door.x, az - door.z) < 0.6)
      if (!inside && !between) escaped.push([name, i, +ax.toFixed(2), +az.toFixed(2)])
    }
  }
  return escaped.length ? escaped : 'nobody got through a wall'
}

const roomOf = ({ x, z }) => T.home.plan.roomAt(x, z)
// A spot in the same room, about as far from someone as a visitor would stand, with nothing in between.
function before({ x, z }, away = 1.25) {
  const plan = T.home.plan
  const clear = (px, pz) => !T.home.colliders.some((c) => px > c.minX - 0.3 && px < c.maxX + 0.3 && pz > c.minZ - 0.3 && pz < c.maxZ + 0.3)
  let best = null
  for (let i = 0; i < 48; i++) {
    const [px, pz] = [x + Math.sin((i / 24) * Math.PI) * away * (i < 24 ? 1 : 1.35), z + Math.cos((i / 24) * Math.PI) * away * (i < 24 ? 1 : 1.35)]
    if (plan.roomAt(px, pz) !== roomOf({ x, z }) || !clear(px, pz)) continue
    const box = plan.rooms[plan.roomAt(px, pz)]
    const middle = Math.hypot(px - (box.minX + box.maxX) / 2, pz - (box.minZ + box.maxZ) / 2)
    if (!best || middle < best.middle) best = { middle, at: [px, pz] }
  }
  return best?.at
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
    stand(...at, 0, 0)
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
export function reaches(turns = 14) {
  const wrong = new Set()
  let looks = 0
  let found = 0
  for (const box of Object.values(T.home.plan.rooms)) {
    for (const across of [0.08, 0.3, 0.5, 0.7, 0.92]) for (const along of [0.1, 0.5, 0.9]) {
      stand(box.minX + (box.maxX - box.minX) * across, box.minZ + (box.maxZ - box.minZ) * along, 0, 0)
      const here = roomOf(T.clean.body)
      for (let i = 0; i < turns; i++) for (const pitch of [-0.7, -0.25, 0.1]) {
        Object.assign(T.clean.look, { yaw: (i / turns) * Math.PI * 2, pitch })
        T.run(1 / 60)
        const seen = Object.entries(T.home.parts.roots).filter(([, root]) => root.visible).map(([name]) => name)
        const { surface, someone, offer } = T.aimed()
        const who = T.pokeables.find((each) => each.who.name === someone)
        looks++
        if (someone || surface || offer) found++
        if (who && !T.home.plan.doors.some((door) => door.id === someone) && !seen.includes(roomOf(who.center))) wrong.add(`${here}: ${someone}`)
        if (surface && !seen.includes('living')) wrong.add(`${here}: ${surface}`)
        if (offer && /Germaphobe|tissue|cushion|Grandpa|pot/.test(offer) && !seen.includes('living')) wrong.add(`${here}: ${offer}`)
      }
    }
  }
  return { looks, found, wrong: [...wrong] }
}

// Finds every bit of hidden money the way a player would: stand near, look, press E.
export function treasures() {
  const out = {}
  for (const [id, at] of Object.entries(T.home.plan.nooks)) {
    const near = before({ x: at[0], z: at[2] }, 0.95) ?? before({ x: at[0], z: at[2] }, 1.75)
    if (!near) { out[id] = 'nowhere to stand'; continue }
    stand(...near, 0, 0)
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

// The whole job, on foot: in at the front door, through the list, paid, and out again.
export async function wholeJob(seed = 0) {
  const out = { arrived: T.at, room: where() }
  out.toHer = walk([[0.9, 4], [0.9, 2], [1.35, 0.3]])
  const her = T.home.guide()
  if (her) lookAt(her.x, her.y, her.z)
  out.offered = verb()
  tap('KeyE')
  out.talk = listen(60)
  out.tools = T.session().tools()
  out.table = await cleanTable(seed)
  out.rug = await cleanPartyRug()
  out.tissues = await binTissues()
  out.bubble = await cleanBubble()
  out.paying = listen(60)
  out.money = T.session().money()
  out.hint = document.getElementById('hint').textContent
  out.arrow = T.home.guide()?.toArray()
  out.toDoor = walk([[1, 1], [0.9, 2], [0.9, 4], [1.6, 4]])
  out.arrowAfter = Boolean(T.home.guide())
  lookAt(3, 1.2, 4)
  out.door = verb()
  out.home = goOut()
  return out
}

// How long frames take in every room and in every doorway, and the slowest single frame of a first tour.
export function speed(ratio = 2) {
  T.renderer.setPixelRatio(ratio)
  const spots = {
    living: [0.9, 2, 0.3], hallway: [2.5, 4, 1.57], stairs: [-2.4, 4, -1.57], kitchen: [1.2, 5.8, 3.14], laundry: [-1.9, 5.8, 2.7],
    'living door': [0.9, 3.7, 0], 'kitchen door': [1.25, 4.4, 3.14], 'laundry door': [-2.05, 4.3, 3.14], 'three rooms': [1.25, 5.9, 0.15],
  }
  const out = { size: `${T.renderer.domElement.width}x${T.renderer.domElement.height}`, programs: T.renderer.info.programs.length }
  for (const [name, [x, z, yaw]] of Object.entries(spots)) {
    stand(x, z, yaw, -0.1)
    step(30)
    const { average, p95 } = timing(90)
    const { calls, triangles } = T.renderer.info.render
    out[name] = { average, p95, calls, triangles }
  }
  out.programsAfter = T.renderer.info.programs.length
  T.renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  return out
}
// A walk through the house, frame by frame. Run it twice: only the first one can find things that weren't ready yet.
export function firstTour() {
  stand(2.55, 4, Math.PI / 2, 0)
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
  const ends = [[[0.9, 4], [0.9, 2], [0.9, 0.9]], [[0.9, 3.9], [1.25, 4.3], [1.25, 6], [0.9, 8]], [[1.25, 6], [1.25, 4.3], [-2.05, 4.3], [-2.05, 6.2], [-3.2, 7]]].map((spots) => walk(spots, look).room)
  const sorted = [...all].sort((a, b) => a[0] - b[0])
  return { ends, frames: all.length, median: sorted[Math.floor(all.length / 2)][0], p95: sorted[Math.floor(all.length * 0.95)][0], worst: sorted.slice(-6) }
}

// Carries a tissue into the hallway and throws it at closed doors and into other rooms. Every one has to be findable again.
export function throwAround() {
  const out = []
  const [{ id }] = T.session().things().filter(({ state }) => state !== 'away')
  for (const [from, at] of [[[1.25, 3.35], [1.25, 1.2, 5.2]], [[1.25, 4.6], [1.3, 0.4, 8.6]], [[-2.05, 3.4], [-2.05, 1.3, 5.2]], [[-2.05, 4.6], [-3, 0.6, 8]], [[0.9, 4.7], [0.9, 1.3, 2.8]]]) {
    if (T.session().held() !== id) {
      const { x, y, z } = thing(id)
      const near = before({ x, z }, 0.9)
      stand(...near, 0, 0)
      lookAt(x, y, z)
      tap('KeyE')
      step(14)
    }
    const held = T.session().held() === id
    stand(...from, 0, 0)
    lookAt(...at)
    const offer = verb()
    tap('KeyE')
    let opened = false
    for (let i = 0; i < 150; i++) {
      step()
      opened ||= T.home.parts.doors.open().length > 0
    }
    const { x, y, z, state } = thing(id)
    out.push({ held, offer, opened, landed: roomOf({ x, z }), at: [x, y, z].map((n) => +n.toFixed(2)), state })
  }
  return out
}
