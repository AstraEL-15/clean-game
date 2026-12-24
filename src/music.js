import { createPulpSong } from './pulpsong.js'

// The tunes behind the story. Clean and Smudge share one: two voices while they're friends, one voice after.
export const note = (steps, base = 261.6) => base * 2 ** (steps / 12)
// Who is still plugged in, for the loudest lullaby in town. By the cabin the plug is in.
export const BAND = new Set(['den', 'kitchen', 'bedroom', 'stage'])
export const BANG = 0.46 // seconds between two of his nods
export const CHORDS = [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]]
const OO = [[300, 1.8], [870, 0.8]]
const BRASS = [[620, 1.5], [1400, 0.9]]
const FUZZ = [[260, 1.7], [720, 0.9]]

// Four bars of eight. _ is a rest.
const _ = null
const TUNE = [4, 7, 9, 7, 12, _, 11, 9, 7, _, 4, 2, 4, _, _, _, 5, 9, 12, 9, 14, _, 12, 11, 12, _, 7, 9, 7, _, _, _]
const FRIEND = { 4: 0, 7: 4, 9: 5, 12: 9, 11: 7, 2: -1, 5: 2, 14: 11 } // what the other one sings
const WALTZ = [11, _, _, 9, 7, _, 4, _, _, 7, _, _, 5, _, _, 9, 12, _, 11, _, _, _, _, _]
// A very old nursery rhyme. One note is one nod.
const TWINKLE = [0, 0, 7, 7, 9, 9, 7, _, 5, 5, 4, 4, 2, 2, 0, _, 7, 7, 5, 5, 4, 4, 2, _, 7, 7, 5, 5, 4, 4, 2, _]
const UNDER = [0, 0, 0, 0, 5, 5, 0, 0, 5, 5, 0, 0, 7, 7, 0, 0, 0, 0, 5, 5, 0, 0, 7, 7, 0, 0, 5, 5, 0, 0, 7, 7]
const WALK = [
  7, _, 7, 9, 7, _, 4, _, 0, _, 4, _, 7, _, _, _, 9, _, 9, 12, 9, _, 5, _, 7, 9, 7, 5, 2, _, _, _,
  7, _, 7, 9, 7, _, 12, _, 9, _, 12, _, 16, _, _, _, 14, _, 12, 9, 12, _, 9, _, 7, _, 11, _, 12, _, _, _,
]
const JAZZY = [[0, 4, 7, 11], [9, 13, 16, 19], [2, 5, 9, 12], [7, 11, 14, 17]]
const RIFF = [9, _, 9, _, 12, _, 9, _, 14, _, 13, 12, 9, _, 7, _]

const chordAt = (i) => CHORDS[Math.floor(i / 8) % 4]

// Music for somebody who walks into a room and expects applause.
const showy = (tone, hiss) => ({ beat: 0.145, play(i, after) {
  const n = RIFF[i % 16]
  if (n !== _) tone({ from: note(n - 12, 130.8), after, length: 0.17, loud: 0.36, type: 'sawtooth', vowel: FUZZ })
  if (i % 4 === 0) tone({ from: 160, to: 42, after, length: 0.16, loud: 0.34 })
  if (i % 8 === 4) {
    hiss({ hz: 1900, length: 0.13, loud: 0.16, after, q: 0.6 })
    tone({ from: 230, to: 150, after, length: 0.08, loud: 0.1, type: 'triangle' })
  }
  hiss({ hz: 8000, length: i % 4 === 2 ? 0.09 : 0.03, loud: 0.03, after, type: 'highpass' })
  if ([3, 6, 11].includes(i % 16)) for (const c of [9, 12, 16]) tone({ from: note(c + (i % 32 > 15 ? -2 : 0)), after, length: 0.11, loud: 0.05, type: 'square', vowel: BRASS })
} })

// Which tune is on, and how far it is. A song that got interrupted goes on with its next part, if it doesn't take too long.
const FORGETS = 25 // seconds
export function createDeck(moods, first) {
  let mood = first
  let at = 0
  let night = false
  const left = {} // where every song was, and when
  return {
    get tune() { return (night && moods[`late ${mood}`]) || moods[mood] },
    // At night some tunes put their pajamas on. They go on right where they were, only slower.
    late(on) { night = on },
    step: () => at++,
    // now: in seconds. Says whether something else starts.
    put(next, now) {
      if (next === mood) return false
      const [was, will] = [moods[mood], moods[next]]
      mood = next
      if (was?.song && was.song === will?.song) return false // the same one, only wilder
      if (was?.song) left[was.song] = { at, now }
      const before = left[will?.song]
      at = before && now - before.now < FORGETS ? Math.ceil(before.at / will.part) * will.part : 0
      return true
    },
  }
}

