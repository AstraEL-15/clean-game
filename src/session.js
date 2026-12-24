// The game session: every rule of the game, with no graphics.
// It takes player actions and reports what a player would notice.
// Several people can be in one session. What's theirs is in worker.js, and everything in here is shared.
import { PRIZE, createBoss } from './boss.js'
import { createClock } from './clock.js'
import { cellAt, comb, createGrid, describe, fizz, howClean, press, remember, restore, rinse, soak, splat, wipe, wipeOut } from './dirt.js'
import { createEmergency } from './emergency.js'
import { createMeetings } from './meetings.js'
import { createPerfection } from './perfection.js'
import { TREATS } from './pocket.js'
import { THANKS, createRival } from './rival.js'
import { worksFor } from './homes.js'
import { SPECIALS } from './specials.js'
import { createTossing } from './tossing.js'
import { LEAVES } from './smidge.js'
import { createSofa } from './sofa.js'
import { createTrash } from './trash.js'
import { TOOLS, createWorker, plain, recall } from './worker.js'

const FINISHES_ITSELF_AT = 0.95
const HARDLY = 0.003 // square meters a second: polishing this little isn't tiring
// The phone, in seconds.
const RINGS_AFTER = 4
const RINGS_FOR = 14
const CALLS_AGAIN_AFTER = 14 // days
const STAYS_UP = 90 // seconds somebody is awake for, once they're up in the middle of the night
const KISSED_BETTER = 0.5 // how much of a bruise a friend takes away
const STUCK_AT = 0.3 // how much of the rag must be on dry stickiness before it won't budge

// What a very good friend teaches him: a whole floor's worth of anything, in one go. It isn't a tool, so it never gets full.
const BELLY = { reachesUp: 0.1, radius: 0.36, perMeter: 3.4, touch: wipe }

const FIRST = 'first' // whoever was here before anybody joined
const ME = FIRST // which is whoever sits at this computer
const CHANGES = ['begin', 'over', 'party', 'note', 'answer', 'retreat'] // what somebody else can do that makes a place look different at once
const ASTRAY = 0.012 // how much cleaner something can be at another computer before somebody has to look
const LYING_AROUND = Object.keys(TOOLS).filter((tool) => tool !== 'washer') // nobody leaves a knight lying around

