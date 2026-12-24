// The tree house is perfect. So Mop Top Doom gets back together, all of him, and everybody jumps in the net.
import * as THREE from 'three'
import { CONCERT, OWLBERT, OWLIVIA } from './treelines.js'
import { MR_SLASHER } from './slasherlines.js'
import { TRUNK } from './treehouse.js'
import { clamp, ease, group, lumpy, mesh, smooth, toon } from './look.js'
import { createParty } from './party.js'
import { knittedArm } from './sparearm.js'
import { melt, moving } from './melt.js'
import { tube } from './slashertree.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const HANGS = V(-1.12, 0.95, TRUNK.radius + 1.3) // where his swing is, once it's down. Not in front of the judges
const HOOK = V(1.02, 1.55, TRUNK.radius - 0.32) // where the arm waits if he left without it: on a nail in the trunk
const FALLS = 1.1 // seconds from his hand to Clean's shoulder
const GAP_BOUNDS = { minX: -2.15, maxX: 2.15, minZ: TRUNK.radius + 0.1, maxZ: 5.5 }

// man: from slasherhome.js. net, jury: from annette.js. here(): where Clean is. onTaken: he has got everything there is to get.
export function createConcert(game, { house, add, man, net, jury, home, here, climbs, onTaken }) {
  const { camera, clean, particles, screen, sound, session, world } = game
  const party = createParty({ bounds: GAP_BOUNDS, height: 6.6, ball: [0, 4], sign: { words: 'MOP TOP DOOM', at: [0, 4.3, TRUNK.radius + 0.5], turn: 0, width: 4 } })
  const rope = toon(0xe8d2a8, { grain: 0.6 })
  const seat = moving(group(mesh(lumpy(new THREE.BoxGeometry(1.5, 0.08, 0.72, 8, 1, 4), 0.012, 7), toon(0xc98f55, { grain: 0.6 })), ...[-1, 1].map((side) => mesh(tube(0.022, 0.022, 11, 6).translate(0, 5.5, 0), rope, [side * 0.68, 0, 0]))))
  melt(seat)
  const arm = knittedArm()
  const prize = moving(group(arm.root))
  prize.scale.setScalar(1.15)
  add(party.root, seat, prize)
  // The whole instrument. He polished it for eleven years.
  const gold = toon(0xffc93f, { rim: 0.9, grain: 0.1 })
  const triangle = moving(group(mesh(new THREE.TorusGeometry(0.17, 0.016, 8, 3).rotateZ(Math.PI / 6).translate(0, -0.2, 0), gold), mesh(tube(0.004, 0.004, 0.12, 5).translate(0, -0.05, 0), toon(0xffffff))))
  const beater = moving(mesh(tube(0.011, 0.011, 0.3, 7), gold))
  man.body.add(triangle, beater)
  const invited = () => session().perfect(house) && !session().celebrated(house)
  const treasure = () => session().treasure(house)
  const line = (text, speaker = MR_SLASHER) => ({ speaker, text })

  let stage = 'rests' // or 'comes', 'plays', 'jumps', 'gives'
  let since = 0
  let down = 0 // how far the swing has come
  let falls = null
  let tings = 9
  const at = V()
  const go = (next) => {
    stage = next
    since = 0
  }
  const words = {
    invited: 'Every problem is solved! Get down to the <b>net</b>. He is about to do something very brave',
    opened: 'The <b>spare arm</b> is waving at you from the trunk. Press <kbd>E</kbd> and shake it',
  }
  const pinned = {
    at, get yaw() { return Math.atan2(clean.body.x - at.x, clean.body.z - at.z) * 0.6 },
    pose(who) {
      const calm = world.calm
      who.look.copy(camera.position)
      if (stage === 'plays' || stage === 'comes') {
        const hit = tings < 0.5 ? Math.sin((tings / 0.5) * Math.PI) : 0
        who.hands[1].set(0.22, 1.5, 0.42) // holding it up
        who.hands[0].set(-0.26 + hit * 0.3, 1.32 + hit * 0.12, 0.44)
        who.sleep = tings < 0.6 ? 0 : 0.55
        who.lift = 0.8
        return
      }
      const beat = calm ? 0 : Math.abs(Math.sin(since * Math.PI * 2)) // up and down with everybody
      if (stage === 'jumps') {
        who.hands.forEach((hand, i) => hand.set((i ? 1 : -1) * 0.7, 1.7 + beat * 0.25, 0.2))
        who.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.27, 0.02, 0.05 + (i ? 1 : -1) * 0.12 * beat))
        Object.assign(who, { sleep: 0.75, lift: 1 })
        who.body.rotation.z = calm ? 0 : Math.sin(since * Math.PI * 2) * 0.12
        return
      }
      who.hands[0].set(-0.2, 1.1, 0.72)
      who.hands[1].set(0.24, 1.06, 0.6)
      who.lift = 0.9
    },
  }

  // As soon as he's in the net. Nobody likes to wait for a party.
  function begin() {
    go('comes')
    party.dim()
    tings = 9
    screen.dismissHint()
    sound.creak()
    screen.converse([
      line(CONCERT.hello),
      () => (go('plays'), 0.9),
      line(CONCERT.owl, OWLBERT),
      () => {
        tings = 0
        return 0.35
      },
      () => {
        sound.ting()
        sound.crowd()
        party.begin()
        particles.stars(at.clone().setY(at.y + 1.6), 70, 2)
        jury.birds.forEach((bird) => bird.hop(2.4))
        return 0.5
      },
      line(CONCERT.crowd, OWLIVIA),
      () => {
        go('jumps')
        sound.fanfare()
        return 0.2
      },
      line(CONCERT.jump),
      () => 2.2,
      line(CONCERT.sorry),
      () => {
        sound.highNote()
        jury.birds.forEach((bird, i) => bird.show(10, 6 + i * 0.3))
        particles.stars(V(0, 3.4, 3), 90, 2.6)
        particles.notes(at.clone().setY(at.y + 2), V(0, 1, 0.4), 14)
        return 1.5
      },
      line(CONCERT.marks, OWLBERT),
      () => {
        party.end()
        go('gives')
        pay()
        return 0.5
      },
      line(CONCERT.arm),
      () => (take(), FALLS + 0.8),
      line(CONCERT.waves),
      line(CONCERT.bonus),
    ], { onEnd: rest })
  }
  function pay() {
    const bonus = session().celebrate(house)
    game.save()
    sound.register()
    man.body.kick(4)
    return bonus ? game.pocket(at.clone().add(V(0, 1.6, 0.4)), bonus) : 0.5
  }
  function take() {
    if (!session().claim(house)) return
    sound.whoosh()
    screen.dismissHint()
    falls = {
      from: prize.position.clone(), left: FALLS,
      then() {
        sound.bless()
        game.wearArm()
        screen.award('Spare Arm', 'He knitted you a')
        clean.cheer()
        particles.stars(camera.localToWorld(V(-0.3, -0.1, -1)), 50, 1.2)
        screen.hint('The <b>spare arm</b> is yours! Your rag <b>reaches a lot further</b> now. Everywhere. It also waves. Nobody asked it to', 14)
      },
    }
    game.save()
    onTaken()
  }
  function rest() {
    if (stage === 'rests') return
    go('rests')
    man.life.settle('rock')
    man.jump()
    sound.whoosh()
    particles.dust(at.clone().setY(at.y + 0.8), V(0, 1, 0), 24)
  }

  return {
    words, invited, news: CONCERT.news, still: CONCERT.still,
    get busy() { return stage !== 'rests' },
    get pinned() { return stage === 'rests' ? null : pinned },
    get stay() { return invited() ? 'ting' : undefined },
    get dark() { return party.dark * 0.6 },
    show() {
      this.reset()
      triangle.visible = beater.visible = false
      party.hang(session().celebrated(house))
      prize.visible = treasure() === 'open'
    },
    showAll() {
      party.showAll()
      prize.visible = seat.visible = triangle.visible = beater.visible = true
    },
    hide() {
      prize.visible = treasure() === 'open' || Boolean(falls)
      triangle.visible = beater.visible = false
    },
    // He's leaving, in the middle of it. Then it's still to come.
    reset() {
      falls = null
      down = 0
      if (stage === 'rests') return
      party.end()
      stage = 'rests'
    },
    invite: () => screen.hint(words.invited, 14),
    hand(ray) {
      if (treasure() !== 'open' || falls || screen.talking || stage !== 'rests' || here() !== 'net') return null
      const along = HOOK.clone().sub(ray.origin).dot(ray.direction)
      return along > 0 && along < 3 && ray.distanceToPoint(HOOK) < 0.45 ? { words: 'shake hands with the spare arm', run: take } : null
    },
    guide() {
      if (stage !== 'rests' || screen.talking) return null
      if (invited()) return here() === 'net' ? null : V(0, 1.4, 3.4)
      return treasure() === 'open' ? HOOK.clone().setY(2.3) : null
    },
    update(dt, t) {
      since += dt
      tings += dt
      const calm = world.calm
      const beat = party.update(dt, t, world)
      if (stage === 'rests' && invited() && !screen.talking && here() === 'net' && clean.grounded && !climbs()) begin()
      down = ease(down, stage === 'rests' ? 0 : 1, 3.4, dt)
      seat.visible = down > 0.01
      const bob = calm || stage === 'rests' ? 0 : Math.sin(t * 1.6) * 0.05
      seat.position.set(HANGS.x, HANGS.y + (1 - down) * 11 + bob - 0.04, HANGS.z)
      at.set(HANGS.x, seat.position.y + 0.04, HANGS.z)
      triangle.visible = beater.visible = stage === 'comes' || stage === 'plays'
      if (triangle.visible) {
        const [right, left] = man.body.arms.map(({ hand }) => hand.position)
        triangle.position.copy(left).setZ(left.z + 0.1)
        triangle.rotation.z = calm ? 0 : Math.sin(tings * 11) * 0.35 * Math.exp(-tings * 1.4)
        beater.position.copy(right).add(V(0.08, 0.06, 0.1))
        beater.rotation.set(0.4, 0, -1.1)
      }
      if (stage === 'jumps') {
        if (beat && party.beats % 2 === 0) {
          home.shake(2)
          jury.birds.forEach((bird) => bird.hop(1.5))
          if (clean.grounded && !climbs() && !calm) {
            net.catch(clean.body, 1)
            clean.toss(4.4)
            sound.boing()
          }
        }
        if (!calm && Math.random() < dt * 16) particles.bubbles(V((Math.random() - 0.5) * 4, 0.2, 1.4 + Math.random() * 4), 1, 1.3)
      }
      if (!prize.visible && !(stage === 'gives' || falls)) return
      prize.visible = true
      arm.hand.rotation.z = calm ? 0 : Math.sin(t * 8) * 0.4
      arm.root.rotation.z = calm ? 0 : Math.sin(t * 8 + 0.8) * 0.1
      if (falls) {
        falls.left -= dt
        const k = 1 - clamp(falls.left / FALLS)
        prize.position.lerpVectors(falls.from, camera.localToWorld(V(-0.42, -0.5, -0.8)), smooth(0, 1, k))
        prize.position.y += Math.sin(k * Math.PI) * 0.5
        prize.rotation.set(0, k * 12.6, 0)
        if (Math.random() < dt * 60) particles.stars(prize.position, 1, 0.1)
        if (k === 1) {
          const { then } = falls
          falls = null
          prize.visible = false
          then()
        }
      } else if (stage === 'gives' && treasure() !== 'taken') {
        man.body.arms[0].hand.getWorldPosition(prize.position)
        prize.position.z += 0.1
        prize.rotation.set(0, 0, 0)
      } else if (treasure() === 'open') {
        prize.position.copy(HOOK).y -= 0.3
        prize.rotation.set(0, 0.55, -0.15)
      } else prize.visible = false
    },
    parts: { party, prize, begin, get stage() { return stage } },
  }
}
