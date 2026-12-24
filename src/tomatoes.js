// What an opera voice does to ripe tomatoes, and everything else that's wrong in Mr. Slasher's yard. Plain numbers, no graphics.
import { cloudy, distance, randomFrom, scratched, smooth, writeInDust } from './messes.js'

// They come in every color. Nobody ever believes him until they see a green one.
const SORTS = [
  { flesh: [238, 48, 40], rim: [186, 18, 34], shine: [255, 146, 120] },
  { flesh: [255, 142, 30], rim: [214, 92, 14], shine: [255, 214, 130] },
  { flesh: [226, 58, 132], rim: [164, 26, 98], shine: [255, 160, 204] },
  { flesh: [128, 200, 48], rim: [74, 142, 28], shine: [208, 246, 130] },
]
const TAU = Math.PI * 2

// One tomato that heard the high note: a blot with long fingers, and drops all around it.
function splat(random, x, y, radius, sort) {
  const fingers = 9 + Math.floor(random() * 5)
  const reach = Array.from({ length: fingers }, () => 0.62 + random() * 0.38)
  const turn = random() * TAU
  const drops = Array.from({ length: 6 }, () => {
    const [angle, far] = [random() * TAU, radius * (1.05 + random() * 0.45)]
    return { x: x + Math.cos(angle) * far, y: y + Math.sin(angle) * far, radius: radius * (0.06 + random() * 0.09) }
  })
  return { x, y, radius, fingers, reach, turn, drops, sort }
}
// How deep inside it a spot is: 0 outside, 1 in the middle.
function inside(one, x, y) {
  const away = distance(x - one.x, y - one.y)
  if (away > one.radius * 1.65) return 0
  let deep = 0
  if (away < one.radius) {
    const round = ((((Math.atan2(y - one.y, x - one.x) + one.turn) / TAU) % 1) + 1) % 1 * one.fingers
    const finger = Math.floor(round)
    const bulge = Math.sin((round - finger) * Math.PI) ** 2
    const edge = one.radius * (0.5 + 0.5 * bulge * one.reach[finger % one.fingers])
    deep = 1 - away / edge
  }
  for (const drop of one.drops) deep = Math.max(deep, 1 - distance(x - drop.x, y - drop.y) / drop.radius)
  return Math.max(0, deep)
}

// spots: [x, y, radius]. thin(x, y): 0 where it's thick, up to 1 where next to nothing sticks. film: how dirty it is in between.
function splattered(random, spots, { film, thin = () => 0, drips = false, tint }) {
  const all = spots.map(([x, y, radius]) => {
    const luck = random()
    return splat(random, x, y, radius, SORTS[luck < 0.62 ? 0 : luck < 0.76 ? 1 : luck < 0.89 ? 2 : 3])
  })
  // On a wall it runs down.
  const running = drips ? all.flatMap((one) => Array.from({ length: 3 }, (_, i) => ({ x: one.x + (i - 1 + random() * 0.6 - 0.3) * one.radius * 0.5, top: one.y, long: one.radius * (0.9 + random() * 1.3), wide: 0.016 + random() * 0.014, sort: one.sort }))) : []
  const dripping = (run, x, y) => {
    if (y < run.top || y > run.top + run.long + run.wide * 2 || Math.abs(x - run.x) > run.wide * 1.7) return 0
    const wide = run.wide * (0.8 + 0.7 * smooth(0.7, 1, (y - run.top) / run.long))
    return Math.max(0, 1 - Math.abs(x - run.x) / wide) * (1 - smooth(run.top + run.long, run.top + run.long + wide * 2, y))
  }
  // The one on top, and how deep into it this is.
  function at(x, y) {
    let [deep, sort] = [0, null]
    for (const one of all) {
      const here = inside(one, x, y)
      if (here > 0) [deep, sort] = [here, one.sort]
    }
    if (!sort) for (const run of running) {
      const here = dripping(run, x, y)
      if (here > 0) [deep, sort] = [here, run.sort]
    }
    return { deep, sort }
  }
  return {
    sticky: () => false,
    dirt(x, y) {
      const { deep } = at(x, y)
      const under = film * (0.7 + 0.5 * cloudy(x * 3, y * 3))
      return Math.max(0.1, Math.max(under, deep > 0 ? 0.75 + 0.9 * smooth(0, 0.3, deep) : 0) * (1 - thin(x, y)))
    },
    color(x, y) {
      const { deep, sort } = at(x, y)
      if (!sort) {
        const shade = 0.88 + 0.24 * cloudy(x * 6, y * 6)
        return tint.map((c) => c * shade)
      }
      const { flesh, rim, shine } = sort
      const middle = smooth(0.06, 0.2, deep)
      const wet = smooth(0.62, 0.74, cloudy(x * 13 + 5, y * 13)) * middle
      const seed = middle > 0.9 && distance((x * 19) % 1 - 0.5, (y * 19) % 1 - 0.5) < 0.2 && cloudy(Math.floor(x * 19) * 7.7, Math.floor(y * 19) * 3.1) > 0.56
      if (seed) return [255, 222, 112]
      return flesh.map((c, i) => rim[i] + (c - rim[i]) * middle + (shine[i] - c) * wet * 0.8)
    },
  }
}

