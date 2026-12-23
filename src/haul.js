// Taking a full bin out to the curb, in both arms, while he has opinions about it.
import * as THREE from 'three'
import { Spring, clamp, ease, lumpy, mesh, smooth, toon } from './look.js'

const SIZE = 0.72 // he looks his size from here, and Clean can still see over him
const LIFTING = 0.32 // seconds
const OVER = 0.34 // seconds to swing him over the curb
const POURING = 0.95
const HOPPING = 0.55
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

// crew: where he goes while he's in Clean's arms. room(): how far ahead there's space, in meters.
export function createHaul(game, crew, room) {
  const { camera, clean, particles, say, screen, sound, world } = game
  let bin = null // whoever is out of the house
  let state = 'home' // then 'held', then maybe 'over', 'pouring', and always 'hopping'
  let since = 0 // seconds in this state
  let curb = null
  let moan = 0 // seconds until he complains again
  let dizzy = 0 // seconds until he'll mention the speed again
  let lastYaw = 0
  let squeeze = 1 // closer and smaller when there's a wall in the way, which looks exactly the same
  const slosh = new Spring(0, 60, 5)
  const nod = new Spring(0, 90, 8)
  const from = { at: V(), turn: new THREE.Quaternion(), size: 1 }
  const at = V()
  const way = V()
  const spin = new THREE.Quaternion()
  const lean = new THREE.Euler()
  const leaning = new THREE.Quaternion()
  const up = V(0, 1, 0)
  const hands = [V(), V()]
  const facing = new THREE.Quaternion()

  // What falls out of him.
  const paints = [0xffffff, 0xff8fb0, 0xffd21f, 0x9b7e6d, 0xe9dcf2].map((color) => toon(color, { rim: 0.4, grain: 0.3 }))
  const scraps = Array.from({ length: 14 }, (_, i) => {
    const scrap = mesh(lumpy(new THREE.IcosahedronGeometry(0.045 + (i % 4) * 0.014, 1), 0.014, 26), paints[i % paints.length])
    scrap.visible = false
    scrap.frustumCulled = false
    crew.add(scrap)
    return { scrap, wait: 0, speed: V(), falling: false }
  })

  const go = (next) => {
    state = next
    since = 0
    from.at.copy(bin.root.position)
    from.turn.copy(bin.root.quaternion)
    from.size = bin.root.scale.x
  }
  const poof = (where) => {
    particles.stars(where, 16, 0.5)
    particles.dust(where, V(0, 0.8, 0), 8)
  }
  function settle() {
    game.home().binRoom.add(bin.root)
    bin.settle()
    bin = null
    state = 'home'
    if (curb) curb.waiting = false
    curb = null
  }

  return {
    get holding() { return state === 'held' },
    get out() { return state !== 'home' },

    lift() {
      if (state !== 'home' || !game.session().liftBin()) return false
      const place = game.home()
      bin = place.bin
      curb = place.curb
      curb.waiting = true
      go('held')
      crew.add(bin.root)
      bin.leave()
      clean.hold(null)
      lastYaw = clean.look.yaw
      squeeze = 1
      moan = 0.7
      dizzy = 2
      sound.pop()
      sound.clang()
      say(bin.who, 'lifted')
      screen.hint(place.words.carry, 12)
      return true
    },
    // Not yet at the curb: he hops back home by himself, as full as he was.
    drop() {
      if (state !== 'held') return
      game.session().putBinBack()
      game.handsFree()
      go('hopping')
      sound.boing()
      say(bin.who, 'dropped')
      screen.hint(game.home().words.binFull, 7)
    },
    // Upside down over the curb.
    tip() {
      if (state !== 'held') return
      go('over')
      curb.take(world, OVER + POURING)
      clean.fling()
      sound.whoosh()
      screen.dismissHint()
    },
    // Gives him a squeeze.
    squeeze() {
      if (state !== 'held') return
      bin.react(world)
      slosh.speed += 3
      sound.burp()
      if (!screen.busy) say(bin.who, 'carried')
    },
    // Puts everything back at once, for when the place changes around them.
    reset() {
      if (state === 'home') return
      settle()
      for (const each of scraps) each.scrap.visible = each.falling = false
      game.handsFree()
    },

    // Where he is in Clean's arms. Asked for every frame, right after the camera moved.
    hug() {
      if (state !== 'held') return null
      const { yaw, pitch } = clean.look
      way.set(-Math.sin(yaw), 0, -Math.cos(yaw))
      spin.setFromAxisAngle(up, yaw)
      squeeze = ease(squeeze, clamp((room() - 0.12) / 0.74, 0.5, 1), 14, 1 / 60)
      at.set(0, -0.8 + clamp(pitch, -0.9, 0.5) * 0.2, 0).addScaledVector(way, 0.62)
      leaning.setFromEuler(lean.set(0.14 + nod.value, 0, clamp(slosh.value, -0.4, 0.4)))
      const { root } = bin
      const lifted = smooth(0, LIFTING, since)
      root.position.copy(camera.position).addScaledVector(at, squeeze)
      root.quaternion.copy(spin).multiply(leaning)
      root.scale.setScalar(SIZE * squeeze)
      if (lifted < 1) {
        root.position.lerpVectors(from.at, root.position, lifted)
        root.position.y += Math.sin(lifted * Math.PI) * 0.12
        root.quaternion.slerpQuaternions(from.turn, root.quaternion, lifted)
        root.scale.setScalar(from.size + (SIZE * squeeze - from.size) * lifted)
      }
      root.updateMatrixWorld()
      hands.forEach((hand, i) => root.localToWorld(hand.set(i ? 0.31 : -0.31, 0.34, 0.06)))
      return { hands, turn: facing.copy(spin) }
    },

    update(dt) {
      since += dt
      for (const each of scraps) {
        if (!each.falling) continue
        if ((each.wait -= dt) > 0) continue
        each.scrap.visible = true
        each.speed.y -= 9 * dt
        each.scrap.position.addScaledVector(each.speed, dt)
        each.scrap.rotation.x += dt * 9
        if (each.scrap.position.y < each.floor) each.falling = each.scrap.visible = false
      }
      if (state === 'home') return
      const { root } = bin
      if (state === 'held') {
        const turned = clean.look.yaw - lastYaw
        lastYaw = clean.look.yaw
        if (!world.calm) {
          slosh.speed += clamp(turned, -0.3, 0.3) * 9
          if (clean.running) nod.speed += Math.sin(game.time() * 15) * dt * 16
        }
        slosh.update(dt)
        nod.update(dt)
        dizzy -= dt
        if (clean.running && dizzy < 0 && !screen.busy) {
          dizzy = 9
          moan = 1.6
          say(bin.who, 'rushed')
        } else if (!screen.busy && (moan -= dt) < 0) {
          moan = 1.6
          say(bin.who, 'carried')
        }
      }
      if (state === 'over') {
        // Tips away from Clean, whichever way he came from.
        way.copy(curb.pour).sub(from.at).setY(0).normalize()
        const k = smooth(0, OVER, since)
        at.copy(curb.pour).addScaledVector(way, -0.34)
        at.y += 0.56
        root.position.lerpVectors(from.at, at, k)
        root.position.y += Math.sin(k * Math.PI) * 0.18
        leaning.setFromAxisAngle(up.clone().cross(way), 2.45 * k)
        root.quaternion.copy(from.turn).premultiply(leaning)
        root.scale.setScalar(from.size + (SIZE - from.size) * k)
        bin.agape = k
        if (since >= OVER) {
          go('pouring')
          const chore = game.home().chores.curb && game.session().cleanliness('curb') < 1
          game.session().emptyBin()
          game.handsFree()
          sound.ptooey()
          sound.tumble()
          if (!chore) {
            say(curb.who, 'fed')
            game.add(bin.who, 'emptied')
          }
          root.updateMatrixWorld()
          scraps.forEach((each, i) => {
            root.localToWorld(each.scrap.position.set(((i * 7) % 5 - 2) * 0.06, 0.62, ((i * 3) % 5 - 2) * 0.05))
            Object.assign(each, { wait: i * 0.05, falling: true, floor: curb.pour.y - 0.18 })
            each.speed.copy(curb.pour).sub(each.scrap.position).setY(0).multiplyScalar(2.2)
            each.speed.y = -0.4
          })
        }
      }
      else if (state === 'pouring') {
        root.position.copy(from.at)
        if (!world.calm) root.position.y += Math.abs(Math.sin(since * 24)) * 0.05
        root.localToWorld(at.set(0, 0.6, 0))
        if (since < 0.6) {
          const down = V(0, -0.9, 0).addScaledVector(way, 1.3) // and in
          particles.dust(at, down, 1)
          if (Math.random() < 0.4) particles.fluff(at, down, 1)
        }
        if (since >= POURING) {
          go('hopping')
          sound.boing()
        }
      }
      else if (state === 'hopping') {
        // Up, over and gone. He knows a shortcut.
        const k = since / HOPPING
        way.copy(clean.body).sub(from.at).setY(0).normalize()
        root.position.copy(from.at).addScaledVector(way, k * 0.5)
        root.position.y += Math.sin(Math.min(1, k * 1.1) * Math.PI) * 0.75
        root.quaternion.slerpQuaternions(from.turn, spin, Math.min(1, k * 1.6))
        root.scale.setScalar(from.size * (1 - smooth(0.72, 1, k) * 0.95))
        bin.agape = Math.max(0, 1 - k * 2) * bin.agape
        if (k >= 1) {
          poof(root.position)
          const { root: him, home } = bin
          settle()
          poof(him.localToWorld(at.set(0, 0.5, 0)))
          sound.pop()
          if (Math.hypot(home.x - clean.body.x, home.z - clean.body.z) < 6) sound.thud(0.3)
        }
      }
    },
  }
}
