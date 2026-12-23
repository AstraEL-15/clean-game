// The bravest thing Ms. Germaphobe has ever done: she touches somebody's hand. And then she gives him some of her breath.
import * as THREE from 'three'
import { GooglyEye, Spring, clamp, ease, group, mesh, mix, smooth, toon } from './look.js'
import { film } from './bubble.js'
import { GERMAPHOBE } from './jobs.js'
import { FIVES, HER_BEST, SECOND_WIND } from './herchats.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const UP = V(0, 1, 0)
const [NERVES, TOUCH, LETS_GO] = [1.1, 1.62, 2.5] // seconds: his hand is on its way, there it is, and she takes hers back
const BLOWS = 1.9 // seconds to blow a very small bubble
const LANDS = 0.85 // and for that to get to him
const SIZE = 0.125
const SIDE = 0.07 // how far left of the middle their hands meet

// Her breath, in a bubble of its own. It has eyes and opinions.
function createSecondWind() {
  const skin = film()
  const ball = mesh(new THREE.SphereGeometry(SIZE, 36, 26), skin, [0, 0, 0], [0, 0, 0], { cast: false, receive: false })
  ball.renderOrder = 4
  const white = toon(0xffffff, { rim: 0.8 })
  // A curl of wind, like on an old map.
  const curl = new THREE.CatmullRomCurve3(Array.from({ length: 22 }, (_, i) => {
    const a = i * 0.48
    const r = 0.018 + i * 0.0029
    return V(Math.cos(a) * r, Math.sin(a) * r, 0)
  }))
  const hair = [[0.02, 0.06, 0.7, 0.5], [-0.04, 0.05, 0.55, 2.4]].map(([x, y, size, turn]) => mesh(new THREE.TubeGeometry(curl, 48, 0.0085, 8), white, [x, y, -0.035], [0, 0, turn], { cast: false }))
  hair.forEach((lock, i) => lock.scale.setScalar(i ? 0.6 : 0.75))
  const eyes = [-0.036, 0.036].map((x) => {
    const eye = new GooglyEye(0.03, 0xd9f4ff)
    eye.position.set(x, 0.012, 0.07)
    return eye
  })
  const pink = toon(0xffa9c9, { rim: 0.6 })
  const cheeks = [-1, 1].map((side) => mesh(new THREE.SphereGeometry(0.026, 18, 12), pink, [side * 0.048, -0.032, 0.062], [0, 0, 0], { cast: false }))
  const mouth = mesh(new THREE.SphereGeometry(0.0135, 14, 10), toon(0x2b1745), [0, -0.036, 0.088], [0, 0, 0], { cast: false })
  const root = group(...hair, ...eyes, ...cheeks, mouth, ball)
  root.visible = false
  return { root, skin, hair, eyes, cheeks, mouth }
}

// A ring that runs out over the whole room.
function createRings() {
  return [0xffd21f, 0xff5f93, 0x8fe3cf].map((color) => {
    const ring = mesh(new THREE.TorusGeometry(1, 0.035, 8, 64), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, toneMapped: false }), [0, 0, 0], [0, 0, 0], { cast: false, receive: false })
    ring.visible = false
    return ring
  })
}

