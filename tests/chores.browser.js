// Clean rags and full bins, with real clicks and key presses. Import from the console on localhost, once he's inside.
import { click, key, lookAt, stand, step, tap, verb } from './helpers.browser.js'
const T = window.testing

// A clean slate, the way it is right after the first call: the rookie days are over and she's waiting. Only before the game was started.
export const FRESH = { version: 1, at: 'room', told: [], practice: 5, bar: { left: 1 }, carried: {}, money: 0, kept: [], found: [], jobs: { germaphobe: 'accepted' }, story: true }
// Many moments on one sheet, over the page. shots: [name, what to do right before the picture].
export function film(shots, across = 3) {
  document.getElementById('sheet')?.remove()
  const from = T.renderer.domElement
  const [w, h] = [2400 / across, (2400 / across) * 0.75]
  const made = Object.assign(document.createElement('canvas'), { id: 'sheet', width: 2400, height: Math.ceil(shots.length / across) * h })
  made.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;object-fit:contain;background:#222;z-index:99'
  const g = made.getContext('2d')
  g.font = '700 26px sans-serif'
  shots.forEach(([name, run], i) => {
    run()
    const tall = (from.width / w) * h
    g.drawImage(from, 0, (from.height - tall) / 2, from.width, tall, (i % across) * w, Math.floor(i / across) * h, w - 6, h - 6)
    g.fillText(name, (i % across) * w + 14, Math.floor(i / across) * h + 34)
  })
  document.body.append(made)
  return shots.length
}

// One picture at a time, for in the middle of something long. Put them on a sheet with film(snaps()) afterwards.
let album = []
export function snap(name) {
  drawing(true)
  step(1)
  const from = T.renderer.domElement
  const copy = Object.assign(document.createElement('canvas'), { width: from.width / 2, height: from.height / 2 })
  copy.getContext('2d').drawImage(from, 0, 0, copy.width, copy.height)
  drawing(false)
  album.push([name, copy])
}
// The same, from anywhere: from and to are [x, y, z]. What's drawn is still what Clean could see from where he is.
export function shot(name, from, to) {
  drawing(true)
  T.camera.position.set(...from)
  T.camera.lookAt(...to)
  T.camera.updateMatrixWorld()
  const arms = T.camera.children.filter(({ visible }) => visible)
  arms.forEach((part) => (part.visible = false))
  T.renderer.render(T.scene, T.camera)
  arms.forEach((part) => (part.visible = true))
  const copy = Object.assign(document.createElement('canvas'), { width: T.renderer.domElement.width / 2, height: T.renderer.domElement.height / 2 })
  copy.getContext('2d').drawImage(T.renderer.domElement, 0, 0, copy.width, copy.height)
  drawing(false)
  album.push([name, copy])
}
export function snaps(across = 3) {
  document.getElementById('sheet')?.remove()
  const [w, h] = [2400 / across, (2400 / across) * 0.75]
  const made = Object.assign(document.createElement('canvas'), { id: 'sheet', width: 2400, height: Math.ceil(album.length / across) * h })
  made.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;object-fit:contain;background:#222;z-index:99'
  const g = made.getContext('2d')
  g.font = '700 26px sans-serif'
  g.fillStyle = '#ffffff'
  g.strokeStyle = '#2b1745'
  g.lineWidth = 6
  album.forEach(([name, copy], i) => {
    const [x, y] = [(i % across) * w, Math.floor(i / across) * h]
    g.drawImage(copy, x, y, w - 6, h - 6)
    g.strokeText(name, x + 14, y + 34)
    g.fillText(name, x + 14, y + 34)
  })
  document.body.append(made)
  const many = album.length
  album = []
  return many
}

