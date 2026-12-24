// A mess that isn't anybody in particular: on a floor, up a wall, or all over a car. Any house can have as many as it likes.
import * as THREE from 'three'
import { createBits } from './bits.js'
import { createFilth } from './filth.js'
import { clamp, group, smooth } from './look.js'
import { melt } from './melt.js'

const EDGE = 0.1 // how far beside it still counts as pointing at it
const REACH = { crumbs: 3.3, grime: 5.2 } // meters

// who: whoever speaks up for it. at: its middle. faces: 'up', 'down' on a ceiling, or which way a wall looks (0 is south).
// bits: loose things lying on it, as kinds for createBits. critters(root, size): whoever lives in it.
// leans: how much further than usual he can reach for it.
// extras: things that stand on it until it's clean, seen from the root: x and z along the picture, y away from it.
export function createPatch({ who, size, at, faces, mess = 'dust', bits, critters, extras, giggle = 0, leans = 0 }) {
  const { width, height } = size
  const root = group()
  root.position.set(...at)
  if (faces === 'down') root.rotation.x = Math.PI
  else if (faces !== 'up') root.rotation.set(Math.PI / 2, faces, 0, 'YXZ')
  root.visible = false
  const filth = createFilth(size, new THREE.PlaneGeometry(width, height).rotateX(-Math.PI / 2), { crumbs: mess === 'crumbs', wet: mess === 'grime', mark: mess === 'fog' ? 'dust' : mess })
  const loose = bits && createBits(root, bits, size, 0.008)
  const folk = critters?.(root, size)
  if (extras) {
    melt(extras)
    root.add(extras)
  }
  root.add(filth.layer)
  const seen = { origin: new THREE.Vector3(), direction: new THREE.Vector3(), turn: new THREE.Matrix4() }
  const mouth = new THREE.Vector3()
  let there = false // whether there's a mess at all
  let over = 0 // counts up once it's clean
  let talking = 0

  return {
    root, who, size, mess, giggle, folk,
    patch: true,
    get there() { return there },
    soil(picture, made, done) {
      there = !done
      over = 0
      root.visible = there
      if (!there) return
      filth.soil(picture, made, done)
      loose?.scatter(made.crumbs, picture)
      folk?.settleIn(made.critters, picture)
      extras?.scale.setScalar(1)
    },
    // Nothing wrong here yet.
    clear() {
      there = root.visible = false
    },
    show(picture) {
      filth.show(picture)
      loose?.notice(picture)
      folk?.notice(picture, this.toWorld)
    },
    jeer: () => folk?.jeer(),
    find: filth.find,
    aim(ray, reach = REACH[mess] ?? 2.6) {
      if (!there || over) return null
      root.updateWorldMatrix(true, false)
      seen.turn.copy(root.matrixWorld).invert()
      const { x, y, z } = seen.origin.copy(ray.origin).applyMatrix4(seen.turn)
      const way = seen.direction.copy(ray.direction).transformDirection(seen.turn)
      if (way.y > -0.02) return null
      const far = -y / way.y
      const [across, down] = [x + way.x * far + width / 2, z + way.z * far + height / 2]
      if (far < 0 || far > reach + leans || across < -EDGE || down < -EDGE || across > width + EDGE || down > height + EDGE) return null
      return [clamp(across, 0.02, width - 0.02), clamp(down, 0.02, height - 0.02)]
    },
    // Where on it somebody's belly is, if he's right on top.
    under({ x, y, z }) {
      if (!there || over || faces !== 'up' || Math.abs(y - at[1]) > 0.35) return null
      const [across, down] = [x - at[0] + width / 2, z - at[2] + height / 2]
      return across < 0 || down < 0 || across > width || down > height ? null : [across, down]
    },
    toWorld: ([x, y], lift = 0) => root.localToWorld(new THREE.Vector3(x - width / 2, lift, y - height / 2)),
    normal: () => new THREE.Vector3(0, 1, 0).transformDirection(root.matrixWorld),
    rub() {},
    splash: filth.splash,
    dye: filth.dye,
    poke: () => folk?.poke?.(),
    celebrate(spot) {
      filth.sweep(spot)
      loose?.sweep()
      folk?.sweep?.()
      over = 0.001
    },
    set talking(amount) { talking = amount },
    set onCrumb(run) { if (loose) loose.onBit = run },
    // Into the picture for a moment, so nothing has to be made ready once it's really there.
    showAll: () => (root.visible = true),
    update(dt, { camera, calm, nozzle }) {
      if (!there) return void (root.visible = false)
      const at = nozzle && root.worldToLocal(mouth.copy(nozzle))
      if (over) {
        over += dt
        extras?.scale.setScalar(Math.max(0.001, 1 + 0.4 * Math.sin(Math.min(1, over * 2.4) * Math.PI) - smooth(0.12, 0.42, over)))
        if (over > 3.2) return void (there = root.visible = false)
      }
      filth.update(dt, calm)
      loose?.update(dt, { mouth: at, calm })
      folk?.update(dt, { camera, calm, mouth: at, talking })
    },
  }
}
