// A party in one room: the lights go down, the mirror ball comes down, and it snows soap. Any house can throw one.
import * as THREE from 'three'
import { box, clamp, ease, group, mesh, mix, painting, smooth, toon } from './look.js'
import { LOUD } from './sterile.js'

export const BEAT = 0.5 // seconds, the same as the music
const DOTS = 120
const FLAKES = 170
const flat = { cast: false, receive: false }
const TINTS = [0xff6fae, 0x57d5ff, 0xffe14d, 0x8dff9a, 0xc79bff]

function mosaic() {
  const map = painting(512, 256, (g) => {
    g.fillStyle = '#4b4673'
    g.fillRect(0, 0, 512, 256)
    const shades = ['#ffffff', '#cfe9ff', '#a9c4f5', '#f3d9ff', '#dff9ff', '#8fa6e6']
    for (let x = 0; x < 32; x++) for (let y = 0; y < 16; y++) {
      g.fillStyle = shades[(x * 7 + y * 13 + ((x * y) % 5)) % shades.length]
      g.fillRect(x * 16 + 1.5, y * 16 + 1.5, 13, 13)
    }
  })
  return map
}
const banner = (words) => painting(1024, 160, (g) => {
  g.clearRect(0, 0, 1024, 160)
  const wide = 1024 / words.length
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `400 104px ${LOUD}`
  for (let i = 0; i < words.length; i++) {
    const y = 8 + Math.sin(((i + 0.5) / words.length) * Math.PI) * 14
    g.fillStyle = ['#ff5f93', '#ffd21f', '#37c8a8', '#4f9df0', '#b06bf0'][i % 5]
    g.beginPath()
    g.moveTo(i * wide + 5, y)
    g.lineTo((i + 1) * wide - 5, y)
    g.lineTo((i + 1) * wide - 5, y + 104)
    g.lineTo((i + 0.5) * wide, y + 138)
    g.lineTo(i * wide + 5, y + 104)
    g.fill()
    g.fillStyle = '#fffdf6'
    g.fillText(words[i], (i + 0.5) * wide, y + 58)
  }
})

