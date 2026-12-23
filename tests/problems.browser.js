// Solving somebody's problems the way a person would: with the mouse, from where you'd stand. Import from the console on localhost, once he's inside.
import { answer, click, cleanliness, face, log, lookAt, middle, mouse, release, stand, step, tap, verb } from './helpers.browser.js'
const T = window.testing
import { BEDROOM, UPSTAIRS } from '../src/familyhouse.js'
const s = () => T.session()

// Where to stand for each mess, and which part of it to do from there: [x, z, y, from, to], as shares of its width.
const FROM = {
  bunnies: [[-1.1, 2.3, 3.1, 0, 0.55], [1.3, 2.3, 3.1, 0.45, 1]],
  prints: [[1.8, 1.1, 3.1, 0, 0.6], [1.8, 1.9, 3.1, 0.4, 1]],
  splats: [[0.25, -3.4, 0, 0, 0.55], [1.4, -3.4, 0, 0.45, 1]],
  soot: [[0.6, 8.25, 0, 0, 1]],
  foam: [[0.4, 7.1, 0, 0, 0.55], [1.7, 7.1, 0, 0.4, 1]],
  slime: [[-11.2, 5.05, 0, 0, 1]],
  weed: [[-7.6, 8.4, 0, 0, 1], [-7.6, 5, 0, 0, 1]],
  whirl: [[-2.9, 5.75, 0, 0, 1], [-1.75, 6.9, 0, 0.4, 1], [-3.7, 6.9, 0, 0, 0.5]],
  tide: [[-2.5, 6.1, 0, 0, 0.6], [-2.5, 6.6, 0, 0.4, 1]],
  skids: [[-0.2, -3.2, 0, 0, 0.4], [1, -3.2, 0, 0.3, 0.75], [2.4, -3.2, 0, 0.6, 1]],
}
const zigzag = (a, b, height, gap) => {
  const path = []
  for (let y = 0.05, i = 0; y < height; y += gap, i++) path.push([i % 2 ? b : a, y], [i % 2 ? a : b, y])
  return path
}
async function empty(tool) {
  await release()
  const back = [T.clean.body.x, T.clean.body.z, T.clean.look.yaw, T.clean.look.pitch, T.clean.body.y]
  if (tool === 'rag') {
    const washer = T.pokeables.find((thing) => thing.cleans?.includes('rag'))
    stand(-3.4, 6.9, 0, 0)
    await click(washer.who.name)
    step(35)
    lookAt(...T.home.pile.center.toArray())
    tap('KeyE')
    step(30)
  } else {
    stand(1.5, 0.35, 0, 0)
    if (s().binFullness() === 1) s().liftBin() && s().emptyBin()
    await click(T.home.bin.who.name)
    step(70)
  }
  stand(...back)
}
// Cleans one mess. Says how long it took and how often the tool had to be emptied.
export async function cleanPatch(id, stations = FROM[id]) {
  const place = T.places[id]
  const { width, height } = place.size
  const floor = place.mess === 'crumbs'
  const begun = step(1)
  let trips = 0
  const done = () => s().cleanliness(id) >= 1
  async function go(code, tool, gap, speed, passes) {
    for (let pass = 0; pass < passes && !done(); pass++) {
      for (const [x, z, y, from, to] of stations) {
        stand(x, z, 0, 0, y)
        tap(code)
        step(20)
        const path = zigzag(Math.max(0.04, from * width), Math.min(width - 0.04, to * width), height, gap)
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
          if (tool !== 'spray' && s().fullness(tool) === 1) {
            trips++
            await empty(tool)
            tap(code)
            step(20)
            face(id, b)
            step(8)
            mouse('mousedown', ...middle())
          }
        }
        await release()
        if (done()) break
      }
    }
  }
  if (floor) await go('Digit3', 'vacuum', 0.2, 1.7, 8)
  else {
    await go('Digit2', 'spray', 0.24, 1.6, 2)
    await go('Digit1', 'rag', 0.13, 1.2, 8)
  }
  return { clean: cleanliness(id), seconds: Math.round(step(1) - begun), trips }
}
// The whole emergency, on foot: look, get scared, read the note, find Hoseph, spray. late: only once it can't get any bigger.
// at: what else to do at some moments, like taking a picture.
export async function putOut({ late = false, at = {} } = {}) {
  const id = 'her kitchen'
  const from = step(1)
  const said = log.length
  const out = {}
  const now = () => s().emergency(id)
  const pause = async (name) => at[name] && (await at[name]())
  const { flame, hose } = T.home.parts.fire
  if (s().chosen() !== id) s().choose(id)
  stand(0.9, 6.9, Math.PI, -0.1)
  for (let i = 0; i < 1500 && !now().underway; i++) step(1)
  step(60)
  await pause('invited')
  for (let i = 0; i < 400 && flame.gone; i++) step(1)
  step(12)
  await pause('fwoomp')
  step(80)
  out.start = { ...now(), hint: document.getElementById('hint').innerText, list: document.getElementById('list').innerText.split('\n') }
  stand(1.2, 8.5, Math.PI, 0)
  lookAt(1.27, 1.5, 9.7)
  out.hook = verb()
  tap('KeyE')
  step(40)
  out.note = document.getElementById('hint').innerText
  await pause('hook')
  if (late) {
    stand(1.9, 6.6, 2.9, -0.05)
    for (let i = 0; i < 6000 && !now().turned; i++) step(1)
    step(14)
    await pause('burst')
    step(70)
    await pause('popcorn')
  }
  const { x, y, z } = hose.at
  stand(x - 0.1, z - 1, Math.PI, 0)
  lookAt(x, y, z)
  step(5)
  await pause('line')
  out.line = verb()
  tap('KeyE')
  step(40)
  out.holding = T.home.armful.holding
  await pause('held')
  stand(0.75, 7.6, Math.PI, 0)
  lookAt(...flame.center.toArray())
  out.before = { ...now() }
  mouse('mousedown', ...middle())
  step(50)
  await pause('spray')
  const began = step(1)
  for (let i = 0; i < 1800 && !now().over; i++) {
    if (i % 30 === 0) lookAt(...flame.center.toArray())
    step(1)
  }
  out.sprayed = +(step(1) - began).toFixed(1)
  await release()
  step(20)
  await pause('out')
  step(160)
  await pause('after')
  out.after = { ...now(), holding: T.home.armful.holding, list: document.getElementById('list').innerText.split('\n'), hint: document.getElementById('hint').innerText }
  out.seconds = Math.round(step(1) - from)
  out.said = log.slice(said).filter((line) => line.includes(' says: ')).map((line) => line.replace(/^[\d.]+ /, ''))
  return out
}
// The same for the pool: wait for her to go out there, see it happen, pull her out and wring her. late: only once she has drunk all of it.
export async function wringOut({ late = false, wait = 0, at = {} } = {}) {
  const id = 'her pool'
  const from = step(1)
  const said = log.length
  const out = {}
  const now = () => s().emergency(id)
  const pause = async (name) => at[name] && (await at[name]())
  const { her, life, pool } = T.home.parts
  if (s().chosen() !== id) s().choose(id)
  const spot = [-8.9, 5.4]
  const began = step(1)
  stand(spot[0], 7.2, 0.5, 0)
  for (let i = 0; i < 3600 && !(life.doing === 'edge' && life.there); i++) {
    step(1)
    if (i % 10 === 0) lookAt(...her.center.toArray())
    if (life.outdoors && life.at.z > 9 && !out.dashed) {
      out.dashed = true
      await pause('dash')
    }
  }
  out.cameOut = +(step(1) - began).toFixed(1)
  stand(...spot, 0.8, -0.1)
  lookAt(-9.6, 0.6, 3)
  step(50)
  await pause('edge')
  for (let i = 0; i < 900 && pool.stage === 'free'; i++) step(1)
  step(50)
  await pause('slips')
  for (let i = 0; i < 300 && pool.stage === 'slips'; i++) {
    step(1)
    lookAt(...her.center.toArray())
    if (i === 50) await pause('falls')
  }
  step(9)
  await pause('splash')
  step(120)
  out.start = { ...now(), hint: document.getElementById('hint').innerText, list: document.getElementById('list').innerText.split('\n') }
  lookAt(...her.center.toArray())
  step(wait * 60)
  await pause('soaks')
  if (late) {
    for (let i = 0; i < 6000 && !now().turned; i++) step(1)
    step(60)
    lookAt(...her.center.toArray())
    step(5)
    await pause('full')
  }
  stand(-11, 5, 0, -0.2)
  lookAt(...her.center.toArray())
  step(10)
  out.before = { ...now(), level: +T.home.parts.pool.level.toFixed(2) }
  out.offer = verb()
  tap('KeyE')
  step(30)
  await pause('gloves')
  out.again = verb()
  tap('KeyE')
  step(40)
  await pause('tugs')
  for (let i = 0; i < 200 && pool.stage !== 'held'; i++) step(1)
  step(45)
  out.holding = T.home.armful.holding
  out.held = document.getElementById('hint').innerText
  await pause('held')
  stand(-8.4, 7.4, -1.2, -0.12)
  step(20)
  await pause('lawn')
  mouse('mousedown', ...middle())
  step(70)
  await pause('wrings')
  const squeezed = step(1)
  for (let i = 0; i < 1800 && !now().over; i++) {
    T.clean.look.yaw += 0.006
    step(1)
    if (i === 120) await pause('wringing')
  }
  out.wrung = +(step(1) - squeezed).toFixed(1)
  await release()
  step(35)
  await pause('dries')
  for (let i = 0; i < 400 && pool.stage !== 'free'; i++) step(1)
  step(20)
  lookAt(...her.center.toArray())
  step(30)
  await pause('dry')
  step(160)
  out.after = { ...now(), holding: Boolean(T.home.armful?.holding), list: document.getElementById('list').innerText.split('\n'), hint: document.getElementById('hint').innerText }
  out.seconds = Math.round(step(1) - from)
  out.said = log.slice(said).filter((line) => line.includes(' says: ')).map((line) => line.replace(/^[\d.]+ /, ''))
  return out
}
// And for the lake in the laundry room: wade in, grab the end of the sock, walk off with it and bring it to Tumbelina.
export async function unplug({ at = {}, letGo = false } = {}) {
  const id = 'her laundry'
  const from = step(1)
  const said = log.length
  const out = {}
  const pause = async (name) => at[name] && (await at[name]())
  const { flood } = T.home.parts
  const walkTo = (x, z, pitch = -0.1, speed = 2.4) => {
    const { body } = T.clean
    const [dx, dz] = [x - body.x, z - body.z]
    const far = Math.hypot(dx, dz)
    const yaw = Math.atan2(-dx, -dz)
    const [x0, z0] = [body.x, body.z]
    for (let gone = 0; gone < far && flood.stage === stage;) {
      gone = Math.min(far, gone + speed / 60)
      body.set(x0 + (dx / far) * gone, body.y, z0 + (dz / far) * gone) // stand() takes its time
      Object.assign(T.clean.look, { yaw, pitch })
      step(1)
    }
  }
  let stage = flood.stage
  if (s().chosen() !== id) s().choose(id)
  out.start = stage
  stand(-2.05, 4.1, Math.PI, -0.15)
  step(60)
  await pause('door')
  walkTo(-2.05, 5.75)
  step(30)
  await pause('lake')
  lookAt(...flood.toe.head.position.toArray())
  step(5)
  out.offer = verb()
  await pause('toe')
  tap('KeyE')
  step(30)
  stage = flood.stage
  out.grabbed = stage
  await pause('grabbed')
  walkTo(-2.05, 4.2)
  if (letGo) {
    tap('Digit1')
    step(40)
    out.letGo = [flood.stage, T.clean.held?.() ?? '']
    stage = flood.stage
    walkTo(-2.05, 5.75)
    lookAt(...flood.toe.head.position.toArray())
    step(5)
    tap('KeyE')
    step(20)
    stage = flood.stage
    walkTo(-2.05, 4.2)
  }
  await pause('hall')
  walkTo(0.4, 4)
  T.clean.look.yaw = 1.57
  step(3)
  await pause('stretched')
  walkTo(2.6, 4)
  out.far = +flood.stretched.toFixed(2)
  await pause('far')
  walkTo(5, 4)
  await pause('lawn')
  walkTo(11, 4)
  out.popped = [flood.stage, T.clean.body.x.toFixed(2), +(step(0) - from).toFixed(1)]
  await pause('pop')
  step(50)
  stage = flood.stage
  await pause('carried')
  stand(-2.05, 4.1, Math.PI, -0.2)
  walkTo(-2.05, 5.7, -0.35)
  step(70)
  await pause('drains')
  step(80)
  await pause('whirl')
  step(200)
  out.level = flood.level
  walkTo(-2.9, 6.9)
  lookAt(-3.08, 0.8, 7.9)
  step(5)
  out.give = verb()
  await pause('give')
  tap('KeyE')
  step(25)
  await pause('flying')
  step(70)
  await pause('reunion')
  out.talk = listen()
  await pause('after')
  out.hint = document.getElementById('hint').innerText
  out.seconds = Math.round(step(1) - from)
  out.said = log.slice(said).filter((line) => line.includes(' says: ')).map((line) => line.replace(/^[\d.]+ /, ''))
  return out
}
// Everybody talks until they're done.
export function listen(most = 60) {
  const said = log.length
  for (let i = 0; i < most * 60 && (T.screen.busy || i < 90); i++) {
    step(1)
    if (T.screen.asking) answer()
    else if (T.screen.talking && i % 100 === 99) T.screen.hurry()
  }
  return log.slice(said).filter((line) => line.includes(' says: ')).map((line) => line.replace(/^[\d.]+ /, ''))
}
export async function solve(problem, options) {
  const before = s().money()
  const { tasks } = s().problems('germaphobe').find(({ id }) => id === problem)
  const out = {}
  if (s().emergency(problem) && !s().emergency(problem).over) out.drama = await ({ 'her pool': wringOut, 'her laundry': unplug }[problem] ?? putOut)(options)
  for (const id of tasks) if (T.places[id]) out[id] = await cleanPatch(id)
  out.said = listen()
  out.earned = s().money() - before
  out.shown = document.getElementById('money').innerText
  out.list = document.getElementById('list').innerText.split('\n')
  out.hint = document.getElementById('hint').innerText
  out.solved = s().problems('germaphobe').filter(({ solved }) => solved).map(({ id }) => id)
  return out
}
// To bed at home, whatever the room looks like. Says which day it is then.
export function sleepAtHome() {
  const { bed } = BEDROOM
  stand(bed.x + 0.98, bed.z + 0.4, 0, 0, UPSTAIRS)
  lookAt(bed.x, UPSTAIRS + bed.top, bed.z)
  step(10)
  const offered = verb()
  tap('KeyE')
  step(4)
  if (!T.trip) tap('KeyE') // he has to say it twice if there's still work
  step(620)
  return { offered, day: s().day() }
}
