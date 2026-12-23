// Hoseph, a fire extinguisher who has waited nine years for this, and everything he has inside him.
import * as THREE from 'three'
import { eyes, mouth } from './folks.js'
import { COLORS, Spring, box, clamp, group, mesh, painting, smooth, toon } from './look.js'
import { melt } from './melt.js'

const BLOBS = 420
const FLIES = 8.5 // meters per second
const STAYS = 16 // seconds before it melts away
const PER_SECOND = 46
const LIFTING = 0.3
const LEAVING = 0.85
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

// Foam: it flies, it sticks, and after a while it's gone again. Or water, which doesn't stay.
// speed: meters per second. arc: how high it flies. onLand(spot): a blob got where it was going.
export function createFoam({ color = 0xf4fcff, blobs: most = BLOBS, speed = FLIES, stays = STAYS, arc = 0.45, onLand } = {}) {
  const heap = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), toon(color, { rim: 0.7, grain: 0.06 }), most)
  heap.frustumCulled = false
  heap.castShadow = false
  heap.receiveShadow = true
  heap.count = 0
  const matrix = new THREE.Matrix4()
  const turn = new THREE.Quaternion()
  const size = V()
  const spot = V()
  const blobs = []
  let next = 0
  return {
    heap,
    fly(from, to, big = 1) {
      blobs[next] = { from: from.clone(), to: to.clone(), long: Math.max(0.05, from.distanceTo(to) / speed), age: 0, size: (0.035 + Math.random() ** 2 * 0.065) * big, stays: stays * (0.7 + Math.random() * 0.6), wide: 0.9 + Math.random() * 0.5, spread: Math.random() * 6.3 }
      next = (next + 1) % most
      heap.count = blobs.length
    },
    clear() {
      blobs.length = next = heap.count = 0
    },
    // Whatever is left melts sooner.
    fade: () => blobs.forEach((blob) => (blob.stays = Math.min(blob.stays, blob.age - blob.long + 0.5 + Math.random() * 2.5))),
    update(dt) {
      heap.count = blobs.length // getting ready shows one that isn't there
      if (!blobs.length) return
      blobs.forEach((blob, i) => {
        blob.age += dt
        const k = Math.min(1, blob.age / blob.long)
        const lies = blob.age - blob.long
        spot.lerpVectors(blob.from, blob.to, k)
        spot.y += Math.sin(k * Math.PI) * blob.long * arc
        if (k === 1 && !blob.landed) {
          blob.landed = true
          onLand?.(blob.to)
        }
        const grown = k < 1 ? 0.35 + 0.4 * k : (0.75 + 0.45 * smooth(0, 0.25, lies)) * (1 - smooth(blob.stays * 0.9 - 0.1, blob.stays, lies))
        heap.setMatrixAt(i, matrix.compose(spot, turn, size.set(blob.wide, k < 1 ? 1 : 0.8, blob.wide).multiplyScalar(Math.max(0.0001, blob.size * grown))))
      })
      heap.instanceMatrix.needsUpdate = true
    },
  }
}

