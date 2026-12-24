// What Cleaner leaves behind when he does somebody's job "cleaner": pink glitter in big proud swirls, and his own footprints. Plain numbers, no graphics.
import { cloudy, distance, randomFrom, smooth } from './messes.js'

const TAU = Math.PI * 2
const PINK = [255, 92, 178]
const LILAC = [196, 120, 255]
const GOLD = [255, 222, 92]
const MOST = 3 // swirls, and then he needed a rest

// By house: which part of the first job he'd touch, what the list calls that, and how he walked out of there. steps: spots on the floor, the last one is the way out.
export const SPOILS = {
  germaphobe: { surface: 'rug', words: "Vacuum Cleaner's glitter off the rug", steps: [[0.75, 1.6], [0.9, 2.8], [1.25, 3.9], [4.4, 4], [12.2, 4]] },
  floorunder: { surface: 'drive', words: "Wash Cleaner's glitter off the driveway", steps: [[0.3, 3.3], [0.1, 6.3]] },
  septic: { surface: 'mat', words: "Vacuum Cleaner's glitter off the runner", steps: [[0.2, 3.4], [0, 5.9]] },
  slasher: { surface: 'slabs', words: "Wash Cleaner's glitter off the patio", steps: [[0.5, 2.7], [0.1, 6.1]] },
}

// One of his boots, from above, with a star in the sole. a: along it, b: across it. From 0 to 1.
export function sole(a, b) {
  const front = 1 - smooth(0.8, 1, distance((a - 0.055) / 0.115, b / 0.07))
  const heel = 1 - smooth(0.8, 1, distance((a + 0.115) / 0.05, b / 0.052))
  const angle = Math.atan2(b, a - 0.055)
  const star = 0.03 * (1 + 0.42 * Math.cos(angle * 5))
  return Math.max(front * smooth(star * 0.7, star, distance(a - 0.055, b)), heel)
}

// Round and round, with a rag that nobody ever told him to rinse. Whatever he "did" is bare, and then it isn't.
export function makeGlitter(seed, { width, height }) {
  const random = randomFrom(seed * 43 + 21)
  const between = (a, b) => a + random() * (b - a)
  const most = Math.min(width, height)
  // Big ones, as far apart as they'll go.
  const swirls = []
  for (let tries = 0; tries < 60 && swirls.length < MOST; tries++) {
    const radius = between(0.3, 0.42) * Math.min(most, 2.5)
    const [x, y] = [between(radius * 0.75, width - radius * 0.75), between(radius * 0.75, height - radius * 0.75)]
    if (swirls.every((other) => distance(x - other.x, y - other.y) > (radius + other.radius) * 0.78)) swirls.push({ x, y, radius, spin: random() < 0.5 ? 1 : -1, from: between(0, TAU) })
  }
  // He walked all over it afterwards.
  const steps = []
  let [x, y, way] = [between(0.2, 0.4) * width, between(0.2, 0.4) * height, between(0.4, 1.1)]
  for (let i = 0; i < 9; i++) {
    const side = (i % 2 ? 1 : -1) * 0.12
    steps.push({ x: x - Math.sin(way) * side, y: y + Math.cos(way) * side, c: Math.cos(way), s: Math.sin(way) })
    ;[x, y, way] = [x + Math.cos(way) * 0.42, y + Math.sin(way) * 0.42, way + between(-0.35, 0.35)]
  }
  // How deep in a swirl a spot is, and how far around.
  function swirled(px, py) {
    let best = null
    for (const { x: cx, y: cy, radius, spin, from } of swirls) {
      const away = distance(px - cx, py - cy) / radius
      if (away > 1 || (best && away > best.away)) continue
      const turns = (Math.atan2(py - cy, px - cx) * spin + from) / TAU
      best = { away, arm: (((away * 2.6 - turns) % 1) + 1) % 1 }
    }
    return best
  }
  const stepped = (px, py) => {
    let most = 0
    for (const step of steps) {
      const [dx, dy] = [px - step.x, py - step.y]
      if (Math.abs(dx) < 0.2 && Math.abs(dy) < 0.2) most = Math.max(most, sole(dx * step.c + dy * step.s, dy * step.c - dx * step.s))
    }
    return most
  }
  const dirt = (px, py) => {
    const here = swirled(px, py)
    const arm = here ? smooth(0, 0.16, here.arm) * (1 - smooth(0.62, 0.8, here.arm)) * (1 - smooth(0.86, 1, here.away)) : 0
    const streaks = 0.62 + 0.5 * cloudy((here?.away ?? 0) * 26, 3 + seed)
    const thick = Math.max(arm * streaks, 0.75 * stepped(px, py))
    return thick < 0.12 ? 0 : thick
  }
  const crumbs = []
  const drop = (kind, count) => {
    for (let tries = 0, left = count; left && tries < count * 9; tries++) {
      const [cx, cy] = [between(0.06, width - 0.06), between(0.06, height - 0.06)]
      if (dirt(cx, cy) < 0.4) continue
      crumbs.push({ kind, x: cx, y: cy, turn: between(0, TAU), size: between(0.7, 1.35), hue: Math.floor(random() * 4) })
      left--
    }
  }
  drop('star', 90)
  drop('sponge', 24)
  return {
    crumbs,
    tint: 0xff5cb2, // for whoever has only one color to spare
    sticky: () => false,
    dirt,
    color(px, py) {
      const here = swirled(px, py)
      const fleck = cloudy(px * 47 + 3, py * 47) > 0.83 ? 1 : 0
      const k = here ? smooth(0.1, 0.9, here.away + 0.25 * (cloudy(px * 7, py * 7) - 0.5)) : 0.3
      const shade = 0.9 + 0.2 * cloudy(px * 15, py * 15 + seed)
      return PINK.map((pink, i) => (fleck ? GOLD[i] : (pink + (LILAC[i] - pink) * k) * shade))
    },
  }
}
