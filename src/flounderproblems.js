// Everything that goes wrong inside Mr. Floorunder's house. Plain data, no rules.
// How it looks is in floundertrouble.js.
import { AL_DENTE, ALGIE, FOAM_ALONE, MANTA, MINNIE, NOTES, SANDY, WALLY } from './aquariumlines.js'
import { BATHROOM, BEDROOM, HIGH, KITCHEN } from './aquariumhouse.js'
import { across, blobs, cloudy, distance, randomFrom, scratched, smooth, writeInDust } from './messes.js'

const paint = (color, over, amount) => (amount ? color.map((c, i) => c + (over[i] - c) * amount) : color)
const soft = (x, y, width, height, seed, wide = 0.14) => smooth(0, wide, Math.min(x, y, width - x, height - y) + (cloudy(x * 4, y * 4 + seed) - 0.6) * 0.24)

// One big sneeze, and then somebody tried to wipe it off with all of her arms at once.
export function makeInk(seed, { width, height }) {
  const random = randomFrom(seed * 31 + 7)
  const between = (a, b) => a + random() * (b - a)
  const middle = [width * between(0.36, 0.44), height * between(0.36, 0.44)]
  const spray = Array.from({ length: 26 }, (_, i) => {
    const angle = i * 2.4 + between(-0.3, 0.3)
    const far = 0.24 + (i / 26) * 0.95
    return { x: middle[0] + Math.cos(angle) * far * 1.15, y: middle[1] + Math.sin(angle) * far * 0.66, radius: between(0.035, 0.1) * (1.25 - far * 0.5), wobble: between(0, 6) }
  })
  const ink = blobs([{ x: middle[0], y: middle[1], radius: 0.34, wobble: between(0, 6) }, ...spray])
  // Every arm left a row of rings.
  const arms = Array.from({ length: 8 }, (_, i) => {
    const angle = 0.5 + (i / 8) * 6.283 + between(-0.2, 0.2)
    return Array.from({ length: 7 }, (_, n) => {
      const far = 0.4 + n * 0.105
      const bend = angle + n * 0.07 * (i % 2 ? 1 : -1)
      return [middle[0] + Math.cos(bend) * far * 1.2, middle[1] + Math.sin(bend) * far * 0.78, 0.05 - n * 0.0035]
    })
  }).flat()
  const suckers = (x, y) => arms.reduce((most, [cx, cy, r]) => {
    const away = distance(x - cx, y - cy)
    return away > r * 1.4 ? most : Math.max(most, 1 - smooth(0.012, 0.022, Math.abs(away - r)))
  }, 0)
  const inWriting = scratched(writeInDust('NOT ME', width - 1.02, height - 0.32, 0.2, random), 0.022)
  return {
    sticky: (x, y) => ink(x, y) > 0.34,
    dirt(x, y) {
      const film = soft(x, y, width, height, seed) * (0.24 + 0.3 * cloudy(x * 3.4 + seed, y * 3.4))
      return Math.max(film * (1 - inWriting(x, y)), suckers(x, y) * 0.9, ink(x, y) * 2.3)
    },
    color(x, y) {
      const shade = 0.8 + 0.4 * cloudy(x * 13, y * 13 + seed)
      const thin = [112 * shade, 104 * shade, 168 * shade]
      return paint(thin, [34 * shade, 22 * shade, 74 * shade], Math.max(smooth(0.16, 0.36, ink(x, y)), suckers(x, y) * 0.75))
    },
  }
}

