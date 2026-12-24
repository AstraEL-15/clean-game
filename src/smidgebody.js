// What Smidge looks like: a puddle with two eyes, who can stand up if there's a reason to.
import * as THREE from 'three'
import { Mouth } from './cast.js'
import { GooglyEye, Spring, clamp, ease, group, mesh, mix, smooth, toon } from './look.js'

const AROUND = 26
const UPWARD = 13
const TALL = 0.5 // meters, standing
const TRAIL = 16 // spots he leaves behind
const DRIES = 3.2 // seconds
const THIN = new THREE.Color(0xb0693f) // the same brown as something on somebody's cheek, a long time ago
const STUFFED = new THREE.Color(0x6e4630)
const plain = { cast: false, receive: false }

export function createSmidgeBody() {
  // Rings from the rim of the puddle to the top of his head.
  const geometry = new THREE.BufferGeometry()
  const points = new Float32Array(((AROUND + 1) * UPWARD + 1) * 3)
  geometry.setAttribute('position', new THREE.BufferAttribute(points, 3).setUsage(THREE.DynamicDrawUsage))
  const corners = []
  for (let ring = 0; ring < UPWARD - 1; ring++) {
    for (let i = 0; i < AROUND; i++) {
      const [a, b] = [ring * (AROUND + 1) + i, (ring + 1) * (AROUND + 1) + i]
      corners.push(a, a + 1, b, a + 1, b + 1, b)
    }
  }
  const top = (AROUND + 1) * UPWARD
  for (let i = 0; i < AROUND; i++) corners.push((UPWARD - 1) * (AROUND + 1) + i, (UPWARD - 1) * (AROUND + 1) + i + 1, top)
  geometry.setIndex(corners)
  const goo = toon(THIN, { rim: 0.55, grain: 0.16 })
  const blob = mesh(geometry, goo)
  blob.frustumCulled = false

  const eyes = [[-0.078, 0.092], [0.09, 0.068]].map(([x, size]) => {
    const eye = new GooglyEye(size, 0x8a4e2e)
    eye.position.x = x
    return eye
  })
  const mouth = new Mouth(0.115)
  const blush = new THREE.MeshBasicMaterial({ color: 0xff7f8f, transparent: true, opacity: 0.55, depthWrite: false })
  const cheeks = [-0.135, 0.145].map((x) => mesh(new THREE.CircleGeometry(0.026, 14), blush, [x, -0.075, 0.045], [0, x * 4, 0], plain))
  const face = group(...eyes, mouth, ...cheeks)
  // Two strings of him, for holding things.
  const arms = [-1, 1].map(() => mesh(new THREE.CapsuleGeometry(0.034, 1, 3, 9).translate(0, 0.5, 0), goo, [0, 0, 0], [0, 0, 0], { receive: false }))
  const root = group(blob, face, ...arms)

  const drops = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 11).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7a4527, transparent: true, opacity: 0.4, depthWrite: false }), TRAIL)
  drops.frustumCulled = false
  const left = Array.from({ length: TRAIL }, () => ({ x: 0, y: 0, z: 0, size: 0, age: DRIES }))
  let nextDrop = 0
  let sinceDrop = 0
  const water = mesh(new THREE.SphereGeometry(0.62, 22, 16), new THREE.MeshBasicMaterial({ color: 0xd8f6ff, transparent: true, opacity: 0.15, depthWrite: false }), [0, 0.3, 0], [0, 0, 0], plain)
  water.visible = false
  root.add(water)

  const up = new Spring(1, 120, 9)
  const wide = new Spring(1, 150, 8)
  const place = new THREE.Matrix4()
  const goal = new THREE.Vector3()
  const straight = new THREE.Vector3(0, 1, 0)
  const last = new THREE.Vector3()
  let tall = TALL
  let lean = [0, 0]
  let time = 0
  let chews = 0
  const head = new THREE.Vector3() // in the world

  return {
    root, drops, head,
    get tall() { return tall * up.value },
    // Something happened to him.
    squash(much = -4) { up.speed += much },
    swell(much = 3) { wide.speed += much },
    kick(x, y) { eyes.forEach((eye) => eye.kick(x, y)) },
    forget() {
      left.forEach((drop) => (drop.age = DRIES))
      last.copy(root.position)
    },
    // flat: like a puddle. size: how full he is. walking: meters per second. reach: how high he has to get, in meters above where he stands.
    // toward: which way his head hangs, [x, z] in his own space. hands: two spots in the world to hold on to, or null. open: how far his mouth is.
    update(dt, { flat, size, walking, reach = 0, toward = [0, 0], hands = null, open = 0, chewing = false, scared = false, asleep = false, happy = false, bows = false, lookAt, bubble = false, full = 0, calm }) {
      time += dt
      up.target = flat ? 0.02 : scared ? 1.25 : bows ? 0.62 : 1
      up.stiffness = flat ? 260 : 120
      const stands = clamp(up.update(dt), 0.01, 1.6)
      wide.target = 1
      const fat = clamp(wide.update(dt), 0.6, 1.6) * Math.sqrt(size)
      tall = ease(tall, Math.max(TALL * Math.sqrt(size), reach), 7, dt)
      lean = lean.map((value, i) => ease(value, toward[i], 7, dt))
      chews = chewing ? chews + dt : 0
      const step = calm ? 0 : walking * 0.02
      const long = clamp(tall / TALL, 1, 9)
      const neck = 0.165 * fat / Math.sqrt(long)
      const height = Math.max(0.03, tall * stands)
      const is = smooth(0.05, 0.7, stands) // a puddle, or somebody
      // A skirt of goo, a neck, and a round head on top, whatever is in between.
      const round = 0.19 * fat
      const crown = Math.max(0.05, height - round * 1.55)
      let k = 0
      const ring = (radius, y, wave) => {
        const t = clamp(y / height)
        const bend = clamp(y / crown) ** 1.5 // his head stays round, wherever it hangs
        for (let i = 0; i <= AROUND; i++) {
          const a = ((i % AROUND) / AROUND) * Math.PI * 2
          const lobes = 1 + wave * (0.17 * Math.sin(a * 3 + 0.6) + 0.11 * Math.sin(a * 5 + 2) + 0.05 * Math.sin(a * 2 + time * 2.6))
          const wobble = calm ? 0 : Math.sin(time * 9 + t * 5) * step * t
          points[k++] = Math.sin(a) * radius * lobes + lean[0] * bend + wobble
          points[k++] = y
          points[k++] = Math.cos(a) * radius * lobes + lean[1] * bend
        }
      }
      const rim = mix(0.36, 0.27, is) * fat
      for (let i = 0; i < UPWARD; i++) {
        const t = i / (UPWARD - 1)
        const puddle = [rim * (1 - t * 0.9), Math.sin(t * 1.5) * 0.045 * fat]
        const stand = t < 0.2 ? [mix(rim, neck * 1.25, (t / 0.2) ** 0.55), (t / 0.2) ** 2 * Math.min(0.09, height * 0.2)]
          : t < 0.55 ? [mix(neck * 1.25, neck, Math.sin(((t - 0.2) / 0.35) * Math.PI * 0.5)), mix(Math.min(0.09, height * 0.2), crown, (t - 0.2) / 0.35)]
            : [Math.max(0.02, Math.cos(((t - 0.55) / 0.45) * 2.6 - 1.05) * round), crown + (Math.sin(((t - 0.55) / 0.45) * 2.6 - 1.05) + 0.87) * round * 0.83]
        ring(mix(puddle[0], stand[0], is), Math.min(height * 1.02, mix(puddle[1], stand[1], is)), 1 - smooth(0.05, 0.4, t) * is)
      }
      points[k++] = lean[0]
      points[k++] = Math.max(points[k - 3 * (AROUND + 1)], height)
      points[k++] = lean[1]
      geometry.attributes.position.needsUpdate = true
      geometry.computeVertexNormals()
      goo.color.copy(THIN).lerp(STUFFED, full * 0.7)

      // His face sits on the front of his head, or floats on the puddle.
      face.position.set(lean[0], mix(0.07, height - 0.17 * fat, is), lean[1] + mix(0.1, 0.13 * fat, is))
      face.rotation.x = mix(-0.5, 0, is)
      face.scale.setScalar(mix(1, fat, 0.6))
      for (const eye of eyes) {
        eye.squint = asleep ? 1 : chewing ? 0.35 : 0
        eye.awake = scared
        eye.happy = happy
        eye.scale.setScalar(scared ? 1.35 : 1)
      }
      const bite = chewing ? 0.5 + 0.5 * Math.sin(chews * 13) : scared ? 1 : open
      mouth.position.set(0.005, mix(-0.03, -0.105, is), 0.068)
      mouth.smile = scared ? -0.9 : 0.85
      mouth.open = bite
      mouth.update(dt)
      cheeks.forEach((cheek) => (cheek.visible = is > 0.5))
      root.updateMatrixWorld()
      for (const eye of eyes) eye.update(dt, lookAt)
      head.set(lean[0], height, lean[1]).applyMatrix4(root.matrixWorld)

      arms.forEach((arm, i) => {
        arm.visible = Boolean(hands) && is > 0.4
        if (!arm.visible) return
        arm.position.set((i ? 1 : -1) * neck * 0.9, height * 0.62, 0)
        root.worldToLocal(goal.copy(hands[i])).sub(arm.position)
        arm.scale.y = Math.max(0.05, goal.length())
        arm.quaternion.setFromUnitVectors(straight, goal.normalize())
      })
      water.visible = bubble
      if (bubble && !calm) water.scale.set(1 + Math.sin(time * 3) * 0.03, 1 - Math.sin(time * 3) * 0.03, 1)

      // What he leaves behind. It dries up by itself, so he says.
      const moved = Math.hypot(root.position.x - last.x, root.position.z - last.z)
      last.copy(root.position)
      sinceDrop += moved < 1 ? moved : 0
      if (sinceDrop > 0.42 && !bubble) {
        sinceDrop = 0
        Object.assign(left[nextDrop++ % TRAIL], { x: root.position.x, y: root.position.y + 0.012, z: root.position.z, size: (0.07 + ((nextDrop * 7) % 5) * 0.018) * fat, age: 0 })
      }
      left.forEach((drop, i) => {
        drop.age = Math.min(DRIES, drop.age + dt)
        const size = drop.size * smooth(0, 0.12, drop.age) * smooth(DRIES, DRIES * 0.4, drop.age)
        drops.setMatrixAt(i, place.makeScale(size || 1e-5, 1, size || 1e-5).setPosition(drop.x, drop.y, drop.z))
      })
      drops.instanceMatrix.needsUpdate = true
      drops.visible = left.some(({ age }) => age < DRIES)
    },
  }
}