// id: whose house. her: from createGermaphobe(). hop(): everything in the room jumps. ask: from createSmallTalk(), for a question that waits for him.
export function createHighFive(game, { id, her, scene, hop }) {
  const { camera, clean, particles, screen, sound } = game
  const session = () => game.session()
  const wind = createSecondWind()
  const rings = createRings()
  scene.add(wind.root, ...rings)
  const act = { left: V(), right: V(), leftTurn: new THREE.Euler(), rightTurn: new THREE.Euler(), look: null, sleepy: 0, bigEye: 1, nod: 0, firm: true }
  let stage = null // or 'dares', 'reaches', 'stares', 'blows', 'chats', 'flies'
  let since = 0
  let which = FIVES[0] // how he wants to do it
  let yaw = 0
  let usual = 0 // how puffy she was before she took a breath
  let ringing = 9 // seconds since the big moment
  let reached = 0 // how far out her hand is
  const cheek = new Spring(1, 160, 9)
  const [meet, far, toHer, side, spot, from, staring] = Array.from({ length: 7 }, () => V())
  const go = (next) => {
    stage = next
    since = 0
  }
  const line = (text, speaker = GERMAPHOBE) => ({ speaker, text })

  // Where their hands meet, somewhere in between. gap: how much air there is on her side of it.
  function meeting(gap, out) {
    toHer.copy(her.center).sub(camera.position).normalize()
    side.set(toHer.z, 0, -toHer.x).normalize()
    return out.copy(camera.position).addScaledVector(toHer, 0.66 + gap).addScaledVector(side, SIDE).addScaledVector(UP, which.high)
  }
  function touch() {
    const gained = session().befriend(id)
    game.save()
    ringing = 0
    spot.copy(meeting(0.03, meet))
    rings.forEach((ring) => ring.position.copy(spot))
    sound.smack()
    sound.reveal()
    her.bump(4)
    her.bloop()
    particles.stars(spot, 46, 0.5)
    particles.hearts(spot, 22)
    particles.bubbles(spot, 46, 1.5)
    hop()
    screen.friend({ name: GERMAPHOBE.name, ...session().friend(id) }, 1)
    return gained
  }
  function land() {
    wind.root.visible = false
    stage = null
    her.act(null)
    const near = camera.localToWorld(V(-0.3, -0.18, -0.9))
    particles.bubbles(near, 34, 1.1)
    particles.stars(near, 26, 0.9)
    sound.pop()
    sound.fanfare()
    screen.longer(true)
    screen.award(SECOND_WIND.name, 'Best friends! You got her')
    clean.cheer()
    screen.hint('You and <b>Ms. Germaphobe</b> are best friends! Her <b>Second Wind</b> makes your energy last half as long again, forever', 14)
  }

  return {
    get busy() { return Boolean(stage) },
    // Everything that happens, from start to finish. ask(text, replies, pick): how to ask him something.
    steps(ask) {
      return [
        line(HER_BEST.counted[0]),
        line(HER_BEST.counted[1]),
        () => {
          go('dares')
          yaw = her.root.rotation.y
          reached = 0
          usual = her.soaked.puff
          her.shiver()
          return 0.5
        },
        ...ask(HER_BEST.washed, FIVES.map(({ say }) => ({ say })), (i) => {
          which = FIVES[i]
          return [
            () => {
              go('reaches')
              sound.stretch(0.3)
              return LETS_GO + 0.5
            },
            line(which.back),
            line(HER_BEST.vow),
            () => {
              go('blows')
              sound.gust(BLOWS)
              return BLOWS + 0.5
            },
            ...SECOND_WIND.given.map((text) => line(text, SECOND_WIND)),
            () => {
              go('flies')
              from.copy(wind.root.position)
              sound.whoosh()
              return LANDS + 0.6
            },
            line(HER_BEST.shoo),
          ]
        }),
      ]
    },
    // He walked off, or left, in the middle of it. If they touched, it counts.
    reset() {
      if (!stage) return
      stage = null
      her.soaked.puff = usual
      screen.longer(session().powers().includes(SECOND_WIND.name))
      her.act(null)
      wind.root.visible = false
      rings.forEach((ring) => (ring.visible = false))
    },
    showAll: () => [wind.root, ...rings].forEach((part) => (part.visible = true)),
    hide: () => [wind.root, ...rings].forEach((part) => (part.visible = false)),

    update(dt, t, { calm, lookAt, mouth }) {
      ringing += dt
      rings.forEach((ring, i) => {
        const k = (ringing - i * 0.11) / (calm ? 1.4 : 0.85)
        ring.visible = k > 0 && k < 1
        if (!ring.visible) return
        ring.quaternion.copy(camera.quaternion)
        ring.scale.setScalar(0.08 + (calm ? 0.7 : 3.2) * (1 - (1 - k) ** 3))
        ring.material.opacity = (1 - k) * (calm ? 0.4 : 0.8)
      })
      if (!stage) return void (wind.root.visible = false)
      // Whoever was talking has stopped, and nobody went on: he left.
      if (!screen.talking) return this.reset()
      const before = since
      since += dt
      const passed = (moment) => before < moment && since >= moment
      const shake = calm ? 0 : 1
      const off = Math.atan2(camera.position.x - her.root.position.x, camera.position.z - her.root.position.z) - yaw
      yaw += Math.atan2(Math.sin(off), Math.cos(off)) * (1 - Math.exp(-6 * dt))
      her.root.rotation.y = yaw
      const ball = her.hands[0].parent
      const nerves = shake * (stage === 'dares' ? 1 : stage === 'reaches' && since < TOUCH ? 1.6 : 0.1)
      const shiver = Math.sin(t * 37) * 0.008 * nerves
      act.look = null
      act.bigEye = 1
      act.nod = 0

      // Out a bit, back again, and then all the way.
      if (stage === 'reaches') reached = since < NERVES ? 0.5 * smooth(0, 0.45, since) - 0.3 * smooth(0.5, 0.75, since) : since < LETS_GO ? mix(0.2, 1, smooth(NERVES, TOUCH, since)) : 1 - smooth(LETS_GO, LETS_GO + 0.45, since)
      else reached = ease(reached, 0, 8, dt)
      far.copy(meeting(which.gap, meet)).addScaledVector(side, -0.05).addScaledVector(UP, 0.035) // so there's something to see behind his glove
      ball.worldToLocal(far)
      act.left.set(-0.17 + shiver, 0.06, 0.5).lerp(far, clamp(reached))
      act.leftTurn.set(mix(-0.1, which.tilt, reached), 0, mix(0.1, 0, reached))
      // The other one pushes, or she'd never get it out of there.
      act.right.set(-0.07 + shiver, -0.08, 0.44)
      act.rightTurn.set(0.2, 0.5, 0.9)

      if (stage === 'dares') act.look = ball.localToWorld(staring.copy(act.left))
      if (stage === 'reaches') {
        if (passed(0.2) || passed(NERVES + 0.12)) (sound.bloop(), her.bloop())
        if (passed(0.5)) sound.eek()
        if (passed(NERVES)) (sound.stretch(1), clean.reachFor(() => meeting(-0.05, spot), 1.15, { flat: true }))
        if (passed(TOUCH)) touch()
        if (since > LETS_GO + 0.4) go('stares')
      }
      if (stage === 'stares') {
        // So that's what that is like.
        act.left.set(-0.08, 0.02 + Math.sin(t * 2) * 0.01, 0.42)
        act.leftTurn.set(-0.2, Math.PI + 0.3, 0.15)
        act.look = ball.localToWorld(staring.set(-0.08, 0.06, 0.9))
        act.bigEye = 1.35
      }
      if (['blows', 'chats'].includes(stage)) {
        // In... and out.
        her.soaked.puff = usual + 0.34 * smooth(0, 0.7, since) * (1 - smooth(0.8, BLOWS, since)) * (stage === 'blows' ? 1 : 0)
        act.left.set(-0.17, -0.06, 0.4)
        act.right.set(0.17, -0.06, 0.4)
        act.leftTurn.set(-0.2, 0.9, 0)
        act.rightTurn.set(-0.2, -0.9, 0)
        const grown = stage === 'chats' ? 1 : smooth(0.75, BLOWS - 0.3, since)
        const out = stage === 'chats' ? 1 : smooth(0.8, BLOWS + 0.35, since)
        wind.root.visible = grown > 0
        ball.localToWorld(spot.set(0, 0.05, 0.44))
        meeting(0.24, meet).addScaledVector(side, -SIDE - 0.27) // next to her, or she'd be behind it
        meet.y = camera.position.y + 0.9 * toHer.y + 0.09
        wind.root.position.lerpVectors(spot, meet, out)
        wind.root.position.y += calm ? 0 : Math.sin(t * 2.7) * 0.018 * out
        wind.root.scale.setScalar(Math.max(0.01, grown) * (1 + (calm ? 0 : 0.05 * Math.sin(t * 9) * (1 - out))))
        if (stage === 'blows') {
          if (passed(BLOWS - 0.75)) (sound.bloop(), her.bloop())
          if (since > BLOWS + 0.35) go('chats')
        }
      }
      if (stage === 'flies') {
        const k = clamp(since / LANDS)
        wind.root.position.lerpVectors(from, camera.localToWorld(spot.set(-0.42, -0.3, -0.75)), smooth(0, 1, k))
        wind.root.position.y += Math.sin(k * Math.PI) * 0.2
        wind.root.scale.setScalar(1 - 0.55 * k * k)
        if (!calm) particles.bubbles(wind.root.position, 1, 0.3)
        if (k === 1) return land()
      }
      her.act(act)
      if (!wind.root.visible) return
      const open = mouth.speaker === SECOND_WIND ? mouth.open : 0
      wind.root.quaternion.copy(camera.quaternion)
      if (!calm) wind.root.rotateZ(Math.sin(t * 2.2) * 0.12)
      wind.skin.uniforms.uTime.value = calm ? 0 : t
      wind.skin.uniforms.uJiggle.value = calm ? 0 : open * 0.7
      wind.hair.forEach((lock, i) => (lock.rotation.z = [0.5, 2.4][i] - (calm ? 0 : t * (i ? 2.1 : 1.5))))
      if (open > 0.8) cheek.speed += 1.2
      const full = clamp(cheek.update(dt), 0.8, 1.6)
      wind.cheeks.forEach((each) => each.scale.setScalar(full))
      wind.mouth.scale.set(1, 0.7 + open * 1.3, 1)
      wind.eyes.forEach((eye) => eye.update(dt, lookAt))
    },
    parts: { wind, rings, get stage() { return stage } },
  }
}
