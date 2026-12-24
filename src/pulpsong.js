// "Fruit Salad", Pulp Friction's own song: a brass band that had far too much sugar. Nobody else in town gets to have it.
const note = (steps, base) => base * 2 ** (steps / 12)
const A = 220
const BRASS = [[620, 1.5], [1400, 0.9]]
const FUZZ = [[260, 1.7], [720, 0.9]]
const OO = [[300, 1.8], [870, 0.8]]
const AH = [[760, 1.7], [1150, 1.1]]
const HEY = [[530, 1.6], [1840, 1]]

// Sixteen steps to a bar, counted from A. _ is a rest.
const _ = null
const BAR = 16
const VERSE = [
  [0, _, 0, 3, _, _, 7, _, 6, _, 5, _, 3, _, 0, _],
  [0, _, 0, 3, _, _, 7, _, 10, _, _, 9, 7, _, _, _],
  [5, _, 5, 8, _, _, 12, _, 11, _, 10, _, 8, _, 5, _],
  [7, _, _, 8, _, _, 11, _, 12, _, _, _, _, _, _, _],
]
const TURN = [7, _, 8, _, 11, _, 8, _, 7, _, 5, _, 2, _, 5, _] // out of the verse and into the chorus
const CHORUS = [
  [15, _, _, _, _, _, 12, _, 15, _, 17, _, 15, _, 12, _],
  [14, _, _, _, _, _, 10, _, 14, _, 15, _, 14, _, 10, _],
  [12, _, _, _, _, _, 7, _, 12, _, 15, _, 19, _, _, _],
  [20, _, 19, _, 17, _, 14, _, 11, _, 14, _, 17, _, 19, _],
]
// And whoever sings along, a bit lower.
const ALONG = [
  [12, _, _, _, _, _, 8, _, 12, _, 14, _, 12, _, 8, _],
  [10, _, _, _, _, _, 5, _, 10, _, 12, _, 10, _, 5, _],
  [7, _, _, _, _, _, 3, _, 7, _, 12, _, 15, _, _, _],
  [17, _, 14, _, 14, _, 11, _, 7, _, 11, _, 14, _, 14, _],
]
// The second trumpet in the verse: a third up, without leaving the key.
const third = (n) => n + ([3, 8, 10].includes(n % 12) ? 4 : 3)
// "FRUIT! Sa-LAD!", once high, once low, and then everybody at once.
const SHOUTS = [
  [[0, 12, OO, 0.3], [6, 15, AH, 0.1], [8, 12, AH, 0.26]],
  [[0, 0, OO, 0.3], [6, 3, AH, 0.1], [8, 0, AH, 0.26]],
  [[0, 12, OO, 0.12], [3, 12, OO, 0.12], [6, 15, OO, 0.12], [8, 12, OO, 0.12], [11, 17, OO, 0.12], [14, 15, OO, 0.12]],
  [],
]
const RUN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 11, 12, 14] // straight up the stairs, back to the start
const MINOR = [0, 3, 7]
const MAJOR = [0, 4, 7]
const SPICY = [0, 4, 10]
const VERSE_CHORDS = [[0, MINOR], [0, MINOR], [5, SPICY], [7, SPICY]]
const CHORUS_CHORDS = [[-4, MAJOR], [-2, MAJOR], [0, MINOR], [7, SPICY]]
const WALKS = { 0: 0, 3: 0, 6: 12, 8: 0, 10: 7, 12: 10, 14: 12 } // the bass, up from the chord it's in
const CHOPS = [0, 3, 6, 10, 12] // a knife on a wooden board
// Every four bars: verse, verse with a way out, chorus, shouting, chorus with everybody, verse with everybody.
const PARTS = ['verse', 'turn', 'chorus', 'shouts', 'verse', 'turn', 'chorus', 'all']

const LOUD = 0.72 // all of it together, next to everybody else's music