// Fills whatever Clean holds, or the bin, without the scrubbing.
export const fill = (tool) => {
  const s = T.session()
  const id = Object.keys(T.places).find((each) => s.stroke({ surface: each, tool, from: [0, 0], to: [0, 0], dt: 0 }).problem !== 'wrong tool' && s.stroke({ surface: each, tool, from: [0, 0], to: [0, 0], dt: 0 }).problem !== 'too high')
  const { width, height } = T.places[id].size
  for (let i = 0; i < 9000 && s.fullness(tool) < 1; i++) {
    const at = [((i * 0.137) % 1) * width, ((i * 0.0713) % 1) * height]
    s.stroke({ surface: id, tool, from: at, to: at, dt: 0.4 })
  }
  step(2)
  return s.fullness(tool)
}
// Where a person would stand to deal with someone, and the click or key that does it.
const near = (someone, away = 1.2) => {
  const { x, y, z } = someone.center
  const { bounds, rooms, roomAt } = T.home.plan
  const box = rooms?.[roomAt(x, z, y)] ?? bounds
  const [mx, mz] = [(box.minX + box.maxX) / 2, (box.minZ + box.maxZ) / 2]
  const far = Math.hypot(mx - x, mz - z) || 1
  stand(x + ((mx - x) / far) * away, z + ((mz - z) / far) * away, 0, 0)
  lookAt(x, y, z)
}
export const helper = (tool) => T.pokeables.find((thing) => thing.cleans?.includes(tool))
// The whole trip with a dirty rag. Says what was offered along the way.
export async function washRag() {
  const out = {}
  tap('Digit1')
  step(30)
  near(helper('rag'))
  const from = step(1)
  out.toss = await click(helper('rag').who.name)
  step(20)
  out.bare = T.session().bare()
  step(30)
  lookAt(...T.home.pile.center.toArray())
  out.grab = verb()
  tap('KeyE')
  step(40)
  Object.assign(out, { bareAfter: T.session().bare(), dirt: T.session().fullness('rag'), seconds: +(step(1) - from).toFixed(1) })
  return out
}
// Picks the full bin up.
export function lift() {
  near(T.home.bin, 1.1)
  const offered = verb()
  tap('KeyE')
  step(40)
  return { offered, holding: T.haul.holding }
}
export function tip(frames = 180) {
  const offered = verb()
  tap('KeyE')
  step(frames)
  return { offered, out: T.haul.out, full: T.session().binFullness() }
}
// Forgets everything and starts again from FRESH. Only on a page where the game wasn't started, or it saves itself again.
export function wipeSave(pockets = FRESH) {
  for (const name of ['room', 'family', 'germaphobe', 'town', 'shop', 'floorunder', 'aquarium']) localStorage.removeItem(`clean-game ${name}`)
  localStorage.setItem('clean-game pockets', JSON.stringify(pockets))
}
// Plays without drawing, for when nobody's watching. Call it again with true to draw.
const draw = T.renderer.render
export const drawing = (on) => (T.renderer.render = on ? draw : () => {})
const body = () => T.clean.body.toArray().map((n) => +n.toFixed(2))
// Everything that could go wrong with a bin in his arms. Needs a bin that isn't full yet and nothing in his hands.
export async function mishaps() {
  const out = {}
  const s = () => T.session()
  const fillUp = () => {
    for (let i = 0; i < 3 && s().binFullness() < 1; i++) {
      fill('vacuum')
      s().empty('vacuum')
    }
    step(3)
    return s().binFullness()
  }
  out.full = fillUp()
  near(T.home.bin, 1.1)
  tap('Digit3')
  step(30)
  out['click with a full bin'] = [await click(T.home.bin.who.name), document.getElementById('hint').textContent]
  out.lift = lift()
  const was = { body: body(), tool: document.querySelector('#tools li[data-held]').dataset.tool }
  tap('Digit1')
  tap('KeyE') // nowhere near the curb
  step(4)
  out['put down'] = { was, holding: T.haul.holding, full: s().binFullness(), carrying: s().carryingBin() }
  step(60)
  out['hopped home'] = { out: T.haul.out, gone: T.home.bin.gone, at: T.home.bin.root.position.toArray().map((n) => +n.toFixed(2)), size: T.home.bin.root.scale.x, tool: document.querySelector('#tools li[data-held]').dataset.tool }
  lift()
  out['switching tools'] = ['Digit1', 'Digit2'].map((code) => (tap(code), document.querySelector('#tools li[data-held]').dataset.tool))
  out.squeeze = await click(T.home.curb.who.name).then(() => T.haul.holding)
  const loose = s().things().find(({ state }) => state !== 'away')
  out['grabbing something'] = loose ? s().grab(loose.id) : 'nothing left'
  T.save()
  out['saved mid-carry'] = T.records[T.at].room.bin
  tap('Escape')
  key('keydown', 'Escape')
  document.getElementById('go').click()
  step(5)
  out['after a pause'] = T.haul.holding
  return out
}
// Her first job is done, and Clean is home for the night. Like wipeSave, only before the game was started.
export const PAID = { ...FRESH, practice: 10, money: 45, kept: ['spray', 'vacuum'], jobs: { germaphobe: 'done' }, day: 1, today: { problem: null, over: true } }
export function skipAhead(pockets = {}) {
  wipeSave({ ...PAID, ...pockets })
  const surfaces = Object.fromEntries(['table', 'rug', 'bubble'].map((id) => [id, { finished: true }]))
  const things = Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`suspicious tissue ${n}`, 'away']))
  localStorage.setItem('clean-game germaphobe', JSON.stringify({ version: 1, mess: 0, done: ['table', 'rug', 'laundry', 'curb', 'bubble'], room: { surfaces, loose: { things }, bin: { full: 0, out: true } } }))
}
// Remember where the game is now, and go back there. Like wipeSave, `rewind` only works before the game was started.
const SAVED = ['clean-game pockets', 'clean-game germaphobe', 'clean-game family', 'clean-game room', 'clean-game town', 'clean-game shop', 'clean-game floorunder', 'clean-game aquarium']
export function bookmark(name) {
  window.testing.save()
  sessionStorage.setItem(`bookmark ${name}`, JSON.stringify(SAVED.map((key) => [key, localStorage.getItem(key)])))
}
export function rewind(name) {
  for (const [key, value] of JSON.parse(sessionStorage.getItem(`bookmark ${name}`))) value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value)
}
