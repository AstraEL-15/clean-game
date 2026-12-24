// The game session: every rule of the game, with no graphics.
// It takes player actions and reports what a player would notice.
import { createBar } from './bar.js'
import { PRIZE, createBoss, pulpAt } from './boss.js'
import { createClock } from './clock.js'
import { createEmergency } from './emergency.js'
import { createFriendship } from './friendship.js'
import { createMeetings } from './meetings.js'
import { packDirt, packLines, unpackDirt, unpackLines } from './packing.js'
import { createPerfection } from './perfection.js'
import { TREATS, createPocket } from './pocket.js'
import { THANKS, createRival } from './rival.js'
import { worksFor } from './homes.js'
import { SPECIALS } from './specials.js'
import { createTossing } from './tossing.js'
import { createTrade } from './trade.js'
import { createTrash } from './trash.js'

const FINE = 160 // cells of dirt per meter, unless a surface says otherwise
const FINISHES_ITSELF_AT = 0.95
const SOAKED = 0.3 // how foamy sticky dirt must be before it lets go
const WHEN_FULL = 0.2 // a full tool never stops cleaning, but it only works this well
const WHEN_FULL_ON_DAY_ONE = 0.5 // kinder to a beginner, who has little strength to lose
const GOLDEN = 1.5 // how much longer a piece of soap lasts if it's the golden one
const ROOMY = 1.5 // how much more every tool holds with the pearl
const FED = 1.25 // and after breakfast
const HARDLY = 0.003 // square meters a second: polishing this little isn't tiring
const WHEN_TIRED = 0.55 // how well he works with next to no soap left. He never stops.
// The phone, in seconds.
const RINGS_AFTER = 4
const RINGS_FOR = 14
const CALLS_AGAIN_AFTER = 14 // days
const STAYS_UP = 90 // seconds somebody is awake for, once they're up in the middle of the night
const FULL_ENOUGH = 0.65 // how dirty his rag must be before a clean one is the best thing in his pocket
const KISSED_BETTER = 0.5 // how much of a bruise a friend takes away
const STUCK_AT = 0.3 // how much of the rag must be on dry stickiness before it won't budge
// Under water, soap does some of the work by itself, and a rag never stays dirty for long.
const SCRUBS = 0.17 // how much dirt a spot full of soap eats in a second
const SOAP_LASTS = 8 // seconds
const CLINGS = 3 // on anything sticky it takes this many times as long over everything
const RINSES_IN = 9 // seconds from filthy to clean

// Clean gets promoted after finishing this many chores, ever.
const PROMOTED_AT = [0, 3, 7, 12, 20] // a room is five chores

// Each tool suits one kind of mess and does nothing to the others.
// firstDay: how well it works in the hands of a total beginner, next to someone with the top rank.
// holds: how much it picks up before it's full, in square meters of ordinary dirt.
// crisp: how suddenly it stops working at its rim. Most tools are gentle there.
const TOOLS = {
  // Rubbing in place cleans by time. Moving cleans by distance, so quick swipes count too.
  rag: { suits: 'dust', reachesUp: 2.2, radius: 0.115, perSecond: 2, perMeter: 6.6, touch: wipe, holds: 1, firstDay: 0.22 },
  spray: { suits: 'dust', reachesUp: 2.2, radius: 0.17, perSecond: 6, perMeter: 0, touch: soak },
  vacuum: { suits: 'crumbs', reachesUp: 1.2, radius: 0.15, perSecond: 5, perMeter: 10, touch: wipe, combs: true, holds: 2.6, firstDay: 0.12 },
  duster: { suits: 'cobwebs', reachesUp: 4, radius: 0.2, perSecond: 3, perMeter: 9, touch: wipe, holds: 3.4, firstDay: 0.12 },
  // Water leaves a stripe with sharp edges, and it never gets full.
  washer: { suits: 'grime', reachesUp: 5, radius: 0.27, crisp: 9, perSecond: 3, perMeter: 6.2, touch: wipe, firstDay: 0.5 },
}

// What a very good friend teaches him: a whole floor's worth of anything, in one go. It isn't a tool, so it never gets full.
const BELLY = { reachesUp: 0.1, radius: 0.36, perMeter: 3.4, touch: wipe }

const LYING_AROUND = Object.keys(TOOLS).filter((tool) => tool !== 'washer') // nobody leaves a knight lying around

// up: how many meters above the floor the surface is. fine: cells of dirt per meter. A whole floor needs less detail than a desk.
// deep: how much fits on every spot, for a surface that starts out clean and gets dirty later.
// problem: the one this belongs to, if it isn't part of the first job. done: that one is solved, so there's no dirt left to work out.
function createGrid({ id, width, height, mess = 'dust', up = 0, fine = FINE, deep = 0, problem = null, dirt, sticky = () => false, lines: speech = [] }, done = false) {
  const cols = Math.round(width * fine)
  const rows = Math.round(height * fine)
  const cells = new Float32Array(cols * rows)
  const glued = new Uint8Array(cols * rows)
  const foam = new Float32Array(cols * rows)
  const lines = new Float32Array(cols * rows * 2) // which way the carpet was last brushed
  for (let row = 0; row < rows && !done; row++) {
    for (let col = 0; col < cols; col++) {
      const x = (col + 0.5) / fine
      const y = (row + 0.5) / fine
      cells[row * cols + col] = dirt(x, y)
      glued[row * cols + col] = sticky(x, y) ? 1 : 0
    }
  }
  const there = cells.reduce((sum, cell) => sum + cell, 0)
  const total = deep * cols * rows || there
  const gluedTotal = cells.reduce((sum, cell, i) => sum + cell * glued[i], 0)
  return { id, mess, up, fine, problem, cols, rows, cells, fresh: cells.slice(), glued, foam, lines, deep, total, left: there, gluedTotal, gluedLeft: gluedTotal, finished: done, linesLeft: [...speech], note: null }
}

