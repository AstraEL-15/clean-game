// What's in the test room: the mess on the desk and everybody's lines. Plain data and small drawings, no rules.

// Finger-writing letters, drawn as strokes in a 1 x 1 box (y points down).
const LETTERS = {
  A: [[[0, 1], [0.5, 0], [1, 1]], [[0.2, 0.62], [0.8, 0.62]]],
  C: [[[1, 0.15], [0.6, 0], [0.15, 0.2], [0, 0.5], [0.15, 0.85], [0.6, 1], [1, 0.85]]],
  E: [[[1, 0], [0, 0], [0, 1], [1, 1]], [[0, 0.5], [0.8, 0.5]]],
  G: [[[1, 0.15], [0.6, 0], [0.15, 0.2], [0, 0.5], [0.15, 0.85], [0.6, 1], [1, 0.85], [1, 0.55], [0.6, 0.55]]],
  H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.5], [1, 0.5]]],
  I: [[[0.5, 0], [0.5, 1]]],
  L: [[[0, 0], [0, 1], [1, 1]]],
  N: [[[0, 1], [0, 0], [1, 1], [1, 0]]],
  O: [[[0.5, 0], [0.1, 0.2], [0, 0.5], [0.1, 0.8], [0.5, 1], [0.9, 0.8], [1, 0.5], [0.9, 0.2], [0.5, 0]]],
  R: [[[0, 1], [0, 0], [0.7, 0], [1, 0.25], [0.7, 0.5], [0, 0.5]], [[0.5, 0.5], [1, 1]]],
  S: [[[1, 0.12], [0.5, 0], [0.05, 0.22], [0.5, 0.5], [0.95, 0.76], [0.5, 1], [0, 0.88]]],
  T: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]],
  W: [[[0, 0], [0.25, 1], [0.5, 0.35], [0.75, 1], [1, 0]]],
}

// Cleaner got here first and left his opinion in the dust.
const INSULTS = ['NICE RAG', 'TOO SLOW', 'HA HA HA', 'OH NO LOL']

export const DESK = { width: 1.9, height: 0.9 }
export const RUG = { width: 2.9, height: 1.9 }
export const CEILING = { width: 5.4, height: 4.75, up: 2.75 }

function randomFrom(seed) {
  let state = (seed * 2654435761) >>> 0 || 1
  return () => {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return ((state >>> 0) % 100000) / 100000
  }
}

const smooth = (a, b, t) => {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return k * k * (3 - 2 * k)
}

const speckle = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}

function cloudy(x, y) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = smooth(0, 1, x - ix)
  const fy = smooth(0, 1, y - iy)
  const top = speckle(ix, iy) * (1 - fx) + speckle(ix + 1, iy) * fx
  const low = speckle(ix, iy + 1) * (1 - fx) + speckle(ix + 1, iy + 1) * fx
  return top * (1 - fy) + low * fy
}

function toSegment(x, y, [ax, ay], [bx, by]) {
  const dx = bx - ax
  const dy = by - ay
  const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(x - ax - dx * t, y - ay - dy * t)
}

