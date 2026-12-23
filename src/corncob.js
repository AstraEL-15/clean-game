// Corn-elius: a corn on the cob in a chef's hat. Every kernel is real, and every one of them can pop.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { eyes, mouth } from './folks.js'
import { Spring, box, clamp, ease, group, lumpy, mesh, mix, painting, smooth, toon } from './look.js'
import { melt } from './melt.js'

const ROWS = 17
const AROUND = 13
const COUNT = ROWS * AROUND
const FAR = 1e3 // where he is when he isn't
const HOP = 0.42 // seconds
const LOOSE = 170 // how many popcorns can lie around
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

// One popped kernel, about as big as a fist when it's this one.
export const popcornShape = (size = 1) => lumpy(mergeGeometries([[0, 0.1, 0, 0.62], [0.42, -0.12, 0.16, 0.52], [-0.4, -0.06, 0.24, 0.5], [0.06, -0.2, -0.42, 0.5], [-0.12, 0.44, 0.1, 0.44]].map(([x, y, z, r]) => new THREE.SphereGeometry(r, 9, 7).translate(x, y, z))), 0.06, 7).scale(size, size, size)

// How wide he is at some height, from 0 (his feet) to 1 (his forehead).
const girth = (t) => 0.172 * Math.sqrt(1 - 0.72 * Math.max(0, (t - 0.45) / 0.55) ** 2) * (0.8 + 0.2 * smooth(0, 0.22, t))
const LOW = 0.17
const TALL = 0.8

