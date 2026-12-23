// What Mr. Floorunder knows about floors that nobody else does: how to go across one on your belly.
import * as THREE from 'three'
import { FLOORUNDER } from './flounderlines.js'
import { HIS_BEST } from './flounderhome.js'
import { clamp, group, lumpy, mesh, mix, smooth, toon } from './look.js'
import { moving } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const LANE = { from: -2.7, to: 3.2, z: 3.95 } // across the parlor, with nothing in the way
const COMES = 1.5 // seconds to get to the start of it
const SOAPS = 1.5
const RUNS = 1.25
const STICKS = 1.3 // seconds he stays on the wall
const PEELS = 1.1
const around = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// fish, day: Mr. Floorunder, and what he does on other days.
export function createSlideLesson(game, { id, fish, day, scene }) {
  const { clean, particles, screen, sound, world } = game
  const session = () => game.session()
  // A proper beard of foam, on his front. That's how you know he's serious.
  const white = toon(0xffffff, { rim: 0.9, grain: 0.1 })
  const foam = moving(group(...Array.from({ length: 16 }, (_, i) => mesh(lumpy(new THREE.SphereGeometry(0.075 + (i % 3) * 0.024, 14, 10), 0.01, 14), white, [Math.sin(i * 2.4) * 0.26, 0.5 + Math.cos(i * 2.4) * 0.3 * ((i % 4) / 4 + 0.25), 0.05]))))
  foam.visible = false
  scene.add(foam)
  let stage = null // or 'comes', 'soaps', 'waits', 'runs', 'sticks', 'peels'
  let since = 0
  let lather = 0
  const from = V()
  const spot = V()
  const go = (next) => {
    stage = next
    since = 0
    from.set(fish.at.x, fish.at.y, fish.at.z)
  }
  const line = (text) => ({ speaker: FLOORUNDER, text })

  function friends() {
    session().befriend(id)
    game.save()
    sound.fanfare()
    sound.reveal()
    clean.cheer()
    particles.hearts(fish.center, 20)
    particles.stars(fish.center, 40, 1.1)
    screen.friend({ name: FLOORUNDER.name, ...session().friend(id) }, 1)
    screen.award('Belly Slide', 'Best friends! He taught you the')
  }
  function stop() {
    if (!stage) return
    stage = null
    lather = 0
    foam.visible = false
    Object.assign(fish, { pitch: 0, roll: 0, wriggling: 0 })
    day.resume()
  }

  return {
    get busy() { return Boolean(stage) },
    // Everything that happens, from start to finish. ask(text, replies, pick): how to ask him something.
    steps(ask) {
      return [
        line(HIS_BEST.counted[0]),
        line(HIS_BEST.counted[1]),
        ...ask(HIS_BEST.asks, HIS_BEST.ways.map(({ say }) => ({ say })), (i) => [
          line(HIS_BEST.ways[i].back),
          () => {
            day.rest()
            go('comes')
            sound.whoosh()
            return COMES + 0.2
          },
          () => {
            go('soaps')
            sound.foam?.()
            return SOAPS
          },
          line(HIS_BEST.show),
          () => {
            go('runs')
            sound.whee(RUNS)
            return 0.1
          },
          line(HIS_BEST.whee),
          () => 1.4,
          line(HIS_BEST.after),
          () => (friends(), 1.6),
          line(HIS_BEST.yours),
          () => {
            stop()
            screen.hint('You and <b>Mr. Floorunder</b> are best friends! On a DRY floor, <kbd>run</kbd> with Shift and press <kbd>C</kbd> to slide on your belly. Everything you slide over gets clean', 16)
            return 0.1
          },
        ]),
      ]
    },
    // He swam off in the middle of it. If they were friends by then, it counts.
    reset: stop,
    showAll: () => (foam.visible = true),
    hide: () => (foam.visible = false),

    update(dt, t, { calm }) {
      if (!stage) return
      if (!screen.talking) return stop()
      const before = since
      since += dt
      const passed = (moment) => before < moment && since >= moment
      const turnTo = (yaw, rate) => (fish.at.yaw += around(yaw - fish.at.yaw) * (1 - Math.exp(-rate * dt)))
      const face = Math.atan2(clean.body.x - fish.at.x, clean.body.z - fish.at.z)
      fish.look = world.lookAt
      fish.shut = 0
      fish.wriggling = 0
      fish.wear('himself')
      if (stage === 'comes') {
        const k = smooth(0, COMES, since)
        fish.at.x = mix(from.x, LANE.from, k)
        fish.at.y = mix(from.y, 0.05, k) + Math.sin(k * Math.PI) * 0.9
        fish.at.z = mix(from.z, LANE.z, k)
        fish.stand(1)
        fish.wriggling = calm ? 0 : Math.sin(k * Math.PI)
        turnTo(face, 5)
      }
      if (stage === 'soaps' || stage === 'waits') {
        // All over his front, very thoroughly.
        fish.stand(1)
        fish.at.y = 0.05
        lather = Math.max(lather, stage === 'soaps' ? smooth(0.1, SOAPS - 0.3, since) : 1)
        fish.roll = calm ? 0 : Math.sin(since * 11) * 0.12 * (stage === 'soaps' ? 1 : 0)
        turnTo(face, 5)
        if (stage === 'soaps' && Math.random() < dt * 40) particles.bubbles(fish.center, 1, 0.6)
        if (stage === 'soaps' && since > SOAPS) go('waits')
      }
      if (stage === 'runs') {
        // A look at the wall, a hop, and off he goes.
        const k = clamp((since - 0.32) / RUNS)
        const lies = smooth(0.12, 0.42, since)
        fish.stand(1 - lies)
        fish.roll = 0
        fish.at.x = mix(from.x, LANE.to, 1 - (1 - k) ** 1.6)
        fish.at.y = 0.03 + Math.sin(clamp(since / 0.42) * Math.PI) * 0.45
        fish.at.z = LANE.z
        turnTo(Math.PI / 2, 16)
        if (k > 0 && Math.random() < dt * 70) particles.bubbles(spot.copy(fish.center).setY(0.12), 2, 0.7)
        if (passed(0.4)) sound.squeaky?.()
        if (k === 1) {
          go('sticks')
          sound.splat?.()
          sound.thud(0.5)
          fish.scare()
          lather = 0.35
          particles.bubbles(fish.center, 60, 1.5)
          particles.stars(fish.center, 30, 0.9)
        }
      }
      if (stage === 'sticks') {
        // Flat, on the wall. It suits him.
        fish.at.x = 3.5
        fish.at.y = 0.35 - 0.1 * smooth(0.4, STICKS, since)
        fish.at.yaw = -Math.PI / 2
        fish.stand(1)
        fish.shut = since < 0.7 ? 1 : 0
        if (since > STICKS) go('peels')
      }
      if (stage === 'peels') {
        const k = smooth(0, PEELS, since)
        fish.at.x = mix(from.x, 2.3, k)
        fish.at.y = mix(from.y, 0.05, k) + Math.sin(k * Math.PI) * 0.35
        fish.stand(1)
        turnTo(face, 4)
        lather = Math.max(0, lather - dt * 0.6)
      }
      foam.visible = lather > 0.02
      if (foam.visible) {
        foam.position.copy(fish.root.position)
        const down = 1 - fish.up
        foam.rotation.set(-(Math.PI / 2) * down, fish.at.yaw, 0, 'YXZ')
        if (down) foam.position.y += 0.03
        foam.children.forEach((blob, i) => blob.scale.setScalar(Math.max(0.01, clamp(lather * 1.6 - (i / 16) * 0.6)) * (1 + (calm ? 0 : Math.sin(t * 6 + i) * 0.06))))
      }
    },
    parts: { foam, get stage() { return stage } },
  }
}
