// Remembers things in the player's own browser. If that's blocked, full or damaged, the game just plays on without it.
// Keep it this way, or everyone loses their progress. what: a place ('room' is the back room), 'pockets' or 'settings'.
const nameOf = (what) => `clean-game ${what}`

// Ask before promising anything.
let works = false
let frozen = false // another game was just put in here, and this page has to go first
const OLD = 'clean-game-before' // the whole game that was here before that, in one piece
try {
  localStorage.setItem('clean-game check', '1')
  localStorage.removeItem('clean-game check')
  works = true
} catch { /* private windows and strict settings say no */ }

export const memory = {
  // False if the browser refuses to remember things.
  get works() { return works },
  // What was remembered, or an empty object.
  read(what) {
    try {
      const found = JSON.parse(localStorage.getItem(nameOf(what)))
      return found && typeof found === 'object' ? found : {}
    } catch {
      return {}
    }
  },
  write(what, data) {
    if (frozen) return
    try {
      localStorage.setItem(nameOf(what), JSON.stringify(data))
      works = true
    } catch {
      works = false
    }
  },
  forget(what) {
    if (frozen) return
    try {
      localStorage.removeItem(nameOf(what))
    } catch { /* nothing was remembered anyway */ }
  },
  // Everything that's remembered, by name.
  all() {
    try {
      return Object.fromEntries(named().map((what) => [what, memory.read(what)]))
    } catch {
      return {}
    }
  },
  // Puts a whole other game in here, and keeps the one that was. Until the page is loaded again, nothing else is written.
  // False if it doesn't fit. Then everything is still the way it was.
  replace(all) {
    const was = memory.all()
    if (!put(all, JSON.stringify(was))) return false
    return (frozen = true)
  },
  // Whether there's a game from before that, and getting it back. They trade places.
  get hasOld() {
    try {
      return Boolean(localStorage.getItem(OLD))
    } catch {
      return false
    }
  },
  back() {
    try {
      return memory.replace(JSON.parse(localStorage.getItem(OLD)))
    } catch {
      return false
    }
  },
  thaw: () => void (frozen = false),
}
const named = () => {
  const all = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))
  return all.filter((name) => name?.startsWith(nameOf(''))).map((name) => name.slice(nameOf('').length)).filter((what) => /^[a-z]{2,24}$/.test(what))
}
function put(all, old) {
  const before = new Map([...named().map(nameOf), OLD].map((name) => [name, localStorage.getItem(name)]))
  try {
    for (const what of named()) localStorage.removeItem(nameOf(what))
    localStorage.setItem(OLD, old)
    for (const [what, data] of Object.entries(all)) localStorage.setItem(nameOf(what), JSON.stringify(data))
    return true
  } catch {
    try {
      for (const what of named()) localStorage.removeItem(nameOf(what))
      localStorage.removeItem(OLD)
      for (const [name, text] of before) if (text !== null) localStorage.setItem(name, text)
    } catch { /* it was all in here a moment ago, so it fits */ }
    return false
  }
}
