// The others in your crew, the way you see them: a whole Clean each, with their own soap, foam and scent, and whatever they're holding.
import * as THREE from 'three'
import { createCleanKid } from './cast.js'
import { FOAMS, SOAPS, readLook } from './crewlook.js'
import { COLORS, ease, group, mesh, toon } from './look.js'
import { melt, moving } from './melt.js'
import { createDuster, createLance, createSprayBottle, createVacuum } from './tools.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
export const TOOLS = ['rag', 'spray', 'vacuum', 'duster', 'washer']
export const DOES = { reaches: 1, carries: 2, hauls: 4, slides: 8, busy: 16, away: 32, bare: 64, lifts: 128, limp: 256, sways: 512 }
const WAVES_FOR = 2.2
const POINTS_FOR = 5
const BEHIND = 9 // how quickly they catch up with where they are by now

// Where every ball of foam goes: [x, y, z, how big].
const CURLS = {
  mohawk: [[0, 0.62, 0.16, 0.8], [0, 0.72, 0.1, 0.95], [0, 0.82, 0.02, 1.05], [0, 0.84, -0.08, 1], [0, 0.76, -0.17, 0.95], [0, 0.64, -0.23, 0.85], [0, 0.52, -0.27, 0.7], [0, 0.94, -0.03, 0.75], [0, 0.6, 0.02, 0.8], [0, 0.6, -0.1, 0.8]],
  bun: [[0, 0.66, 0, 1.1], [0.1, 0.62, 0.04, 0.8], [-0.1, 0.62, 0.04, 0.8], [0, 0.62, 0.1, 0.8], [0.05, 0.62, -0.1, 0.8], [-0.05, 0.62, -0.1, 0.8], [0, 0.86, -0.04, 1.35], [0.05, 0.93, -0.02, 0.9], [-0.06, 0.92, -0.05, 0.85], [0, 0.78, -0.02, 0.7]],
  cloud: [[0, 0.78, 0, 1.9], [0.2, 0.7, 0.03, 1.4], [-0.2, 0.7, 0.03, 1.4], [0.03, 0.68, 0.17, 1.2], [0.1, 0.7, -0.16, 1.5], [-0.12, 0.7, -0.16, 1.5], [0.12, 0.9, 0.02, 1.2], [-0.12, 0.9, 0, 1.25], [0.27, 0.58, -0.04, 1], [-0.27, 0.58, -0.04, 1]],
  pigtails: [[0, 0.65, 0, 1.15], [0.1, 0.62, 0.05, 0.8], [-0.1, 0.62, 0.05, 0.8], [0, 0.62, 0.11, 0.8], [0.28, 0.62, -0.02, 1.25], [-0.28, 0.62, -0.02, 1.25], [0.37, 0.52, -0.03, 1], [-0.37, 0.52, -0.03, 1], [0.41, 0.41, -0.02, 0.75], [-0.41, 0.41, -0.02, 0.75]],
}

export function dress(kid, look) {
  const [soap, foam] = readLook(look)
  kid.skin.color.setHex(SOAPS[soap])
  const spots = CURLS[FOAMS[foam]]
  if (spots) kid.hair.children.forEach((curl, i) => {
    const [x, y, z, big] = spots[i % spots.length]
    curl.position.set(x, y, z)
    curl.geometry.computeBoundingSphere()
    curl.scale.setScalar((0.098 * big) / curl.geometry.boundingSphere.radius)
  })
  kid.sprig.visible = !['bun', 'cloud', 'mohawk'].includes(FOAMS[foam])
}

