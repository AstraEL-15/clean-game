// Everything that goes wrong behind the four doors of the temple. Plain data, no rules.
// How it looks is in septictrouble.js.
import { BATH, GARDEN, KITCHEN, TOWER } from './templehouse.js'
import { BATRICK, EARL, GLASSANDRA, ISABELL, JASMINE, SANDRA, TILDA, WALTER } from './templeroomlines.js'
import { blobs, cloudy, distance, randomFrom, scratched, smooth, writeInDust } from './messes.js'
import { makeWebs } from './templemess.js'

const paint = (color, over, amount) => (amount ? color.map((c, i) => c + (over[i] - c) * amount) : color)
const soft = (x, y, { width, height }, seed, wide = 0.14) => smooth(0, wide, Math.min(x, y, width - x, height - y) + (cloudy(x * 4, y * 4 + seed) - 0.6) * 0.24)
const centered = (text, width, top, size, random) => writeInDust(text, (width - text.length * size * 0.86) / 2 + size * 0.08, top, size, random)

// Autumn, and somebody who thought raked sand was a notebook.
export function makeLeaves(seed, size) {
  const random = randomFrom(seed * 13 + 5)
  const { width, height } = size
  const text = ['HI SAND', 'I SAT HERE', 'NOT ZEN'][seed % 3]
  const big = Math.min(0.5, (width - 0.5) / (text.length * 0.86))
  const inWriting = scratched(centered(text, width, height * 0.36, big, random), 0.045)
  // A pair of sandals, going around and around, thinking.
  const steps = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * 6.283
    const out = i % 2 ? 0.84 : 0.72
    return { x: width / 2 + Math.cos(a) * width * 0.5 * out, y: height / 2 + Math.sin(a) * height * 0.5 * out, turn: a }
  })
  const feet = (x, y) => steps.reduce((most, { x: cx, y: cy, turn }) => {
    const [dx, dy] = [x - cx, y - cy]
    const long = dx * -Math.sin(turn) + dy * Math.cos(turn)
    const wide = dx * Math.cos(turn) + dy * Math.sin(turn)
    return Math.max(most, 1 - smooth(0.7, 1, Math.hypot(long / 0.15, wide / 0.062)))
  }, 0)
  const crumbs = Array.from({ length: 190 }, (_, i) => ({
    kind: ['leaf', 'petal', 'leaf', 'twig', 'leaf', 'petal', 'acorn'][i % 7], x: 0.05 + random() * (width - 0.1), y: 0.05 + random() * (height - 0.1), turn: random() * 6.28, size: 0.7 + random() * 0.6, hue: Math.floor(random() * 5),
  }))
  return {
    crumbs,
    sticky: () => false,
    dirt: (x, y) => soft(x, y, size, seed, 0.1) * Math.max((0.34 + 0.34 * cloudy(x * 3 + seed, y * 3)) * (1 - 0.9 * inWriting(x, y)), feet(x, y) * 0.95),
    color(x, y) {
      const shade = 0.84 + 0.24 * cloudy(x * 14, y * 14 + seed)
      return paint([176 * shade, 136 * shade, 84 * shade], [132 * shade, 92 * shade, 58 * shade], feet(x, y))
    },
  }
}

