// Everything else that is wrong at Ms. Germaphobe's, once her living room is done. Plain data, no rules.
// A new problem means a new entry here, and how it looks in hertrouble.js.
import { BEDROOM, GARAGE, UPSTAIRS } from './herhouse.js'
import { CARLOTTA, MIRRORBELLE, ROLANDA } from './herlines.js'
import { LAUNDRY_FLOOD } from './flood.js'
import { KITCHEN_FIRE } from './kitchenfire.js'
import { POOL_TROUBLE } from './pooltrouble.js'
import { across, blobs, cloudy, distance, randomFrom, scratched, smooth, writeInDust } from './messes.js'

// The bunnies made of dust. They have a mayor.
export const HAREOLD = {
  name: 'Mayor Hareold',
  pitch: 480,
  whileCleaning: [
    { at: 0.02, text: 'EVICTION?! We have lived under this bed for NINE YEARS! There is a LIBRARY down there!' },
    { at: 0.3, text: 'Evacuate the school! Women, children and FLUFF first!' },
    { at: 0.5, text: 'They had a SCHOOL?! Under my BED?! What did they LEARN?!', who: 'her' },
    { at: 0.75, text: 'Tell my children I love them! All four HUNDRED!' },
    { at: 1, text: 'Very well! We move to the lint trap! It has better schools anyway!' },
  ],
  waiting: ['Welcome to Underbed! Population: hang on, let me count again.', 'We were two on Monday. TWO.', 'She sleeps up there. We throw parties down here. Quiet ones. With socks on.'],
  vacuumed: ['The SKY is EATING us!'],
  wiped: ['You cannot WIPE a government!'],
  sprayed: ['RAIN! Indoors! We are WET fluff now! That is just FELT!'],
  dusted: ['A giant feather! Is that you, grandma?'],
  poked: ['Unhand the mayor!'],
}

// Dust, everywhere they hopped. Whoever wrote in it was being considerate.
function makeUnderbed(seed, size) {
  const random = randomFrom(seed * 19 + 3)
  const { width, height } = size
  const inWriting = scratched(writeInDust('SHHH', width / 2 - 0.75, height - 0.72, 0.44, random), 0.035)
  const critters = []
  for (let i = 0; i < 60 && critters.length < 7; i++) {
    const [x, y] = [0.4 + random() * (width - 0.8), 0.35 + random() * (height - 0.9)]
    if (critters.every((other) => distance(x - other.x, y - other.y) > 0.55)) critters.push({ x, y, size: 0.85 + random() * 0.4, hue: critters.length, mayor: !critters.length })
  }
  const crumbs = []
  while (crumbs.length < 190) {
    const [x, y] = [random() * width, random() * height]
    if (across(size, x, y) < 0.95) crumbs.push({ kind: ['fluff', 'fluff', 'carrot', 'raisin'][crumbs.length % 4], x, y, turn: random() * 6.28, size: 0.7 + random() * 0.7, hue: Math.floor(random() * 5) })
  }
  return {
    critters, crumbs,
    sticky: () => false,
    dirt(x, y) {
      const edge = across(size, x, y) + (cloudy(x * 2.2 + seed, y * 2.2) - 0.5) * 0.34
      if (edge > 1) return 0
      return smooth(1, 0.8, edge) * (0.4 + 0.42 * cloudy(x * 4 + seed, y * 4) + 0.14 * cloudy(x * 21, y * 21)) * (1 - 0.95 * inWriting(x, y))
    },
    color(x, y) {
      const shade = 0.86 + 0.24 * cloudy(x * 9, y * 9 + seed)
      return [186 * shade, 168 * shade, 204 * shade]
    },
  }
}

