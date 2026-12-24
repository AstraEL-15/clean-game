// Everything that goes wrong up in the tree house. Plain data, no rules.
// How it looks is in treetrouble.js.
import { BILL_P, CORKY, DIEM, FLO, KEITH, LACEY, LINO, VERSA } from './treelines.js'
import { BOARD, CABINS_IN, CRUMBS, JAM, LACE, POSTER, RUG, SUDS, TILES } from './treehouse.js'
import { blobs, cloudy, distance, randomFrom, scratched, smooth, toSegment, writeInDust } from './messes.js'
import { makeWebs } from './templemess.js'

const paint = (color, over, amount) => (amount ? color.map((c, i) => c + (over[i] - c) * amount) : color)
const soft = (x, y, { width, height }, seed, wide = 0.14) => smooth(0, wide, Math.min(x, y, width - x, height - y) + (cloudy(x * 4, y * 4 + seed) - 0.6) * 0.24)
const centered = (text, width, top, size, random) => writeInDust(text, (width - text.length * size * 0.86) / 2 + size * 0.08, top, size, random)

// A sweater, a sock and a sail, all at once, and he sneezed.
export function makeFluff(seed, size) {
  const random = randomFrom(seed * 17 + 3)
  const { width, height } = size
  const inWriting = scratched(centered(['WOOL', 'PURL', 'SORRY'][seed % 3], width, height * 0.36, 0.52, random), 0.06)
  const middles = [[0.24, 0.3], [0.78, 0.36], [0.5, 0.8]].map(([x, y]) => [x * width, y * height])
  const crumbs = Array.from({ length: 200 }, (_, i) => {
    const [mx, my] = middles[i % 3]
    const [a, far] = [random() * 6.283, random() ** 0.7 * 0.8]
    const loose = i % 4 === 3
    return { kind: ['puff', 'thread', 'puff', 'thread', 'puff', 'button', 'thread'][i % 7], x: Math.min(width - 0.06, Math.max(0.06, loose ? random() * width : mx + Math.cos(a) * far)), y: Math.min(height - 0.06, Math.max(0.06, loose ? random() * height : my + Math.sin(a) * far)), turn: random() * 6.28, size: 0.7 + random() * 0.7, hue: Math.floor(random() * 5) }
  })
  // One long thread went for a walk.
  const walk = Array.from({ length: 26 }, (_, i) => [width * (0.5 + 0.42 * Math.sin(i * 0.62 + seed)), height * (0.5 + 0.4 * Math.sin(i * 0.41 + 1.3))])
  const thread = (x, y) => walk.reduce((most, point, i) => (i ? Math.max(most, 1 - smooth(0.02, 0.045, toSegment(x, y, walk[i - 1], point))) : most), 0)
  return {
    crumbs,
    sticky: () => false,
    dirt: (x, y) => soft(x, y, size, seed, 0.1) * Math.max((0.34 + 0.36 * cloudy(x * 3.4 + seed, y * 3.4)) * (1 - 0.92 * inWriting(x, y)), thread(x, y) * 0.95),
    color(x, y) {
      const shade = 0.86 + 0.22 * cloudy(x * 20, y * 20 + seed)
      return paint([206 * shade, 176 * shade, 214 * shade], [238 * shade, 70 * shade, 104 * shade], thread(x, y))
    },
  }
}

