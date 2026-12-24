// The first minutes of somebody new: he wipes, then comes the film, and hints come one at a time. No graphics.

const ENOUGH = 26 // seconds of wiping before the film
const PROUD = 3 // seconds to enjoy the first thing that shines
const HELPED = 5 // seconds of wiping that make it his work too
const PAUSE = 0.6 // seconds without wiping: the end of a stroke
const STUBBORN = 7 // seconds he may go on wiping after that before it starts anyway
const POLITE = 12 // and how long it waits for somebody who's talking
const LAZY = 150 // seconds in here after which hardly any wiping will do
const FRIENDS_DID_IT = 3 // things that shine without him

export function createOpening() {
  let time = 0
  let wiped = 0
  let rests = 0
  let proud = 0
  let due = 0 // seconds since it could have started
  let over = false
  return {
    // knows: he has seen it. wiping: his rag is doing something right now. done: how many things in here shine. busy: somebody is talking.
    // True when it's time, once.
    pass(dt, { knows, wiping, done, busy = false }) {
      if (over || knows) return false
      time += dt
      if (wiping) wiped += dt
      rests = wiping ? 0 : rests + dt
      if (done) proud += dt
      const now = wiped >= ENOUGH || (proud >= PROUD && (wiped >= HELPED || done >= FRIENDS_DID_IT)) || (time >= LAZY && wiped >= PAUSE)
      if (!now) return false
      due += dt
      if (busy ? due < POLITE : rests < PAUSE && due < STUBBORN) return false
      return (over = true)
    },
  }
}

const BETWEEN = 1.4 // seconds between one hint and the next
const AGAIN = 16 // seconds until it says that again
const TIMES = 2

// what: the ids of the hints, in order.
export function createLessons(what) {
  const left = [...what]
  let wait = BETWEEN
  let said = 0
  const next = () => {
    left.shift()
    said = 0
    wait = BETWEEN
  }
  return {
    // did: the ids of everything he's doing right now. Says which hint to show, or null.
    pass(dt, { did, busy = false }) {
      for (const id of did) if (left.includes(id)) id === left[0] ? next() : left.splice(left.indexOf(id), 1)
      if (!left.length || (wait -= dt) > 0 || (busy && said < TIMES)) return null
      if (said === TIMES) return next(), null
      said++
      wait = AGAIN
      return left[0]
    },
    get over() { return !left.length },
  }
}

// Whether the phone had better wait. jobs: how many he has. done: how many things in his room shine. practice: how many he ever did, anywhere.
export const tooSoon = ({ knows, jobs, done, practice }) => !knows || (!jobs && done < 3 && practice >= 3)
