// Pretend hands for checking the game in a browser: import this from the console on localhost.
import { HER_FRIENDSHIP } from '/src/herchats.js'

const T = window.testing
const send = (target, event) => target.dispatchEvent(event)
export const mouse = (type, x, y) => send(type === 'mousedown' ? T.renderer.domElement : window, new MouseEvent(type, { clientX: x, clientY: y, button: 0, bubbles: true }))
export const key = (type, code) => send(window, new KeyboardEvent(type, { code, bubbles: true, cancelable: true }))
export const tap = (code) => { key('keydown', code); key('keyup', code) }
// A quick click keeps scrubbing on, so hold for real before letting go.
export const release = async () => { await new Promise((r) => setTimeout(r, 260)); mouse('mouseup', 0, 0) }
export const start = () => {
  T.renderer.setAnimationLoop(null)
  if (T.show) { // a new game opens with the story
    document.getElementById('watch').click()
    T.play(4)
  }
  document.getElementById('go').click()
}

export function stand(x, z, yaw, pitch, y = 0) {
  T.clean.body.set(x, y, z)
  Object.assign(T.clean.look, { yaw, pitch })
  mouse('mousemove', innerWidth / 2, innerHeight / 2)
  T.run(0.6)
}
// Points the head straight at a spot, as a locked mouse would.
export function face(id, spot) {
  const at = T.places[id].toWorld(spot)
  const eye = T.camera.position
  T.clean.look.yaw = Math.atan2(eye.x - at.x, eye.z - at.z)
  T.clean.look.pitch = Math.atan2(at.y - eye.y, Math.hypot(at.x - eye.x, at.z - eye.z))
  mouse('mousemove', innerWidth / 2, innerHeight / 2)
}

export const log = []
let seconds = 0
let hinted = ''
let said = null
let hungry = false
let pace = 1
let lowest = 1
let tiredFor = 0
let trace = [] // how much energy is left, every five seconds
export function step(frames = 1) {
  for (let i = 0; i < frames; i++) {
    T.run(1 / 60)
    seconds += 1 / 60
    lowest = Math.min(lowest, T.session().energy())
    if (T.session().weariness() > 0) tiredFor += 1 / 60
    if (Math.floor(seconds / 5) > Math.floor((seconds - 1 / 60) / 5)) trace.push(Math.round(T.session().energy() * 100))
    const hint = document.getElementById('hint')
    const [who, words] = document.getElementById('says').children
    if (hint.classList.contains('on') && hint.textContent !== hinted) log.push(`${seconds.toFixed(1)} hint: ${(hinted = hint.textContent)}`)
    if (words.textContent && !(said && words.textContent.startsWith(said))) log.push('')
    if (words.textContent) log[(said && words.textContent.startsWith(said)) ? log.findLastIndex((l) => l.includes(' says: ')) : log.length - 1] = `${seconds.toFixed(1)} ${who.textContent} says: ${words.textContent}`
    said = words.textContent || said
  }
  return seconds
}
// Moves the aim through spots on a surface at a steady speed (meters per second).
export function sweep(id, spots, speed = 1.3, done = () => false) {
  for (let i = 1; i < spots.length; i++) {
    const [a, b] = [spots[i - 1], spots[i]]
    const count = Math.max(1, Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) / (speed * pace)) * 60))
    for (let n = 1; n <= count; n++) {
      face(id, [a[0] + ((b[0] - a[0]) * n) / count, a[1] + ((b[1] - a[1]) * n) / count])
      step()
      if (done()) return true
    }
  }
  return false
}
export const cleanliness = (id) => +T.session().cleanliness(id).toFixed(3)
export const middle = () => [innerWidth / 2, innerHeight / 2]

