// The way somebody walks when they don't have to look for it, with fences to jump. Plain numbers, no graphics.
const clamp = (value) => Math.min(1, Math.max(0, value))

// spots: [x, y, z, hop]. hop: how high they jump on the way to that one.
export function createTrail(spots) {
  const legs = spots.slice(1).map((to, i) => ({ from: spots[i], to, long: Math.hypot(to[0] - spots[i][0], to[2] - spots[i][2]) }))
  return {
    long: legs.reduce((sum, { long }) => sum + long, 0),
    // Puts them as far along as that. Says which way they're going, and whether they're in the air.
    at(far, out) {
      const leg = legs.find((each) => each === legs.at(-1) || far <= each.long || (far -= each.long, false))
      const k = clamp(far / leg.long)
      const { from, to } = leg
      const high = to[3] ?? 0
      out.set(...[0, 1, 2].map((side) => from[side] + (to[side] - from[side]) * k))
      out.y += high * 4 * k * (1 - k)
      return { way: Math.atan2(to[0] - from[0], to[2] - from[2]), flying: high > 0 && k > 0 && k < 1 }
    },
  }
}
// The same way back, over the same fences.
export const backwards = (spots) => spots.map(([x, y, z], i) => [x, y, z, spots[i + 1]?.[3]]).reverse()
