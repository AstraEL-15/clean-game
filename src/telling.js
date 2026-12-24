// Getting something important said while everybody else keeps butting in. No graphics.

const TRIES = 3 // for one line. After that he gives up on it.

// takes(text): how many seconds it takes to say that.
export function createTelling(lines, takes) {
  let at = 0
  let tries = 0
  let heard = 0 // seconds of this line
  return {
    get over() { return at >= lines.length },
    // Says what to say now, or null. heard: whether it's his voice right now. busy: whether anybody is talking.
    next(dt, { heard: his, busy }) {
      if (his) heard += dt
      if (busy || at >= lines.length) return null
      if (tries && (heard >= takes(lines[at]) || tries >= TRIES)) [at, tries] = [at + 1, 0]
      heard = 0
      if (at >= lines.length) return null
      tries++
      return lines[at]
    },
  }
}