// bounds: the room, with its floor and height. ball: [x, z] it hangs over. sign: { words, at, turn, width } on a wall.
export function createParty({ bounds, floor = 0, height, ball: [x, z], sign: { words, at, turn = 0, width } }) {
  const { minX, maxX, minZ, maxZ } = bounds
  const roof = floor + height
  const root = group()
  const globe = mesh(new THREE.SphereGeometry(0.23, 32, 16), new THREE.MeshBasicMaterial({ map: mosaic() }), [0, 0, 0], [0, 0, 0], { receive: false })
  const rope = mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 8).translate(0, 0.5, 0), toon(0xffd21f), [0, 0.2, 0], [0, 0, 0], { cast: false })
  const hanging = group(globe, rope, mesh(new THREE.CylinderGeometry(0.05, 0.075, 0.05, 20), toon(0xffc21a, { rim: 0.9 }), [0, 0.225, 0]))
  hanging.position.set(x, roof + 0.5, z)

  // Little lights on the walls, the floor and everybody.
  const glow = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
  const dots = new THREE.InstancedMesh(new THREE.CircleGeometry(0.075, 14), glow, DOTS)
  dots.frustumCulled = dots.castShadow = dots.receiveShadow = false
  dots.renderOrder = 2
  const ways = Array.from({ length: DOTS }, (_, i) => {
    const y = 0.72 - 1.62 * ((i + 0.5) / DOTS)
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    return new THREE.Vector3(Math.cos(i * 2.4) * r, y, Math.sin(i * 2.4) * r)
  })
  for (let i = 0; i < DOTS; i++) dots.setColorAt(i, new THREE.Color(TINTS[i % TINTS.length]))

  const soap = new THREE.InstancedMesh(box(0.034, 0.005, 0.024, 0.002), toon(0xffffff, { rim: 0.8, grain: 0.1 }), FLAKES)
  soap.frustumCulled = soap.castShadow = soap.receiveShadow = false
  const flakes = Array.from({ length: FLAKES }, (_, i) => {
    soap.setColorAt(i, new THREE.Color([0xffffff, 0xffd6e8, 0xd8f6ff, 0xfff4c2][i % 4]))
    return { x: 0, y: -1, z: 0, falls: 0.42 + ((i * 0.618) % 1) * 0.4, phase: i * 1.7, size: 0 }
  })
  const paper = mesh(new THREE.PlaneGeometry(width, width * 0.156), new THREE.MeshBasicMaterial({ map: banner(words), transparent: true, side: THREE.DoubleSide }), at, [0, turn, 0], flat)
  root.add(hanging, dots, soap, paper)

  let on = false
  let snowing = false
  let hangs = 0 // how far down the ball is, 0 to 1
  let dark = 0
  let unfurled = 0
  let turned = 0
  let time = 0
  let beats = 0
  const matrix = new THREE.Matrix4()
  const turnTo = new THREE.Quaternion()
  const size = new THREE.Vector3()
  const spot = new THREE.Vector3()
  const way = new THREE.Vector3()
  const face = new THREE.Vector3()
  const forward = new THREE.Vector3(0, 0, 1)
  const euler = new THREE.Euler()

  return {
    root,
    middle: new THREE.Vector3(x, roof - 0.62, z),
    get dark() { return dark },
    get beats() { return beats },
    // What color the room is right now.
    tint: (color) => color.set(TINTS[Math.floor(beats / 4) % TINTS.length]),
    // The ball stays once it has come down.
    hang(now) {
      if (now) hangs = 1
      else [hangs, dark, unfurled, on, snowing] = [0, 0, 0, false, false]
    },
    dim: () => (on = true),
    // Music. From here on, there's a beat.
    begin() {
      snowing = true
      beats = 0
      time = 0
    },
    end: () => (on = snowing = false),
    // Everything at once, so it's ready before it's needed.
    showAll() {
      root.visible = hanging.visible = dots.visible = soap.visible = paper.visible = true
    },
    // Says whether there was a beat just now.
    update(dt, t, { calm }) {
      if (on) hangs = Math.min(1, hangs + dt / 1.7)
      dark = ease(dark, on ? 1 : 0, on ? 2.2 : 1.6, dt)
      if (!on && dark < 0.004) dark = 0
      unfurled = clamp(unfurled + (snowing ? dt * 2.4 : on ? 0 : -dt * 2))
      hanging.visible = hangs > 0
      // Down, a little too far, and back up.
      const down = smooth(0, 1, hangs) + Math.sin(hangs * Math.PI) * 0.12 * hangs
      const low = mix(0.5, -0.62, down)
      hanging.position.y = roof + low
      rope.scale.y = Math.max(0.01, -low - 0.2)
      turned += dt * (calm ? 0.08 : 0.16 + dark * 0.5)
      globe.rotation.y = turned
      let beat = false
      if (snowing) {
        const before = Math.floor(time / BEAT)
        time += dt
        beat = Math.floor(time / BEAT) !== before
        if (beat) beats++
      }
      dots.visible = dark > 0.02
      if (dots.visible) {
        glow.opacity = dark * 0.5
        const [sin, cos] = [Math.sin(-turned), Math.cos(-turned)]
        ways.forEach((aim, i) => {
          way.set(aim.x * cos - aim.z * sin, aim.y, aim.x * sin + aim.z * cos)
          const { y } = hanging.position
          const far = [(way.x > 0 ? maxX - x : minX - x) / way.x, (way.y > 0 ? roof - y : floor - y) / way.y, (way.z > 0 ? maxZ - z : minZ - z) / way.z].map((each) => (Number.isFinite(each) ? each : 99))
          const nearest = Math.min(...far)
          const side = far.indexOf(nearest)
          spot.set(x, y, z).addScaledVector(way, nearest - 0.03)
          face.set(side === 0 ? -Math.sign(way.x) : 0, side === 1 ? -Math.sign(way.y) : 0, side === 2 ? -Math.sign(way.z) : 0)
          const s = Math.max(0.001, 0.7 + nearest * 0.22)
          dots.setMatrixAt(i, matrix.compose(spot, turnTo.setFromUnitVectors(forward, face), size.set(s, s, s)))
        })
        dots.instanceMatrix.needsUpdate = true
      }
      let falling = 0
      flakes.forEach((flake, i) => {
        if (flake.y <= floor + 0.02) {
          flake.size = Math.max(0, flake.size - dt * 3)
          if (snowing && !flake.size && Math.random() < dt * (calm ? 0.5 : 1.6)) Object.assign(flake, { x: mix(minX + 0.2, maxX - 0.2, Math.random()), y: roof - 0.05, z: mix(minZ + 0.2, maxZ - 0.2, Math.random()), size: 1 })
        } else flake.y = Math.max(floor + 0.02, flake.y - flake.falls * dt)
        falling += flake.size
        const sway = flake.y > floor + 0.03 && !calm ? 1 : 0
        euler.set(flake.phase + sway * t * 2.1, flake.phase * 2, sway * t * 1.6)
        soap.setMatrixAt(i, matrix.compose(spot.set(flake.x + Math.sin(t * 1.3 + flake.phase) * 0.07 * sway, flake.y, flake.z + Math.cos(t * 1.1 + flake.phase) * 0.07 * sway), turnTo.setFromEuler(euler), size.setScalar(Math.max(0.0001, flake.size))))
      })
      soap.visible = falling > 0
      if (soap.visible) soap.instanceMatrix.needsUpdate = true
      paper.visible = unfurled > 0
      paper.scale.set(1, Math.max(0.001, smooth(0, 1, unfurled) + Math.sin(unfurled * Math.PI) * 0.15), 1)
      paper.position.y = at[1] + (1 - unfurled) * width * 0.078
      return beat
    },
  }
}
