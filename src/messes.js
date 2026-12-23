// What every mess is made of: seeded luck, blotchy noise, splats, and finger-writing in the dust.

// Finger-writing letters, drawn as strokes in a 1 x 1 box (y points down).
const LETTERS = {
  A: [[[0, 1], [0.5, 0], [1, 1]], [[0.2, 0.62], [0.8, 0.62]]],
  C: [[[1, 0.15], [0.6, 0], [0.15, 0.2], [0, 0.5], [0.15, 0.85], [0.6, 1], [1, 0.85]]],
  E: [[[1, 0], [0, 0], [0, 1], [1, 1]], [[0, 0.5], [0.8, 0.5]]],
  F: [[[1, 0], [0, 0], [0, 1]], [[0, 0.5], [0.8, 0.5]]],
  G: [[[1, 0.15], [0.6, 0], [0.15, 0.2], [0, 0.5], [0.15, 0.85], [0.6, 1], [1, 0.85], [1, 0.55], [0.6, 0.55]]],
  H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.5], [1, 0.5]]],
  I: [[[0.5, 0], [0.5, 1]]],
  L: [[[0, 0], [0, 1], [1, 1]]],
  M: [[[0, 1], [0, 0], [0.5, 0.6], [1, 0], [1, 1]]],
  N: [[[0, 1], [0, 0], [1, 1], [1, 0]]],
  O: [[[0.5, 0], [0.1, 0.2], [0, 0.5], [0.1, 0.8], [0.5, 1], [0.9, 0.8], [1, 0.5], [0.9, 0.2], [0.5, 0]]],
  P: [[[0, 1], [0, 0], [0.7, 0], [1, 0.25], [0.7, 0.5], [0, 0.5]]],
  R: [[[0, 1], [0, 0], [0.7, 0], [1, 0.25], [0.7, 0.5], [0, 0.5]], [[0.5, 0.5], [1, 1]]],
  S: [[[1, 0.12], [0.5, 0], [0.05, 0.22], [0.5, 0.5], [0.95, 0.76], [0.5, 1], [0, 0.88]]],
  T: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]],
  U: [[[0, 0], [0, 0.7], [0.5, 1], [1, 0.7], [1, 0]]],
  Y: [[[0, 0], [0.5, 0.5], [1, 0]], [[0.5, 0.5], [0.5, 1]]],
  W: [[[0, 0], [0.25, 1], [0.5, 0.35], [0.75, 1], [1, 0]]],
}

export function randomFrom(seed) {
  let state = (seed * 2654435761) >>> 0 || 1
  return () => {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return ((state >>> 0) % 100000) / 100000
  }
}

export const smooth = (a, b, t) => {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return k * k * (3 - 2 * k)
}

const speckle = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}

export function cloudy(x, y) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = smooth(0, 1, x - ix)
  const fy = smooth(0, 1, y - iy)
  const top = speckle(ix, iy) * (1 - fx) + speckle(ix + 1, iy) * fx
  const low = speckle(ix, iy + 1) * (1 - fx) + speckle(ix + 1, iy + 1) * fx
  return top * (1 - fy) + low * fy
}

export function toSegment(x, y, [ax, ay], [bx, by]) {
  const dx = bx - ax
  const dy = by - ay
  const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(x - ax - dx * t, y - ay - dy * t)
}

export function writeInDust(text, left, top, size, random) {
  const segments = []
  const advance = size * 0.86
  ;[...text].forEach((letter, i) => {
    const lean = (random() - 0.5) * 0.16
    const hop = (random() - 0.5) * size * 0.2
    for (const stroke of LETTERS[letter] ?? []) {
      const points = stroke.map(([x, y]) => [
        left + i * advance + (x * 0.62 + (1 - y) * lean) * size,
        top + hop + y * size,
      ])
      for (let p = 1; p < points.length; p++) segments.push([points[p - 1], points[p]])
    }
  })
  return segments
}

export const distance = (x, y) => Math.sqrt(x * x + y * y) // much quicker than Math.hypot, and this runs for every speck of dirt

// Wobbly splats: { x, y, radius, wobble }. Returns how deep inside one a spot is, from 0 to 1.
export const blobs = (list) => (x, y) =>
  list.reduce((most, b) => {
    const away = distance(x - b.x, y - b.y)
    if (away > b.radius * 1.28) return most // the longest any blob reaches
    const angle = Math.atan2(y - b.y, x - b.x)
    const reach = b.radius * (1 + 0.18 * Math.sin(angle * 3 + b.wobble) + 0.1 * Math.sin(angle * 5 - b.wobble))
    return Math.max(most, 1 - smooth(reach * 0.45, reach, away))
  }, 0)

// Returns how much of a finger's stroke crosses a spot, from 0 to 1. strokes: pairs of points.
export function scratched(strokes, edge = 0.024) { // edge: half the width of a finger
  const boxes = strokes.map(([a, b]) => [Math.min(a[0], b[0]) - edge, Math.max(a[0], b[0]) + edge, Math.min(a[1], b[1]) - edge, Math.max(a[1], b[1]) + edge])
  return (x, y) => {
    let nearest = 1
    for (let i = 0; i < boxes.length; i++) {
      const [minX, maxX, minY, maxY] = boxes[i]
      if (x > minX && x < maxX && y > minY && y < maxY) nearest = Math.min(nearest, toSegment(x, y, strokes[i][0], strokes[i][1]))
    }
    return 1 - smooth(edge / 2, edge, nearest)
  }
}

// How far a spot is from the middle of an oval of this size: 1 is the edge.
export const across = ({ width, height }, x, y) => Math.hypot((x / width) * 2 - 1, (y / height) * 2 - 1)