// Each mood: how long one step lasts, and what to play on step i, a little while from now.
export const createMoods = ({ tone, hiss }) => ({
  ...createPulpSong({ tone, hiss }),
  hush: { beat: 0.25, play() {} },

  // A quiet music box, in the same key as the squeaks.
  home: { beat: 0.27, play(i, after) {
    const chord = chordAt(i)
    if (i % 8 === 0) tone({ from: note(chord[0], 130.8), after, length: 1.5, loud: 0.1, type: 'triangle' })
    if (i % 8 === 5) tone({ from: note(chord[2], 130.8), after, length: 0.9, loud: 0.067, type: 'triangle' })
    if ([0, 2, 3, 6, 7][i % 5] % 2 === 0 || i % 4 === 2) tone({ from: note(chord[i % 3] + 12), after, length: 0.55, loud: 0.037 })
  } },
  // Somebody forgot to wind it up.
  'late home': { beat: 0.42, play(i, after) {
    const chord = chordAt(i)
    if (i % 8 === 0) tone({ from: note(chord[0], 129.6), to: note(chord[0], 130.8), after, length: 2.6, loud: 0.066, type: 'triangle', attack: 0.06 })
    if (i % 8 === 5) tone({ from: note(chord[2], 130.8), after, length: 1.4, loud: 0.045, type: 'triangle', attack: 0.04 })
    if (i % 8 === 2 || i % 16 === 6 || i % 16 === 11) tone({ from: note(chord[i % 3] + 12), after, length: 1.1, loud: 0.026 })
  } },

  // Two kitchen things, one candle.
  romance: { beat: 0.27, play(i, after) {
    const chord = JAZZY[Math.floor(i / 6) % 4]
    if (i % 6 === 0) tone({ from: note(chord[0], 65.4), after, length: 1.3, loud: 0.16, type: 'triangle', attack: 0.02 })
    if (i % 6 === 2 || i % 6 === 4) for (const n of chord.slice(1)) tone({ from: note(n), after, length: 0.42, loud: 0.022, type: 'triangle', attack: 0.02 })
    const n = WALTZ[i % 24]
    if (n !== _) tone({ from: note(n, 515), to: note(n, 523.3), after, length: 0.85, loud: 0.1, attack: 0.07, type: 'sawtooth', vowel: OO })
  } },

  // Nothing in here is quite the right size.
  trippy: { beat: 0.155, play(i, after) {
    const n = [0, 4, 8, 12, 16, 12, 8, 4][i % 8] + (Math.floor(i / 8) % 3) * 2
    for (const [late, loud] of [[0, 0.055], [0.23, 0.028], [0.46, 0.014]]) tone({ from: note(n, 523.3), to: note(n, 560), after: after + late, length: 0.36, loud, type: 'triangle' })
    if (i % 8 === 0) tone({ from: note(0, 65.4), to: note(7, 65.4), after, length: 1.25, loud: 0.2, attack: 0.2, type: 'triangle' })
    if (i % 4 === 2) hiss({ hz: 3800 + 1500 * Math.sin(i), length: 0.3, loud: 0.014, after, q: 4 })
  } },

  lullaby: { beat: 0.29, play(i, after) {
    const n = TUNE[i % 32]
    if (n !== _) {
      tone({ from: note(n, 1046.5), after, length: 0.8, loud: 0.05 })
      tone({ from: note(n, 523.3), after, length: 0.6, loud: 0.028, type: 'triangle' })
    }
    if (i % 4 === 0) tone({ from: note(chordAt(i)[(i / 4) % 2 ? 2 : 0], 130.8), after, length: 1.1, loud: 0.06, type: 'triangle' })
  } },

  // Heavy metal, on a music box, for somebody who is nearly asleep.
  slasher: { beat: 0.235, play(i, after) {
    const riff = [0, _, 0, 3, _, 0, 5, _, 0, _, 0, 7, _, 6, 5, 3]
    const root = [-3, -3, -8, -1][Math.floor(i / 16) % 4]
    const n = riff[i % 16]
    if (n !== _) {
      tone({ from: note(n + root, 523.3), after, length: 0.55, loud: 0.076 })
      if (i % 32 > 15) tone({ from: note(n + root + 12, 523.3), after: after + 0.117, length: 0.4, loud: 0.032 })
    }
    if (i % 4 === 0) tone({ from: note(root + (i % 8 ? 7 : 0), 65.4), after, length: 0.42, loud: 0.153, attack: 0.012, type: 'triangle' })
    if (i % 8 === 4) hiss({ hz: 2100, length: 0.09, loud: 0.029, after, q: 0.7 }) // somebody brushing a cymbal, kindly
    if (i % 64 === 60) [12, 15, 19].forEach((up, k) => tone({ from: note(up + root, 523.3), after: after + k * 0.08, length: 0.9, loud: 0.047 }))
  } },

  // Out for a walk, whistling. The bass is a tuba, the drum is a cardboard box.
  town: { beat: 0.205, play(i, after) {
    const chord = CHORDS[[0, 0, 2, 3, 0, 1, 2, 3][Math.floor(i / 8) % 8]]
    if (i % 4 === 0) tone({ from: note(chord[i % 8 ? 2 : 0], 65.4), after, length: 0.24, loud: 0.12, type: 'triangle', attack: 0.015 })
    if (i % 4 === 2) for (const [k, c] of chord.entries()) tone({ from: note(c, 523.3), after: after + k * 0.012, length: 0.16, loud: 0.018, type: 'triangle' })
    if (i % 8 === 6) hiss({ hz: 900, length: 0.05, loud: 0.02, after, q: 1.4 })
    if (i % 128 < 64) return // half the time he's thinking about something else
    const n = WALK[i % 64]
    if (n !== _) tone({ from: note(n, 1030), to: note(n, 1046.5), after, length: 0.26, loud: 0.026, attack: 0.03 })
  } },

  // The same walk, in slippers. Crickets on drums, and the tuba is snoring.
  'late town': { beat: 0.36, play(i, after) {
    const chord = CHORDS[[0, 0, 2, 3, 0, 1, 2, 3][Math.floor(i / 8) % 8]]
    if (i % 8 === 0) tone({ from: note(chord[0], 64.6), to: note(chord[0], 65.4), after, length: 2.3, loud: 0.066, type: 'triangle', attack: 0.16 })
    if (i % 8 === 4) for (const [k, c] of chord.entries()) tone({ from: note(c, 261.6), after: after + k * 0.07, length: 1.1, loud: 0.017, type: 'triangle', attack: 0.02 })
    if (i % 8 === 2 || i % 32 === 21) for (let c = 0; c < 3; c++) hiss({ hz: 4600, length: 0.03, loud: 0.011, after: after + c * 0.05, q: 9 })
    if (i % 128 < 64) return
    const n = i % 2 ? _ : WALK[i % 64] // he drops every other note
    if (n !== _) tone({ from: note(n + 12, 261.6), after, length: 1.2, loud: 0.028, attack: 0.008 })
  } },

  // Somebody left a radio on, at the bottom of a pool.
  aquarium: { beat: 0.31, play(i, after) {
    const chord = [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]][Math.floor(i / 8) % 4]
    if (i % 8 === 0) tone({ from: note(chord[0], 63), to: note(chord[0], 65.4), after, length: 2.3, loud: 0.15, attack: 0.12, type: 'triangle' })
    if (i % 8 === 5) tone({ from: note(chord[2], 65.4), after, length: 0.9, loud: 0.08, attack: 0.05, type: 'triangle' })
    const n = [0, null, 2, 1, null, 3, null, 2, 1, null, 3, null, 2, null, null, 0][i % 16]
    if (n !== null) tone({ from: note(chord[n], 540), to: note(chord[n], 523.3), after, length: 0.6, loud: 0.036, attack: 0.012 })
    if (i % 16 === 14) for (let b = 0; b < 3; b++) tone({ from: 420 + b * 140, to: 900 + b * 190, after: after + b * 0.09, length: 0.07, loud: 0.022 })
  } },

  // Five notes, a lot of air, and a wooden fish that somebody taps. Nobody here is in a hurry.
  temple: { beat: 0.3, play(i, after) {
    const chord = [[0, 7, 14], [9, 16, 21], [5, 12, 19], [7, 14, 19]][Math.floor(i / 16) % 4]
    if (i % 16 === 0) for (const [k, n] of chord.entries()) tone({ from: note(n, 65.4), after: after + k * 0.05, length: 4.4, loud: 0.085 - k * 0.018, attack: 0.5, type: 'triangle' })
    const line = [_, 12, _, 16, 19, _, 14, _, 12, _, _, _, 7, _, 9, _, _, 21, _, 19, 16, _, 14, 16, _, _, _, _, 12, _, _, _, _, 24, _, 21, 19, _, 16, _, 21, _, _, _, 19, _, 16, _, 14, _, 16, _, 12, _, 9, _, 12, _, _, _, _, _, _, _][i % 64]
    if (line !== _) {
      tone({ from: note(line, 261.6), after, length: 1.3, loud: 0.044, attack: 0.006, type: 'triangle' }) // plucked
      tone({ from: note(line, 523.3), after, length: 0.5, loud: 0.014 })
    }
    if (i % 8 === 4 || i % 32 === 30) tone({ from: 740, to: 520, after, length: 0.07, loud: 0.034 })
    if (i % 64 === 40) tone({ from: note(28, 261.6), after, length: 3, loud: 0.02, attack: 0.01 })
  } },

  // The best summer anybody ever had.
  friends: { beat: 0.182, play(i, after) {
    const chord = chordAt(i)
    const n = TUNE[i % 32]
    if (i % 4 === 0) tone({ from: note(chord[i % 8 ? 2 : 0], 65.4), after, length: 0.3, loud: 0.19, type: 'triangle' })
    if (i % 4 === 2) for (const c of chord) tone({ from: note(c, 392), after, length: 0.13, loud: 0.026, type: 'sawtooth', vowel: BRASS })
    if (i % 2) hiss({ hz: 6500, length: 0.045, loud: 0.022, after, type: 'highpass' })
    if (n === _) return
    tone({ from: note(n, 1000), to: note(n, 1046.5), after, length: 0.27, loud: 0.062, attack: 0.02 })
    tone({ from: note(FRIEND[n], 1000), to: note(FRIEND[n], 1046.5), after, length: 0.27, loud: 0.05, attack: 0.02 })
  } },

  // Crickets, and one of them working.
  night: { beat: 0.4, play(i, after) {
    if (i % 3 === 0) for (let c = 0; c < 4; c++) tone({ from: 4300, after: after + c * 0.045, length: 0.035, loud: 0.012 })
    if (i % 8 === 0) tone({ from: note(i % 16 ? 5 : 9, 65.4), after, length: 2.6, loud: 0.13, attack: 0.1, type: 'triangle' })
    const n = [9, 12, 16, 12, 5, 9, 12, 9][i % 8]
    tone({ from: note(n, 261.6), after, length: 0.9, loud: 0.034 })
  } },

  // A brass band that rehearsed this morning.
  fair: { beat: 0.165, play(i, after) {
    const chord = chordAt(i)
    const n = TUNE[i % 32]
    if (i % 4 === 0) tone({ from: note(chord[i % 8 ? 2 : 0], 67), to: note(chord[i % 8 ? 2 : 0], 65.4), after, length: 0.24, loud: 0.24, type: 'sawtooth', vowel: FUZZ })
    if (i % 4 === 2) for (const c of chord) tone({ from: note(c), after, length: 0.1, loud: 0.034, type: 'sawtooth', vowel: BRASS })
    if (i % 4 === 0) tone({ from: 120, to: 48, after, length: 0.12, loud: 0.13 })
    if (i % 4 === 2) hiss({ hz: 5200, length: 0.08, loud: 0.03, after, type: 'highpass' })
    if (n !== _) tone({ from: note(n, 510), to: note(n, 523.3), after, length: 0.19, loud: 0.085, attack: 0.015, type: 'sawtooth', vowel: BRASS })
  } },

  // Cleaner brings his own. The other one is the same thing, coming out of his car across the street.
  cleaner: showy(tone, hiss),
  stereo: showy((one) => tone({ ...one, loud: one.loud * 0.42 }), (one) => hiss({ ...one, loud: one.loud * 0.3 })),

  // Cotton can dance. So can a sofa.
  // The same evening, with four plugs in one amplifier.
  encore: { beat: BANG / 4, play(i, after) {
    const bang = Math.floor(i / 4)
    const root = UNDER[bang % 32]
    const n = TWINKLE[bang % 32]
    if (BAND.has('den')) {
      if (i % 2 === 0) tone({ from: 150, to: 40, after, length: 0.12, loud: i % 4 ? 0.15 : 0.26 })
      if (i % 8 === 4) (hiss({ hz: 1900, length: 0.14, loud: 0.17, after, q: 0.6 }), tone({ from: 240, to: 150, after, length: 0.09, loud: 0.1, type: 'triangle' }))
      if (i % 2) hiss({ hz: 7800, length: 0.05, loud: 0.034, after, type: 'highpass' })
      if (i % 64 === 0) hiss({ hz: 5200, length: 0.9, loud: 0.08, after, type: 'highpass' })
    }
    if (BAND.has('kitchen')) tone({ from: note(root, 65.4), after, length: 0.1, loud: 0.2, type: 'sawtooth', vowel: FUZZ })
    if (BAND.has('bedroom') && i % 4 !== 3) for (const up of [0, 7, 12]) tone({ from: note(root + up, 130.8), after, length: i % 4 ? 0.07 : 0.19, loud: i % 4 ? 0.07 : 0.11, type: 'sawtooth', vowel: FUZZ })
    if (!BAND.has('stage') || i % 4 || n === _) return
    tone({ from: note(n - 0.5, 523.3), to: note(n, 523.3), after, length: 0.43, loud: 0.11, attack: 0.012, type: 'sawtooth', vowel: BRASS })
    tone({ from: note(n + 7, 523.3), after, length: 0.4, loud: 0.05, attack: 0.012, type: 'sawtooth', vowel: FUZZ })
  } },

  party: { beat: 0.125, play(i, after) {
    const chord = CHORDS[Math.floor(i / 16) % 4]
    if (i % 4 === 0) tone({ from: 150, to: 44, after, length: 0.15, loud: 0.3 })
    if (i % 4 === 2) hiss({ hz: 7600, length: 0.07, loud: 0.05, after, type: 'highpass' })
    if (i % 8 === 4) hiss({ hz: 1800, length: 0.11, loud: 0.11, after, q: 0.7 })
    tone({ from: note(chord[0] + (i % 2 ? 12 : 0), 65.4), after, length: 0.1, loud: 0.2, type: 'sawtooth', vowel: FUZZ })
    if (i % 16 === 3 || i % 16 === 6 || i % 16 === 11) for (const c of chord) tone({ from: note(c, 523.3), after, length: 0.09, loud: 0.035, type: 'sawtooth', vowel: BRASS })
    const n = i % 2 ? _ : TUNE[(i / 2) % 32]
    if (n === _) return
    tone({ from: note(n, 518), to: note(n, 523.3), after, length: 0.21, loud: 0.1, attack: 0.012, type: 'sawtooth', vowel: BRASS })
    if (i > 63) tone({ from: note(FRIEND[n], 1040), to: note(FRIEND[n], 1046.5), after, length: 0.2, loud: 0.045, attack: 0.015 })
  } },

  // The same tune, with half of it missing.
  sad: { beat: 0.36, play(i, after) {
    const n = TUNE[i % 32]
    if (n !== _) tone({ from: note(n, 523.3), after, length: 1.2, loud: 0.075 })
    if (i % 8 === 0) for (const c of [[9, 16], [5, 12], [2, 9], [7, 14]][(i / 8) % 4]) tone({ from: note(c, 65.4), after, length: 2.7, loud: 0.09, attack: 0.15, type: 'triangle' })
  } },

  // Whistling it anyway.
  stroll: { beat: 0.2, play(i, after) {
    const n = TUNE[i % 32]
    if (i % 4 === 0) tone({ from: note(chordAt(i)[i % 8 ? 2 : 0], 65.4), after, length: 0.26, loud: 0.17, type: 'triangle' })
    if (i % 4 === 2) hiss({ hz: 5200, length: 0.05, loud: 0.018, after, type: 'highpass' })
    if (n !== _) tone({ from: note(n, 985), to: note(n, 1046.5), after, length: 0.3, loud: 0.085, attack: 0.03 })
  } },

  // And now it's his.
  vow: { beat: 0.19, play(i, after) {
    const swell = Math.min(1, 0.35 + i / 20)
    const chord = chordAt(i)
    const n = TUNE[i % 32]
    tone({ from: note(chord[0], 65.4), after, length: 0.17, loud: 0.2 * swell, type: 'sawtooth', vowel: FUZZ })
    if (i % 4 === 0) tone({ from: 150, to: 45, after, length: 0.18, loud: 0.3 * swell })
    if (i % 8 === 4) hiss({ hz: 1700, length: 0.16, loud: 0.13 * swell, after, q: 0.5 })
    if (n === _) return
    tone({ from: note(n, 518), to: note(n, 523.3), after, length: 0.3, loud: 0.13 * swell, attack: 0.02, type: 'sawtooth', vowel: BRASS })
    tone({ from: note(n + 12, 523.3), after, length: 0.35, loud: 0.05 * swell, type: 'triangle' })
    if (i > 15) tone({ from: note(FRIEND[n], 523.3), after, length: 0.3, loud: 0.07, attack: 0.02, type: 'sawtooth', vowel: BRASS })
  } },
})