// Cleans one whole surface, the way a patient person would.
const rows = (from, to, top, bottom, gap) => {
  const path = []
  for (let y = top, i = 0; y <= bottom; y += gap, i++) path.push(i % 2 ? [to, y] : [from, y], i % 2 ? [from, y] : [to, y])
  return path
}
// Walks over for a snack if Clean is tired, then comes back.
async function snackBreak(id, path) {
  if (!hungry || T.session().weariness() === 0 || !T.session().snacks().length) return
  const { x, z } = T.clean.body
  const { yaw, pitch } = T.clean.look
  await release()
  log.push(`ate ${eat()}`)
  stand(x, z, yaw, pitch)
  face(id, path[0])
  step(15)
  mouse('mousedown', ...middle())
}
export function eat(id = T.session().snacks()[0]) {
  const { home } = T.home.parts.snacks.items.find((item) => item.id === id)
  stand(1.35, home.z, -1.57, -0.2)
  lookAt(home.x, 1.1, home.z)
  const offered = verb()
  tap('KeyE')
  step(130)
  return `${id} after "${offered}"`
}
async function work(id, code, path, speed) {
  tap(code)
  step(30)
  face(id, path[0])
  step(15)
  mouse('mousedown', ...middle())
  const tool = { Digit1: 'rag', Digit3: 'vacuum', Digit4: 'duster' }[code]
  for (let pass = 0; pass < 20; pass++) {
    await snackBreak(id, path)
    const stopped = sweep(id, path, speed, () => T.session().cleanliness(id) >= 1 || T.session().fullness(tool) === 1)
    if (T.session().cleanliness(id) >= 1) break
    if (stopped) await cleanUp(id, tool, path)
  }
  await release()
  return cleanliness(id)
}
// Where he stands for his chores, wherever he is.
const SPOTS = {
  room: { bin: [0.9, -0.2], wash: [1.1, -0.6], lift: [1.1, -0.2], curb: [0.72, 1.2] },
  germaphobe: { bin: [1.5, 0.35], wash: [-3.4, 6.9], lift: [1.5, 0.35], curb: [11.1, 2.6] },
  family: { bin: [4.6, -3], wash: [4.7, -4.1], lift: [4.6, -3], curb: [8, 6.3] },
}
const goTo = (chore) => stand(...SPOTS[T.at][chore], 0, 0)
// Walks over to whoever cleans this tool, then comes back to the same spot.
async function cleanUp(id, tool, path) {
  await release()
  const { x, z } = T.clean.body
  const { yaw, pitch } = T.clean.look
  if (tool === 'rag') await washRag()
  else {
    if (T.session().binFullness() === 1) takeOut()
    tap(tool === 'vacuum' ? 'Digit3' : 'Digit4')
    step(30)
    goTo('bin')
    await click(T.home.bin.who.name)
    step(70)
  }
  stand(x, z, yaw, pitch)
  face(id, path[0])
  step(15)
  mouse('mousedown', ...middle())
}
// The dirty one in the machine, a clean one off the pile. Says what was offered.
export async function washRag() {
  tap('Digit1')
  step(20)
  const [washer, pile] = [T.pokeables.find((thing) => thing.cleans?.includes('rag')), T.home.pile]
  goTo('wash')
  const from = seconds
  const offers = [await click(washer.who.name)]
  step(35)
  lookAt(...pile.center.toArray())
  offers.push(verb())
  tap('KeyE')
  step(30)
  return { offers, seconds: +(seconds - from).toFixed(1) }
}
// Picks the full bin up, and tips him out at the curb. Skips the walk.
export function takeOut() {
  goTo('lift')
  lookAt(...T.home.bin.center.toArray())
  const offers = [verb()]
  tap('KeyE')
  step(40)
  goTo('curb')
  lookAt(...T.home.curb.center.toArray())
  offers.push(verb())
  tap('KeyE')
  step(130)
  return offers
}
export async function cleanDesk(seed) {
  const { makeMess } = await import('/src/content.js')
  stand(0.1, -0.64, 0, -0.5)
  tap('Digit2')
  step(30)
  for (const germ of makeMess(seed).germs) {
    face('desk', [germ.x, germ.y])
    step(5)
    mouse('mousedown', ...middle())
    sweep('desk', [[germ.x - 0.06, germ.y], [germ.x + 0.06, germ.y], [germ.x, germ.y - 0.05]], 0.4)
    await release()
  }
  return work('desk', 'Digit1', rows(0.05, 1.85, 0.05, 0.88, 0.11), 1.1)
}
export async function cleanRug() {
  stand(0, 1.6, 0, -0.5)
  return work('rug', 'Digit3', rows(0.05, 2.85, 0.05, 1.88, 0.2), 1.6)
}
export async function cleanCeiling(seed) {
  const { makeWebs } = await import('/src/content.js')
  const { webs } = makeWebs(seed)
  const done = () => T.session().cleanliness('ceiling') >= 1
  const inside = (v, most) => Math.max(0.08, Math.min(most - 0.08, v))
  tap('Digit4')
  step(30)
  for (let turn = 0; turn < webs.length * 12 && !done(); turn++) {
    const web = webs[turn % webs.length]
    // A step back from underneath, toward the middle of the room, like a person would.
    const [wx, wz] = [web.x - 2.7, web.y - 2.25]
    const back = Math.hypot(wx, wz - 0.4) || 1
    const toward = back > 0.9 ? 1 : -1
    stand(Math.max(-1.9, Math.min(1.7, wx - (toward * wx * 1.25) / back)), Math.max(-0.6, Math.min(1.9, wz - (toward * (wz - 0.4) * 1.25) / back)), 0, 0.5)
    const r = web.radius
    const path = rows(inside(web.x - r, 5.4), inside(web.x + r, 5.4), inside(web.y - r, 4.75), inside(web.y + r, 4.75), 0.24)
    face('ceiling', path[0])
    step(15)
    mouse('mousedown', ...middle())
    await snackBreak('ceiling', path)
    const full = () => T.session().fullness('duster') === 1
    // Goes over the same web a few times before moving on, while there's anything left on it.
    for (let pass = 0; pass < 5 && !done(); pass++) {
      const before = T.session().cleanliness('ceiling')
      if (sweep('ceiling', path, 1.8, () => done() || full()) && full()) await cleanUp('ceiling', 'duster', path)
      if (T.session().cleanliness('ceiling') - before < 0.002) break
    }
    await release()
  }
  return cleanliness('ceiling')
}

