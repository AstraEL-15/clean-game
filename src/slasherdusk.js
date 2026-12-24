// It's always a little bit evening at Mr. Slasher's: the sky, a moon in a nightcap, a nervous basket, and a spot where the ground giggles.
import * as THREE from 'three'
import { BASKET } from './slasherlines.js'
import { SECRET, YARD } from './slasheryard.js'
import { Spring, box, clamp, ease, group, lumpy, mesh, smooth, toon } from './look.js'
import { createMerry } from './merry.js'
import { eyes, mouth } from './folks.js'
import { melt, moving, still } from './melt.js'
import { sunshine } from './walls.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const paint = (color, rim = 0.45, grain = 0.35) => toon(color, { rim, grain })
const ball = (r, x = 1, y = 1, z = 1) => new THREE.SphereGeometry(r, 24, 16).scale(x, y, z)
const FLAT = { cast: false, receive: false }

export function createDusk(add) {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(98, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vAt; void main() { vAt = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vAt;
      void main() {
        vec3 at = normalize(vAt);
        float west = .5 + .5 * dot(normalize(at.xz + .0001), normalize(vec2(-.75, .5)));
        vec3 low = mix(vec3(.93, .47, .55), vec3(1., .72, .42), west), middle = mix(vec3(.5, .3, .6), vec3(.88, .45, .58), west), top = vec3(.2, .16, .42);
        vec3 c = mix(mix(low, middle, smoothstep(-.02, .2, at.y)), top, smoothstep(.12, .72, at.y));
        vec2 grid = vec2(atan(at.z, at.x) * 22., at.y * 26.);
        vec2 cell = floor(grid), off = fract(grid) - .5;
        float luck = fract(sin(dot(cell, vec2(12.9, 78.2))) * 43758.5);
        c += step(.86, luck) * smoothstep(.13, .02, length(off - (luck - .93) * 3.)) * smoothstep(.3, .6, at.y) * .8;
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  }))
  sky.renderOrder = -1
  sky.frustumCulled = false
  // She's asleep already. She has an early start.
  const pale = new THREE.MeshBasicMaterial({ color: 0xffefb8 })
  const spot = new THREE.MeshBasicMaterial({ color: 0xf2d792 })
  const line = new THREE.MeshBasicMaterial({ color: 0x9a6a50 })
  const cap = new THREE.MeshBasicMaterial({ color: 0x8c6bd6 })
  const moon = group(
    mesh(new THREE.CircleGeometry(8, 48), pale, [0, 0, 0], [0, 0, 0], FLAT), ...[[-4, 2.6, 1.3], [3.7, -4, 1.6], [-2.4, -5.2, 0.9], [5, 2, 0.8]].map(([x, y, r]) => mesh(new THREE.CircleGeometry(r, 24), spot, [x, y, 0.05], [0, 0, 0], FLAT)),
    ...[-1, 1].map((side) => mesh(new THREE.TorusGeometry(1, 0.17, 6, 20, Math.PI), line, [side * 2.5, 0.4, 0.1], [0, 0, Math.PI], FLAT)), mesh(new THREE.TorusGeometry(0.9, 0.16, 6, 20, Math.PI), line, [0, -2.1, 0.1], [0, 0, Math.PI], FLAT),
    mesh(new THREE.ShapeGeometry((() => {
      const shape = new THREE.Shape()
      shape.moveTo(-6.9, 4.6)
      shape.quadraticCurveTo(0, 8, 6.6, 5.2)
      shape.quadraticCurveTo(6.5, 13, 11.5, 9.5)
      shape.quadraticCurveTo(5, 17, -1, 13)
      shape.quadraticCurveTo(-6, 10, -6.9, 4.6)
      return shape
    })()), cap, [0, 0, 0.2], [0, 0, 0], FLAT), mesh(new THREE.CircleGeometry(1.35, 24), pale, [11.6, 9.2, 0.3], [0, 0, 0], FLAT),
  )
  moon.position.set(22, 27, -78)
  moon.lookAt(0, 2, 0)
  const sun = sunshine(V(0.68, -0.52, -0.5).normalize(), { middle: V(0, 1.5, 0), wide: 12, tall: 10 })
  sun.color.setHex(0xffbd8a)
  sun.intensity = 3.1
  add(sky, moon, new THREE.HemisphereLight(0xd8c8ff, 0x8f9a86, 2.25), sun, sun.target)
  return { moon, update: (t, calm) => (moon.rotation.z = calm ? 0 : Math.sin(t * 0.35) * 0.05) }
}