// Sunday dinner, seen from below.
export function makeFlakes(seed, size) {
  const random = randomFrom(seed * 17 + 13)
  const { width, height } = size
  const crumbs = []
  const drop = (kind, x, y) => across(size, x, y) < 0.94 && crumbs.push({ kind, x, y, turn: random() * 6.28, size: 0.7 + random() * 0.6, hue: Math.floor(random() * 5) })
  const word = ['YUM', 'FOOD', 'LUNCH'][seed % 3].replace('D', 'O') // nobody in here can spell
  const big = 0.42
  for (const [a, b] of writeInDust(word, (width - word.length * big * 0.86) / 2 + 0.04, height / 2 - 0.2, big, random)) {
    const count = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.05))
    for (let i = 0; i < count; i++) drop('pellet', a[0] + ((b[0] - a[0]) * i) / count, a[1] + ((b[1] - a[1]) * i) / count)
  }
  for (let i = 0; i < 190; i++) drop(['flake', 'flake', 'pellet', 'flake', 'shrimp'][i % 5], random() * width, random() * height)
  return {
    crumbs,
    sticky: () => false,
    dirt: (x, y) => (across(size, x, y) > 0.985 ? 0 : 0.3 + 0.42 * cloudy(x * 4 + seed, y * 4) + 0.12 * cloudy(x * 24, y * 24)),
    color(x, y) {
      const shade = 0.86 + 0.26 * cloudy(x * 14, y * 14 + seed)
      return [226 * shade, 160 * shade, 92 * shade]
    },
  }
}

// His bed got as far as this. You can see where it turned around to look back.
export function makeSand(seed, size) {
  const random = randomFrom(seed * 11 + 19)
  const { width, height } = size
  const inWriting = scratched(writeInDust('SHHH', width / 2 - 0.78, height - 0.68, 0.42, random), 0.04)
  const crumbs = []
  while (crumbs.length < 200) {
    const [x, y] = [random() * width, random() * height]
    if (across(size, x, y) < 0.97) crumbs.push({ kind: ['grain', 'shell', 'grain', 'grain', 'star', 'grain', 'sock'][crumbs.length % 7], x, y, turn: random() * 6.28, size: 0.7 + random() * 0.7, hue: Math.floor(random() * 5) })
  }
  return {
    crumbs,
    sticky: () => false,
    dirt(x, y) {
      const edge = across(size, x, y) + (cloudy(x * 2 + seed, y * 2) - 0.5) * 0.4
      if (edge > 1) return 0
      const ripple = 0.5 + 0.5 * Math.sin((y + 0.16 * Math.sin(x * 2.4 + seed)) * 26)
      return smooth(1, 0.78, edge) * (0.46 + 0.24 * ripple + 0.26 * cloudy(x * 3, y * 3 + seed)) * (1 - 0.95 * inWriting(x, y))
    },
    color(x, y) {
      const ripple = 0.5 + 0.5 * Math.sin((y + 0.16 * Math.sin(x * 2.4 + seed)) * 26)
      const shade = 0.82 + 0.13 * ripple + 0.16 * cloudy(x * 26, y * 26)
      return [244 * shade, 206 * shade, 132 * shade]
    },
  }
}

// Remy's diary. He writes down everything he wants to remember, and then he forgets where.
const REMINDERS = [['I AM REMY', 'HELLO ME', 'NO WAY OUT'], ['REMY IS ME', 'LOOK UP', 'WHO WROTE THIS'], ['HELLO REMY', 'EAT LUNCH', 'ATE LUNCH']]
export function makeNotes(seed, { width, height }) {
  const random = randomFrom(seed * 5 + 29)
  const inks = [[214, 62, 40], [226, 120, 20], [34, 118, 132]]
  const letters = 'ACEFGHILMNOPRSTUWY '
  const rows = REMINDERS[seed % REMINDERS.length].map((text, i) => {
    const said = [...text].map((letter) => (letters.includes(letter) ? letter : ' ')).join('')
    const size = Math.min(0.3, (width - 0.3) / (said.length * 0.86))
    return { at: 0.13 + i * (height / 3.1), size, on: scratched(writeInDust(said, 0.12 + random() * Math.max(0, width - 0.3 - said.length * size * 0.86), 0.16 + i * (height / 3.1), size, random), 0.036), color: inks[i % 3] }
  })
  // The castle, from memory. He has a very short one.
  const ring = (x, y, cx, cy, r) => 1 - smooth(0.02, 0.036, Math.abs(distance(x - cx, y - cy) - r))
  const [cx, cy] = [width - 0.3, height - 0.3]
  const row = (y) => rows.findLast(({ at }) => y > at - 0.05) ?? rows[0]
  const marks = (x, y) => Math.max(row(y).on(x, y), ring(x, y, cx, cy, 0.17), ring(x, y, cx - 0.06, cy - 0.04, 0.016), ring(x, y, cx + 0.06, cy - 0.04, 0.016))
  return {
    sticky: (x, y) => marks(x, y) > 0.5,
    dirt: (x, y) => Math.max(soft(x, y, width, height, seed) * (0.2 + 0.26 * cloudy(x * 5 + seed, y * 5)), marks(x, y) * 1.7),
    color(x, y) {
      const shade = 0.88 + 0.2 * cloudy(x * 12, y * 12 + seed)
      return paint([196 * shade, 206 * shade, 176 * shade], row(y).color, smooth(0.2, 0.5, marks(x, y)))
    },
  }
}

