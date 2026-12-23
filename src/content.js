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
      const angle = Math.atan2(y - b.y, x - b.x)
      const reach = b.radius * (1 + 0.18 * Math.sin(angle * 3 + b.wobble) + 0.1 * Math.sin(angle * 5 - b.wobble))
      return Math.max(most, 1 - smooth(reach * 0.45, reach, Math.hypot(x - b.x, y - b.y)))
    }, 0)
  const inRing = (x, y) =>
    rings.reduce((most, r) => Math.max(most, 1 - smooth(0.006, 0.016, Math.abs(Math.hypot(x - r.x, y - r.y) - r.radius))), 0)
  const inWriting = (x, y) => {
    let nearest = 1
    for (const [a, b] of scratches) nearest = Math.min(nearest, toSegment(x, y, a, b))
    return 1 - smooth(0.012, 0.024, nearest)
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
      const over = (paint, amount) => (color = color.map((c, i) => c + (paint[i] - c) * amount))
      over([74, 40, 34], smooth(0.2, 0.6, inRing(x, y)))
      over([226, 38, 92], smooth(0.3, 0.42, inBlob(jam, x, y)))
      over([122, 226, 48], smooth(0.24, 0.34, inBlob(slime, x, y)))
      return color
    },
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
  poked: ['HA! Personal space!', "That's my good side. They're all my good side."],
}

export const WASHINGTON = {
  name: 'Washington',
  pitch: 96,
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
  sprayed: ["NO! I've been dirty since 2009! It's who I AM!"],
  poked: ["You can't prove anything!", "I'm not lost. I'm free!", 'Tell the other one I moved on.'],
}

export const POSTER = {
  name: "Cleaner's poster",
  pitch: 150,
  sprayed: ['UNHAND MY COUSIN!', 'Is that spray? On ME? I invented spray.'],
  poked: ['HEY! I CAN DO THIS JOB, CLEANER!', "Don't touch the nozzle. The nozzle is insured."],
}

export const DUCK = { name: 'Duck', pitch: 620, poked: ['Quack. Professionally.'], sprayed: ['Finally. Weather.'] }
