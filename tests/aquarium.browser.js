// Plays Mr. Floorunder's house in a browser, the way a person would: swimming. Import from the console on localhost, once he's inside.
import { answer, click, cleanliness, face, key, log, lookAt, middle, mouse, release, start, step, tap, verb } from './helpers.browser.js'
import { AQUARIUM } from '../src/aquariumhouse.js'

const T = window.testing
const s = () => T.session()
const parts = () => T.home.parts
const round = (n) => +n.toFixed(2)
const hint = () => document.getElementById('hint').innerText

// Puts him somewhere in the water. y: how high his eyes are.
export function float(x, y, z, yaw = 0, pitch = 0) {
  const { plan, colliders, blocks, within, water } = T.home
  T.clean.enter({ bounds: plan.bounds, colliders, blocks, ground: plan.ground, within, water, at: { x, y, z, yaw, pitch } })
  step(2)
}
export const eyes = () => T.camera.position.toArray().map(round)

// Where to float for each mess, and which part of it to do from there: [x, y, z, from, to], as shares of its width.
const FROM = {
  ink: [[0, 1.75, 1.7, 0, 0.6], [1.1, 1.75, 1.7, 0.4, 1]],
  flakes: [[-2.1, 1.5, 4.4, 0, 0.55], [-0.6, 1.5, 3.6, 0.45, 1]],
  sand: [[-1.7, 1.5, -1.6, 0, 0.55], [0.2, 1.5, -1.6, 0.45, 1]],
  notes: [[-2, 1.7, -1.75, 0, 1]],
  soup: [[5.3, 2.1, 3, 0, 0.55], [6.8, 2.1, 3, 0.45, 1]],
  splash: [[6.3, 1.6, 3.2, 0, 1]],
  froth: [[3.8, 1.6, -3.6, 0, 1]],
  meadow: [[4.4, 2, -2.2, 0, 0.6], [2.9, 2, -2.2, 0.4, 1]],
}
const zigzag = (a, b, height, gap, first = 0.05) => {
  const path = []
  for (let y = first, i = 0; y < height; y += gap, i++) path.push([i % 2 ? b : a, y], [i % 2 ? a : b, y])
  return path
}
// Enid eats whatever is in the vacuum.
async function empty() {
  await release()
  const { x, y, z } = T.camera.position
  const { yaw, pitch } = T.clean.look
  float(2.3, 1.2, 3.9)
  await click(T.home.bin.who.name)
  step(70)
  float(x, y, z, yaw, pitch)
}
// Cleans one mess. Says how long it took and how often the tool had to be emptied.
export async function cleanPatch(id, stations = FROM[id], each = () => {}) {
  const place = T.places[id]
  const { width, height } = place.size
  const begun = step(1)
  let trips = 0
  const done = () => s().cleanliness(id) >= 1
  async function go(code, tool, gap, speed, passes) {
    for (let pass = 0; pass < passes && !done(); pass++) {
      for (const [x, y, z, from, to] of stations) {
        start() // a click somewhere else pauses the game
        float(x, y, z)
        tap(code)
        step(20)
        const path = zigzag(Math.max(0.04, from * width), Math.min(width - 0.04, to * width), height, gap, 0.05 + (pass % 3) * (gap / 3)) // never the same stripes twice
        face(id, path[0])
        step(8)
        mouse('mousedown', ...middle())
        for (let i = 1; i < path.length && !done(); i++) {
          const [a, b] = [path[i - 1], path[i]]
          const count = Math.max(1, Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) / speed) * 60))
          for (let n = 1; n <= count && !done(); n++) {
            face(id, [a[0] + ((b[0] - a[0]) * n) / count, a[1] + ((b[1] - a[1]) * n) / count])
            step()
          }
          await each(id, tool, i)
          // The washer pushes him back, all the way out of the door if he lets it.
          if (tool === 'washer' && T.camera.position.distanceTo({ x, y, z }) > 0.7) {
            await release()
            float(x, y, z)
            face(id, b)
            step(4)
            mouse('mousedown', ...middle())
          }
          if (['vacuum', 'rag'].includes(tool) && s().fullness(tool) === 1) {
            trips++
            if (tool === 'vacuum') await empty()
            else {
              await release()
              for (let n = 0; n < 1200 && s().fullness('rag') > 0.05; n++) step() // it rinses itself
            }
            face(id, b)
            step(8)
            mouse('mousedown', ...middle())
          }
        }
        await release()
        step(4)
        if (done()) break
      }
    }
  }
  if (place.mess === 'crumbs') await go('Digit3', 'vacuum', 0.2, 1.7, 8)
  else if (place.mess === 'grime') await go('Digit5', 'washer', 0.36, 2.4, 6)
  else {
    for (let i = 0; i < 6 && !done(); i++) {
      await go('Digit2', 'spray', 0.24, 1.4, 1)
      step(150) // the soap is busy
      await go('Digit1', 'rag', 0.15, 1.4, 1)
    }
  }
  return { clean: cleanliness(id), seconds: Math.round(step(1) - begun), trips }
}
// The whole emergency: come and look, watch him plug it, pull him off, and let the air out. late: only once he's completely round. at: what else to do at some moments.
export async function deflate({ late = false, at = {} } = {}) {
  const id = 'his bathroom'
  const now = () => s().emergency(id)
  const out = {}
  const from = step(1)
  const said = log.length
  if (s().chosen() !== id) s().choose(id)
  float(5, 1.7, -1.6, 0.8, -0.1)
  for (let i = 0; i < 2400 && !now().underway; i++) step()
  out.start = { after: round(step(1) - from), ...now() }
  await at.plugs?.()
  step(150)
  await at.fills?.()
  if (late) {
    for (let i = 0; i < 9000 && !now().turned; i++) step()
    step(90)
    await at.round?.()
  }
  const { fish } = parts()
  for (let i = 0; i < 200 && !verb().includes('pull'); i++) {
    const { x, y, z } = fish.center
    float(x + 0.9, Math.min(2.6, y), z + 1.5)
    lookAt(x, y, z)
    step(5)
  }
  out.offers = verb()
  tap('KeyE')
  step(100)
  out.held = T.home.armful?.holding ?? false
  await at.held?.()
  const blew = step(1)
  mouse('mousedown', ...middle())
  let far = 0
  let last = T.camera.position.clone()
  for (let i = 0; i < 2400 && !now().over; i++) {
    T.clean.look.yaw += 0.012
    T.clean.look.pitch = Math.sin(i / 60) * 0.3
    step()
    far += last.distanceTo(T.camera.position)
    last = T.camera.position.clone()
    if (i === 60) await at.blows?.()
  }
  mouse('mouseup', 0, 0)
  out.blew = { seconds: round(step(1) - blew), meters: round(far), ...now() }
  await at.flies?.()
  step(260)
  await at.lies?.()
  return { ...out, froth: s().has('froth'), meadow: s().has('meadow'), said: log.slice(said) }
}
const TASKS = { 'his parlor': ['ink', 'flakes'], 'his bedroom': ['sand', 'notes'], 'his kitchen': ['soup', 'splash'], 'his bathroom': ['froth', 'meadow'] }
// One problem from start to finish, until he has paid.
export async function solve(id, { each, ...options } = {}) {
  s().choose(id)
  const from = step(1)
  const money = s().money()
  const out = {}
  if (id === 'his bathroom') out.puff = await deflate(options)
  for (const task of TASKS[id]) out[task] = await cleanPatch(task, undefined, each)
  const said = log.length
  for (let i = 0; i < 90 * 60 && (T.screen.talking || i < 200); i++) {
    answer()
    step()
  }
  return { ...out, seconds: Math.round(step(1) - from), paid: s().money() - money, solved: s().problems('floorunder').find((each) => each.id === id).solved, after: log.slice(said), hint: hint() }
}
// Out of the hatch, into the yard, and the other way around. Needs a few real seconds in between.
export function surface() {
  float(2, 1.35, 4.3, Math.PI, 0)
  step(6)
  const offered = verb()
  tap('KeyE')
  return offered
}
export function dive() {
  T.clean.enter({ bounds: T.home.plan.bounds, colliders: T.home.colliders, blocks: T.home.blocks, ground: T.home.plan.ground, at: { x: 0, z: -2.6, yaw: 0, pitch: -0.02 } })
  step(6)
  const offered = verb()
  tap('KeyE')
  return offered
}
// Holds a key down for a while and says where that got him.
export function swim(code, frames = 60, { run = false } = {}) {
  const from = T.camera.position.clone()
  if (run) key('keydown', 'ShiftLeft')
  key('keydown', code)
  step(frames)
  key('keyup', code)
  if (run) key('keyup', 'ShiftLeft')
  return { moved: T.camera.position.clone().sub(from).toArray().map(round), at: eyes() }
}
// Swims up to him, from the middle of whatever room he's in, and looks at him.
export function visit(far = 1.7) {
  const { x, y, z } = parts().fish.center
  const { minX, maxX, minZ, maxZ } = T.home.parts.rooms.at?.(x, z) ?? Object.values(AQUARIUM.rooms).find((r) => x > r.minX && x < r.maxX && z > r.minZ && z < r.maxZ)
  const [dx, dz] = [(minX + maxX) / 2 - x, (minZ + maxZ) / 2 - z]
  const long = Math.hypot(dx, dz) || 1
  float(x + (dx / long) * far, Math.min(2.7, y + 0.35), z + (dz / long) * far)
  lookAt(x, y, z)
  step(3)
  return verb()
}
// Follows him around for a while. Says what he did, and whether he ever swam through anything or backwards.
export function watch(seconds = 120) {
  const { day, fish } = parts()
  const did = new Set()
  let backwards = 0
  let swimming = 0
  let jumps = 0
  let last = { ...fish.at }
  for (let i = 0; i < seconds * 60; i++) {
    step()
    did.add(day.doing)
    const [dx, dz] = [fish.at.x - last.x, fish.at.z - last.z]
    const far = Math.hypot(dx, dz)
    if (far > 0.15) jumps++
    if (far > 0.012) {
      swimming++
      if (dx * Math.sin(fish.at.yaw) + dz * Math.cos(fish.at.yaw) > 0) backwards++ // lying down, his face is at the far end
    }
    last = { ...fish.at }
  }
  return { did: [...did], swimming, backwards, jumps }
}
