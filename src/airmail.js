// Air mail: Mr. Slasher can't phone, and he never has any stamps.
import * as THREE from 'three'
import { IGGY, MR_SLASHER, NOTE } from './slasherlines.js'
import { Spring, clamp, group, mesh } from './look.js'
import { createIggy } from './slashergarden.js'
import { inReach } from './nooks.js'
import { thrownBy } from './homes.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const FALLS = 1.7 // seconds you can hear him coming
const HOLDS_ON = 6 // seconds in town before he's thrown
const ON_PAPER = { ...MR_SLASHER, name: 'Mr. Slasher, on a rock' }

// free(x, z): whether there's room for a rock. onRead(): somebody has a new job.
export function createAirmail(game, { words, ground, free, onRead }) {
  const { clean, particles, screen, session, sound, world } = game
  const iggy = createIggy(words)
  const shade = mesh(new THREE.CircleGeometry(0.5, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x2b1745, transparent: true, opacity: 0.4, depthWrite: false }), [0, 0, 0], [0, 0, 0], { cast: false, receive: false })
  const root = group(iggy.body, shade)
  root.visible = false
  const spot = V()
  const center = V()
  const squash = new Spring(1, 200, 8)
  const way = V()
  let state = 'none' // then 'falls', 'lies', 'rolls' and 'gone'
  let t = 0
  let turn = 0

  // Right in front of him. Mr. Slasher is a very good shot, he just doesn't know it.
  function aim(speed) {
    for (const [swing, far] of [[0, 2.3], [0.5, 2.3], [-0.5, 2.3], [1, 2.4], [-1, 2.4], [0, 3.4], [2, 2.4], [-2, 2.4], [3.1, 2.4]]) {
      const [angle, reach] = [clean.look.yaw + swing, far + speed * (FALLS + 0.4)]
      const [x, z] = [clean.body.x - Math.sin(angle) * reach, clean.body.z - Math.cos(angle) * reach]
      if (free(x, z)) return spot.set(x, ground(x, z), z)
    }
    return null
  }
  function read() {
    if (screen.talking) return screen.hurry()
    const from = thrownBy(session().jobs())
    screen.dismissHint()
    screen.converse([
      { speaker: IGGY, text: IGGY.lands[1] }, () => (sound.crinkle(), 0.5), ...NOTE.map((text) => ({ speaker: ON_PAPER, text })),
      () => {
        if (!from || !session().accept(from)) return 0
        sound.fanfare()
        particles.stars(center.clone(), 22, 0.7)
        game.save()
        return 0.7
      },
      ...IGGY.after.map((text) => ({ speaker: IGGY, text })),
    ], {
      onEnd() {
        state = 'rolls'
        t = 0
        shade.visible = false
        iggy.note.visible = iggy.letter.visible = false
        sound.whee(0.5)
        onRead(from)
      },
    })
  }
  const pokeable = {
    who: IGGY, center, radius: 0.42, get top() { return spot.y + 1.05 }, get gone() { return state !== 'lies' },
    react() {
      squash.speed = -4
      iggy.look.forEach((eye) => eye.kick(5 - Math.random() * 10, 7))
      sound.thud(0.3)
    },
  }
  return {
    root, pokeable,
    get lies() { return state === 'lies' },
    get state() { return state },
    top: () => V(spot.x, spot.y + 1.05, spot.z),
    // Out of the sky again, for the next time.
    reset() {
      state = 'none'
      t = 0
      root.visible = false
      shade.visible = true
      iggy.note.visible = iggy.letter.visible = true
    },
    showAll: () => (root.visible = true),
    hand: (ray) => (state === 'lies' && inReach(ray, { center, radius: 0.5 }, 3) ? { words: 'read the rock', run: read } : null),
    // Says whether something is happening that everybody else should be quiet for. may: whether this is a good moment. speed: of whatever he's sitting in.
    update(dt, { may, speed = 0, toward, mouth }) {
      if (state === 'none') {
        if (!thrownBy(session().jobs()) || !may) return false
        if ((t += dt) < HOLDS_ON || !aim(speed)) return false
        state = 'falls'
        t = 0
        turn = clean.look.yaw
        root.visible = true
        sound.incoming(FALLS)
      }
      if (state === 'gone') return false
      if (state === 'rolls') {
        t += dt
        way.set(toward.x - spot.x, 0, toward.z - spot.z).normalize()
        const pace = Math.min(9, 2 + t * 6)
        spot.addScaledVector(way, pace * dt)
        spot.y = ground(spot.x, spot.z)
        iggy.body.position.copy(spot).y += Math.abs(Math.sin(t * 9)) * 0.22
        iggy.body.rotation.set(t * 9, Math.atan2(way.x, way.z), 0, 'YXZ')
        if (t > 2.6) {
          root.visible = false
          state = 'gone'
        }
        return true
      }
      if (state === 'falls') {
        t += dt
        const k = clamp(t / FALLS)
        iggy.body.position.set(spot.x, spot.y + 26 * (1 - k * k), spot.z)
        iggy.body.rotation.set((1 - k) * 14, turn, (1 - k) * 5, 'YXZ')
        shade.position.set(spot.x, spot.y + 0.04, spot.z)
        shade.scale.setScalar(0.2 + k * 0.8)
        if (k < 1) return true
        state = 'lies'
        squash.speed = -9
        sound.delivery()
        clean.hop()
        particles.dust(spot.clone().setY(spot.y + 0.1), V(0, 1.9, 0), 26)
        particles.stars(spot.clone().setY(spot.y + 0.5), 12, 0.7)
        screen.say(IGGY, game.firstTime('air mail') ? IGGY.lands[0] : IGGY.again[0])
        screen.hint('A ROCK just fell out of the sky. There is a <b>note</b> on it. Look at it and press <kbd>E</kbd>', 14)
      }
      center.copy(spot).y += 0.3
      const tall = clamp(squash.update(dt), 0.5, 1.4)
      iggy.body.scale.set(1 + (1 - tall) * 0.5, tall, 1 + (1 - tall) * 0.5)
      turn = Math.atan2(clean.body.x - spot.x, clean.body.z - spot.z)
      iggy.body.position.copy(spot)
      iggy.body.rotation.set(0, turn, 0, 'YXZ')
      shade.scale.setScalar(0.85)
      iggy.look.forEach((eye) => eye.update(dt, world.lookAt))
      iggy.lips.scale.y = 0.28 + (mouth.speaker?.name === IGGY.name ? mouth.open : 0) * 0.95
      return false
    },
  }
}
