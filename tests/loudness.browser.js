// Renders sounds without speakers and measures them. Import this from the console on localhost.
import { createSound } from '../src/sound.js'

// make: plays something on the sound; it gets the time in seconds, thirty times a second.
export async function measure(seconds, make) {
  const room = new OfflineAudioContext(1, 44100 * seconds, 44100)
  let clock = 0
  Object.defineProperty(room, 'state', { value: 'running' })
  Object.defineProperty(room, 'currentTime', { get: () => clock })
  const real = window.AudioContext
  window.AudioContext = function () { return room }
  const sound = createSound()
  sound.start()
  window.AudioContext = real
  for (let i = 0; clock < seconds - 0.2; clock = ++i / 30) make(sound, clock, i)
  const data = (await room.startRendering()).getChannelData(0)
  let peak = 0
  let loudest = 0
  for (let from = 0; from < data.length; from += 8820) {
    let sum = 0
    for (let i = from; i < Math.min(data.length, from + 8820); i++) {
      peak = Math.max(peak, Math.abs(data[i]))
      sum += data[i] ** 2
    }
    loudest = Math.max(loudest, Math.sqrt(sum / 8820))
  }
  const all = Math.sqrt(data.reduce((sum, value) => sum + value ** 2, 0) / data.length)
  const db = (value) => +(20 * Math.log10(value || 1e-6)).toFixed(1)
  return { average: db(all), loudest: db(loudest), peak: +peak.toFixed(2) }
}
export const tune = (mood, seconds = 7) => measure(seconds, (sound) => { sound.mood(mood); sound.update() })
export const noise = (name, ...given) => measure(2.5, (sound, clock, i) => { sound.mood('hush'); if (i === 1) sound[name](...given) })
// Somebody talking, with or without music. Every third letter makes a sound.
export const talk = (pitch, mood = 'hush') => measure(5, (sound, clock, i) => { sound.mood(mood); sound.update(); if (i % 3 === 1) sound.babble(pitch) })
