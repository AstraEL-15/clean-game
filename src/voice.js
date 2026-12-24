// Lets you hear your friends: every voice goes past distance, walls and the echo of the place before it gets to your ears. The rules are in voices.js. Nothing is kept or sent on from here.
import { ECHOES, heard } from './voices.js'

const SOON = 0.07 // seconds until a change is through, so nothing clicks

// sound: from createSound().
export function createVoices(sound) {
  const all = new Map() // by friend
  let ways = null // { audio, out, echo, back }
  let ringing = ''

  function start() {
    const audio = sound.context()
    if (!audio || ways) return ways
    const out = audio.createDynamicsCompressor()
    out.connect(audio.destination)
    const echo = audio.createConvolver()
    const slap = audio.createDelay(0.5)
    const back = audio.createGain()
    back.gain.value = 0
    slap.connect(echo).connect(back).connect(out)
    return (ways = { audio, out, echo, slap, back })
  }
  // What's left of a clap in there: noise that gets quieter and duller.
  function ring(place) {
    const { audio, echo, slap, back } = ways
    const { long, much, tone, slap: after } = ECHOES[place] ?? ECHOES.family
    const buffer = audio.createBuffer(2, Math.ceil(audio.sampleRate * long), audio.sampleRate)
    const dull = Math.exp((-2 * Math.PI * tone) / audio.sampleRate)
    for (const side of [0, 1]) {
      const data = buffer.getChannelData(side)
      let last = 0
      for (let i = 0; i < data.length; i++) data[i] = last = last * dull + (Math.random() * 2 - 1) * (1 - dull) * (1 - i / data.length) ** 2.6
    }
    echo.buffer = buffer
    slap.delayTime.value = after
    back.gain.setTargetAtTime(much * 2, audio.currentTime, SOON)
    ringing = place
  }
  function loudnessOf({ ear, wave }) {
    ear.getFloatTimeDomainData(wave)
    let sum = 0
    for (const each of wave) sum += each * each
    return Math.sqrt(sum / wave.length)
  }
  const listenAt = (node) => {
    const ear = ways.audio.createAnalyser()
    ear.fftSize = 512
    node.connect(ear)
    return { ear, wave: new Float32Array(512) }
  }

  return {
    // stream: what comes in from somebody, or null if they're gone.
    hears(id, stream) {
      const was = all.get(id)
      if (was) {
        for (const node of [was.source, was.edge, was.near, was.side]) node.disconnect()
        was.element.srcObject = null
        all.delete(id)
      }
      if (!stream || !start()) return
      const { audio, out, slap } = ways
      // Some browsers only let a voice from far away through if something plays it. Silently.
      const element = Object.assign(new Audio(), { srcObject: stream, muted: true })
      element.play?.().catch(() => {})
      const source = audio.createMediaStreamSource(stream)
      const edge = Object.assign(audio.createBiquadFilter(), { type: 'lowpass' })
      const near = audio.createGain()
      const side = audio.createStereoPanner()
      near.gain.value = 0
      source.connect(edge).connect(near).connect(side).connect(out)
      near.connect(slap)
      all.set(id, { element, source, edge, near, side, speaks: listenAt(source), arrives: listenAt(near), level: 0, volume: was?.volume ?? 1 })
    },
    volume(id, much) {
      const one = all.get(id)
      if (one) one.volume = much
    },
    // place: where he is. each: [{ id, away, walls, here, side, volume }]. side: -1 is all the way left, 1 is right.
    update(dt, place, each) {
      if (!all.size) return
      if (place !== ringing) ring(place)
      const now = ways.audio.currentTime
      for (const { id, away, walls, here, side, volume } of each) {
        const one = all.get(id)
        if (!one) continue
        const { gain, edge } = heard({ away, walls, here })
        one.near.gain.setTargetAtTime(gain * volume, now, SOON)
        one.edge.frequency.setTargetAtTime(edge, now, SOON)
        one.side.pan.setTargetAtTime(side * 0.8, now, SOON)
        const loud = Math.min(1, Math.max(0, loudnessOf(one.speaks) - 0.008) * 9)
        one.level += (loud - one.level) * (1 - Math.exp(-(loud > one.level ? 30 : 12) * dt))
      }
    },
    // How wide somebody's mouth is open, from 0 to 1.
    level: (id) => all.get(id)?.level ?? 0,
    // How loud somebody is by the time it gets to his ears, for measuring.
    arrives: (id) => (all.has(id) ? loudnessOf(all.get(id).arrives) : null),
    get size() { return all.size },
  }
}