// "Hello, I'm Minty", floating over somebody's head.
function badge(name, color) {
  const canvas = Object.assign(document.createElement('canvas'), { width: 512, height: 176 })
  const g = canvas.getContext('2d')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }))
  sprite.scale.set(0.62, 0.213, 1)
  sprite.raycast = () => {}
  const draw = (below = '') => {
    g.clearRect(0, 0, 512, 176)
    g.fillStyle = '#2b1745'
    g.beginPath(); g.roundRect(6, 6, 500, 164, 44); g.fill()
    g.fillStyle = `#${new THREE.Color(color).getHexString()}`
    g.beginPath(); g.roundRect(20, 20, 472, 136, 34); g.fill()
    g.fillStyle = '#2b1745'
    g.textAlign = 'center'
    g.font = '26px system-ui, sans-serif'
    g.fillText(below || "Hello, I'm", 256, 54)
    let size = 76
    do g.font = `${size}px "Darumadrop One", "Comic Sans MS", sans-serif`; while (g.measureText(name).width > 440 && (size -= 4) > 30)
    g.fillText(name, 256, 128)
    texture.needsUpdate = true
  }
  draw()
  return { sprite, draw }
}

function somebody(name, look) {
  const him = createCleanKid('grown')
  dress(him, look)
  him.hair.children.forEach((curl) => curl.updateMatrix())
  melt(him.body)
  const [soap] = readLook(look)
  const root = moving(group(him))
  const tag = badge(name, SOAPS[soap])
  root.add(tag.sprite)

  const rag = mesh(new THREE.PlaneGeometry(0.2, 0.2, 5, 5), toon(0xff8fb0, { side: THREE.DoubleSide }), [0, -0.12, 0.02])
  const cloth = rag.geometry.attributes.position
  for (let i = 0; i < cloth.count; i++) cloth.setZ(i, Math.sin(cloth.getX(i) * 40) * 0.02)
  rag.geometry.computeVertexNormals()
  const bottle = createSprayBottle()
  bottle.bottle.position.set(0, 0.155, -0.045)
  bottle.dress(false)
  const pole = createLance()
  pole.lance.position.set(0, -0.045, -0.03)
  pole.redden(false)
  him.arms[0].hand.add(rag, bottle.bottle, pole.lance)
  let vacuum = null // the big ones only get built once somebody takes them out
  let duster = null
  // Both his hands are full of bin.
  const load = mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.42, 18), toon(COLORS.teal, { rim: 0.5 }), [0, 0.62, 0.42])
  load.visible = false
  him.add(load)

  const goal = V()
  const spot = V()
  const hand = V()
  const tip = V()
  const grip = V()
  const lies = new THREE.Quaternion()
  const backwards = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI)
  const falls = V()
  let turn = 0
  let steps = 0
  let stride = 0
  let fresh = true
  let wasLimp = false
  let waves = 0
  let points = null // { at, left }
  let puffs = 0
  let shown = ''
  return {
    root, him,
    // Where he holds something small.
    get grip() { return him.localToWorld(grip.set(-0.16, 0.6, 0.44)) },
    wave: () => (waves = WAVES_FOR),
    point: (at) => (points = { at: V(...at), left: POINTS_FOR }),
    cheer: () => him.kick(3),
    arrives: () => (fresh = true),
    gone() {
      root.removeFromParent()
      tag.sprite.material.map.dispose()
      tag.sprite.material.dispose()
    },
    // pose: what they said about themselves, see together.js.
    update(dt, pose, { time, calm, camera, particles, status = '', talking = 0 }) {
      root.visible = Boolean(pose)
      if (!pose) return void (fresh = true)
      const [x, y, z, yaw, pitch, held, does, rx, ry, rz] = pose
      const is = (what) => (does & DOES[what]) > 0
      goal.set(x, y, z)
      if (fresh || goal.distanceTo(him.position) > 3) {
        him.position.copy(goal)
        turn = yaw
        fresh = false
      }
      const before = hand.copy(him.position)
      him.position.lerp(goal, 1 - Math.exp(-BEHIND * dt))
      const speed = Math.hypot(him.position.x - before.x, him.position.z - before.z) / Math.max(dt, 0.001)
      turn += Math.atan2(Math.sin(yaw - turn), Math.cos(yaw - turn)) * (1 - Math.exp(-12 * dt))
      him.rest()
      const limp = is('limp') && Number.isFinite(rx)
      // He lies there however he lies there. His arms and legs hang wherever down is.
      if (limp) {
        lies.set(rx, ry, rz, Math.sqrt(Math.max(0, 1 - rx * rx - ry * ry - rz * rz)))
        if (wasLimp) him.quaternion.slerp(lies, 1 - Math.exp(-14 * dt))
        else him.quaternion.copy(lies)
        him.position.lerp(goal.set(x, y, z).sub(falls.set(0, 0.72, 0).applyQuaternion(him.quaternion)), wasLimp ? 1 - Math.exp(-14 * dt) : 1)
        wasLimp = true
        him.updateMatrixWorld()
        falls.set(0, -1, 0).applyQuaternion(lies.copy(him.quaternion).invert())
        him.hands.forEach((hand, i) => hand.set((i ? 1 : -1) * 0.3, 0.86, 0).addScaledVector(falls, 0.42 + 0.05 * Math.sin(time * 5 + i)))
        him.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.15, 0.12, 0).addScaledVector(falls, 0.16))
        him.look.set(x - Math.sin(yaw) * Math.cos(pitch) * 4, y + Math.sin(pitch) * 4, z - Math.cos(yaw) * Math.cos(pitch) * 4)
        him.open = talking
        him.smile = -0.4
        him.curl = 0
        for (const part of [rag, bottle.bottle, pole.lance, load]) part.visible = false
        for (const made of [vacuum, duster]) if (made) made.root.visible = false
        him.update(dt, time)
        tag.sprite.position.set(x, y + 1.3, z)
        if (status !== shown) tag.draw((shown = status))
        return
      }
      if (wasLimp) him.quaternion.identity()
      wasLimp = false
      him.rotation.y = turn + Math.PI
      stride = ease(stride, Math.min(1.2, speed / 2.4), 10, dt)
      steps += dt * (3 + speed * 0.7)
      if (is('slides')) {
        him.body.rotation.x = 1.25
        him.body.position.y = 0.3
      } else if (stride > 0.05) him.walk(steps, stride)
      him.body.rotation.x -= pitch * 0.25
      if (is('sways') && !calm) him.body.rotation.z += Math.sin(time * 1.9) * 0.13 + Math.sin(time * 3.1) * 0.06
      him.updateMatrixWorld()
      him.look.set(x - Math.sin(yaw) * Math.cos(pitch) * 4, y + 1.36 + Math.sin(pitch) * 4, z - Math.cos(yaw) * Math.cos(pitch) * 4)
      him.open = talking
      him.sleep = is('away') ? 0.85 : 0

      const tool = TOOLS[held]
      const busy = is('hauls') || is('carries') || is('lifts')
      rag.visible = tool === 'rag' && !busy && !is('bare')
      bottle.bottle.visible = tool === 'spray' && !busy
      pole.lance.visible = tool === 'washer' && !busy
      load.visible = is('hauls')
      const [right, left] = him.hands
      if (is('hauls') || is('lifts')) for (const [each, side] of [[right, -1], [left, 1]]) each.set(side * 0.21, 0.6, 0.42)
      else if (is('carries')) right.set(-0.16, 0.72, 0.42)
      const reaches = is('reaches') && Number.isFinite(rx)
      if (reaches) {
        spot.set(rx, ry, rz)
        if (tool === 'rag' || tool === 'spray') him.touch(0, tool === 'rag' ? [rx, ry, rz] : [x + (rx - x) * 0.4, y + 0.85, z + (rz - z) * 0.4], 1)
        him.smile = 1
        him.curl = 0.6
      }
      for (const [name, made] of [['vacuum', vacuum], ['duster', duster]]) if (made) made.root.visible = tool === name && !busy
      if ((tool === 'vacuum' || tool === 'duster') && !busy) {
        if (tool === 'vacuum' && !vacuum) root.add((vacuum = createVacuum()).root)
        if (tool === 'duster' && !duster) root.add((duster = createDuster()).root)
        right.set(-0.22, 0.66, 0.34)
        him.localToWorld(hand.copy(right))
        if (reaches) tip.lerp(spot, 1 - Math.exp(-16 * dt))
        else tip.lerp(goal.set(x - Math.sin(turn - 0.25) * 0.95, y + (tool === 'vacuum' ? 0.02 : 1.9), z - Math.cos(turn - 0.25) * 0.95), 1 - Math.exp(-10 * dt))
        if (tool === 'vacuum') vacuum.place(dt, { hand, tip, camera, running: reaches, grounded: true, above: false, calm, full: 0 })
        else duster.place(dt, { hand, tip, pressed: reaches ? 1 : 0, drag: { x: 0, z: 0 }, full: 0 })
      }
      if (tool === 'washer' && !busy) {
        right.set(-0.2, 0.7, 0.4)
        if (reaches) particles.bubbles(spot, 1, 0.6)
      }
      if (points && (points.left -= dt) > 0) {
        if (points.left > POINTS_FOR - 2.4) {
          const to = him.worldToLocal(goal.copy(points.at)).sub(him.shoulders[1]).normalize()
          left.copy(him.shoulders[1]).addScaledVector(to, 0.5)
          left.y += him.hip
          him.curl = 0.9
        }
      } else points = null
      if ((waves -= dt) > 0) {
        left.set(0.42 + Math.sin(time * 9) * 0.09, 1.2 + Math.sin(time * 9) * 0.03, 0.12)
        him.curl = 0
        him.happy = true
      }
      if (!calm && (puffs -= dt) < 0) {
        puffs = 1.6 + Math.random() * 2
        particles.bubbles(goal.copy(him.position).setY(him.position.y + 1.1), 2, 0.35)
      }
      him.update(dt, time)
      tag.sprite.position.copy(him.position).setY(him.position.y + (is('slides') ? 1.05 : 2.42) + (calm ? 0 : Math.sin(time * 1.8) * 0.012))
      if (status !== shown) tag.draw((shown = status))
    },
  }
}

