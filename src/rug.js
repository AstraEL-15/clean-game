// A living rug. Real fluffy pile that bends the way it was vacuumed, with something spilled all over it.
import * as THREE from 'three'
import { GooglyEye, clamp, ease, group, lumpy, mesh, mix, smooth, toon } from './look.js'
import { across } from './messes.js'

const FLOOR = 0.012
const PILE = 0.045
const SHELLS = 9
const EVERYWHERE = 99 // farther than any rug is wide

// Soft random blotches, painted once. Working them out for every strand of every slice would be slow.
const FUZZ = 32 // blotches across before it repeats
function fuzzPicture() {
  const size = FUZZ * 4
  const lattice = Array.from({ length: 3 }, () => Array.from({ length: FUZZ * FUZZ }, Math.random))
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const [cx, cy] = [Math.floor(x / 4), Math.floor(y / 4)]
      const [tx, ty] = [smooth(0, 4, x % 4), smooth(0, 4, y % 4)]
      lattice.forEach((points, channel) => {
        const at = (i, j) => points[((cy + j) % FUZZ) * FUZZ + ((cx + i) % FUZZ)]
        data[(y * size + x) * 4 + channel] = 255 * mix(mix(at(0, 0), at(1, 0), tx), mix(at(0, 1), at(1, 1), tx), ty)
      })
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.minFilter = texture.magFilter = THREE.LinearFilter
  texture.needsUpdate = true
  return texture
}