// Soup, on its way to somewhere better.
export function makeSoup(seed, size) {
  const random = randomFrom(seed * 37 + 3)
  const { width, height } = size
  const broth = blobs(Array.from({ length: 12 }, (_, i) => ({ x: ((i * 0.381) % 1) * (width - 0.5) + 0.25, y: ((i * 0.618) % 1) * (height - 0.5) + 0.25, radius: 0.2 + random() * 0.22, wobble: random() * 6 })))
  const crumbs = []
  while (crumbs.length < 170) {
    const [x, y] = [random() * width, random() * height]
    if (across(size, x, y) < 1.02) crumbs.push({ kind: ['noodle', 'pea', 'noodle', 'carrot', 'pea', 'bean'][crumbs.length % 6], x, y, turn: random() * 6.28, size: 0.75 + random() * 0.6, hue: Math.floor(random() * 5) })
  }
  return {
    crumbs,
    sticky: () => false,
    dirt(x, y) {
      const edge = across(size, x, y) + (cloudy(x * 2.4 + seed, y * 2.4) - 0.5) * 0.4
      if (edge > 1.06) return 0
      return smooth(1.06, 0.86, edge) * Math.max(0.3 + 0.3 * cloudy(x * 3 + seed, y * 3), smooth(0.05, 0.5, broth(x, y)) * 0.95)
    },
    color(x, y) {
      const shade = 0.86 + 0.24 * cloudy(x * 9, y * 9 + seed)
      return paint([240 * shade, 172 * shade, 74 * shade], [222 * shade, 92 * shade, 40 * shade], smooth(0.1, 0.6, broth(x, y)))
    },
  }
}
// It hit the wall first, and then it ran UP.
export function makeSplash(seed, { width, height }) {
  const random = randomFrom(seed * 41 + 23)
  const between = (a, b) => a + random() * (b - a)
  const splats = Array.from({ length: 6 }, (_, i) => ({ x: ((i + 0.5) / 6) * width + between(-0.1, 0.1), y: height * between(0.55, 0.86), radius: between(0.1, 0.19), wobble: between(0, 6) }))
  const sauce = blobs(splats)
  const drips = splats.flatMap(({ x, y, radius }) => [-0.5, 0.35].map((side) => ({ x: x + side * radius, from: y, to: Math.max(0.05, y - between(0.3, 0.95)), wide: between(0.018, 0.034) })))
  const dripping = (x, y) => drips.reduce((most, { x: at, from, to, wide }) => {
    if (y > from || y < to - wide * 2) return most
    const bend = at + 0.02 * Math.sin(y * 11 + at * 9)
    const bulb = y < to + 0.05 ? wide * 1.7 : wide
    return Math.max(most, 1 - smooth(bulb * 0.6, bulb, distance(x - bend, y < to ? y - to : 0)))
  }, 0)
  const inWriting = scratched(writeInDust('OOPS', 0.12, 0.13, 0.22, random), 0.024)
  const thick = (x, y) => Math.max(sauce(x, y), dripping(x, y) * 0.8)
  return {
    sticky: (x, y) => thick(x, y) > 0.36,
    dirt: (x, y) => Math.max(soft(x, y, width, height, seed) * (0.32 + 0.32 * cloudy(x * 4 + seed, y * 4)) * (1 - 0.95 * inWriting(x, y)), thick(x, y) * 2.2),
    color(x, y) {
      const shade = 0.84 + 0.3 * cloudy(x * 12, y * 12 + seed)
      return paint([238 * shade, 186 * shade, 110 * shade], [206 * shade, 62 * shade, 28 * shade], smooth(0.18, 0.42, thick(x, y)))
    },
  }
}