function writeInDust(text, left, top, size, random) {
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

// A fresh mess for the desk. The same seed always makes the same mess.
const distance = (x, y) => Math.sqrt(x * x + y * y) // much quicker than Math.hypot, and this runs for every speck of dirt

export function makeMess(seed) {
  const random = randomFrom(seed + 11)
  const between = (a, b) => a + random() * (b - a)
  const insult = INSULTS[seed % INSULTS.length]
  const size = 0.19
  const left = (DESK.width - insult.length * size * 0.86) / 2 + 0.02
  const writing = writeInDust(insult, left, 0.3, size, random)

  // Cleaner's signature: a smug little face.
  const face = [left + insult.length * size * 0.86 - 0.02, 0.66]
  const smirk = [
    [[face[0] - 0.05, face[1] + 0.02], [face[0] - 0.01, face[1] + 0.045]],
    [[face[0] - 0.01, face[1] + 0.045], [face[0] + 0.055, face[1] + 0.0]],
    [[face[0] - 0.04, face[1] - 0.035], [face[0] - 0.015, face[1] - 0.035]],
    [[face[0] + 0.02, face[1] - 0.035], [face[0] + 0.045, face[1] - 0.035]],
  ]
  const scratches = [...writing, ...smirk]

  const blob = (x, y, radius) => ({ x, y, radius, wobble: between(0, 6) })
  const slime = [blob(between(0.18, 0.4), between(0.64, 0.74), 0.13), blob(between(0.5, 0.62), 0.77, 0.06)]
  const jam = [blob(between(1.5, 1.7), between(0.13, 0.2), 0.1)]
  for (let i = 0; i < 5; i++) jam.push(blob(jam[0].x + between(-0.24, 0.16), jam[0].y + between(-0.08, 0.16), between(0.014, 0.035)))
  const rings = [{ x: between(0.24, 0.4), y: 0.17, radius: 0.085 }, { x: between(0.95, 1.2), y: 0.74, radius: 0.085 }]

  const inBlob = (list, x, y) =>
    list.reduce((most, b) => {
      const away = distance(x - b.x, y - b.y)
      if (away > b.radius * 1.28) return most // the longest any blob reaches
      const angle = Math.atan2(y - b.y, x - b.x)
      const reach = b.radius * (1 + 0.18 * Math.sin(angle * 3 + b.wobble) + 0.1 * Math.sin(angle * 5 - b.wobble))
      return Math.max(most, 1 - smooth(reach * 0.45, reach, away))
    }, 0)
  const inRing = (x, y) =>
    rings.reduce((most, r) => Math.max(most, 1 - smooth(0.006, 0.016, Math.abs(distance(x - r.x, y - r.y) - r.radius))), 0)
  const EDGE = 0.024 // half the width of a finger stroke
  const boxes = scratches.map(([a, b]) => [Math.min(a[0], b[0]) - EDGE, Math.max(a[0], b[0]) + EDGE, Math.min(a[1], b[1]) - EDGE, Math.max(a[1], b[1]) + EDGE])
  const inWriting = (x, y) => {
    let nearest = 1
    for (let i = 0; i < boxes.length; i++) {
      const [minX, maxX, minY, maxY] = boxes[i]
      if (x > minX && x < maxX && y > minY && y < maxY) nearest = Math.min(nearest, toSegment(x, y, scratches[i][0], scratches[i][1]))
    }
    return 1 - smooth(0.012, EDGE, nearest)
  }

  // Germs live where it's sticky.
  const germ = (home, reach, color) => {
    const angle = between(0, 6.28)
    return { x: home.x + Math.cos(angle) * home.radius * reach, y: home.y + Math.sin(angle) * home.radius * reach, size: between(0.8, 1.25), color }
  }
  const GREEN = 0x3f9e12
  const RED = 0xa3123f
  const germs = [germ(slime[0], 0.1, GREEN), germ(slime[0], 0.42, GREEN), germ(slime[1], 0.1, GREEN), germ(jam[0], 0.15, RED)]

  return {
    germs,
    sticky: (x, y) => inBlob(slime, x, y) > 0.3 || inBlob(jam, x, y) > 0.36,
    dirt(x, y) {
      const dust = 0.62 + 0.34 * cloudy(x * 9 + seed, y * 9) + 0.12 * cloudy(x * 40, y * 40)
      const written = dust * (1 - 0.94 * inWriting(x, y))
      return Math.max(written, inRing(x, y) * 1.25, inBlob(jam, x, y) * 2.4, inBlob(slime, x, y) * 3)
    },
    color(x, y) {
      const shade = 0.82 + 0.3 * cloudy(x * 14, y * 14 + seed)
      let color = [140 * shade, 114 * shade, 104 * shade]
      const over = (paint, amount) => amount && (color = color.map((c, i) => c + (paint[i] - c) * amount))
      over([74, 40, 34], smooth(0.2, 0.6, inRing(x, y)))
      over([226, 38, 92], smooth(0.3, 0.42, inBlob(jam, x, y)))
      over([122, 226, 48], smooth(0.24, 0.34, inBlob(slime, x, y)))
      return color
    },
  }
}

// How far a spot is from the middle of the oval rug: 1 is the edge.
export const acrossRug = (x, y) => Math.hypot((x / RUG.width) * 2 - 1, (y / RUG.height) * 2 - 1)

// Breakfast, everywhere. Cleaner spelled something in cereal before he left.
const CEREAL = ['LOL', 'TRASH', 'LOSER', 'HA HA']
export function makeCrumbs(seed) {
  const random = randomFrom(seed * 7 + 29)
  const crumbs = []
  const drop = (kind, x, y) => acrossRug(x, y) < 0.93 && crumbs.push({ kind, x, y, turn: random() * 6.28, size: 0.8 + random() * 0.5, hue: Math.floor(random() * 5) })
  const word = CEREAL[seed % CEREAL.length]
  const size = 0.42
  const left = (RUG.width - word.length * size * 0.86) / 2 + 0.05
  for (const [a, b] of writeInDust(word, left, 0.92, size, random)) {
    const count = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.052))
    for (let i = 0; i < count; i++) drop('ring', a[0] + ((b[0] - a[0]) * i) / count, a[1] + ((b[1] - a[1]) * i) / count)
  }
  for (let i = 0; i < 95; i++) drop(['popcorn', 'crumb', 'crumb', 'ring'][i % 4], random() * RUG.width, random() * RUG.height)
  return {
    crumbs,
    dirt(x, y) {
      const across = acrossRug(x, y)
      return across > 0.985 ? 0 : 0.55 + 0.45 * cloudy(x * 5 + seed, y * 5) + 0.15 * cloudy(x * 26, y * 26)
    },
  }
}