// It isn't moss, it's a beard. There's a mustache, too.
export function makeMoss(seed, size) {
  const random = randomFrom(seed * 43 + 9)
  const { width, height } = size
  const [cx, cy] = [width / 2, height * 0.34]
  const curls = Array.from({ length: 24 }, (_, i) => {
    const a = 0.15 + (i / 23) * (Math.PI - 0.3)
    const far = 0.62 + random() * 0.3
    return { x: cx + Math.cos(a) * far * 1.35, y: cy + 0.1 + Math.sin(a) * far, radius: 0.16 + random() * 0.1, wobble: random() * 6 }
  })
  const whiskers = [-1, 1].flatMap((side) => Array.from({ length: 6 }, (_, i) => ({ x: cx + side * (0.12 + i * 0.13), y: cy + 0.06 + Math.sin(i * 0.75) * 0.07, radius: 0.13 - i * 0.012, wobble: i })))
  const beard = blobs([...curls, ...whiskers])
  const patches = blobs(Array.from({ length: 12 }, (_, i) => ({ x: ((i * 0.381) % 1) * width, y: ((i * 0.618) % 1) * height, radius: 0.18 + random() * 0.2, wobble: random() * 6 })))
  const eyes = (x, y) => Math.max(...[-1, 1].map((side) => 1 - smooth(0.09, 0.12, distance(x - cx - side * 0.26, y - cy + 0.24))))
  return {
    sticky: () => false,
    dirt: (x, y) => soft(x, y, size, seed, 0.12) * Math.max((0.3 + 0.36 * cloudy(x * 3.2 + seed, y * 3.2)) * (1 - 0.85 * eyes(x, y)), patches(x, y) * 0.7 * (1 - eyes(x, y)), beard(x, y) * 1.7),
    color(x, y) {
      const shade = 0.76 + 0.44 * cloudy(x * 18, y * 18 + seed)
      return paint([136 * shade, 176 * shade, 86 * shade], [58 * shade, 128 * shade, 62 * shade], smooth(0.1, 0.5, beard(x, y)))
    },
  }
}

// Whatever Glass-andra saw this morning, and all the soap that ever dried on her.
const FORTUNES = [['YOU WILL', 'WIPE THIS'], ['I SEE', 'A SHOE'], ['NOT NOW', 'I AM FOG']]
export function makeSteam(seed, size) {
  const random = randomFrom(seed * 61 + 3)
  const { width, height } = size
  const lines = FORTUNES[seed % FORTUNES.length]
  const big = Math.min(0.26, (width - 0.3) / (Math.max(...lines.map((text) => text.length)) * 0.86))
  const inWriting = scratched(lines.flatMap((text, i) => centered(text, width, height * (0.24 + i * 0.27), big, random)), 0.024)
  const scum = blobs([...Array.from({ length: 15 }, (_, i) => ({ x: (i + 0.5) * (width / 15), y: height - 0.07 - random() * 0.12, radius: 0.1 + random() * 0.05, wobble: random() * 6 })), ...Array.from({ length: 5 }, (_, i) => ({ x: i % 2 ? 0.12 : width - 0.12, y: 0.2 + i * 0.22, radius: 0.1, wobble: i }))])
  return {
    sticky: (x, y) => scum(x, y) > 0.4,
    dirt: (x, y) => Math.max((0.5 + 0.3 * cloudy(x * 3 + seed, y * 3)) * (1 - 0.95 * inWriting(x, y)), scum(x, y) * 2.1),
    color(x, y) {
      const shade = 0.94 + 0.08 * cloudy(x * 9, y * 9 + seed)
      return paint([214 * shade, 232 * shade, 238 * shade], [246 * shade, 226 * shade, 176 * shade], smooth(0.24, 0.46, scum(x, y)))
    },
  }
}