// He plans birthdays with his whole hand, and he was having a jam sandwich.
export function makeString(seed, size) {
  const random = randomFrom(seed * 37 + 11)
  const between = (a, b) => a + random() * (b - a)
  const { width, height } = size
  const hands = [[0.2, 0.3], [0.52, 0.66], [0.83, 0.34]].map(([x, y]) => ({ x: x * width + between(-0.06, 0.06), y: y * height + between(-0.05, 0.05), turn: between(-0.5, 0.5) }))
  // A palm and four very big fingers.
  const print = (x, y) => hands.reduce((most, { x: hx, y: hy, turn }) => {
    const [dx, dy] = [(x - hx) * Math.cos(turn) + (y - hy) * Math.sin(turn), (y - hy) * Math.cos(turn) - (x - hx) * Math.sin(turn)]
    const palm = 1 - smooth(0.13, 0.16, Math.hypot(dx, dy * 1.1))
    const fingers = [-0.13, -0.045, 0.045, 0.13].reduce((best, fx, i) => Math.max(best, 1 - smooth(0.032, 0.046, toSegment(dx, dy, [fx * 0.8, -0.14], [fx * 1.25, -0.29 - (i % 3 ? 0.05 : 0)]))), 0)
    const thumb = 1 - smooth(0.034, 0.048, toSegment(dx, dy, [0.13, 0.02], [0.24, -0.08]))
    return Math.max(most, palm, fingers, thumb)
  }, 0)
  const runs = hands.flatMap(({ x, y }) => [-0.07, 0.05].map((side) => [x + side, y + 0.08, y + between(0.28, 0.45)]))
  const drip = (x, y) => runs.reduce((most, [at, from, to]) => (y < from || y > Math.min(height - 0.03, to) ? most : Math.max(most, 1 - smooth(0.012, 0.026, Math.abs(x - at)))), 0)
  const red = (x, y) => Math.max(print(x, y), drip(x, y))
  return {
    sticky: (x, y) => red(x, y) > 0.5,
    dirt: (x, y) => Math.max(soft(x, y, size, seed, 0.06) * (0.32 + 0.3 * cloudy(x * 4 + seed, y * 4)), red(x, y) * 1.9),
    color(x, y) {
      const shade = 0.86 + 0.24 * cloudy(x * 14, y * 14 + seed)
      return paint([176 * shade, 166 * shade, 178 * shade], [222 * shade, 34 * shade, 74 * shade], smooth(0.2, 0.6, red(x, y)))
    },
  }
}

// The gingerbread man, as seen from above. x, y from his belly. Below zero is inside.
const gingerbread = (x, y) => Math.min(
  Math.hypot(x, y + 0.46) - 0.23, toSegment(x, y, [0, -0.15], [0, 0.2]) - 0.21,
  toSegment(x, y, [-0.1, -0.12], [-0.5, -0.24]) - 0.105, toSegment(x, y, [0.1, -0.12], [0.46, 0.05]) - 0.105,
  toSegment(x, y, [-0.09, 0.2], [-0.26, 0.62]) - 0.12, toSegment(x, y, [0.09, 0.2], [0.3, 0.58]) - 0.12,
)
// It's raspberry. He tripped over a raisin.
export function makeJam(seed, size) {
  const random = randomFrom(seed * 53 + 7)
  const between = (a, b) => a + random() * (b - a)
  const { width, height } = size
  const turn = between(-0.5, 0.5)
  const local = (x, y) => [(x - width / 2) * Math.cos(turn) + (y - height / 2) * Math.sin(turn), (y - height / 2) * Math.cos(turn) - (x - width / 2) * Math.sin(turn)]
  const icing = (x, y) => 1 - smooth(0.022, 0.042, Math.abs(gingerbread(...local(x, y)) - 0.05))
  const pools = blobs([
    { x: width * 0.5 + 0.55, y: height * 0.5 + 0.1, radius: 0.34, wobble: 1 }, { x: width * 0.24, y: height * 0.74, radius: 0.27, wobble: 3 },
    ...Array.from({ length: 24 }, () => ({ x: between(0.12, width - 0.12), y: between(0.12, height - 0.12), radius: between(0.04, 0.13), wobble: between(0, 6) })),
  ])
  // He skidded a bit.
  const skid = (x, y) => [0, 1].reduce((most, i) => Math.max(most, (1 - smooth(0.05, 0.085, toSegment(x, y, [width * 0.08, height * (0.16 + i * 0.1)], [width * 0.44, height * (0.3 + i * 0.09)]))) * (0.6 + 0.4 * cloudy(x * 12, y * 12))), 0)
  const red = (x, y) => Math.max(pools(x, y), skid(x, y)) * (1 - 0.95 * (gingerbread(...local(x, y)) < 0.03 ? 1 : 0))
  return {
    sticky: () => false,
    dirt: (x, y) => Math.max(soft(x, y, size, seed) * (0.18 + 0.2 * cloudy(x * 4 + seed, y * 4)), icing(x, y), red(x, y) * 1.6),
    color(x, y) {
      const shade = 0.84 + 0.28 * cloudy(x * 12, y * 12 + seed)
      return paint(paint([216 * shade, 176 * shade, 150 * shade], [216 * shade, 28 * shade, 70 * shade], smooth(0.15, 0.5, red(x, y))), [255, 253, 246], icing(x, y))
    },
  }
}