// The book he's writing, and a pencil he found under a sofa.
export function createBook() {
  const cover = toon(0xc23a6a, { grain: 0.1 })
  const paper = toon(0xfff3d6, { grain: 0.1, rim: 0 })
  const pages = [-1, 1].map((side) => mesh(new THREE.BoxGeometry(0.17, 0.022, 0.24), paper, [side * 0.086, 0.032, 0], [0, 0, side * 0.12]))
  const covers = [-1, 1].map((side) => mesh(new THREE.BoxGeometry(0.19, 0.012, 0.26), cover, [side * 0.092, 0.013, 0], [0, 0, side * 0.1]))
  const lines = mesh(new THREE.PlaneGeometry(0.12, 0.17).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7a4527, transparent: true, opacity: 0.45 }), [-0.086, 0.046, 0], [0, 0, 0.12], plain)
  const pencil = group(
    mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.17, 6), toon(0xffc21a), [0, 0.11, 0]),
    mesh(new THREE.ConeGeometry(0.011, 0.03, 6).rotateX(Math.PI), toon(0x2b1745), [0, 0.012, 0]),
  )
  const root = group(...covers, ...pages, lines, pencil)
  let time = 0
  return {
    root,
    update(dt, { writing, calm }) {
      time += dt
      const t = calm ? 0 : time
      const line = (t * 0.35) % 1
      if (writing) pencil.position.set(0.03 + ((t * 0.9) % 1) * 0.11, 0.045 + Math.abs(Math.sin(t * 9)) * 0.008, -0.08 + line * 0.16)
      else pencil.position.set(0.12, 0.05, 0.05)
      pencil.rotation.set(writing ? 0.35 : 1.5, 0, writing ? -0.4 + Math.sin(t * 17) * 0.08 : 0.3)
    },
  }
}
