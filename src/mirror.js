// The only place in town where Clean can see all of himself. It's a real mirror, except for whoever is in it.
import * as THREE from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { createAura } from './aura.js'
import { dress } from './friends.js'
import { createCleanKid } from './cast.js'
import { ease, group, mesh, toon } from './look.js'
import { moving } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const TOO_FAR = 5.5 // meters: any further and it keeps the picture it had
const BORED = 2.2 // seconds he has to stand still before his reflection starts without him
const OWN = { holy: 'pray', weirdo: 'claws', balanced: 'weigh' } // his first trick, once it shows
const ACTS = ['wave', 'flex', 'wink', 'bow', 'dance']

// at: the middle of the glass, [x, y, z]. turn: which way it faces, like any other wall. only(k): hides every room but its own while it looks around, and puts them back.
export function createMirror(game, { at, turn, wide, tall, only }) {
  const { clean, session, world } = game
  const glass = moving(new Reflector(new THREE.PlaneGeometry(wide, tall), { textureWidth: Math.round(720 * (wide / tall)), textureHeight: 720, color: 0x7f7f7f, multisample: 4 }))
  glass.position.set(...at)
  glass.rotation.y = turn
  // He's all there: he just never gets to see it without help.
  const him = createCleanKid('grown')
  let dressed = null
  const rag = mesh(new THREE.PlaneGeometry(0.2, 0.2, 5, 5), toon(0xff8fb0, { side: THREE.DoubleSide }), [0, -0.12, 0.02])
  const cloth = rag.geometry.attributes.position
  for (let i = 0; i < cloth.count; i++) cloth.setZ(i, Math.sin(cloth.getX(i) * 40) * 0.02)
  rag.geometry.computeVertexNormals()
  him.arms[0].hand.add(rag)
  him.visible = false
  const aura = createAura(him)
  const root = group(glass, him)

  // Whatever only his own eyes should see: the hands in front of his nose.
  const look = glass.onBeforeRender
  let busy = false
  let cold = true // it has to be looked into once, from anywhere, so it's ready when he gets there
  glass.onBeforeRender = function (renderer, scene, camera) {
    if (busy || (!cold && camera.position.distanceTo(glass.position) > TOO_FAR)) return
    busy = true
    cold = false
    const shown = clean.parts.filter((part) => part.visible)
    shown.forEach((part) => (part.visible = false))
    him.visible = true
    const back = only()
    look.call(glass, renderer, scene, camera)
    back()
    him.visible = false
    shown.forEach((part) => (part.visible = true))
    busy = false
  }

  const out = V(0, 0, 1).applyAxisAngle(V(0, 1, 0), turn)
  const last = V()
  const eye = V()
  const acts = () => {
    const { side, stage } = session().path()
    return stage ? [OWN[side], ...ACTS] : ACTS
  }
  let still = 0
  let steps = 0
  let stride = 0
  let act = 0
  let time = 0
  return {
    root, glass, him, aura,
    get waving() { return still > BORED },
    update(dt, t) {
      time = t
      const { body, look: { yaw, pitch } } = clean
      const moved = Math.hypot(body.x - last.x, body.z - last.z)
      const speed = moved / Math.max(dt, 0.001)
      last.copy(body)
      const near = Math.hypot(body.x - at[0], body.z - at[2]) < 3.2 && Math.abs(body.y - (at[1] - tall / 2)) < 1
      if (!near) return void (still = 0)
      const facing = -Math.sin(yaw) * -out.x - Math.cos(yaw) * -out.z > 0.6
      if (speed > 0.15 || !facing) {
        if (still > BORED) act++
        still = 0
      } else still += dt
      if (dressed !== game.look()) dress(him, (dressed = game.look()))
      him.rest()
      him.position.copy(body)
      him.rotation.y = yaw + Math.PI
      him.updateMatrixWorld()
      stride = ease(stride, Math.min(1.2, speed / 2.4), 10, dt)
      steps += dt * (3 + speed * 0.7)
      if (stride > 0.05) him.walk(steps, stride)
      him.lean = pitch
      him.body.rotation.x = -pitch * 0.25
      // Eye to eye, with himself.
      eye.set(body.x, body.y + 1.36, body.z)
      him.look.copy(eye).addScaledVector(out, -2 * (eye.x - at[0]) * out.x - 2 * (eye.z - at[2]) * out.z)
      him.sleep = session().weariness() * 0.55
      const [right, left] = him.hands
      const since = still - BORED
      him.wiggle = 0
      if (since > 0) {
        const k = Math.min(1, since * 2.5)
        const beat = world.calm ? 0 : time
        him.happy = since > 0.6 && since < 2.4
        him.smile = 1
        const all = acts()
        switch (all[act % all.length]) {
          case 'pray': // and one eye open, to see how it looks
            for (const [hand, side] of [[right, -1], [left, 1]]) hand.lerp(V(side * 0.052, 0.74 + Math.sin(beat * 2) * 0.012, 0.44), k)
            him.curl = 0
            him.happy = false
            him.eyes[1].squint = since > 0.8 ? 1 : 0
            him.eyes[0].squint = since > 0.8 && Math.sin(beat * 0.9) > -0.2 ? 1 : 0
            him.lift = 0.5
            break
          case 'claws': // grrr
            for (const [hand, side] of [[right, -1], [left, 1]]) hand.lerp(V(side * 0.44, 1.02 + Math.abs(Math.sin(beat * 5 + side)) * 0.09, 0.3), k)
            him.curl = 0.9
            him.brow = 1
            him.happy = false
            him.open = 0.35 + Math.sin(beat * 5) * 0.12
            him.body.rotation.z = Math.sin(beat * 2.5) * 0.1 * k
            break
          case 'weigh': // a bit of this, a bit of that
            for (const [hand, side] of [[right, -1], [left, 1]]) hand.lerp(V(side * 0.42, 1.0 + Math.sin(beat * 2.2) * side * 0.13, 0.2), k)
            him.body.rotation.z = Math.sin(beat * 2.2) * 0.08 * k
            break
          case 'wave':
            left.lerp(V(0.42, 1.18 + Math.sin(beat * 9) * 0.03, 0.12), k)
            left.x += Math.sin(beat * 9) * 0.09 * k
            break
          case 'flex':
            for (const [hand, side] of [[right, -1], [left, 1]]) hand.lerp(V(side * 0.34, 1.13 + Math.abs(Math.sin(beat * 3)) * 0.05, 0.16), k)
            him.brow = 1
            break
          case 'wink':
            left.lerp(V(0.2, 0.86, 0.42), k)
            him.eyes[1].blink = him.eyes[0].blink = 0
            him.eyes[1].squint = since < 1.6 ? 1 : 0
            him.happy = false
            break
          case 'bow':
            him.body.rotation.x = Math.sin(Math.min(Math.PI, since * 2)) * 0.6
            right.lerp(V(-0.1, 0.82, 0.34), k)
            break
          default:
            him.body.position.x = Math.sin(beat * 6) * 0.06 * k
            him.body.rotation.z = Math.sin(beat * 6) * 0.12 * k
            right.y += (0.25 + Math.sin(beat * 6) * 0.2) * k
            left.y += (0.25 - Math.sin(beat * 6) * 0.2) * k
        }
      }
      if (since <= 0) him.eyes[0].squint = him.eyes[1].squint = 0
      aura.update(game.lean.now, time, world.calm)
      him.update(dt, time)
    },
    warm: () => (cold = true),
    // Done with showing off, and on to the next trick.
    bow() {
      still = BORED + 0.01
      act++
    },
  }
}