// One big pad and three toes, all the way up the wall.
function pawPrints(from, to, steps, size) {
  const [dx, dy] = [(to[0] - from[0]) / steps, (to[1] - from[1]) / steps]
  const long = Math.hypot(dx, dy)
  const [ux, uy] = [dx / long, dy / long]
  return Array.from({ length: steps }, (_, i) => {
    const side = (i % 2 ? 1 : -1) * size * 1.5
    const [x, y] = [from[0] + dx * (i + 0.5) - uy * side, from[1] + dy * (i + 0.5) + ux * side]
    const toe = (along, out) => ({ x: x + (ux * along - uy * out) * size, y: y + (uy * along + ux * out) * size, radius: size * 0.5, wobble: i })
    return [{ x, y, radius: size, wobble: i * 2 }, toe(1.55, 0), toe(1.25, 0.85), toe(1.25, -0.85)]
  }).flat()
}
function makePrints(seed, { width, height }) {
  const random = randomFrom(seed * 7 + 23)
  const letters = writeInDust('WE MULTIPLY', 0.13, 0.36, 0.2, random)
  const inWriting = scratched(letters, 0.027)
  const prints = [...pawPrints([0.15, height - 0.08], [width * 0.52, 0.72], 5, 0.055), ...pawPrints([width - 0.12, height - 0.1], [width * 0.66, 0.68], 4, 0.062), ...pawPrints([width * 0.52, height - 0.05], [width * 0.6, 0.78], 3, 0.046)]
  const inPrints = blobs(prints)
  const jammy = (x, y) => (y > 0.3 && y < 0.62 ? inWriting(x, y) : 0) > 0.45 || inPrints(x, y) > 0.34
  return {
    critters: [],
    sticky: jammy,
    dirt(x, y) {
      const edge = Math.min(x, y, width - x, height - y) + (cloudy(x * 4, y * 4 + seed) - 0.62) * 0.34
      const film = smooth(0, 0.14, edge) * (0.3 + 0.26 * cloudy(x * 6 + seed, y * 6))
      return jammy(x, y) ? 1.9 : film
    },
    color(x, y) {
      const shade = 0.88 + 0.2 * cloudy(x * 12, y * 12 + seed)
      if (inWriting(x, y) > 0.25 || inPrints(x, y) > 0.22) return [255 * shade, 128 * shade, 24 * shade]
      return [190 * shade, 172 * shade, 205 * shade]
    },
  }
}

// Two muddy tracks that should not be here, because she has zero miles.
function makeSkids(seed, size) {
  const random = randomFrom(seed * 23 + 9)
  const { width, height } = size
  const bend = (x) => 0.12 * Math.sin((x / width) * 5 + 0.6)
  const inWriting = scratched(writeInDust('OOPS', width - 1.12, height / 2 - 0.13, 0.26, random), 0.026)
  const crumbs = []
  while (crumbs.length < 210) {
    const [x, y] = [0.08 + random() * (width - 0.16), 0.07 + random() * (height - 0.14)]
    crumbs.push({ kind: ['clod', 'leaf', 'gravel', 'clod', 'shell', 'leaf'][crumbs.length % 6], x, y, turn: random() * 6.28, size: 0.7 + random() * 0.7, hue: Math.floor(random() * 5) })
  }
  const track = (x, y) => {
    const near = Math.min(Math.abs(y - (height * 0.27 + bend(x))), Math.abs(y - (height * 0.73 + bend(x))))
    if (near > 0.13) return 0
    const tread = Math.sin((x + near * 0.9) * 62) > -0.35 ? 1 : 0.42
    return smooth(0.13, 0.1, near) * tread
  }
  return {
    critters: [], crumbs,
    sticky: () => false,
    dirt(x, y) {
      const edge = Math.min(x, y, width - x, height - y) + (cloudy(x * 4, y * 4 + seed) - 0.6) * 0.26
      const film = smooth(0, 0.12, edge) * (0.24 + 0.36 * cloudy(x * 3.4 + seed, y * 3.4) + 0.1 * cloudy(x * 20, y * 20))
      return Math.max(film, smooth(0, 0.05, Math.min(x, width - x)) * track(x, y) * 0.94) * (1 - 0.95 * inWriting(x, y))
    },
    color(x, y) {
      const shade = 0.8 + 0.34 * cloudy(x * 10, y * 10 + seed)
      const wet = track(x, y)
      return [(176 - 58 * wet) * shade, (124 - 48 * wet) * shade, (78 - 36 * wet) * shade]
    },
  }
}
// Everything she hit on the way to the beach.
function makeSplats(seed, { width, height }) {
  const random = randomFrom(seed * 29 + 5)
  const between = (a, b) => a + random() * (b - a)
  const inWriting = scratched(writeInDust('WASH ME', width / 2 - 0.72, 0.12, 0.24, random), 0.026)
  const mud = blobs([
    ...Array.from({ length: 5 }, (_, i) => ({ x: ((i + 0.5) / 5) * width + between(-0.1, 0.1), y: height - between(0.1, 0.2), radius: between(0.1, 0.15), wobble: random() * 6 })),
    { x: 0.16, y: 0.24, radius: 0.09, wobble: 2 }, { x: width - 0.17, y: 0.3, radius: 0.1, wobble: 4 },
  ])
  const [GREEN, YELLOW, PURPLE] = [0x49a812, 0xe0a800, 0x8a35c9]
  return {
    // Bugs from the windshield. They say it was their right of way.
    critters: [[0.2, 0.26, GREEN], [0.55, height - 0.2, PURPLE], [1.1, height - 0.18, YELLOW], [width - 0.5, height - 0.22, GREEN], [width - 0.18, 0.3, PURPLE]].map(([x, y, color]) => ({ x, y, color, size: between(0.9, 1.3) })),
    sticky: (x, y) => mud(x, y) > 0.34,
    dirt(x, y) {
      const edge = Math.min(x, y, width - x, height - y) + (cloudy(x * 5, y * 5 + seed) - 0.62) * 0.26
      const film = smooth(0, 0.1, edge) * (0.44 + 0.34 * cloudy(x * 5 + seed, y * 5) + 0.1 * cloudy(x * 24, y * 24))
      return Math.max(film * (1 - 0.95 * inWriting(x, y)), mud(x, y) * 2.4)
    },
    color(x, y) {
      const shade = 0.82 + 0.32 * cloudy(x * 13, y * 13 + seed)
      const wet = smooth(0.2, 0.4, mud(x, y))
      return [(182 - 74 * wet) * shade, (134 - 64 * wet) * shade, (88 - 50 * wet) * shade]
    },
  }
}