// One session is one place: the back room, or a customer's home.
// calls: who might phone, and after how many chores ever: [{ id, after }].
// tools: what is lying around here to use. Clean always has his rag, and anything he was given to keep.
// job: { id, pays, lends, tasks }, when somebody is paying for this. tasks: the surfaces and chores to finish.
// cash: money hidden around here: [{ id, amount }].
// problems: what else is wrong at the houses in town, once the first job there is done: [{ id, house, pays, again, tasks, emergency }]. again: what it pays when it happens another time.
// houses: what's in it for him once everything in a house is solved: { house: { bonus, treasure } }.
// folks: who might become a friend, by the name of their house: see friendship.js.
// emergency: { task, starts, grows } if it gets bigger by itself. Surfaces that come after it say so: after: the task. turned: what's different about them if it got as big as it gets.
// room: the walls, the bin and the bed. water: whether it's full of that.
// sofa: somebody big who wants to be carried, once the first job here is done: { lies, goals: { pool, home }, pays, open }, see sofa.js. Each goal is { x, z, radius, lies }, and lies is how she ends up there.
// practice: how many chores Clean has ever finished, if no save says so.
// saved: what save() gave last time, if there was a last time.
// pockets: what pockets() gave in the place he just came from. It wins over anything saved here.
export function createSession({ surfaces, things, room, snacks = [], calls = [], tools = LYING_AROUND, job, cash = [], problems = [], houses = {}, folks = {}, sofa: trip = null, practice = 0, saved, pockets, random }) {
  const own = { ...plain(saved), ...plain(pockets) }
  // Everybody who's working here. The first one is whoever has always been here, and the others can come and go.
  const loot = Object.values(houses).map(({ treasure }) => treasure)
  // Friends share what they brought, but not the only knight in town.
  const crew = new Map()
  const shared = () => (crew.size > 1 ? [...crew.values()].flatMap((one) => [...one.kept]).filter((tool) => tool !== 'washer') : [])
  const hire = (was, more) => createWorker(plain(was), { around: tools, shared, folks, loot, ...more })
  const first = hire(own, { practice })
  crew.set(FIRST, first)

  // What whoever is at this computer did, for everybody else's. While he's alone, nobody keeps count.
  let deeds = null
  const did = (who, ...deed) => void (who === FIRST && deeds?.push(deed))
  // What somebody else's computer decides, so that it only happens once. town: the time, the phone and Cleaner's nights. place: what grows and flies around here by itself.
  let led = { town: false, place: false }
  const short = (spot) => spot.map((each) => Math.round(each * 1e4) / 1e4)

  // Everybody notices this. And if a chore is finished, everybody has learned something.
  const tell = (event) => crew.forEach((one) => one.tell(event))
  function announce(event) {
    tell(event)
    if (event.type === 'landed' && event.in === 'basket' && swallows) trash.add(1 / tissues)
    if (event.type === 'finished') crew.forEach((one) => one.learn())
  }
  // Nobody has to share. Whatever somebody pays, everybody gets all of it.
  const pay = (amount) => crew.forEach((one) => (one.money += amount))

  const jobs = Object.fromEntries(Object.entries(plain(own.jobs)).filter(([, state]) => state === 'accepted' || state === 'done'))
  let day = Math.max(1, Math.floor(recall(own.day, 1, 1e6)))
  // today: the problem they picked, and how many jobs are finished since the sun came up. Older saves only knew whether there was one.
  const solved = new Set(problems.map(({ id }) => id).filter((id) => Array.isArray(own.solved) && own.solved.includes(id)))
  const perfectionFrom = (was) => createPerfection({ houses, problems, jobs, solved, today: () => day }, was)
  let perfection = perfectionFrom(own)
  // The finished jobs nobody can spoil anymore.
  const blessed = new Set((Array.isArray(plain(own.blessings).on) ? own.blessings.on : []).filter((id) => jobs[id] === 'done'))
  let meetings = createMeetings(own.out, random)
  let boss = createBoss(own.boss, random)
  const rivalFrom = (was) => createRival(was, Object.keys(jobs).filter((id) => jobs[id] === 'done'))
  let rival = rivalFrom(own.rival)
  const spoiled = (id) => rival.act()?.kind === 'dirties' && rival.act().house === id && !rival.act().tidy
  const stolen = (id) => rival.act()?.kind === 'steals' && rival.act().house === id
  const isOver = (id) => solved.has(id) && !perfection.isBack(id)
  const isOpen = ({ id, house }) => jobs[house] === 'done' && !isOver(id)
  const mayDo = (problem) => isOpen(problem) && !stolen(problem.house)
  const today = { problem: problems.find(({ id }) => id === plain(own.today).problem && !isOver(id))?.id ?? null, done: Math.floor(recall(plain(own.today).done, Number(plain(own.today).over === true), 1e6)) }
  let clock = createClock(own.clock, today.done)
  // Breakfast is back every morning. Everything else only comes back where he slept.
  const fresh = Number.isInteger(saved?.stocked) && saved.stocked < day
  let larder = snacks.filter(({ id, breakfast }) => !Array.isArray(saved?.snacks) || saved.snacks.includes(id) || (breakfast && fresh))
  // Everybody gets a whole breakfast. By what's on the plate: who had theirs.
  const plates = new Map()
  const everybodyHad = (id) => [...crew.keys()].every((who) => plates.get(id)?.includes(who))
  let sneaks = own.sneaks === true // Cleaner's night is over, but he's still waiting for Clean to look the other way
  const earned = () => Object.values(jobs).includes('done')
  const isNight = () => clock.look().phase === 'night'
  const up = new Map() // who is awake in the middle of the night, and for how many more seconds
  // Nobody goes to bed before the first job there is done, with a party to go to, in the middle of something, or boiling.
  const waitsUp = (id) => jobs[id] === 'accepted' || (perfection.perfect(id) && !perfection.celebrated(id)) || [...crew.values()].some(({ friendship }) => friendship.look(id)?.upset) || problems.some((problem) => problem.house === id && problem.id === underway())
  const asleep = (id) => isNight() && !up.has(id) && !waitsUp(id)
  const emergencies = new Map(problems.filter(({ emergency }) => emergency).map(({ id, emergency }) => [id, createEmergency(emergency, plain(own.trouble)[id])]))
  const underway = () => [...emergencies].find(([, each]) => each.look(day).underway)?.[0] ?? null
  // The mess of a problem isn't there before the first job is done, and what an emergency leaves behind isn't there before it's over.
  const grids = new Map()
  // Whether this is what Cleaner got his hands on: it's dirty all over again, his way.
  const ruined = ({ spoiled: his }) => Boolean(his) && spoiled(job?.id)
  function lay(surface) {
    const trouble = surface.after && emergencies.get(surface.problem)?.look(day)
    if ((surface.problem && jobs[job?.id] !== 'done') || (trouble && !trouble.over) || (surface.winsBack && rival.act()?.kind !== 'steals')) return
    const his = ruined(surface)
    const grid = createGrid({ ...surface, ...(trouble?.grew && surface.turned), ...(his && { lines: [], ...surface.spoiled }) }, isOver(surface.problem))
    const old = perfection.isBack(surface.problem) && !perfection.sameAs(saved, problems.find(({ id }) => id === surface.problem).house) // from the last time this happened
    if (!grid.finished && !old && (!(his || surface.winsBack) || rival.sameAs(plain(saved).rival))) restore(grid, plain(saved?.surfaces)[surface.id])
    grids.set(surface.id, grid)
  }
  surfaces.forEach(lay)
  const found = new Set((Array.isArray(own.found) ? own.found : []).filter((id) => typeof id === 'string'))
  let ringing = null // { id, left } while somebody is calling
  let quiet = RINGS_AFTER // seconds until the phone may ring
  // The day somebody last called, by who it was. One call is enough: whoever he missed, he can call back.
  const called = new Map(Object.entries(plain(own.called)).filter(([, when]) => Number.isInteger(when)).map(([id, when]) => [id, Math.min(when, day)]))
  const rested = (id) => !called.has(id) || day - called.get(id) >= CALLS_AGAIN_AFTER
  // Somebody new comes first. After that, somebody who left him a note on the board, if the phone has been quiet for long enough.
  const missed = () => calls.find(({ id }) => called.has(id) && !jobs[id] && ringing?.id !== id)?.id ?? null
  function caller() {
    const fresh = calls.find(({ id, after }) => Math.max(...[...crew.values()].map((one) => one.practice)) >= after && !jobs[id])
    if (fresh) return rested(fresh.id) ? fresh.id : null
    if (![...called.keys()].every(rested)) return null
    return calls.map(({ id }) => id).filter((id) => perfection.note(id) && !stolen(id)).sort((a, b) => (called.get(a) ?? 0) - (called.get(b) ?? 0))[0] ?? null
  }

  function listen(dt) {
    if (ringing) {
      if ((ringing.left -= dt) > 0 || led.town) return
      did(FIRST, 'missed')
      stopsRinging()
      return
    }
    if (led.town) return
    if ((quiet -= dt) > 0 || isNight()) return
    const next = caller()
    if (!next) return
    did(FIRST, 'rings', next)
    rings(next)
  }
  function rings(id) {
    called.set(id, day)
    ringing = { id, left: RINGS_FOR }
    tell({ type: 'ringing', call: id })
  }
  function stopsRinging() {
    if (ringing) tell({ type: 'missed', call: ringing.id })
    ringing = null
  }

  const calmed = (task) => [...emergencies.values()].find((each) => each.task === task)?.look(day)
  // Which surfaces have soap on them that's still scrubbing, and the time since it last ate anything.
  const underwater = room?.water === true
  const soapy = new Set()
  // By name: which surfaces look different now, and it wasn't them who did it.
  const news = new Map([[FIRST, new Set()]])
  const looksNew = (surface, by) => news.forEach((some, who) => who !== by && some.add(surface))
  let soaking = 0
  function scrubAlone(dt) {
    if ((soaking += dt) < 0.1) return
    for (const id of soapy) {
      const grid = grids.get(id)
      if (!fizz(grid, soaking)) soapy.delete(id)
      looksNew(id)
      if (!grid.finished && nearlyDone(grid)) finish(grid)
      speak(grid)
    }
    soaking = 0
  }

  const howDone = (id) => (calmed(id) ? Number(calmed(id).over) : id === 'laundry' ? tossing.tidied('basket') : id === 'bed' ? tossing.made() : id === 'curb' ? Number(tookOut) : grids.has(id) ? howClean(grids.get(id)) : 0)

  // The same trouble as last time pays a little extra, and not all of it again.
  const terms = ({ id, pays, again = pays, tasks }) => ({ pays: perfection.isBack(id) ? again : pays, tasks })
  function choose(id) {
    const problem = problems.find((each) => each.id === id)
    if (!problem || !mayDo(problem) || (underway() && underway() !== id)) return false
    today.problem = id
    return true
  }
  // Pays for whatever is finished here: the first job, or a problem. It doesn't have to be the one he picked.
  function settleUp() {
    const problem = job && jobs[job.id] === 'done' ? problems.find((each) => each.house === job.id && mayDo(each) && each.tasks.every((id) => howDone(id) === 1)) : null
    const { pays, tasks } = problem ? terms(problem) : { ...job }
    if (!job || (!problem && jobs[job.id] === 'done') || tasks.some((id) => howDone(id) < 1)) return
    settled(job.id, problem?.id ?? null, pays)
  }
  // Somebody is happy, and everybody gets paid. problem: which one it was, or null for the first job there.
  function settled(house, problem, pays) {
    if (problem ? isOver(problem) : jobs[house] === 'done') return
    did(FIRST, 'settled', house, problem, pays)
    const before = perfection.perfect(house)
    if (!earned()) clock.roll() // the first evening is on its way
    if (problem) {
      solved.add(problem)
      perfection.settle(problem)
    } else {
      jobs[house] = 'done'
      // And now they dare to show him the rest.
      if (house === job?.id) for (const surface of surfaces) if (surface.problem && !grids.has(surface.id)) lay(surface)
    }
    if (problem && problem === today.problem) today.problem = null
    today.done++
    pay(pays)
    up.set(house, STAYS_UP)
    const gives = plain(houses[house]).snack // nobody works here on an empty stomach
    for (const one of crew.values()) {
      if (gives) one.pocket.put(gives)
      if (one.friendship.worked(house)) one.tell({ type: 'calmed', who: house })
    }
    tell(problem ? { type: 'solved', problem, amount: pays, ...(gives && { gives }) } : { type: 'paid', job: house, amount: pays, ...(gives && { gives }) })
    if (!before && perfection.perfect(house)) tell({ type: 'perfect', house })
  }

  // What lands in the basket has landed, whoever's computer saw it first.
  const lands = (event) => {
    announce(event)
    if (event.type === 'landed') did(FIRST, 'landed', event.thing)
  }
  const tossing = createTossing({ ...room, things, announce: lands, saved: saved?.loose })

  // Some baskets are the bin, and then what lands in it fills him up. All of it together makes him full.
  const swallows = Boolean(room?.basket?.swallows)
  const tissues = (things ?? []).filter(({ goes }) => goes === 'basket').length
  let tookOut = plain(saved?.bin).out === true // whether he has been to the curb since the last mess
  // Until he goes out, everything that ever landed in him is still in there. Older saves never said how full he was.
  const trash = createTrash({ announce, full: Math.max(recall(plain(saved?.bin).full, 0, 1), swallows && tissues && !tookOut ? tossing.tidied('basket') : 0) })
  let bearer = null // who has him in their arms
  const carries = (who) => bearer === who && trash.carried()

  // Somebody who's as long as two people, and where she wants to go. She pays once a day.
  const sofa = trip && createSofa({ ...trip, goal: null, saved: plain(saved?.sofa) })
  let heads = trip?.goals[plain(saved?.sofa).heads] ? saved.sofa.heads : 'pool'
  let treated = recall(plain(saved?.sofa).treated, 0) // the day she last got where she wanted to be
  const sofaWants = () => (trip && jobs[job?.id] === 'done' && day > treated ? heads : null)
  function hauls(dt, at, others) {
    if (!sofa) return
    if (at) sofa.at(ME, ...at)
    for (const [who, spot] of Object.entries(others)) sofa.at(who, ...spot)
    sofa.aim(trip.goals[sofaWants()] ?? null)
    for (const { type } of sofa.pass(dt, { decides: !led.place })) {
      if (type === 'arrives' && !sofa.carried()) continue
      did(FIRST, type === 'tips' ? 'tipped' : 'delivered', ...(type === 'tips' ? [sofa.save()] : [heads]))
      if (type === 'tips') tell({ type: 'tipped' })
      else delivered(heads)
    }
  }
  function delivered(where) {
    if (sofaWants() !== where) return
    treated = day
    heads = where === 'pool' ? 'home' : 'pool'
    sofa.tip()
    sofa.put(trip.goals[where].lies)
    pay(trip.pays)
    tell({ type: 'delivered', to: where, amount: trip.pays })
  }

  // Sticky dirt has to be nearly gone too, or the desk would forgive jam nobody sprayed.
  // And a surface that keeps getting dirty is never done.
  const nearlyDone = (grid) =>
    !grid.deep && howClean(grid) >= FINISHES_ITSELF_AT && grid.gluedLeft <= grid.gluedTotal * (1 - FINISHES_ITSELF_AT)

  function finish(grid) {
    wipeOut(grid)
    did(FIRST, 'finish', grid.id)
    announce({ type: 'finished', surface: grid.id })
    const { house } = rival.act() ?? {}
    if (surfaces.find(({ id }) => id === grid.id).winsBack && rival.beaten(day)) {
      pay(THANKS)
      tell({ type: 'won', house, amount: THANKS })
    }
    if (!ruined(surfaces.find(({ id }) => id === grid.id)) || !rival.tidied(day)) return
    pay(THANKS)
    tell({ type: 'restored', house: job.id, amount: THANKS })
  }

  function speak(grid) {
    while (grid.linesLeft.length && howClean(grid) >= grid.linesLeft[0].at) {
      const { text, who } = grid.linesLeft.shift()
      tell({ type: 'said', surface: grid.id, text, ...(who && { who }) })
    }
  }

  // What everybody here shares, and what the town remembers when they go somewhere else.
  const ofTown = () => ({
    jobs: { ...jobs }, solved: [...solved], ...perfection.save(), found: [...found], blessings: { on: [...blessed] }, trouble: Object.fromEntries([...emergencies].map(([id, each]) => [id, each.save()])), today: { ...today },
    day, clock: clock.save(), sneaks, called: Object.fromEntries(called), out: meetings.save(), rival: rival.save(), boss: boss.save(),
  })
  const stalls = () => [...grids.values()].filter(({ deep }) => deep)
  // How much of his stall is under fruit, from 0 to 1.
  function covered() {
    const all = stalls()
    return all.reduce((sum, { left }) => sum + left, 0) / Math.max(1, all.reduce((sum, { total }) => sum + total, 0))
  }
  // What he slices is decided at one computer, or it would rain twice as much fruit.
  function slices(event) {
    announce(event)
    if (event.type === 'sliced' && !led.place) did(FIRST, 'slice', { surface: event.surface, spot: short(event.spot), fruit: event.fruit })
    if (event.type === 'swamped' && !led.place) did(FIRST, 'swamped')
    if (event.type === 'beaten') did(FIRST, 'beaten')
  }
  const stall = { dirtAt: (id, x, y) => grids.get(id).cells[cellAt(grids.get(id), x, y)], splat: (id, [x, y], reach) => splat(grids.get(id), x, y, reach), tell: slices, win: () => pay(PRIZE), covered, rinse: () => stalls().forEach(rinse) }

  // Cleaner has his nights whether anybody sleeps or not. Never where Clean is right now: he'd see.
  function creep() {
    sneaks = room?.street === true
    if (sneaks) return
    const midway = problems.find((problem) => problem.id === today.problem && isOpen(problem))?.house
    const busy = problems.find(({ id }) => id === today.problem)?.house ?? worksFor(session)
    rival.creeps({ finished: Object.keys(jobs).filter((id) => jobs[id] === 'done'), needy: problems.filter((problem) => isOpen(problem) && underway() !== problem.id).map(({ house }) => house), busy, midway, blessed: [...blessed, job?.id], today: day })
  }
  // The sun is up again, and he never went to bed.
  function dawn() {
    day++
    creep()
    did(FIRST, 'dawn', day, rival.save())
    rises()
  }
  function rises() {
    today.done = 0
    for (const each of emergencies.values()) each.rest()
    for (const one of crew.values()) {
      one.fed = false
      one.friendship.wake(day, (id) => jobs[id] === 'done' && id !== job?.id)
    }
    plates.clear()
    larder = snacks.filter((snack) => snack.breakfast || larder.includes(snack))
    tell({ type: 'dawn', day })
  }
  // Everybody is up again, and everything is fixed.
  function wakesUp() {
    clock.sleep()
    Object.assign(today, { problem: null, done: 0 })
    for (const each of emergencies.values()) each.rest()
    for (const one of crew.values()) {
      one.fed = false
      one.friendship.wake(day, (id) => jobs[id] === 'done')
      one.bar.sleep()
    }
    plates.clear()
    larder = [...snacks]
    tell({ type: 'new day', day })
  }
  // Nobody should miss the end of what's going on right here.
  const holds = () => problems.some(({ id, house }) => id === underway() && house === job?.id)

  const remembered = (some, how = remember) => Object.fromEntries(some.map(([id, grid]) => [id, how(grid)]))

  // Time goes by for the place itself.
  function passHere(dt, { paused = false, busy = false, waits = false, at = null, others = {} } = {}) {
    tossing.pass(dt)
    if (!paused) hauls(dt, at, others)
    if (!paused) for (const [id, left] of up) left > dt ? up.set(id, left - dt) : up.delete(id)
    if (!paused && !busy) listen(dt)
    if (!paused) boss.pass(dt, stall, led.place)
    if (!paused && !busy && !led.place && holds()) grows(dt)
    if (underwater && !paused && !busy) scrubAlone(dt)
    settleUp()
    if (!paused && clock.pass(dt, { earned: earned(), holds: led.town || busy || waits || holds() })) dawn()
  }
  // It gets worse, and now and then everybody else hears how bad it is.
  let heardAt = 0
  function grows(dt) {
    const id = underway()
    const each = emergencies.get(id)
    if (each.grow(dt, day)) {
      did(FIRST, 'turned', id)
      tell({ type: 'turned', problem: id })
    }
    if ((heardAt += dt) < 0.5) return
    heardAt = 0
    did(FIRST, 'size', id, ...short([each.look(day).size]))
  }
  // Somebody does something about it. Says whether that was the end of it.
  function soothes(id, amount) {
    const each = emergencies.get(id)
    if (!each?.soothe(amount)) return false
    for (const surface of surfaces) if (surface.after && surface.problem === id) lay(surface)
    announce({ type: 'finished', surface: each.task })
    return true
  }
  // Somebody takes the note off the board, and then it's back.
  function reopens(house) {
    const problem = perfection.reopen(house)
    if (!problem) return null
    const { emergency } = problems.find(({ id }) => id === problem)
    if (emergency) emergencies.set(problem, createEmergency(emergency))
    for (const surface of surfaces) if (surface.problem === problem) lay(surface)
    return problem
  }
  // Somebody new is out there with something for everybody, and somebody stops for them.
  function meets(who) {
    const came = meetings.meet()
    if (!came) return null
    pay(came.amount)
    if (came.treat) crew.forEach((one) => one.pocket.put(came.treat))
    if (came.errand && crew.has(who)) crew.get(who).errand = came.errand
    return came
  }
  function parties(house) {
    const bonus = perfection.celebrate(house)
    pay(bonus)
    return bonus
  }

  // --- What somebody does to what everybody shares ---
  // It happens the same way whoever does it, here or at another computer. See happened().

  // They rub, spray or hose from one spot to another. special: the name of the tool, if it's one there's only one of. strength: how well they do that.
  function rubs(who, surface, tool, special, from, to, dt, strength) {
    const grid = grids.get(surface)
    const spec = { ...TOOLS[tool], ...SPECIALS[special] }
    const { radius, perSecond, perMeter, combs } = spec
    let held = 0
    if (dt > 0) grid.note = null
    const before = grid.left
    const distance = Math.hypot(to[0] - from[0], to[1] - from[1])
    const steps = Math.max(1, Math.ceil(distance / (radius / 5)))
    const amount = (strength * (perSecond * dt + perMeter * distance)) / steps
    for (let step = 1; step <= steps; step++) {
      const t = step / steps
      const x = from[0] + (to[0] - from[0]) * t
      const y = from[1] + (to[1] - from[1]) * t
      if (combs && distance > 0) comb(grid, x, y, radius, [(to[0] - from[0]) / distance, (to[1] - from[1]) / distance])
      if (!grid.finished) held = press(grid, x, y, spec, amount)
    }
    looksNew(surface, who)
    if (underwater && tool === 'spray') soapy.add(surface)
    return { held, cleaned: (before - grid.left) / grid.fine ** 2 }
  }
  // Enough of it is gone, or somebody is talking about it.
  function checkOn(grid) {
    if (!grid.finished && nearlyDone(grid)) finish(grid)
    speak(grid)
  }

  // By name: what to do here when somebody else did that there. final: it has the last word.
  const happens = {
    rub(who, [surface, tool, special, from, to, dt, strength]) {
      const grid = grids.get(surface)
      if (!grid || !TOOLS[tool]) return
      const { cleaned } = rubs(who, surface, tool, special, from, to, dt, strength)
      if (grid.deep) boss.wiped(cleaned, stall)
      checkOn(grid)
    },
    finish(who, [surface]) {
      const grid = grids.get(surface)
      if (grid && !grid.finished) finish(grid)
    },
    settled: (who, [house, problem, pays]) => settled(house, problem, pays),
    accept: (who, [id]) => void (jobs[id] ??= 'accepted'),

    // Only one of them can have something. Whoever was first at the computer with the last word, has it.
    grab: (who, [thing], final) => (tossing.holder(thing) && tossing.holder(thing) !== who && !final ? false : tossing.give(thing, who)),
    toss(who, [thing, aim], final) {
      if (tossing.holder(thing) !== who && !final) return false
      if (tossing.give(thing, who)) tossing.toss(aim, who)
    },
    landed: (who, [thing]) => tossing.away(thing),
    tug: (who, [cover, pulled]) => tossing.tugged(cover, pulled),
    fill: (who, [amount]) => trash.add(amount),
    lift(who, _, final) {
      if (trash.carried() && bearer !== who && !final) return false
      trash.taken()
      bearer = who
    },
    putBack: (who) => void (carries(who) && trash.putBack()),
    curb: (who) => void (carries(who) && toTheCurb()),
    end(who, [end], final) {
      const by = sofa?.by(end)
      if (!sofa || (by && by !== who && !final)) return false
      if (by && by !== who) sofa.letGo(by)
      sofa.take(who, end)
    },
    letsGo: (who, [where]) => void (sofa?.letGo(who) && where && !sofa.carried() && sofa.put(where)),
    tipped(who, [where]) {
      sofa?.tip()
      sofa?.put(where)
      tell({ type: 'tipped' })
    },
    delivered: (who, [where]) => void (sofa && delivered(where)),
    ate(who, [id]) {
      const snack = larder.find((each) => each.id === id)
      if (snack) eaten(who, snack)
    },
    packed: (who, [id]) => void (larder = larder.filter((each) => each.id !== id)),

    begin: (who, [id]) => void (emergencies.has(id) && !underway() && choose(id) && emergencies.get(id).begin()),
    soothe: (who, [id, amount]) => void soothes(id, amount),
    over: (who, [id]) => void soothes(id, Infinity),
    hold: (who, [on]) => emergencies.get(underway())?.hold(on),
    size: (who, [id, size]) => emergencies.get(id)?.now(size),
    turned(who, [id]) {
      if (emergencies.get(id)?.now(1, day)) tell({ type: 'turned', problem: id })
    },
    party: (who, [house]) => void parties(house),
    note: (who, [house]) => void reopens(house),
    bless: (who, [house]) => void (jobs[house] === 'done' && blessed.add(house)),
    find: (who, [id, amount]) => void (!found.has(id) && (found.add(id), pay(amount))),
    wake: (who, [id]) => void up.set(id, STAYS_UP),
    out: (who, [was]) => void (meetings = createMeetings(was, random)),
    met: (who) => void meets(who),
    soaped: () => void rival.soaped(day),
    cameBy: () => void rival.cameBy(day),

    fight: () => void boss.fight(),
    retreat: () => void boss.retreat(stall),
    bonk: () => void boss.bonk(stall),
    slice: (who, [slice]) => boss.slice(slice, stall),
    swamped: () => boss.swamp(stall),
    beaten: () => boss.beat(stall),

    rings: (who, [id]) => rings(id),
    missed: () => stopsRinging(),
    answer(who, [id]) {
      ringing = null
      jobs[id] ??= 'accepted'
    },
    dawn(who, [now, was]) {
      if (now <= day) return
      day = now
      rival = rivalFrom(was)
      clock.sleep()
      rises()
    },
    slept(who, [now, was]) {
      if (now <= day) return
      day = now
      rival = rivalFrom(was)
      wakesUp()
    },
  }
  function retells(trouble, of) {
    for (const { id, house, emergency } of problems) {
      if (!emergency || !of(house) || !plain(trouble)[id]) continue
      const held = emergencies.get(id).held()
      emergencies.set(id, createEmergency(emergency, trouble[id]))
      emergencies.get(id).hold(held)
    }
  }
  // The town the way somebody else has it. What's in his pockets has nothing to do with that.
  function adopt({ town, loose, bin, sofa: hers, snacks: left, dirt, trouble, fight }, name) {
    const known = (by) => (by === name ? ME : by)
    const had = grids.size
    if (town) {
      Object.assign(jobs, plain(town.jobs))
      day = town.day
      solved.clear()
      for (const id of town.solved) solved.add(id)
      perfection = perfectionFrom(town)
      for (const id of town.found) found.add(id)
      for (const id of plain(town.blessings).on ?? []) blessed.add(id)
      retells(town.trouble, (house) => house !== job?.id) // whoever is here knows better what's going on here
      today.done = plain(town.today).done ?? 0
      if (isOver(today.problem)) today.problem = null
      clock = createClock(town.clock)
      for (const [id, when] of Object.entries(plain(town.called))) called.set(id, when)
      meetings = createMeetings(town.out, random)
      rival = rivalFrom(town.rival)
      if (plain(town.boss).beaten && !boss.save().beaten) boss = createBoss(town.boss, random)
    }
    if (trouble) retells(trouble, (house) => house === job?.id)
    if (trouble || town) for (const surface of surfaces) if (!grids.has(surface.id)) lay(surface)
    if (fight) boss.now(fight)
    if (loose) tossing.adopt(loose, known)
    if (bin) {
      trash.now(bin.full, Boolean(bin.by))
      tookOut = bin.out
      bearer = known(bin.by)
    }
    if (hers && sofa) {
      const [mine, others] = [sofa.now(), hers.by.map((by) => by && known(by))]
      // As long as somebody moves her, she's never in quite the same spot twice.
      if (Math.max(...['a', 'b'].map((end) => Math.hypot(mine[end][0] - hers[end][0], mine[end][1] - hers[end][1]))) > (sofa.carried() ? 0.6 : 0.02)) sofa.put(hers)
      others.forEach((by, end) => {
        if (sofa.by(end) === by) return
        if (sofa.by(end)) sofa.letGo(sofa.by(end))
        if (by) sofa.letGo(by), sofa.take(by, end)
      })
      ;[heads, treated] = [hers.heads, hers.treated]
    }
    if (left) larder = snacks.filter(({ id }) => left.includes(id))
    for (const [id, clean] of Object.entries(plain(dirt))) if (clean === 1 && grids.has(id) && !grids.get(id).finished) finish(grids.get(id))
    return grids.size > had
  }
  // The bin is empty again.
  function toTheCurb() {
    if (!trash.empty()) return false
    const first = !tookOut
    tookOut = true
    if (first && job?.tasks.includes('curb')) announce({ type: 'finished', surface: 'curb' })
    return true
  }
  // Breakfast is there for everybody, and anything else only once.
  function eaten(who, snack) {
    if (snack.breakfast) plates.set(snack.id, [...(plates.get(snack.id) ?? []), who])
    if (!snack.breakfast || everybodyHad(snack.id)) larder = larder.filter((each) => each !== snack)
  }

  // Everything one of them can do here. me: what's theirs. who: their name.
  function as(me, who) {
    const mayBless = (id) => me.friendship.can('blesses') && jobs[id] === 'done' && !blessed.has(id) && me.blessedOn !== day && !spoiled(id)
    const isThere = ({ id }) => !plates.get(id)?.includes(who) // he doesn't get somebody else's pancake
    const told = (...deed) => (did(who, ...deed), true)
    const treasureIn = (house) => (!perfection.celebrated(house) ? 'locked' : me.treasures.has(houses[house].treasure) ? 'taken' : 'open')
    return {
      // Uses a tool from one spot to another. Says what went wrong, if anything: 'nothing there', 'hands full', 'emergency', 'no tool', 'no rag', 'too high', 'wrong tool' or 'sticky'.
      stroke({ surface, tool, from, to, dt }) {
        const special = me.inUse(tool)
        const { suits, reachesUp } = { ...TOOLS[tool], ...special }
        const grid = grids.get(surface)
        if (!grid) return { problem: 'nothing there' }
        if (carries(who)) return { problem: 'hands full' }
        if (grid.problem && underway() && underway() !== grid.problem) return { problem: 'emergency' }
        if (!me.has(tool)) return { problem: 'no tool' }
        if (tool === 'rag' && me.bare) return { problem: 'no rag' }
        if (grid.up > reachesUp) return { problem: 'too high' }
        if (suits !== grid.mess) return { problem: 'wrong tool' }
        if (dt > 0 && grid.problem) choose(grid.problem) // starting on something is picking it
        const wasFull = me.fullness(tool) === 1
        const strength = me.strength(tool)
        const { held, cleaned } = rubs(who, surface, tool, me.using(tool), from, to, dt, strength)
        did(who, 'rub', surface, tool, me.using(tool), short(from), short(to), ...short([dt, strength]))
        if (grid.deep) boss.wiped(cleaned, stall) // juice drips right off, so that never fills anything up
        else if (special?.holds !== Infinity) me.carried[tool] += cleaned
        if (me.bar.work(dt, { tiring: cleaned > HARDLY * dt && !special?.tireless, longer: me.longer(), messy: tool !== 'washer' && special?.holds !== Infinity, filthy: me.fullness(tool) === 1 })) me.tell({ type: 'tired' })
        if (!wasFull && me.fullness(tool) === 1) me.tell({ type: 'full', tool })
        checkOn(grid)
        return { problem: held > STUCK_AT ? 'sticky' : null }
      },

      // Slides over a floor on his belly. Says whether that took anything off it.
      slide({ surface, from, to }) {
        const grid = grids.get(surface)
        if (!grid || grid.finished || !me.friendship.can('slides') || carries(who) || grid.up > BELLY.reachesUp) return false
        if (grid.problem && underway() && underway() !== grid.problem) return false
        if (grid.problem) choose(grid.problem)
        const before = grid.left
        grid.note = null
        const distance = Math.hypot(to[0] - from[0], to[1] - from[1])
        const steps = Math.max(1, Math.ceil(distance / (BELLY.radius / 5)))
        for (let step = 1; step <= steps; step++) press(grid, from[0] + ((to[0] - from[0]) * step) / steps, from[1] + ((to[1] - from[1]) * step) / steps, BELLY, (BELLY.perMeter * distance) / steps)
        const cleaned = grid.left < before
        looksNew(surface, who)
        if (grid.deep) boss.wiped((before - grid.left) / grid.fine ** 2, stall)
        if (nearlyDone(grid)) finish(grid)
        speak(grid)
        return cleaned
      },

      // He sneezes at a surface: soap for everything within reach meters of a spot. Says whether there was anything to soap.
      sneeze(surface, [x, y], reach) {
        const grid = grids.get(surface)
        if (!grid || grid.finished || grid.mess !== TOOLS.spray.suits) return false
        press(grid, x, y, { radius: reach, touch: soak }, 1)
        looksNew(surface, who)
        if (underwater) soapy.add(surface)
        return true
      },

      // One very high note at one surface. Everything sticky on it lets go. Says whether there was anything to let go.
      highNote(surface) {
        const grid = grids.get(surface)
        if (!grid || grid.finished || !me.friendship.can('loosens')) return false
        let found = false
        grid.glued.forEach((glued, i) => {
          if (!glued || !grid.cells[i]) return
          found = true
          grid.foam[i] = 1
        })
        if (found) looksNew(surface, who)
        return found
      },

      // The live dirt picture, for drawing only.
      dirtPicture(surface) {
        const { cols, rows, cells, foam, lines } = grids.get(surface)
        return { cols, rows, cells, foam, lines }
      },

      // The surfaces that soap or somebody else has been scrubbing since the last time you asked.
      scrubbed() {
        const some = [...news.get(who)]
        news.get(who).clear()
        return some
      },

      // How far along a surface or a chore is, from 0 to 1.
      cleanliness: howDone,

      // How full of dirt a tool is, from 0 to 1.
      fullness: me.fullness,

      // The rag goes in the wash, and he takes a clean one off the pile. In between, his hand is empty.
      bare: () => me.bare,
      washRag() {
        if (me.bare || carries(who)) return false
        me.carried.rag = 0
        me.bar.rinse() // he's up to his elbows in it
        return (me.bare = true)
      },
      takeRag() {
        if (!me.bare) return false
        me.bare = false
        return true
      },

      // The vacuum and the duster go in the bin, unless he's full or in somebody's arms.
      empty(tool) {
        if (trash.carried() || trash.fullness() === 1) return false
        const amount = room?.bottomless ? 0 : me.fullness(tool)
        trash.add(amount)
        if (amount) did(who, 'fill', amount)
        me.carried[tool] = 0
        return true
      },
      // How full the bin is, from 0 to 1. A full one can be carried to the curb and emptied there.
      binFullness: trash.fullness,
      carryingBin: () => carries(who),
      // The sofa: who has which end of her, and where she'd like to go. Null where there is none.
      sofa: () => sofa && { ...sofa.now(), by: [0, 1].map((end) => (sofa.by(end) === who ? 'me' : sofa.by(end) === ME ? 'they' : sofa.by(end))), wants: sofaWants(), carry: jobs[job?.id] === 'done', tugs: sofa.tugs(who), load: sofa.load(who), pace: sofa.pace(who) },
      end: () => sofa?.holds(who) ?? null,
      takeEnd(end) {
        if (!sofa || jobs[job?.id] !== 'done' || !sofa.take(who, end)) return false
        did(who, 'end', end)
        return true
      },
      letGo() {
        if (!sofa?.letGo(who)) return false
        did(who, 'letsGo', sofa.save())
        return true
      },
      liftBin() {
        const coming = swallows && tossing.list().some(({ goes, state }) => goes === 'basket' && state === 'flying')
        if (coming || tossing.held(who) || !trash.lift()) return false
        bearer = who
        did(who, 'lift')
        return true
      },
      putBinBack() {
        if (!carries(who) || !trash.putBack()) return false
        did(who, 'putBack')
        return true
      },
      emptyBin() {
        if (!carries(who) || !toTheCurb()) return false
        did(who, 'curb')
        return true
      },

      // How good Clean is: 0 on his first day, up to 4. practice counts the chores he has ever finished.
      rank: me.rank,
      practice: () => me.practice,
      // Chores until the next promotion, or 0 at the top.
      untilPromoted: me.untilPromoted,

      // His piece of soap: { left, most, hungry, dirty, cold, bruised, loaded }, all from 0 to 1. See bar.js.
      soap: me.bar.look,
      // 0 until he runs low, then up to 1.
      weariness: me.bar.weariness,
      // Water, weather, falls, and what helps with them. Each says how much that changed.
      rinse: me.bar.rinse,
      chill: me.bar.chill,
      warm: me.bar.warm,
      bruise: me.bar.bruise,
      foam: me.bar.foam,
      heal: me.bar.heal,
      // Whether he had breakfast today.
      fed: () => me.fed,
      // The snacks that are left. Eating one gives its energy back at once. There's always room for breakfast.
      snacks: () => larder.filter(isThere).map((snack) => snack.id),
      eat(id) {
        const snack = larder.find((each) => each.id === id && isThere(each))
        if (!snack || (!me.bar.helps(snack) && !snack.breakfast)) return false
        if (snack.breakfast) me.fed = true
        eaten(who, snack)
        did(who, 'ate', id)
        me.bar.eat(snack)
        return true
      },
      // Whether one of them would do him any good right now.
      wants(id) {
        const snack = larder.find((each) => each.id === id && isThere(each))
        return Boolean(snack && (snack.breakfast || me.bar.helps(snack)))
      },
      // Takes one along instead, for later. Says whether that's the kind that comes along: nobody puts pancakes in a pocket.
      pack(id) {
        const snack = larder.find((each) => each.id === id)
        if (!snack || snack.breakfast || !TREATS[snack.kind]) return false
        larder = larder.filter((each) => each !== snack)
        me.pocket.put(snack.kind)
        did(who, 'packed', id)
        return true
      },

      // Time goes by: thrown things fly, the phone rings, and Clean gets his breath back. Nobody calls while the game is paused.
      // busy: something is going on here that nobody should phone in the middle of. A fight goes on, though.
      // load: how heavy whatever is in his arms is, from 0 to 1.
      // He gets his breath back. Only whoever was here first turns the clock, too: see below.
      pass: (dt, { paused = false, load = 0 } = {}) => me.pass(dt, { paused, load, wet: underwater }),

      // Who is calling right now, or null.
      phone: () => ringing?.id ?? null,
      // Whose call he missed, or null.
      missed,
      // Picks up, or calls back, and takes the job if there is one. Says who it is, or null.
      answer() {
        const id = ringing?.id ?? missed()
        if (!id) return null
        ringing = null
        jobs[id] ??= 'accepted'
        did(who, 'answer', id)
        return id
      },

      // What hangs on the board on the square: new trouble in the houses that were perfect already. [{ house, problem, pays }]. Nobody's customer but his.
      board: () => Object.keys(houses).filter((house) => !stolen(house)).flatMap((house) => problems.filter(({ id }) => id === perfection.note(house)).map(({ id, pays, again = pays }) => ({ house, problem: id, pays: again }))),
      // He takes one of those along, and that's what he's working on now. Says which problem that is, or null.
      takeNote(house) {
        const problem = stolen(house) ? null : reopens(house)
        if (!problem) return null
        did(who, 'note', house)
        choose(problem)
        return problem
      },

      // Takes a job from somebody he ran into. Says whether that's news.
      accept(id) {
        if (jobs[id]) return false
        jobs[id] = 'accepted'
        did(who, 'accept', id)
        return true
      },

      // The fruit seller, once he's there: { state, health, covered, panics, tried }, or null. See boss.js. covered: how much of his stall is under fruit, from 0 to 1. tried: whether they ever fought.
      boss: () => boss.look(jobs, covered()),
      // Clean tells him to stop it, and he doesn't. Says whether that started anything.
      fight: () => Boolean(boss.look(jobs, 0)) && boss.fight() && told('fight'),
      // He walks away from it, or runs. Says whether there was anything to run from.
      retreat: () => boss.retreat(stall) && told('retreat'),
      // A coconut lands on his head. Says whether he felt it.
      bonk: () => boss.bonk(stall) && told('bonk'),

      // Whether Cleaner drives up to where Clean is working, and why: see rival.js. surface: the part of the job you can see from the street.
      showsUp: (id, surface) => rival.showsUp({ job: jobs[id], washed: howDone(surface), today: day }),
      cameBy: () => void (rival.cameBy(day), told('cameBy')),
      // What he's up to: { kind, house, soaped, tidy }, or null. kind: he 'dirties' a finished job there, or 'steals' the customer. soaped: his car is gone. tidy: Clean cleaned it up again.
      mischief: () => rival.act(),
      // Whether somebody is his customer now, until Clean wins them back.
      stolen,
      // Whether that's what he got his hands on, and it's still like that.
      ruined: (id) => ruined(surfaces.find((each) => each.id === id) ?? {}),
      // His car is full of soap. Says whether it was there.
      soapCar: () => rival.soaped(day) && told('soaped'),

      // Whether everything in a house is solved.
      perfect: (house) => perfection.perfect(house),
      // The party, with the bonus. Says how much that was: nothing before the house is perfect, and nothing the second time.
      celebrate(house) {
        const bonus = parties(house)
        if (bonus) did(who, 'party', house)
        return bonus
      },
      celebrated: (house) => perfection.celebrated(house),
      // The best thing hidden in a house: 'locked', 'open' or 'taken'. claim: Clean takes it. Says what it was, or null.
      treasure: treasureIn,
      claim(house) {
        if (treasureIn(house) !== 'open') return null
        me.treasures.add(houses[house].treasure)
        return houses[house].treasure
      },
      treasures: () => [...me.treasures],
      // What somebody with a perfect house called about: { problem, round }, or null. round: how many times she has called.
      trouble: (house) => perfection.trouble(house),
      // Every job so far by name: 'accepted' or 'done'.
      jobs: () => ({ ...jobs }),
      money: () => me.money,

      // How somebody feels about Clean: { points, most, upset: { over }, best }, or null for a stranger. upset: null if they're fine.
      // best: 'ready' when they'd like to share their power with him, and 'yes' once they have.
      friend: me.friendship.look,
      // They see what he's holding. Says how they take it: { kind, minds, feels }, or null if it's nothing special.
      sees(id, tool) {
        return jobs[id] ? me.friendship.sees(id, me.kind(tool), day) : null
      },
      // Whether a kind of tool would shock them, whether they've had a look at one like that today, and whether that was a shock.
      minds: me.friendship.minds,
      looked: (id, kind) => me.friendship.looked(id, kind, day),
      shocked: (id) => me.friendship.shocked(id, day),
      // Who he's becoming: { side: 'holy', 'weirdo' or 'balanced', much }. See me.friendship.js.
      path: me.friendship.path,
      // They share it: { name, lasts }, or null if they're not that close. Clean keeps it, whatever he says next.
      befriend: me.friendship.befriend,
      powers: me.friendship.powers,
      // What he learned from Auntie Septic: a finished job that nobody can dirty anymore. One a day.
      mayBless,
      bless(house) {
        if (!mayBless(house)) return false
        blessed.add(house)
        me.blessedOn = day
        return told('bless', house)
      },
      blessed: () => [...blessed],
      // What they'd like to hear from him: { id, ask, replies }, or null. kind: 'small' talk once a day, or 'paid' once after a job.
      chat: (id, kind) => (jobs[id] ? me.friendship.chat(id, kind, day) : null),
      // He says one of those things. Says what came of it: { back, feels, tip, kept, gives, upset }. kept: the tip they won't give him today, after what they saw. Whatever it is, he keeps his pay.
      reply(id, kind, index) {
        const came = jobs[id] ? me.friendship.reply(id, kind, index, day) : null
        if (!came) return null
        me.money += came.tip
        if (came.gives) me.pocket.put(came.gives)
        if (came.feels > 0) me.bar.heal(KISSED_BETTER)
        return came
      },
      // What would calm somebody down: a 'song', a 'snack' if he has one ready, or the right one of a few 'words'.
      comforts: (id) => me.friendship.comforts(id).map((each) => (each.way === 'snack' ? { ...each, ready: me.pocket.has('mint') } : each)),
      comfort: (id, way, index) => (way === 'snack' && !(me.friendship.look(id)?.upset && me.pocket.take('mint')) ? null : me.friendship.comfort(id, way, index)),

      // He sings to somebody, just because: { calm, feels, again }, or null if they don't know him yet. See me.friendship.js.
      serenade(id) {
        const came = jobs[id] ? me.friendship.serenade(id, day) : null
        if (came && !came.again) me.bar.heal(KISSED_BETTER)
        return came
      },
      // The little things in his pocket: { mint: 2 }.
      pocket: me.pocket.save,
      // Everything in there, for choosing: [{ kind, amount, helps, food, pep, heals, after }]. after: what his soap would be like, { left, most }. best: the one that fits.
      choices(tool) {
        const inside = me.pocket.save()
        const best = me.fits(tool, carries(who))
        return Object.keys(TREATS).filter((kind) => inside[kind]).map((kind) => ({ kind, amount: inside[kind], helps: me.needs(kind, carries(who)), best: kind === best, ...TREATS[kind], after: me.bar.after(TREATS[kind]) }))
      },
      // The one that would help most right now with the least waste, or null if nothing would. tool: what he's holding.
      fits: (tool) => me.fits(tool, carries(who)),
      // Uses one up, if he needs it now: something to eat, or a fresh rag instead of the one he has.
      use(thing) {
        if (!me.needs(thing, carries(who)) || !me.pocket.take(thing)) return false
        if (thing !== 'fresh rag') me.bar.eat(TREATS[thing])
        else {
          me.carried.rag = 0
          me.bare = false
        }
        return true
      },

      // Who he can bump into in town: { id, who, at, kind, line, to, had }, or null. outing: he comes out of somebody's door, and there's somebody new. See meetings.js.
      meeting: () => meetings.now(),
      outing(about) {
        const came = meetings.outing({ ...about, jobs, busy: [...crew.values()].some(({ errand }) => errand) })
        did(who, 'out', meetings.save())
        return came
      },
      // He stops for them. Says what they had for him, or null if they've already met.
      meet() {
        const came = meets(who)
        if (came) did(who, 'met')
        return came
      },
      // The parcel he's carrying for somebody: { from, to, pays }, or null.
      errand: () => me.errand && { ...me.errand },
      deliver(to) {
        if (me.errand?.to !== to) return 0
        const { pays } = me.errand
        me.errand = null
        me.money += pays
        return pays
      },

      // The tools Clean can use here.
      tools: () => Object.keys(TOOLS).filter(me.has),
      // The tool he'd need for a place and hasn't got, or null.
      lacks(id) {
        const mess = grids.get(id)?.mess
        const needs = Object.keys(TOOLS).filter((tool) => TOOLS[tool].suits === mess)
        return needs.length && !needs.some(me.has) ? needs[0] : null
      },
      // The ones there's only one of. uncover: he found it. Says whether that's news.
      specials: () => [...me.specials],
      uncover: me.uncover,
      // What people see when he holds a tool: 'plain', 'blessed' or 'evil'. swap: puts one away and gets the other. Says which one that is, or null if there's only one.
      kind: me.kind,
      swap: me.swap,
      // Takes the tools this customer lends, to keep. Says which ones he didn't have yet.
      borrow() {
        const fresh = (job?.lends ?? []).filter((tool) => !me.kept.has(tool))
        fresh.forEach((tool) => me.kept.add(tool))
        return fresh
      },

      // What Sir Plus says about one of his things, for the money Clean has: { price, state }. See trade.js.
      offer: (ware) => me.trade.offer(ware, me.money),
      // Buys it. Says what it cost, or 0.
      buy(what) {
        const ware = me.trade.buy(what, me.money)
        if (!ware) return 0
        me.money -= ware.price
        for (const treat of [ware.gives, ware.plus]) if (treat) me.pocket.put(treat)
        if (TOOLS[ware.tool]) me.kept.add(ware.tool)
        return ware.price
      },
      bought: me.trade.save,
      // The tool he'll need next and hasn't got, or null.
      needs: me.trade.next,

      // Hidden cash nobody found yet, and what is in one of those places.
      hidden: () => cash.map(({ id }) => id).filter((id) => !found.has(id)),
      find(id) {
        const hiding = cash.find((each) => each.id === id && !found.has(id))
        if (!hiding) return 0
        found.add(id)
        pay(hiding.amount)
        did(who, 'find', id, hiding.amount)
        return hiding.amount
      },

      // Whether the player has met Clean already. If not, the game opens with his story.
      knowsStory: () => me.knowsStory,
      hearStory: () => (me.knowsStory = true),

      // What goes along to the next place: theirs is what's his, and town is what everybody shares. pockets: both in one bag, for whoever has a town to himself.
      theirs: me.save,
      town: ofTown,
      pockets: () => ({ ...me.save(), ...ofTown() }),

      // What time it is: see clock.js.
      clock: () => clock.look(),
      // Whether somebody is in bed. wake: he gets them up again, for a while. Says whether they were asleep.
      asleep,
      wake(id) {
        const was = asleep(id)
        up.set(id, STAYS_UP)
        did(who, 'wake', id)
        return was
      },
      // Which day it is. The next one starts at dawn, or as soon as Clean goes to sleep, in a bed that's made. That heals him, too.
      day: () => day,
      sleep() {
        if (!room?.bed || (!room.bed.made && tossing.made() < 1) || tossing.held(who) || carries(who)) return false
        day++
        creep()
        did(who, 'slept', day, rival.save())
        wakesUp()
        return true
      },

      // Everything else wrong at somebody's house, once the first job there is done: [{ id, pays, tasks, solved, chosen, again }]. again: it was solved before.
      problems: (house) => problems.filter((problem) => problem.house === house && jobs[house] === 'done')
        .map((problem) => ({ id: problem.id, ...terms(problem), solved: isOver(problem.id), chosen: today.problem === problem.id, again: perfection.isBack(problem.id) })),
      // Picks the problem he works on. He can change his mind until it's solved.
      choose,
      chosen: () => today.problem,
      // How many jobs and problems he finished since he got up.
      doneToday: () => today.done,
      // How bad an emergency is: { size, underway, over, turned, grew }, or null if that problem isn't one. size: up to 1.
      // turned: whether it got that far today, which somebody will be looking like for the rest of the day. grew: whether it ever did.
      emergency: (id) => emergencies.get(id)?.look(day) ?? null,
      // Something goes wrong, which also makes it the problem he works on.
      begin: (id) => Boolean(emergencies.has(id) && !emergencies.get(id).look(day).underway && choose(id) && emergencies.get(id).begin() && told('begin', id)),
      // Does something about it. amount: how much smaller that makes it.
      soothe(amount) {
        const id = underway()
        if (!id) return
        const over = soothes(id, amount)
        const last = deeds?.at(-1)
        if (over) did(who, 'over', id)
        else if (last?.[0] === 'soothe' && last[1] === id) last[2] += amount // a hose is on it all the time
        else did(who, 'soothe', id, amount)
      },
      // Somebody has got hold of it, so it can't get any bigger, until they let go.
      hold(on) {
        if (emergencies.get(underway())?.held() !== on) did(who, 'hold', on)
        emergencies.get(underway())?.hold(on)
      },
      // Whether a surface is there to be cleaned at all.
      has: (surface) => grids.has(surface),

      // Loose things: laundry and a pillow. Only one fits in your hand.
      things: () => tossing.list(who),
      held: () => tossing.held(who),
      grab(thing) {
        if (carries(who) || !tossing.grab(thing, who)) return false
        did(who, 'grab', thing)
        return true
      },
      toss({ from, to }) {
        const thing = tossing.held(who)
        if (!thing) return
        const aim = { from: short(from), to: short(to) }
        did(who, 'toss', thing, aim)
        tossing.toss(aim, who)
      },
      tug() {
        const cover = tossing.tug()
        if (cover) did(who, 'tug', cover, tossing.pulls()[cover])
        return cover
      },
      covers: tossing.covers,

      // Everything worth remembering, as plain data that can be written down.
      // sharp: for somebody who comes in right now, so nothing looks different to them.
      save: ({ sharp = false } = {}) => ({
        ...me.save(), ...ofTown(),
        snacks: larder.filter(isThere).map((snack) => snack.id),
        stocked: day,
        loose: tossing.save(),
        bin: { full: trash.fullness(), out: tookOut },
        ...(sofa && { sofa: { ...sofa.save(), heads, treated } }),
        surfaces: remembered([...grids], sharp ? describe : remember),
      }),
      // The part of that which stays when the first room is messed up again for fun.
      keep: () => ({ surfaces: remembered([...grids].filter(([, { problem }]) => problem)), again: perfection.save().again }),

      takeEvents: me.takeEvents,

      dirtAt: (surface, x, y) => grids.get(surface).cells[cellAt(grids.get(surface), x, y)],
      foamAt: (surface, x, y) => grids.get(surface).foam[cellAt(grids.get(surface), x, y)],

      // The direction the carpet was last vacuumed in, or null if it never was.
      lineAt(surface, x, y) {
        const grid = grids.get(surface)
        const i = cellAt(grid, x, y) * 2
        const [dx, dy] = [grid.lines[i], grid.lines[i + 1]]
        return dx || dy ? [dx, dy] : null
      },
    }
  }

  const session = Object.assign(as(first, FIRST), {
    // Time goes by: thrown things fly, the phone rings, and Clean gets his breath back. Nobody calls while the game is paused.
    // busy: something is going on here that nobody should phone in the middle of. A fight goes on, though.
    // load: how heavy whatever is in his arms is, from 0 to 1. Whoever joined passes only their own time.
    // waits: somebody else is in the middle of something, so the morning isn't coming yet.
    // at: where he stands, [x, z], and others: where everybody else does, by name. Only whoever carries a sofa needs that.
    // goesOn: with friends around, nothing stops because he's looking at a menu.
    pass(dt, { paused = false, busy = false, load = 0, waits = false, goesOn = false, at = null, others = {} } = {}) {
      passHere(dt, { paused: paused && !goesOn, busy, waits, at, others })
      first.pass(dt, { paused, load, wet: underwater })
    },
    // Somebody else comes in to help. was: what they have with them, see theirs(). Gives them everything they can do here, or null if that name is taken.
    join(who, was) {
      if (crew.has(who)) return null
      crew.set(who, hire(was))
      news.set(who, new Set())
      return as(crew.get(who), who)
    },
    // He goes home, maybe in the middle of something. Whatever he was holding stays here. Says what he takes with him, or null if he isn't here.
    leave(who) {
      const one = who === FIRST ? null : crew.get(who)
      if (!one) return null
      tossing.drop(who)
      if (bearer === who) trash.putBack()
      sofa?.letGo(who)
      crew.delete(who)
      news.delete(who)
      larder = larder.filter(({ id }) => !plates.has(id) || !everybodyHad(id))
      return one.save()
    },
    // Somebody small who helps him, and isn't one of the crew: he doesn't earn, learn or eat breakfast. Gives him everything he can do here.
    helper(who) {
      news.set(who, new Set())
      return {
        ...as(hire(null), who),
        // He takes a bite, at: [x, y] on a surface. Any kind of dirt will do, as long as somebody else gets the last of it. Says how much it was.
        eat({ surface, at, dt }) {
          const grid = grids.get(surface)
          if (!grid || grid.finished || grid.deep || (grid.problem && underway() && underway() !== grid.problem) || howClean(grid) >= LEAVES) return 0
          const [tool] = Object.entries(TOOLS).find(([, { suits }]) => suits === grid.mess)
          const { cleaned } = rubs(who, surface, tool, undefined, at, at, dt, 1.4)
          checkOn(grid)
          return cleaned
        },
      }
    },
    dismiss(who) {
      tossing.drop(who)
      sofa?.letGo(who)
      news.delete(who)
    },
    // The names of everybody who's here.
    crew: () => [...crew.keys()],

    // Playing with other computers. share: from now on, somebody wants to know what he does here. on: until nobody does.
    share: (on = true) => void (deeds = on ? deeds ?? [] : null),
    // Whether some of it is decided at another computer. Nothing changes for whatever isn't mentioned.
    follows: (some) => void (led = { ...led, ...some }),
    // What he did since the last time you asked, as plain data.
    takeDeeds() {
      const some = deeds ?? []
      if (deeds) deeds = []
      return some
    },
    // How everything is here by now, for somebody else to compare. dirt: how clean every surface is. The rest is only a list, so this stays short.
    // name: what he's called over there.
    checkup: (name) => ({
      town: ofTown(), loose: tossing.now((by) => (by === ME ? name : by)), bin: { full: trash.fullness(), out: tookOut, by: !trash.carried() ? null : bearer === ME ? name : bearer }, snacks: larder.map(({ id }) => id),
      ...(sofa && { sofa: { ...sofa.save(), heads, treated, by: [0, 1].map((end) => (sofa.by(end) === ME ? name : sofa.by(end))) } }),
      trouble: Object.fromEntries(problems.filter(({ id, house }) => house === job?.id && emergencies.has(id)).map(({ id }) => [id, emergencies.get(id).save()])),
      fight: boss.how(),
      dirt: Object.fromEntries([...grids].filter(([, { deep }]) => !deep).map(([id, grid]) => [id, grid.finished ? 1 : Math.min(0.9999, ...short([howClean(grid)]))])),
    }),
    // Which surfaces are different there. surface: everything about one of them, and replace: the way somebody else has it.
    astray: ({ dirt }) => Object.entries(dirt).filter(([id, clean]) => grids.has(id) && clean < 1 && Math.abs(clean - howClean(grids.get(id))) > ASTRAY).map(([id]) => id),
    surface: (id) => grids.has(id) && describe(grids.get(id)),
    replace(id, was) {
      const surface = surfaces.find((each) => each.id === id)
      if (!surface || !grids.has(id)) return
      grids.delete(id)
      lay(surface)
      const grid = grids.get(id)
      if (!grid) return
      if (grid.finished) grids.set(id, createGrid(surface))
      restore(grids.get(id), was)
      looksNew(id)
    },
    // Makes it so here, too. Says whether there's anything new to clean.
    adopt,
    hasDeeds: () => Boolean(deeds?.length),
    // Everybody is in bed, wherever that is, so it's morning.
    skipNight() {
      day++
      creep()
      did(FIRST, 'slept', day, rival.save())
      wakesUp()
    },
    // Somebody did that at another computer, so it happens here too. final: whoever says so has the last word, for when two of them want the same thing.
    // Says false if it can't be, because somebody else was first.
    // Whoever is here hears about the bigger things: { type: 'changed', what, by }.
    happened(who, [what, ...about], { final = false } = {}) {
      if (!Object.hasOwn(happens, what)) return true
      if (happens[what](who, about, final) === false) return false
      if (CHANGES.includes(what)) first.tell({ type: 'changed', what, by: who, about })
      return true
    },
  })
  if (sneaks) creep()
  return session
}