// The same oval stacked up in thin slices. Each slice only keeps the bits that are strands, so together they look like fluff.
function pileGeometry({ width, height }) {
  const around = 80
  const position = []
  const slice = []
  const index = []
  for (let s = SHELLS - 1; s >= 0; s--) { // top first, so hidden slices are skipped cheaply
    const start = position.length / 3
    position.push(0, 0, 0)
    slice.push(s / (SHELLS - 1))
    for (let i = 0; i < around; i++) {
      const a = (i / around) * Math.PI * 2
      position.push((Math.cos(a) * width) / 2, 0, (Math.sin(a) * height) / 2)
      slice.push(s / (SHELLS - 1))
      index.push(start, start + 1 + ((i + 1) % around), start + 1 + i)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(position.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3))
  geometry.setAttribute('aSlice', new THREE.Float32BufferAttribute(slice, 1))
  geometry.setIndex(index)
  return geometry
}

// Things to spill: a shape for each kind, how many there can be, and what color each one is.
const RAINBOW = [0xff3b5c, 0xffd21f, 0x7ed957, 0x37b6ff, 0xff8c33]
export const breakfast = () => ({
  ring: [new THREE.TorusGeometry(0.0235, 0.0105, 8, 16).rotateX(Math.PI / 2), 220, ({ hue }) => RAINBOW[hue]],
  popcorn: [lumpy(new THREE.SphereGeometry(0.026, 14, 10), 0.009, 130), 60, () => 0xfff0c0],
  crumb: [lumpy(new THREE.BoxGeometry(0.03, 0.018, 0.024, 2, 2, 2), 0.004, 90), 90, (_, i) => [0xc98a3c, 0xe0a850][i % 2]],
})
export const confetti = () => ({
  ring: [new THREE.CylinderGeometry(0.024, 0.024, 0.005, 14), 260, ({ hue }) => RAINBOW[hue]],
  popcorn: [new THREE.TorusGeometry(0.02, 0.0055, 6, 14, 4.6).rotateX(Math.PI / 2), 80, ({ hue }) => RAINBOW[(hue + 2) % 5]],
  crumb: [new THREE.BoxGeometry(0.044, 0.005, 0.02), 120, ({ hue }) => RAINBOW[(hue + 1) % 5]],
})

// at: where its middle is, [x, z]. colors: wool, ring, ink (the mouth), base and tassels.
export function createRug({ who, size, at, colors, bits }) {
  const { width, height } = size
  const CENTER = new THREE.Vector3(at[0], 0, at[1])
  const cellUnder = ({ x, y }, { cols, rows }) => Math.floor((y / height) * rows) * cols + Math.floor((x / width) * cols)
  const root = group()
  root.position.copy(CENTER)

  const uniforms = {
    tRug: { value: null },
    tFuzz: { value: fuzzPicture() },
    uSize: { value: new THREE.Vector2(width, height) },
    uEye: { value: new THREE.Vector2() },
    uPink: { value: new THREE.Color(colors.wool) },
    uCream: { value: new THREE.Color(colors.ring) },
    uInk: { value: new THREE.Color(colors.ink) },
    uDust: { value: new THREE.Color(0x8d7a72) },
    uFind: { value: 0 },
    uTime: { value: 0 },
    uMouth: { value: 0 },
    uWriggle: { value: 0 },
    uSweep: { value: -1 },
    uSweepFrom: { value: new THREE.Vector2() },
    uReveal: { value: EVERYWHERE },
  }
  const pile = toon(0xffffff, {
    grain: 0,
    rim: 0,
    patch(shader) {
      Object.assign(shader.uniforms, uniforms)
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aSlice;\nuniform float uTime, uWriggle;\nuniform vec2 uSize;\nvarying float vSlice;\nvarying vec2 vRug;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vSlice = aSlice;
          vRug = position.xz / uSize + .5;
          float rim = length(vRug * 2. - 1.);
          transformed.y += aSlice * ${PILE.toFixed(3)} + rim * uWriggle * .014 * (1. + sin(uTime * 24. + position.x * 9. + position.z * 7.));`)
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', `
          uniform sampler2D tRug, tFuzz;
          uniform vec2 uSize, uEye, uSweepFrom;
          uniform vec3 uPink, uCream, uInk, uDust;
          uniform float uFind, uTime, uMouth, uSweep, uReveal;
          varying float vSlice;
          varying vec2 vRug;
          void main() {`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec2 at = vRug * uSize;
          vec4 state = texture2D(tRug, vRug);
          vec2 nap = (state.gb - .50196) * 2.;
          float brushed = smoothstep(.35, .75, length(nap));
          vec2 wild = texture2D(tFuzz, at * 7. / 32.).rg - .5;
          vec2 lean = mix(wild * 1.7, nap, brushed);

          // Is this bit of the slice a strand or a gap?
          const float STRANDS = 74.;
          float blur = max(length(dFdx(at)), length(dFdy(at))) * STRANDS;
          vec2 p = (at - lean * vSlice * vSlice * .024) * STRANDS;
          vec2 cell = floor(p);
          float tall = .62 + .38 * hash3(vec3(cell, 2.));
          vec2 off = (vec2(hash3(vec3(cell, 3.)), hash3(vec3(cell, 6.))) - .5) * .42;
          float strand = length(fract(p) - .5 - off);
          float thick = .66 * (1. - vSlice / tall) + .1;
          float far = smoothstep(.45, 1.3, blur); // too small to see: draw it solid instead of letting it flicker
          if (vSlice > .01 && (vSlice > mix(tall, .5, far) || strand > mix(thick, 3., far))) discard;

          // The woven pattern: a cream ring and Matt's mouth.
          float across = length(vRug * 2. - 1.);
          vec3 wool = mix(uPink, uCream, smoothstep(.055, .04, abs(across - .78)));
          vec2 m = at - vec2(uSize.x * .5, .5);
          m.y += m.x * m.x * 2.2;
          float lips = 1. - smoothstep(.0, .012, max(abs(m.x) - .25, abs(m.y - uMouth * .045) - .016 - uMouth * .06 * (1. - m.x * m.x * 14.)));
          wool = mix(wool, uInk, lips);
          float tongue = 1. - smoothstep(.0, .02, length((m - vec2(0., uMouth * .1)) * vec2(1., 1.7)) - .085);
          wool = mix(wool, vec3(1., .2, .3), lips * tongue * smoothstep(.3, .6, uMouth));
          float blush = 1. - smoothstep(.05, .085, length(vec2(abs(at.x - uSize.x * .5) - .36, at.y - .46)));
          wool = mix(wool, vec3(1., .12, .26), blush * .55);

          float outward = distance(at, uSize * .5);
          float dust = state.r * 1.6 * (1. - smoothstep(uReveal - .06, uReveal, outward));
          float dusty = smoothstep(.12, .75, dust + (texture2D(tFuzz, at * 30. / 32.).b - .5) * .35);
          wool = mix(wool, uDust * (.8 + .4 * texture2D(tFuzz, at * 12. / 32.).b), dusty * (.5 + .34 * vSlice));

          // Pushed away from you the pile looks light; pulled toward you it looks dark.
          vec2 toEye = normalize(uEye - at);
          float stripe = (-dot(nap, toEye) * .85 + dot(nap, vec2(.8, .3)) * .3) * brushed;
          wool *= 1. + stripe * .3;
          wool = mix(wool, vec3(1., .86, .9), clamp(stripe, 0., 1.) * .16 * (1. - dusty));
          wool *= mix(mix(.42, 1.14, pow(vSlice, .75)), .92, far);
          diffuseColor.rgb *= wool;

          float found = smoothstep(.06, .3, dust) * uFind * (.55 + .45 * vSlice);
          vec3 findColor = vec3(1., .82, .06) * (.92 + .2 * sin(uTime * 9. - (at.x + at.y) * 14.));
          float ring = uSweep < 0. ? 0. : smoothstep(.16, 0., abs(distance(at, uSweepFrom) - uSweep));
          float front = uReveal > 50. || uReveal <= 0. ? 0. : smoothstep(.13, 0., abs(outward - uReveal));`)
        .replace('#include <opaque_fragment>', 'outgoingLight = mix(mix(outgoingLight, findColor, found * .85), vec3(1., 1., .86), ring * .8);\noutgoingLight = mix(outgoingLight, vec3(.6, 1., .3), front * .85);\n#include <opaque_fragment>')
    },
  })
  const fluff = mesh(pileGeometry(size), pile, [0, FLOOR, 0], [0, 0, 0], { cast: false })
  root.add(fluff)
  root.add(mesh(new THREE.CylinderGeometry(1, 1, 0.02, 80).scale(width / 2, 1, height / 2), toon(colors.base, { rim: 0 }), [0, 0.008, 0], [0, 0, 0], { cast: false }))

  // Tassels all the way round.
  const matrix = new THREE.Matrix4()
  const turn = new THREE.Quaternion()
  const euler = new THREE.Euler()
  const spot = new THREE.Vector3()
  const scale = new THREE.Vector3(1, 1, 1)
  const tassels = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.013, 0.055, 4, 8), toon(colors.tassels), 64)
  tassels.receiveShadow = true
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2
    spot.set(Math.cos(a) * (width / 2 + 0.03), 0.016, Math.sin(a) * (height / 2 + 0.03))
    euler.set(0, -a + Math.sin(i * 7.3) * 0.25, Math.PI / 2)
    tassels.setMatrixAt(i, matrix.compose(spot, turn.setFromEuler(euler), scale))
  }
  root.add(tassels)

  // His eyes stick up at the far end.
  const eyes = [-0.15, 0.15].map((x) => {
    const eye = new GooglyEye(0.105, colors.wool)
    eye.position.set(x, 0.13, -height / 2 + 0.2)
    eye.rotation.x = -0.35
    root.add(eye)
    return eye
  })

  // Whatever was spilled.
  const kinds = bits()
  const heaps = Object.fromEntries(Object.entries(kinds).map(([kind, [geometry, most]]) => {
    const heap = new THREE.InstancedMesh(geometry, toon(0xffffff, { rim: 0.5, grain: 0.3 }), most)
    heap.castShadow = heap.receiveShadow = true
    heap.frustumCulled = false
    root.add(heap)
    return [kind, heap]
  }))
  const paint = new THREE.Color()
  let crumbs = []
  function put(crumb, position, size, spin = 0) {
    euler.set(spin, crumb.turn + spin * 2, crumb.kind === 'ring' ? Math.sin(crumb.turn * 3) * 0.35 : spin)
    heaps[crumb.kind].setMatrixAt(crumb.slot, matrix.compose(position, turn.setFromEuler(euler), scale.setScalar(Math.max(0.0001, size))))
    heaps[crumb.kind].instanceMatrix.needsUpdate = true
  }

  let pixels
  let time = 0
  let finding = 0
  let tickle = 0
  let talking = 0
  let proud = 0
  const flying = new THREE.Vector3()

  return {
    root,
    who,
    size,
    mess: 'crumbs',
    giggle: 185,

    // done: it was already finished when the game was last closed.
    soil(picture, mess, done) {
      const { cols, rows } = picture
      pixels = new Uint8Array(cols * rows * 4) // dirt, brushed left-right, brushed near-far, unused
      uniforms.tRug.value?.dispose()
      const texture = new THREE.DataTexture(pixels, cols, rows, THREE.RGBAFormat)
      texture.minFilter = texture.magFilter = THREE.LinearFilter
      uniforms.tRug.value = texture
      uniforms.uSweep.value = -1
      uniforms.uReveal.value = EVERYWHERE
      proud = done ? 1 : 0
      const used = { ring: 0, popcorn: 0, crumb: 0 }
      crumbs = mess.crumbs.filter((crumb) => used[crumb.kind] < kinds[crumb.kind][1]).map((crumb) => {
        const slot = used[crumb.kind]++
        heaps[crumb.kind].setColorAt(slot, paint.setHex(kinds[crumb.kind][2](crumb, slot)))
        const home = new THREE.Vector3(crumb.x - width / 2, FLOOR + PILE + 0.008, crumb.y - height / 2)
        return { ...crumb, slot, home, flight: 0, gone: picture.cells[cellUnder(crumb, picture)] < 0.3 }
      })
      for (const [kind, heap] of Object.entries(heaps)) {
        heap.count = used[kind]
        if (heap.instanceColor) heap.instanceColor.needsUpdate = true
      }
      crumbs.forEach((crumb) => put(crumb, crumb.home, crumb.gone ? 0 : crumb.size))
      this.show(picture)
    },

    show({ cells, lines, cols, rows }) {
      for (let i = 0; i < cells.length; i++) {
        pixels[i * 4] = Math.min(255, cells[i] * 160)
        pixels[i * 4 + 1] = 128 + lines[i * 2] * 127
        pixels[i * 4 + 2] = 128 + lines[i * 2 + 1] * 127
      }
      uniforms.tRug.value.needsUpdate = true
      for (const crumb of crumbs) {
        if (crumb.flight || crumb.gone) continue
        if (cells[cellUnder(crumb, { cols, rows })] < 0.3) crumb.flight = 0.001
      }
    },

    find: () => (finding = 3.2),
    // Hides the dirt, or lets it spread into view.
    hide() {
      uniforms.uReveal.value = 0
      for (const crumb of crumbs) put(crumb, crumb.home, 0)
    },
    reveal: () => (uniforms.uReveal.value = 0.001),

    aim(ray, reach = 3.3) {
      if (ray.direction.y > -0.02) return null
      const distance = (FLOOR + PILE - ray.origin.y) / ray.direction.y
      if (distance > reach) return null
      const x = ray.origin.x + ray.direction.x * distance - CENTER.x + width / 2
      const y = ray.origin.z + ray.direction.z * distance - CENTER.z + height / 2
      if (across(size, x, y) > 1.1) return null
      return [clamp(x, 0, width), clamp(y, 0, height)]
    },

    toWorld: ([x, y], lift = 0) => new THREE.Vector3(x - width / 2, FLOOR + PILE * 0.7 + lift, y - height / 2).add(CENTER),

    rub(dx, dy, dt) {
      tickle = Math.min(1, tickle + dt * 1.4)
      eyes.forEach((eye, i) => eye.kick(dx * (20 + i * 9), -dy * 20))
    },
    poke() {
      tickle = 1
      eyes.forEach((eye) => eye.kick(4 - Math.random() * 8, 6))
    },
    celebrate([x, y]) {
      uniforms.uSweep.value = 0
      uniforms.uSweepFrom.value.set(x, y)
      finding = 0
      proud = 1
      for (const crumb of crumbs) if (!crumb.gone && !crumb.flight) crumb.flight = 0.001
    },
    set talking(amount) { talking = amount },

    // nozzle: where the vacuum is while it's sucking, or null.
    update(dt, { lookAt, camera, calm, nozzle }) {
      time += dt
      tickle = Math.max(0, tickle - dt * 1.1)
      finding = Math.max(0, finding - dt)
      uniforms.uFind.value = smooth(0, 0.5, finding) * smooth(3.2, 3, finding)
      uniforms.uTime.value = calm ? 0 : time
      uniforms.uWriggle.value = calm ? 0 : tickle
      uniforms.uEye.value.set(camera.position.x - CENTER.x + width / 2, camera.position.z - CENTER.z + height / 2)
      uniforms.uMouth.value = ease(uniforms.uMouth.value, Math.max(talking, proud * 0.7, tickle * 0.45), 22, dt)
      if (uniforms.uSweep.value >= 0 && (uniforms.uSweep.value += dt * 2.6) > 4) uniforms.uSweep.value = -1
      for (const eye of eyes) {
        eye.happy = proud > 0 && tickle < 0.1 ? true : tickle > 0.85
        eye.squint = eye.happy ? 0 : tickle * 0.5
        eye.update(dt, lookAt)
      }

      const seen = uniforms.uReveal
      if (seen.value > 0 && seen.value < EVERYWHERE) {
        const before = seen.value
        seen.value += dt * 1.3
        for (const crumb of crumbs) {
          const away = Math.hypot(crumb.home.x, crumb.home.z)
          if (crumb.gone || away > seen.value || (before - away) * 3 >= 1) continue
          const grown = clamp((seen.value - away) * 3) // pops up just behind the ring
          put(crumb, crumb.home, crumb.size * grown * (1 + 0.7 * Math.sin(grown * Math.PI)))
        }
        if (seen.value > width) seen.value = EVERYWHERE
      }

      const mouth = nozzle ? flying.copy(nozzle).sub(CENTER) : null
      for (const crumb of crumbs) {
        if (crumb.gone) continue
        if (crumb.flight) {
          crumb.flight += dt * 6.5
          const t = Math.min(1, crumb.flight)
          const goal = mouth ?? crumb.home
          spot.copy(crumb.home).lerp(goal, t * t)
          spot.y += Math.sin(t * Math.PI) * 0.07
          if (t >= 1) {
            crumb.gone = true
            put(crumb, spot, 0)
            this.onCrumb?.()
          } else put(crumb, spot, crumb.size * (1 - 0.6 * t), t * 9)
        } else if (mouth && !calm && Math.hypot(mouth.x - crumb.home.x, mouth.z - crumb.home.z) < 0.3) {
          // It knows what's coming.
          spot.copy(crumb.home)
          spot.y += Math.random() * 0.014
          put(crumb, spot, crumb.size, Math.random() * 0.4)
        }
      }
    },
  }
}