// Returns true where the dirt is too sticky to move.
function wipe(grid, i, amount) {
  if (grid.glued[i] && grid.cells[i] > 0 && grid.foam[i] < SOAKED) return true
  const removed = Math.min(grid.cells[i], amount)
  grid.cells[i] -= removed
  grid.left -= removed
  if (grid.glued[i]) grid.gluedLeft -= removed
  if (grid.cells[i] === 0) grid.foam[i] = Math.max(0, grid.foam[i] - amount) // nothing left but suds
}

function soak(grid, i, amount) {
  grid.foam[i] = Math.min(1, grid.foam[i] + amount)
}

// Lays the carpet down in one direction, the way a vacuum does.
function comb(grid, x, y, radius, [dx, dy]) {
  eachCell(grid, x, y, radius, (i) => {
    grid.lines[i * 2] = dx
    grid.lines[i * 2 + 1] = dy
  })
}

// Returns how much of the tool was held fast, from 0 to 1.
function press(grid, x, y, { radius, touch, crisp = 2.5 }, amount) {
  let held = 0
  let touched = 0
  eachCell(grid, x, y, radius, (i, distance) => {
    const softness = Math.min(1, (1 - distance) * crisp) // full strength in the middle, gentle at the rim
    touched++
    if (touch(grid, i, amount * softness)) held++
  })
  return touched ? held / touched : 0
}

// Visits every cell under a round tool. Distance runs from 0 in the middle to 1 at the rim.
function eachCell(grid, x, y, radius, visit) {
  const cx = x * grid.fine
  const cy = y * grid.fine
  const r = radius * grid.fine
  for (let row = Math.max(0, Math.floor(cy - r)); row < Math.min(grid.rows, cy + r); row++) {
    for (let col = Math.max(0, Math.floor(cx - r)); col < Math.min(grid.cols, cx + r); col++) {
      const distance = Math.hypot(col + 0.5 - cx, row + 0.5 - cy) / r
      if (distance < 1) visit(row * grid.cols + col, distance)
    }
  }
}

// Something juicy lands on it.
function splat(grid, x, y, radius) {
  eachCell(grid, x, y, radius, (i) => {
    const [col, row] = [i % grid.cols, Math.floor(i / grid.cols)]
    const more = Math.min(grid.deep - grid.cells[i], pulpAt([(col + 0.5) / grid.fine, (row + 0.5) / grid.fine], [x, y], radius))
    if (more <= 0) return
    grid.cells[i] += more
    grid.left += more
    grid.foam[i] = 0
  })
  grid.note = null
}

function rinse(grid) {
  grid.cells.fill(0)
  grid.foam.fill(0)
  grid.left = 0
  grid.note = null
}

function wipeOut(grid) {
  rinse(grid)
  grid.finished = true
}

// Soap at work without anybody rubbing. Says whether there's any left.
function fizz(grid, dt) {
  const [eats, fades] = [SCRUBS * dt, dt / SOAP_LASTS]
  let left = false
  grid.note = null
  for (let i = 0; i < grid.foam.length; i++) {
    if (!grid.foam[i]) continue
    const slow = grid.glued[i] && grid.cells[i] > 0 ? CLINGS : 1
    const removed = Math.min(grid.cells[i], (eats / slow) * grid.foam[i])
    grid.cells[i] -= removed
    grid.left -= removed
    if (grid.glued[i]) grid.gluedLeft -= removed
    grid.foam[i] = Math.max(0, grid.foam[i] - fades / slow)
    left ||= grid.foam[i] > 0
  }
  return left
}

function restore(grid, was) {
  unpackLines(grid, was?.lines)
  if (was?.finished === true) wipeOut(grid)
  else if (unpackDirt(grid, was?.dirt)) {
    grid.left = grid.cells.reduce((sum, cell) => sum + cell, 0)
    grid.gluedLeft = grid.cells.reduce((sum, cell, i) => sum + cell * grid.glued[i], 0)
  }
  grid.linesLeft = grid.linesLeft.filter(({ at }) => at > howClean(grid))
}

// Only looks again at surfaces that changed since the last time.
function remember(grid) {
  const { finished, mess } = grid
  return grid.note ??= { finished, ...(!finished && { dirt: packDirt(grid) }), ...(mess === 'crumbs' && { lines: packLines(grid) }) }
}

// Anything that isn't a plain bag of values counts as an empty one.
const plain = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {})

const howClean = (grid) => (grid.finished ? 1 : 1 - grid.left / grid.total)

