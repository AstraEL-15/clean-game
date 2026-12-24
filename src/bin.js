// A trash can with fine taste. The vacuum and the duster get emptied into him.
import * as THREE from 'three'
import { COLORS, GooglyEye, Spring, box, clamp, ease, group, lumpy, mesh, toon } from './look.js'

const RIM = 0.6 // how high his mouth is

// at: where he stands, [x, z]. extras: anything else he wears on his lid.
export function createBin({ who, at, turn, paint, trim, extras = [] }) {
  const HOME = new THREE.Vector3(at[0], 0, at[1])
  const tin = toon(paint, { rim: 0.7 })
  const dark = toon(trim, { rim: 0.4 })
  const outline = [[0, 0], [0.2, 0], [0.21, 0.03], [0.245, RIM - 0.03], [0.265, RIM - 0.02], [0.265, RIM], [0.235, RIM], [0.225, RIM - 0.04]]
  const can = group(
    mesh(new THREE.LatheGeometry(outline.map(([x, y]) => new THREE.Vector2(x, y)), 40), toon(paint, { rim: 0.7, side: THREE.DoubleSide })),
    mesh(new THREE.CircleGeometry(0.224, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x2b1033 }), [0, RIM - 0.1, 0], [0, 0, 0], { cast: false }),
    ...[0.14, 0.3, 0.46].map((y) => mesh(new THREE.TorusGeometry(0.213 + y * 0.06, 0.013, 8, 40).rotateX(Math.PI / 2), dark, [0, y, 0])),
    ...[-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.05, 0.014, 8, 18), dark, [side * 0.255, 0.42, 0], [0, 0, 0])),
  )
  const tongue = mesh(lumpy(new THREE.SphereGeometry(0.11, 20, 14).scale(1, 0.32, 1.25), 0.004, 30), toon(COLORS.pink, { rim: 0.5 }), [0, RIM - 0.05, 0.05], [0.1, 0, 0])
  // Yesterday's snack.
  const peel = toon(COLORS.glove, { rim: 0.4 })
  for (let i = 0; i < 3; i++) can.add(mesh(new THREE.CapsuleGeometry(0.022, 0.11, 6, 12).translate(0, -0.06, 0), peel, [-0.2, RIM + 0.01, 0.15], [0.25 - i * 0.28, 0, -0.35 + i * 0.32]))

  // The lid is the top half of his head, hinged at the back.
  const eyes = [-0.09, 0.09].map((x) => {
    const eye = new GooglyEye(0.088, paint)
    eye.position.set(x, 0.11, 0.4)
    return eye
  })
  const lid = group(
    mesh(new THREE.SphereGeometry(0.275, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.36, 1), tin, [0, 0, 0.25]),
    mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.028, 40), dark, [0, 0.004, 0.25]),
    mesh(box(0.12, 0.035, 0.04, 0.016), dark, [0, 0.115, 0.2]),
    ...[-0.06, 0.06].map((x) => mesh(box(0.05, 0.05, 0.022, 0.01), toon(0xffffff), [x, -0.026, 0.505], [0, 0, x], { cast: false })),
    ...eyes,
    ...extras,
  )
  lid.position.set(0, RIM + 0.012, -0.25)
  const body = group(can, tongue, lid)
  const root = group(body)
  root.position.copy(HOME)
  root.rotation.y = turn

  const flap = new Spring(0, 170, 9)
  const squash = new Spring(1, 210, 9)
  let chewing = 0
  let open = 0
  let talking = 0
  let time = 0
  const mouth = HOME.clone().setY(RIM + 0.06)
  const spot = { minX: HOME.x - 0.26, maxX: HOME.x + 0.5, minZ: HOME.z - 0.26, maxZ: HOME.z + 0.26, top: 0.75 }
  const collider = { ...spot }
  const burst = new THREE.Vector3()

  return {
    root,
    who,
    center: HOME.clone().setY(0.52),
    radius: 0.42,
    top: 0.95,
    cleans: ['vacuum', 'duster'],
    mouth,
    collider,
    home: HOME,
    turn,
    gone: false, // whether he's out
    agape: 0, // how wide his mouth hangs open whatever happens, from 0 to 1
    // Off he goes: nobody bumps into him or talks to him where he used to stand.
    leave() {
      this.gone = true
      Object.assign(collider, { minX: 999, maxX: 999 })
      squash.speed = 3
    },
    // Back on his spot, with a bounce.
    settle() {
      this.gone = false
      this.agape = 0
      Object.assign(collider, spot)
      root.position.copy(HOME)
      root.rotation.set(0, turn, 0)
      root.scale.setScalar(1)
      squash.speed = -4
      flap.speed = 6
    },
    // Something landed in him.
    swallow() {
      squash.speed = -4
      flap.speed = 9
      chewing = 0.6
    },
    react(world) {
      squash.speed = -4
      flap.speed = 7
      eyes.forEach((eye) => eye.kick(4 - Math.random() * 8, 7))
      world.particles.dust(root.localToWorld(burst.set(0, RIM + 0.06, 0)), new THREE.Vector3(0, 1.2, 0), 7)
    },
    // On a beat.
    bop() {
      squash.speed -= 2.4
      flap.speed += 4
    },
    // Opens wide for a while, then chews.
    take(world, seconds) {
      open = seconds
      chewing = 0
      squash.speed = 2
    },
    set talking(amount) { talking = amount },
    // hungry: someone with a full tool is about. He can't hide his excitement.
    update(dt, { lookAt, calm, hungry, onMunch }) {
      time += dt
      if (open > 0 && (open -= dt) <= 0) {
        chewing = 1
        squash.speed = -5
        onMunch()
      }
      chewing = Math.max(0, chewing - dt * 1.4)
      const chomp = chewing > 0 ? 0.2 * Math.abs(Math.sin(time * 15)) : 0
      flap.target = open > 0 ? 1.25 : Math.max(this.agape * 1.7, chomp, talking * 0.42, hungry ? 0.32 + (calm ? 0 : 0.1 * Math.sin(time * 7)) : 0)
      lid.rotation.x = -clamp(flap.update(dt), 0, 1.7)
      const tall = clamp(squash.update(dt), 0.6, 1.4)
      body.scale.set(1 + (1 - tall) * 0.5, tall, 1 + (1 - tall) * 0.5)
      body.rotation.z = ease(body.rotation.z, hungry && !calm ? Math.sin(time * 9) * 0.05 : 0, 10, dt)
      for (const eye of eyes) {
        eye.happy = chewing > 0
        eye.update(dt, lookAt)
      }
    },
  }
}

// A fat bouncing arrow for "over here!"
export function createPointer() {
  const paint = toon(COLORS.pink, { rim: 0.8, emissive: COLORS.pink, emissiveIntensity: 0.45 })
  const arrow = group(
    mesh(new THREE.ConeGeometry(0.115, 0.17, 24).rotateX(Math.PI), paint, [0, 0.085, 0], [0, 0, 0], { cast: false }),
    mesh(new THREE.CapsuleGeometry(0.042, 0.11, 8, 16), paint, [0, 0.235, 0], [0, 0, 0], { cast: false }),
  )
  const size = new Spring(0, 210, 13)
  let time = 0
  arrow.visible = false
  return {
    root: arrow,
    // at: the spot to point down at, or null. eyes: right in front of those it gets out of the way.
    update(dt, at, calm, eyes) {
      time += dt
      size.target = at ? 1 : 0
      if (at) arrow.position.copy(at)
      if (!calm) arrow.position.y += at ? 0.05 * Math.abs(Math.sin(time * 5)) : 0
      const room = clamp((arrow.position.distanceTo(eyes) - 0.45) / 0.65)
      arrow.scale.setScalar(Math.max(0.001, size.update(dt) * room))
      arrow.visible = size.value * room > 0.01
    },
  }
}