// How long frames really take, waiting for the graphics card each time. `slow` lists stalls as [frame, thinking ms, total ms].
export function timing(frames, each = () => {}) {
  const gl = T.renderer.getContext()
  const pixel = new Uint8Array(4)
  const draw = T.renderer.render.bind(T.renderer)
  const all = []
  const slow = []
  for (let i = 0; i < frames; i++) {
    each(i)
    const start = performance.now()
    let thought = 0
    T.renderer.render = (...what) => { thought = performance.now() - start; draw(...what) }
    T.run(1 / 60)
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
    const total = performance.now() - start
    all.push(total)
    if (total > 25) slow.push([i, Math.round(thought), Math.round(total)])
  }
  T.renderer.render = draw
  all.sort((a, b) => a - b)
  return { average: +(all.reduce((a, b) => a + b) / frames).toFixed(1), p95: +all[Math.floor(frames * 0.95)].toFixed(1), slow }
}
export async function speedCheck() {
  start()
  T.renderer.setPixelRatio(2)
  const out = { size: `${T.renderer.domElement.width}x${T.renderer.domElement.height}` }
  stand(0, 1.3, 0, -1.0)
  timing(40)
  out.rugCloseUp = timing(150)
  T.home.parts.rug.root.visible = false
  out.withoutRug = timing(90)
  T.home.parts.rug.root.visible = true
  out.rugAgain = timing(90)
  tap('Digit3')
  out.takingOutVacuum = timing(30)
  face('rug', [1.4, 0.6])
  mouse('mousedown', ...middle())
  out.vacuuming = timing(180, (i) => face('rug', [1.4 + 0.9 * Math.sin(i * 0.05), 1 + 0.6 * Math.sin(i * 0.11)]))
  await release()
  stand(0, 1.2, 0, 0.7)
  tap('Digit4')
  out.takingOutDuster = timing(30)
  mouse('mousedown', ...middle())
  out.dusting = timing(180, (i) => face('ceiling', [2.7 + 0.7 * Math.sin(i * 0.05), 1.4 + 0.4 * Math.sin(i * 0.11)]))
  await release()
  const before = performance.now()
  tap('KeyR')
  out.newMess = Math.round(performance.now() - before)
  return out
}