// Cobwebs on the ceiling: two in the corners and three wherever Webster felt creative.
export function makeWebs(seed) {
  const random = randomFrom(seed * 5 + 3)
  const near = (value, spread) => value + (random() - 0.5) * spread
  const { width, height } = CEILING
  const web = (x, y, radius) => ({ x, y, radius, turn: random() * 6.28, spokes: 9 + Math.floor(random() * 3) })
  const webs = [
    web(0.12, 0.35, 0.95),
    web(width - 0.15, height - 0.2, 0.95),
    web(near(2.7, 0.3), near(1.35, 0.2), 0.62),
    web(near(1.35, 0.3), near(2.75, 0.3), 0.55),
    web(near(3.75, 0.3), near(2.9, 0.3), 0.58),
  ]
  return {
    webs,
    dirt: (x, y) => webs.reduce((most, w) => Math.max(most, 1 - smooth(w.radius * 0.9, w.radius, distance(x - w.x, y - w.y))), 0),
  }
}

export const DESKMOND = {
  name: 'Deskmond',
  pitch: 210,
  whileCleaning: [
    { at: 0.015, text: 'HEE HEE! Warn a desk first!' },
    { at: 0.18, text: "Not the corner! I'm ticklish on the corner!" },
    { at: 0.36, text: "Wait. I'm ORANGE? Nobody told me I was orange!" },
    { at: 0.55, text: "Sorry about the dust. I've been a little board." },
    { at: 0.76, text: "Stop, stop! If I laugh any harder I'll lose my drawers!" },
    { at: 1, text: "LOOK at me! You're top drawer, Clean." },
  ],
  waiting: [
    "That writing isn't mine. It was Cleaner. He used his pinky.",
    "Take your time. I'm furniture.",
    "I'd come to you, but, you know. Desk.",
  ],
  stuck: [
    "That's not dust. That's been there since Thursday. Spray it!",
    "You're stuck to me now. This is awkward.",
    'The germs are laughing at you. I can hear them.',
  ],
  sprayed: ['COLD! Cold cold cold!', 'Ooh. Minty.', "It's in my EYE! No it isn't. I just like drama."],
  vacuumed: ["MY EYE! You're eating my EYE!", "I'm a desk, not a SNACK!"],
  dusted: ["HA HA! That's not cleaning, that's TICKLING!", 'Fluffy! FLUFFY! Do my drawers!'],
  poked: ['HA! Personal space!', "That's my good side. They're all my good side."],
}

export const WASHINGTON = {
  name: 'Washington',
  pitch: 96,
  vacuumed: ['Careful. I bite back.', 'Two machines. One room. Awkward.'],
  dusted: ['Ah. A spa day.'],
  ragCleaned: ['Ooh, vintage filth. BLORP. Good as new!', 'Hints of jam. A slime finish. Exquisite.', 'I ate the dirt. I kept a button. You had no buttons.'],
  sprayed: ['Joke is on you. I drink that.'],
  poked: [
    'BLORP. Excuse me.',
    "I've eaten 41 socks. No regrets.",
    'I cannot tell a lie. That was your favorite shirt.',
    "Don't push my buttons. They fall off.",
  ],
}

