// The rules of talking to each other: how a voice gets to you, and when anybody can hear yours. No sound and no network in here.

const NEXT_TO = 1.5 // meters that still count as right next to you
const SPREADS = 3.1 // the further, the slower it gets quiet
const REACHES = 30
const EDGE = 16000 // how high a voice goes when nothing is in between
const WALL = { gain: 0.42, edge: 750 }

// away: meters. walls: how many are in between. here: whether they're in the same place.
// Gives { gain: 0 to 1, edge: how high it still gets through }.
export function heard({ away, walls = 0, here = true }) {
  if (!here || away >= REACHES) return { gain: 0, edge: EDGE }
  const far = Math.max(0, away - NEXT_TO)
  const fades = Math.min(1, (REACHES - away) / 6) // the last few meters down to nothing
  return { gain: (fades / (1 + (far / SPREADS) ** 2)) * WALL.gain ** Math.min(walls, 3), edge: walls ? WALL.edge / (1 + (walls - 1) * 0.5) : EDGE }
}

// What a place does to a voice. long: seconds it hangs around. much: how much of that you hear. tone: how high the echo goes. slap: seconds before it comes back.
export const ECHOES = {
  room: { long: 0.5, much: 0.16, tone: 5200, slap: 0.012 }, // tiles all around
  town: { long: 0.35, much: 0.05, tone: 2600, slap: 0.09 }, // the houses across the street
  family: { long: 0.3, much: 0.08, tone: 3000, slap: 0.01 },
  germaphobe: { long: 0.45, much: 0.12, tone: 7000, slap: 0.014 }, // plastic on everything
  shop: { long: 0.7, much: 0.15, tone: 3600, slap: 0.02 },
  floorunder: { long: 0.25, much: 0.05, tone: 2200, slap: 0.06 },
  aquarium: { long: 1.6, much: 0.5, tone: 900, slap: 0.03 }, // it's full of water
  septic: { long: 2.8, much: 0.34, tone: 4200, slap: 0.035 }, // the great hall
  slasher: { long: 0.4, much: 0.06, tone: 1800, slap: 0.12 },
  treehouse: { long: 0.22, much: 0.12, tone: 1900, slap: 0.008 }, // wood and wool
}

// One key. The first time it asks for the microphone, after that it shuts him up or lets him talk. In hold mode he's heard as long as it's down.
export function createMic({ hold = false } = {}) {
  let state = 'off' // 'off', 'asking', 'refused' or 'on'
  let muted = false
  let down = false
  return {
    // Says 'ask' if the microphone has to be opened first.
    press() {
      if (state === 'asking') return null
      if (state !== 'on') {
        state = 'asking'
        return 'ask'
      }
      if (hold) down = true
      else muted = !muted
      return null
    },
    release: () => void (down = false),
    // What he answered.
    got(yes) {
      state = yes ? 'on' : 'refused'
      muted = down = false
    },
    // Not in a crew anymore.
    close() {
      state = 'off'
      down = false
    },
    hold(on) {
      if (hold === on) return
      hold = on
      down = false
      muted = true
    },
    get holds() { return hold },
    // Whether the others can hear him right now.
    open: () => state === 'on' && (hold ? down : !muted),
    // 'off', 'asking', 'refused', 'live', 'muted', or 'holding' if he has to hold the key.
    state: () => (state !== 'on' ? state : hold ? (down ? 'live' : 'holding') : muted ? 'muted' : 'live'),
  }
}