// Everything that came out of him, on its way past the wall. grew: that was a lot.
export function makeFroth(seed, { width, height }, grew) {
  const random = randomFrom(seed * 47 + 5)
  const between = (a, b) => a + random() * (b - a)
  const bubbles = Array.from({ length: grew ? 62 : 40 }, () => ({ x: between(0.1, width - 0.1), y: between(0.1, height - 0.1), r: between(0.04, grew ? 0.17 : 0.12) }))
  const edges = (x, y) => bubbles.reduce((most, { x: cx, y: cy, r }) => {
    const away = distance(x - cx, y - cy)
    return away > r * 1.2 ? most : Math.max(most, away < r ? 0.45 + 0.55 * smooth(r * 0.55, r, away) : 1 - smooth(r, r * 1.2, away))
  }, 0)
  // He hit the wall himself at least once. It's a very good likeness.
  const [fx, fy, big] = [width * between(0.44, 0.56), height * 0.5, grew ? 0.44 : 0.34]
  const print = (x, y) => (1 - smooth(big * 0.9, big, Math.hypot((x - fx) / 0.9, y - fy))) * (Math.min(distance(x - fx + 0.11, y - fy + 0.1), distance(x - fx - 0.11, y - fy + 0.1)) < 0.07 ? 0.1 : 1)
  const holding = (x, y) => edges(x, y) > 0.86
  return {
    sticky: (x, y) => holding(x, y) && cloudy(x * 3 + seed, y * 3) > 0.5,
    dirt: (x, y) => Math.max(soft(x, y, width, height, seed) * (0.3 + 0.26 * cloudy(x * 4 + seed, y * 4)), edges(x, y) * (holding(x, y) && cloudy(x * 3 + seed, y * 3) > 0.5 ? 1.7 : 0.95)) * (1 - 0.94 * print(x, y)),
    color(x, y) {
      const shade = 0.94 + 0.08 * cloudy(x * 10, y * 10 + seed)
      return paint([190 * shade, 232 * shade, 244 * shade], [255, 255, 255], smooth(0.4, 0.95, edges(x, y)))
    },
  }
}
// All that air. Algie had never felt so good.
export function makeMeadow(seed, size, grew) {
  const random = randomFrom(seed * 53 + 17)
  const { width, height } = size
  const tufts = blobs(Array.from({ length: grew ? 22 : 13 }, (_, i) => ({ x: ((i * 0.381) % 1) * (width - 0.4) + 0.2, y: ((i * 0.618) % 1) * (height - 0.4) + 0.2, radius: 0.18 + random() * 0.24, wobble: random() * 6 })))
  const inWriting = scratched(writeInDust(grew ? 'MINE MINE' : 'MINE', grew ? 0.3 : width / 2 - 0.66, height * 0.42, grew ? 0.27 : 0.42, random), grew ? 0.034 : 0.045)
  const crumbs = Array.from({ length: grew ? 60 : 34 }, (_, i) => ({ kind: i % 4 ? 'frond' : 'bloom', x: 0.1 + random() * (width - 0.2), y: 0.1 + random() * (height - 0.2), turn: random() * 6.28, size: 0.8 + random() * (grew ? 1 : 0.5), hue: Math.floor(random() * 4) }))
  return {
    crumbs,
    sticky: () => false,
    dirt(x, y) {
      const edge = soft(x, y, width, height, seed, 0.2)
      return edge * Math.max((0.5 + 0.34 * cloudy(x * 2.6 + seed, y * 2.6)) * (1 - 0.9 * inWriting(x, y)), tufts(x, y) * 1.5)
    },
    color(x, y) {
      const shade = 0.8 + 0.4 * cloudy(x * 16, y * 16 + seed)
      return paint([112 * shade, 184 * shade, 78 * shade], [40 * shade, 128 * shade, 62 * shade], smooth(0.1, 0.5, tufts(x, y)))
    },
  }
}

