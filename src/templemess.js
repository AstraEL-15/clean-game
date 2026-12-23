// What's dirty in the main hall of the temple. The same every time for the same seed. Plain data, no rules.
import { CLOUDS, RUNNER, TABLET, WEBS } from './templehouse.js'
import { blobs, cloudy, randomFrom, scratched, smooth, writeInDust } from './messes.js'

const mix = (color, over, amount) => (amount ? color.map((c, i) => c + (over[i] - c) * amount) : color)

// Eleven years of candles, and one visitor with a finger.
const NOTES = ['WASH ME', 'HELP', 'BRB', 'HI AUNTIE']
export function makeWax(seed) {
  const random = randomFrom(seed * 23 + 11)
  const between = (a, b) => a + random() * (b - a)
  const { width, height } = TABLET
  // Wax runs down, slower and slower, and ends in a fat drop.
  const drips = Array.from({ length: 7 }, (_, i) => {
    const x = 0.18 + (i / 6) * (width - 0.36) + between(-0.07, 0.07)
    const long = between(0.18, 0.62)
    return [...Array.from({ length: 6 }, (__, n) => ({ x: x + Math.sin(n * 1.4 + i) * 0.012, y: (n / 6) * long, radius: 0.05 - n * 0.004, wobble: i })), { x, y: long, radius: between(0.055, 0.078), wobble: i * 2 }]
  }).flat()
  const wax = blobs(drips)
  const text = NOTES[seed % NOTES.length]
  const size = Math.min(0.24, (width - 0.5) / (text.length * 0.86))
  const inWriting = scratched(writeInDust(text, (width - text.length * size * 0.86) / 2, height - size - 0.16, size, random), 0.024)
  return {
    sticky: (x, y) => wax(x, y) > 0.34,
    dirt: (x, y) => Math.max((0.56 + 0.34 * cloudy(x * 8 + seed, y * 8) + 0.1 * cloudy(x * 34, y * 34)) * (1 - 0.95 * inWriting(x, y)), wax(x, y) * 2.5),
    color(x, y) {
      const shade = 0.86 + 0.26 * cloudy(x * 13, y * 13 + seed)
      return mix([168 * shade, 150 * shade, 132 * shade], [255 * shade, 214 * shade, 138 * shade], smooth(0.24, 0.36, wax(x, y)))
    },
  }
}

// Ash, rice from a wedding nobody remembers, and small feathers from somewhere up there.
export function makeAsh(seed) {
  const random = randomFrom(seed * 7 + 41)
  const { width, height } = RUNNER
  const crumbs = []
  const drop = (kind, x, y, size = 0.8 + random() * 0.5) => x > 0.03 && y > 0.03 && x < width - 0.03 && y < height - 0.03 && crumbs.push({ kind, x, y, turn: random() * 6.28, size, hue: Math.floor(random() * 5) })
  // Somebody walked through it, all the way to the front.
  for (let step = 0; step < 9; step++) {
    const [cx, cy] = [width / 2 + (step % 2 ? 0.2 : -0.2) + (random() - 0.5) * 0.08, height - 0.4 - step * 0.56]
    for (let i = 0; i < 15; i++) {
      const a = (i / 15) * 6.283
      drop('ash', cx + Math.cos(a) * 0.075, cy + Math.sin(a) * 0.15)
    }
  }
  for (let i = 0; i < 230; i++) drop(['ash', 'rice', 'ash', 'rice', 'feather'][i % 5], random() * width, random() * height)
  const feet = (x, y) => Array.from({ length: 9 }, (_, step) => Math.hypot((x - width / 2 - (step % 2 ? 0.2 : -0.2)) / 0.075, (y - height + 0.4 + step * 0.56) / 0.15)).reduce((most, away) => Math.max(most, 1 - smooth(0.7, 1.05, away)), 0)
  return {
    crumbs,
    sticky: () => false,
    dirt: (x, y) => (0.36 + 0.34 * cloudy(x * 4 + seed, y * 4) + 0.1 * cloudy(x * 22, y * 22)) * (1 - 0.6 * feet(x, y)),
    color(x, y) {
      const shade = 0.82 + 0.3 * cloudy(x * 9, y * 9 + seed)
      return [142 * shade, 132 * shade, 138 * shade]
    },
  }
}

// Three big webs, and everything that ever floated up and stayed.
export function makeWebs(seed, { width, height } = WEBS) {
  const random = randomFrom(seed * 19 + 3)
  const between = (a, b) => a + random() * (b - a)
  const middles = [[width * 0.23, height * 0.34], [width * 0.72, height * 0.3], [width * 0.52, height * 0.75]].map(([x, y]) => ({ x: x + between(-0.15, 0.15), y: y + between(-0.12, 0.12), r: between(0.72, 0.92), turn: between(0, 6) }))
  const threads = (x, y) => middles.reduce((most, { x: cx, y: cy, r, turn }) => {
    const [dx, dy] = [x - cx, y - cy]
    const far = Math.hypot(dx, dy)
    if (far > r) return most
    const angle = Math.atan2(dy, dx) + turn
    const spoke = Math.abs(Math.sin(angle * 5)) * far
    const ring = Math.abs(((far * 7.5 + 0.1 * Math.cos(angle * 10)) % 1) - 0.5) / 7.5
    return Math.max(most, 1 - smooth(0.012, 0.03, Math.min(spoke, ring + 0.006)))
  }, 0)
  const haze = (x, y) => middles.reduce((most, { x: cx, y: cy, r }) => Math.max(most, 1 - smooth(r * 0.3, r * 1.08, Math.hypot(x - cx, y - cy))), 0)
  return {
    middles,
    sticky: () => false,
    dirt: (x, y) => Math.max(0.9 * threads(x, y), haze(x, y) * (0.36 + 0.3 * cloudy(x * 5 + seed, y * 5)), 0.24 * smooth(0, 0.3, Math.min(x, y, width - x, height - y))),
    color(x, y) {
      const shade = 0.9 + 0.14 * cloudy(x * 11, y * 11 + seed)
      return mix([186 * shade, 172 * shade, 196 * shade], [255, 252, 255], threads(x, y))
    },
  }
}

// Wishes nobody paid for. They missed the well.
const SPOTS = [[-1.7, 0, 3.6], [-3.9, 0, 1.6], [2.9, 0, 4.7], [1.6, 0, -1.4], [-1.6, 0, -2.4], [3.7, 0, 1.9], [-4.3, 0, 5.2], [1.4, 0, 2.6]]
export function makeWishes(seed) {
  const random = randomFrom(seed * 29 + 13)
  const free = [...SPOTS]
  const spots = Array.from({ length: 4 }, () => free.splice(Math.floor(random() * free.length), 1)[0])
  const { x, y, z } = CLOUDS[0]
  return [...spots, [x - 0.2, y, z + 0.1]].map(([px, py, pz], i) => ({ id: `crumpled wish ${i + 1}`, goes: 'basket', at: [px + (random() - 0.5) * 0.2, py, pz + (random() - 0.5) * 0.2] })) // one of them nearly made it
}
