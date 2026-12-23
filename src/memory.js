// Remembers things in the player's own browser. If that's blocked, full or damaged, the game just plays on without it.
// Keep it this way, or everyone loses their progress. what: a place ('room' is the back room), 'pockets' or 'settings'.
const nameOf = (what) => `clean-game ${what}`

// Ask before promising anything.
let works = false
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
    try {
      localStorage.setItem(nameOf(what), JSON.stringify(data))
      works = true
    } catch {
      works = false
    }
  },
  forget(what) {
    try {
      localStorage.removeItem(nameOf(what))
    } catch { /* nothing was remembered anyway */ }
  },
}