// She holds everything together. She's a basket.
export function createBasketCase(home) {
  const { x, z, radius, rim } = YARD.basket
  const [straw, darker] = [paint(0xe0a860, 0.5, 0.7), paint(0xb97f3e, 0.4, 0.7)]
  const look = eyes(0.1, 0xe0a860, [[-0.125, rim * 0.72, radius * 0.93], [0.125, rim * 0.72, radius * 0.93]])
  const lips = mouth(0.05, [0, rim * 0.36, radius * 0.9], 0x5a2a1c, 2)
  const wall = (r, y) => mesh(lumpy(new THREE.TorusGeometry(r, 0.036, 8, 34).rotateX(Math.PI / 2), 0.007, 16), y % 2 ? straw : darker, [0, 0.035 + y * 0.062, 0])
  const rows = Math.round(rim / 0.062)
  const body = group(
    mesh(new THREE.CircleGeometry(radius * 0.86, 28).rotateX(-Math.PI / 2), darker, [0, 0.04, 0]), mesh(new THREE.CylinderGeometry(radius * 0.96, radius * 0.8, rim, 30, 1, true), toon(0x8a5a2c, { side: THREE.DoubleSide, grain: 0.7 }), [0, rim / 2, 0]),
    ...Array.from({ length: rows }, (_, i) => wall(radius * (0.8 + (0.18 * i) / rows), i)), ...Array.from({ length: 12 }, (_, i) => mesh(new THREE.CapsuleGeometry(0.02, rim * 0.86, 4, 8), darker, [Math.sin(i * 0.524 + 0.26) * radius * 0.94, rim / 2, Math.cos(i * 0.524 + 0.26) * radius * 0.94], [Math.cos(i * 0.524 + 0.26) * 0.11, 0, Math.sin(i * 0.524 + 0.26) * -0.11])),
    ...[-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.1, 0.026, 8, 20, Math.PI), straw, [side * radius, rim - 0.02, 0], [0, 0, side * -0.5])), ...look, lips,
  )
  body.position.set(x, 0, z)
  body.rotation.y = -2.5
  const shiver = new Spring(0, 260, 7)
  home.add({
    who: BASKET, body, center: V(x, rim * 0.62, z), radius: radius + 0.08, top: rim + 0.7, look, say: [lips], onPoke: ({ sound }) => ((shiver.speed = 5), sound.crinkle()),
    onUpdate: (dt, t, { calm }) => (body.rotation.z = clamp(shiver.update(dt), -0.2, 0.2) + (calm ? 0 : Math.sin(t * 31) * 0.006)),
  })
  return { swallow: () => (shiver.speed = 6), top: V(x, rim + 0.12, z) }
}

// Fresh earth, a little too fresh. It's laughing.
export function createMound(add) {
  const earth = paint(0x9a6a72, 0.5, 0.9)
  const heap = group(mesh(lumpy(ball(0.62, 1, 0.42, 0.85), 0.05, 6), earth, [0, 0, 0]), ...Array.from({ length: 11 }, (_, i) => mesh(lumpy(ball(0.09 + (i % 3) * 0.03), 0.02, 14), i % 3 ? earth : paint(0xb98a86), [Math.cos(i * 2.4) * (0.45 + (i % 4) * 0.07), 0.05 + (i % 2) * 0.05, Math.sin(i * 2.4) * (0.4 + (i % 4) * 0.06)])))
  melt(still(heap))
  const straw = moving(group(mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.3, 12), toon(0xffffff), [0, 0.13, 0]), ...[0, 1].map((i) => mesh(new THREE.CylinderGeometry(0.0235, 0.0235, 0.045, 12), toon(0xc8102e), [0, 0.08 + i * 0.11, 0]))))
  straw.position.set(0.12, 0.2, 0.08)
  const hole = mesh(new THREE.CircleGeometry(0.44, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x2b1230 }), [0, 0.02, 0], [0, 0, 0], FLAT)
  const merry = createMerry()
  merry.body.scale.setScalar(0.66)
  const root = group(heap, straw, hole, merry.body)
  root.position.set(SECRET.x, 0, SECRET.z)
  add(root)
  const shake = new Spring(0, 240, 6)
  let digs = 0
  let up = 0 // how far out she is
  let shown = false
  const show = (n) => {
    digs = n
    heap.visible = n < 3
    heap.scale.setScalar(1)
    heap.scale.y = 1 - n * 0.3
    straw.visible = n < 3
    hole.visible = n >= 3
  }
  return {
    root, merry, show, heap,
    get digs() { return digs },
    // One spade full.
    dig() {
      show(digs + 1)
      shake.speed = 9
      return digs
    },
    giggle: () => (shake.speed = 4),
    // Out she comes. off: and now she's on his back.
    rise: () => ((shown = true), (up = 0)),
    off: () => (shown = false),
    showAll: () => (heap.visible = straw.visible = hole.visible = merry.body.visible = true),
    update(dt, t, { calm, lookAt }, open) {
      const wobble = shake.update(dt)
      heap.position.y = Math.abs(wobble) * 0.06
      heap.rotation.y = wobble * 0.05
      straw.rotation.z = 0.2 + wobble * 0.25 + (calm ? 0 : Math.sin(t * 7) * 0.03)
      straw.position.y = 0.2 - digs * 0.03 + Math.abs(wobble) * 0.05
      merry.body.visible = shown
      if (!shown) return
      up = ease(up, 1, 5, dt)
      merry.onUpdate(dt, t)
      merry.body.position.y += -0.9 + 1.02 * up + (calm ? 0 : Math.sin(t * 3) * 0.05)
      merry.body.rotation.y = (calm ? 0 : Math.sin(t * 2) * 0.25) + (1 - smooth(0, 1, up)) * 9
      merry.look.forEach((eye) => eye.update(dt, lookAt))
      merry.say.forEach((lips) => (lips.scale.y = 0.28 + open * 0.95))
    },
  }
}