export const SOCK = {
  name: 'Lost sock',
  pitch: 420,
  vacuumed: ['NOT THE TUBE! ANYTHING BUT THE TUBE!'],
  dusted: ['Is that a feather? Are we fancy now?'],
  sprayed: ["NO! I've been dirty since 2009! It's who I AM!"],
  poked: ["You can't prove anything!", "I'm not lost. I'm free!", 'Tell the other one I moved on.'],
}

export const POSTER = {
  name: "Cleaner's poster",
  pitch: 150,
  vacuumed: ["You'd LIKE a piece of me."],
  dusted: ["Keep going. I'm worth it."],
  sprayed: ['UNHAND MY COUSIN!', 'Is that spray? On ME? I invented spray.'],
  poked: ['HEY! I CAN DO THIS JOB, CLEANER!', "Don't touch the nozzle. The nozzle is insured."],
}

export const DUCK = {
  name: 'Duck', pitch: 620, vacuumed: ['I have a union rep.'], dusted: ['We are not related.'],
  poked: ['Quack. Professionally.'], sprayed: ['Finally. Weather.'],
}

// A trash can who thinks every meal is fine dining.
export const BINJAMIN = {
  name: 'Bin-jamin',
  pitch: 175,
  vacuumCleaned: ['OM NOM. Crumbs from the CARPET? You spoil me.', 'Is that cereal? With floor on it? FANCY.', 'My compliments to the rug.'],
  dusterCleaned: ['Candyfloss! At HOME!', 'Cobweb: light, airy, a little bit spider.'],
  vacuumed: ['Hey! I put things IN here!', "You can't rob me. I'm garbage."],
  dusted: ['Careful, I bruise. I mean dent.'],
  wiped: ["Don't polish me. I have a reputation."],
  sprayed: ['Ooh, a sauce!'],
  poked: ["Got any leftovers? I'm not picky. I'm a BIN.", "I'm full of it. It's my best quality.", 'Can I help you? Yes I CAN.'],
}

// The rug. Everyone walks all over him.
export const MATT = {
  name: 'Matt',
  pitch: 128,
  whileCleaning: [
    { at: 0.015, text: 'Ooh. OOH. Little to the left.' },
    { at: 0.22, text: "Everyone walks all over me. You're the first to vacuum." },
    { at: 0.45, text: 'That crumb was from a Tuesday. I liked that Tuesday.' },
    { at: 0.7, text: "I'm PINK? He's orange, I'm pink... Deskmond, we're a SUNSET!" },
    { at: 1, text: "Look at my LINES! I'm rug-ged AND handsome." },
  ],
  waiting: ["Don't mind me. Nobody does. I'm a rug.", 'Cleaner had cereal on me. On PURPOSE.', "You're standing on my belly. It's fine. It's my whole job."],
  wiped: ["You can't wipe crumbs. You just introduce them to each other."],
  dusted: ['Hee hee! Lovely. The crumbs liked it too.'],
  sprayed: ["Great. Now I'm damp AND crunchy.", 'I asked for a vacuum, not a swamp.'],
}

// The ceiling's only tenant. He talks like a dictionary.
export const WEBSTER = {
  name: 'Webster',
  pitch: 520,
  whileCleaning: [
    { at: 0.02, text: 'Duster (noun): a MONSTER on a STICK!' },
    { at: 0.25, text: 'Eviction (noun): this. This, right here.' },
    { at: 0.5, text: 'Hey! That one was load-bearing!' },
    { at: 0.75, text: 'I made that one during a breakup. Take it. TAKE it.' },
    { at: 1, text: 'Roomy (adjective): ...okay, fine. I like it.' },
  ],
  waiting: ['Cobweb (noun): art. You: a critic.', 'Up here! No, UPPER.'],
  wiped: ['Short (adjective): you.', 'Reach (verb): something you cannot do.'],
  vacuumed: ['Gravity (noun): why that stays down there.'],
  sprayed: ['Rain (noun): RUDE.', 'Umbrella (noun): something I now need.'],
}
