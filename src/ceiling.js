// The ceiling: cobwebs, dangly dust, and Webster, the spider who lives there and talks like a dictionary.
import { MARKS, STANDS_OUT } from './filth.js'
import * as THREE from 'three'
import { COLORS, GooglyEye, Spring, clamp, ease, group, lumpy, mesh, painting, smooth, toon } from './look.js'
import { CEILING, WEBSTER } from './content.js'

const LEFT = -CEILING.width / 2
const BACK = -2.25
const Y = CEILING.up - 0.012
const MOST_WADS = 40

function drawWebs(webs) {
  const wide = 2048
  const scale = wide / CEILING.width
  const texture = painting(wide, Math.round(CEILING.height * scale), (g) => {
    g.lineCap = 'round'
    for (const { x, y, radius, turn, spokes } of webs) {
      const r = radius * scale * 0.94
      g.save()
      g.translate(x * scale, y * scale)
      g.rotate(turn)
      const haze = g.createRadialGradient(0, 0, r * 0.1, 0, 0, r)
      haze.addColorStop(0, 'rgba(120, 96, 128, .62)')
      haze.addColorStop(0.7, 'rgba(120, 96, 128, .34)')
      haze.addColorStop(1, 'rgba(120, 96, 128, 0)')
      g.fillStyle = haze
      g.beginPath()
      g.arc(0, 0, r, 0, 7)
      g.fill()
      const angle = (i) => (i / spokes) * Math.PI * 2 + Math.sin(i * 5.1 + turn) * 0.12
      const reach = (i) => r * (0.86 + 0.14 * Math.sin(i * 3.7 + turn))
      g.strokeStyle = '#ffffff'
      g.lineWidth = 6
      for (let i = 0; i < spokes; i++) {
        g.beginPath()
        g.moveTo(0, 0)
        g.lineTo(Math.cos(angle(i)) * reach(i), Math.sin(angle(i)) * reach(i))
        g.stroke()
      }
      g.lineWidth = 4.5
      for (let ring = 1; ring <= 6; ring++) {
        const out = (ring / 6.6) ** 0.9
        g.beginPath()
        for (let i = 0; i <= spokes; i++) {
          const a = angle(i % spokes) + (i === spokes ? Math.PI * 2 : 0)
          const px = Math.cos(a) * reach(i % spokes) * out
          const py = Math.sin(a) * reach(i % spokes) * out
          if (!i) g.moveTo(px, py)
          else {
            // Threads sag toward the middle.
            const b = angle(i - 1)
            const middle = (a + b) / 2
            const sag = ((reach(i % spokes) + reach(i - 1)) / 2) * out * 0.8
            g.quadraticCurveTo(Math.cos(middle) * sag, Math.sin(middle) * sag, px, py)
          }
        }
        g.stroke()
      }
      g.restore()
    }
  })
  texture.flipY = false
  texture.anisotropy = 8
  return texture
}

const cellUnder = ({ x, y }, { cols, rows }) => Math.floor((y / CEILING.height) * rows) * cols + Math.floor((x / CEILING.width) * cols)

