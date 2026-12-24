// Where Clean lives, what every way out leads to, and when his parents fizz. No graphics.

// The room behind the laundromat is where he starts. Once he has earned something, he can look his parents in the eye again.
export const homeOf = (jobs) => (Object.values(jobs).includes('done') ? 'family' : 'room')

// Whoever called last, if anybody ever did.
export const lastCaller = (jobs) => Object.keys(jobs).at(-1) ?? null

// Some houses are two places: the outside, and an inside you can only get to from there.
const INSIDE = { floorunder: 'aquarium', slasher: 'treehouse' }
// Whose house a place belongs to. Everywhere else is just itself.
export const houseOf = (place) => Object.keys(INSIDE).find((house) => INSIDE[house] === place) ?? place
// Every place a house is made of.
export const placesOf = (house) => (INSIDE[house] ? [house, INSIDE[house]] : [house])

// Where you end up if you leave a place. way: which way out, if there's more than one. Null: that way is shut.
// Everything leads into town, once somebody out there needs him.
export function leadsTo(from, jobs, way) {
  if (way === 'side') return 'room'
  if (way === 'hatch') return letsIn(INSIDE[from], jobs) ? INSIDE[from] : null
  if (houseOf(from) !== from) return houseOf(from)
  return lastCaller(jobs) ? 'town' : null
}
// These never call. They open once there's money to be made, and wait for him to walk in.
const JUST_OPEN = ['shop', 'floorunder']
// These write. By who it's from: whose first job has to be paid before the letter is in the mailbox.
const WRITES = { septic: 'floorunder' }
// Whose letter is waiting in the mailbox at home, or null.
export const letterFor = (jobs) => Object.keys(WRITES).find((id) => jobs[WRITES[id]] === 'done' && !jobs[id]) ?? null
// These throw. By who it's from: whose first job has to be paid before the rock comes down.
const THROWS = { slasher: 'septic' }
// Who's about to throw a rock at his feet, somewhere in town, or null.
export const thrownBy = (jobs) => Object.keys(THROWS).find((id) => jobs[THROWS[id]] === 'done' && !jobs[id]) ?? null
// Whose door opens for him when he's in town: his own, and everybody's he ever worked for. An inside opens once the outside is paid for.
export const letsIn = (id, jobs) => houseOf(id) !== id ? jobs[houseOf(id)] === 'done' : id === 'room' || id === homeOf(jobs) || Boolean(jobs[id]) || (JUST_OPEN.includes(id) && Object.values(jobs).includes('done'))
// Whether they still have something for him there: a job, a problem, a party or a present. Not if they're somebody else's customer.
export const wantedBy = (session, id) => !session.stolen?.(id) && (session.jobs()[id] === 'accepted' || session.problems(id).some(({ solved }) => !solved)
  || (session.perfect(id) && (!session.celebrated(id) || session.treasure(id) === 'open')))
// Whose house he's working on, or null: where the problem is that he picked, then a job he said yes to, then the newest house with anything left.
// ready(id): whether he has the tool for a first job there.
export function worksFor(session, ready = () => true) {
  const jobs = session.jobs()
  const needy = Object.keys(jobs).filter((id) => wantedBy(session, id) && (jobs[id] === 'done' || ready(id))).reverse()
  return needy.find((id) => session.problems(id).some(({ chosen }) => chosen)) ?? needy.find((id) => jobs[id] === 'accepted') ?? needy[0] ?? null
}
// Where he should be going, if anywhere. awaited: his parents have never seen him come home with money. shopping: there's a tool he can pay for. curious: he has never been in the shop.
// stranger: somebody he hasn't met, who needs a tool he has. Once nobody needs him anymore, there's still the board on the square.
export function nextStop(session, { awaited, shopping, curious, ready, stranger } = {}) {
  const jobs = session.jobs()
  if (awaited) return homeOf(jobs)
  if (shopping && curious) return 'shop'
  const house = worksFor(session, ready)
  if (house && (session.chosen() || jobs[house] === 'accepted')) return house
  const { house: ruined, tidy } = session.mischief?.() ?? {}
  if (ruined && !tidy) return ruined
  if (shopping && Object.keys(jobs).some((id) => jobs[id] === 'accepted')) return 'shop' // the tool he said yes without
  const { state, tried } = session.boss?.() ?? {}
  if (state === 'waits' && !tried) return 'market'
  return stranger ?? (letterFor(jobs) ? homeOf(jobs) : null) ?? house ?? (state === 'waits' ? 'market' : null) ?? (shopping ? 'shop' : null) ?? (session.board?.().length ? 'board' : null)
}

// Where he carries on, if this is where he was. A damaged save could say anything.
export const wakesUpAt = (was, jobs, places) => (places.includes(was) && (was === 'town' ? lastCaller(jobs) : letsIn(was, jobs)) ? was : 'room')

// All in seconds. first: before the first one. again: between two. misses: how long until they go looking for each other. looks: when they give up.
export const HUG = { first: 5, again: 50, misses: 25, looks: 30, lasts: 5.2, reach: 1.45 }

export function createHugs() {
  let on = 0 // seconds into it, plus a bit
  let wait = HUG.first
  let missed = 0 // seconds they could have hugged by now
  return {
    get on() { return on > 0 },
    // How far along it is, in seconds.
    get age() { return on },
    get looking() { return missed > HUG.misses && missed < HUG.misses + HUG.looks },
    now: () => (on = 0.001),
    // apart: meters between them. free: neither of them is busy with something else. seen: whether Clean is around.
    update(dt, { apart, free, seen }) {
      if (on) {
        on += dt
        if (on < HUG.lasts) return null
        on = missed = 0
        wait = HUG.again
        return 'ends'
      }
      wait = Math.max(0, wait - dt)
      if (wait || !seen) return null
      missed = missed < HUG.misses + HUG.looks ? missed + dt : 0
      if (!free || apart > HUG.reach) return null
      on = 0.001
      return 'starts'
    },
  }
}
