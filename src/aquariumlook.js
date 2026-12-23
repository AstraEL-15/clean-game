// What every room in Mr. Floorunder's house is made of: gravel, waves, round doorways, and light that never holds still.
import * as THREE from 'three'
import { AQUARIUM, HIGH } from './aquariumhouse.js'
import { createHousehold } from './folks.js'
import { group, mesh, painting, toon } from './look.js'
import { melt, moving } from './melt.js'
import { dice } from './stage.js'
import { framed } from './sterile.js'
import { shell } from './walls.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
export const flat = { cast: false, receive: false }
export const SEA = { teal: 0x2fb3a6, orange: 0xffb52e, red: 0xe0603c, cream: 0xffe9b8, pink: 0xff6f8f, lilac: 0xc9a6ff, deep: 0x12606c }
export const tube = (top, bottom, tall, sides = 26) => new THREE.CylinderGeometry(top, bottom, tall, sides)

const tiled = (draw) => {
  const texture = painting(512, 512, draw)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}
// Pebbles, all the way to the edge and around the other side.
export function gravel(colors, line, seed = 3) {
  const roll = dice(seed)
  return tiled((g) => {
    g.fillStyle = line
    g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 520; i++) {
      const [x, y, r, turn] = [roll(0, 512), roll(0, 512), roll(9, 21), roll(0, 3)]
      const color = colors[i % colors.length]
      for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) {
        if (x + dx < -30 || x + dx > 542 || y + dy < -30 || y + dy > 542) continue
        g.fillStyle = color
        g.beginPath()
        g.ellipse(x + dx, y + dy, r, r * 0.76, turn, 0, 7)
        g.fill()
        g.fillStyle = 'rgba(255, 255, 255, .3)'
        g.beginPath()
        g.ellipse(x + dx - r * 0.25, y + dy - r * 0.28, r * 0.34, r * 0.17, turn, 0, 7)
        g.fill()
      }
    }
  })
}
// Wally Paper. He is mostly waves.
export const waves = (paper, ink, shine) => tiled((g) => {
  g.fillStyle = paper
  g.fillRect(0, 0, 512, 512)
  g.lineCap = 'round'
  for (let row = 0; row < 8; row++) {
    for (const [color, wide, off] of [[ink, 15, 0], [shine, 5, -12]]) {
      g.strokeStyle = color
      g.lineWidth = wide
      g.beginPath()
      for (let x = -64; x <= 576; x += 8) g[x === -64 ? 'moveTo' : 'lineTo'](x, row * 64 + 32 + off + Math.sin((x / 512) * Math.PI * 8 + (row % 2) * Math.PI) * 13)
      g.stroke()
    }
  }
})
// Something small, over and over, in rows that don't line up.
export const scattered = (paper, count, draw) => tiled((g) => {
  g.fillStyle = paper
  g.fillRect(0, 0, 512, 512)
  const step = 512 / count
  for (let row = 0; row < count; row++) for (let col = -1; col <= count; col++) {
    g.save()
    g.translate((col + (row % 2 ? 0.5 : 0) + 0.25) * step, (row + 0.5) * step)
    draw(g, row * 3 + ((col + count) % count), step)
    g.restore()
  }
})

// Sunlight that has been through a lot of water. It moves the same way through the whole house.
const ripples = { value: 0 }
const caustic = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: ripples },
  vertexShader: 'varying vec2 vAt; void main() { vec4 at = modelMatrix * vec4(position, 1.); vAt = at.xz + at.y * .35; gl_Position = projectionMatrix * viewMatrix * at; }',
  fragmentShader: /* glsl */ `
    varying vec2 vAt; uniform float uTime;
    void main() {
      vec2 p = mod(vAt * 2.6, 6.28318) - 250., i = p;
      float c = 1.;
      for (int n = 0; n < 4; n++) {
        float t = uTime * (1. - 3.5 / float(n + 1));
        i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
        c += 1. / length(vec2(p.x / (sin(i.x + t) / .005), p.y / (cos(i.y + t) / .005)));
      }
      c = pow(abs(1.17 - pow(c / 4., 1.4)), 8.);
      gl_FragColor = vec4(vec3(.8, 1., .86) * clamp(c, 0., 1.), .3);
    }`,
})
export const ripple = (dt, calm) => (ripples.value += dt * (calm ? 0.06 : 0.42))

