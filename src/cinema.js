// Shows the story: works out what's on, builds each set just in time, and keeps the camera, the lines and the noises together.
import * as THREE from 'three'
import { STORY, THE_END, tell } from './story.js'
import { createKitchen } from './kitchen.js'
import { createYard } from './yard.js'
import { createFair } from './fair.js'
import { createStreet } from './street.js'

// What plays under each beat, or a way to work it out.
const MOODS = {
  kitchen: 'romance', trip: 'trippy', born: 'lullaby',
  yard: 'friends',
  night: 'night', dawn: 'hush', prize: 'fair', credit: ({ step }) => (step < 1 ? 'fair' : 'hush'), snap: ({ step }) => (step < 0 ? 'hush' : 'cleaner'), alone: 'sad',
  walk: 'stroll', splash: ({ time }) => (time < 0.72 ? 'cleaner' : 'hush'), taunt: 'cleaner', leave: 'cleaner', vow: ({ time }) => (time < 1.1 ? 'hush' : 'vow'),
}
const SETS = { kitchen: createKitchen, yard: createYard, fair: createFair, street: createStreet }

export function createCinema({ sound, screen, calm, wobble, renderer }) {
  const camera = new THREE.PerspectiveCamera(34, 1.5, 0.05, 120)
  const telling = tell(STORY)
  const built = {}
  let seconds = 0
  let clock = 0 // never jumps, so idle wobbles stay smooth
  let line = null
  let was = { beat: '', time: 0 }

  function set(name) {
    if (built[name]) return built[name]
    const made = (built[name] = SETS[name]({ sound }))
    for (const [voice, person] of made.voices) person.voice = voice
    renderer.compile(made.scene, camera) // so nothing stutters when it's first seen
    return made
  }

  let place = telling.at(0).scene // the one on screen
  let held = 0
  let sudsy = 0
  const act = (there, now, dt, mouth) => {
    camera.aspect = innerWidth / innerHeight
    there.act({ ...now, k: Math.min(1, now.time / now.length), clock, dt, camera, mouth, calm, lens: { time: clock, wobble: wobble() } })
  }

  // Moves the story along. still: hold the first moment, as a backdrop.
  function update(dt, { still = false } = {}) {
    clock += dt
    if (!still) seconds = Math.min(telling.length, seconds + dt)
    const now = telling.at(seconds)
    // Behind a card, the next scene gets ready. It takes a moment, and nobody can see.
    const waiting = now.time > now.length && seconds < telling.length
    const mood = MOODS[now.beat] ?? MOODS[now.scene]
    sound.mood(waiting ? 'hush' : typeof mood === 'function' ? mood(now) : mood)
    sound.update()
    if (!still && now.suds && !sudsy) sound.fizz(0.5)
    sudsy = now.suds
    if (waiting) {
      screen.trip(1, now.card)
      screen.update(dt)
      const ahead = telling.at(telling.next(seconds))
      if (place !== ahead.scene) {
        // One frame of nothing but suds first.
        if ((held += 1) < 3) return now
        held = 0
        place = ahead.scene
      }
      act(set(place), ahead, dt, { speaker: null, open: 0 })
      return now
    }
    place = now.scene
    if (now.line !== line) {
      line = now.line
      if (line) screen.say(line.who, line.text)
    }
    const mouth = still ? { speaker: null, open: 0 } : screen.update(dt)
    act(set(place), now, dt, mouth)
    if (!still) {
      const since = was.beat === now.beat ? was.time : now.time < 0.2 ? -1 : now.time
      for (const [at, run] of set(place).cues[now.beat] ?? []) if (at > since && at <= now.time) run()
      was = { beat: now.beat, time: now.time }
      screen.trip(now.suds, now.card ?? (now.suds > 0 ? THE_END : undefined))
    }
    return now
  }

  return {
    camera,
    update,
    get scene() { return set(place).scene },
    get over() { return seconds >= telling.length },
    get seconds() { return seconds },
    length: telling.length,
    get suds() { return telling.at(seconds).suds },
    // On to the next line, or the next thing that happens. Noises in between stay quiet.
    next() {
      screen.hush()
      line = null
      seconds = telling.next(seconds)
      const { beat, time } = telling.at(seconds)
      was = time < 0.001 ? { beat: '', time: 0 } : { beat, time }
    },
    // Goes to any moment, for checking.
    seek: (to) => (seconds = to),
    // Hands back all the memory the sets took.
    close() {
      for (const { scene } of Object.values(built)) {
        scene.traverse((thing) => {
          thing.geometry?.dispose()
          if (thing.isInstancedMesh) thing.dispose()
          for (const material of [thing.material ?? []].flat()) {
            material.map?.dispose()
            material.dispose()
          }
        })
      }
    },
    telling,
  }
}
