// En-LIGHT-ened: somebody rang the gong, and now he weighs about as much as a sock. Plain numbers, no graphics.

// pull: meters a second, every second. sinks: as fast as he ever comes down. hop, flap: how fast he goes up.
const HEAVY = { pull: 11, sinks: Infinity, hop: 3.5 }
const LIGHT = { pull: 2.3, sinks: 1.45, hop: 3.1, flap: 2.2 }
const HALO = 1.29 // how much faster everything goes up with a spare halo on
const BETWEEN = 0.32 // seconds between two flaps that do anything

export function createLightness() {
  let on = false
  let wait = 0
  return {
    hover: false, // he stays right where he is for a while
    halo: false, // whether he wears one
    get on() { return on },
    // Every other time, he gets his weight back. Says whether he's light now.
    ring: () => (on = !on),
    reset() {
      on = this.hover = false
    },
    // How fast he goes up now, or null if there's nothing under his feet to push off from. vy: how fast he went up until now.
    hop(vy, grounded) {
      if (grounded) {
        wait = BETWEEN
        return (on ? LIGHT : HEAVY).hop * (this.halo ? HALO : 1)
      }
      if (!on || wait > 0) return null
      wait = BETWEEN
      return Math.max(vy, 0) * 0.35 + LIGHT.flap
    },
    fall(vy, dt) {
      wait = Math.max(0, wait - dt)
      if (on && this.hover) return vy * Math.exp(-6 * dt)
      const { pull, sinks } = on ? LIGHT : HEAVY
      const next = vy - pull * dt
      if (next > -sinks) return next
      return Math.min(-sinks, vy + (-sinks - vy) * Math.min(1, dt * 6)) // whoever was falling gets caught, gently
    },
  }
}
