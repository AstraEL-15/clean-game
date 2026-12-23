// Remy, Anne and Octavia. They came for a weekend, four years ago, and they each have a room by now.
import * as THREE from 'three'
import { ANNE_AT_HOME, OCTAVIA_AT_HOME, REMY_AT_HOME } from './aquariumlines.js'
import { CASTLE, VOLCANO } from './aquariumhouse.js'
import { goldfish, octopus, pufferfish } from './fishtank.js'
import { ease } from './look.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const LAP = 9.5 // seconds around the castle, and that's how long he remembers it
const around = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// quiet(): whether everybody has something better to do than talk.
export function createAquariumGuests(game, { rooms, here, quiet }) {
  const { clean, screen, say, sound, world } = game
  const move = (room, who, made, center, radius, onPoke) => {
    rooms[room].add({ who, body: made.root, look: made.look, say: made.say, center, radius, onPoke })
    return { made, center, root: made.root }
  }
  const remy = move('parlor', REMY_AT_HOME, goldfish(), V(), 0.36, () => ((remy.dizzy = 1), sound.bloop()))
  const anne = move('bathroom', ANNE_AT_HOME, pufferfish(), V(), 0.4, () => (anne.made.puff(), sound.bloop()))
  const octavia = move('kitchen', OCTAVIA_AT_HOME, octopus(), V(), 0.42, () => ((octavia.made.wave = 2.4), sound.squelch()))
  let lap = 0 // how far around he is, from 0 to 1
  let laps = 0
  let speed = 1
  let looked = 0 // seconds since Anne last got a fright
  let stirs = 12 // seconds until Octavia talks to her soup
  let known = false // whether Remy has met Clean yet. This lap
  remy.dizzy = 0
  const near = (spot, far) => Math.hypot(clean.body.x - spot.x, clean.body.z - spot.z) < far
  const chatty = () => !screen.busy && !quiet()

  return {
    remy, anne, octavia,
    show() {
      lap = Math.random()
      looked = 0
      known = false
    },
    // What they do when there's music.
    hop() {
      remy.made.kick = 1
      anne.made.puff()
      octavia.made.wave = 0.6
    },
    update(dt, t, { drawn }) {
      const { calm } = world
      looked += dt
      if (drawn.includes('parlor')) {
        // Slows down for the front of it, every time. It's a CASTLE.
        const front = Math.max(0, Math.cos((lap - 0.02) * 6.283))
        speed = ease(speed, 1.35 - 0.95 * front ** 3, 3, dt)
        remy.dizzy = Math.max(0, remy.dizzy - dt)
        const before = lap
        lap += (dt / LAP) * speed * (1 + 2.5 * remy.dizzy)
        if (lap >= 1) {
          lap -= 1
          known = false
          if (here() === 'parlor' && near(CASTLE, 3.4) && laps++ % 3 === 0 && chatty()) say(REMY_AT_HOME, 'laps', false)
        }
        const a = lap * 6.283
        remy.center.set(CASTLE.x + Math.sin(a) * 1.02, 1.34 + (calm ? 0 : Math.sin(a * 2 + 1) * 0.16), CASTLE.z + 0.1 + Math.cos(a) * 0.92)
        remy.root.position.copy(remy.center)
        // Head first, except when there's something to stare at.
        const ahead = a + Math.PI / 2
        const stare = Math.atan2(CASTLE.x - remy.center.x, CASTLE.z - remy.center.z)
        remy.root.rotation.set(0, ahead + around(stare - ahead) * 0.62 * front ** 2, calm ? 0 : Math.sin(t * 2.2) * 0.06)
        remy.made.move(t * (0.7 + speed * 0.6), dt, calm)
        if (!known && before > 0.25 && here() === 'parlor' && near(remy.center, 1.2) && chatty()) {
          known = true
          if (Math.random() < 0.5) say(REMY_AT_HOME, 'greets', false)
        }
      }
      if (drawn.includes('bathroom')) {
        anne.center.set(2.15 + (calm ? 0 : Math.sin(t * 0.5) * 0.12), 1.95 + (calm ? 0 : Math.sin(t * 0.83) * 0.1), -1.05)
        anne.root.position.copy(anne.center)
        const face = Math.atan2(clean.body.x - anne.center.x, clean.body.z - anne.center.z)
        anne.root.rotation.y += around(face - anne.root.rotation.y) * (1 - Math.exp(-2 * dt))
        anne.made.move(t, dt, calm)
        // Anybody coming in is a surprise. Every time.
        if (here() === 'bathroom') {
          if (looked > 40) {
            anne.made.puff()
            sound.eek()
            if (chatty()) say(ANNE_AT_HOME, 'startled', false)
          }
          looked = 0
        }
      }
      if (drawn.includes('kitchen')) {
        octavia.center.set(VOLCANO.x - 0.92 + (calm ? 0 : Math.sin(t * 0.6) * 0.05), 1.62 + (calm ? 0 : Math.sin(t * 1.1) * 0.05), VOLCANO.z + 0.72)
        octavia.root.position.copy(octavia.center)
        // One eye on the pot, one on whoever comes to dinner.
        const pot = Math.atan2(VOLCANO.x - octavia.center.x, VOLCANO.z - octavia.center.z)
        const guest = Math.atan2(clean.body.x - octavia.center.x, clean.body.z - octavia.center.z)
        const want = here() === 'kitchen' && near(octavia.center, 3) ? guest : pot - 0.9
        octavia.root.rotation.y += around(want - octavia.root.rotation.y) * (1 - Math.exp(-3 * dt))
        octavia.made.move(t, dt, calm)
        if (here() === 'kitchen' && (stirs -= dt) < 0 && chatty()) {
          stirs = 38
          say(OCTAVIA_AT_HOME, 'cooks', false)
        }
      }
    },
  }
}
