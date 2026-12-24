// What Mr. Slasher's best friend can do: one very high note, and everything sticky lets go.
import * as THREE from 'three'
import { HIS_NOTE } from './treelines.js'
import { MR_SLASHER } from './slasherlines.js'
import { SLASHER_FRIENDSHIP } from './slasherchats.js'
import { group, mesh } from './look.js'
import { moving } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const POWER = SLASHER_FRIENDSHIP.power.name
const REACHES = 6 // meters
const [HITS, LASTS, BREATH] = [0.62, 1.7, 7] // seconds: until it gets there, until it's over, and until he can do it again

// aimed(reach): what he's looking at, as { id, place, at }, or null.
export function createHighNote(game, aimed) {
  const { camera, clean, particles, screen, sound } = game
  const flat = { cast: false, receive: false }
  const rings = Array.from({ length: 5 }, (_, i) => mesh(new THREE.TorusGeometry(0.16, 0.012, 6, 40), new THREE.MeshBasicMaterial({ color: [0xff8dbb, 0xffe07a, 0x8fe0ff][i % 3], transparent: true, opacity: 0, depthWrite: false }), [0, 0, 0], [0, 0, 0], flat))
  const root = moving(group(...rings))
  root.visible = false
  let since = null
  let wait = 0
  let target = null
  let hit = false
  const from = V()
  const to = V()

  function sing() {
    since = 0
    hit = false
    wait = BREATH
    camera.localToWorld(from.set(0, -0.12, -0.35))
    target = aimed(REACHES)
    if (target) to.copy(target.at)
    else camera.localToWorld(to.set(0, 0, -REACHES * 0.7))
    root.visible = true
    game.home().scene.add(root)
    sound.highNote()
    clean.cheer()
  }
  function lands() {
    hit = true
    const loose = target && game.session().highNote(target.id)
    // Whoever is close gets it right in the ears.
    game.home().pokeables.filter(({ gone, center }) => !gone && center.distanceTo(clean.body) < 3.4).slice(0, 2).forEach((one) => one.react(game.world))
    if (!loose) return screen.hint(target ? 'Nothing sticky there. But now everybody is AWAKE' : 'Very nice. Now aim it at something <b>sticky</b>', 5)
    target.place.show(game.session().dirtPicture(target.id))
    sound.splat()
    const { width, height } = target.place.size ?? { width: 0.6, height: 0.4 }
    for (let i = 0; i < 26; i++) particles.bubbles(target.place.toWorld([Math.random() * width, Math.random() * height]), 1, 0.6)
    particles.stars(to, 24, 0.7)
    screen.hint('It let GO! Everything sticky is loose. Now <b>wipe</b>', 6)
  }
  return {
    get busy() { return since !== null },
    use() {
      if (!game.free() || screen.talking || !game.session().powers().includes(POWER) || since !== null) return
      if (wait > 0) return screen.hint('He has to breathe in first. ALL the way down', 3)
      sing()
    },
    // The very first one, together. Nobody has to aim.
    show: sing,
    stop() {
      since = null
      wait = 0
      root.visible = false
    },
    update(dt) {
      wait = Math.max(0, wait - dt)
      if (since === null) return
      since += dt
      rings.forEach((ring, i) => {
        const k = (since - i * 0.13) / HITS
        ring.visible = k > 0 && k < 1
        if (!ring.visible) return
        ring.position.lerpVectors(from, to, k)
        ring.lookAt(from)
        ring.scale.setScalar(0.25 + k * 2.6)
        ring.material.opacity = 0.85 * (1 - k * k)
      })
      if (!game.world.calm && Math.random() < dt * 22) particles.notes(from.clone().lerp(to, Math.random() * 0.5), to.clone().sub(from).normalize(), 1)
      if (!hit && since > HITS) lands()
      if (since > LASTS) {
        since = null
        root.visible = false
      }
    },
  }
}

// The day he shows him how. man: him.
export function createNoteLesson(game, { id, man }) {
  const { clean, particles, screen, sound } = game
  const line = (text) => ({ speaker: MR_SLASHER, text })
  function friends() {
    const session = game.session()
    session.befriend(id)
    game.save()
    sound.fanfare()
    clean.cheer()
    particles.hearts(man.center, 20)
    particles.stars(man.center, 40, 1.1)
    screen.friend({ name: MR_SLASHER.name, ...session.friend(id) }, 1)
    screen.award(POWER, 'Best friends! He taught you the')
  }
  return {
    steps: (ask) => [
      line(HIS_NOTE.counted[0]),
      line(HIS_NOTE.counted[1]),
      ...ask(HIS_NOTE.asks, HIS_NOTE.ways.map(({ say }) => ({ say })), (i) => [
        line(HIS_NOTE.ways[i].back),
        () => (friends(), 2),
        line(HIS_NOTE.show),
        () => (game.highNote.show(), 2.1),
        line(HIS_NOTE.after),
        line(HIS_NOTE.yours),
        () => {
          screen.hint('You and <b>Mr. Slasher</b> are best friends! Look at something <b>sticky</b> and press <kbd>H</kbd>: one high note, and it lets go. No spray needed', 16)
          return 0.1
        },
      ]),
    ],
  }
}