// See herproblems.js for what everything means. faces: 'down' is a ceiling.
export const FLOUNDER_PROBLEMS = [
  {
    id: 'his parlor', room: 'parlor', pays: 35, again: 15,
    words: 'Somebody sneezed on the wall',
    tasks: [{ id: 'ink', words: 'Wipe off the ink. ALL eight arms of it' }, { id: 'flakes', words: "Vacuum Sunday's dinner off Manta" }],
    patches: [
      {
        id: 'ink', who: WALLY, at: [0.62, 1.75, 0.012], faces: 0, size: { width: 2.2, height: 1.5 }, mess: 'dust', up: 1, fine: 110, make: makeInk,
        next: 'Octopus ink! Press <kbd>2</kbd> and spray it all over. Down here, the soap does the scrubbing by ITSELF. Then <kbd>1</kbd> for what is left',
      },
      {
        id: 'flakes', who: MANTA, at: [-1.5, 0.03, 3.35], faces: 'up', size: { width: 2.8, height: 1.9 }, mess: 'crumbs', fine: 80, make: makeFlakes,
        next: 'Fish flakes, all over the rug. Press <kbd>3</kbd> and vacuum. Hold on: down here, the vacuum pulls YOU along too',
      },
    ],
    pick: 'Somebody SNEEZED on my wall. In INK. There are eight handprints. I have eight SUSPECTS, and all of them are HER.',
    picks: [
      'She sneezed AGAIN. The wall is NAVY now. I am too scared to hand her a TISSUE.',
      'More INK! She says it is a "mural". It is a mural of a SNEEZE.',
      'I had one clean wall. I was PROUD of it. I told PEOPLE. And then: ah... ah...',
    ],
    solved: ['A clean wall. And a clean RUG. ...No offense, Manta.', 'pay', 'Thirty-five dollars. I am going to buy her a HANDKERCHIEF. EIGHT of them.'],
  },
  {
    id: 'his bedroom', room: 'bedroom', pays: 35, again: 15,
    words: 'The bed got out',
    tasks: [{ id: 'sand', words: 'Vacuum up the bed' }, { id: 'notes', words: "Wipe Remy's notes off the wall" }],
    patches: [
      {
        id: 'sand', who: SANDY, at: [-0.85, 0.014, -1.95], faces: 'up', size: { width: 2.7, height: 2.1 }, mess: 'crumbs', fine: 80, make: makeSand,
        next: 'His bed got out, and it is ALL over the floor. Press <kbd>3</kbd> and vacuum it up. When the vacuum is full, <b>Enid Mone</b> in the parlor eats anything',
      },
      {
        id: 'notes', who: NOTES, at: [BEDROOM.minX + 0.012, 1.75, -1.75], faces: Math.PI / 2, size: { width: 2.2, height: 1.5 }, mess: 'dust', up: 1, fine: 110, make: makeNotes,
        next: 'Remy writes himself notes. On the WALL. Press <kbd>2</kbd> to spray them, let the soap work, then <kbd>1</kbd> to wipe',
      },
    ],
    pick: 'I woke up on the FLOOR. Which is normal. But my BED was not there. It is in the HALLWAY. We do not HAVE a hallway.',
    picks: [
      'My bed went for a walk AGAIN. It left a DENT and a NOTE. The note was from REMY.',
      'I went to bed and there was only MATTRESS. The rest is EVERYWHERE ELSE.',
      'There are TOYS in my bed. There is a BUCKET. Somebody has been having a HOLIDAY in it.',
    ],
    solved: ['It is all back in ONE place. I am going to lie under it and not MOVE.', 'pay', 'Thirty-five dollars. There may be some sand in it. There is sand in EVERYTHING.'],
  },
  {
    id: 'his kitchen', room: 'kitchen', pays: 35, again: 15,
    words: 'The soup got away',
    tasks: [{ id: 'soup', words: 'Vacuum the soup off the CEILING' }, { id: 'splash', words: 'Wipe down the wall it hit first' }],
    patches: [
      {
        id: 'soup', who: MINNIE, at: [6, HIGH - 0.014, 2.6], faces: 'down', size: { width: 2.4, height: 1.8 }, mess: 'crumbs', up: 1, fine: 80, make: makeSoup,
        next: 'The soup is on the CEILING. Of course it is. Press <kbd>3</kbd>, look up, and swim! <kbd>Space</kbd> also takes you up',
      },
      {
        id: 'splash', who: AL_DENTE, at: [6.3, 1.6, KITCHEN.maxZ - 0.012], faces: Math.PI, size: { width: 2, height: 1.35 }, mess: 'dust', up: 1, fine: 110, make: makeSplash,
        next: 'It hit the wall on its way up. Press <kbd>2</kbd> to spray the sauce, then <kbd>1</kbd> to wipe',
      },
    ],
    pick: 'Octavia made SOUP. In a BOWL. Under WATER. It is on the ceiling now. It is waving.',
    picks: [
      'She made it AGAIN. I said "put a LID on it". She put the lid on the TABLE.',
      'There is a noodle on my ceiling. He LOOKED at me. He knows my NAME.',
      'Lunch went UP. Again. I waited underneath with my mouth open for an HOUR.',
    ],
    solved: ['No soup on the ceiling! I had to eat a SANDWICH. It was VERY wet.', 'pay', 'Thirty-five dollars. She says there will be STEW on Thursday. HELP.'],
  },
  {
    id: 'his bathroom', room: 'bathroom', pays: 35, again: 15,
    words: 'There is a leak in the bathroom',
    tasks: [
      {
        id: 'puff', words: 'Let the air out of Mr. Floorunder',
        before: 'Something in the bathroom is going PSSSSSS. He has gone to have a look at it. Follow the arrow',
        next: 'He plugged the leak with HIMSELF, and now he is filling up! Press <kbd>E</kbd> to pull him off',
        legend: '<b style="color:#ffb52e">Mr. Floorunder</b>: the round one, in the bathroom.',
      },
      { id: 'froth', words: 'Wipe the froth off the wall' },
      { id: 'meadow', words: 'Hose Algie off the floor' },
    ],
    emergency: { task: 'puff', starts: 0.16, grows: 85, gossip: 'balloon' },
    patches: [
      {
        id: 'froth', after: 'puff', who: FOAM_ALONE, at: [3.8, 1.6, BATHROOM.minZ + 0.012], faces: 0, size: { width: 2.1, height: 1.4 }, mess: 'dust', up: 1, fine: 100, make: makeFroth,
        next: 'That was a LOT of air, and it left froth all over the wall. <kbd>2</kbd> to spray, then <kbd>1</kbd> to wipe',
      },
      {
        id: 'meadow', after: 'puff', who: ALGIE, at: [3.7, 0.014, -2.2], faces: 'up', size: { width: 2.8, height: 2.3 }, mess: 'grime', fine: 45, make: makeMeadow,
        next: 'All that air made the algae GROW. Press <kbd>5</kbd> and hose it off the floor. Careful: down here, the water pushes you BACK',
      },
    ],
    pick: 'There is a noise in the bathroom. It goes PSSSSSS. I am going to go and lie on it. That usually HELPS.',
    picks: [
      'It is hissing AGAIN. I do not want to get round. But I am the only flat thing we HAVE.',
      'Bubba has a hole in him. I have a plan. The plan is ME. It is the same plan as LAST time.',
      'PSSSSS. Do you hear that? That is the sound of me getting BIGGER. I am going IN.',
    ],
    solved: ['The leak is fixed. I used GUM. I should have started with the gum.', 'pay', 'Thirty-five dollars. I kept it FLAT. One of us HAD to be.'],
    // If he got as big as he gets. It pays the same.
    solvedLate: ['I was a BALL today. A bird tried to sit on me. I let him. It was NICE.', 'pay', 'Thirty-five dollars. I am still a bit round at the BACK. I did not know I HAD a back.'],
  },
]