// Compares ways of drawing the same view, taking turns so a busy computer slows them all equally. Returns ms per frame.
export function compare(ways, rounds = 24, batch = 6) {
  const gl = T.renderer.getContext()
  const pixel = new Uint8Array(4)
  const times = Object.fromEntries(Object.keys(ways).map((name) => [name, []]))
  for (let round = 0; round < rounds; round++) {
    for (const [name, set] of Object.entries(ways)) {
      set()
      T.renderer.render(T.scene, T.camera)
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
      const start = performance.now()
      for (let i = 0; i < batch; i++) T.renderer.render(T.scene, T.camera)
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
      times[name].push((performance.now() - start) / batch)
    }
  }
  return Object.fromEntries(Object.entries(times).map(([name, all]) => [name, +all.sort((a, b) => a - b)[Math.floor(all.length / 2)].toFixed(1)]))
}

// Cleans the whole room, one surface at a time, and says how it went.
// pace: 1 is a brisk, tireless script. About 0.5 is closer to a relaxed person.
export async function cleanRoom(seed, { snacking = true, pace: speed = 1 } = {}) {
  pace = speed
  const from = step()
  hungry = snacking
  lowest = 1
  tiredFor = 0
  trace = []
  const { laundry, bed } = tidy()
  const done = [laundry, bed, await cleanDesk(seed), await cleanRug(), await cleanCeiling(seed)]
  step(20)
  hungry = false
  return { seed, done, seconds: Math.round(step() - from), lowest: +lowest.toFixed(2), tiredFor: Math.round(tiredFor), energy: trace.join(' '), snacksLeft: T.session().snacks().length, hint: document.getElementById('hint').textContent }
}
// Starts a second copy of the game after running a bit of script in it first.
export async function copyWith(script) {
  document.querySelector('iframe')?.remove()
  const frame = Object.assign(document.createElement('iframe'), { style: 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99' })
  document.body.append(frame)
  const page = await (await fetch('/')).text()
  const inside = frame.contentDocument
  inside.open()
  inside.write(page.replace('<head>', `<head><script>${script}</script>`))
  inside.close()
  for (let i = 0; i < 200 && !frame.contentWindow.testing; i++) await new Promise((r) => setTimeout(r, 100))
  return frame.contentWindow
}
// As someone who asked their computer for less motion would see it.
export const calmCopy = () => copyWith('{ const ask = matchMedia.bind(window); window.matchMedia = (q) => q.includes("reduced-motion") ? { matches: true, addEventListener() {} } : ask(q) }')
// As someone whose browser refuses to remember anything.
export const forgetfulCopy = () => copyWith('Object.defineProperty(window, "localStorage", { get() { throw new DOMException("no", "SecurityError") } })')
// As someone whose save was written by this text.
export const copyFrom = (room, settings = '{}', more = {}) => copyWith(`{ const kept = ${JSON.stringify({ 'clean-game room': room, 'clean-game settings': settings, ...more }).replaceAll('</', '<\\/')}; Object.defineProperty(window, "localStorage", { value: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v }, removeItem: (k) => { delete kept[k] } } }); window.kept = kept }`)

// Points the head at someone and clicks on them once.
export async function click(name) {
  const thing = T.pokeables.find((p) => p.who.name === name)
  const at = thing.center
  const eye = T.camera.position
  T.clean.look.yaw = Math.atan2(eye.x - at.x, eye.z - at.z)
  T.clean.look.pitch = Math.atan2(at.y - eye.y, Math.hypot(at.x - eye.x, at.z - eye.z))
  mouse('mousemove', innerWidth / 2, innerHeight / 2)
  step(6)
  const offered = document.getElementById('verb').hidden ? '' : document.getElementById('verb').textContent
  mouse('mousedown', ...middle())
  await release()
  return offered
}
export const fullness = () => Object.fromEntries(['rag', 'vacuum', 'duster'].map((tool) => [tool, +T.session().fullness(tool).toFixed(2)]))

// Points the head at any spot in the room.
export function lookAt(x, y, z) {
  const eye = T.camera.position
  T.clean.look.yaw = Math.atan2(eye.x - x, eye.z - z)
  T.clean.look.pitch = Math.atan2(y - eye.y, Math.hypot(x - eye.x, z - eye.z))
  mouse('mousemove', innerWidth / 2, innerHeight / 2)
  step(3)
}
export const verb = () => (document.getElementById('verb').hidden ? '' : document.getElementById('verb').textContent)
export const thing = (id) => T.session().things().find((each) => each.id === id)

// Walks up to a loose thing and grabs it. Says what the game offered.
export function grab(id) {
  const { x, y, z } = thing(id)
  const away = Math.hypot(x, z - 0.3) || 1
  stand(x - (x / away) * 0.9, z - ((z - 0.3) / away) * 0.9, 0, -0.3)
  lookAt(x, y, z)
  const offered = verb()
  tap('KeyE')
  step(14)
  return offered
}
export function throwAt(x, y, z, from = [-0.7, -0.4]) {
  stand(...from, 0, 0)
  lookAt(x, y, z)
  const offered = verb()
  tap('KeyE')
  return offered
}
// Tidies everything loose and makes the bed.
export function tidy() {
  const offers = []
  for (const { id, goes, state } of T.session().things()) {
    if (state === 'away') continue
    offers.push(grab(id), goes === 'bed' ? throwAt(-2.1, 0.5, 0.4, [-0.9, 0.9]) : throwAt(-1.75, 0.5, -1.72))
    step(90)
  }
  stand(-1.2, 0.5, 1.2, -0.5)
  lookAt(-2.1, 0.5, 0.5)
  for (let i = 0; i < 4; i++) {
    offers.push(verb())
    tap('KeyE')
    step(40)
  }
  return { laundry: cleanliness('laundry'), bed: cleanliness('bed'), offers }
}

export const energy = () => +T.session().energy().toFixed(2)
// Scrubs any dirty bit of the rug until Clean has this little energy left.
export async function tireOut(left = 0.1) {
  stand(0, 1.6, 0, -0.5)
  tap('Digit3')
  step(30)
  const path = rows(0.05, 2.85, 0.05, 1.88, 0.2)
  face('rug', path[0])
  mouse('mousedown', ...middle())
  sweep('rug', path, 0.5, () => T.session().energy() <= left || T.session().cleanliness('rug') >= 1)
  await release()
  return energy()
}

// What the player would see and have right now, to compare before and after closing the game.
export const everything = () => ({
  at: T.at, money: T.session().money(),
  ...Object.fromEntries(Object.keys(T.home.chores).map((id) => [id, cleanliness(id)])),
  energy: energy(), snacks: T.session().snacks().length, practice: T.session().practice(), badge: document.getElementById('rank').textContent, ...fullness(),
})

// What he says when somebody asks him something. kind: false says the worst thing. way: 1 sings, 2 gives a mint and 3 looks for words.
export const manners = { kind: true, way: 1, said: [] }
const answers = [...Object.values(HER_FRIENDSHIP.chats).flat(), ...HER_FRIENDSHIP.words].flatMap(({ replies }) => replies)
export function answer() {
  const cards = T.screen.asking
  if (!cards) return
  const worth = ({ say }) => {
    const { feels, right } = answers.find((each) => each.say === say) ?? {}
    return (feels ?? (right ? 1 : 0)) * (manners.kind ? 1 : -1)
  }
  const chat = cards.some(({ say }) => answers.some((each) => each.say === say))
  const best = chat ? cards.map(worth).reduce((at, value, i, all) => (value > all[at] ? i : at), 0) : manners.way - 1
  manners.said.push(cards[best].say)
  tap(`Digit${best + 1}`)
}
// Listens to a whole conversation, and answers. Says how long it took.
export function listen(most = 90) {
  const from = step(2)
  while (T.screen.talking && step() - from < most) answer()
  return +(step() - from).toFixed(1)
}
// Presses E and waits until Clean is through the door.
export function goOut() {
  tap('KeyE')
  if (!T.trip) return `still at ${T.at}`
  while (T.trip) step()
  return `now at ${T.at}`
}

// --- Ms. Germaphobe's place ---

async function soak(id, spots) {
  tap('Digit2')
  step(30)
  for (const [x, y] of spots) {
    face(id, [x, y])
    step(5)
    mouse('mousedown', ...middle())
    sweep(id, [[x - 0.06, y], [x + 0.06, y], [x, y - 0.05], [x, y + 0.05]], 0.4)
    await release()
  }
}
export async function cleanTable(seed = 0) {
  const { makeGermPuddles } = await import('/src/jobs.js')
  stand(-1, -0.12, 0, -0.6)
  await soak('table', makeGermPuddles(seed).germs.map(({ x, y }) => [x, y]))
  return work('table', 'Digit1', rows(0.04, T.places.table.size.width - 0.04, 0.04, T.places.table.size.height - 0.04, 0.1), 1.1)
}
export async function cleanPartyRug() {
  stand(-0.35, 2.1, 0, -0.6)
  const { width, height } = T.places.rug.size
  return work('rug', 'Digit3', rows(0.05, width - 0.05, 0.05, height - 0.05, 0.2), 1.6)
}
export async function cleanBubble() {
  const { width, height } = T.places.bubble.size
  const dirt = T.session().dirtPicture('bubble')
  stand(1.42, -0.5, 0, 0)
  // Every spot of slime there is, found by looking for it.
  const spots = []
  for (let y = 0.05; y < height; y += 0.06) for (let x = 0.05; x < width; x += 0.06) {
    if (dirt.cells[Math.floor((y / height) * dirt.rows) * dirt.cols + Math.floor((x / width) * dirt.cols)] > 1.3 && !spots.some(([a, b]) => Math.hypot(a - x, b - y) < 0.09)) spots.push([x, y])
  }
  await soak('bubble', spots)
  return work('bubble', 'Digit1', rows(0.05, width - 0.05, 0.05, height - 0.05, 0.1), 1.1)
}
// Picks up every tissue and throws it in the bin.
export function binTissues() {
  const tries = []
  for (const { id, state } of T.session().things()) {
    for (let i = 0; i < 4 && thing(id).state !== 'away'; i++) {
      if (thing(id).state !== 'held') tries.push(grab(id))
      tries.push(throwAt(2.55, 0.62, 0.35, [1.2, 0.2]))
      step(90)
    }
  }
  return tries
}

// Many views on one sheet, over the page, so one screenshot shows them all. views: [name, x, z, yaw, pitch, y]. No views takes it away.
export function sheet(views = [], across = 3) {
  document.getElementById('sheet')?.remove()
  if (!views.length) return 0
  const from = T.renderer.domElement
  const made = Object.assign(document.createElement('canvas'), { id: 'sheet', width: 2400, height: Math.ceil(views.length / across) * (2400 / across) * 0.62 })
  made.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;object-fit:contain;background:#222;z-index:99'
  const [g, w, h] = [made.getContext('2d'), 2400 / across, (2400 / across) * 0.62]
  g.font = '700 26px sans-serif'
  views.forEach(([name, x, z, yaw, pitch, y], i) => {
    stand(x, z, yaw, pitch, y)
    const tall = (from.width / w) * h
    g.drawImage(from, 0, (from.height - tall) / 2, from.width, tall, (i % across) * w, Math.floor(i / across) * h, w - 6, h - 6)
    g.fillText(name, (i % across) * w + 14, Math.floor(i / across) * h + 34)
  })
  document.body.append(made)
  return views.length
}
