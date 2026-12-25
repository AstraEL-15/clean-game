// The temple is perfect, somebody finally looks at the scroll, and nobody keeps their feet on the floor.
import * as THREE from 'three'
import { AUNTIE_SEPTIC } from './septiclines.js'
import { HENNIFER } from './templelines.js'
import { HALL, WATT } from './templehouse.js'
import { UPLIFTING } from './septichome.js'
import { createParty } from './party.js'
import { clamp, ease, group, mesh, smooth } from './look.js'
import { moving } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const STANDS = V(0, 0, -1.75) // right in front of the Tablet
const WAITS = V(0, 1.45, -2.35) // where the halo hangs, if he left before he got it
const HOOK = V(WATT.x + 0.95, 4.35, WATT.z + 0.3) // and where it has always been: on Master Watt's ear
const FALLS = 1.15 // seconds from his ear to Clean's

export function spareHalo() {
  const gold = new THREE.MeshBasicMaterial({ color: 0xffe07a })
  const glow = new THREE.MeshBasicMaterial({ color: 0xffd45a, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false })
  const flat = { cast: false, receive: false }
  return group(mesh(new THREE.TorusGeometry(0.17, 0.02, 10, 44).rotateX(Math.PI / 2), gold, [0, 0, 0], [0, 0, 0], flat), mesh(new THREE.TorusGeometry(0.17, 0.055, 10, 44).rotateX(Math.PI / 2), glow, [0, 0, 0], [0, 0, 0], flat))
}