function cellAt(grid, x, y) {
  const col = Math.min(grid.cols - 1, Math.floor(x * grid.fine))
  const row = Math.min(grid.rows - 1, Math.floor(y * grid.fine))
  return row * grid.cols + col
}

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
// practice: how many chores Clean has ever finished.
// saved: what save() gave last time, if there was a last time.
// pockets: what pockets() gave in the place he just came from. It wins over anything saved here.
export function createSession({ surfaces, things, room, snacks = [], calls = [], tools = LYING_AROUND, job, cash = [], problems = [], houses = {}, folks = {}, practice = 0, saved, pockets, random }) {
  // A remembered number, or what it would be in a new game if the save makes no sense.
  const recall = (was, otherwise, most = Infinity) => (Number.isFinite(was) ? Math.min(most, Math.max(0, was)) : otherwise)
  const own = { ...plain(saved), ...plain(pockets) }
  practice = Math.floor(recall(own.practice, practice))
  // Square meters of dirt in each tool.
  const carried = Object.fromEntries(Object.entries(TOOLS).map(([tool, { holds }]) => [tool, recall(own.carried?.[tool], 0, holds && holds * ROOMY)]))
  let bare = false // his rag is in the wash. Never written down, so nobody ends up without one.
  let events = []
  const bar = createBar(own.bar ?? { left: own.energy }) // older saves only knew how much energy he had

  // Every finished chore is practice, and enough practice means a promotion.
  function announce(event) {
    events.push(event)
    if (event.type === 'landed' && event.in === 'basket' && swallows) trash.add(1 / tissues)
    if (event.type !== 'finished') return
    const before = rank()
    practice++
    if (rank() > before) events.push({ type: 'promoted', rank: rank() })
  }

  let money = Math.floor(recall(own.money, 0, 1e9))
  // Anyone with an older save has been here before, even if that save never heard of the story.
  let knowsStory = typeof own.story === 'boolean' ? own.story : Object.keys(own).length > 0
  // The tools there's only one of. out: which of them he's using, if he has a normal one as well.
  const specials = new Set((Array.isArray(plain(own.specials).owned) ? own.specials.owned : []).filter((name) => Object.hasOwn(SPECIALS, name)))
  const out = new Set((Array.isArray(plain(own.specials).out) ? own.specials.out : []).filter((name) => specials.has(name)))
  const specialFor = (tool) => [...specials].find((name) => SPECIALS[name].tool === tool) ?? null
  const trade = createTrade(own.bought, (tool) => Boolean(specialFor(tool)))
  const kept = new Set(Object.keys(TOOLS).filter((tool) => (Array.isArray(own.kept) && own.kept.includes(tool)) || trade.tools().includes(tool)))
  const jobs = Object.fromEntries(Object.entries(plain(own.jobs)).filter(([, state]) => state === 'accepted' || state === 'done'))
  let day = Math.max(1, Math.floor(recall(own.day, 1, 1e6)))
  // today: the problem Clean picked, and how many jobs he has finished since he got up. Older saves only knew whether there was one.
  const solved = new Set(problems.map(({ id }) => id).filter((id) => Array.isArray(own.solved) && own.solved.includes(id)))
  const perfection = createPerfection({ houses, problems, jobs, solved, today: () => day }, own)
  const friendship = createFriendship(folks, own.friends)
  // The finished jobs nobody can spoil anymore, and the day he blessed the last one.
  const blessed = new Set((Array.isArray(plain(own.blessings).on) ? own.blessings.on : []).filter((id) => jobs[id] === 'done'))
  let blessedOn = recall(plain(own.blessings).day, 0)
  const pocket = createPocket(own.pocket)
  const meetings = createMeetings(own.out, random)
  const boss = createBoss(own.boss, random)
  const rival = createRival(own.rival, Object.keys(jobs).filter((id) => jobs[id] === 'done'))
  const spoiled = (id) => rival.act()?.kind === 'dirties' && rival.act().house === id && !rival.act().tidy
  const stolen = (id) => rival.act()?.kind === 'steals' && rival.act().house === id
  const mayBless = (id) => friendship.can('blesses') && jobs[id] === 'done' && !blessed.has(id) && blessedOn !== day && !spoiled(id)
  const isOver = (id) => solved.has(id) && !perfection.isBack(id)
  const isOpen = ({ id, house }) => jobs[house] === 'done' && !isOver(id)
  const mayDo = (problem) => isOpen(problem) && !stolen(problem.house)
  const today = { problem: problems.find(({ id }) => id === plain(own.today).problem && !isOver(id))?.id ?? null, done: Math.floor(recall(plain(own.today).done, Number(plain(own.today).over === true), 1e6)), fed: plain(own.today).fed === true }
  const clock = createClock(own.clock, today.done)
  // Breakfast is back every morning. Everything else only comes back where he slept.
  const fresh = Number.isInteger(saved?.stocked) && saved.stocked < day
  let larder = snacks.filter(({ id, breakfast }) => !Array.isArray(saved?.snacks) || saved.snacks.includes(id) || (breakfast && fresh))
  let sneaks = own.sneaks === true // Cleaner's night is over, but he's still waiting for Clean to look the other way
  const earned = () => Object.values(jobs).includes('done')
  const isNight = () => clock.look().phase === 'night'
  const up = new Map() // who is awake in the middle of the night, and for how many more seconds
  // Nobody goes to bed before the first job there is done, with a party to go to, in the middle of something, or boiling.
  const waitsUp = (id) => jobs[id] === 'accepted' || (perfection.perfect(id) && !perfection.celebrated(id)) || Boolean(friendship.look(id)?.upset) || problems.some((problem) => problem.house === id && problem.id === underway())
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
  const hasPlain = (tool) => tool === 'rag' || tools.includes(tool) || kept.has(tool)
  const has = (tool) => hasPlain(tool) || Boolean(specialFor(tool))
  const inUse = (tool) => { const name = specialFor(tool); return name && (out.has(name) || !hasPlain(tool)) ? SPECIALS[name] : null }
  let ringing = null // { id, left } while somebody is calling
  let quiet = RINGS_AFTER // seconds until the phone may ring
  // The day somebody last called, by who it was. One call is enough: whoever he missed, he can call back.
  const called = new Map(Object.entries(plain(own.called)).filter(([, when]) => Number.isInteger(when)).map(([id, when]) => [id, Math.min(when, day)]))
  const rested = (id) => !called.has(id) || day - called.get(id) >= CALLS_AGAIN_AFTER
  // Somebody new comes first. After that, somebody who left him a note on the board, if the phone has been quiet for long enough.
  const missed = () => calls.find(({ id }) => called.has(id) && !jobs[id] && ringing?.id !== id)?.id ?? null
  function caller() {
    const fresh = calls.find(({ id, after }) => practice >= after && !jobs[id])
    if (fresh) return rested(fresh.id) ? fresh.id : null
    if (![...called.keys()].every(rested)) return null
    return calls.map(({ id }) => id).filter((id) => perfection.note(id) && !stolen(id)).sort((a, b) => (called.get(a) ?? 0) - (called.get(b) ?? 0))[0] ?? null
  }

  function listen(dt) {
    if (ringing) {
      if ((ringing.left -= dt) > 0) return
      events.push({ type: 'missed', call: ringing.id })
      ringing = null
      return
    }
    if ((quiet -= dt) > 0 || isNight()) return
    const next = caller()
    if (!next) return
    called.set(next, day)
    ringing = { id: next, left: RINGS_FOR }
    events.push({ type: 'ringing', call: next })
  }

  const calmed = (task) => [...emergencies.values()].find((each) => each.task === task)?.look(day)
  // Which surfaces have soap on them that's still scrubbing, which of them look different now, and the time since it last ate anything.
  const underwater = room?.water === true
  const soapy = new Set()
  const changed = new Set()
  let soaking = 0
  function scrubAlone(dt) {
    if ((soaking += dt) < 0.1) return
    for (const id of soapy) {
      const grid = grids.get(id)
      if (!fizz(grid, soaking)) soapy.delete(id)
      changed.add(id)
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
    const before = perfection.perfect(job.id)
    if (!earned()) clock.roll() // the first evening is on its way
    if (problem) {
      solved.add(problem.id)
      perfection.settle(problem.id)
    } else {
      jobs[job.id] = 'done'
      // And now they dare to show him the rest.
      for (const surface of surfaces) if (surface.problem && !grids.has(surface.id)) lay(surface)
    }
    if (problem?.id === today.problem) today.problem = null
    today.done++
    money += pays
    up.set(job.id, STAYS_UP)
    const gives = plain(houses[job.id]).snack // nobody works here on an empty stomach
    if (gives) pocket.put(gives)
    if (friendship.worked(job.id)) events.push({ type: 'calmed', who: job.id })
    events.push(problem ? { type: 'solved', problem: problem.id, amount: pays, ...(gives && { gives }) } : { type: 'paid', job: job.id, amount: pays, ...(gives && { gives }) })
    if (!before && perfection.perfect(job.id)) events.push({ type: 'perfect', house: job.id })
  }

  const tossing = createTossing({ ...room, things, announce, saved: saved?.loose })

  // Some baskets are the bin, and then what lands in it fills him up. All of it together makes him full.
  const swallows = Boolean(room?.basket?.swallows)
  const tissues = (things ?? []).filter(({ goes }) => goes === 'basket').length
  let tookOut = plain(saved?.bin).out === true // whether he has been to the curb since the last mess
  // Until he goes out, everything that ever landed in him is still in there. Older saves never said how full he was.
  const trash = createTrash({ announce, full: Math.max(recall(plain(saved?.bin).full, 0, 1), swallows && tissues && !tookOut ? tossing.tidied('basket') : 0) })
  const fullness = (tool) => Math.min(1, (inUse(tool)?.holds === Infinity ? 0 : carried[tool]) / ((TOOLS[tool].holds ?? Infinity) * (perfection.owns('pearl') ? ROOMY : 1)))

  // How well Clean works: 1 until he runs low, then gently less.
  const vigor = () => 1 - (1 - WHEN_TIRED) * bar.weariness()
  // How much longer his soap lasts, thanks to everybody who helps with that.
  const longer = () => (perfection.owns('golden soap') ? GOLDEN : 1) * friendship.lasts() * (today.fed ? FED : 1)

  const rank = () => PROMOTED_AT.findLastIndex((chores) => practice >= chores)
  // How far he has come, from 0 on his first day to 1.
  const knowHow = () => rank() / (PROMOTED_AT.length - 1)
  const skill = (tool) => (inUse(tool)?.firstDay ?? TOOLS[tool].firstDay ?? 1) ** (1 - knowHow())

  // Sticky dirt has to be nearly gone too, or the desk would forgive jam nobody sprayed.
  // And a surface that keeps getting dirty is never done.
  const nearlyDone = (grid) =>
    !grid.deep && howClean(grid) >= FINISHES_ITSELF_AT && grid.gluedLeft <= grid.gluedTotal * (1 - FINISHES_ITSELF_AT)

  function finish(grid) {
    wipeOut(grid)
    announce({ type: 'finished', surface: grid.id })
    const { house } = rival.act() ?? {}
    if (surfaces.find(({ id }) => id === grid.id).winsBack && rival.beaten(day)) {
      money += THANKS
      events.push({ type: 'won', house, amount: THANKS })
    }
    if (!ruined(surfaces.find(({ id }) => id === grid.id)) || !rival.tidied(day)) return
    money += THANKS
    events.push({ type: 'restored', house: job.id, amount: THANKS })
  }

  function speak(grid) {
    while (grid.linesLeft.length && howClean(grid) >= grid.linesLeft[0].at) {
      const { text, who } = grid.linesLeft.shift()
      events.push({ type: 'said', surface: grid.id, text, ...(who && { who }) })
    }
  }

  const inPockets = () => ({ blessings: { on: [...blessed], day: blessedOn }, practice, bar: bar.save(), carried: { ...carried }, money, clock: clock.save(), kept: [...kept], found: [...found], jobs: { ...jobs }, specials: { owned: [...specials], out: [...out] }, story: knowsStory, day, ...(sneaks && { sneaks }), called: Object.fromEntries(called), solved: [...solved], today: { ...today }, trouble: Object.fromEntries([...emergencies].map(([id, each]) => [id, each.save()])), friends: friendship.save(), pocket: pocket.save(), bought: trade.save(), out: meetings.save(), rival: rival.save(), boss: boss.save(), ...perfection.save() })
  // Whether something from his pocket would do him any good, and which of them would do the most.
  const needs = (thing) => (thing === 'fresh rag' ? !trash.carried() && (bare || carried.rag > 0) : bar.helps(TREATS[thing]))
  function fits(tool) {
    const inside = Object.keys(pocket.save())
    if (inside.includes('fresh rag') && needs('fresh rag') && (bare || (tool === 'rag' && fullness('rag') > FULL_ENOUGH))) return 'fresh rag'
    return inside.filter((kind) => kind !== 'fresh rag').map((kind) => ({ kind, good: bar.suits(TREATS[kind]) })).filter(({ good }) => good > 0).sort((a, b) => b.good - a.good)[0]?.kind ?? null
  }
  const stalls = () => [...grids.values()].filter(({ deep }) => deep)
  // How much of his stall is under fruit, from 0 to 1.
  function covered() {
    const all = stalls()
    return all.reduce((sum, { left }) => sum + left, 0) / Math.max(1, all.reduce((sum, { total }) => sum + total, 0))
  }
  const stall = { dirtAt: (id, x, y) => grids.get(id).cells[cellAt(grids.get(id), x, y)], splat: (id, [x, y], reach) => splat(grids.get(id), x, y, reach), tell: announce, win: () => (money += PRIZE), covered, rinse: () => stalls().forEach(rinse) }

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
    Object.assign(today, { done: 0, fed: false })
    for (const each of emergencies.values()) each.rest()
    friendship.wake(day, (id) => jobs[id] === 'done' && id !== job?.id)
    larder = snacks.filter((snack) => snack.breakfast || larder.includes(snack))
    events.push({ type: 'dawn', day })
  }
  // Nobody should miss the end of what's going on right here.
  const holds = () => problems.some(({ id, house }) => id === underway() && house === job?.id)

  const remembered = (some) => Object.fromEntries(some.map(([id, grid]) => [id, remember(grid)]))

  const session = {
    // Uses a tool from one spot to another. Says what went wrong, if anything: 'nothing there', 'hands full', 'emergency', 'no tool', 'no rag', 'too high', 'wrong tool' or 'sticky'.
    stroke({ surface, tool, from, to, dt }) {
      const special = inUse(tool)
      const spec = { ...TOOLS[tool], ...special }
      const { suits, reachesUp, radius, perSecond, perMeter, combs } = spec
      const grid = grids.get(surface)
      if (!grid) return { problem: 'nothing there' }
      if (trash.carried()) return { problem: 'hands full' }
      if (grid.problem && underway() && underway() !== grid.problem) return { problem: 'emergency' }
      if (!has(tool)) return { problem: 'no tool' }
      if (tool === 'rag' && bare) return { problem: 'no rag' }
      if (grid.up > reachesUp) return { problem: 'too high' }
      if (suits !== grid.mess) return { problem: 'wrong tool' }
      let held = 0
      if (dt > 0) grid.note = null
      if (dt > 0 && grid.problem) choose(grid.problem) // starting on something is picking it
      const before = grid.left
      const distance = Math.hypot(to[0] - from[0], to[1] - from[1])
      const steps = Math.max(1, Math.ceil(distance / (radius / 5)))
      const wasFull = fullness(tool) === 1
      const whenFull = WHEN_FULL_ON_DAY_ONE + (WHEN_FULL - WHEN_FULL_ON_DAY_ONE) * knowHow()
      const strength = skill(tool) * Math.min(wasFull ? whenFull : 1, vigor()) // full or tired: whichever is worse, never both
      const amount = (strength * (perSecond * dt + perMeter * distance)) / steps
      for (let step = 1; step <= steps; step++) {
        const t = step / steps
        const x = from[0] + (to[0] - from[0]) * t
        const y = from[1] + (to[1] - from[1]) * t
        if (combs && distance > 0) comb(grid, x, y, radius, [(to[0] - from[0]) / distance, (to[1] - from[1]) / distance])
        if (!grid.finished) held = press(grid, x, y, spec, amount)
      }
      const cleaned = (before - grid.left) / grid.fine ** 2
      if (grid.deep) boss.wiped(cleaned, stall) // juice drips right off, so that never fills anything up
      else if (special?.holds !== Infinity) carried[tool] += cleaned
      if (bar.work(dt, { tiring: cleaned > HARDLY * dt && !special?.tireless, longer: longer(), messy: tool !== 'washer' && special?.holds !== Infinity, filthy: fullness(tool) === 1 })) events.push({ type: 'tired' })
      if (underwater && tool === 'spray') soapy.add(surface)
      if (!wasFull && fullness(tool) === 1) events.push({ type: 'full', tool })
      if (!grid.finished && nearlyDone(grid)) finish(grid)
      speak(grid)
      return { problem: held > STUCK_AT ? 'sticky' : null }
    },

    // Slides over a floor on his belly. Says whether that took anything off it.
    slide({ surface, from, to }) {
      const grid = grids.get(surface)
      if (!grid || grid.finished || !friendship.can('slides') || trash.carried() || grid.up > BELLY.reachesUp) return false
      if (grid.problem && underway() && underway() !== grid.problem) return false
      if (grid.problem) choose(grid.problem)
      const before = grid.left
      grid.note = null
      const distance = Math.hypot(to[0] - from[0], to[1] - from[1])
      const steps = Math.max(1, Math.ceil(distance / (BELLY.radius / 5)))
      for (let step = 1; step <= steps; step++) press(grid, from[0] + ((to[0] - from[0]) * step) / steps, from[1] + ((to[1] - from[1]) * step) / steps, BELLY, (BELLY.perMeter * distance) / steps)
      const cleaned = grid.left < before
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
      if (underwater) soapy.add(surface)
      return true
    },

    // One very high note at one surface. Everything sticky on it lets go. Says whether there was anything to let go.
    highNote(surface) {
      const grid = grids.get(surface)
      if (!grid || grid.finished || !friendship.can('loosens')) return false
      let found = false
      grid.glued.forEach((glued, i) => {
        if (!glued || !grid.cells[i]) return
        found = true
        grid.foam[i] = 1
      })
      return found
    },

    // The live dirt picture, for drawing only.
    dirtPicture(surface) {
      const { cols, rows, cells, foam, lines } = grids.get(surface)
      return { cols, rows, cells, foam, lines }
    },

    // The surfaces that soap has been scrubbing by itself since the last time you asked.
    scrubbed() {
      const some = [...changed]
      changed.clear()
      return some
    },

    // How far along a surface or a chore is, from 0 to 1.
    cleanliness: howDone,

    // How full of dirt a tool is, from 0 to 1.
    fullness,

    // The rag goes in the wash, and he takes a clean one off the pile. In between, his hand is empty.
    bare: () => bare,
    washRag() {
      if (bare || trash.carried()) return false
      carried.rag = 0
      bar.rinse() // he's up to his elbows in it
      return (bare = true)
    },
    takeRag() {
      if (!bare) return false
      bare = false
      return true
    },

    // The vacuum and the duster go in the bin, unless he's full or in somebody's arms.
    empty(tool) {
      if (trash.carried() || trash.fullness() === 1) return false
      if (!room?.bottomless) trash.add(fullness(tool))
      carried[tool] = 0
      return true
    },
    // How full the bin is, from 0 to 1. A full one can be carried to the curb and emptied there.
    binFullness: trash.fullness,
    carryingBin: trash.carried,
    liftBin() {
      const coming = swallows && tossing.list().some(({ goes, state }) => goes === 'basket' && state === 'flying')
      return !coming && !tossing.held() && trash.lift()
    },
    putBinBack: trash.putBack,
    emptyBin() {
      if (!trash.empty()) return false
      const first = !tookOut
      tookOut = true
      if (first && job?.tasks.includes('curb')) announce({ type: 'finished', surface: 'curb' })
      return true
    },

    // How good Clean is: 0 on his first day, up to 4. practice counts the chores he has ever finished.
    rank,
    practice: () => practice,
    // Chores until the next promotion, or 0 at the top.
    untilPromoted: () => (PROMOTED_AT[rank() + 1] ?? practice) - practice,

    // His piece of soap: { left, most, hungry, dirty, cold, bruised, loaded }, all from 0 to 1. See bar.js.
    soap: bar.look,
    // 0 until he runs low, then up to 1.
    weariness: bar.weariness,
    // Water, weather, falls, and what helps with them. Each says how much that changed.
    rinse: bar.rinse,
    chill: bar.chill,
    warm: bar.warm,
    bruise: bar.bruise,
    heal: bar.heal,
    // Whether he had breakfast today.
    fed: () => today.fed,
    // The snacks that are left. Eating one gives its energy back at once. There's always room for breakfast.
    snacks: () => larder.map((snack) => snack.id),
    eat(id) {
      const snack = larder.find((each) => each.id === id)
      if (!snack || (!bar.helps(snack) && !snack.breakfast)) return false
      if (snack.breakfast) today.fed = true
      larder = larder.filter((each) => each !== snack)
      bar.eat(snack)
      return true
    },
    // Whether one of them would do him any good right now.
    wants(id) {
      const snack = larder.find((each) => each.id === id)
      return Boolean(snack && (snack.breakfast || bar.helps(snack)))
    },
    // Takes one along instead, for later. Says whether that's the kind that comes along: nobody puts pancakes in a pocket.
    pack(id) {
      const snack = larder.find((each) => each.id === id)
      if (!snack || snack.breakfast || !TREATS[snack.kind]) return false
      larder = larder.filter((each) => each !== snack)
      pocket.put(snack.kind)
      return true
    },

    // Time goes by: thrown things fly, the phone rings, and Clean gets his breath back. Nobody calls while the game is paused.
    // busy: something is going on here that nobody should phone in the middle of. A fight goes on, though.
    // load: how heavy whatever is in his arms is, from 0 to 1.
    pass(dt, { paused = false, busy = false, load = 0 } = {}) {
      tossing.pass(dt)
      if (!paused) for (const [id, left] of up) left > dt ? up.set(id, left - dt) : up.delete(id)
      if (!paused && !busy) listen(dt)
      if (!paused) boss.pass(dt, stall)
      if (!paused && !busy && underway() && problems.some(({ id, house }) => id === underway() && house === job?.id) && emergencies.get(underway()).grow(dt, day)) events.push({ type: 'turned', problem: underway() })
      if (underwater && !paused && !busy) scrubAlone(dt)
      if (underwater && bar.rested() > 0.4) carried.rag = Math.max(0, carried.rag - (TOOLS.rag.holds * dt) / RINSES_IN)
      settleUp()
      if (!paused && clock.pass(dt, { earned: earned(), holds: busy || holds() })) dawn()
      bar.pass(dt, { paused, load, wet: underwater })
      for (const of of bar.news()) events.push({ type: 'trouble', of })
    },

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
      return id
    },

    // What hangs on the board on the square: new trouble in the houses that were perfect already. [{ house, problem, pays }]. Nobody's customer but his.
    board: () => Object.keys(houses).filter((house) => !stolen(house)).flatMap((house) => problems.filter(({ id }) => id === perfection.note(house)).map(({ id, pays, again = pays }) => ({ house, problem: id, pays: again }))),
    // He takes one of those along, and that's what he's working on now. Says which problem that is, or null.
    takeNote(house) {
      const problem = stolen(house) ? null : perfection.reopen(house)
      if (!problem) return null
      const { emergency } = problems.find(({ id }) => id === problem)
      if (emergency) emergencies.set(problem, createEmergency(emergency))
      for (const surface of surfaces) if (surface.problem === problem) lay(surface)
      choose(problem)
      return problem
    },

    // Takes a job from somebody he ran into. Says whether that's news.
    accept(id) {
      if (jobs[id]) return false
      jobs[id] = 'accepted'
      return true
    },

    // The fruit seller, once he's there: { state, health, covered, panics, tried }, or null. See boss.js. covered: how much of his stall is under fruit, from 0 to 1. tried: whether they ever fought.
    boss: () => boss.look(jobs, covered()),
    // Clean tells him to stop it, and he doesn't. Says whether that started anything.
    fight: () => Boolean(boss.look(jobs, 0)) && boss.fight(),
    // He walks away from it, or runs. Says whether there was anything to run from.
    retreat: () => boss.retreat(stall),
    // A coconut lands on his head. Says whether he felt it.
    bonk: () => boss.bonk(stall),

    // Whether Cleaner drives up to where Clean is working, and why: see rival.js. surface: the part of the job you can see from the street.
    showsUp: (id, surface) => rival.showsUp({ job: jobs[id], washed: howDone(surface), today: day }),
    cameBy: () => rival.cameBy(day),
    // What he's up to: { kind, house, soaped, tidy }, or null. kind: he 'dirties' a finished job there, or 'steals' the customer. soaped: his car is gone. tidy: Clean cleaned it up again.
    mischief: rival.act,
    // Whether somebody is his customer now, until Clean wins them back.
    stolen,
    // Whether that's what he got his hands on, and it's still like that.
    ruined: (id) => ruined(surfaces.find((each) => each.id === id) ?? {}),
    // His car is full of soap. Says whether it was there.
    soapCar: () => rival.soaped(day),

    // Whether everything in a house is solved.
    perfect: perfection.perfect,
    // The party, with the bonus. Says how much that was: nothing before the house is perfect, and nothing the second time.
    celebrate(house) {
      const bonus = perfection.celebrate(house)
      money += bonus
      return bonus
    },
    celebrated: perfection.celebrated,
    // The best thing hidden in a house: 'locked', 'open' or 'taken'. claim: Clean takes it. Says what it was, or null.
    treasure: perfection.treasure,
    claim: (house) => perfection.claim(house),
    treasures: perfection.treasures,
    // What somebody with a perfect house called about: { problem, round }, or null. round: how many times she has called.
    trouble: perfection.trouble,
    // Every job so far by name: 'accepted' or 'done'.
    jobs: () => ({ ...jobs }),
    money: () => money,

    // How somebody feels about Clean: { points, most, upset: { over }, best }, or null for a stranger. upset: null if they're fine.
    // best: 'ready' when they'd like to share their power with him, and 'yes' once they have.
    friend: friendship.look,
    // They see what he's holding. Says how they take it: { kind, minds, feels }, or null if it's nothing special.
    sees(id, tool) {
      return jobs[id] ? friendship.sees(id, this.kind(tool), day) : null
    },
    // Whether a kind of tool would shock them, whether they've had a look at one like that today, and whether that was a shock.
    minds: friendship.minds,
    looked: (id, kind) => friendship.looked(id, kind, day),
    shocked: (id) => friendship.shocked(id, day),
    // Who he's becoming: { side: 'holy', 'weirdo' or 'balanced', much }. See friendship.js.
    path: friendship.path,
    // They share it: { name, lasts }, or null if they're not that close. Clean keeps it, whatever he says next.
    befriend: friendship.befriend,
    powers: friendship.powers,
    // What he learned from Auntie Septic: a finished job that nobody can dirty anymore. One a day.
    mayBless,
    bless(id) {
      if (!mayBless(id)) return false
      blessed.add(id)
      blessedOn = day
      return true
    },
    blessed: () => [...blessed],
    // What they'd like to hear from him: { id, ask, replies }, or null. kind: 'small' talk once a day, or 'paid' once after a job.
    chat: (id, kind) => (jobs[id] ? friendship.chat(id, kind, day) : null),
    // He says one of those things. Says what came of it: { back, feels, tip, kept, gives, upset }. kept: the tip they won't give him today, after what they saw. Whatever it is, he keeps his pay.
    reply(id, kind, index) {
      const came = jobs[id] ? friendship.reply(id, kind, index, day) : null
      if (!came) return null
      money += came.tip
      if (came.gives) pocket.put(came.gives)
      if (came.feels > 0) bar.heal(KISSED_BETTER)
      return came
    },
    // What would calm somebody down: a 'song', a 'snack' if he has one ready, or the right one of a few 'words'.
    comforts: (id) => friendship.comforts(id).map((each) => (each.way === 'snack' ? { ...each, ready: pocket.has('mint') } : each)),
    comfort: (id, way, index) => (way === 'snack' && !(friendship.look(id)?.upset && pocket.take('mint')) ? null : friendship.comfort(id, way, index)),

    // He sings to somebody, just because: { calm, feels, again }, or null if they don't know him yet. See friendship.js.
    serenade(id) {
      const came = jobs[id] ? friendship.serenade(id, day) : null
      if (came && !came.again) bar.heal(KISSED_BETTER)
      return came
    },
    // The little things in his pocket: { mint: 2 }.
    pocket: pocket.save,
    // Everything in there, for choosing: [{ kind, amount, helps, food, pep, heals, after }]. after: what his soap would be like, { left, most }. best: the one that fits.
    choices(tool) {
      const inside = pocket.save()
      const best = fits(tool)
      return Object.keys(TREATS).filter((kind) => inside[kind]).map((kind) => ({ kind, amount: inside[kind], helps: needs(kind), best: kind === best, ...TREATS[kind], after: bar.after(TREATS[kind]) }))
    },
    // The one that would help most right now with the least waste, or null if nothing would. tool: what he's holding.
    fits,
    // Uses one up, if he needs it now: something to eat, or a fresh rag instead of the one he has.
    use(thing) {
      if (!needs(thing) || !pocket.take(thing)) return false
      if (thing !== 'fresh rag') bar.eat(TREATS[thing])
      else {
        carried.rag = 0
        bare = false
      }
      return true
    },

    // Who he can bump into in town: { id, who, at, kind, line, to, had }, or null. outing: he comes out of somebody's door, and there's somebody new. See meetings.js.
    meeting: meetings.now,
    outing: (about) => meetings.outing({ ...about, jobs }),
    // He stops for them. Says what they had for him, or null if they've already met.
    meet() {
      const came = meetings.meet()
      if (!came) return null
      money += came.amount
      if (came.treat) pocket.put(came.treat)
      return came
    },
    // The parcel he's carrying for somebody: { from, to, pays }, or null.
    errand: meetings.errand,
    deliver(to) {
      const pays = meetings.deliver(to)
      money += pays
      return pays
    },

    // The tools Clean can use here.
    tools: () => Object.keys(TOOLS).filter(has),
    // The ones there's only one of. uncover: he found it. Says whether that's news.
    specials: () => [...specials],
    uncover(name) {
      if (!Object.hasOwn(SPECIALS, name) || specials.has(name)) return false
      specials.add(name)
      out.add(name)
      return true
    },
    // What people see when he holds a tool: 'plain', 'blessed' or 'evil'. swap: puts one away and gets the other. Says which one that is, or null if there's only one.
    kind: (tool) => inUse(tool)?.kind ?? 'plain',
    swap(tool) {
      const name = specialFor(tool)
      if (!name || !hasPlain(tool)) return null
      out.has(name) ? out.delete(name) : out.add(name)
      return this.kind(tool)
    },
    // Takes the tools this customer lends, to keep. Says which ones he didn't have yet.
    borrow() {
      const fresh = (job?.lends ?? []).filter((tool) => !kept.has(tool))
      fresh.forEach((tool) => kept.add(tool))
      return fresh
    },

    // What Sir Plus says about one of his things, for the money Clean has: { price, state }. See trade.js.
    offer: (id) => trade.offer(id, money),
    // Buys it. Says what it cost, or 0.
    buy(id) {
      const ware = trade.buy(id, money)
      if (!ware) return 0
      money -= ware.price
      for (const treat of [ware.gives, ware.plus]) if (treat) pocket.put(treat)
      if (TOOLS[ware.tool]) kept.add(ware.tool)
      return ware.price
    },
    bought: trade.save,
    // The tool he'll need next and hasn't got, or null.
    needs: trade.next,

    // Hidden cash nobody found yet, and what is in one of those places.
    hidden: () => cash.map(({ id }) => id).filter((id) => !found.has(id)),
    find(id) {
      const hiding = cash.find((each) => each.id === id && !found.has(id))
      if (!hiding) return 0
      found.add(id)
      money += hiding.amount
      return hiding.amount
    },

    // Whether the player has met Clean already. If not, the game opens with his story.
    knowsStory: () => knowsStory,
    hearStory: () => (knowsStory = true),

    // What Clean takes along to the next place.
    pockets: inPockets,

    // What time it is: see clock.js.
    clock: clock.look,
    // Whether somebody is in bed. wake: he gets them up again, for a while. Says whether they were asleep.
    asleep,
    wake(id) {
      const was = asleep(id)
      up.set(id, STAYS_UP)
      return was
    },
    // Which day it is. The next one starts at dawn, or as soon as Clean goes to sleep, in a bed that's made. That heals him, too.
    day: () => day,
    sleep() {
      if (!room?.bed || (!room.bed.made && tossing.made() < 1) || tossing.held() || trash.carried()) return false
      day++
      creep()
      clock.sleep()
      Object.assign(today, { problem: null, done: 0, fed: false })
      for (const each of emergencies.values()) each.rest()
      friendship.wake(day, (id) => jobs[id] === 'done')
      bar.sleep()
      larder = [...snacks]
      events.push({ type: 'new day', day })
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
    begin: (id) => Boolean(emergencies.has(id) && !emergencies.get(id).look(day).underway && choose(id) && emergencies.get(id).begin()),
    // Does something about it. amount: how much smaller that makes it.
    soothe(amount) {
      const each = emergencies.get(underway())
      const id = underway()
      if (!each?.soothe(amount)) return
      for (const surface of surfaces) if (surface.after && surface.problem === id) lay(surface)
      announce({ type: 'finished', surface: each.task })
    },
    // Somebody has got hold of it, so it can't get any bigger, until they let go.
    hold: (on) => emergencies.get(underway())?.hold(on),
    // Whether a surface is there to be cleaned at all.
    has: (surface) => grids.has(surface),

    // Loose things: laundry and a pillow. Only one fits in your hand.
    things: tossing.list,
    held: tossing.held,
    grab: (id) => !trash.carried() && tossing.grab(id),
    toss: tossing.toss,
    tug: tossing.tug,
    covers: tossing.covers,

    // Everything worth remembering, as plain data that can be written down.
    save: () => ({
      ...inPockets(),
      snacks: larder.map((snack) => snack.id),
      stocked: day,
      loose: tossing.save(),
      bin: { full: trash.fullness(), out: tookOut },
      surfaces: remembered([...grids]),
    }),
    // The part of that which stays when the first room is messed up again for fun.
    keep: () => ({ surfaces: remembered([...grids].filter(([, { problem }]) => problem)), again: perfection.save().again }),

    takeEvents() {
      const taken = events
      events = []
      return taken
    },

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
  if (sneaks) creep()
  return session
}
