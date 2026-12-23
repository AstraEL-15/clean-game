// Who Clean bumps into on his way through town, what they're up to, and what he gets out of it. No graphics.
import { FILLERS } from './townmap.js'

// home: the door they'd open themselves, so they can't be in the street when he comes from there or goes there.
// job, place: what comes first, or he wouldn't know them. gives: their kind of snack, and how many dollars their advice comes with.
export const PERSONS = {
  germaphobe: { home: 'germaphobe', job: 'germaphobe', gives: { snack: 'mint', tip: 3 } },
  cornelius: { home: 'germaphobe', job: 'germaphobe', gives: { snack: 'popcorn', tip: 2 } },
  lemom: { home: 'family', place: 'family', gives: { snack: 'mint', tip: 2 } },
  soda: { home: 'family', place: 'family', gives: { snack: 'popcorn', tip: 2 } },
  sirplus: { home: 'shop', place: 'shop', gives: { snack: 'popcorn', tip: 1 } },
  septic: { home: 'septic', gives: { snack: 'mint', tip: 3 } },
  slasher: { home: 'slasher', gives: { snack: 'mint', tip: 3 } },
}

// Everything they get up to. spot: the kind of place that takes, see oddplaces.js.
export const SCENES = [
  { id: 'bubble', who: 'germaphobe', spot: 'street' },
  { id: 'grass', who: 'germaphobe', spot: 'grass' },
  { id: 'parasol', who: 'cornelius', spot: 'street' },
  { id: 'scarecrow', who: 'cornelius', spot: 'grass' },
  { id: 'lemonade', who: 'lemom', spot: 'street' },
  { id: 'yoga', who: 'lemom', spot: 'grass' },
  { id: 'mower', who: 'soda', spot: 'street' },
  { id: 'fishing', who: 'soda', spot: 'street' },
  { id: 'cart', who: 'sirplus', spot: 'street' },
  { id: 'statue', who: 'sirplus', spot: 'grass' },
  { id: 'cloud', who: 'septic', spot: 'grass' },
  { id: 'snail', who: 'septic', spot: 'street' },
  { id: 'ducklings', who: 'slasher', spot: 'street' },
  { id: 'knitting', who: 'slasher', spot: 'grass' },
]
const KINDS = ['snack', 'tip', 'gossip', 'job']
const ERRAND = 5 // dollars for bringing something to somebody's door
const DOORS = FILLERS.filter(({ who }) => who).map(({ who }) => who)

const plain = (some) => (some && typeof some === 'object' && !Array.isArray(some) ? some : {})
const count = (some) => (Number.isInteger(some) && some > 0 ? some : 0)
const counts = (some, known) => Object.fromEntries(Object.entries(plain(some)).filter(([key, many]) => known(key) && count(many)))
const sceneOf = (id) => SCENES.find((scene) => scene.id === id)

// was: what save() gave last time. random: a number from 0 up to 1.
export function createMeetings(was, random = Math.random) {
  const old = plain(was)
  const pick = (some) => some[Math.floor(random() * some.length)]
  let now = null // { id, who, at, kind, line, to, had }. line: how often they've done that before. to: whose door a parcel goes to.
  const { id, at, kind, line, to = null, had } = plain(old.now)
  if (sceneOf(id) && ['x', 'z', 'turn'].every((side) => Number.isFinite(plain(at)[side])) && KINDS.includes(kind) && (kind !== 'job' || DOORS.includes(to))) {
    now = { id, who: sceneOf(id).who, at: { x: at.x, z: at.z, turn: at.turn }, kind, line: count(line), to, had: had === true }
  }
  const carried = plain(old.errand)
  let errand = DOORS.includes(carried.to) && Object.hasOwn(PERSONS, carried.from) ? { from: carried.from, to: carried.to, pays: ERRAND } : null
  let trip = count(old.trip)
  let lastKind = KINDS.includes(old.kind) ? old.kind : null
  let lastDoor = DOORS.includes(old.door) ? old.door : null
  const seen = counts(old.seen, (who) => Object.hasOwn(PERSONS, who)) // the trip on which he last saw them
  const did = Object.fromEntries(Object.entries(plain(old.did)).filter(([who, id]) => sceneOf(id)?.who === who))
  const said = counts(old.said, () => true)

  // What somebody will have for him this time. along: whose doors he'll pass anyway.
  function brings(who, along) {
    const kind = (lastKind = pick(KINDS.filter((each) => each !== lastKind && !(each === 'job' && errand))))
    const line = said[`${who} ${kind}`] ?? 0
    said[`${who} ${kind}`] = line + 1
    if (kind !== 'job') return { kind, line, to: null }
    const others = DOORS.filter((door) => door !== lastDoor)
    const near = others.filter((door) => along.includes(door))
    return { kind, line, to: (lastDoor = pick(near.length ? near : others)) }
  }

  return {
    now: () => now && { ...now, at: { ...now.at } },
    errand: () => errand && { ...errand },
    // Clean walks out of somebody's door. from: whose. goal: where he's headed. knows: the places he has been in, by name.
    // place(kind, not): finds a spot for them, away from the last one. along: whose doors he'll pass.
    outing({ from, goal, knows = {}, jobs = {}, along = [], place }) {
      const free = Object.entries(PERSONS)
        .filter(([who, { home, job, place: known }]) => who !== now?.who && home !== goal && home !== from && (!job || jobs[job] === 'done') && (!known || knows[known]))
        .map(([who]) => who).sort((a, b) => (seen[a] ?? 0) - (seen[b] ?? 0))
      const not = now?.at
      trip++
      // Whoever he hasn't seen for the longest comes first, more or less.
      while (free.length) {
        const who = free.splice(Math.floor(random() * Math.ceil(free.length / 2)), 1)[0]
        const theirs = SCENES.filter((scene) => scene.who === who && scene.id !== did[who])
        while (theirs.length) {
          const scene = theirs.splice(Math.floor(random() * theirs.length), 1)[0]
          const at = place(scene.spot, not)
          if (!at) continue
          now = { id: scene.id, who, at: { x: at.x, z: at.z, turn: at.turn }, ...brings(who, along), had: false }
          seen[who] = trip
          did[who] = scene.id
          return this.now()
        }
      }
      return (now = null)
    },
    // He stops for a chat. Says what he got, once: { kind, line, treat, amount, errand }.
    meet() {
      if (!now || now.had) return null
      now.had = true
      const { who, kind, line, to } = now
      const { snack, tip } = PERSONS[who].gives
      if (kind === 'job') errand = { from: who, to, pays: ERRAND }
      return { kind, line, treat: kind === 'snack' ? snack : null, amount: kind === 'tip' ? tip : 0, errand: kind === 'job' ? this.errand() : null }
    },
    // He rings at somebody's door with a parcel. Says what that pays.
    deliver(to) {
      if (errand?.to !== to) return 0
      const { pays } = errand
      errand = null
      return pays
    },
    save: () => ({ now, errand, trip, kind: lastKind, door: lastDoor, seen: { ...seen }, did: { ...did }, said: { ...said } }),
  }
}