// game: what every place gets. line: where he hangs, by his pegs. floor(x, z, y): how high the ground is there.
export function createExtinguisher(game, { who, line, floor }) {
  const { camera, clean, particles, sound } = game
  // --- Him. The nozzle points along -Z, and his face looks at whoever holds him ---
  const red = toon(0xff3b3b, { rim: 0.6, grain: 0.06 })
  const black = toon(0x33264a, { rim: 0.6 })
  const chrome = toon(COLORS.chrome, { rim: 0.8 })
  const label = painting(512, 200, (g) => {
    g.fillStyle = '#fffdf2'
    g.fillRect(0, 0, 512, 200)
    g.fillStyle = '#e0345f'
    g.fillRect(0, 0, 512, 16)
    g.fillRect(0, 184, 512, 16)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = '400 62px "Darumadrop One", sans-serif'
    g.fillText('SHAKE WELL', 256, 72, 480)
    g.fillStyle = '#2b1745'
    g.font = '400 46px "Darumadrop One", sans-serif'
    g.fillText('HE LIKES IT', 256, 134, 480)
  })
  const outline = [[0, -0.2], [0.082, -0.2], [0.1, -0.18], [0.1, 0.1], [0.088, 0.14], [0.045, 0.175], [0.04, 0.2], [0, 0.2]]
  const hose = new THREE.CatmullRomCurve3([[0.02, 0.225, -0.02], [0.1, 0.27, -0.03], [0.15, 0.2, -0.07], [0.1, 0.17, -0.15], [0, 0.185, -0.2]].map((p) => V(...p)))
  const look = eyes(0.043, 0xff3b3b, [[-0.044, 0.095, 0.088], [0.044, 0.095, 0.088]])
  const lips = mouth(0.02, [0, 0.032, 0.1], 0x5a0f12, 1.5)
  const lever = group(mesh(box(0.034, 0.016, 0.15, 0.007), black, [0, 0, 0.055]))
  lever.position.set(0, 0.268, -0.02)
  const still = melt(group(
    mesh(new THREE.LatheGeometry(outline.map(([x, y]) => new THREE.Vector2(x, y)), 30), red),
    mesh(new THREE.CylinderGeometry(0.1015, 0.1015, 0.085, 30, 1, true, -1.25, 2.5), toon(0xffffff, { map: label, rim: 0.2 }), [0, -0.075, 0]),
    mesh(new THREE.TorusGeometry(0.094, 0.012, 8, 30).rotateX(Math.PI / 2), black, [0, -0.194, 0]),
    mesh(new THREE.CylinderGeometry(0.026, 0.034, 0.05, 16), black, [0, 0.22, 0]),
    mesh(box(0.034, 0.018, 0.16, 0.007), black, [0, 0.238, 0.05]),
    mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 18).rotateX(Math.PI / 2), chrome, [0, 0.222, 0.036]),
    mesh(new THREE.TubeGeometry(hose, 26, 0.0135, 8), black),
    mesh(new THREE.CylinderGeometry(0.036, 0.016, 0.1, 20).rotateX(-Math.PI / 2), black, [0, 0.185, -0.245]),
    // A small gold badge he gave himself.
    mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.01, 5).rotateX(Math.PI / 2), toon(0xffc21a, { rim: 0.9 }), [0.058, -0.012, 0.083], [0, 0.6, 0]),
  ))
  const brows = [-1, 1].map((side) => mesh(new THREE.CapsuleGeometry(0.0085, 0.036, 4, 8).rotateZ(Math.PI / 2), black, [side * 0.045, 0.15, 0.085], [-0.3, 0, side * 0.32], { cast: false }))
  const body = group(still, lever, ...look, lips, ...brows)
  const root = group(body)
  const pegs = group(...[-1, 1].flatMap((side) => [
    mesh(new THREE.CapsuleGeometry(0.0055, line.drop - 0.02, 4, 8), toon(0xffffff), [side * 0.035, line.drop / 2, 0], [0, 0, side * -0.05]),
    mesh(box(0.018, 0.06, 0.024, 0.006), toon(0xf6b26b), [side * 0.045, line.drop, 0]),
  ]))
  melt(pegs)
  pegs.position.set(line.x, line.y - line.drop, line.z)
  const foam = createFoam()

  const home = V(line.x, line.y - line.drop - 0.27, line.z)
  const NOZZLE = V(0, 0.185, -0.3)
  const squash = new Spring(1, 260, 9)
  const swing = new Spring(0, 40, 2.2)
  const recoil = new Spring(0, 300, 14)
  const from = { at: V(), turn: new THREE.Quaternion() }
  const goal = V()
  const goalTurn = new THREE.Quaternion()
  const tilt = new THREE.Euler(0, 0, 0, 'YXZ')
  const hands = [V(), V()]
  const nozzle = V()
  const target = V()
  let state = 'home' // then 'held', then 'leaving'
  let since = 0
  let spraying = false
  let owed = 0
  let hum = 0
  let talking = 0

  const go = (next) => {
    state = next
    since = 0
    from.at.copy(root.position)
    from.turn.copy(root.quaternion)
  }
  return {
    root, pegs, foam, who, look,
    get center() { return state === 'home' ? home.clone().setY(home.y + 0.03) : V(999, 0, 0) },
    radius: 0.26,
    get gone() { return state !== 'home' },
    get holding() { return state === 'held' },
    get spraying() { return state === 'held' && spraying && since > LIFTING },
    get nozzle() { return nozzle },
    get at() { return home },
    talk: (open) => (talking = open),
    react(world) {
      squash.speed = -3
      swing.speed += world.camera.position.z < line.z ? -3 : 3
      look.forEach((eye) => eye.kick(5, 6))
      world.sound.clang()
    },
    take() {
      go('held')
      spraying = false
      clean.hold(null)
      sound.pop()
      sound.clang()
      particles.stars(home, 18, 0.4)
    },
    trigger: (on) => (spraying = on),
    // Back on the line by himself, the way he came. Proudly, if there's a reason.
    leave() {
      if (state !== 'held') return
      spraying = false
      game.handsFree()
      go('leaving')
      sound.whoosh()
    },
    reset() {
      foam.clear()
      if (state === 'home') return
      if (state === 'held') game.handsFree()
      state = 'home'
      spraying = false
    },
    // Where he is in Clean's arms. Asked for every frame, right after the camera moved.
    hug() {
      if (state !== 'held') return null
      const { yaw, pitch } = clean.look
      goalTurn.setFromEuler(tilt.set(clamp(pitch, -1.1, 1) * 0.8 + 0.06 + recoil.value * 0.5, yaw + 0.1, 0))
      goal.set(0.05, -0.43 + clamp(pitch, -1, 0.6) * 0.06, -0.62 + recoil.value).applyQuaternion(goalTurn).add(camera.position)
      if (spraying && !game.world.calm) goal.y += Math.sin(game.time() * 61) * 0.0035
      const k = smooth(0, LIFTING, since)
      root.position.lerpVectors(from.at, goal, k)
      root.quaternion.slerpQuaternions(from.turn, goalTurn, k)
      root.updateMatrixWorld()
      hands.forEach((hand, i) => root.localToWorld(hand.set(i ? 0.135 : -0.135, i ? 0.02 : -0.1, 0.02)))
      root.localToWorld(nozzle.copy(NOZZLE))
      return { hands, turn: goalTurn }
    },
    showAll: () => (root.visible = pegs.visible = true),

    // aim(): where the foam goes: { at }. seen: whether the line is in view.
    update(dt, t, world, { seen, aim }) {
      since += dt
      const tall = clamp(squash.update(dt), 0.8, 1.2)
      body.scale.set(2 - tall, tall, 2 - tall)
      lips.scale.y = 0.35 + talking * 1.1 + (this.spraying ? 0.9 : 0)
      brows.forEach((brow, i) => (brow.rotation.z = (i ? 1 : -1) * (state === 'held' ? 0.42 : -0.1)))
      look.forEach((eye) => eye.update(dt, world.camera.position))
      lever.rotation.x = this.spraying ? 0.13 : -0.12
      recoil.target = this.spraying ? 0.035 : 0
      recoil.update(dt)
      pegs.visible = seen
      root.visible = state !== 'home' || seen
      swing.update(dt)
      pegs.rotation.x = world.calm ? 0 : swing.value * 0.2
      if (state === 'home') {
        // Hanging out to dry.
        const sway = world.calm ? 0 : swing.value * 0.2 + Math.sin(t * 1.3) * 0.04
        root.position.set(home.x, home.y + (1 - Math.cos(sway)) * 0.2, home.z - Math.sin(sway) * (line.drop + 0.2) * 0.5)
        root.quaternion.setFromEuler(tilt.set(sway, line.yaw + (world.calm ? 0 : Math.sin(t * 0.7) * 0.16), 0))
      }
      if (state === 'leaving') {
        // Like a balloon that's been let go of.
        const k = Math.min(1, since / LEAVING)
        const way = goal.set(-Math.sin(clean.look.yaw), 0, -Math.cos(clean.look.yaw))
        root.position.copy(from.at).addScaledVector(way, k * 1.1)
        root.position.x += Math.sin(k * 13) * 0.2 * k
        root.position.y += k * k * 0.9 + Math.sin(k * 9) * 0.08
        root.rotateZ(dt * 14)
        root.scale.setScalar(1 - smooth(0.7, 1, k) * 0.95)
        root.updateMatrixWorld()
        if (!world.calm) foam.fly(root.localToWorld(nozzle.set(0, -0.2, 0)), target.copy(root.position).addScaledVector(way, -0.8).setY(floor(root.position.x, root.position.z, 0.1) + 0.03), 0.7)
        if (k === 1) {
          particles.stars(root.position, 16, 0.4)
          particles.bubbles(root.position, 10, 0.5)
          sound.pop()
          state = 'home'
          root.scale.setScalar(1)
          swing.speed = 7
        }
      }
      if (this.spraying) {
        const { at } = aim()
        const far = nozzle.distanceTo(at)
        for (owed += PER_SECOND * dt * (world.calm ? 0.5 : 1); owed > 1; owed--) {
          const loose = 0.05 + far * 0.055
          target.copy(at).add(goal.set((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2).multiplyScalar(loose))
          target.y = Math.max(target.y, floor(target.x, target.z, clean.body.y) + 0.02)
          foam.fly(nozzle, target)
        }
        if ((hum -= dt) <= 0) {
          hum = 0.09
          sound.foam()
        }
      }
      foam.update(dt)
    },
  }
}
