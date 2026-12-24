// Plays Chapter 1 in one single save, always going where the pink arrow points. Import from the console on localhost, after play() from start.browser.js.
// Works as long as the page stays open: every place is a robot of its own, loaded fresh because Clean has just walked in.
import * as H from './helpers.browser.js'
import * as M from './town.browser.js'
import { SPOILS } from '/src/glitter.js'
import { letterFor } from '/src/homes.js'
import { STANDS } from '/src/townmap.js'

const T = window.testing
const s = () => T.session()
const text = (id) => document.getElementById(id)?.innerText ?? ''
export const robot = (file) => import(`./${file}.browser.js?${Date.now()}`)
// What happened, one line per stop.
export const diary = []
export function note(what, more = {}) {
  diary.push({ t: Math.round(H.step(1)), what, ...more, day: s().day(), money: s().money(), at: T.at, hint: text('hint') })
  return diary.at(-1)
}
// Whatever somebody is telling him, to the end, with polite answers.
export function hearOut(most = 90) {
  let quiet = 0
  const from = H.step(1)
  while (quiet < 60 && H.step(1) - from < most) {
    if (T.screen.asking) H.answer()
    quiet = T.screen.talking || T.screen.asking ? 0 : quiet + 1
  }
  return Math.round(H.step(1) - from)
}
const swimTo = (x, y, z) => {
  T.clean.body.set(x, y - (T.camera.position.y - T.clean.body.y), z)
  H.step(4)
}
// Out of any place, onto the street. A tree or an aquarium first leads to its yard.
export function out() {
  const ways = []
  for (let i = 0; i < 3 && T.at !== 'town'; i++) {
    const was = T.at
    if (['room', 'family', 'germaphobe', 'shop'].includes(was)) {
      ways.push(M.leave())
      continue
    }
    const { min, max } = T.home.door.box
    const [x, y, z] = ['x', 'y', 'z'].map((axis) => (min[axis] + max[axis]) / 2)
    if (was === 'aquarium') swimTo(2, 1.35, 4.3)
    for (const far of [1.3, 1, 1.7]) for (const side of [-1, 1]) {
      if (T.at !== was) continue
      if (was !== 'aquarium') H.stand(x + 0.05, z + side * far, 0, 0)
      H.step(4)
      H.lookAt(x, y, z)
      if (/out|down|go|swim|climb/.test(H.verb())) ways.push(`${H.verb()}, ${H.goOut()}`)
    }
    if (T.at === was) return `no way out of ${was}: ${H.verb()}`
    H.step(30)
  }
  return ways.join('; ')
}
// To wherever the arrow leads, on foot, and in. Says where that was.
export async function onward({ run = true, skip = false } = {}) {
  hearOut(60)
  const left = out()
  if (T.at !== 'town') return { left, goal: null, now: T.at, hint: text('hint') }
  H.step(60)
  hearOut(40)
  const { parts } = T.home
  if (!parts.met) M.meet()
  const soaped = await soapHim()
  const goal = parts.goal
  if (!goal) return { left, goal: null, hint: text('hint') }
  if (skip) M.poseAt(goal)
  const tame = !parts.adopted && /WHEELS/.test(text('hint')) ? M.adopt() : null
  const ride = !skip && parts.adopted && T.home.riding ? M.rideThere() : null
  if (T.home.riding) M.hopOff()
  let walk = skip ? null : M.follow({ run })
  // Mr. Slasher throws rocks. It means: hello.
  if (parts.rock.lies) {
    const { x, y, z } = parts.rock.pokeable.center
    H.stand(x + 1.1, z, Math.PI / 2, -0.5, T.home.plan.ground(x + 1.1, z))
    H.lookAt(x, y, z)
    const rock = H.verb()
    H.tap('KeyE')
    hearOut(60)
    return { left, goal, rock, jobs: Object.keys(s().jobs()).join(), again: await onward({ run, skip }), now: T.at }
  }
  // Something is in the way: a step to the side, like anybody would.
  for (let i = 0; i < 4 && walk?.stuck; i++) {
    H.key('keydown', i % 2 ? 'KeyA' : 'KeyD')
    H.step(50)
    H.key('keyup', i % 2 ? 'KeyA' : 'KeyD')
    walk = { ...M.follow({ run }), aside: i + 1 }
  }
  H.step(20)
  hearOut(40)
  // Nobody lives there, but somebody wants something.
  if (goal === 'board') return { left, goal, walk, notes: takeNotes(), then: await onward({ run, skip }), now: T.at }
  let went = M.goIn(goal)
  H.step(60)
  // Cleaner took this customer: the painting has to be cleaner than his.
  let won
  if (T.at === 'town' && s().stolen?.(goal)) {
    const K = await robot('contest')
    const before = s().money()
    hearOut(60)
    K.ready(40)
    won = { clean: await K.wipe(1) }
    won.over = K.until('over', 80)
    hearOut(40)
    Object.assign(won, { paid: s().money() - before, stolen: s().stolen(goal), goal: parts.goal })
    if (parts.goal === goal) {
      if (T.home.riding) M.hopOff()
      M.poseAt(goal)
      went = M.goIn(goal)
      H.step(60)
    }
  }
  return { left, goal, tame, ride, soaped, won, walk, went, now: T.at }
}
// Every note on Corky, from the first to the last. Says what E said.
export function takeNotes() {
  const took = []
  for (const side of [-0.6, 0.6]) for (const pitch of [0.2, -0.05]) {
    const { x, z, turn } = STANDS.board
    M.pose(x + Math.sin(turn) * 2.6 + Math.cos(turn) * side, z + Math.cos(turn) * 2.6 - Math.sin(turn) * side, turn, pitch)
    if (!/note/.test(H.verb())) continue
    took.push(H.verb())
    H.tap('KeyE')
    H.step(60)
  }
  return took
}
// The night, in whichever bed is his.
export async function night() {
  const F = await robot('family')
  const slept = F.sleep()
  H.step(120)
  hearOut(40)
  return slept
}
// Picks a problem with Tab, like anybody would.
export function pick(want) {
  for (let i = 0; i < 8; i++) {
    if (s().chosen() && (!want || s().chosen() === want)) break
    H.tap('Tab')
    H.step(10)
  }
  return s().chosen()
}
const open = (house) => s().problems(house).filter(({ solved }) => !solved).map(({ id }) => id)
// Walks up to wherever the arrow points in here and presses E. Says what that was.
export function atArrow(far = 1.2) {
  const to = T.home.guide()
  if (!to) return 'no arrow'
  const y = T.clean.body.y
  for (let a = 0; a < 6.28; a += 0.5) {
    H.stand(to.x + Math.sin(a) * far, to.z + Math.cos(a) * far, 0, 0, y)
    H.lookAt(to.x, to.y, to.z)
    for (const down of [0, 0.3, 0.7, 1.1]) {
      if (H.verb()) break
      H.lookAt(to.x, to.y - down, to.z)
    }
    if (H.verb()) break
  }
  const offered = H.verb()
  if (offered) H.tap('KeyE')
  H.step(30)
  return offered || `nothing at ${[to.x, to.y, to.z].map((n) => n.toFixed(1))}`
}
// Cleaner's car, if it's out there: five bars of soap.
export async function soapHim() {
  const { bush } = T.home.parts
  if (!bush?.plan || s().mischief()?.kind !== 'dirties' || s().mischief().soaped) return null
  if (T.home.riding) M.hopOff()
  const S = await robot('sabotage')
  S.stand()
  const hits = []
  for (let i = 0; i < 8 && !s().mischief()?.soaped; i++) hits.push(S.soap())
  H.step(300)
  return { hits: hits.length, last: hits.at(-1) }
}
// The glitter he left behind in a finished house.
const GLITTER = { germaphobe: ['Digit3', [[-0.35, 2.1, 0, -0.6]]], floorunder: ['Digit5', [[0, 5.6, 0, -0.5], [0, 3.4, 0, -0.5], [0, 1.2, 0, -0.5]]], septic: ['Digit3', [[0, 1.4, 0, -0.8]]], slasher: ['Digit5', [[0, 4.6, 0, -0.4], [-2.6, 1, 0, 0], [2.6, 1, 0, 0]]] }
export async function tidyUp() {
  const { house, tidy } = s().mischief() ?? {}
  if (house !== T.at || tidy) return null
  const S = await robot('sabotage')
  const [code, from] = GLITTER[house]
  const before = s().money()
  let clean = await S.tidy(SPOILS[house].surface, code, from, 0.24, 1.8, 2)
  for (let i = 0; i < 6 && clean < 1; i++) {
    if (s().fullness('vacuum') === 1) {
      if (house === 'septic') await (await robot('temple')).toWell()
      else {
        if (s().binFullness() === 1) H.takeOut()
        H.tap('Digit3')
        H.stand(1.5, 0.35, 0, 0)
        await H.click(T.home.bin.who.name)
        H.step(70)
      }
    }
    clean = await S.tidy(SPOILS[house].surface, code, from, 0.17, 1.6, 1)
  }
  hearOut(40)
  return { house, clean, paid: s().money() - before }
}
const ROOMS = {
  'the zen garden': ['leaves', 'moss'], 'the bath house': ['steam', 'fizz'], 'the holy kitchen': ['rice', 'tea'], 'the bell tower': ['popcorn', 'balcony'],
  'the knitting room': ['fluff', 'string'], 'the tree kitchen': ['jam', 'tiles'], 'under the bed': ['nibbles', 'lace'], 'the noise room': ['suds', 'bill'],
}
// Everything is perfect here: goes wherever the arrow points until he has been celebrated and has his present.
export function party(house, most = 14) {
  const steps = []
  const before = s().money()
  for (let i = 0; i < most && (!s().celebrated(house) || s().treasure(house) === 'open'); i++) {
    hearOut(90)
    H.step(120)
    const to = T.home.guide()
    if (!to) continue
    steps.push(atArrow())
  }
  hearOut(90)
  return { party: house, steps, celebrated: s().celebrated(house), treasure: s().treasure(house), paid: s().money() - before }
}
// What he does in each place, once he's there. Says how that went.
export const WORK = {
  async germaphobe() {
    if (s().jobs().germaphobe === 'accepted') return (await robot('house')).wholeJob(0)
    if (!open('germaphobe').length) return party('germaphobe')
    const P = await robot('problems')
    P.listen(30)
    const id = pick()
    return id ? { id, ...(await P.solve(id)) } : { id, open: open('germaphobe'), hint: text('hint') }
  },
  async floorunder() {
    const D = await robot('driveway')
    if (s().jobs().floorunder === 'done') {
      const dived = (await robot('aquarium')).dive()
      while (T.trip) H.step()
      H.step(60)
      return { dived, ...(await WORK.aquarium()) }
    }
    const did = { stumbled: s().jobs().floorunder ? null : D.stumble(), heard: D.hearHimOut(), cleaner: [] }
    const { visit } = D.parts?.() ?? T.home.parts
    const look = () => visit && did.cleaner.at(-1) !== visit.state && did.cleaner.push(visit.state)
    for (let i = 0; i < 6 && H.cleanliness('drive') < 1; i++) (await D.washDrive({ apart: 0.24, pace: 2, each: look }), look())
    for (let i = 0; i < 4 && H.cleanliness('glass') < 1; i++) (await D.washGlass({ apart: 0.15, pace: 1.6, each: look }), look())
    did.papers = D.binPapers().length
    for (let i = 0; i < 90 && (T.screen.talking || i < 20); i++) (H.answer(), H.step(60), look())
    hearOut(60)
    for (const { id, tasks } of [{ id: 'floorunder', tasks: ['drive', 'glass', 'laundry'] }]) did[id] = tasks.map(H.cleanliness)
    did.job = s().jobs().floorunder
    did.hides = D.dig()
    return did
  },
  async septic() {
    const E = await robot('temple')
    hearOut(60)
    if (s().jobs().septic !== 'done') {
      const did = { tablet: await E.tablet(), mat: await E.mat(), rang: T.clean.light.on || E.ring() }
      did.climbed = E.climb().length
      did.hatch = E.hatch()
      did.rafters = await E.rafters()
      did.wishes = E.wishes().length
      did.cloud = E.cloudWish()
      did.heard = hearOut(90)
      return { ...did, left: ['tablet', 'mat', 'laundry', 'rafters'].map(H.cleanliness), job: s().jobs().septic }
    }
    if (!open('septic').length) return party('septic')
    const id = pick()
    const did = {}
    if (id === 'the holy kitchen') {
      H.stand(0, -3.4, 0, 0)
      H.step(200)
      hearOut(40)
      for (let i = 0; i < 6 && !s().emergency(id)?.over; i++) did.boo = E.boo()
      hearOut(40)
    }
    for (const task of ROOMS[id] ?? []) {
      if (task === 'balcony') {
        if (!T.clean.light.on) E.ring()
        H.stand(3, -6.75, 0, 0)
        H.step(30)
        did.tower = E.upTheTower().at(-1)
        did.balcony = await E.balcony()
      }
      else did[task] = await E.clear(task)
    }
    hearOut(60)
    return { id, ...did, solved: !open('septic').includes(id) }
  },
  async slasher() {
    const Y = await robot('slasher')
    hearOut(60)
    if (s().jobs().slasher === 'done') {
      let climbed
      for (let i = 0; i < 6 && !T.trip; i++) (H.step(60), hearOut(20), (climbed = atArrow()))
      while (T.trip) H.step()
      H.step(60)
      return { climbed, ...(T.at === 'treehouse' && (await WORK.treehouse())) }
    }
    const did = { slabs: (await Y.slabs()).at(-1).clean, shed: (await Y.shed()).clean, lid: await Y.lid(), wool: Y.wool().clean }
    did.heard = hearOut(90)
    did.dug = Y.dig()
    return { ...did, heardToo: hearOut(60), job: s().jobs().slasher }
  },
  async aquarium() {
    const A = await robot('aquarium')
    hearOut(60)
    if (!open('floorunder').length) return party('floorunder')
    const id = pick()
    const did = { id, ...(id && (await A.solve(id))) }
    hearOut(40)
    did.up = A.surface()
    while (T.trip) H.step()
    H.step(60)
    return { ...did, now: T.at }
  },
  async treehouse() {
    const K = await robot('treehouse')
    hearOut(60)
    if (!open('slasher').length) return party('slasher')
    const id = pick()
    const did = { id }
    if (id === 'the noise room') did.plugs = K.unplug()
    hearOut(40)
    for (const task of ROOMS[id] ?? []) {
      const cabin = { fluff: 'den', string: 'den', jam: 'kitchen', tiles: 'kitchen', nibbles: 'bedroom', lace: 'bedroom', suds: 'stage', bill: 'stage' }[task]
      if (K.here() !== cabin) did.climbed = K.climb(cabin)
      did[task] = await K.clear(task)
    }
    hearOut(60)
    did.solved = !open('slasher').includes(id)
    if (K.here() !== 'net') K.fall(K.here())
    return did
  },
  async shop() {
    const S = await robot('shop')
    const taps = S.welcome()
    const tool = s().needs()
    return { taps, tool, bought: tool && s().offer(tool).state === 'yours to buy' ? S.ask(tool) : s().offer(tool ?? 'mint') }
  },
}
// Waits for the phone and picks it up. Says who it was, and what's wrong there now.
export function phone(most = 120) {
  for (let i = 0; i < most * 60 && !s().phone(); i++) H.step(1)
  const who = s().phone()
  if (!who) return null
  H.tap('KeyP')
  hearOut(60)
  return { who, open: open(who) }
}
// Whoever is boiling gets a song.
export async function calm() {
  const house = { aquarium: 'floorunder', treehouse: 'slasher' }[T.at] ?? T.at
  if (!s().friend(house)?.upset || T.at !== 'germaphobe') return null
  return (await robot('friends')).chat().after.friend
}
// Straight home, without looking where the arrow goes.
function home() {
  out()
  if (T.home.riding) M.hopOff()
  M.poseAt('family')
  M.goIn('family')
}
// From the bed to the bed. most: how many places he goes to before he has had enough and goes home.
export async function day(told = {}, most = 5) {
  const F = await robot('family')
  if (T.at === 'family') told.ate = F.eat().verbs.length
  told.stops = []
  for (let i = 0; i < most; i++) {
    const on = await onward()
    const stop = { goal: on.goal, now: on.now, ...(on.rock && { rock: on.rock }), ...(on.soaped && { soaped: on.soaped }), ...(on.won && { won: on.won }), ...(on.ride && { rode: on.ride.meters }), ...(on.walk?.stuck && { stuck: on.walk.at }), ...(on.went?.now?.startsWith('still') && { went: on.went }) }
    told.stops.push(stop)
    if (on.won) continue
    if (!on.goal || on.now === 'town') break
    if (on.now === 'family') {
      stop.hint = text('hint')
      if (letterFor(s().jobs())) (stop.letter = atArrow(), hearOut(60), note('letter', { jobs: Object.keys(s().jobs()).join() }))
      continue
    }
    if (!WORK[on.now]) break
    stop.calm = (await calm()) ?? undefined
    stop.glitter = (await tidyUp()) ?? undefined
    stop.did = await WORK[on.now]()
    hearOut(30)
    note(on.now, { did: stop.did?.id ?? stop.did?.tool })
  }
  if (!told.night) {
    told.left = [...Object.keys(s().jobs()).flatMap(open), ...s().board().map(({ house }) => `a note from ${house}`)]
    told.done = s().doneToday()
    hearOut(60)
    if (T.at !== 'family') (home(), H.step(60), hearOut(40))
    told.night = await night()
  }
  note('morning')
  return told
}