// solids: what's in the room, so popcorn can land on it. floor: the room it lands in.
export function createCornelius({ who, solids, floor: { minX, maxX, minZ, maxZ } }) {
  // --- The cob ---
  const kernels = new THREE.InstancedMesh(box(0.076, 0.052, 0.05, 0.02, 0, 2), toon(0xffffff, { rim: 0.5, grain: 0.1 }), COUNT)
  const puffs = new THREE.InstancedMesh(popcornShape(), toon(0xffffff, { rim: 0.4, grain: 0.12 }), COUNT)
  const loose = new THREE.InstancedMesh(popcornShape(), toon(0xffffff, { rim: 0.4, grain: 0.12 }), LOOSE)
  const paint = new THREE.Color()
  const grid = Array.from({ length: COUNT }, (_, i) => {
    const row = Math.floor(i / AROUND)
    const t = row / (ROWS - 1)
    const angle = ((i % AROUND) + (row % 2) * 0.5) * ((Math.PI * 2) / AROUND)
    const out = V(Math.sin(angle), 0, Math.cos(angle))
    kernels.setColorAt(i, paint.setHex([0xffd21f, 0xffc81a, 0xffdb45, 0xffbe12][(i * 7 + row * 3) % 4]))
    puffs.setColorAt(i, paint.setHex([0xfffaf0, 0xfff3d2, 0xffffff, 0xffe9ac][(i * 5) % 4]))
    // Where it goes when all of them have popped: spread evenly over one big cloud.
    const up = 1 - ((i + 0.5) / COUNT) * 2
    const wide = Math.sqrt(1 - up * up)
    const cloud = V(Math.cos(i * 2.39996) * wide * 0.33, 0.62 + up * 0.42, Math.sin(i * 2.39996) * wide * 0.3)
    return { at: V(out.x * girth(t), LOW + t * TALL, out.z * girth(t)), out, angle, cloud, turn: i * 1.7, popped: 0, wants: 0, order: (i * 89) % COUNT }
  })
  for (const many of [kernels, puffs, loose]) {
    many.castShadow = many.receiveShadow = true
    many.frustumCulled = false
  }
  for (let i = 0; i < LOOSE; i++) loose.setColorAt(i, paint.setHex([0xfffaf0, 0xfff3d2, 0xffffff, 0xffe28a][i % 4]))

  const core = mesh(new THREE.LatheGeometry(Array.from({ length: 14 }, (_, i) => new THREE.Vector2(i === 13 ? 0 : girth(i / 12) * 0.93, LOW - 0.05 + (i / 12) * (TALL + 0.08))), 26), toon(0xe8a90c, { rim: 0.4 }))

  // --- What he wears ---
  const husk = toon(0x7cc242, { rim: 0.6, side: THREE.DoubleSide })
  const huskDark = toon(0x5aa52f, { rim: 0.5, side: THREE.DoubleSide })
  const white = toon(0xffffff, { rim: 0.5 })
  // A leaf that starts at the origin and curls outward as it goes up.
  const leaf = (long, wide, curl) => {
    const shape = new THREE.PlaneGeometry(1, 1, 8, 12)
    const p = shape.attributes.position
    for (let i = 0; i < p.count; i++) {
      const [x, t] = [p.getX(i) * 2, p.getY(i) + 0.5]
      const half = wide * Math.sin(Math.min(1, t * 1.02 + 0.16) * Math.PI) ** 0.7
      p.setXYZ(i, x * half, t * long, -x * x * half * 0.55 + curl * t * t * t)
    }
    shape.computeVertexNormals()
    return shape
  }
  const jacket = group(...[0, 1, 2, 3, 4, 5].map((i) => {
    const angle = 0.62 + (i / 5) * (Math.PI * 2 - 1.24) // open at the front
    const part = mesh(leaf(i % 2 ? 0.62 : 0.52, 0.15, 0.13), i % 2 ? husk : huskDark, [Math.sin(angle) * 0.182, 0.1, Math.cos(angle) * 0.182], [0, angle, 0])
    return part
  }))
  const legs = group(...[-1, 1].flatMap((side) => [
    mesh(new THREE.CapsuleGeometry(0.032, 0.09, 6, 12), huskDark, [side * 0.075, 0.1, 0]),
    mesh(lumpy(new THREE.SphereGeometry(0.068, 18, 12).scale(1, 0.62, 1.45), 0.004, 30), toon(0x8a4b2a, { rim: 0.6 }), [side * 0.08, 0.04, 0.035]),
  ]))
  const bib = painting(420, 420, (g) => {
    g.fillStyle = '#ffffff'
    g.fillRect(0, 0, 420, 420)
    g.strokeStyle = '#ff5f93'
    g.lineWidth = 16
    g.strokeRect(14, 14, 392, 392)
    g.fillStyle = '#e0345f'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = '400 92px "Darumadrop One", sans-serif'
    ;['KISS', 'THE COB'].forEach((words, i) => g.fillText(words, 210, 118 + i * 96, 350))
    g.beginPath() // lips, sort of
    g.moveTo(140, 316)
    g.quadraticCurveTo(175, 268, 210, 296)
    g.quadraticCurveTo(245, 268, 280, 316)
    g.quadraticCurveTo(210, 376, 140, 316)
    g.fill()
  })
  const apron = group(
    mesh(new THREE.CylinderGeometry(0.202, 0.226, 0.36, 26, 1, true, -0.86, 1.72), toon(0xffffff, { map: bib, side: THREE.DoubleSide, rim: 0.2 }), [0, 0.36, 0]),
    mesh(new THREE.TorusGeometry(0.2, 0.011, 6, 34).rotateX(Math.PI / 2), toon(0xff5f93), [0, 0.5, 0]),
  )
  const hat = group(
    mesh(new THREE.CylinderGeometry(0.128, 0.114, 0.13, 26), white, [0, 0.06, 0]),
    ...[[0, 0.19, 0, 0.115], [0.09, 0.165, 0.03, 0.09], [-0.09, 0.17, 0.02, 0.092], [0.02, 0.165, -0.085, 0.09], [0.01, 0.17, 0.085, 0.085]].map(([x, y, z, r]) => mesh(new THREE.SphereGeometry(r, 20, 14), white, [x, y, z])),
    // Silk, sticking out from under it.
    ...Array.from({ length: 15 }, (_, i) => mesh(new THREE.CapsuleGeometry(0.0075, 0.13, 3, 6), toon(0xf6dc8c, { rim: 0.6 }), [Math.sin(i * 0.42 + 0.15) * 0.127, -0.045, Math.cos(i * 0.42 + 0.15) * 0.127], [0.32 * Math.cos(i * 0.42), 0, -0.34 * Math.sin(i * 0.42)])).filter(({ position }) => position.z < 0.07),
  )
  const look = eyes(0.068, 0xffd21f, [[-0.072, 0.8, 0.15], [0.072, 0.8, 0.15]])
  const lips = mouth(0.034, [0, 0.632, 0.19], 0x7a1c0a, 1.35)
  // Silk again. It's a very good mustache.
  const whiskers = [-1, 1].map((side) => {
    const curl = new THREE.CatmullRomCurve3([[0, 0, 0.018], [0.05, 0.012, 0.016], [0.1, -0.012, -0.012], [0.135, 0.028, -0.042]].map(([x, y, z]) => V(x * side, y, z)))
    return mesh(new THREE.TubeGeometry(curl, 16, 0.0165, 8).scale(1, 1.15, 1), toon(0xf6dc8c, { rim: 0.7 }), [0, 0.692, 0.186])
  })
  const brows = [-1, 1].map((side) => {
    const brow = group(mesh(new THREE.CapsuleGeometry(0.0125, 0.06, 4, 10).rotateZ(Math.PI / 2), toon(0xd9b24a)))
    brow.position.set(side * 0.074, 0.892, 0.155)
    return brow
  })
  const face = group(...look, lips, ...whiskers, ...brows)
  // Two sleeves with a mitten each. The right one holds a spoon.
  const arms = [-1, 1].map((side) => {
    const spoon = side > 0 ? [
      mesh(new THREE.CapsuleGeometry(0.0115, 0.24, 4, 10), toon(0xc98a4b, { rim: 0.4 }), [0, -0.33, 0.07], [1.1, 0, 0]),
      mesh(new THREE.SphereGeometry(0.034, 16, 10).scale(1, 0.5, 1.35), toon(0xc98a4b, { rim: 0.4 }), [0, -0.268, 0.2], [0.2, 0, 0]),
    ] : []
    const arm = group(
      mesh(new THREE.CapsuleGeometry(0.034, 0.2, 6, 12), husk, [0, -0.13, 0]),
      mesh(new THREE.CylinderGeometry(0.056, 0.04, 0.06, 16, 1, true), huskDark, [0, -0.225, 0]),
      mesh(lumpy(new THREE.SphereGeometry(0.052, 18, 14), 0.003, 40), toon(0xffd21f, { rim: 0.6 }), [0, -0.28, 0]),
      ...spoon,
    )
    arm.position.set(side * 0.18, 0.53, 0)
    return arm
  })
  const body = group(core, jacket, legs, apron, hat, face, ...arms)
  for (const part of [jacket, legs, apron, hat, ...arms]) melt(part)
  body.add(kernels, puffs)
  const root = group(body)
  root.position.set(FAR, 0, 0)

  const squash = new Spring(1, 210, 8)
  const fluff = new Spring(0, 90, 9) // from cob to cloud
  const matrix = new THREE.Matrix4()
  const turn = new THREE.Quaternion()
  const tumble = new THREE.Euler()
  const size = V()
  const spot = V()
  const up = V(0, 1, 0)
  const collider = { minX: FAR, maxX: FAR, minZ: FAR, maxZ: FAR, top: 1.2 }
  const at = V(FAR, 0, 0)
  let yaw = 0
  let faces = 0 // which way he'd like to look
  let route = [] // where he still has to hop to
  let hop = null // { from, to, yaw, since }
  let light = false
  let calmly = false // no show, just change
  let talking = 0
  let dirtyKernels = true
  const pieces = []

  // How high whatever is under a falling popcorn is.
  const under = (x, z, y) => solids.reduce((high, s) => (x > s.minX && x < s.maxX && z > s.minZ && z < s.maxZ && !s.bottom && s.top <= y + 0.1 && s.top < 2.5 ? Math.max(high, s.top) : high), 0)
  function toss(from, speed) {
    if (pieces.length >= LOOSE) return
    pieces.push({ at: from.clone(), speed, turn: Math.random() * 6, spin: (Math.random() - 0.5) * 16, size: 0.05 + Math.random() * 0.034, down: false, gone: 0 })
  }
  function put(many, i, position, quaternion, scale) {
    many.setMatrixAt(i, matrix.compose(position, quaternion, size.setScalar(Math.max(0.0001, scale))))
  }

  return {
    root, loose, who, collider, look,
    get center() { return spot.set(at.x, at.y + 0.72, at.z).clone() },
    get radius() { return light ? 0.46 : 0.32 },
    get gone() { return at.x === FAR },
    get at() { return at },
    get light() { return light },
    get busy() { return Boolean(hop || route.length) },
    talk: (open) => (talking = open),
    react(world) {
      squash.speed = -3
      look.forEach((eye) => eye.kick(5 - Math.random() * 10, 7))
      light ? world.sound.popcorn(3) : world.sound.pop()
      if (light) for (let i = 0; i < 3; i++) toss(V(at.x, 0.9, at.z), V((Math.random() - 0.5) * 2, 2 + Math.random(), (Math.random() - 0.5) * 2))
    },
    // Puts him somewhere at once, or nowhere at all.
    stand(place) {
      route = []
      hop = null
      at.set(place?.x ?? FAR, 0, place?.z ?? 0)
      yaw = faces = place?.yaw ?? 0
    },
    // Sends him hopping from place to place: [{ x, z, yaw }].
    go(places) {
      route = [...places]
    },
    face: (way) => (faces = way),
    // How much of him has popped already, from 0 to 1.
    heat(amount) {
      if (light) return
      const most = Math.floor(amount * 0.42 * COUNT)
      for (const kernel of grid) kernel.wants = kernel.order < most ? 1 : 0
    },
    // All of him, at once. quiet: it happened a while ago.
    burst(world, quiet = false) {
      light = true
      calmly = quiet
      fluff.target = 1
      if (quiet) fluff.value = 1
      for (const kernel of grid) {
        kernel.wants = 1
        if (quiet) kernel.popped = 1
      }
      if (quiet) return
      squash.speed = 6
      for (let i = 0; i < 125; i++) {
        const way = i * 2.39996
        const far = 0.7 + ((i * 0.37) % 1) * 2.1
        toss(V(at.x, 0.8, at.z), V(Math.cos(way) * far + 0.9, 2.4 + ((i * 0.61) % 1) * 2.4, Math.sin(way) * far))
      }
      world.particles.stars(V(at.x, 0.9, at.z), 24, 0.6)
    },
    // Back to corn, the way he was.
    settle() {
      light = false
      fluff.target = fluff.value = 0
      for (const kernel of grid) kernel.wants = kernel.popped = 0
      dirtyKernels = true
    },
    // Popcorn that has been lying around since he was last here.
    litter() {
      for (let i = pieces.length; i < 110; i++) {
        const [x, z] = [minX + 0.2 + ((i * 0.618) % 1) * (maxX - minX - 0.4), minZ + 0.2 + ((i * 0.317) % 1) * (maxZ - minZ - 0.4)]
        pieces.push({ at: V(x, under(x, z, 1.2) + 0.03, z), speed: V(), turn: i, spin: 0, size: 0.05 + ((i * 0.77) % 1) * 0.034, down: true, gone: 0 })
      }
    },
    // Tidies up what lies around. now: at once.
    sweep(now = false) {
      if (now) pieces.length = 0
      for (const piece of pieces) piece.gone ||= 0.001 + Math.random() * 0.4
    },
    showAll() {
      kernels.count = puffs.count = COUNT
      loose.count = LOOSE
    },

    // doing: 'cooks', 'panics' or nothing. how: how hot it is, from 0 to 1.
    update(dt, t, world, { doing, how = 0 }) {
      // --- Popcorn, wherever it went ---
      for (const piece of pieces) {
        if (piece.gone) {
          piece.gone += dt * 2.4
          continue
        }
        if (piece.down) continue
        piece.speed.y -= 7.5 * dt
        const before = piece.at.y
        piece.at.addScaledVector(piece.speed, dt)
        for (const [axis, low, high] of [['x', minX, maxX], ['z', minZ, maxZ]]) if (piece.at[axis] < low + 0.08 || piece.at[axis] > high - 0.08) {
          piece.at[axis] = clamp(piece.at[axis], low + 0.08, high - 0.08)
          piece.speed[axis] *= -0.4
        }
        piece.turn += piece.spin * dt
        const ground = under(piece.at.x, piece.at.z, before) + 0.03
        if (piece.at.y < ground) {
          piece.at.y = ground
          if (piece.speed.y > -1) piece.down = true
          piece.speed.multiplyScalar(0.45)
          piece.speed.y *= -0.7
        }
      }
      for (let i = pieces.length - 1; i >= 0; i--) if (pieces[i].gone >= 1) pieces.splice(i, 1)
      loose.count = pieces.length
      pieces.forEach((piece, i) => {
        turn.setFromEuler(tumble.set(piece.turn, piece.turn * 1.7, piece.turn * 0.6))
        put(loose, i, piece.at, turn, piece.size * (1 - smooth(0.4, 1, piece.gone)))
      })
      loose.instanceMatrix.needsUpdate = true
      root.visible = at.x !== FAR
      if (!root.visible) return void Object.assign(collider, { minX: FAR, maxX: FAR, minZ: FAR, maxZ: FAR })

      // --- Getting around, in hops ---
      if (!hop && route.length) {
        const to = route.shift()
        hop = { from: at.clone(), to: V(to.x, 0, to.z), yaw: to.yaw, since: 0 }
        squash.speed = 3
        world.sound.boing()
      }
      if (hop) {
        hop.since += dt / (HOP * (light ? 1.5 : 1))
        const k = Math.min(1, hop.since)
        at.lerpVectors(hop.from, hop.to, k)
        at.y = Math.sin(k * Math.PI) * (light ? 0.55 : 0.3)
        if (Math.hypot(hop.to.x - hop.from.x, hop.to.z - hop.from.z) > 0.05) faces = Math.atan2(hop.to.x - hop.from.x, hop.to.z - hop.from.z)
        if (k === 1) {
          if (hop.yaw !== undefined) faces = hop.yaw
          at.y = 0
          squash.speed = -4
          light ? world.sound.popcorn(1) : world.sound.thud(0.12)
          hop = null
        }
      }
      yaw += Math.atan2(Math.sin(faces - yaw), Math.cos(faces - yaw)) * (1 - Math.exp(-9 * dt))
      const wide = light ? 0.34 : 0.2
      Object.assign(collider, { minX: at.x - wide, maxX: at.x + wide, minZ: at.z - wide, maxZ: at.z + wide })

      // --- Being corn ---
      const panics = doing === 'panics' && !hop
      const shake = world.calm || !panics ? 0 : (0.004 + 0.014 * how) * Math.sin(t * 47)
      const drift = light && !world.calm ? 0.05 + Math.sin(t * 1.7) * 0.035 : 0 // he hardly weighs anything now
      root.position.set(at.x + shake, at.y + drift, at.z)
      root.rotation.y = yaw
      const tall = clamp(squash.update(dt), 0.72, 1.3)
      const fat = 1 + (1 - tall) * 0.45
      body.scale.set(fat, tall, fat)
      body.rotation.z = world.calm ? 0 : Math.sin(t * (doing === 'cooks' ? 4.6 : 1.5)) * (doing === 'cooks' ? 0.035 : 0.025) + talking * 0.05 * Math.sin(t * 17)
      const cloud = calmly ? fluff.target : Math.max(0, fluff.update(dt))
      const airy = Math.min(1, cloud)
      core.visible = airy < 0.5
      jacket.scale.set(1 + 0.7 * airy, 1, 1 + 0.7 * airy)
      jacket.position.y = legs.position.y = 0
      apron.scale.set(1 + 0.78 * airy, 1 - 0.1 * airy, 1 + 0.86 * airy)
      hat.position.set(0, mix(0.965, 1.02, airy), 0)
      hat.rotation.z = 0.13 * Math.sin(t * 1.2) * (world.calm ? 0 : 1) + (panics ? 0.06 * Math.sin(t * 31) * how : 0) + 0.16
      face.position.set(0, mix(0, -0.03, airy), mix(0, 0.235, airy) + cloud * 0.01)
      lips.scale.y = 0.3 + talking * 1.1 + (panics ? 0.5 : 0)
      const worry = panics ? 0.5 : doing === 'cooks' ? -0.16 : 0.05
      brows.forEach((brow, i) => {
        brow.rotation.z = ease(brow.rotation.z, (i ? -1 : 1) * worry, 10, dt)
        brow.position.y = 0.892 + (panics ? 0.03 : 0) + talking * 0.012
      })
      look.forEach((eye) => {
        eye.scale.setScalar(ease(eye.scale.x, panics ? 1.22 : 1, 10, dt))
        eye.update(dt, panics ? null : world.lookAt)
      })
      arms.forEach((arm, i) => {
        const side = i ? 1 : -1
        const wave = world.calm ? 0 : Math.sin(t * 13 + i * 2)
        const [lift, forth] = panics || hop ? [2.55 + wave * 0.22, 0.1] : doing === 'cooks' && i ? [0.12, -1.12 + (world.calm ? 0 : Math.sin(t * 4.6) * 0.2)] : [0.3 + talking * 0.55 + (light ? 0.75 : 0), -0.25 * talking]
        arm.rotation.z = ease(arm.rotation.z, side * lift, 12, dt)
        arm.rotation.x = ease(arm.rotation.x, forth, 12, dt)
        arm.position.x = side * mix(0.18, 0.31, airy)
      })
      // Kernels turn into popcorn one by one.
      for (const kernel of grid) {
        if (kernel.popped === kernel.wants) continue
        dirtyKernels = true
        if (!kernel.popped && !light) world.sound.popcorn(1)
        kernel.popped = light ? Math.min(1, kernel.popped + dt * (3 + (kernel.order % 7))) : Math.min(1, kernel.popped + dt * 7)
      }
      if (!dirtyKernels && !light) return
      dirtyKernels = light
      grid.forEach((kernel, i) => {
        const { popped, out, angle } = kernel
        put(kernels, i, kernel.at, turn.setFromAxisAngle(up, angle), airy > 0.9 ? 0 : 1 - smooth(0.1, 0.5, popped))
        spot.copy(kernel.at).addScaledVector(out, 0.03).lerp(kernel.cloud, airy)
        if (light && !world.calm) spot.y += Math.sin(t * 3 + i) * 0.006
        turn.setFromEuler(tumble.set(kernel.turn, kernel.turn * 1.3, 0))
        put(puffs, i, spot, turn, popped ? (0.056 + 0.042 * airy) * popped * (1 + 0.5 * Math.sin(Math.min(1, popped) * Math.PI)) : 0)
      })
      kernels.instanceMatrix.needsUpdate = puffs.instanceMatrix.needsUpdate = true
    },
  }
}