// All over the patio. The biggest one is where the note was the highest.
export function makePulp(seed, { width, height }) {
  const random = randomFrom(seed * 31 + 9)
  const between = (a, b) => a + random() * (b - a)
  const spots = [[between(1.6, width - 1.6), between(1.4, height - 1.4), between(0.72, 0.86)]]
  for (let i = 0; i < 26; i++) spots.push([between(0.1, width - 0.1), between(0.1, height - 0.1), between(0.2, 0.5)])
  const crumbs = Array.from({ length: 34 }, () => ({ kind: random() < 0.6 ? 'stem' : 'skin', x: between(0.1, width - 0.1), y: between(0.1, height - 0.1), turn: between(0, TAU), size: between(0.8, 1.4), hue: Math.floor(random() * 4) }))
  return { crumbs, ...splattered(random, spots.reverse(), { film: 0.34, tint: [214, 120, 96] }) }
}

// On the shed. The top line is the only one you can read, and it worries people.
export const SAYS = { top: 0.94 } // everything above this is what you can read
export function makeCry(seed, { width, height }) {
  const random = randomFrom(seed * 37 + 4)
  const between = (a, b) => a + random() * (b - a)
  const spots = []
  for (let i = 0; i < 20; i++) spots.push([(i + 0.5) * (width / 20), SAYS.top + between(0.18, height - SAYS.top - 0.05), between(0.26, 0.42)])
  for (const x of [0.18, width - 0.2]) spots.push([x, between(0.3, 0.6), between(0.2, 0.3)])
  const thin = (x, y) => 0.93 * (1 - smooth(SAYS.top - 0.07, SAYS.top + 0.03, y)) * smooth(0.34, 0.5, Math.min(x, width - x))
  return { crumbs: [], ...splattered(random, spots, { film: 0.5, thin, drips: true, tint: [206, 96, 78] }) }
}

// On a coffin that makes coffee: dust, rings from every mug, and one big spill.
const WRITTEN = ['YUM', 'NO SPOON', 'SIP', 'MORE']
export function makeCoffee(seed, { width, height }) {
  const random = randomFrom(seed * 41 + 6)
  const between = (a, b) => a + random() * (b - a)
  const text = WRITTEN[seed % WRITTEN.length]
  const size = Math.min(0.24, (width - 0.14) / (text.length * 0.86))
  const inWriting = scratched(writeInDust(text, (width - text.length * size * 0.86) / 2, between(0.86, 0.96), size, random), 0.024)
  const rings = Array.from({ length: 6 }, () => ({ x: between(0.14, width - 0.14), y: between(0.14, height - 0.14), radius: between(0.085, 0.13) }))
  const spill = splat(random, between(0.36, width - 0.36), between(0.3, 0.55), between(0.24, 0.3), 0)
  const runs = Array.from({ length: 4 }, (_, i) => ({ x: spill.x + (i - 1.5) * 0.07, long: between(0.2, 0.6) }))
  const coffee = (x, y) => {
    let most = inside(spill, x, y) > 0 ? 1 : 0
    for (const ring of rings) most = Math.max(most, 1 - smooth(0.011, 0.02, Math.abs(distance(x - ring.x, y - ring.y) - ring.radius)))
    for (const run of runs) if (y > spill.y && y < spill.y + run.long) most = Math.max(most, 1 - smooth(0.01, 0.018, Math.abs(x - run.x)))
    return most
  }
  return {
    crumbs: [],
    sticky: (x, y) => coffee(x, y) > 0.5,
    dirt(x, y) {
      const dust = 0.44 + 0.3 * cloudy(x * 6 + seed, y * 6) + 0.1 * cloudy(x * 30, y * 30)
      return Math.max(dust * (1 - 0.9 * inWriting(x, y)), coffee(x, y) * 2.1)
    },
    color(x, y) {
      const shade = 0.88 + 0.22 * cloudy(x * 11, y * 11 + seed)
      const brown = coffee(x, y)
      return [[186, 116], [176, 66], [204, 34]].map(([dust, bean]) => (dust + (bean - dust) * brown) * shade)
    },
  }
}

// Arms and legs. They're wool. He makes them himself.
const LANDINGS = [[-2.9, 0.2], [3.1, -0.9], [-3.1, 3.7], [4.6, 1.1], [1.7, 4.2], [-3.6, -1.2], [5.2, 4.9], [-1.4, 4.5], [2.4, -1.7]]
const PIECES = ['striped sleeve 1', 'striped sleeve 2', 'skull sock 1', 'skull sock 2', 'woolly leg 1', 'woolly leg 2']
export function makePieces(seed) {
  const random = randomFrom(seed * 17 + 11)
  const free = [...LANDINGS]
  return PIECES.map((id) => {
    const [x, z] = free.splice(Math.floor(random() * free.length), 1)[0]
    return { id, goes: 'basket', at: [x + (random() - 0.5) * 0.3, 0, z + (random() - 0.5) * 0.3] }
  })
}