// Mirrorbelle and Carlotta have something to say about the state of things, too.
const WITNESS = {
  ...MIRRORBELLE,
  whileCleaning: [
    { at: 0.02, text: 'They did this at NIGHT. I saw everything. I am a mirror. I can not look away.' },
    { at: 0.5, text: 'That is carrot JAM. I hope. Let us all hope.' },
    { at: 1, text: 'Finally! I can reflect on something else!' },
  ],
  waiting: ['There are PAW PRINTS on the wall next to me. Upward ones. Explain THAT.'],
  sprayed: ['Yes! Rinse the evidence!'],
  stuck: ['It is dried on. It has been drying since the BALLET.'],
  vacuumed: ['You can not vacuum a wall. I have reflected on it.'],
}
const RUNAWAY = {
  ...CARLOTTA,
  whileCleaning: [
    { at: 0.02, text: 'Okay! OKAY! I went to the BEACH! ONE time! At NIGHT!' },
    { at: 0.35, text: 'You WHAT?! There is SAND at the beach! It is MADE of sand!', who: 'her' },
    { at: 0.65, text: 'I saw the OCEAN! It is just a very big puddle that WAVES at you!' },
    { at: 1, text: 'Zero miles! That is my story! I am sticking to it. Well. Not anymore.' },
  ],
  waiting: ['This? This is a TAN.', 'I was here all night. Ask anyone. Do NOT ask the garage door.'],
  stuck: ['That mud is a SOUVENIR! It needs SPRAY!'],
  vacuumed: ['That tickles my hubcaps! Try it on the floor!'],
}
const ACCOMPLICE = {
  ...ROLANDA,
  whileCleaning: [
    { at: 0.02, text: 'I saw nothing. I was rolled up at the time.' },
    { at: 0.5, text: 'She came home at FOUR. With SEAWEED on. She was SINGING.' },
    { at: 1, text: 'No tracks, no crime. I open. I close. I do not ask.' },
  ],
  waiting: ['Tracks? What tracks? Oh. THOSE tracks.'],
}