// hall: what templehall.js made. others: who else goes up, as [root, how high]. onTaken: he has got everything there is to get.
export function createUplifting(game, { house, hall, auntie, dishes, here, onTaken }) {
  const { camera, clean, particles, screen, sound, session, world } = game
  const party = createParty({ bounds: HALL, height: 5.35, ball: [0, 1.4], sign: { words: '10,000', at: [0, 4.55, HALL.maxZ - 0.1], turn: Math.PI, width: 3.2 } })
  const halo = moving(spareHalo())
  hall.root.add(party.root, halo)
  const invited = () => session().perfect(house) && !session().celebrated(house)
  const treasure = () => session().treasure(house)
  const line = (text, speaker = AUNTIE_SEPTIC) => ({ speaker, text })

  let stage = 'rests' // or 'stands', 'floats', 'pays'
  let since = 0
  let up = 0 // how high everybody is, 0 to 1
  let falls = null // the halo on its way down: { from, left, then }
  let was = false // whether he was light before all this
  const at = V()
  const go = (next) => {
    stage = next
    since = 0
  }
  const words = {
    invited: 'Every problem is solved! Follow the arrow to the <b>main hall</b>. She is going to do something she has only READ about',
    opened: 'The <b>spare halo</b> is hanging in front of the Tablet. Press <kbd>E</kbd>, it is yours',
  }
  const pinned = {
    at, get yaw() { return Math.atan2(clean.body.x - at.x, clean.body.z - at.z) + (stage === 'floats' && !world.calm ? Math.sin(since * 1.1) * 0.5 : 0) },
    pose(who) {
      const t = game.time()
      who.look.copy(world.camera.position)
      if (stage === 'floats') {
        // She has forgotten all about dignity.
        const wave = (i) => (world.calm ? 0 : Math.sin(t * 6.283 + i * Math.PI) * 0.16)
        who.hands.forEach((hand, i) => hand.set((i ? 1 : -1) * 0.44, 0.86 + wave(i), 0.1))
        who.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.12, -0.02, wave(i) * 0.9))
        Object.assign(who, { sleep: 0.6, open: 0.6, lift: 1 })
        who.body.rotation.z = world.calm ? 0 : Math.sin(t * 3.14) * 0.16
      } else who.hands.forEach((hand, i) => hand.set((i ? 1 : -1) * 0.13, 0.5, 0.28))
    },
  }

  // As soon as he's there. Nobody likes to wait for a party.
  function begin() {
    was = clean.light.on
    at.copy(STANDS)
    go('stands')
    party.dim()
    screen.dismissHint()
    screen.converse([
      line(UPLIFTING.quiet),
      () => {
        hall.gong.ring(true)
        sound.gong(true)
        sound.uncork()
        sound.fanfare()
        party.begin()
        go('floats')
        if (!clean.light.on) clean.light.ring()
        clean.toss(world.calm ? 1.4 : 2.9)
        clean.cheer()
        particles.stars(V(0, 1.5, -1), 60, 2.4)
        particles.fluff(clean.body.clone().setY(1), V(0, 1.2, 0), 40)
        return 0.7
      },
      line(UPLIFTING.up),
      line(UPLIFTING.counted),
      () => {
        hall.count(true)
        sound.reveal()
        sound.crowd()
        particles.stars(V(-2.95, 3.7, HALL.minZ + 0.4), 50, 1.2)
        return 0.9
      },
      line(UPLIFTING.comma),
      line(UPLIFTING.hen, HENNIFER),
      () => {
        sound.bok()
        for (let i = 0; i < 26; i++) particles.feather(V((Math.random() - 0.5) * 6, 4.6 + Math.random() * 0.6, -3 + Math.random() * 6), V(Math.random() - 0.5, 0.4, Math.random() - 0.5))
        return 0.8
      },
      () => {
        party.end()
        clean.light.hover = false
        go('pays')
        pay()
        return 0.6
      },
      () => (take(), FALLS + 0.7),
      line(UPLIFTING.halo),
      line(UPLIFTING.bonus),
    ], { onEnd: rest })
  }
  function pay() {
    const bonus = session().celebrate(house)
    game.save()
    sound.register()
    auntie.body.kick(4)
    return bonus ? game.pocket(auntie.center.clone().add(V(0, 0.1, 0.2)), bonus) : 0.5
  }
  function take() {
    if (!session().claim(house)) return
    sound.whoosh()
    screen.dismissHint()
    falls = {
      from: halo.position.clone(), left: FALLS,
      then() {
        sound.bless()
        clean.light.halo = true
        screen.holy(true)
        screen.award('Spare Halo', 'You found the')
        clean.cheer()
        particles.stars(camera.localToWorld(V(0, 0.1, -1.1)), 50, 1.2)
        screen.hint('The <b>spare halo</b> is yours! With that on your head, you <b>jump a lot higher</b>. Everywhere', 14)
      },
    }
    game.save()
    onTaken()
  }
  // Back to an ordinary, perfect day.
  function rest() {
    if (stage === 'rests') return
    go('rests')
    clean.light.hover = false
    if (!was && clean.light.on) clean.light.ring()
    auntie.put(at, Math.atan2(clean.body.x - at.x, clean.body.z - at.z))
  }

  return {
    words, invited, news: UPLIFTING.news, still: UPLIFTING.still,
    get busy() { return stage !== 'rests' },
    get pinned() { return stage === 'rests' ? null : pinned },
    get stay() { return invited() ? 'polish' : undefined },
    get dark() { return party.dark * 0.55 }, // he's a light bulb
    show() {
      this.reset()
      party.hang(session().celebrated(house))
      hall.count(session().celebrated(house))
      halo.visible = treasure() !== 'taken'
    },
    showAll() {
      party.showAll()
      halo.visible = true
    },
    hide: () => (halo.visible = treasure() !== 'taken' || Boolean(falls)),
    // He's leaving, in the middle of it. Then it's still to come.
    reset() {
      up = 0
      falls = null
      dishes.today.root.position.y = 0
      if (stage === 'rests') return
      party.end()
      rest()
    },
    invite: () => screen.hint(words.invited, 14),
    hand(ray) {
      if (treasure() !== 'open' || falls || screen.talking || here() !== 'hall') return null
      const along = halo.position.clone().sub(ray.origin).dot(ray.direction)
      return along > 0 && along < 2.9 && ray.distanceToPoint(halo.position) < 0.35 ? { words: 'put on the spare halo', run: take } : null
    },
    guide() {
      if (stage !== 'rests' || screen.talking) return null
      if (invited()) return here() === 'hall' ? auntie.center.clone().setY(1.9) : V(0, 1.7, 0)
      return treasure() === 'open' ? halo.position.clone().setY(1.95) : null
    },
    update(dt, t) {
      since += dt
      const beat = party.update(dt, t, world)
      if (beat && party.beats % 2 === 0) hall.watt.react()
      if (stage === 'rests' && invited() && !screen.talking && here() === 'hall') begin()
      if (stage === 'floats' && since > 0.75) clean.light.hover = true // him too
      up = ease(up, stage === 'floats' ? 1 : 0, stage === 'floats' ? 1.8 : 2.6, dt)
      const bob = world.calm ? 0 : Math.sin(t * 2.1) * 0.07 * up
      at.y = up * 1.25 + bob
      const guest = dishes.today.root
      guest.position.y = up * 0.95 - bob
      if (stage === 'floats' && !world.calm && Math.random() < dt * 14) particles.bubbles(V((Math.random() - 0.5) * 8, 0.2, -3 + Math.random() * 8), 1, 1.2)
      if (!halo.visible) return beat
      // On his ear, in front of the Tablet, or on its way to somebody's head.
      if (falls) {
        falls.left -= dt
        const k = 1 - clamp(falls.left / FALLS)
        const head = camera.localToWorld(V(0, 0.32, -0.55))
        halo.position.lerpVectors(falls.from, head, smooth(0, 1, k))
        halo.position.y += Math.sin(k * Math.PI) * 0.35
        halo.rotation.set(Math.sin(k * 9) * 0.3 * (1 - k), k * 9, 0)
        if (Math.random() < dt * 60) particles.stars(halo.position, 1, 0.1)
        if (k === 1) {
          const { then } = falls
          falls = null
          halo.visible = false
          then()
        }
      } else if (treasure() === 'open') {
        halo.position.copy(WAITS).setY(WAITS.y + Math.sin(t * 1.6) * 0.05)
        halo.rotation.set(0.25, t * 0.8, 0)
      } else {
        halo.position.copy(HOOK)
        halo.rotation.set(0.1, 0, -0.9 + (world.calm ? 0 : Math.sin(t * 1.2) * 0.05))
      }
      return beat
    },
    parts: { party, halo, begin, get stage() { return stage } },
  }
}
