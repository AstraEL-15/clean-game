// What Auntie Septic's best friend can do: bless a finished job, and nobody will ever get a crumb on it again.
import * as THREE from 'three'
import { AUNTIE_SEPTIC } from './septiclines.js'
import { HER_BLESSING } from './septichome.js'
import { SEPTIC_FRIENDSHIP } from './septicchats.js'
import { clamp, group, mesh, smooth } from './look.js'
import { moving } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const LASTS = 3.2
const POWER = SEPTIC_FRIENDSHIP.power.name

// Rings of light that run away over the floor, and a golden curtain coming down.
export function createShine() {
  const gold = (opacity) => new THREE.MeshBasicMaterial({ color: 0xffd65c, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  const flat = { cast: false, receive: false }
  const rings = [0, 1, 2].map(() => mesh(new THREE.RingGeometry(0.86, 1, 64).rotateX(-Math.PI / 2), gold(0), [0, 0.03, 0], [0, 0, 0], flat))
  const curtain = mesh(new THREE.CylinderGeometry(1, 1.12, 3.2, 40, 1, true).translate(0, 1.6, 0), gold(0), [0, 0, 0], [0, 0, 0], flat)
  const root = moving(group(...rings, curtain))
  root.visible = false
  let left = 0
  return {
    root,
    get on() { return left > 0 },
    cast(at) {
      root.position.copy(at)
      left = LASTS
      root.visible = true
    },
    stop() {
      left = 0
      root.visible = false
    },
    update(dt) {
      if (!left) return
      left = Math.max(0, left - dt)
      const k = 1 - left / LASTS
      rings.forEach((ring, i) => {
        const far = clamp(k * 1.5 - i * 0.16)
        ring.scale.set(0.2 + far * 7, 1, 0.2 + far * 7)
        ring.material.opacity = Math.sin(far * Math.PI) * 0.75
      })
      const wide = 0.9 + smooth(0, 1, k) * 1.2
      curtain.scale.set(wide, 1, wide)
      curtain.rotation.y += dt * 0.6
      curtain.material.opacity = Math.sin(clamp(k * 1.1) * Math.PI) * 0.16
      root.visible = left > 0
    },
  }
}

// Over the front doors in town: everybody can see which jobs are safe. doors: [{ id, top, out }]. out: which way the house faces.
export function createSeals(doors) {
  const gold = new THREE.MeshBasicMaterial({ color: 0xffe07a })
  const glow = new THREE.MeshBasicMaterial({ color: 0xffd45a, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false })
  const flat = { cast: false, receive: false }
  const seals = doors.map(({ id, top, out }) => {
    const ring = moving(group(mesh(new THREE.TorusGeometry(0.44, 0.05, 10, 48).rotateX(Math.PI / 2), gold, [0, 0, 0], [0, 0, 0], flat), mesh(new THREE.TorusGeometry(0.44, 0.13, 10, 48).rotateX(Math.PI / 2), glow, [0, 0, 0], [0, 0, 0], flat)))
    ring.position.set(top.x + Math.sin(out) * 0.55, top.y + 0.75, top.z + Math.cos(out) * 0.55)
    ring.visible = false
    return { id, ring, y: ring.position.y }
  })
  return {
    root: group(...seals.map(({ ring }) => ring)),
    show: (blessed) => seals.forEach(({ id, ring }) => (ring.visible = blessed.includes(id))),
    showAll: () => seals.forEach(({ ring }) => (ring.visible = true)),
    update(t, { calm }, particles) {
      for (const { ring, y } of seals) if (ring.visible) {
        ring.position.y = y + (calm ? 0 : Math.sin(t * 1.5) * 0.06)
        ring.rotation.set(calm ? 0.15 : 0.18 * Math.sin(t * 0.9), 0, calm ? 0 : 0.18 * Math.cos(t * 0.9))
        if (!calm && Math.random() < 0.03) particles.stars(ring.position, 1, 0.4)
      }
    },
  }
}

export function createBlessing(game) {
  const { camera, clean, particles, screen, sound } = game
  const shine = createShine()
  let glitter = 0
  // Down it comes. id: which house. name: what the badge says.
  function cast(id, name) {
    if (!game.session().bless(id)) return false
    game.save()
    game.home().scene.add(shine.root)
    shine.cast(V(clean.body.x, clean.body.y, clean.body.z))
    glitter = 2.2
    clean.cheer()
    sound.bless()
    particles.stars(camera.localToWorld(V(0, 0.3, -1.4)), 50, 1.6)
    screen.award(name, 'You blessed')
    return true
  }
  return {
    cast,
    // He presses the key. house: where he is. name: whose it is.
    use(house, name) {
      const session = game.session()
      if (!session.powers().includes(POWER) || shine.on) return
      if (session.jobs()[house] !== 'done') return screen.hint('A <b>blessing</b> only holds on a job that is DONE. Finish one, and press <kbd>B</kbd> there', 6)
      if (session.blessed().includes(house)) return screen.hint('This place is already <b>blessed</b>. It looks a little smug about it', 5)
      if (!cast(house, name)) return screen.hint('One blessing a day. Any more, and it gets SMUG. Try again tomorrow', 6)
      screen.hint('<b>Blessed!</b> Whatever anybody tries, this one stays clean', 8)
    },
    update(dt) {
      shine.update(dt)
      if ((glitter -= dt) > 0 && Math.random() < dt * 34) particles.stars(clean.body.clone().add(V((Math.random() - 0.5) * 3.4, 1.4 + Math.random() * 1.2, (Math.random() - 0.5) * 3.4)), 1, 0.15)
    },
    stop: () => (shine.stop(), (glitter = 0)),
  }
}

// The day she shows him how. auntie: her. cast: see above.
export function createBlessingLesson(game, { id, auntie, cast, name }) {
  const { clean, particles, screen, sound } = game
  const line = (text) => ({ speaker: AUNTIE_SEPTIC, text })
  function friends() {
    const session = game.session()
    session.befriend(id)
    game.save()
    sound.fanfare()
    clean.cheer()
    particles.hearts(auntie.center, 20)
    particles.stars(auntie.center, 40, 1.1)
    screen.friend({ name: AUNTIE_SEPTIC.name, ...session.friend(id) }, 1)
    screen.award('Blessing', 'Best friends! She taught you the')
  }
  return {
    // Everything that happens, from start to finish. ask(text, replies, pick): how to ask him something.
    steps: (ask) => [
      line(HER_BLESSING.counted[0]),
      line(HER_BLESSING.counted[1]),
      ...ask(HER_BLESSING.asks, HER_BLESSING.ways.map(({ say }) => ({ say })), (i) => [
        line(HER_BLESSING.ways[i].back),
        () => (friends(), 2),
        line(HER_BLESSING.show),
        () => (cast(id, name), 2.6),
        line(HER_BLESSING.after),
        line(HER_BLESSING.yours),
        () => {
          screen.hint('You and <b>Auntie Septic</b> are best friends! In any place where the job is <b>done</b>, press <kbd>B</kbd> to bless it. One a day. Then nobody can dirty it again', 16)
          return 0.1
        },
      ]),
    ],
  }
}