// He sneezed while he was whisking.
export function makeBatter(seed, size) {
  const random = randomFrom(seed * 67 + 19)
  const between = (a, b) => a + random() * (b - a)
  const { width, height } = size
  const [cx, cy] = [width * between(0.36, 0.6), height * 0.42]
  const rays = Array.from({ length: 15 }, (_, i) => {
    const a = (i / 15) * 6.283 + between(-0.12, 0.12)
    return Array.from({ length: 5 }, (__, n) => ({ x: cx + Math.cos(a) * (0.18 + n * 0.2) * 1.3, y: cy + Math.sin(a) * (0.12 + n * 0.12), radius: 0.085 - n * 0.013, wobble: i + n }))
  }).flat().filter(({ x, y }) => x > 0.05 && y > 0.05 && x < width - 0.05 && y < height - 0.05)
  const batter = blobs([{ x: cx, y: cy, radius: 0.2, wobble: 2 }, ...rays])
  const runs = Array.from({ length: 7 }, () => [cx + between(-0.5, 0.5), cy, between(0.24, 0.52), between(0.016, 0.03)])
  const running = (x, y) => runs.reduce((most, [at, from, long, wide]) => (y < from || y > Math.min(height - 0.04, from + long) ? most : Math.max(most, 1 - smooth(wide * 0.6, wide * 1.2, Math.abs(x - at)))), 0)
  const jam = blobs(Array.from({ length: 9 }, () => ({ x: between(0.1, width - 0.1), y: between(0.1, height - 0.1), radius: between(0.035, 0.075), wobble: between(0, 6) })))
  const thick = (x, y) => Math.max(batter(x, y), running(x, y) * 0.8, jam(x, y))
  return {
    sticky: (x, y) => thick(x, y) > 0.5,
    dirt: (x, y) => Math.max(soft(x, y, size, seed, 0.08) * (0.22 + 0.24 * cloudy(x * 5 + seed, y * 5)), thick(x, y) * 1.9),
    color(x, y) {
      const shade = 0.9 + 0.16 * cloudy(x * 12, y * 12 + seed)
      return paint(paint([196 * shade, 178 * shade, 150 * shade], [240 * shade, 204 * shade, 128 * shade], smooth(0.2, 0.55, batter(x, y) + running(x, y))), [214 * shade, 40 * shade, 80 * shade], smooth(0.3, 0.6, jam(x, y)))
    },
  }
}

// It wasn't Keith. Keith says so himself.
export function makeNibbles(seed, size) {
  const random = randomFrom(seed * 89 + 5)
  const { width, height } = size
  const crumbs = []
  const drop = (kind, x, y) => x > 0.05 && y > 0.05 && x < width - 0.05 && y < height - 0.05 && crumbs.push({ kind, x, y, turn: random() * 6.28, size: 0.7 + random() * 0.6, hue: Math.floor(random() * 5) })
  // The closer to the bed, the more there are.
  for (let i = 0; i < 230; i++) drop(i % 8 === 3 ? 'bat' : i % 17 === 5 ? 'sock' : 'crumb', random() ** 1.7 * width, random() * height)
  const inWriting = scratched(centered(['NOT ME', 'HI', 'SORRY'][seed % 3], width, height * 0.42, 0.34, random), 0.04)
  // Something big and soft came out, had a look, and went back under.
  const paws = Array.from({ length: 7 }, (_, i) => [0.2 + i * 0.27, height * (0.22 + 0.06 * (i % 2)) + i * 0.03])
  const paw = (x, y) => paws.reduce((most, [px, py]) => Math.max(most, 1 - smooth(0.075, 0.1, distance(x - px, y - py)), ...[-1, 0, 1].map((n) => 1 - smooth(0.022, 0.036, distance(x - px - 0.1, y - py - n * 0.06)))), 0)
  return {
    crumbs,
    sticky: () => false,
    dirt: (x, y) => soft(x, y, size, seed, 0.1) * Math.max((0.24 + 0.3 * cloudy(x * 4 + seed, y * 4) + 0.3 * (1 - x / width)) * (1 - 0.92 * inWriting(x, y)), paw(x, y) * 0.95),
    color(x, y) {
      const shade = 0.86 + 0.24 * cloudy(x * 18, y * 18 + seed)
      return paint([206 * shade, 158 * shade, 104 * shade], [118 * shade, 84 * shade, 150 * shade], paw(x, y))
    },
  }
}
export const makeLace = (seed, size) => makeWebs(seed + 9, size)

