// On his way somewhere, or in bed: suds or eyelids close in, everything changes behind them, and they open again. No graphics.
import { DREAMS, GLITTERY, MORNINGS, ROBBED } from './content.js'
import { WAITING } from './crewlines.js'
import { homeOf, houseOf } from './homes.js'
import { JOBS } from './jobs.js'
import { TOWN } from './townmap.js'

export const SUDS = 0.55 // seconds for the suds to close in, and to open up again
const READING = 1.1 // seconds to read what it says on them
const DOZING = 1.15 // seconds for his eyes to close, and to open again
const NIGHT = 3.1
const MORNING = 2.2

// What the way to somewhere looks like, if nobody there is paying him.
const WALKS = {
  home: ['Home', "You didn't touch a single railing. She'd be proud."],
  family: ['Home', 'It smells like lemons. It gets fizzier. Somebody is at the window.'],
  room: ['The laundromat', 'You can hear Bin-jamin complaining through the door.'],
  aquarium: ["Inside Mr. Floorunder's", 'Breathe in. Hold it. No, longer than that.'],
  treehouse: ["Up in Mr. Slasher's tree", 'Do not look down. ...You looked. Everybody looks.'],
  out: ['Up you go', 'Shake yourself off. Not on HIM.'],
  shop: ["Sir Plus's shop", 'A bell rings. Then nine more bells ring. He bought a lot of bells.'],
}
// Going out for a walk. Muckingham has a few things to say about itself.
const OUTINGS = ['Population: a lot, if you count the ducks.', 'Please keep off the ring. It is historical.', 'Twinned with a sink in Belgium.', 'Mind the plug.', 'Best kept bathtub, three years in a row. There was one bathtub.', 'Now with one (1) street.']
const pick = (lines, count) => lines[count % lines.length]

// What a place is called in the middle of a sentence.
export const placeName = (place) => (place === 'town' ? TOWN : JOBS[houseOf(place)]?.place ?? WALKS[place]?.[0].replace(/^The /, 'the ') ?? 'the laundromat')
// What the door there says.
export function doorWords(to, { at, jobs }) {
  if (houseOf(to) !== to) return JOBS[houseOf(to)].inside.goIn
  if (houseOf(at) === to) return JOBS[to].inside.goOut
  if (to === 'town') return 'go out into town'
  if (to === homeOf(jobs)) return 'go home'
  return to === 'room' ? 'go to the laundromat' : `go into ${JOBS[to]?.place ?? WALKS[to][0]}`
}

// together(): his friends, see together.js. rests(): he puts everything down. enters(to, pockets): he's in another place now, with what pockets()
// gives, or with everything he has. arrives(from): he can see where he is.
export function createTrips(game, { together, rests, enters, arrives }) {
  const { clean, screen, session, sound } = game
  let outings = Math.floor(Math.random() * OUTINGS.length)
  let dreams = 0
  let trip = null // { to, time, there } while he's on his way. night: he's in bed. waits: until everybody else is, too

  const wordsTo = (to) => {
    const at = game.at()
    if (houseOf(at) === to && at !== to) return JOBS[to].inside.out ?? WALKS.out
    if (to === 'town') return [TOWN, pick(OUTINGS, outings++)]
    return JOBS[to]?.walk ?? WALKS[to === 'room' && homeOf(session().jobs()) === 'room' ? 'home' : to]
  }
  function travels(dt) {
    trip.time += dt
    const { time: gone, there, to, words, from } = trip
    if (!there) {
      screen.trip(Math.min(1, gone / SUDS), words)
      // One frame of nothing but suds first: building a whole house takes a moment.
      if (gone < SUDS + 0.1 || !together().ready()) return
      enters(to, trip.pockets)
      Object.assign(trip, { there: true, time: 0 })
      return
    }
    const left = 1 - Math.max(0, gone - READING) / SUDS
    screen.trip(left, words)
    if (left > 0) return
    trip = null
    sound.door()
    screen.dismissHint()
    arrives(from)
  }
  function newDay() {
    const day = session().day()
    const mischief = session().mischief()
    return [`Day ${day}`, pick(mischief?.since !== day ? MORNINGS : mischief.kind === 'steals' ? ROBBED : GLITTERY, day)]
  }
  function sleeps(dt) {
    const before = trip.time
    trip.time += dt
    const { time: gone, there } = trip
    const { look } = clean
    if (!there) {
      look.pitch += (0.75 - look.pitch) * (1 - Math.exp(-2.4 * dt)) // up at the ceiling
      screen.trip(Math.min(1, gone / DOZING), trip.words, 'night')
      for (const at of [1.3, 2.5]) if (before < at && gone >= at) sound.snore()
      if (before < 1.7 && gone >= 1.7) trip.words = ['Good night', pick(DREAMS, session().day() + dreams++)]
      if (gone < DOZING + NIGHT) return
      if (trip.waits ? !trip.morning : !session().sleep()) return void (trip.words = WAITING)
      game.save()
      sound.dawn()
      Object.assign(trip, { there: true, time: 0, words: newDay() })
      look.pitch = 0.75
      game.home().wake?.()
      return
    }
    const left = 1 - Math.max(0, gone - MORNING) / DOZING
    screen.trip(left, trip.words, 'morning')
    if (gone > MORNING) look.pitch += (0 - look.pitch) * (1 - Math.exp(-3 * dt))
    if (left > 0) return
    trip = null
    game.home().woke?.()
  }

  return {
    // Out of the door.
    setOff(to) {
      game.save()
      rests()
      sound.door()
      together().goes(to)
      trip = { to, from: game.at(), time: 0, there: false, words: wordsTo(to) }
    },
    // A friend's town, or back to his own. pockets(): what he brings, if that isn't simply everything.
    whisk(to, words, pockets) {
      rests()
      sound.door()
      clean.look.pitch = 0
      trip = { to, from: '', time: 0, there: false, words, pockets }
    },
    goToBed() {
      game.save()
      rests()
      screen.hush()
      screen.dismissHint()
      sound.yawn()
      trip = { night: true, time: 0, there: false, words: ['Good night', ''], waits: together().friends.length > 0 }
      if (trip.waits) together().bed(true)
    },
    // Somebody else is still up, and he doesn't feel like waiting.
    getUp() {
      together().bed(false)
      trip = null
      screen.trip(0)
      game.home().woke?.()
    },
    // The sun came up. Says whether he was waiting for that, with his eyes closed.
    morning() {
      if (trip?.waits) trip.morning = true
      return Boolean(trip?.waits)
    },
    pass: (dt) => (trip.night ? sleeps : travels)(dt),
    get now() { return trip },
    get waiting() { return Boolean(trip?.waits) && !trip.there },
  }
}