export function createPulpSong(plays) {
  const tone = (one) => plays.tone({ ...one, loud: one.loud * LOUD })
  const hiss = (one) => plays.hiss({ ...one, loud: one.loud * LOUD })
  const chop = (after, loud = 0.12, high = 1) => tone({ from: 1150 * high, to: 820 * high, after, length: 0.045, loud, type: 'triangle' })
  const kick = (after, loud = 0.2) => tone({ from: 165, to: 44, after, length: 0.13, loud })
  function clap(after, loud = 0.4) {
    hiss({ hz: 1700, length: 0.12, loud, after, q: 0.4 })
    hiss({ hz: 3200, length: 0.07, loud: loud * 0.4, after, type: 'highpass' })
    tone({ from: 240, to: 160, after, length: 0.07, loud: loud * 0.3, type: 'triangle' })
  }
  const shout = (steps, base, vowel, after, length, loud) => {
    for (const [off, k] of [[1, 1], [1.012, 0.8], [0.5, 0.7]]) tone({ from: note(steps, base * off) * 1.03, to: note(steps, base * off), after, length, loud: loud * k, attack: 0.012, type: 'sawtooth', vowel })
  }

  // up: how much higher than usual. wild: he's nearly beaten.
  const band = (up, wild) => (i, after) => {
    const step = i % BAR
    const bar = Math.floor(i / BAR)
    const part = PARTS[Math.floor(bar / 4) % PARTS.length]
    const line = bar % 4
    const base = note(up, A)
    const sings = part === 'chorus'
    const breaks = part === 'shouts'
    const [root, chord] = (sings ? CHORUS_CHORDS : VERSE_CHORDS)[breaks ? 0 : line]
    const last = line === 3

    // Drums, and a kitchen.
    if (step % 4 === 0 && !(breaks && last)) kick(after)
    if (step % 8 === 4) clap(after)
    if (breaks && last) clap(after, 0.1 + step * 0.02)
    if (step % 4 === 2) hiss({ hz: 7600, length: 0.07, loud: 0.08, after, type: 'highpass' })
    else if (wild || step % 2 === 0) hiss({ hz: 9000, length: 0.025, loud: 0.045, after, type: 'highpass' })
    if (CHOPS.includes(step)) chop(after, breaks ? 0.26 : 0.17, step % 4 ? 1 : 1.2)
    if (step === 0 && line === 0) hiss({ hz: 5200, length: 0.9, loud: 0.09, after, type: 'highpass' })
    if (step === 14 && bar % 2) tone({ from: 2300, to: 4300, after, length: 0.12, loud: 0.03, type: 'triangle' }) // zing

    // The bass, and the trumpets that are always a bit late.
    if (step in WALKS && !(breaks && last)) {
      const low = note(root + WALKS[step], base / 2)
      tone({ from: low, after, length: 0.15, loud: 0.13, type: 'triangle' })
      tone({ from: low, after, length: 0.12, loud: 0.14, type: 'sawtooth', vowel: FUZZ })
    }
    if (step % 4 === 2 && !breaks) for (const n of chord) tone({ from: note(root + n, base * 2), after, length: 0.07, loud: 0.21, type: 'sawtooth', vowel: BRASS })

    // Whoever has the tune.
    const lead = (steps, long, loud, vowel = BRASS, from = base * 2) => tone({ from: note(steps, from) * 0.985, to: note(steps, from), after, length: long, loud, attack: 0.01, type: 'sawtooth', vowel })
    if (part === 'verse' || part === 'turn' || part === 'all') {
      const n = (part === 'turn' && last ? TURN : VERSE[line])[step]
      if (n !== _) {
        lead(n, 0.17, 0.3)
        if (part === 'all' || wild) lead(third(n), 0.15, 0.13)
        if (part === 'all') lead(n, 0.15, 0.2, FUZZ, base)
      }
      if (last && part !== 'turn' && (step === 10 || step === 13)) shout(step === 10 ? 12 : 15, base, HEY, after, 0.12, 0.16)
    }
    if (sings) {
      const n = CHORUS[line][step]
      if (n !== _) {
        const long = step === 0 && !last ? 0.5 : 0.17
        lead(n, long, 0.26, AH, base)
        lead(n, long, 0.14, BRASS)
        lead(ALONG[line][step], long, 0.15, AH, base)
      }
    }
    if (breaks) {
      for (const [when, n, vowel, long] of SHOUTS[line]) if (when === step) shout(n, base, vowel, after, long, line === 2 ? 0.2 : 0.24)
      if (last) lead(RUN[step], 0.08, 0.24)
    }
    // Something is boiling over.
    if (wild && step === 0 && bar % 2 === 0) tone({ from: note(0, base * 2), to: note(12, base * 2), after, length: 1.9, loud: 0.02, attack: 0.5, type: 'triangle' })
  }

  // He hears the same tune, but it's coming from very far away and it won't hold still.
  function dizzy(i, after) {
    const step = i % BAR
    const bar = Math.floor(i / BAR)
    const late = 0.028 + 0.028 * Math.sin(i * 1.7)
    const [root, chord] = VERSE_CHORDS[bar % 4]
    const n = VERSE[bar % 4][step]
    if (n !== _) tone({ from: note(n, A * 2) * 1.035, to: note(n, A * 2) * 0.955, after: after + late, length: 0.34, loud: 0.38, attack: 0.05, type: 'sawtooth', vowel: OO })
    if (step % 8 === 0) tone({ from: note(root - 12, A) * 1.04, to: note(root - 12, A) * 0.94, after, length: 0.4, loud: 0.34, attack: 0.03, type: 'triangle' })
    if (step % 8 === 4) for (const up of chord) tone({ from: note(root + up, A), to: note(root + up, A) * 0.97, after: after + late, length: 0.2, loud: 0.08, type: 'triangle' })
    if (step % 4 === 2) chop(after + late, 0.09, 0.8)
    // Little birds.
    if ([3, 5, 6, 11, 13].includes((i * 3) % BAR)) tone({ from: 2300 + (i % 5) * 180, to: 3000 + (i % 3) * 260, after, length: 0.07, loud: 0.045 })
    if (step % 2) tone({ from: note([12, 15, 19, 24][(i >> 1) % 4], A * 2), after, length: 0.5, loud: 0.034, type: 'triangle' })
  }

  // Before all that: a knife, a board, and a bass that knows what's coming.
  function waits(i, after) {
    const step = i % BAR
    const bar = Math.floor(i / BAR)
    const [root] = VERSE_CHORDS[bar % 4]
    if (CHOPS.includes(step)) chop(after, 0.18, step % 4 ? 1 : 1.2)
    if (step in WALKS && step !== 3) tone({ from: note(root + WALKS[step] - 12, A), after, length: 0.2, loud: 0.32, type: 'triangle' })
    if (step % 4 === 2) hiss({ hz: 7600, length: 0.05, loud: 0.05, after, type: 'highpass' })
    if (bar % 4 === 1 && [8, 11, 12].includes(step)) tone({ from: note({ 8: 10, 11: 9, 12: 7 }[step], A * 2), after, length: 0.16, loud: 0.2, attack: 0.012, type: 'sawtooth', vowel: BRASS })
    if (bar % 4 === 3 && [0, 3, 6].includes(step)) tone({ from: note({ 0: 7, 3: 8, 6: 11 }[step], A * 2), after, length: 0.16, loud: 0.2, attack: 0.012, type: 'sawtooth', vowel: BRASS })
  }

  // song: moods with the same one go on where the other one was. part: how many steps it takes until something new begins.
  return {
    pulp: { beat: 0.092, song: 'fruit salad', part: BAR * 4, play: band(0, false) },
    'pulp panics': { beat: 0.077, song: 'fruit salad', part: BAR * 4, play: band(2, true) },
    'pulp dizzy': { beat: 0.15, play: dizzy },
    'pulp waits': { beat: 0.125, play: waits },
  }
}
