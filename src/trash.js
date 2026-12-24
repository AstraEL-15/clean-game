// Rules for the bin: he fills up, and then somebody has to carry him out to the curb. No graphics.

// full: how full he starts, from 0 to 1.
export function createTrash({ full = 0, announce }) {
  let carried = false
  return {
    fullness: () => full,
    carried: () => carried,
    // amount: 1 fills an empty bin. There is always room for one more, until he's full.
    add(amount) {
      const was = full
      full = Math.min(1, full + amount)
      if (full > 0.999) full = 1
      if (full === 1 && was < 1) announce({ type: 'bin full' })
    },
    // Only a full bin goes out. He has his pride.
    lift() {
      if (carried || full < 1) return false
      return (carried = true)
    },
    // Somebody at another computer has him, so he must have been full.
    taken() {
      full = 1
      carried = true
    },
    now: (much, up) => void ([full, carried] = [much, up]),
    // Puts him down on the way. He goes back to his place, as full as he was.
    putBack() {
      if (!carried) return false
      carried = false
      return true
    },
    // At the curb.
    empty() {
      if (!carried) return false
      carried = false
      full = 0
      return true
    },
  }
}