// Bubbles on their way up. spouts: [x, y, z, how many a second]. They pop at the ceiling, or wherever high says.
export function createBubbles(root, spouts, { most = 40, high = HIGH - 0.05 } = {}) {
  const heap = moving(new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: 0xe6fffb, transparent: true, opacity: 0.5, depthWrite: false }), most))
  heap.frustumCulled = heap.castShadow = heap.receiveShadow = false
  heap.renderOrder = 3
  root.add(heap)
  const matrix = new THREE.Matrix4()
  const bubbles = Array.from({ length: most }, () => ({ size: 0 }))
  const owed = spouts.map(() => Math.random())
  const start = (x, y, z, size) => {
    const free = bubbles.find((bubble) => !bubble.size)
    if (free) Object.assign(free, { x, y, z, size, phase: Math.random() * 6 })
  }
  return {
    spouts,
    burst(at, count, size = 0.03) {
      for (let i = 0; i < count; i++) start(at.x + (Math.random() - 0.5) * 0.3, at.y + (Math.random() - 0.5) * 0.2, at.z + (Math.random() - 0.5) * 0.3, size * (0.5 + Math.random()))
    },
    update(dt, t, calm) {
      spouts.forEach(([x, y, z, often], i) => {
        for (owed[i] += dt * often * (calm ? 0.4 : 1); owed[i] > 1; owed[i]--) start(x, y, z, 0.012 + Math.random() * 0.022)
      })
      bubbles.forEach((bubble, i) => {
        if (bubble.size && (bubble.y += dt * (0.34 + bubble.size * 9)) > high) bubble.size = 0
        const sway = calm ? 0 : Math.sin(t * 5 + bubble.phase) * 0.02
        heap.setMatrixAt(i, matrix.makeScale(bubble.size || 1e-5, bubble.size || 1e-5, bubble.size || 1e-5).setPosition((bubble.x ?? 0) + sway, bubble.y ?? 0, (bubble.z ?? 0) + sway))
      })
      heap.instanceMatrix.needsUpdate = true
    },
  }
}

// Seaweed that stands up for itself.
export function seaweed(at, count, colors = [0x35a05a, 0x58c04c, 0x1f8a6a], tall = 1) {
  const blades = Array.from({ length: count }, (_, i) => {
    const long = (0.55 + ((i * 0.618) % 1) * 0.75) * tall
    const shape = new THREE.CapsuleGeometry(0.034, long, 4, 9, 6).scale(1.5, 1, 0.5).translate(0, long / 2, 0)
    const p = shape.attributes.position
    for (let n = 0; n < p.count; n++) p.setX(n, p.getX(n) + Math.sin(p.getY(n) * 7 + i) * 0.035)
    shape.computeVertexNormals()
    return moving(mesh(shape, toon(colors[i % colors.length], { rim: 0.4 }), [Math.cos(i * 2.4) * 0.05 * Math.sqrt(i), 0, Math.sin(i * 2.4) * 0.05 * Math.sqrt(i)], [0, i * 1.9, 0]))
  })
  const root = moving(group(...blades))
  root.position.set(...at)
  return { root, blades, sway: (t, calm) => blades.forEach((blade, i) => (blade.rotation.z = calm ? 0 : Math.sin(t * 0.95 + i * 0.8) * 0.17)) }
}

// One of his rooms: its walls, the frames of the doorways, the light on the floor, and everybody in it.
export function waterRoom(root, name, { thin, spouts = [], ...look }) {
  const room = AQUARIUM.rooms[name]
  const { minX, maxX, minZ, maxZ } = room
  const walls = shell(room, HIGH, { house: AQUARIUM, thin, ...look })
  walls.children[1].castShadow = false // the ceiling is only where the water stops
  root.add(walls)
  const home = createHousehold(root)
  const updates = []
  const add = (...things) => (root.add(...things), things[0])
  const [orange, cream] = [toon(SEA.orange, { rim: 0.6 }), toon(SEA.cream, { rim: 0.7 })]
  for (const { between, across, x, z, floor, width, height } of AQUARIUM.doors.filter(({ between }) => between.includes(name))) {
    const side = Math.sign((across === 'x' ? (minX + maxX) / 2 - x : (minZ + maxZ) / 2 - z))
    const frame = group(
      mesh(new THREE.TorusGeometry(width / 2 + 0.05, 0.085, 12, 46), orange),
      ...Array.from({ length: 10 }, (_, i) => mesh(new THREE.SphereGeometry(0.026, 10, 8), cream, [Math.cos(i * 0.628) * (width / 2 + 0.06), Math.sin(i * 0.628) * (width / 2 + 0.06), 0.08])),
    )
    frame.position.set(across === 'x' ? x + side * 0.1 : x, floor + height / 2, across === 'z' ? z + side * 0.1 : z)
    frame.rotation.y = across === 'x' ? side * (Math.PI / 2) : side > 0 ? 0 : Math.PI
    add(frame)
  }
  const light = moving(mesh(new THREE.PlaneGeometry(maxX - minX, maxZ - minZ).rotateX(-Math.PI / 2), caustic(), [(minX + maxX) / 2, 0.006, (minZ + maxZ) / 2], [0, 0, 0], flat))
  light.renderOrder = 1
  add(light)
  const bubbles = createBubbles(root, spouts)
  return {
    room, home, add, bubbles,
    each: (run) => updates.push(run),
    hang(texture, w, h, [x, y, z], turn, tilt, edge) {
      const picture = add(framed(texture, w, h, edge))
      picture.position.set(x, y, z)
      picture.rotation.set(0, turn, tilt)
      return picture
    },
    done: (more) => (melt(root), {
      ...home, bubbles, ...more,
      update(dt, t, world) {
        home.update(dt, t, world)
        bubbles.update(dt, t, world.calm)
        updates.forEach((run) => run(dt, t, world))
      },
    }),
  }
}
export { V }