// tasks: what to do, in order. next, legend: what to tell Clean about it, if it isn't a patch. before: the same, while nothing has gone wrong yet.
// spot: where to go, if the middle of the room isn't good enough.
// patches: where the mess is. room: whose floor or wall. at: its middle. faces: 'up' for floors, or which way a wall looks (0 is south).
// mess: which tool it needs. make: what it looks like. next: what to tell Clean about it.
// emergency: how fast it grows by itself, and what the town says about it afterwards. after: that patch is only there once this task is done.
// pick: what she says when he picks it. solved: what she says when it's over.
// again: what it pays when it happens another time. picks: what she says on the phone then.
export const HER_PROBLEMS = [
  {
    id: 'her bedroom', room: 'bedroom', pays: 25, again: 15,
    words: 'Something is living under the bed',
    tasks: [{ id: 'bunnies', words: 'Evict the dust bunnies' }, { id: 'prints', words: 'Wipe off the paw prints' }],
    patches: [
      {
        id: 'bunnies', who: HAREOLD, at: [0.1, UPSTAIRS + 0.027, 1.02], faces: 'up', size: { width: 3.9, height: 2.5 }, mess: 'crumbs', fine: 80, make: makeUnderbed,
        next: 'Dust bunnies! Press <kbd>3</kbd> and vacuum them up. They hop, so hurry after them',
      },
      {
        id: 'prints', who: WITNESS, at: [BEDROOM.maxX - 0.012, UPSTAIRS + 1.25, 1.52], faces: -Math.PI / 2, size: { width: 2, height: 1.3 }, mess: 'dust', up: 0.6, fine: 110, make: makePrints,
        next: 'Carrot jam, all over the wall! Press <kbd>2</kbd> to spray it, then <kbd>1</kbd> to wipe',
      },
    ],
    pick: 'I looked UNDER the bed. For the first time in NINE YEARS. They have a MAYOR.',
    picks: [
      'They are BACK! Under the bed! There is a new mayor. He won by TWO HOPS.',
      'I can hear HOPPING. Under me. In RHYTHM. I think they have a DANCE SCHOOL.',
      'They sent me a LETTER. From under my own BED. They would like a second bathroom.',
    ],
    solved: ['I looked under the bed again. This time, nothing looked back.', 'pay', 'Twenty-five dollars. Tonight I sleep IN the bed. ...ON the bed. ...NEAR the bed.'],
  },
  {
    id: 'her garage', room: 'garage', pays: 25, again: 15,
    words: 'Carlotta has sand in her wheels',
    tasks: [{ id: 'splats', words: 'Wash the mud off Carlotta' }, { id: 'skids', words: 'Vacuum up her tire tracks' }],
    patches: [
      {
        id: 'splats', who: RUNAWAY, at: [GARAGE.car.x, 0.72, GARAGE.car.z + 0.87], faces: 0, size: { width: 2.2, height: 0.9 }, mess: 'dust', up: 0.3, fine: 120, make: makeSplats,
        next: 'Poor Carlotta is caked in mud! Press <kbd>2</kbd> to spray it, then <kbd>1</kbd> to wipe',
      },
      {
        id: 'skids', who: ACCOMPLICE, at: [1, 0.012, -3.6], faces: 'up', size: { width: 3.8, height: 1.26 }, mess: 'crumbs', fine: 90, make: makeSkids,
        next: 'Mud, leaves and SAND, all over the garage floor. Press <kbd>3</kbd> and vacuum it up',
      },
    ],
    pick: 'Carlotta has ZERO miles. So WHY is there a LEAF on her? Go to the garage. Ask her where she was.',
    picks: [
      'Carlotta is MUDDY. Again. There is a TICKET on her windshield. For DANCING.',
      'She has zero miles and a SUNBURN. Go and ask her. She will not look at me.',
      'There is a SHELL in the garage. It is not mine. It is singing her NAME.',
    ],
    solved: ['Zero miles. ZERO. We will never speak of the beach.', 'pay', 'Twenty-five dollars. And hide her keys.'],
  },
  LAUNDRY_FLOOD,
  KITCHEN_FIRE,
  POOL_TROUBLE,
]
