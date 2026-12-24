// Every sound is made here, in code. Scrubbing back and forth plays a little tune.
import { CHORDS, createDeck, createMoods, note } from './music.js'

const [OVER, UNDER] = [20000, 2300] // how high sounds still get through, in air and in water
const SCALE = [0, 2, 4, 7, 9] // five friendly notes that never clash

export function createSound() {
  let audio
  let master
  let noise
  let scrub
  let vacuum
  let washer
  let wheels
  let lastRattle = 0
  let volume = 0.7
  let depth = null
  let diving = false
  let step = 0
  let nextBeat = 0
  let last = 0

  function start() {
    if (audio) return audio.resume?.()
    const Context = window.AudioContext ?? window.webkitAudioContext
    if (!Context) return
    audio = new Context()
    const limiter = audio.createDynamicsCompressor()
    master = audio.createGain()
    master.gain.value = volume
    // Everything sounds further away under water.
    depth = audio.createBiquadFilter()
    depth.type = 'lowpass'
    depth.Q.value = 0.4
    depth.frequency.value = diving ? UNDER : OVER
    master.connect(depth).connect(limiter).connect(audio.destination)
    noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const source = audio.createBufferSource()
    source.buffer = noise
    source.loop = true
    const band = audio.createBiquadFilter()
    band.type = 'bandpass'
    band.Q.value = 0.9
    const gain = audio.createGain()
    gain.gain.value = 0
    source.connect(band).connect(gain).connect(master)
    source.start()
    scrub = { band, gain }
    // Four wheels that don't match.
    const rumble = audio.createBufferSource()
    const road = audio.createBiquadFilter()
    const roll = audio.createGain()
    rumble.buffer = noise
    rumble.loop = true
    rumble.playbackRate.value = 0.55
    road.type = 'bandpass'
    road.Q.value = 0.7
    roll.gain.value = 0
    rumble.connect(road).connect(roll).connect(master)
    rumble.start()
    wheels = { road, roll }
    // The vacuum's motor: a grumpy hum plus rushing air.
    const motor = audio.createGain()
    motor.gain.value = 0
    motor.connect(master)
    const hum = [1, 2.02, 3.01].map((times, i) => {
      const wave = audio.createOscillator()
      const level = audio.createGain()
      const soft = audio.createBiquadFilter()
      soft.type = 'lowpass'
      soft.frequency.value = 900
      wave.type = i ? 'sawtooth' : 'triangle'
      wave.frequency.value = 40 * times
      level.gain.value = [0.5, 0.12, 0.05][i]
      wave.connect(soft).connect(level).connect(motor)
      wave.start()
      return { wave, times }
    })
    const air = audio.createBufferSource()
    const airBand = audio.createBiquadFilter()
    const airLevel = audio.createGain()
    air.buffer = noise
    air.loop = true
    airBand.type = 'bandpass'
    airBand.frequency.value = 1100
    airBand.Q.value = 0.5
    airLevel.gain.value = 0.42
    air.connect(airBand).connect(airLevel).connect(motor)
    air.start()
    vacuum = { motor, hum, airBand }
    // The power washer's: a cross little pump, and a lot of water.
    const pump = audio.createGain()
    pump.gain.value = 0
    pump.connect(master)
    const putter = audio.createOscillator()
    const chop = audio.createOscillator()
    const chopping = audio.createGain()
    const chopped = audio.createGain()
    const muffle = audio.createBiquadFilter()
    putter.type = 'sawtooth'
    putter.frequency.value = 60
    chop.type = 'square'
    chop.frequency.value = 17
    chopping.gain.value = 0.35
    chopped.gain.value = 0.5
    muffle.type = 'lowpass'
    muffle.frequency.value = 520
    chop.connect(chopping).connect(chopped.gain)
    putter.connect(muffle).connect(chopped).connect(pump)
    putter.start()
    chop.start()
    const rush = audio.createBufferSource()
    const spout = audio.createBiquadFilter()
    const jet = audio.createGain()
    rush.buffer = noise
    rush.loop = true
    spout.type = 'bandpass'
    spout.frequency.value = 3200
    spout.Q.value = 0.45
    jet.gain.value = 0.5
    rush.connect(spout).connect(jet).connect(pump)
    rush.start(0, 0.4)
    washer = { pump, putter, chop, spout }
    nextBeat = audio.currentTime + 0.3
  }

  function tone({ from, to = from, type = 'sine', after = 0, length = 0.2, loud = 0.2, attack = 0.006, vowel }) {
    if (!audio) return
    const t = audio.currentTime + after
    const wave = audio.createOscillator()
    const gain = audio.createGain()
    wave.type = type
    wave.frequency.setValueAtTime(Math.max(20, from), t)
    wave.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + length)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.linearRampToValueAtTime(loud, t + attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
    if (vowel) {
      for (const [hz, amount] of vowel) {
        const mouth = audio.createBiquadFilter()
        const level = audio.createGain()
        mouth.type = 'bandpass'
        mouth.frequency.value = hz
        mouth.Q.value = 5
        level.gain.value = amount
        wave.connect(mouth).connect(level).connect(gain)
      }
    } else wave.connect(gain)
    gain.connect(master)
    wave.start(t)
    wave.stop(t + length + 0.05)
  }

  function hiss({ hz, length, loud, after = 0, q = 1, type = 'bandpass' }) {
    if (!audio) return
    const t = audio.currentTime + after
    const source = audio.createBufferSource()
    const filter = audio.createBiquadFilter()
    const gain = audio.createGain()
    source.buffer = noise
    filter.type = type
    filter.frequency.value = hz
    filter.Q.value = q
    gain.gain.value = 0 // or the first instant comes through at full blast
    gain.gain.setValueAtTime(loud, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
    source.connect(filter).connect(gain).connect(master)
    source.start(t, Math.random())
    source.stop(t + length + 0.02)
  }

  // The band plays softer while somebody talks.
  let talked = -9
  const softly = (play) => (what) => play({ ...what, loud: what.loud * (audio.currentTime - talked < 0.3 ? 0.3 : 0.75) })
  const deck = createDeck(createMoods({ tone: softly(tone), hiss: softly(hiss) }), 'home')
  const VOWELS = [[[730, 1.6], [1090, 1]], [[300, 1.8], [2200, 0.7]], [[570, 1.6], [850, 1]], [[520, 1.6], [1800, 0.8]]]

  return {
    start,
    setVolume(value) {
      volume = value
      if (master) master.gain.setTargetAtTime(value, audio.currentTime, 0.03)
    },

    // Whether his ears are full of water.
    dive(on) {
      diving = on
      depth?.frequency.setTargetAtTime(on ? UNDER : OVER, audio.currentTime, 0.12)
    },

    // Spins up and winds down. load: 0 to 1, how much it is working.
    vacuum(running, load) {
      if (!vacuum) return
      const t = audio.currentTime
      vacuum.motor.gain.setTargetAtTime(running ? 0.2 : 0, t, running ? 0.06 : 0.16)
      for (const { wave, times } of vacuum.hum) wave.frequency.setTargetAtTime((running ? 112 - 18 * load : 36) * times, t, running ? 0.09 : 0.2)
      vacuum.airBand.frequency.setTargetAtTime(1000 + 900 * load, t, 0.05)
    },
    // lands: from 0 to 1, how much of the water hits something close by.
    washer(running, lands) {
      if (!washer) return
      const t = audio.currentTime
      const level = t - talked < 0.3 ? 0.09 : 0.15 // it minds its manners while somebody talks
      washer.pump.gain.setTargetAtTime(running ? level : 0, t, running ? 0.03 : 0.09)
      washer.putter.frequency.setTargetAtTime(running ? 74 - 8 * lands : 30, t, 0.12)
      washer.chop.frequency.setTargetAtTime(running ? 21 - 3 * lands : 6, t, 0.15)
      washer.spout.frequency.setTargetAtTime(3600 - 1500 * lands, t, 0.06)
    },
    // Somebody flat, nearly stepped on. hard: from 0 to 1.
    scream(hard) {
      const top = 620 + 420 * hard
      tone({ from: 380, to: top, length: 0.16, loud: 0.1 + 0.05 * hard, type: 'sawtooth', vowel: VOWELS[0] })
      const shakes = 2 + Math.round(hard * 6)
      for (let i = 0; i < shakes; i++) tone({ from: top * (i % 2 ? 0.93 : 1.04), to: top * (i % 2 ? 1.04 : 0.93), after: 0.13 + i * 0.075, length: 0.1, loud: 0.13 - i * 0.008, type: 'sawtooth', vowel: VOWELS[0] })
      tone({ from: top, to: 300, after: 0.13 + shakes * 0.075, length: 0.28, loud: 0.07, type: 'sawtooth', vowel: VOWELS[3] })
    },
    // Something wet, flat on something else that's flat.
    splat() {
      hiss({ hz: 700, length: 0.12, loud: 0.4, q: 0.7 })
      tone({ from: 220, to: 70, length: 0.14, loud: 0.34 })
      for (let i = 0; i < 4; i++) tone({ from: 500 + i * 130, to: 240, after: 0.09 + i * 0.05, length: 0.05, loud: 0.05, type: 'triangle' })
    },
    // A crumb rattling up the pipe.
    rattle() {
      if (!audio || audio.currentTime - lastRattle < 0.022) return
      lastRattle = audio.currentTime
      const hz = 900 + Math.random() * 1500
      tone({ from: hz, to: hz * 1.6, length: 0.045, loud: 0.11, type: 'square', vowel: [[1800, 1.2], [3600, 0.8]] })
      tone({ from: hz * 0.5, to: hz * 0.8, after: 0.05, length: 0.04, loud: 0.05, type: 'triangle' })
    },
    // Someone nearly eaten by the vacuum.
    slurp() {
      tone({ from: 180, to: 900, length: 0.28, loud: 0.2, type: 'sawtooth', vowel: [[700, 1.4], [1900, 0.9]] })
      tone({ from: 1100, to: 260, after: 0.3, length: 0.09, loud: 0.16, type: 'triangle' })
    },

    // The washing machine taking a big wet bite and sloshing it round.
    wash() {
      tone({ from: 300, to: 90, length: 0.16, loud: 0.3, type: 'sawtooth', vowel: [[600, 1.6], [1200, 0.8]] })
      for (let i = 0; i < 7; i++) hiss({ hz: 500 + 350 * (i % 2), length: 0.14, loud: 0.16, after: 0.15 + i * 0.11, q: 1.6 })
    },
    // Spitting out a whole vacuum bag.
    ptooey() {
      hiss({ hz: 1500, length: 0.5, loud: 0.24, q: 0.6 })
      tone({ from: 240, to: 80, length: 0.45, loud: 0.24, type: 'sawtooth', vowel: VOWELS[1] })
      for (let i = 0; i < 12; i++) tone({ from: 700 + Math.random() * 1500, to: 400, after: 0.06 + i * 0.038, length: 0.04, loud: 0.06, type: 'square', vowel: [[1800, 1.2], [3600, 0.8]] })
    },
    munch() {
      for (let i = 0; i < 4; i++) {
        hiss({ hz: 1300 - i * 120, length: 0.07, loud: 0.2, after: i * 0.13, q: 1.2 })
        tone({ from: 190, to: 120, length: 0.08, loud: 0.14, after: i * 0.13, type: 'sawtooth', vowel: VOWELS[2] })
      }
    },
    // Snacks: a crunch that climbs with each bite, a glug, a yawn when Clean is pooped and a happy sigh after.
    bite(count) {
      hiss({ hz: 1700 + count * 350, length: 0.08, loud: 0.26, q: 0.9 })
      tone({ from: 260 + count * 60, to: 150, length: 0.09, loud: 0.17, type: 'sawtooth', vowel: VOWELS[2] })
    },
    glug(count) {
      tone({ from: 210 + count * 50, to: 420 + count * 90, length: 0.13, loud: 0.26 })
      tone({ from: 130, to: 80, after: 0.1, length: 0.07, loud: 0.14 })
    },
    yawn() {
      tone({ from: 190, to: 330, length: 0.45, loud: 0.15, attack: 0.15, type: 'sawtooth', vowel: VOWELS[0] })
      tone({ from: 330, to: 120, after: 0.42, length: 0.75, loud: 0.17, attack: 0.05, type: 'sawtooth', vowel: VOWELS[2] })
    },
    ahh() {
      tone({ from: 300, to: 210, length: 0.5, loud: 0.17, attack: 0.04, type: 'sawtooth', vowel: VOWELS[0] })
      ;[4, 7, 12].forEach((n, i) => tone({ from: note(n, 523.3), after: 0.05 + i * 0.07, length: 0.4, loud: 0.1, type: 'triangle' }))
    },
    // A promotion: a very small, very proud kazoo band.
    promoted() {
      const tune = [[0, 0], [0, 0.13], [0, 0.26], [5, 0.4], [9, 0.66], [7, 0.86], [12, 1.02]]
      for (const [n, after] of tune) {
        tone({ from: note(n, 330), to: note(n, 336), after, length: n === 12 ? 0.8 : 0.16, loud: 0.17, attack: 0.02, type: 'sawtooth', vowel: VOWELS[1] })
        tone({ from: note(n - 12, 330), after, length: n === 12 ? 0.7 : 0.13, loud: 0.12, type: 'triangle' })
      }
      hiss({ hz: 5200, length: 0.7, loud: 0.07, after: 1.02, type: 'highpass' })
    },
    // A whoopee cushion. There's no other word for it.
    toot() {
      const hz = 88 + Math.random() * 34
      for (let i = 0; i < 11; i++) tone({ from: hz * (1.5 - i * 0.03 + Math.random() * 0.1), to: hz * (1.1 - i * 0.03), after: i * 0.052, length: 0.06, loud: 0.42 - i * 0.024, type: 'sawtooth', vowel: [[430, 1.7], [980, 1]] })
      tone({ from: hz * 1.1, to: hz * 2.3, after: 0.58, length: 0.12, loud: 0.12, type: 'sawtooth', vowel: [[700, 1.6], [1500, 1]] })
    },
    // Air on its way out of somebody, one flutter at a time. empty: from 0 to 1, and it only gets higher.
    raspberry(empty) {
      const hz = 105 + empty * 210 + Math.random() * 26
      tone({ from: hz * 1.12, to: hz * 0.86, length: 0.09, loud: 0.75, type: 'sawtooth', vowel: [[620 + empty * 700, 1.5], [1600 + empty * 900, 0.8]] })
      hiss({ hz: 1500 + empty * 2200, length: 0.09, loud: 0.2, q: 0.6 })
    },
    // A sad, stuffed little parp: this tool is full.
    stuffed() {
      tone({ from: 260, to: 150, length: 0.22, loud: 0.2, type: 'sawtooth', vowel: VOWELS[2] })
      tone({ from: 170, to: 88, after: 0.24, length: 0.4, loud: 0.22, type: 'sawtooth', vowel: VOWELS[2] })
    },

    // speed in meters per second; cleanliness lifts the pitch
    scrub(speed, cleanliness) {
      if (!scrub) return
      const strength = Math.min(1, speed / 2.2)
      scrub.gain.gain.setTargetAtTime(strength * 0.2, audio.currentTime, 0.03)
      scrub.band.frequency.setTargetAtTime(900 + strength * 1500 + cleanliness * 900, audio.currentTime, 0.04)
    },

    // How fast the wagon goes. In the air she's quiet, and on the water she only hisses.
    wheels(speed, { flying = false, afloat = false } = {}) {
      if (!wheels) return
      const strength = Math.min(1, speed / 11)
      wheels.roll.gain.setTargetAtTime(flying ? 0 : strength * (afloat ? 0.12 : 0.27), audio.currentTime, flying ? 0.02 : 0.06)
      wheels.road.frequency.setTargetAtTime(afloat ? 1500 : 150 + 620 * strength, audio.currentTime, 0.08)
    },
    // The one that squeaks.
    axle(speed) {
      const hz = 1250 + speed * 45 + Math.random() * 90
      tone({ from: hz, to: hz * 1.25, length: 0.05, loud: 0.022, type: 'triangle' })
    },
    honk() {
      for (const [after, hz] of [[0, 370], [0.13, 392]]) tone({ from: hz * 1.04, to: hz * 0.96, after, length: 0.12, loud: 0.42, type: 'sawtooth', vowel: [[620, 1.7], [1500, 0.8]] })
    },
    // Up on a slide whistle, and down again.
    whee(seconds = 0.6) {
      tone({ from: 620, to: 1750, length: seconds * 0.55, loud: 0.1, attack: 0.02 })
      tone({ from: 1750, to: 560, after: seconds * 0.55, length: seconds * 0.6, loud: 0.1, attack: 0.02 })
    },
    // Wood meets something that isn't moving.
    clonk(hard = 1) {
      const loud = Math.min(1, 0.35 + hard * 0.08)
      tone({ from: 210, to: 74, length: 0.16, loud: 0.42 * loud, type: 'triangle' })
      tone({ from: 460, to: 210, length: 0.07, loud: 0.22 * loud, type: 'square', vowel: [[700, 1.5], [1800, 0.7]] })
      hiss({ hz: 1500, length: 0.06, loud: 0.3 * loud, q: 0.7 })
      tone({ from: 240, to: 520, after: 0.07, length: 0.2, loud: 0.17 * loud, type: 'triangle' }) // boing
    },

    // One note each time the rag changes direction. The tune climbs as the desk gets cleaner.
    squeak(height = 1) {
      if (!audio || audio.currentTime - last < 0.085) return
      last = audio.currentTime
      step = Math.max(0, Math.min(4, step + [-1, 1, 1, 2, -2][Math.floor(Math.random() * 5)]))
      const place = Math.floor(height * 6) + step
      const hz = note(SCALE[place % 5] + 12 * Math.floor(place / 5), 392)
      tone({ from: hz * 0.93, to: hz * 1.02, type: 'triangle', length: 0.17, loud: 0.17 })
      tone({ from: hz * 1.9, to: hz * 2.05, type: 'sine', length: 0.09, loud: 0.05 })
    },

    giggle(pitch = 330) {
      const count = 4 + Math.floor(Math.random() * 4)
      for (let i = 0; i < count; i++) {
        const hz = pitch * (1.35 - i * 0.055 + Math.random() * 0.1)
        tone({ from: hz * 1.12, to: hz * 0.88, type: 'sawtooth', after: i * 0.105, length: 0.085, loud: 0.17, vowel: VOWELS[1] })
        hiss({ hz: 2600, length: 0.04, loud: 0.03, after: i * 0.105 })
      }
    },

    babble(pitch) {
      if (audio) talked = audio.currentTime
      const hz = pitch * (0.88 + Math.random() * 0.34)
      tone({ from: hz, to: hz * (0.88 + Math.random() * 0.22), type: 'sawtooth', length: 0.085, loud: 0.15, vowel: VOWELS[Math.floor(Math.random() * 4)] })
    },

    finished() {
      ;[0, 4, 7, 12, 16, 19, 24].forEach((n, i) => {
        tone({ from: note(n, 523.3), after: i * 0.075, length: 0.7, loud: 0.16, type: 'triangle' })
        tone({ from: note(n, 1046.5), after: i * 0.075 + 0.02, length: 0.4, loud: 0.05 })
      })
      hiss({ hz: 6500, length: 0.9, loud: 0.05, after: 0.1, type: 'highpass' })
    },

    burp() {
      tone({ from: 130, to: 62, type: 'sawtooth', length: 0.5, loud: 0.42, vowel: VOWELS[2] })
      tone({ from: 71, to: 44, type: 'square', length: 0.45, loud: 0.1 })
      for (let i = 0; i < 8; i++) tone({ from: 500 + Math.random() * 700, to: 1500, after: 0.25 + i * 0.06, length: 0.06, loud: 0.05 })
    },

    quack() {
      for (const after of [0, 0.17]) tone({ from: 560, to: 380, type: 'sawtooth', after, length: 0.14, loud: 0.34, vowel: [[1100, 1.7], [2400, 1]] })
    },

    squirt() {
      hiss({ hz: 5200, length: 0.16, loud: 0.2, q: 0.7 })
      hiss({ hz: 2300, length: 0.07, loud: 0.12, q: 1.4 })
      tone({ from: 240, to: 130, length: 0.05, loud: 0.09, type: 'square' })
    },
    // The rag gluing itself to slime.
    schlup() {
      tone({ from: 420, to: 90, length: 0.2, loud: 0.24, vowel: [[500, 1.6], [1300, 0.9]], type: 'sawtooth' })
      hiss({ hz: 900, length: 0.12, loud: 0.12, q: 3 })
    },
    // A stomach that wants a word.
    rumble() {
      for (const [after, from, to, length] of [[0, 62, 96, 0.3], [0.24, 92, 58, 0.34], [0.56, 66, 118, 0.2], [0.72, 110, 50, 0.46]]) {
        tone({ from, to, after, length, loud: 0.17, attack: 0.05, type: 'sawtooth', vowel: [[210, 1.5], [430, 0.9]] })
        hiss({ hz: 190, length, loud: 0.08, after, q: 1.6 })
      }
    },
    eek() {
      const hz = 1500 + Math.random() * 500
      tone({ from: hz, to: hz * 1.35, length: 0.2, loud: 0.07, type: 'square', vowel: [[2400, 1.4], [3400, 0.8]] })
    },
    germPop() {
      tone({ from: 1500, to: 300, length: 0.13, loud: 0.12, type: 'triangle' })
      hiss({ hz: 3200, length: 0.04, loud: 0.12 })
    },
    // Tiny voices going "nyeh nyeh nyeh".
    jeer() {
      for (let i = 0; i < 6; i++) {
        const hz = (i % 2 ? 760 : 950) * (0.97 + Math.random() * 0.06)
        tone({ from: hz, to: hz * 0.94, after: 0.12 + i * 0.13, length: 0.11, loud: 0.09, type: 'sawtooth', vowel: [[900, 1.4], [2700, 1.2]] })
      }
    },
    // Somebody else's doorbell.
    bell: () => [16, 12].forEach((n, i) => tone({ from: note(n, 523.3), after: i * 0.32, length: 0.9, loud: 0.09 })),
    // Turning your back on somebody, out loud.
    huff: () => (hiss({ hz: 1500, length: 0.28, loud: 0.09, q: 0.7 }), tone({ from: 620, to: 300, length: 0.3, loud: 0.06, type: 'square', vowel: [[800, 1.2], [2000, 0.6]] })),
    // One triangle, hit once, by somebody who waited a very long time for it.
    ting() {
      for (const [times, length, loud] of [[1, 2.6, 0.1], [2.76, 1.7, 0.05], [5.4, 0.9, 0.03]]) tone({ from: 1568 * times, after: 0, length, loud, attack: 0.002 })
      hiss({ hz: 7000, length: 0.03, loud: 0.06, type: 'highpass' })
    },
    // A pizza wheel through something juicy. high: from 0 to 1.
    zing(high = Math.random()) {
      tone({ from: 1500 + high * 900, to: 3100 + high * 700, length: 0.11, loud: 0.045, type: 'triangle' })
      hiss({ hz: 5200, length: 0.07, loud: 0.09, type: 'highpass' })
      hiss({ hz: 1100, length: 0.08, loud: 0.12, q: 1.2, after: 0.04 })
    },
    // Fruit arrives. near: from 0 to 1.
    squish(near = 1) {
      const loud = 0.25 + near * 0.75
      hiss({ hz: 620 + Math.random() * 300, length: 0.13, loud: 0.2 * loud, q: 0.8 })
      tone({ from: 260 + Math.random() * 80, to: 85, length: 0.12, loud: 0.17 * loud })
      tone({ from: 520, to: 230, after: 0.06, length: 0.06, loud: 0.04 * loud, type: 'triangle' })
    },
    // A coconut on an orange: two hollow knocks, a wobble, and some birds.
    bonk() {
      tone({ from: 560, to: 390, length: 0.1, loud: 0.42, type: 'triangle' })
      tone({ from: 1120, to: 800, length: 0.05, loud: 0.16 })
      hiss({ hz: 1700, length: 0.04, loud: 0.3, q: 1.2 })
      tone({ from: 480, to: 330, after: 0.13, length: 0.09, loud: 0.17, type: 'triangle' })
      for (let i = 0; i < 6; i++) tone({ from: 190 - i * 12, to: 260 - i * 16, after: 0.1 + i * 0.09, length: 0.09, loud: 0.13 - i * 0.018, type: 'triangle' })
      for (let i = 0; i < 7; i++) tone({ from: 2300 + (i % 3) * 330, to: 2900 + (i % 2) * 300, after: 0.55 + i * 0.12, length: 0.07, loud: 0.035 })
    },
    // One slow slice on a wooden counter.
    tok() {
      tone({ from: 330, to: 210, length: 0.06, loud: 0.13, type: 'triangle' })
      hiss({ hz: 1500, length: 0.03, loud: 0.09, q: 1 })
    },
    // Three judges. high: from 0 to 1.
    hoot(high = 0.5) {
      const hz = 300 + high * 260
      tone({ from: hz * 0.9, to: hz, length: 0.12, loud: 0.12, type: 'triangle' })
      tone({ from: hz * 1.02, to: hz * 0.86, after: 0.17, length: 0.34, loud: 0.14, type: 'triangle' })
    },
    // A plug coming out in the middle of a song.
    unplugged() {
      tone({ from: 700, to: 38, length: 0.75, loud: 0.17, type: 'sawtooth', vowel: [[520, 1.2], [1100, 0.6]] })
      hiss({ hz: 4200, length: 0.05, loud: 0.2 })
    },
    chime: () => [7, 12, 16].forEach((n, i) => tone({ from: note(n, 523.3), after: i * 0.06, length: 0.35, loud: 0.09 })),

    // Laundry: a throw, a soft landing, a basket, and a bedsheet snapping flat.
    whoosh() {
      hiss({ hz: 700, length: 0.12, loud: 0.12, q: 1.1 })
      hiss({ hz: 1500, length: 0.2, loud: 0.13, after: 0.05, q: 0.9 })
    },
    flop(loud) {
      hiss({ hz: 380, length: 0.09, loud: 0.5 * loud, q: 0.8 })
      tone({ from: 140, to: 70, length: 0.09, loud: 0.5 * loud })
    },
    swish() {
      hiss({ hz: 2600, length: 0.22, loud: 0.16, q: 0.8 })
      ;[0, 4, 7].forEach((n, i) => tone({ from: note(n, 784), after: 0.05 + i * 0.06, length: 0.3, loud: 0.11, type: 'triangle' }))
    },
    fwump() {
      hiss({ hz: 900, length: 0.3, loud: 0.26, q: 0.5 })
      hiss({ hz: 2400, length: 0.09, loud: 0.2, after: 0.07, q: 0.9 })
      tone({ from: 120, to: 52, after: 0.1, length: 0.2, loud: 0.3 })
    },

    // The phone is a bar of soap, so it rings in bubbles.
    ring() {
      for (let burst = 0; burst < 2; burst++) {
        for (let i = 0; i < 8; i++) {
          const hz = note([12, 16, 19, 16][i % 4], 523.3)
          tone({ from: hz * 0.9, to: hz * 1.12, after: burst * 0.62 + i * 0.058, length: 0.09, loud: 0.13, type: 'triangle' })
        }
      }
    },
    pickup() {
      tone({ from: 300, to: 900, length: 0.09, loud: 0.17 })
      tone({ from: 700, to: 1500, after: 0.08, length: 0.08, loud: 0.12 })
    },
    hangup() {
      tone({ from: 900, to: 420, length: 0.09, loud: 0.15 })
      tone({ from: 500, to: 180, after: 0.09, length: 0.12, loud: 0.15 })
    },
    // Hand gel, by the fistful.
    sploort() {
      tone({ from: 150, to: 460, length: 0.2, loud: 0.3, type: 'sawtooth', vowel: VOWELS[2] })
      hiss({ hz: 1100, length: 0.16, loud: 0.2, q: 2.2, after: 0.05 })
      tone({ from: 520, to: 210, after: 0.2, length: 0.12, loud: 0.16 })
    },
    // Something squeezing through the wall of a soap bubble.
    bloop() {
      tone({ from: 160, to: 720, length: 0.22, loud: 0.24 })
      tone({ from: 420, to: 1500, after: 0.16, length: 0.12, loud: 0.1 })
    },
    // Money: one coin or bill landing, and the register that sent them.
    coin(worth) {
      const hz = note(SCALE[Math.floor(Math.random() * 5)] + (worth > 1 ? 12 : 19), 784)
      tone({ from: hz, length: 0.06, loud: 0.1, type: 'square' })
      tone({ from: hz * 1.34, after: 0.055, length: 0.32, loud: 0.12, type: 'triangle' })
    },
    register() {
      hiss({ hz: 3400, length: 0.06, loud: 0.24 })
      hiss({ hz: 1900, length: 0.05, loud: 0.2, after: 0.07 })
      for (const n of [12, 19, 24]) tone({ from: note(n, 784), after: 0.13, length: 0.9, loud: 0.09, type: 'triangle' })
    },
    // The truth, spreading across the floor.
    reveal() {
      tone({ from: 90, to: 1300, length: 1.5, loud: 0.12, attack: 0.3, type: 'sawtooth', vowel: VOWELS[1] })
      hiss({ hz: 1800, length: 1.6, loud: 0.1, q: 0.6 })
      ;[0, 3, 6, 9, 12, 15].forEach((n, i) => tone({ from: note(n, 392), to: note(n, 384), after: 0.15 + i * 0.16, length: 0.5, loud: 0.09, type: 'triangle' }))
    },
    // Enter Vlad.
    organ() {
      ;[[0, 0, 0.16], [-1, 0.17, 0.14], [0, 0.33, 1.1]].forEach(([n, after, length]) => {
        for (const octave of [-24, -12, 0, 3, 7]) tone({ from: note(n + octave, 293.7), after, length, loud: 0.055, attack: 0.02, type: 'square', vowel: [[600, 1], [1500, 0.7]] })
      })
    },
    fanfare: () => [0, 4, 7, 12].forEach((n, i) => tone({ from: note(n, 523.3), after: i * 0.09, length: i === 3 ? 0.5 : 0.1, loud: 0.12, type: 'square', vowel: VOWELS[3] })),
    door() {
      tone({ from: 220, to: 330, length: 0.24, loud: 0.09, type: 'sawtooth', vowel: VOWELS[3] })
      tone({ from: 130, to: 62, after: 0.3, length: 0.13, loud: 0.3 })
      hiss({ hz: 500, length: 0.08, loud: 0.18, after: 0.3 })
    },

    // A door that opens by itself, and is proud of it.
    swing(open) {
      hiss({ hz: open ? 1500 : 800, length: 0.16, loud: 0.07, q: 0.8 })
      ;(open ? [[392, 0], [587, 0.07]] : [[494, 0.05], [330, 0.14]]).forEach(([hz, after]) => tone({ from: hz, to: hz * 1.02, after, length: 0.12, loud: 0.045, type: 'triangle' }))
      if (!open) tone({ from: 120, to: 60, after: 0.32, length: 0.1, loud: 0.12 })
    },
    // Misty, doing her job.
    spritz: () => [0, 0.09, 0.18].forEach((after) => hiss({ hz: 4200, length: 0.34, loud: 0.09, after, q: 0.5, type: 'highpass' })),
    // Something with a clock in it. Or a jar with a lid.
    tick: () => tone({ from: 1900, to: 1500, length: 0.025, loud: 0.05, type: 'square', vowel: [[1800, 1.4], [3200, 0.6]] }),
    bong: () => [1, 2.02, 2.97].forEach((times, i) => tone({ from: 131 * times, length: 1.5 - i * 0.4, loud: 0.13 - i * 0.04 })),
    // DONNNNG. Metal the size of a door, and everything in the room that hums along.
    gong(up = true) {
      ;[[1, 3.4, 0.16], [1.51, 2.6, 0.09], [2.03, 2.2, 0.075], [2.74, 1.5, 0.05], [3.76, 1.1, 0.03], [5.1, 0.6, 0.02]].forEach(([times, length, loud], i) => {
        tone({ from: 98 * times * 1.012, to: 98 * times, length, loud, attack: 0.008 + i * 0.012, type: i ? 'sine' : 'triangle' })
        tone({ from: 98.9 * times, to: 98.5 * times, length: length * 0.8, loud: loud * 0.5, attack: 0.03 })
      })
      hiss({ hz: 420, length: 0.16, loud: 0.12, q: 0.7 })
      hiss({ hz: 3800, length: 1.1, loud: 0.022, after: 0.05, q: 0.5 })
      // And his weight, on the way out or on the way back in.
      const steps = up ? [0, 4, 7, 12, 16, 19, 24] : [19, 12, 7, 4, 0]
      steps.forEach((n, i) => tone({ from: note(n, up ? 523.3 : 261.6), after: 0.28 + i * 0.075, length: 0.5, loud: 0.05, attack: 0.02 }))
    },
    // One flap of two rubber gloves.
    flap() {
      hiss({ hz: 520, length: 0.16, loud: 0.34, q: 0.8 })
      hiss({ hz: 900, length: 0.12, loud: 0.18, after: 0.05, q: 0.9 })
      tone({ from: 330, to: 560, length: 0.14, loud: 0.08 })
    },
    bok() {
      const word = (after, from, to, length) => tone({ from, to, after, length, loud: 0.2, attack: 0.008, type: 'sawtooth', vowel: [[900, 1.4], [2100, 0.7]] })
      word(0, 420, 360, 0.06)
      word(0.11, 430, 370, 0.06)
      word(0.24, 460, 780, 0.2)
    },
    // A lady, with a cork in her. size: up to 1, and then it moves buildings.
    hic(size) {
      tone({ from: 300 + size * 60, to: 980 + size * 420, length: 0.09, loud: 0.13 + size * 0.08, attack: 0.004, type: 'sawtooth', vowel: [[620, 1.4], [2300, 0.9]] })
      tone({ from: 1500, to: 1900, after: 0.085, length: 0.025, loud: 0.12, type: 'square' })
      hiss({ hz: 3000, after: 0.08, length: 0.03, loud: 0.16 })
      if (size > 0.5) tone({ from: 150, to: 48, length: 0.3, loud: 0.3 * size })
    },
    // Meant to be frightening.
    boo() {
      tone({ from: 210, to: 330, length: 0.1, loud: 0.2, attack: 0.01, type: 'sawtooth', vowel: [[320, 1.6], [800, 0.7]] })
      tone({ from: 330, to: 170, after: 0.1, length: 0.42, loud: 0.22, type: 'sawtooth', vowel: [[320, 1.6], [760, 0.7]] })
    },
    // Somebody in a glass, having the time of her life.
    cackle() {
      tone({ from: 520, to: 760, length: 0.14, loud: 0.247, type: 'sawtooth', vowel: [[800, 1.5], [2500, 0.9]] })
      for (let i = 0; i < 7; i++) {
        const hz = 900 - i * 62 + (i % 2) * 40
        tone({ from: hz * 1.16, to: hz * 0.9, after: 0.16 + i * 0.092, length: 0.075, loud: 0.247 - i * 0.008, type: 'sawtooth', vowel: [[780, 1.5], [2400, 0.9]] })
      }
      tone({ from: 480, to: 940, after: 0.86, length: 0.2, loud: 0.171, type: 'sawtooth', vowel: [[420, 1.5], [2700, 0.8]] })
    },
    // A very big man, singing to his vegetables. Low, so nothing bursts.
    croon() {
      ;[[-12, 0, 0.9], [-9, 0.95, 0.45], [-7, 1.42, 0.45], [-5, 1.9, 1.5]].forEach(([n, after, length]) => {
        tone({ from: note(n - 0.4, 130.8), to: note(n, 130.8), after, length, loud: 0.15, attack: 0.09, type: 'sawtooth', vowel: [[290, 1.9], [780, 0.6]] })
        tone({ from: note(n, 131.6), after, length, loud: 0.05, attack: 0.14, type: 'triangle' })
      })
    },
    // The small one. It isn't small.
    highNote() {
      const o = [[460, 1.8], [1050, 1.1], [2700, 0.8]]
      tone({ from: 392, to: 1046, length: 0.42, loud: 0.221, attack: 0.05, type: 'sawtooth', vowel: o })
      for (let i = 0; i < 12; i++) tone({ from: i % 2 ? 1075 : 1018, to: i % 2 ? 1018 : 1075, after: 0.4 + i * 0.088, length: 0.105, loud: 0.204 + i * 0.004, attack: 0.012, type: 'sawtooth', vowel: o })
      tone({ from: 2093, after: 0.7, length: 0.8, loud: 0.037, attack: 0.3 })
    },
    // Something is building up in there. which: the first, the second, or the big one.
    ah(which) {
      const [hz, length] = [[240, 0.36], [292, 0.38], [350, 0.72]][which]
      tone({ from: hz * 0.8, to: hz * 1.12, length, loud: 0.15 + which * 0.03, attack: length * 0.55, type: 'sawtooth', vowel: VOWELS[0] })
      hiss({ hz: 1500 + which * 500, length, loud: 0.05 + which * 0.02, q: 0.8 })
      for (let i = 0; i < 4; i++) tone({ from: 300 + which * 90 + i * 60, to: 380 + which * 110 + i * 80, after: i * length * 0.22, length: 0.07, loud: 0.05 }) // the bubble gets bigger
    },
    // And out it comes.
    choo() {
      hiss({ hz: 3600, length: 0.16, loud: 0.42, q: 0.7 })
      hiss({ hz: 900, length: 0.42, loud: 0.3, q: 0.5, after: 0.09 })
      tone({ from: 620, to: 190, after: 0.1, length: 0.46, loud: 0.3, attack: 0.012, type: 'sawtooth', vowel: [[330, 1.8], [900, 0.9]] })
      tone({ from: 150, to: 48, after: 0.09, length: 0.22, loud: 0.26 })
      for (let i = 0; i < 16; i++) tone({ from: 480 + Math.random() * 900, to: 900 + Math.random() * 1200, after: 0.28 + i * 0.045 + Math.random() * 0.03, length: 0.05, loud: 0.055 })
    },
    // A feather, somewhere it shouldn't be.
    tickle() {
      for (let i = 0; i < 9; i++) hiss({ hz: 3000 + (i % 2) * 1300, length: 0.06, loud: 0.13, after: i * 0.085, q: 1.5 })
      ;[0, 3, 0, 4].forEach((n, i) => tone({ from: note(n + 12, 330), to: note(n + 13, 330), after: 0.12 + i * 0.15, length: 0.1, loud: 0.2, type: 'sawtooth', vowel: VOWELS[1] }))
    },
    // Air mail, still on its way down.
    incoming(seconds) {
      tone({ from: 1900, to: 420, length: seconds, loud: 0.075, attack: 0.12 })
      tone({ from: 1915, to: 428, length: seconds, loud: 0.035, attack: 0.2, type: 'triangle' })
    },
    // And there it is.
    delivery() {
      tone({ from: 118, to: 36, length: 0.42, loud: 0.5 })
      hiss({ hz: 260, length: 0.3, loud: 0.5, q: 0.6 })
      hiss({ hz: 1800, length: 0.09, loud: 0.3, q: 0.6 })
      for (let i = 0; i < 5; i++) tone({ from: 760 - i * 90, to: 300, after: 0.16 + i * 0.075, length: 0.045, loud: 0.07, type: 'triangle' }) // gravel
    },
    // Something golden, coming down on something clean.
    bless() {
      ;[0, 4, 7, 11, 14, 19].forEach((n, i) => tone({ from: note(n, 262), after: i * 0.09, length: 2.4 - i * 0.2, loud: 0.062, attack: 0.05, type: 'triangle' }))
      ;[0, 7, 12, 16].forEach((n) => tone({ from: note(n, 262), after: 0.35, length: 2.3, loud: 0.034, attack: 0.5, type: 'sawtooth', vowel: [[760, 1.5], [1200, 0.8]] }))
      for (let i = 0; i < 9; i++) tone({ from: note([0, 4, 7, 12][i % 4] + 24, 262), after: 0.5 + i * 0.13, length: 0.2, loud: 0.028, type: 'triangle' })
    },
    // Two hundred years old, forty centimeters tall.
    sigh() {
      hiss({ hz: 900, length: 1.1, loud: 0.05, q: 0.6 })
      tone({ from: 430, to: 210, length: 1.1, loud: 0.07, attack: 0.18, type: 'sawtooth', vowel: [[520, 1.4], [1100, 0.5]] })
    },
    om() {
      ;[1, 1.5, 2.01].forEach((times, i) => tone({ from: 131 * times, length: 2.6, loud: 0.06 - i * 0.014, attack: 0.5, type: 'sawtooth', vowel: [[320, 1.8], [760, 0.6]] }))
    },
    // Whatever they're saying in there, it's about gravy.
    mumble() {
      for (let i = 0; i < 6; i++) tone({ from: 190 + Math.random() * 90, to: 170 + Math.random() * 60, after: i * 0.13, length: 0.1, loud: 0.05, attack: 0.02, type: 'sawtooth', vowel: [[380, 1.6], [800, 0.4]] })
    },
    clink() {
      ;[2093, 3140].forEach((hz, i) => tone({ from: hz, length: 0.22 - i * 0.08, loud: 0.03, after: i * 0.012 }))
    },
    plink() {
      tone({ from: 2637, length: 0.12, loud: 0.035 })
      tone({ from: 600, to: 1300, after: 0.42, length: 0.09, loud: 0.06 })
    },
    // Water from a tap, or down a drain.
    trickle(seconds = 1) {
      hiss({ hz: 1500, length: seconds, loud: 0.06, q: 0.7 })
      for (let i = 0; i < seconds * 14; i++) {
        const hz = 420 + Math.random() * 700
        tone({ from: hz, to: hz * 1.5, after: Math.random() * seconds, length: 0.05, loud: 0.05 })
      }
    },
    // Two rubber gloves, meeting halfway.
    clap: () => [900, 2300].forEach((hz) => hiss({ hz, length: 0.06, loud: 0.3, q: 0.8 })),
    // A washing machine thinking hard.
    tumble: () => [0, 0.16, 0.34, 0.54, 0.78].forEach((after, i) => tone({ from: 105 - i * 6, to: 58, after, length: 0.12, loud: 0.2 - i * 0.025 })),
    // A small flame having a big idea.
    fwoomp() {
      hiss({ hz: 260, length: 0.9, loud: 0.7, q: 0.4 })
      hiss({ hz: 1500, length: 0.45, loud: 0.3, q: 0.5, after: 0.05 })
      tone({ from: 58, to: 190, length: 0.4, loud: 0.42, attack: 0.05 })
      tone({ from: 190, to: 60, after: 0.36, length: 0.4, loud: 0.2 })
    },
    // Somebody falls into something wet. All of them.
    plunge() {
      hiss({ hz: 900, length: 0.5, loud: 0.45, q: 0.4 })
      hiss({ hz: 2600, length: 0.9, loud: 0.22, q: 0.5, after: 0.12 })
      tone({ from: 170, to: 48, length: 0.35, loud: 0.36 })
      for (let i = 0; i < 9; i++) tone({ from: 500 + Math.random() * 500, to: 260, after: 0.3 + i * 0.07, length: 0.05, loud: 0.1 })
    },
    // One gulp of a pool.
    gurgle() {
      tone({ from: 130, to: 330, length: 0.13, loud: 0.2 })
      tone({ from: 260, to: 120, after: 0.12, length: 0.1, loud: 0.14 })
    },
    // Something stretchy, on its way to being too long. far: 0 to 1.
    stretch: (far) => tone({ from: 110 + far * 260, to: 128 + far * 330, length: 0.17, loud: 0.09, attack: 0.03, type: 'sawtooth', vowel: [[380, 1.8], [900, 0.8]] }),
    // A rope over a squeaky wheel, letting something heavy down.
    winch() {
      for (let i = 0; i < 9; i++) tone({ from: 700 + (i % 2) * 260, to: 900 + (i % 2) * 200, after: i * 0.17, length: 0.09, loud: 0.05, type: 'triangle' })
      tone({ from: 300, to: 130, length: 1.5, loud: 0.06, attack: 0.1, type: 'triangle' })
      ;[12, 16, 19, 24].forEach((n, i) => tone({ from: note(n, 1046.5), after: 1.45 + i * 0.05, length: 0.6, loud: 0.035 }))
    },
    // The biggest cork there is.
    uncork() {
      tone({ from: 190, to: 1500, length: 0.1, loud: 0.42 })
      tone({ from: 90, to: 40, length: 0.3, loud: 0.4 })
      hiss({ hz: 1500, length: 0.16, loud: 0.3, q: 0.6 })
      for (let i = 0; i < 7; i++) tone({ from: 240 + i * 60, to: 520 + i * 50, after: 0.16 + i * 0.07, length: 0.08, loud: 0.13 - i * 0.012, type: 'triangle' })
    },
    // A lake going down a drain, and the last slurp of it.
    swallow(seconds) {
      hiss({ hz: 420, length: seconds, loud: 0.3, q: 0.5 })
      for (let i = 0; i < seconds * 7; i++) tone({ from: 90 + Math.random() * 60, to: 220 + i * 7 + Math.random() * 90, after: i / 7 + Math.random() * 0.07, length: 0.09, loud: 0.13 })
      tone({ from: 160, to: 900, after: seconds, length: 0.5, loud: 0.16, type: 'sawtooth', vowel: [[500, 1.6], [1300, 1]] })
    },
    // Wading.
    slosh() {
      hiss({ hz: 620 + Math.random() * 260, length: 0.24, loud: 0.14, q: 0.8 })
      tone({ from: 210 + Math.random() * 80, to: 110, length: 0.12, loud: 0.08 })
    },
    // A wet somebody, being squeezed.
    squelch() {
      tone({ from: 300 + Math.random() * 120, to: 120, length: 0.16, loud: 0.13, type: 'sawtooth', vowel: VOWELS[2] })
      hiss({ hz: 1300, length: 0.12, loud: 0.12, q: 1.4 })
    },
    // One short breath of a garden hose.
    sprinkle() {
      hiss({ hz: 3400 + Math.random() * 700, length: 0.16, loud: 0.085, q: 0.6 })
      if (Math.random() < 0.5) tone({ from: 700 + Math.random() * 700, to: 1500, length: 0.04, loud: 0.03 })
    },
    // A whole lawn, going pop. One flower at a time.
    bloom: (high = 0) => tone({ from: 520 * 2 ** (high / 12), to: 780 * 2 ** (high / 12), length: 0.09, loud: 0.07, type: 'triangle' }),
    // Fire, one crack at a time. size: 0 to 1.
    crackle(size = 1) {
      hiss({ hz: 1400 + Math.random() * 2600, length: 0.025 + Math.random() * 0.03, loud: 0.07 + 0.1 * size, q: 1.6 })
      if (Math.random() < 0.3) hiss({ hz: 240, length: 0.4, loud: 0.05 + 0.12 * size, q: 0.6 })
    },
    // One short breath of an extinguisher. Many of them make a long one.
    foam() {
      hiss({ hz: 2600 + Math.random() * 500, length: 0.2, loud: 0.12, q: 0.5 })
      hiss({ hz: 700, length: 0.16, loud: 0.08, q: 0.8 })
    },
    pssh() {
      hiss({ hz: 4200, length: 1.9, loud: 0.3, q: 0.4, type: 'highpass' })
      hiss({ hz: 900, length: 0.9, loud: 0.24, q: 0.6 })
      tone({ from: 520, to: 70, length: 1.1, loud: 0.13, type: 'sawtooth', vowel: VOWELS[1] })
    },
    // Kernels, popping. The more there are, the faster it gets, and then it dies down.
    popcorn(count = 1) {
      for (let i = 0; i < count; i++) {
        const after = count === 1 ? 0 : (0.5 + 0.5 * Math.cos(((i + 0.5) / count) * Math.PI) ** 3) * (0.25 + count * 0.034)
        const hz = 340 + Math.random() * 420
        tone({ from: hz, to: hz * 2.3, after, length: 0.045, loud: 0.13, type: 'triangle' })
        hiss({ hz: 1900, length: 0.03, loud: 0.13, after, q: 0.9 })
      }
    },
    steam: () => hiss({ hz: 3300, length: 0.7, loud: 0.12, q: 0.4, type: 'highpass' }),

    pop: () => tone({ from: 420, to: 1100, length: 0.07, loud: 0.12 }),
    // A big empty metal box, thumped.
    clang() {
      for (const [hz, loud] of [[196, 0.16], [311, 0.11], [523, 0.07], [809, 0.04]]) tone({ from: hz, to: hz * 0.985, length: 0.5, loud, type: 'triangle' })
      hiss({ hz: 700, length: 0.08, loud: 0.2, q: 0.8 })
    },
    // One drop, into a bucket that has heard it before.
    drip: () => (tone({ from: 480, to: 1250, length: 0.06, loud: 0.05 }), tone({ from: 260, to: 210, after: 0.03, length: 0.25, loud: 0.025, type: 'triangle' })),
    boing: () => tone({ from: 170, to: 420, length: 0.2, loud: 0.13, type: 'triangle' }),
    thud(loud = 0.2) {
      tone({ from: 150, to: 52, length: 0.14, loud })
      hiss({ hz: 320, length: 0.07, loud: loud * 0.5 })
    },
    footstep: () => hiss({ hz: 420 + Math.random() * 160, length: 0.06, loud: 0.09, q: 1.6 }),

    // --- For the story ---

    // Lemom, humming to nobody. Then somebody.
    hum() {
      ;[[4, 0, 0.3], [7, 0.32, 0.3], [11, 0.64, 0.8]].forEach(([n, after, length]) => tone({ from: note(n, 508), to: note(n, 523.3), after, length, loud: 0.13, attack: 0.05, type: 'sawtooth', vowel: [[330, 1.8], [900, 0.6]] }))
    },
    // Somebody has had ENOUGH, and she's also a kettle.
    kettle() {
      ;[[700, 1950, 0], [716, 1990, 0.02]].forEach(([from, to, after]) => tone({ from, to, after, length: 1.35, loud: 0.05, attack: 0.55, type: 'triangle' }))
      hiss({ hz: 3400, length: 1.3, loud: 0.07, q: 0.8, after: 0.25 })
      for (let i = 0; i < 9; i++) hiss({ hz: 1500, length: 0.03, loud: 0.1, after: 0.35 + i * 0.095, q: 3 }) // the lid
    },
    // And off the stove.
    cooling() {
      hiss({ hz: 2600, length: 1.5, loud: 0.2, q: 0.4 })
      tone({ from: 1500, to: 260, length: 0.9, loud: 0.07, type: 'triangle' })
      ;[0, 4, 7, 12].forEach((n, i) => tone({ from: note(n), after: 0.75 + i * 0.09, length: 0.6, loud: 0.09 }))
    },
    // Somebody likes him a bit more.
    fond() {
      ;[7, 12, 16].forEach((n, i) => tone({ from: note(n), after: i * 0.085, length: 0.5, loud: 0.1 }))
    },
    // The loudest high five anyone ever made, going round the whole house.
    smack() {
      ;[[0.42, 0], [0.14, 0.17], [0.06, 0.34]].forEach(([loud, after]) => [900, 2300].forEach((hz) => hiss({ hz, length: 0.07, loud, after, q: 0.7 })))
      tone({ from: 190, to: 70, length: 0.16, loud: 0.3 })
      ;[0, 4, 7, 11, 14].forEach((n, i) => tone({ from: note(n), after: 0.1 + i * 0.05, length: 1.3, loud: 0.07, attack: 0.02 }))
    },
    // A deep breath in, and a careful one out.
    gust(seconds) {
      for (let i = 0; i < 6; i++) hiss({ hz: 500 + i * 190, length: 0.16, loud: 0.05 + i * 0.015, after: i * 0.115, q: 1.3 })
      for (let i = 0; i < 8; i++) hiss({ hz: 1500 - i * 110, length: 0.22, loud: 0.13 - i * 0.012, after: 0.85 + (i * (seconds - 0.85)) / 8, q: 0.9 })
    },
    // Clean sings. which: the first, second or third thing he knows.
    song(which) {
      const [tune, beat] = [
        [[[7, 1], [9, 1], [7, 1], [4, 1], [0, 0.5], [2, 0.5], [4, 1], [2, 1], [0, 2]], 0.26],
        [[[0, 1], [4, 1], [7, 1.5], [9, 0.5], [7, 1], [4, 1], [2, 1], [4, 0.5], [2, 0.5], [0, 2]], 0.25],
        [[[12, 0.5], [9, 0.5], [7, 1], [9, 0.5], [7, 0.5], [4, 1], [2, 0.5], [4, 0.5], [7, 1], [0, 2]], 0.27],
      ][which % 3]
      let after = 0
      tune.forEach(([n, long], i) => {
        const hz = note(n, 261.6)
        tone({ from: hz * 0.94, to: hz, after, length: long * beat * 1.12, loud: 0.24, attack: 0.03, type: 'sawtooth', vowel: VOWELS[i % 4] })
        if (i % 2 === 0) tone({ from: note(n < 7 ? 0 : 7, 130.8), after, length: 0.4, loud: 0.07, type: 'triangle' })
        after += long * beat
      })
    },
    crinkle() {
      for (let i = 0; i < 9; i++) hiss({ hz: 3800 + Math.random() * 2600, length: 0.03, loud: 0.13, after: i * 0.032 + Math.random() * 0.02, q: 2 })
    },
    // Lemon meets baking soda.
    fizz(seconds = 1) {
      hiss({ hz: 5200, length: seconds, loud: 0.13, q: 0.5, type: 'highpass' })
      for (let i = 0; i < seconds * 22; i++) {
        const hz = 700 + Math.random() * 1700
        tone({ from: hz, to: hz * 1.7, after: Math.random() * seconds, length: 0.05, loud: 0.05 })
      }
    },
    // The kitchen going round the corner.
    trippy() {
      tone({ from: 110, to: 880, length: 1.6, loud: 0.11, attack: 0.5, type: 'triangle' })
      tone({ from: 1320, to: 165, length: 1.9, loud: 0.06, attack: 0.5 })
    },
    // Rubber glove on wet spray bottle.
    squeaky() {
      const hz = 900 + Math.random() * 250
      tone({ from: hz, to: hz * 1.7, length: 0.12, loud: 0.12, type: 'square', vowel: [[1500, 1.4], [2900, 0.9]] })
      tone({ from: hz * 1.5, to: hz * 0.9, after: 0.13, length: 0.1, loud: 0.09, type: 'square', vowel: [[1500, 1.4], [2900, 0.9]] })
    },
    snore() {
      tone({ from: 92, to: 74, length: 0.42, loud: 0.16, attack: 0.14, type: 'sawtooth', vowel: VOWELS[2] })
      tone({ from: 620, to: 980, after: 0.44, length: 0.26, loud: 0.03, attack: 0.08 })
    },
    // Somebody in town is a rooster.
    dawn() {
      ;[[7, 0, 0.13], [7, 0.16, 0.13], [12, 0.32, 0.2], [11, 0.54, 0.7]].forEach(([n, after, length]) => tone({ from: note(n, 505), to: note(n, length > 0.5 ? 440 : 540), after, length, loud: 0.17, attack: 0.02, type: 'sawtooth', vowel: VOWELS[0] }))
    },
    // Everyone who is anyone, all at once. size: 0 to 1.
    crowd(size = 1) {
      for (let i = 0; i < 16; i++) {
        const hz = 210 + Math.random() * 330
        tone({ from: hz, to: hz * 1.35, after: Math.random() * 0.35, length: 0.5 + Math.random() * 0.6, loud: 0.055 * size, attack: 0.08, type: 'sawtooth', vowel: VOWELS[i % 2 ? 0 : 3] })
      }
      for (let i = 0; i < 26; i++) hiss({ hz: 1300 + Math.random() * 1200, length: 0.035, loud: 0.09 * size, after: 0.1 + Math.random() * 1.3, q: 1.4 })
    },
    // Wood thinking about it, and wood making up its mind.
    creak() {
      for (let i = 0; i < 9; i++) tone({ from: 190 + i * 22, to: 160 + i * 26, after: i * 0.05, length: 0.045, loud: 0.05 + i * 0.012, type: 'sawtooth', vowel: [[800, 1.5], [2100, 1]] })
    },
    crack() {
      hiss({ hz: 2400, length: 0.07, loud: 0.6, q: 0.5 })
      hiss({ hz: 900, length: 0.2, loud: 0.4, q: 0.7, after: 0.015 })
      tone({ from: 320, to: 60, length: 0.16, loud: 0.4, type: 'square', vowel: [[500, 1.5], [1700, 1]] })
      for (let i = 0; i < 5; i++) tone({ from: 1300 - i * 150, to: 500, after: 0.12 + i * 0.07, length: 0.04, loud: 0.09, type: 'triangle' })
    },
    // 1 is arriving or leaving, 0 is stopping to be looked at.
    engine(going) {
      const buzz = [[190, 1.8], [620, 1], [1500, 0.4]]
      if (going) for (const [from, to, after, length] of [[70, 210, 0, 0.5], [130, 290, 0.42, 0.55], [190, 360, 0.9, 0.9]]) tone({ from, to, after, length, loud: 0.3, attack: 0.04, type: 'sawtooth', vowel: buzz })
      else for (let i = 0; i < 9; i++) tone({ from: 84, to: 62, after: i * 0.085, length: 0.07, loud: 0.24 - i * 0.02, type: 'sawtooth', vowel: buzz })
    },
    screech: () => tone({ from: 1250, to: 820, length: 0.5, loud: 0.1, attack: 0.03, type: 'sawtooth', vowel: [[1500, 1.6], [3000, 1]] }),
    // A whole puddle changing address, slowly.
    splash() {
      tone({ from: 95, to: 38, length: 0.9, loud: 0.42, attack: 0.03 })
      hiss({ hz: 520, length: 1.3, loud: 0.42, q: 0.5 })
      hiss({ hz: 2100, length: 0.9, loud: 0.2, q: 0.5, after: 0.2 })
      for (let i = 0; i < 14; i++) tone({ from: 420 + Math.random() * 300, to: 130, after: 0.75 + i * 0.075, length: 0.06, loud: 0.13 - i * 0.006 })
    },

    // What plays in the background: 'home' is the music box, and the story has its own.
    mood(next) {
      if (deck.put(next, audio?.currentTime ?? 0) && audio) nextBeat = audio.currentTime + 0.04
    },
    // A quiet music box behind everything, in the same key as the squeaks.
    update() {
      if (!audio || audio.state !== 'running') return
      if (nextBeat < audio.currentTime - 1) nextBeat = audio.currentTime
      const { tune } = deck
      while (tune && nextBeat < audio.currentTime + 0.15) {
        tune.play(deck.step(), nextBeat - audio.currentTime)
        nextBeat += tune.beat
      }
      if (tune) return
      while (nextBeat < audio.currentTime + 0.15) {
        const beat = deck.step()
        const chord = CHORDS[Math.floor(beat / 8) % 4]
        const after = nextBeat - audio.currentTime
        if (beat % 8 === 0) tone({ from: note(chord[0], 130.8), after, length: 1.5, loud: 0.075, type: 'triangle' })
        if (beat % 8 === 5) tone({ from: note(chord[2], 130.8), after, length: 0.9, loud: 0.05, type: 'triangle' })
        if ([0, 2, 3, 6, 7][beat % 5] % 2 === 0 || beat % 4 === 2) tone({ from: note(chord[beat % 3] + 12), after, length: 0.55, loud: 0.028 })
        nextBeat += 0.27
      }
    },
  }
}
