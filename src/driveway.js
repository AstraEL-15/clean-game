// What's on Mr. Floorunder's driveway and on his front window, and where his newspapers ended up. Plain numbers, no graphics.
import { blobs, cloudy, randomFrom, scratched, smooth, writeInDust } from './messes.js'

// x, z: the middle of it. Its picture starts at the house, on the left.
export const DRIVEWAY = { x: 0, z: 0.5, width: 4.2, height: 7 }
// His own spot, painted on it. It's exactly his size.
export const PARKING = { minX: -0.62, maxX: 0.62, minZ: -0.55, maxZ: 1.25 }
export const GLASS = { x: -4.1, y: 1.55, width: 3.4, height: 1.9 }

// He has been lying around. Wherever he did, the grime has his shape.
const lying = ([x, y, turn]) => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)]
  return (px, py) => {
    const [a, b] = [(px - x) * c + (py - y) * s, (py - y) * c - (px - x) * s]
    const body = 1 - smooth(0.82, 1, Math.hypot(a / 0.42, b / 0.5))
    const tail = b > 0.4 && b < 0.74 ? 1 - smooth(0.7, 1, Math.abs(a) / (0.06 + (b - 0.4) * 0.6)) : 0
    return Math.max(body, tail)
  }
}

const WRITTEN = ['WASH ME', 'SWAMP', 'SPLAT', 'OH NO']
export function makeGrime(seed, { width, height }) {
  const random = randomFrom(seed * 23 + 11)
  const between = (a, b) => a + random() * (b - a)
  const text = WRITTEN[seed % WRITTEN.length]
  const size = Math.min(0.72, (width - 0.5) / (text.length * 0.86))
  const inWriting = scratched(writeInDust(text, (width - text.length * size * 0.86) / 2, between(4.75, 5.05), size, random), 0.055)
  const spots = [[between(0.7, 1.1), between(0.9, 1.7), between(-0.7, 0.7)], [between(3, 3.5), between(3.1, 3.7), between(-0.7, 0.7)]].map(lying)
  // Somebody big walked straight across, and never noticed whose driveway it was.
  const steps = []
  const slant = between(0.18, 0.3)
  for (let i = 0; i < 7; i++) steps.push({ x: 0.5 + i * 0.55, y: 2.5 + i * slant + (i % 2) * 0.3 })
  const inStep = (x, y) => steps.reduce((most, step) => {
    const [a, b] = [x - step.x, y - step.y]
    if (Math.abs(a) > 0.2 || Math.abs(b) > 0.12) return most
    const sole = 1 - smooth(0.8, 1, Math.hypot(a / 0.19, b / 0.085))
    return Math.max(most, sole * (Math.sin(a * 95) > -0.35 ? 1 : 0.3))
  }, 0)
  const moss = blobs(Array.from({ length: 9 }, () => ({ x: between(0.1, width - 0.1), y: between(0.1, height - 0.1), radius: between(0.16, 0.36), wobble: between(0, 6) })))
  const joint = (y) => 1 - smooth(0.02, 0.07, Math.abs(((y + 0.875) % 1.75) - 0.875)) // it grows best between the slabs
  // Leaves and sticks that blew in and never left.
  const crumbs = Array.from({ length: 46 }, (_, i) => ({ kind: i % 4 ? 'leaf' : 'twig', x: between(0.08, width - 0.08), y: between(0.08, height - 0.08), turn: between(0, 6.28), size: between(0.8, 1.4), hue: Math.floor(random() * 4) }))
  return {
    crumbs,
    sticky: () => false,
    dirt(x, y) {
      const film = 0.72 + 0.34 * cloudy(x * 2.2 + seed, y * 2.2) + 0.12 * cloudy(x * 15, y * 15)
      const worn = Math.max(0.82 * inWriting(x, y), 0.6 * inStep(x, y), 0.72 * Math.max(spots[0](x, y), spots[1](x, y)))
      return Math.max(film * (1 - worn), 0.12, moss(x, y) * 1.7, joint(y) * 1.05)
    },
    color(x, y) {
      const shade = 0.8 + 0.3 * cloudy(x * 3 + 7, y * 3 + seed) + 0.14 * cloudy(x * 24, y * 24)
      const damp = smooth(0.35, 0.75, cloudy(x * 1.1 + 3, y * 1.1 + seed * 2))
      const mud = [108, 92, 66]
      const algae = [92, 116, 58]
      const green = smooth(0.2, 0.42, Math.max(moss(x, y), joint(y) * 0.7))
      return [92, 176, 44].map((bright, i) => (mud[i] + (algae[i] - mud[i]) * damp) * shade * (1 - green) + bright * (0.75 + 0.35 * cloudy(x * 12, y * 12)) * green)
    },
  }
}

// The window of a fish tank that nobody has scrubbed for years. Somebody inside wrote on it, so it's the wrong way round.
const FROM_INSIDE = ['HI MOM', 'WE SEE U', 'GLUG', 'PUSH']
export function makeAlgae(seed, { width, height }) {
  const random = randomFrom(seed * 29 + 3)
  const between = (a, b) => a + random() * (b - a)
  const text = FROM_INSIDE[seed % FROM_INSIDE.length]
  const size = Math.min(0.5, (width - 0.6) / (text.length * 0.86))
  const strokes = writeInDust(text, (width - text.length * size * 0.86) / 2, 0.72, size, random).map((stroke) => stroke.map(([x, y]) => [width - x, y]))
  const inWriting = scratched(strokes, 0.045)
  const clumps = blobs(Array.from({ length: 7 }, () => ({ x: between(0.1, width - 0.1), y: between(height * 0.55, height - 0.08), radius: between(0.12, 0.26), wobble: between(0, 6) })))
  // Where everybody pressed their face against it.
  const noses = blobs(Array.from({ length: 3 }, (_, i) => ({ x: 0.7 + i + between(-0.2, 0.2), y: between(1.36, 1.5), radius: 0.13, wobble: i })))
  return {
    crumbs: [],
    sticky: () => false,
    dirt(x, y) {
      const film = 0.62 + 0.3 * cloudy(x * 3 + seed, y * 3) + 0.24 * (y / height)
      return Math.max(film * (1 - Math.max(0.84 * inWriting(x, y), 0.7 * noses(x, y))), 0.12, clumps(x, y) * 1.6)
    },
    color(x, y) {
      const shade = 0.82 + 0.26 * cloudy(x * 5, y * 5 + seed) + 0.1 * cloudy(x * 30, y * 30)
      const thick = smooth(0.2, 0.42, clumps(x, y))
      return [[104, 62], [160, 148], [70, 40]].map(([thin, dense]) => (thin + (dense - thin) * thick) * shade)
    },
  }
}

// The paper boy has a good arm and no aim.
const LANDINGS = [[-3.2, 0, 3.4], [-5.6, 0, -0.6], [2.9, 0, 4.7], [5.5, 0, 4.1], [3.4, 0, -1.6], [-1.6, 0, 5], [6.1, 0, -1.2], [-2.8, 0, -1.8], [-3.6, 0, 5.4]]
export function makePapers(seed) {
  const random = randomFrom(seed * 19 + 5)
  const free = [...LANDINGS]
  return Array.from({ length: 4 }, (_, i) => {
    const [x, y, z] = free.splice(Math.floor(random() * free.length), 1)[0]
    return { id: `soggy newspaper ${i + 1}`, goes: 'basket', at: [x + (random() - 0.5) * 0.3, y, z + (random() - 0.5) * 0.3] }
  })
}