// Four hours of rock and roll, straight out of his hair. grew: and one hour at twelve.
export function makeSuds(seed, size, grew) {
  const random = randomFrom(seed * 101 + 13)
  const between = (a, b) => a + random() * (b - a)
  const { width, height } = size
  const [cx, cy] = [width * 0.5, height * 0.46]
  const arms = grew ? 7 : 5
  // It flew off in curls, because he went around and around.
  const curl = (x, y) => {
    const [dx, dy] = [(x - cx) / 1.15, y - cy]
    const far = Math.hypot(dx, dy)
    const wave = Math.cos(Math.atan2(dy, dx) * arms - far * 7.5 + seed)
    return smooth(0.35, 0.9, wave) * smooth(0.05, 0.25, far)
  }
  const drops = blobs(Array.from({ length: grew ? 46 : 28 }, () => ({ x: between(0.1, width - 0.1), y: between(0.1, height - 0.1), radius: between(0.04, 0.11), wobble: between(0, 6) })))
  const boots = [-0.24, 0.24].map((side) => [cx, cy + side])
  const stood = (x, y) => boots.reduce((most, [bx, by]) => Math.max(most, 1 - smooth(0.12, 0.17, Math.hypot((x - bx) * 0.62, y - by))), 0)
  return {
    sticky: () => false,
    dirt: (x, y) => soft(x, y, size, seed) * Math.max(0.2 + 0.24 * cloudy(x * 4 + seed, y * 4), curl(x, y) * 0.95, drops(x, y) * 1.4) * (1 - 0.97 * stood(x, y)),
    color(x, y) {
      const shade = 0.9 + 0.16 * cloudy(x * 14, y * 14 + seed)
      const wet = smooth(0.2, 0.7, Math.max(curl(x, y), drops(x, y)))
      return paint([150 * shade, 140 * shade, 190 * shade], paint([255, 214, 236], [206, 232, 255], cloudy(x * 3, y * 3 + seed)), wet)
    },
  }
}
// And the rest hit the drummer.
export function makeBill(seed, size, grew) {
  const random = randomFrom(seed * 113 + 29)
  const between = (a, b) => a + random() * (b - a)
  const { width, height } = size
  const hits = Array.from({ length: grew ? 9 : 6 }, (_, i) => ({ x: width * ((i + 0.5) / (grew ? 9 : 6)) + between(-0.07, 0.07), y: height * between(0.16, 0.6), radius: between(0.1, 0.17), wobble: between(0, 6) }))
  const foam = blobs([...hits, ...Array.from({ length: 22 }, () => ({ x: between(0.06, width - 0.06), y: between(0.06, height - 0.1), radius: between(0.02, 0.06), wobble: between(0, 6) }))])
  const runs = hits.map(({ x, y }) => [x, y, between(0.3, 0.7), between(0.018, 0.034)])
  const running = (x, y) => runs.reduce((most, [at, from, long, wide]) => (y < from || y > Math.min(height - 0.04, from + long) ? most : Math.max(most, 1 - smooth(wide * 0.6, wide * 1.2, Math.abs(x - at - 0.01 * Math.sin(y * 12))))), 0)
  const wet = (x, y) => Math.max(foam(x, y), running(x, y) * 0.85)
  return {
    sticky: (x, y) => wet(x, y) > 0.5,
    dirt: (x, y) => Math.max(soft(x, y, size, seed, 0.06) * (0.24 + 0.28 * cloudy(x * 4 + seed, y * 4)), wet(x, y) * 1.9),
    color(x, y) {
      const shade = 0.92 + 0.12 * cloudy(x * 13, y * 13 + seed)
      return paint([168 * shade, 156 * shade, 200 * shade], [255 * shade, 226 * shade, 242 * shade], smooth(0.2, 0.55, wet(x, y)))
    },
  }
}

