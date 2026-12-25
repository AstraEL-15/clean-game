// The new look, as numbers: chunky shapes with flat faces, soft gradients, and quiet colors for everything you can't use. No graphics.

// A block with its edges cut off, as a list of triangles: x, y, z for every corner. edge: how much is cut off.
export function block(w, h, d, edge) {
  const half = [w / 2, h / 2, d / 2]
  const cut = Math.min(edge, ...half.map((each) => each * 0.8))
  // The corner on that side, as far out as it goes along one axis.
  const at = (sides, axis) => sides.map((side, i) => side * (half[i] - (i === axis ? 0 : cut)))
  const list = []
  const face = (...spots) => {
    for (let i = 1; i < spots.length - 1; i++) {
      const [a, b, c] = [spots[0], spots[i], spots[i + 1]]
      const [u, v] = [b, c].map((p) => p.map((value, k) => value - a[k]))
      const out = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
      const outward = out.reduce((sum, value, k) => sum + value * (a[k] + b[k] + c[k]), 0) > 0
      list.push(...a, ...(outward ? b : c), ...(outward ? c : b))
    }
  }
  const both = [-1, 1]
  const side = (axis, one, rest) => [0, 1, 2].map((i) => (i === axis ? one : rest[i]))
  for (const axis of [0, 1, 2]) {
    const [b, c] = [(axis + 1) % 3, (axis + 2) % 3]
    for (const s of both) {
      face(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => at(side(axis, s, { [b]: p, [c]: q }), axis)))
      // The edge between this side and the next one.
      for (const t of both) {
        const [low, high] = both.map((along) => side(axis, s, { [b]: t, [c]: along }))
        face(at(low, axis), at(high, axis), at(high, b), at(low, b))
      }
    }
  }
  for (const x of both) for (const y of both) for (const z of both) face(at([x, y, z], 0), at([x, y, z], 1), at([x, y, z], 2))
  return list
}

const share = (value) => Math.min(1, Math.max(0, value))
const parts = (hex) => [16, 8, 0].map((shift) => ((hex >> shift) & 255) / 255)
// How much a color shouts, from 0 to 1.
export function loudness(hex) {
  const all = parts(hex)
  return Math.max(...all) - Math.min(...all)
}
const LOUDEST = 0.46 // for a wall. Anything you can use is above that
// The same color, for something in the background: paler, and a bit dusty.
export function quiet(hex) {
  const all = parts(hex)
  const gray = all[0] * 0.3 + all[1] * 0.55 + all[2] * 0.15
  const keeps = Math.min(0.74, LOUDEST / (loudness(hex) || 1))
  const pale = gray * 0.8 + 0.2 * Math.max(...all) // or dark colors would turn to mud
  return all.reduce((sum, value) => sum * 256 + Math.round(255 * share(pale + (value - gray) * keeps)), 0)
}

// What the height does to a color. up: 0 at its foot, 1 at the top. Times red, green and blue.
export function shade(up) {
  const k = share(up)
  return [0.78 + 0.28 * k, 0.77 + 0.26 * k, 0.9 + 0.11 * k]
}

// The street that has the new look already. z: how far south. 1 is new, 0 is old.
export const NEW = { from: -18, to: -13 }
export function fresh(z) {
  const k = share((NEW.to - z) / (NEW.to - NEW.from))
  return k * k * (3 - 2 * k)
}
