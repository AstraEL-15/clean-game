// How Gee P.S. takes it when nobody listens to him. No graphics.

// In meters, except bored: seconds. minds: how far the wrong way before he says something. forgives: how far the right way before he gets over it.
export const FEELS = { minds: 13, forgives: 17, bored: 45, patience: 3 }

export function createFeelings() {
  let where = null // where he's pointing
  let best = 0 // the closest they've been since he last had a feeling about it
  let worst = 0 // the furthest, while he's sulking
  let hurt = 0 // how many times in a row he was ignored
  let still = 0 // seconds without getting anywhere
  let last = 0
  return {
    get sulking() { return hurt >= FEELS.patience },
    // left: how many meters it still is, or null if there's nowhere to go. going: where. Says what he feels, if that's anything new.
    update(dt, { left, going }) {
      if (left === null || going !== where) {
        where = going
        best = worst = last = left ?? 0
        still = 0
        return null
      }
      still = Math.abs(left - last) > 1 ? 0 : still + dt
      if (!still) last = left
      if (still > FEELS.bored) {
        still = 0
        return 'bored'
      }
      if (hurt >= FEELS.patience) {
        worst = Math.max(worst, left)
        if (worst - left < FEELS.forgives) return null
        hurt = 0
        best = left
        return 'forgives'
      }
      if (best - left > FEELS.forgives) hurt = 0 // that's more like it
      if (left < best && !hurt) best = left
      if (left - best < FEELS.minds) return null
      best = worst = left
      return ++hurt >= FEELS.patience ? 'sulks' : 'ignored'
    },
    // Somebody was nice to him.
    cheer() {
      hurt = 0
      best = worst = last
    },
  }
}