export const ENCORE = 'the noise room' // the one that gets louder by itself
const [EAST, WEST, NORTH] = [Math.PI / 2, -Math.PI / 2, Math.PI] // which way a wall looks
const size = ({ width, height }) => ({ width, height })
const floor = (cabin, { x, z }, up = 0.012) => [x, CABINS_IN[cabin].floor + up, z]
const wall = (cabin, { x, y, z }) => [x, CABINS_IN[cabin].floor + y, z]

// See herproblems.js for what everything means.
export const TREE_PROBLEMS = [
  {
    id: 'the knitting room', room: 'den', pays: 45, again: 15,
    words: 'Fluff in the knitting room',
    tasks: [{ id: 'fluff', words: 'Vacuum the fluff off Carpet Diem' }, { id: 'string', words: 'Wipe the red hands off the birthday board' }],
    patches: [
      {
        id: 'fluff', who: DIEM, at: floor('den', RUG, 0.035), faces: 'up', size: size(RUG), mess: 'crumbs', fine: 75, make: makeFluff,
        next: 'Wool, thread and buttons, all over the rug in the <b>knitting room</b>. Press <kbd>3</kbd> and vacuum',
      },
      {
        id: 'string', who: CORKY, at: wall('den', BOARD), faces: EAST, size: size(BOARD), mess: 'dust', up: 0.8, fine: 120, make: makeString,
        next: 'Red hands on a board with red string. It is JAM. <kbd>2</kbd> to spray them, then <kbd>1</kbd> to wipe',
      },
    ],
    pick: '...The knitting room. ...I started eleven things. ...I finished a sneeze.',
    picks: [
      '...I dropped a stitch. ...I dropped all of them.',
      '...I planned a party for the baker. ...With jam. ...The jam planned ME.',
      '...The rug is a sheep again.',
    ],
    solved: ['...The rug has a face. ...I mean a pattern. ...I mean I am very happy.', 'pay', '...Forty-five dollars. ...They are in a sock. ...Keep the sock.'],
  },
  {
    id: 'the tree kitchen', room: 'kitchen', pays: 45, again: 15,
    words: 'A gingerbread man fell in the kitchen',
    tasks: [{ id: 'jam', words: 'Hose the gingerbread man off the floor' }, { id: 'tiles', words: 'Wipe the sneeze off the kitchen wall' }],
    patches: [
      {
        id: 'jam', who: LINO, at: floor('kitchen', JAM), faces: 'up', size: size(JAM), mess: 'grime', fine: 50, make: makeJam,
        next: 'Red puddles, and somebody drew around him. It is RASPBERRY. Climb up to the <b>kitchen</b>, press <kbd>5</kbd> and hose the floor',
      },
      {
        id: 'tiles', who: VERSA, at: wall('kitchen', TILES), faces: NORTH, size: size(TILES), mess: 'dust', up: 0.9, fine: 120, make: makeBatter,
        next: 'He sneezed while he was whisking. <kbd>2</kbd> to spray the wall behind the counter, then <kbd>1</kbd> to wipe',
      },
    ],
    pick: '...The kitchen. ...It looks bad. ...It is only JAM. ...He was made of ginger. ...I made him another one.',
    picks: [
      '...Another one fell. ...I told him about the raisins. ...He has raisins for EYES.',
      '...I sneezed. ...I was holding the whisk. ...The whisk was on.',
      '...The owl was here. ...She took notes. ...Please hurry.',
    ],
    solved: ['...No more red. ...I can have people over. ...I have to find people.', 'pay', '...Forty-five dollars. ...There is a little icing on it. ...You can eat that part.'],
  },
  {
    id: 'under the bed', room: 'bedroom', pays: 45, again: 15,
    words: 'Something under the bed is eating',
    tasks: [{ id: 'nibbles', words: 'Vacuum up what the monster dropped' }, { id: 'lace', words: 'Dust the cobwebs over the bed' }],
    patches: [
      {
        id: 'nibbles', who: KEITH, at: floor('bedroom', CRUMBS), faces: 'up', size: size(CRUMBS), mess: 'crumbs', fine: 75, make: makeNibbles,
        next: 'Cookie bats, and paw prints that go UNDER the bed. Climb up to the <b>bedroom</b>, press <kbd>3</kbd> and vacuum. Say hello to Keith',
      },
      {
        id: 'lace', who: LACEY, at: wall('bedroom', LACE), faces: 'down', size: size(LACE), mess: 'cobwebs', up: 2.8, fine: 60, make: makeLace,
        next: 'Look up, over the bed. Press <kbd>4</kbd> and dust the ceiling. He drew something up there',
      },
    ],
    pick: '...There is a monster under my bed. ...That is fine. ...He is EATING under my bed. ...That is not fine.',
    picks: [
      '...Keith had a midnight snack. ...He had it at midnight. ...And at one. ...And at two.',
      '...Lacey made the canopy bigger. ...I sat up. ...I wore it all day.',
      '...I heard crunching. ...I was so scared. ...Then I heard "excuse me".',
    ],
    solved: ['...Keith washed his paws. ...Keith said grace. ...I am so proud of him.', 'pay', '...Forty-five dollars. ...Forty from me. ...Five from Keith. ...That one is a button.'],
  },
  {
    id: ENCORE, room: 'stage', pays: 45, again: 15,
    words: 'He can not stop banging his head',
    tasks: [
      {
        id: 'encore', words: 'Pull all FOUR plugs, one in every cabin',
        before: 'He wants to try the amplifier, all the way up in the <b>noise room</b>. Follow the arrow and climb up',
        next: 'His head will not STOP! Ampthony has <b>four plugs, one in every cabin</b>. Follow the arrow, look at a plug and press <kbd>E</kbd>',
        legend: '<b style="color:#ffb52e">The glowing plugs</b>: one in every cabin. Pull them all.',
      },
      { id: 'suds', words: 'Hose the shampoo off the stage' },
      { id: 'bill', words: 'Wipe the foam off Bill Poster' },
    ],
    emergency: { task: 'encore', starts: 0.5, grows: 80, gossip: 'encore' },
    patches: [
      {
        id: 'suds', after: 'encore', who: FLO, at: floor('stage', SUDS), faces: 'up', size: size(SUDS), mess: 'grime', fine: 50, make: makeSuds,
        next: 'All of that came out of his HAIR. Climb up to the <b>noise room</b>, press <kbd>5</kbd> and hose the stage',
      },
      {
        id: 'bill', after: 'encore', who: BILL_P, at: wall('stage', POSTER), faces: WEST, size: size(POSTER), mess: 'dust', up: 0.8, fine: 120, make: makeBill,
        next: 'And the rest hit the poster. <kbd>2</kbd> to spray the foam, then <kbd>1</kbd> to wipe',
      },
    ],
    pick: '...I want to play a lullaby tonight. ...For Keith. ...I plugged it in. ...In all four rooms. ...To be SURE.',
    picks: [
      '...I turned it down this time. ...I turned the wrong knob. ...I have not switched it on yet.',
      '...It is only a triangle. ...What could a triangle DO.',
      '...I will play it once more. ...Softly. ...I said that last time too.',
    ],
    solved: ['...My head stopped. ...The room did not. ...The room will stop in a minute.', 'pay', '...Forty-five dollars. ...I would nod. ...I am never going to nod again.'],
    // If it got as loud as it gets. It pays the same.
    solvedLate: ['...It went to TWELVE. ...There is no twelve. ...I saw it. ...It is purple.', 'pay', '...Forty-five dollars. ...Please say it back slowly. ...My ears went home.'],
  },
]