// One bath bomb. It said "relaxing" on the box.
export function makeFizz(seed, size) {
  const random = randomFrom(seed * 71 + 13)
  const { width, height } = size
  const middle = [width * (0.42 + random() * 0.16), height * (0.42 + random() * 0.16)]
  const splats = blobs(Array.from({ length: 18 }, (_, i) => {
    const a = i * 2.4
    const far = 0.35 + (i / 18) * 1.05
    return { x: middle[0] + Math.cos(a) * far, y: middle[1] + Math.sin(a) * far * 0.8, radius: 0.1 + random() * 0.15, wobble: random() * 6 }
  }))
  const colors = [[255, 132, 184], [132, 206, 255], [255, 214, 96], [178, 136, 255]]
  return {
    middle,
    sticky: () => false,
    dirt(x, y) {
      const far = distance(x - middle[0], y - middle[1])
      const ring = 0.5 + 0.5 * Math.sin(far * 15 + cloudy(x * 3, y * 3 + seed) * 2)
      return soft(x, y, size, seed) * Math.max(0.34 + 0.4 * ring + 0.2 * cloudy(x * 7, y * 7 + seed), splats(x, y) * 1.5, 1.5 * (1 - smooth(0.12, 0.3, far)))
    },
    color(x, y) {
      const far = distance(x - middle[0], y - middle[1])
      const at = far * 2.4 + cloudy(x * 2, y * 2 + seed) * 1.2
      const [one, two] = [colors[Math.floor(at) % 4], colors[(Math.floor(at) + 1) % 4]]
      return paint(one, two, smooth(0.35, 0.65, at % 1)).map((c) => c * (0.92 + 0.12 * cloudy(x * 16, y * 16)))
    },
  }
}

// They watch their movies upside down, and they never find out where the popcorn went.
export function makePopcorn(seed, size) {
  const random = randomFrom(seed * 83 + 7)
  const { width, height } = size
  const crumbs = []
  const drop = (kind, x, y) => x > 0.05 && y > 0.05 && x < width - 0.05 && y < height - 0.05 && crumbs.push({ kind, x, y, turn: random() * 6.28, size: 0.75 + random() * 0.55, hue: Math.floor(random() * 5) })
  // Three seats, three piles.
  const piles = [[0.24, 0.32], [0.74, 0.28], [0.52, 0.76]].map(([x, y]) => [x * width, y * height])
  for (let i = 0; i < 170; i++) {
    const [px, py] = piles[i % 3]
    const [a, far] = [random() * 6.283, random() ** 0.6 * 0.62]
    drop(i % 9 === 4 ? 'ticket' : i % 13 === 6 ? 'glasses' : 'pop', px + Math.cos(a) * far, py + Math.sin(a) * far)
  }
  for (let i = 0; i < 60; i++) drop('pop', random() * width, random() * height)
  const heaps = (x, y) => piles.reduce((most, [px, py]) => Math.max(most, 1 - smooth(0.2, 0.75, distance(x - px, y - py))), 0)
  return {
    crumbs,
    sticky: () => false,
    dirt: (x, y) => soft(x, y, size, seed, 0.1) * (0.26 + 0.26 * cloudy(x * 4 + seed, y * 4) + 0.42 * heaps(x, y)),
    color(x, y) {
      const shade = 0.88 + 0.2 * cloudy(x * 16, y * 16 + seed)
      return [238 * shade, 204 * shade, 128 * shade]
    },
  }
}

// The best seats in the house. You can see where everybody hangs.
export function makeBalcony(seed, size) {
  const { width, height } = size
  const webs = makeWebs(seed + 5, size)
  const bats = [[0.25, 0.5], [0.5, 0.42], [0.76, 0.52]].map(([x, y]) => [x * width, y * height])
  const shape = (x, y) => bats.reduce((most, [bx, by]) => {
    const [dx, dy] = [Math.abs(x - bx), y - by]
    const body = 1 - smooth(0.1, 0.13, Math.hypot(dx, dy * 0.8))
    const wing = dx < 0.42 ? 1 - smooth(0.02, 0.05, Math.abs(dy + 0.05 - dx * 0.12) - 0.15 * (1 - dx / 0.42) * (0.75 + 0.25 * Math.cos(dx * 34))) : 0
    return Math.max(most, body, wing)
  }, 0)
  return { ...webs, dirt: (x, y) => webs.dirt(x, y) * (1 - 0.92 * shape(x, y)) }
}