export function createCeiling() {
  const root = group()
  const uniforms = {
    tWebs: { value: null },
    tDirt: { value: null },
    uSize: { value: new THREE.Vector2(CEILING.width, CEILING.height) },
    uFind: { value: 0 },
    uPlain: STANDS_OUT,
    uTime: { value: 0 },
    uSweep: { value: -1 },
    uSweepFrom: { value: new THREE.Vector2() },
  }
  const silk = toon(0xffffff, {
    transparent: true,
    depthWrite: false,
    grain: 0.02,
    rim: 0,
    patch(shader) {
      Object.assign(shader.uniforms, uniforms)
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vCeil;\nuniform vec2 uSize;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCeil = position.xy / uSize + .5;')
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', `
          uniform sampler2D tWebs, tDirt;
          uniform vec2 uSize, uSweepFrom;
          uniform float uFind, uTime, uSweep, uPlain;
          varying vec2 vCeil;
          void main() {`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec2 at = vCeil * uSize;
          float left = texture2D(tDirt, vCeil).r;
          float torn = smoothstep(.3, .6, left + (noise3(vec3(at * 24., 2.)) - .5) * .5 * step(left, .97));
          vec4 web = texture2D(tWebs, vCeil);
          diffuseColor.rgb = web.rgb;
          diffuseColor.a = web.a * torn;
          float found = smoothstep(.1, .5, left) * uFind;
          vec3 findColor = vec3(.25, 1., .35) * (.92 + .2 * sin(uTime * 9. - (at.x + at.y) * 14.));
          vec2 q = at * 12.;
          float marked = smoothstep(.1, .5, left) * uPlain * (1. - found);
          vec3 mark = mix(vec3(.05, .02, .1), vec3(1., .98, .92), ${MARKS.cobwebs});
          diffuseColor.a = max(diffuseColor.a, marked * .8);
          float ring = uSweep < 0. ? 0. : smoothstep(.2, 0., abs(distance(at, uSweepFrom) - uSweep));
          diffuseColor.a = max(max(diffuseColor.a, found * (.42 + .55 * step(.8, web.a))), ring * .7);`)
        .replace('#include <opaque_fragment>', 'outgoingLight = mix(mix(mix(outgoingLight, mark, marked * .8), findColor, found * .8), vec3(1., 1., .86), ring);\n#include <opaque_fragment>')
    },
  })
  const webs = mesh(new THREE.PlaneGeometry(CEILING.width, CEILING.height), silk, [LEFT + CEILING.width / 2, Y, BACK + CEILING.height / 2], [Math.PI / 2, 0, 0], { cast: false })
  webs.renderOrder = 1
  root.add(webs)

  // Dangly bits: a thread with a ball of fluff on the end.
  const fuzz = toon(0xb7a6bd, { grain: 0.7, rim: 0.4 })
  const threads = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 5).translate(0, -0.5, 0), toon(0xffffff), MOST_WADS)
  const balls = new THREE.InstancedMesh(lumpy(new THREE.SphereGeometry(0.03, 16, 12), 0.007, 110), fuzz, MOST_WADS)
  for (const part of [threads, balls]) {
    part.frustumCulled = false
    part.count = 0
    root.add(part)
  }
  balls.castShadow = true
  let wads = []

  // Webster.
  const fur = toon(0x7446bd, { rim: 0.8, grain: 0.5 })
  const eyes = [-0.052, 0.052].map((x) => {
    const eye = new GooglyEye(0.055, 0x7446bd)
    eye.position.set(x, 0.035, 0.075)
    return eye
  })
  const legs = Array.from({ length: 8 }, (_, i) => {
    const side = i < 4 ? -1 : 1
    const leg = group(
      mesh(new THREE.CapsuleGeometry(0.008, 0.11, 4, 8), fur, [side * 0.05, 0.03, 0], [0, 0, side * -1.05]),
      mesh(new THREE.CapsuleGeometry(0.007, 0.12, 4, 8), fur, [side * 0.12, 0, 0], [0, 0, side * 0.35]),
    )
    leg.position.set(side * 0.055, 0, -0.03)
    leg.rotation.y = side * ((i % 4) * 0.42 - 0.6)
    return leg
  })
  const mouth = mesh(new THREE.SphereGeometry(0.02, 14, 10).scale(1.3, 1, 0.4), new THREE.MeshBasicMaterial({ color: 0x1a0d2b }), [0, -0.045, 0.088], [0, 0, 0], { cast: false })
  const frames = toon(COLORS.glove)
  const webster = group(
    mesh(lumpy(new THREE.SphereGeometry(0.1, 24, 18), 0.006, 60), fur),
    mesh(lumpy(new THREE.SphereGeometry(0.075, 20, 14), 0.005, 70), fur, [0, 0.05, -0.12]),
    ...eyes, ...legs, mouth,
    ...[-0.052, 0.052].map((x) => mesh(new THREE.TorusGeometry(0.06, 0.007, 8, 28), frames, [x, 0.035, 0.108], [0, 0, 0], { cast: false })),
    // A bow tie. He takes this seriously.
    ...[-1, 1].map((side) => mesh(new THREE.ConeGeometry(0.024, 0.04, 10), toon(0xff3b5c), [side * 0.02, -0.088, 0.066], [0, 0, side * Math.PI / 2])),
  )
  const line = mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 6).translate(0, -0.5, 0), toon(0xffffff), [0, 0, 0], [0, 0, 0], { cast: false })
  const hanger = group(line, webster)
  hanger.position.set(-0.75, Y, -0.62)
  root.add(hanger)
  const drop = new Spring(0.5, 60, 6)
  const swayX = new Spring(0, 26, 1.6)
  const swayZ = new Spring(0, 26, 1.6)

  let pixels
  let time = 0
  let finding = 0
  let talking = 0
  let proud = 0
  let panic = 0
  const matrix = new THREE.Matrix4()
  const turn = new THREE.Quaternion()
  const euler = new THREE.Euler()
  const spot = new THREE.Vector3()
  const size = new THREE.Vector3()

  return {
    root,
    who: WEBSTER,
    size: CEILING,
    mess: 'cobwebs',

    // done: it was already finished when the game was last closed.
    soil(picture, mess, done) {
      const { cols, rows } = picture
      pixels = new Uint8Array((cols >> 1) * (rows >> 1)) // half as fine as the rules; plenty for webs
      uniforms.tDirt.value?.dispose()
      uniforms.tWebs.value?.dispose()
      const texture = new THREE.DataTexture(pixels, cols >> 1, rows >> 1, THREE.RedFormat)
      texture.minFilter = texture.magFilter = THREE.LinearFilter
      texture.unpackAlignment = 1
      uniforms.tDirt.value = texture
      uniforms.tWebs.value = drawWebs(mess.webs)
      uniforms.uSweep.value = -1
      proud = done ? 1 : 0
      wads = mess.webs.flatMap((web, w) => Array.from({ length: 6 }, (_, i) => {
        const a = web.turn + i * 1.05
        const r = web.radius * (0.2 + 0.6 * ((i * 0.37 + w * 0.21) % 1))
        return { x: web.x + Math.cos(a) * r, y: web.y + Math.sin(a) * r, long: 0.08 + 0.17 * ((i * 0.61 + w * 0.3) % 1), fat: 0.7 + 0.6 * ((i * 0.43) % 1), phase: i * 1.7 + w, fall: 0, speed: 0 }
      })).filter(({ x, y }) => x > 0.05 && y > 0.05 && x < CEILING.width - 0.05 && y < CEILING.height - 0.05).slice(0, MOST_WADS)
      // Whatever fell down last time stays gone.
      wads = wads.filter((wad) => !(picture.cells[cellUnder(wad, picture)] < 0.4))
      this.show(picture)
    },

    show({ cells, cols, rows }) {
      const wide = cols >> 1
      for (let row = 0; row < rows >> 1; row++) {
        for (let col = 0; col < wide; col++) pixels[row * wide + col] = Math.min(255, cells[row * 2 * cols + col * 2] * 255)
      }
      uniforms.tDirt.value.needsUpdate = true
      for (const wad of wads) {
        if (wad.fall) continue
        if (cells[cellUnder(wad, { cols, rows })] < 0.4) wad.fall = 0.001
      }
    },

    find: () => (finding = 3.2),

    aim(ray, reach = 4) {
      if (ray.direction.y < 0.05) return null
      const distance = (Y - ray.origin.y) / ray.direction.y
      if (distance > reach) return null
      const x = ray.origin.x + ray.direction.x * distance - LEFT
      const y = ray.origin.z + ray.direction.z * distance - BACK
      const spare = 0.35
      if (x < -spare || y < -spare || x > CEILING.width + spare || y > CEILING.height + spare) return null
      return [clamp(x, 0.08, CEILING.width - 0.08), clamp(y, 0.08, CEILING.height - 0.08)]
    },

    toWorld: ([x, y], lift = 0) => new THREE.Vector3(LEFT + x, Y - lift, BACK + y),

    rub(dx, dy, dt, at) {
      if (at.distanceTo(hanger.position) < 1.1) {
        panic = 1
        swayX.speed += dx * 5
        swayZ.speed += dy * 5
      }
      eyes.forEach((eye, i) => eye.kick(dx * (20 + i * 9), -dy * 20))
    },
    poke() {
      panic = 1
      swayX.speed += 2.4 * (Math.random() < 0.5 ? -1 : 1)
      swayZ.speed += 1.5
      eyes.forEach((eye) => eye.kick(4 - Math.random() * 8, 6))
    },
    celebrate([x, y]) {
      uniforms.uSweep.value = 0
      uniforms.uSweepFrom.value.set(x, y)
      finding = 0
      proud = 1
      for (const wad of wads) if (!wad.fall) wad.fall = 0.001
    },
    set talking(amount) { talking = amount },

    update(dt, { lookAt, camera, calm }) {
      time += dt
      finding = Math.max(0, finding - dt)
      uniforms.uFind.value = smooth(0, 0.5, finding) * smooth(3.2, 3, finding)
      uniforms.uTime.value = calm ? 0 : time
      if (uniforms.uSweep.value >= 0 && (uniforms.uSweep.value += dt * 3.4) > 7.5) uniforms.uSweep.value = -1

      let shown = 0
      for (const wad of wads) {
        if (wad.fall) {
          wad.speed += dt * 5
          wad.fall += wad.speed * dt
          const y = Y - wad.long - wad.fall
          if (y < 0.06) {
            if (!wad.landed) this.onLanded?.(new THREE.Vector3(LEFT + wad.x, 0.08, BACK + wad.y))
            wad.landed = true
            continue
          }
        }
        const swing = calm ? 0 : Math.sin(time * 1.6 + wad.phase) * 0.12
        turn.setFromEuler(euler.set(swing * 0.6, 0, swing))
        spot.set(LEFT + wad.x, Y - wad.fall, BACK + wad.y)
        threads.setMatrixAt(shown, matrix.compose(spot, turn, size.set(1, wad.long, 1)))
        spot.add(new THREE.Vector3(0, -wad.long, 0).applyQuaternion(turn))
        balls.setMatrixAt(shown, matrix.compose(spot, turn, size.setScalar(wad.fat)))
        shown++
      }
      threads.count = balls.count = shown
      threads.instanceMatrix.needsUpdate = balls.instanceMatrix.needsUpdate = true

      panic = Math.max(0, panic - dt * 0.7)
      drop.target = panic > 0.3 ? 0.17 : proud ? 0.62 : 0.47 + (calm ? 0 : Math.sin(time * 0.8) * 0.05)
      const long = clamp(drop.update(dt), 0.12, 0.9)
      line.scale.y = long
      webster.position.y = -long - 0.08
      hanger.rotation.z = clamp(swayX.update(dt), -0.9, 0.9) + (calm ? 0 : Math.sin(time * 1.1) * 0.04)
      hanger.rotation.x = -clamp(swayZ.update(dt), -0.9, 0.9)
      webster.rotation.y = Math.atan2(camera.position.x - hanger.position.x, camera.position.z - hanger.position.z)
      const jig = calm ? 0 : panic > 0.1 ? 1 : proud * 0.4
      legs.forEach((leg, i) => (leg.rotation.z = Math.sin(time * (panic > 0.1 ? 27 : 3) + i * 1.9) * (0.08 + 0.3 * jig)))
      mouth.scale.y = ease(mouth.scale.y, 0.25 + Math.max(talking, panic * 0.8) * 1.3, 24, dt)
      for (const eye of eyes) {
        eye.happy = proud > 0 && panic < 0.1 && !talking
        eye.update(dt, lookAt)
      }
    },
  }
}
