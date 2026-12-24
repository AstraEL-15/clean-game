// The small things people give Clean. They stay in his pocket until he needs one. No graphics.

// food: how much hunger it takes away. pep: how much soap it brings back at once. heals: how much of a bruise.
// The order is the one he sees them in when he digs around in there.
export const TREATS = {
  mint: { food: 0.1, pep: 0.45 }, // fresh breath is not a meal
  popcorn: { food: 0.4, pep: 0.15 },
  banano: { food: 0.6, pep: 0.35 },
  can: { food: 0, pep: 1 },
  // What people give him along with his pay. Each house has a snack of its own.
  'safe cracker': { food: 0.45, pep: 0.1 },
  'kelp crisps': { food: 0.4, pep: 0.25 },
  'holey donut': { food: 0.5, pep: 0.4 },
  'finger food': { food: 0.7, pep: 0.1 },
  plaster: { heals: 1 },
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