// Dinner for eleven. grew: and that was the big one.
export function makeRice(seed, size, grew) {
  const random = randomFrom(seed * 97 + 21)
  const { width, height } = size
  const [cx, cy] = [width * 0.5, height * 0.46]
  const crumbs = []
  const drop = (kind, x, y) => x > 0.04 && y > 0.04 && x < width - 0.04 && y < height - 0.04 && crumbs.push({ kind, x, y, turn: random() * 6.28, size: 0.8 + random() * 0.5, hue: Math.floor(random() * 5) })
  const count = grew ? 330 : 230
  // It came down in rings, one for every hic.
  for (let i = 0; i < count; i++) {
    const ring = 0.22 + (i % 4) * 0.27 + (random() - 0.5) * 0.09
    const a = random() * 6.283
    drop(i % 12 === 5 ? 'pea' : i % 23 === 9 ? 'carrot' : 'rice', cx + Math.cos(a) * ring * 1.25, cy + Math.sin(a) * ring)
  }
  const inWriting = grew ? scratched(centered('HIC', width, height * 0.3, 0.78, random), 0.07) : () => 0
  return {
    crumbs,
    sticky: () => false,
    dirt(x, y) {
      const far = Math.hypot((x - cx) / 1.25, y - cy)
      const rings = 0.5 + 0.5 * Math.cos(((far - 0.22) / 0.27) * 6.283)
      return soft(x, y, size, seed) * (0.3 + 0.36 * rings + (grew ? 0.3 : 0.14) * cloudy(x * 5 + seed, y * 5)) * (1 - 0.94 * inWriting(x, y))
    },
    color(x, y) {
      const shade = 0.9 + 0.14 * cloudy(x * 20, y * 20 + seed)
      return [248 * shade, 240 * shade, 214 * shade]
    },
  }
}

// He was rather a good flight, actually.
export function makeTea(seed, size, grew) {
  const random = randomFrom(seed * 59 + 31)
  const between = (a, b) => a + random() * (b - a)
  const { width, height } = size
  const hits = Array.from({ length: grew ? 5 : 3 }, (_, i) => ({ x: width * ((i + 0.5) / (grew ? 5 : 3)) + between(-0.08, 0.08), y: height * between(0.2, 0.36), radius: between(0.2, 0.28), wobble: between(0, 6) }))
  const drops = Array.from({ length: grew ? 34 : 20 }, () => ({ x: between(0.08, width - 0.08), y: between(0.08, height - 0.1), radius: between(0.03, 0.07), wobble: between(0, 6) }))
  const runs = hits.flatMap(({ x, y, radius }) => [-0.6, -0.1, 0.45].map((side) => ({ x: x + side * radius, from: y, to: Math.min(height - 0.06, y + between(0.35, 0.95)), wide: between(0.018, 0.034) })))
  const splash = blobs([...hits, ...drops])
  const running = (x, y) => runs.reduce((most, { x: at, from, to, wide }) => (y < from || y > to + wide * 2 ? most : Math.max(most, 1 - smooth(wide * 0.6, y > to - 0.05 ? wide * 1.7 : wide, distance(x - at - 0.012 * Math.sin(y * 10 + at * 7), Math.max(0, y - to))))), 0)
  // Some of it was still in the cup.
  const rings = hits.map(({ x, y }) => [x + between(-0.3, 0.3), Math.min(height - 0.2, y + 0.42)])
  const ring = (x, y) => rings.reduce((most, [rx, ry]) => Math.max(most, 1 - smooth(0.012, 0.026, Math.abs(distance(x - rx, y - ry) - 0.11))), 0)
  const honey = (x, y) => Math.max(splash(x, y), running(x, y) * 0.8)
  return {
    sticky: (x, y) => honey(x, y) > 0.5,
    dirt: (x, y) => Math.max(soft(x, y, size, seed) * (0.2 + 0.26 * cloudy(x * 4 + seed, y * 4)), ring(x, y) * 0.85, honey(x, y) * 2),
    color(x, y) {
      const shade = 0.86 + 0.26 * cloudy(x * 11, y * 11 + seed)
      return paint([206 * shade, 164 * shade, 112 * shade], [168 * shade, 92 * shade, 34 * shade], smooth(0.15, 0.6, Math.max(honey(x, y), ring(x, y) * 0.6)))
    },
  }
}

