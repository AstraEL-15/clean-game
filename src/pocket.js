// The small things people give Clean. They stay in his pocket until he needs one. No graphics.

// energy: how much of it that gives back.
export const TREATS = {
  mint: { energy: 0.45 },
  popcorn: { energy: 0.3 },
  'fresh rag': {},
}

// was: what save() gave last time.
export function createPocket(was) {
  const inside = new Map()
  for (const thing of Object.keys(TREATS)) {
    const amount = was && typeof was === 'object' ? was[thing] : 0
    if (Number.isInteger(amount) && amount > 0) inside.set(thing, amount)
  }
  return {
    has: (thing) => inside.has(thing),
    put: (thing) => inside.set(thing, (inside.get(thing) ?? 0) + 1),
    take(thing) {
      if (!inside.has(thing)) return false
      if (inside.get(thing) > 1) inside.set(thing, inside.get(thing) - 1)
      else inside.delete(thing)
      return true
    },
    // How many there are of each: { mint: 2 }.
    save: () => Object.fromEntries(inside),
  }
}