// Something somebody points at: a bouncing ring in their color.
function marker(color) {
  const root = moving(group(mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 28), new THREE.MeshBasicMaterial({ color, transparent: true, depthTest: false }), [0, 0, 0], [0, 0, 0], { cast: false, receive: false })))
  root.renderOrder = 5
  let left = 0
  return {
    root,
    at(spot) {
      root.position.set(...spot)
      left = POINTS_FOR
    },
    update(dt, camera, time, calm) {
      left -= dt
      root.visible = left > 0
      if (left <= 0) return
      root.lookAt(camera.position)
      root.scale.setScalar((1 + (calm ? 0 : Math.sin(time * 7) * 0.16)) * Math.min(1, left * 3) * Math.max(1, root.position.distanceTo(camera.position) / 5))
    },
  }
}

// scene: the group that comes along from place to place.
export function createFriends(scene) {
  const all = new Map() // by id: { body, mark }
  return {
    // here: [{ id, name, look, pose, status }]
    update(dt, here, about) {
      for (const [id, each] of all) {
        if (here.some((friend) => friend.id === id)) continue
        each.body.gone()
        each.mark.root.removeFromParent()
        all.delete(id)
      }
      for (const { id, name, look, pose, status, talking } of here) {
        if (!all.has(id)) {
          const made = { body: somebody(name, look), mark: marker(SOAPS[readLook(look)[0]]) }
          scene.add(made.body.root, made.mark.root)
          all.set(id, made)
        }
        const { body, mark } = all.get(id)
        body.update(dt, pose, { ...about, status, talking })
        mark.update(dt, about.camera, about.time, about.calm)
      }
    },
    wave: (id) => all.get(id)?.body.wave(),
    cheer: () => all.forEach(({ body }) => body.cheer()),
    point(id, at) {
      all.get(id)?.body.point(at)
      all.get(id)?.mark.at(at)
    },
    get: (id) => all.get(id)?.body ?? null,
  }
}