export const HICCUPS = 'the holy kitchen' // the one that gets worse by itself
const flat = ({ x, z }, up = 0.012) => [x, up, z]
const size = ({ width, height }) => ({ width, height })

// See herproblems.js for what everything means.
export const SEPTIC_PROBLEMS = [
  {
    id: 'the zen garden', room: 'garden', pays: 40, again: 15,
    words: 'The garden is not zen anymore',
    tasks: [{ id: 'leaves', words: 'Vacuum the leaves off Sandra Dune' }, { id: 'moss', words: "Hose off Walter Wall's beard" }],
    patches: [
      {
        id: 'leaves', who: SANDRA, at: flat(GARDEN.sand, 0.03), faces: 'up', size: size(GARDEN.sand), mess: 'crumbs', fine: 70, make: makeLeaves,
        next: 'Leaves and sandal prints, all over her raked sand. Press <kbd>3</kbd> and vacuum. Look what happens to the sand behind you',
      },
      {
        id: 'moss', who: WALTER, at: [GARDEN.moss.x, GARDEN.moss.y, GARDEN.maxZ - 0.012], faces: Math.PI, size: size(GARDEN.moss), mess: 'grime', up: 0.5, fine: 50, make: makeMoss,
        next: 'The garden wall has grown a BEARD. Press <kbd>5</kbd> and give him a shave with the power washer',
      },
    ],
    pick: 'My garden, child. It used to be so CALM. Now there are sandals in the sand, and the wall has a mustache.',
    picks: [
      'Somebody has been THINKING in my garden again, dear. In CIRCLES.',
      'It is autumn in there, child. It is always autumn, when nobody is looking.',
      'Walter has grown it BACK. He says it is a "look". It is a HABITAT.',
    ],
    solved: ['Listen to that, dear. Nothing. The most expensive sound in the WORLD.', 'pay', 'Forty dollars. I raked them flat for you.'],
  },
  {
    id: 'the bath house', room: 'bath', pays: 40, again: 15,
    words: 'A bath bomb went off',
    tasks: [{ id: 'steam', words: 'Wipe the fog off Glass-andra' }, { id: 'fizz', words: 'Hose the bath bomb off the floor' }],
    patches: [
      {
        id: 'steam', who: GLASSANDRA, at: [BATH.mirror.x, BATH.mirror.y, BATH.minZ + 0.075], faces: 0, size: size(BATH.mirror), mess: 'dust', up: 0.8, fine: 120, make: makeSteam,
        next: 'The mirror can see the future, but only when it is CLEAN. <kbd>2</kbd> to spray the soap scum around the edge, then <kbd>1</kbd> to wipe',
      },
      {
        id: 'fizz', who: TILDA, at: flat(BATH.fizz), faces: 'up', size: size(BATH.fizz), mess: 'grime', fine: 45, make: makeFizz,
        next: 'Bath bomb, everywhere. In four colors. Press <kbd>5</kbd> and hose it off the tiles',
      },
    ],
    pick: 'I only wanted a BATH, child. It said "relaxing" on the box. It did not say it was a BOMB.',
    picks: [
      'I tried the lavender one, dear. It went off like a very soft CANNON.',
      'Glass-andra saw it coming. She says it every time. She says it AFTERWARDS.',
      'The floor is pink, child. And it is still going "fssss" at me.',
    ],
    solved: ['I can see myself again! And my halo! And... goodness. Is that my LID?', 'pay', 'Forty dollars, dear. They smell of lavender. EVERYTHING smells of lavender.'],
  },
  {
    id: HICCUPS, room: 'kitchen', pays: 40, again: 15,
    words: 'She has the holy hiccups',
    tasks: [
      {
        id: 'hics', words: "Scare away Auntie Septic's hiccups",
        before: 'She is cooking, and she just tasted the VERY hot sauce. Follow the arrow to the kitchen',
        next: 'Holy hiccups! Only a good FRIGHT helps. Sneak up <b>BEHIND</b> her, without running, and press <kbd>E</kbd> to go BOO',
        legend: '<b style="color:#ffb52e">Auntie Septic</b>: from behind, in the kitchen. BOO!',
      },
      { id: 'rice', words: 'Vacuum up dinner for eleven' },
      { id: 'tea', words: 'Wipe Earl Drips off the wall' },
    ],
    emergency: { task: 'hics', starts: 0.6, grows: 75, gossip: 'hiccups' },
    patches: [
      {
        id: 'rice', after: 'hics', who: JASMINE, at: flat(KITCHEN.rice), faces: 'up', size: size(KITCHEN.rice), mess: 'crumbs', fine: 80, make: makeRice,
        next: 'It went up, and then it came down. Press <kbd>3</kbd> and vacuum up the rice',
      },
      {
        id: 'tea', after: 'hics', who: EARL, at: [KITCHEN.minX + 0.012, KITCHEN.tea.y, KITCHEN.tea.z], faces: Math.PI / 2, size: size(KITCHEN.tea), mess: 'dust', up: 0.8, fine: 110, make: makeTea,
        next: 'That was her tea. With honey. <kbd>2</kbd> to spray it, then <kbd>1</kbd> to wipe',
      },
    ],
    pick: 'I am making dinner, dear. For eleven. I have a new sauce. It has a little SKULL on it. Is that not CUTE?',
    picks: [
      'I am going to taste the sauce again, child. Only a drop. What could POSSIBLY.',
      'The little skull on the bottle is SMILING, dear. I think he likes me.',
      'Dinner for eleven, dear. Last time, it ended up on the CEILING. They said it was delicious.',
    ],
    solved: ['Not one hic, child. Shh. ...Not one. Oh, the PEACE. I threw the sauce away. The bin has the hiccups now.', 'pay', 'Forty dollars. And never do that AGAIN, dear. Unless I hic.'],
    // If they got as bad as they get. It pays the same.
    solvedLate: ['I moved a TEMPLE today, dear. With my LID. Do not tell the builders.', 'pay', 'Forty dollars, child. Catch. I am still a little... UP here.'],
  },
  {
    id: 'the bell tower', room: 'tower', pays: 40, again: 15,
    words: 'Bats in the bell tower',
    tasks: [{ id: 'popcorn', words: "Vacuum up the bats' popcorn" }, { id: 'balcony', words: 'Dust the top of the tower. Ring the gong first' }],
    patches: [
      {
        id: 'popcorn', who: BATRICK, at: flat(TOWER.popcorn), faces: 'up', size: size(TOWER.popcorn), mess: 'crumbs', fine: 75, make: makePopcorn,
        next: 'The bats dropped their popcorn. They always do. Press <kbd>3</kbd> and vacuum it up',
      },
      {
        id: 'balcony', who: ISABELL, at: [TOWER.webs.x, TOWER.webs.y, TOWER.webs.z], faces: 'down', size: size(TOWER.webs), mess: 'cobwebs', up: 3.9, fine: 60, make: makeBalcony,
        next: 'Cobwebs, all the way at the top. Ring <b>Gong-rad</b> in the hall, hop up the three clouds, and dust with <kbd>4</kbd>',
      },
    ],
    pick: 'I have bats in my bell tower, child. ...That is not a saying. They have TICKETS.',
    picks: [
      'It was a double feature last night, dear. I have never heard so many things CRUNCH.',
      'Isabell has not swung since Tuesday. She is ashamed of her CEILING.',
      'The bats asked me to be quiet, child. In my OWN tower.',
    ],
    solved: ['BONNNG. Oh, listen to her. She has been holding that IN.', 'pay', 'Forty dollars, dear. The bats chipped in. That one is a TICKET.'],
  },
]
