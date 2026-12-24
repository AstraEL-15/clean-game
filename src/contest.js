// The Clean-Off, in front of a stolen customer's gate: who stands where, and what's on the painting. Plain numbers, no graphics.
import { PLACES, ground } from './townmap.js'
import { blobs, cloudy, randomFrom, scratched, smooth, writeInDust } from './messes.js'
import { sole } from './glitter.js'

export const SPOT = { width: 1.12, height: 1.34 } // the painting, in meters
export const HIGH = 1.44 // where the middle of it is
// Seen from the gate: how far to the side, and how far out into the street. Clean's painting is on the left for whoever looks at the gate, and Cleaner's is on the right.
export const LAYOUT = {
  mine: [-2.05, 1.05], his: [2.05, 1.05], boss: [3.05, 1.6], jury: [4.5, 1.35], mat: [0, 1.35], ropes: [[-0.85, 1.95], [0.85, 1.95]], poles: [[-1.42, 0.55], [1.42, 0.55]],
}
export const TILT = 0.24 // both paintings look a little toward the middle
const STANDS = 1.15 // how far in front of it he stands
// What nobody can walk through: [side, out, half as wide, half as deep, how high].
const SOLID = [[-2.05, 0.74, 0.62, 0.2, 2.3], [2.05, 0.74, 0.62, 0.2, 2.3], [4.5, 1.3, 0.95, 0.3, 1.5], [0, 1.15, 0.92, 0.86, 1.1], [3.05, 1.6, 0.4, 0.34, 1.9]]

// house: whose gate. Says where all of that is in town.
export function stageAt(house) {
  const { x, z, y, turn } = PLACES[house]
  const [ax, az, ox, oz] = [Math.cos(turn), -Math.sin(turn), Math.sin(turn), Math.cos(turn)]
  const at = ([side, out]) => {
    const spot = { x: x + ax * side + ox * out, z: z + az * side + oz * out }
    return { ...spot, y: ground(spot.x, spot.z) } // some of these streets are steep
  }
  const { ropes, poles, ...rest } = LAYOUT
  const [side, out] = LAYOUT.mine
  return {
    x, y, z, turn,
    spots: Object.fromEntries(Object.entries(rest).map(([name, spot]) => [name, at(spot)])),
    stand: { ...at([side + Math.sin(TILT) * STANDS, out + Math.cos(TILT) * STANDS]), yaw: turn + TILT },
    solids: SOLID.map(([across, far, wide, deep, top]) => {
      const middle = at([across, far])
      const [w, d] = [Math.abs(ax) * wide + Math.abs(ox) * deep, Math.abs(az) * wide + Math.abs(oz) * deep]
      return { minX: middle.x - w, maxX: middle.x + w, minZ: middle.z - d, maxZ: middle.z + d, top }
    }),
  }
}

const WRITTEN = ['HA HA', 'MINE', 'NO U', 'WHO']
// He cleaned his boots on it. seed: which time this is.
export function makeMud(seed, { width, height }) {
  const random = randomFrom(seed * 37 + 17)
  const between = (a, b) => a + random() * (b - a)
  const text = WRITTEN[seed % WRITTEN.length]
  const size = Math.min(0.34, (width - 0.2) / (text.length * 0.86))
  const inWriting = scratched(writeInDust(text, (width - text.length * size * 0.86) / 2 + size * 0.1, between(0.5, 0.66) * height, size, random), 0.035)
  const lumps = blobs(Array.from({ length: 7 }, () => ({ x: between(0.08, width - 0.08), y: between(0.08, height - 0.08), radius: between(0.07, 0.15), wobble: between(0, 6) })))
  const steps = [[0.3, 0.3, -1.2], [0.72, 0.42, -1.75], [0.36, 1.08, -1.4], [0.82, 1.12, -1.9]].map(([x, y, way]) => ({ x: x + between(-0.06, 0.06), y: y + between(-0.06, 0.06), c: Math.cos(way), s: Math.sin(way) }))
  const stepped = (x, y) => steps.reduce((most, step) => {
    const [dx, dy] = [(x - step.x) * 0.75, (y - step.y) * 0.75]
    return Math.max(most, sole(dx * step.c + dy * step.s, dy * step.c - dx * step.s))
  }, 0)
  return {
    crumbs: [],
    sticky: () => false,
    dirt(x, y) {
      const film = 0.72 + 0.3 * cloudy(x * 5 + seed, y * 5) + 0.14 * cloudy(x * 21, y * 21)
      return Math.max(0.14, film * (1 - 0.8 * inWriting(x, y)), 1.1 * stepped(x, y), lumps(x, y) * 1.7)
    },
    color(x, y) {
      const shade = 0.82 + 0.26 * cloudy(x * 6 + 3, y * 6 + seed) + 0.12 * cloudy(x * 29, y * 29)
      const boot = smooth(0.3, 0.7, stepped(x, y))
      const wet = smooth(0.2, 0.45, lumps(x, y))
      const fleck = boot > 0.4 && cloudy(x * 61, y * 61 + 5) > 0.74
      return [[142, 78, 255], [100, 52, 105], [62, 36, 186]].map(([mud, dark, pink]) => (fleck ? pink * 0.95 + 20 : (mud + (dark - mud) * Math.max(boot, wet)) * shade))
    },
  }
}
