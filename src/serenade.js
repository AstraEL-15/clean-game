// Clean sings, and he smells like flowers. A daisy pops out of his glove and joins in.
import * as THREE from 'three'
import { GooglyEye, clamp, group, mesh, smooth, toon } from './look.js'
import { moving } from './melt.js'
import { CLEAN_SINGING, SONGS } from './herchats.js'
import { ANYBODY, NEIGHBORS } from './noselines.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const LASTS = 2.9 // how long a song is, in seconds
const BOWS = 0.6 // and how long the daisy takes to leave
const NEAR = 3.4 // meters: who else can't help hearing it

// A daisy with a good voice.
function createDaisy() {
  const petal = toon(0xffffff, { rim: 0.6 })
  const green = toon(0x4fbf5a, { rim: 0.5 })
  const petals = Array.from({ length: 11 }, (_, i) => {
    const a = (i / 11) * Math.PI * 2
    return mesh(new THREE.SphereGeometry(1, 12, 8).scale(0.017, 0.036, 0.006), petal, [Math.sin(a) * 0.052, Math.cos(a) * 0.052, -0.004 * (i % 2)], [0, 0, -a])
  })
  const eyes = [-0.0135, 0.0135].map((x) => {
    const eye = new GooglyEye(0.0125, 0xffd21f)
    eye.position.set(x, 0.011, 0.021)
    return eye
  })
  const mouth = mesh(new THREE.SphereGeometry(0.0105, 14, 10).scale(1, 1, 0.4), toon(0x8a1f3d, { rim: 0.2 }), [0, -0.0125, 0.0225])
  const face = mesh(new THREE.SphereGeometry(0.034, 22, 14).scale(1, 1, 0.62), toon(0xffc93a, { rim: 0.6, grain: 0.25 }))
  const head = group(...petals, face, ...eyes, mouth)
  head.position.set(0, 0.15, 0)
  const leaves = [-1, 1].map((side) => mesh(new THREE.SphereGeometry(1, 12, 8).scale(0.034, 0.011, 0.006), green, [side * 0.03, 0.055, 0], [0, 0, side * 0.5]))
  const root = group(mesh(new THREE.CylinderGeometry(0.0045, 0.006, 0.16, 8), green, [0, 0.072, 0]), ...leaves, head)
  return { root, head, leaves, eyes, mouth }
}

// able(): whether there's time for this.
export function createSerenade(game, { crew, able }) {
  const { camera, clean, particles, screen, sound } = game
  const daisy = createDaisy()
  const root = moving(group(daisy.root))
  root.visible = false
  crew.add(root)
  const turns = {}
  const next = (key, list) => list[(turns[key] = (turns[key] ?? -1) + 1) % list.length]
  let since = null
  let to = null // whoever he's singing to, if it's somebody whose mood he can lift
  let ended = false
  let wiggle = 0
  const at = V()
  const way = V()
  // Out to the side, like in the opera.
  const held = () => camera.localToWorld(at.set(-0.27, -0.13, -0.62))

  function lands() {
    ended = true
    particles.petals(held(), camera.getWorldDirection(way).multiplyScalar(1.6), 26)
    if (to) return to.serenaded(NEIGHBORS[to.who.name])
    const near = game.home().pokeables.filter((one) => !one.gone && one.who && game.home().sees?.(one) !== false && one.center.distanceTo(camera.position) < NEAR && !game.wallBetween(camera.position, one.center))
      .sort((a, b) => a.center.distanceTo(camera.position) - b.center.distanceTo(camera.position))
    for (const one of near.slice(0, 2)) one.react(game.world)
    if (near.length && !screen.talking) screen.add(near[0].who, next('anybody', ANYBODY.sung))
  }
  return {
    get busy() { return since !== null },
    sing() {
      if (since !== null || !able()) return
      const listener = game.home().listener
      to = listener?.hears ? listener : null
      since = 0
      ended = false
      root.visible = true
      const which = next('song', SONGS.map((_, i) => i))
      sound.song(which)
      screen.say(CLEAN_SINGING, SONGS[which])
      clean.reachFor(() => held(), LASTS + BOWS)
      to?.listens(LASTS)
      if (game.firstTime('sang by himself')) screen.hint(to ? 'What a voice! And what a SMELL. Flowers!' : 'What a voice! Sing close to a <b>neighbor</b>, and it lifts their mood', 6)
    },
    stop() {
      since = null
      root.visible = false
    },
    update(dt, { calm }) {
      if (since === null) return
      since += dt
      const { root: whole, head, leaves, eyes, mouth } = daisy
      // It sits in his left hand, wherever that is by now.
      const up = smooth(0.12, 0.5, since) * (1 - smooth(LASTS + 0.1, LASTS + BOWS, since))
      whole.visible = up > 0.01
      whole.position.copy(clean.freeHandAt).add(way.set(0, 0.012, 0))
      whole.quaternion.copy(camera.quaternion)
      wiggle = calm ? 0 : Math.sin(since * 7.6)
      whole.rotateZ(0.12 + wiggle * 0.16)
      whole.rotateY(0.35)
      whole.scale.setScalar(Math.max(0.001, up * (1 + (calm ? 0 : Math.sin(clamp((since - 0.12) / 0.6) * Math.PI) * 0.25))) * 1.15)
      const loud = since < LASTS ? Math.abs(Math.sin(since * 11.5)) : 0
      mouth.scale.set(0.8 + loud * 0.35, 0.25 + loud * 1.15, 1)
      head.rotation.set(-0.12 - loud * 0.1, 0, -wiggle * 0.1)
      leaves.forEach((leaf, i) => (leaf.rotation.z = (i ? 1 : -1) * (0.5 + wiggle * 0.25)))
      for (const eye of eyes) eye.update(dt, to ? to.at : camera.position)
      if (since > 0.4 && since < LASTS) {
        const push = to ? way.copy(to.at).sub(whole.position).normalize().multiplyScalar(1.7) : camera.getWorldDirection(way).multiplyScalar(1.5)
        if (Math.random() < dt * (calm ? 5 : 13)) particles.petals(whole.position, push, 1)
        if (!to && Math.random() < dt * 6) particles.notes(whole.position, push, 1)
      }
      if (!ended && since > LASTS) lands()
      if (since > LASTS + BOWS) this.stop()
    },
  }
}
