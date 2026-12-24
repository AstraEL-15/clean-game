// Somebody at home on two legs: walks where life.js says, does what they do there, and looks up when you come by.
import * as THREE from 'three'
import { createLife } from './life.js'
import { ease, group, mix } from './look.js'

const UP = new THREE.Vector3(0, 1, 0)
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

// Boiling: a frown, brows that mean it, and fists on the hips for as long as somebody has to hear about it. much: 0 to 1.
function fume(body, much, stands, shakes) {
  body.smile = mix(body.smile, -0.95, much)
  body.brow = mix(body.brow, 1, much)
  body.lift *= 1 - much
  body.body.rotation.z += shakes * much
  if (stands) body.hands.forEach((hand, i) => hand.lerp(V(body.shoulders[i].x * 1.12, body.hip + body.shoulders[i].y * 0.5, 0.1), much))
}

// who: their lines. body: a Someone. stride: meters per step. radius: how wide they are to a finger.
// holds: { habit: { [hand]: prop } }. poses: { habit(body, seconds into it, dt, { t, world, noise, chats, loud }) }.
// floats: they don't walk, they glide, a little above the floor. pinned(): something bigger is going on: { at, yaw, pose }.
export function createResident({ who, body, size, house, habits, paths, holds = {}, poses, stride: step = 0.42, radius = 0.45, middle = 0.7, floats = 0, stop }) {
  const life = createLife(house, { habits, random: Math.random, paths })
  body.scale.setScalar(size)
  body.voice = who
  body.rotation.order = 'YXZ'
  for (const held of Object.values(holds)) body.add(...Object.values(held))
  const root = group(body)
  const center = V()
  let yaw = life.yaw
  let steps = 0
  let going = 0
  let showing = 'everything'
  let every = 0 // seconds until the next noise
  let hover = floats

  function show(id) {
    if (showing !== id) stop?.(showing)
    for (const [habit, held] of Object.entries(holds)) for (const prop of Object.values(held)) prop.visible = habit === id
    showing = id
    every = 0.7
  }
  show(null)
  return {
    who, body, life, root,
    get center() { return center.copy(body.position).setY(body.position.y + middle * size) },
    radius,
    get top() { return body.position.y + size * 1.32 },
    get gone() { return !root.visible },
    get doing() { return showing },
    get yaw() { return yaw },
    react(world) {
      body.kick(3)
      world.sound.pop()
    },
    showAll() {
      root.visible = true
      for (const held of Object.values(holds)) for (const prop of Object.values(held)) prop.visible = true
      showing = 'everything'
    },
    // Right where they are now, without the way there.
    jump() {
      yaw = life.yaw
      body.position.set(life.at.x, life.at.y + hover, life.at.z)
      body.settle()
    },
    // Somewhere else, all of a sudden. They find their own way back.
    put(at, turn) {
      life.at.x = at.x
      life.at.z = at.z
      yaw = turn
    },
    // Says what happened, like life.js does. loud: he's close enough to hear it. held: they're talking with him.
    update(dt, t, { loud, world, mouth, visitor, held, stay, avoid, pinned = null, extra = 0, fury = 0 }) {
      const events = pinned ? [] : life.update(dt, { visitor, held, stay, avoid })
      const { at, speed, lift } = life
      const id = !pinned && life.arrived && life.there ? life.doing : null
      if (id !== showing) show(id)
      const goal = pinned?.yaw ?? (held || life.chatting ? Math.atan2(visitor.x - at.x, visitor.z - at.z) : life.yaw)
      yaw += Math.atan2(Math.sin(goal - yaw), Math.cos(goal - yaw)) * (1 - Math.exp(-(speed > 0.1 ? 8 : 5) * dt))
      body.rest()
      going = ease(going, Math.min(1.25, speed / 0.95), 10, dt)
      steps += (speed * dt) / step
      hover = ease(hover, floats + extra, 2.4, dt)
      const bobbing = hover > 0.03 && !world.calm ? Math.sin(t * 1.7) * 0.025 : 0
      if (going > 0.04 && !floats) body.walk(steps, going)
      if (hover > 0.03) body.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.09, -0.02 + (world.calm ? 0 : Math.sin(t * 2.1 + i * 2.4) * 0.03), -0.05 - going * 0.1))
      if (pinned) body.position.copy(pinned.at)
      else body.position.set(at.x, at.y + lift + hover + bobbing, at.z)
      body.rotation.set(floats ? going * 0.12 : 0, yaw, 0)
      body.look.set(0, 0.9, 6).applyAxisAngle(UP, yaw).add(body.position)
      every = Math.max(0, every - dt)
      const noise = (seconds, make) => {
        if (every > 0) return
        every = seconds * (0.8 + Math.random() * 0.4)
        if (loud) make()
      }
      const chats = life.chatting || held
      if (pinned) pinned.pose?.(body)
      else if (lift > 0.12 && !floats) {
        body.hands.forEach((hand, i) => hand.set((i ? 1 : -1) * 0.5, 0.85 + Math.sin(t * 14 + i * Math.PI) * 0.09, 0.05))
        body.lift = 1
        body.open = 0.5
      } else if (id) poses[id]?.(body, life.spent, dt, { t, world, noise, chats, loud })
      if (chats && !pinned) body.look.copy(world.camera.position)
      if (fury > 0.02) fume(body, fury, chats && !pinned, world.calm ? 0 : Math.sin(t * 40) * 0.02)
      body.speak({ speaker: mouth.speaker ?? null, open: mouth.open })
      body.update(dt, t)
      for (const [hand, prop] of Object.entries(holds[id] ?? {})) prop.position.copy(body.arms[hand].hand.position)
      return events
    },
  }
}