// Mop Top Doom's front door, once he trusts somebody with it. It hangs off the lowest cabin.
export function createLadder(add, words) {
  const AT = V(-2.2, 0, -0.98)
  const [HIGH, LOW] = [3.12, 0.14]
  const STEPS = 9
  const wood = toon(0xc98f55, { rim: 0.4, grain: 0.6 })
  const wool = [0xff8dbb, 0xfff0d2, 0x9a72e0].map((color) => toon(color, { rim: 0.5, grain: 0.7 }))
  const each = (HIGH - LOW) / STEPS
  const rungs = Array.from({ length: STEPS }, (_, i) => moving(group(
    mesh(lumpy(new THREE.CylinderGeometry(0.035, 0.035, 0.62, 9).rotateZ(Math.PI / 2), 0.008, 16), wood),
    ...[-1, 1].map((side) => mesh(lumpy(new THREE.CylinderGeometry(0.024, 0.024, each, 8).translate(0, each / 2, 0), 0.006, 20), wool[i % 3], [side * 0.27, 0, 0])),
  )))
  const board = words.board(0.62, 0.36, [['UP', 92], ['not a trap', 44]], '#e0304a', '#fff6da')
  const sign = moving(group(board, mesh(box(0.68, 0.42, 0.04, 0.02), wood, [0, 0, -0.026])))
  sign.position.set(0, 0.02, 0.07)
  rungs[3].add(sign)
  const root = moving(group(...rungs))
  root.position.set(AT.x, HIGH, AT.z)
  add(root)
  let out = 0 // from 0, all rolled up, to 1
  let goal = 0
  let sways = 0
  const pose = (t, calm) => {
    const long = out * STEPS
    rungs.forEach((rung, i) => {
      // Whatever isn't out yet is a roll at the end of what is.
      const free = Math.min(i + 1, long)
      const rolled = i + 1 > long
      const turn = (i + 1 - long) * 1.25
      const r = 0.05 + 0.018 * (i + 1 - long)
      rung.position.set(0, -free * each - (rolled ? Math.sin(turn) * r + 0.02 : 0), rolled ? 0.06 + Math.cos(turn) * r : 0)
      rung.scale.y = rolled ? 0.12 : 1
      const wave = calm ? 0 : Math.sin(t * 1.4 - i * 0.35) * 0.012 * (i + 1) * (0.25 + sways)
      rung.position.x = rolled ? 0 : wave * 0.5
      rung.rotation.z = rolled ? 0 : wave * 0.5
    })
    sign.visible = out > 0.5
  }
  pose(0, true)
  return {
    root, at: AT, box: new THREE.Box3(V(AT.x - 0.42, 0, AT.z - 0.16), V(AT.x + 0.42, 2.7, AT.z + 0.16)), top: V(AT.x, 2.75, AT.z + 0.1),
    get down() { return goal === 1 },
    // Right away. now: whether it's down.
    show(now) {
      out = goal = now ? 1 : 0
      pose(0, true)
    },
    showAll: () => (sign.visible = true),
    unroll: () => (goal = 1),
    swings: () => (sways = 2.4),
    update(dt, t, calm) {
      if (out < goal) {
        out = Math.min(goal, out + dt * 0.95)
        if (out === goal) sways = 2.4
      }
      sways = Math.max(0, sways - sways * dt * 0.9)
      if (goal) pose(t, calm)
    },
  }
}
