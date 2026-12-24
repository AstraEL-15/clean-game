// What every room in town is built from: tiles, a round window with the town behind it, and sunshine.
import * as THREE from 'three'
import { HOURS, UNIFORMS } from './daylight.js'
import { moving, still } from './melt.js'
import { box, group, mesh, painting, toon } from './look.js'

export function tiles(colors, line) {
  const texture = painting(512, 512, (g) => {
    g.fillStyle = line
    g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 16; i++) {
      const col = i % 4
      const row = Math.floor(i / 4)
      g.fillStyle = colors[(col + row) % 2 ? 1 : 0]
      g.save()
      g.translate(col * 128 + 64, row * 128 + 64)
      g.rotate(Math.sin(i * 12.9) * 0.035)
      g.beginPath()
      g.roundRect(-58, -58, 116, 116, 16)
      g.fill()
      g.fillStyle = 'rgba(255, 255, 255, .16)'
      g.beginPath()
      g.roundRect(-46, -48, 60, 12, 6)
      g.fill()
      g.restore()
    }
  })
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}

export const repeat = (texture, x, y) => {
  const copy = texture.clone()
  copy.repeat.set(x, y)
  copy.needsUpdate = true
  return copy
}

// What you see from every round window in town, by day and by night. One picture of each is enough for all of them.
const paintTown = (night) => painting(512, 512, (g) => {
  const sky = g.createLinearGradient(0, 0, 0, 512)
  sky.addColorStop(0, night ? '#141a52' : '#55c8f5')
  sky.addColorStop(0.6, night ? '#5a4c9c' : '#ffe9a8')
  g.fillStyle = sky
  g.fillRect(0, 0, 512, 512)
  if (night) {
    g.fillStyle = '#e8eeff'
    for (let i = 0; i < 46; i++) {
      g.beginPath()
      g.arc((i * 197) % 512, (i * 83) % 270, 1.6 + (i % 4) * 0.9, 0, 7)
      g.fill()
    }
  }
  g.fillStyle = night ? '#ffefb8' : '#fff8d6'
  g.beginPath()
  g.arc(150, 150, night ? 54 : 46, 0, 7)
  g.fill()
  if (night) {
    // Fast asleep, nightcap and all.
    g.strokeStyle = '#9a6a50'
    g.lineWidth = 5
    g.lineCap = 'round'
    for (const x of [131, 169]) {
      g.beginPath()
      g.arc(x, 146, 9, 0.2, 2.94)
      g.stroke()
    }
    g.beginPath()
    g.arc(150, 166, 8, 0.2, 2.94)
    g.stroke()
    g.fillStyle = '#8c6bd6'
    g.beginPath()
    g.moveTo(103, 122)
    g.quadraticCurveTo(150, 92, 196, 118)
    g.quadraticCurveTo(196, 66, 232, 92)
    g.quadraticCurveTo(190, 34, 142, 62)
    g.quadraticCurveTo(110, 84, 103, 122)
    g.fill()
    g.fillStyle = '#ffefb8'
    g.beginPath()
    g.arc(233, 95, 10, 0, 7)
    g.fill()
  }
  g.fillStyle = night ? '#2c6a62' : '#7ed957'
  g.beginPath()
  g.ellipse(120, 470, 260, 130, 0, 0, 7)
  g.ellipse(430, 480, 220, 150, 0, 0, 7)
  g.fill()
  // A teapot house, a boot house and a fish-bowl house.
  const pot = night ? '#9c4280' : '#ff5f93'
  g.fillStyle = pot
  g.beginPath()
  g.ellipse(130, 330, 66, 52, 0, 0, 7)
  g.fill()
  g.lineWidth = 14
  g.strokeStyle = pot
  g.beginPath()
  g.arc(62, 326, 26, 1.2, 5)
  g.moveTo(188, 335)
  g.lineTo(226, 296)
  g.stroke()
  g.fillRect(118, 262, 24, 20)
  g.fillStyle = night ? '#573f9e' : '#8c5bd6'
  g.beginPath()
  g.roundRect(268, 232, 58, 130, 18)
  g.roundRect(268, 312, 116, 50, 24)
  g.fill()
  g.fillStyle = night ? 'rgba(120, 170, 220, .75)' : 'rgba(190, 240, 255, .9)'
  g.beginPath()
  g.arc(442, 318, 46, 0, 7)
  g.fill()
  g.fillStyle = night ? '#c4643c' : '#ff8c33'
  g.beginPath()
  g.ellipse(440, 326, 18, 11, 0, 0, 7)
  g.fill()
  for (const [x, y] of [[104, 322], [150, 322], [286, 262], [286, 318], [346, 330]]) {
    if (night) {
      const soft = g.createRadialGradient(x + 9, y + 11, 3, x + 9, y + 11, 34)
      soft.addColorStop(0, 'rgba(255, 210, 110, .7)')
      soft.addColorStop(1, 'rgba(255, 190, 90, 0)')
      g.fillStyle = soft
      g.fillRect(x - 25, y - 23, 68, 68)
    }
    g.fillStyle = night ? '#ffd76a' : '#fff2a0'
    g.fillRect(x, y, 18, 22)
  }
})
let outside = null
// The paint for a window like that. It turns with the sky.
export function townView() {
  if (outside) return outside
  const [day, late] = [paintTown(false), paintTown(true)]
  outside = new THREE.MeshBasicMaterial({ map: day })
  outside.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, UNIFORMS, { uLate: { value: late } })
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${HOURS}\nuniform sampler2D uLate;`)
      .replace('#include <opaque_fragment>', `outgoingLight = lateIn(outgoingLight, vec3(1.));
        vec3 later = texture2D(uLate, vMapUv).rgb;
        outgoingLight = mix(outgoingLight, later * (vMapUv.y > .5 ? .96 + .04 * sin(uTwinkle * 2. + vMapUv.x * 90.) : 1.), uDark);
        #include <opaque_fragment>`)
  }
  outside.customProgramCacheKey = () => 'the town, from inside'
  return outside
}

// A wall lying along x, from the floor up, with its near side at z = 0. Doors are gaps, windows are round holes. A door with a sill starts that high up, and can be round.
// past: how far it goes on around the corner, on the left and on the right.
export function wallWith(length, height, thick, { doors = [], windows = [], past: [left, right] = [0, 0] } = {}) {
  const wall = new THREE.Shape()
  wall.moveTo(-length / 2 - left, 0)
  for (const { x, width, height: up, sill } of [...doors].sort((a, b) => a.x - b.x)) {
    if (sill) continue
    wall.lineTo(x - width / 2, 0)
    wall.lineTo(x - width / 2, up)
    wall.lineTo(x + width / 2, up)
    wall.lineTo(x + width / 2, 0)
  }
  wall.lineTo(length / 2 + right, 0)
  wall.lineTo(length / 2 + right, height)
  wall.lineTo(-length / 2 - left, height)
  for (const { x, width, height: up, sill, round } of doors) {
    if (!sill) continue
    const hole = new THREE.Path()
    wall.holes.push(hole)
    if (round) {
      hole.absarc(x, sill + up / 2, width / 2, 0, Math.PI * 2)
      continue
    }
    hole.moveTo(x - width / 2, sill)
    hole.lineTo(x - width / 2, sill + up)
    hole.lineTo(x + width / 2, sill + up)
    hole.lineTo(x + width / 2, sill)
  }
  for (const { x, up, radius = 0.5 } of windows) {
    const hole = new THREE.Path()
    hole.absarc(x, up, radius, 0, Math.PI * 2)
    wall.holes.push(hole)
  }
  return new THREE.ExtrudeGeometry(wall, { depth: thick, bevelEnabled: false, curveSegments: 40 }).translate(0, 0, -thick)
}

// The four walls of a room as seen from inside: where each one is, which way it turns, and which way is along.
const SIDES = {
  north: { turn: 0, along: 1, runs: 'x', at: ({ minZ }) => minZ },
  south: { turn: Math.PI, along: -1, runs: 'x', at: ({ maxZ }) => maxZ },
  east: { turn: -Math.PI / 2, along: 1, runs: 'z', at: ({ maxX }) => maxX },
  west: { turn: Math.PI / 2, along: -1, runs: 'z', at: ({ minX }) => minX },
}
// A whole empty room: floor, ceiling, walls with holes in them, and the trim.
// house: doors come from here. thin: the sides it shares with other rooms. windows: { side: [{ at, up, radius }] }. gaps: { side: [{ at, width, height, floor, round }] }.
// wall, floor: textures that repeat every 1.5 m and every so many tiles.
export function shell(room, storey, { house, thin = [], windows = {}, gaps = {}, wall, floor, tile = 1.95, ceiling = 0xfff3fb, board = 0xffffff, rail = 0xff5f93, post = 0xe3d3ff }) {
  const { minX, maxX, minZ, maxZ, floor: level = 0, tall: height = storey } = room
  const out = (side) => (thin.includes(side) ? 0.1 : 0.2)
  const [low, high] = [[minX - out('west'), minZ - out('north')], [maxX + out('east'), maxZ + out('south')]]
  const [w, d] = [high[0] - low[0], high[1] - low[1]]
  const flat = (y, material) => mesh(new THREE.BoxGeometry(w, 0.1, d), material, [low[0] + w / 2, y, low[1] + d / 2])
  const paper = toon(0xffffff, { map: repeat(wall, 1 / 1.5, 1 / 1.5), grain: 0.05, rim: 0 })
  const boards = toon(board, { rim: 0.4 })
  const rails = toon(rail, { rim: 0.5 })
  const root = group(flat(-0.05, toon(0xffffff, { map: repeat(floor, w / tile, d / tile), grain: 0.05, rim: 0 })), flat(height + 0.05, toon(ceiling, { rim: 0 })))
  for (const [name, { turn, along, runs, at }] of Object.entries(SIDES)) {
    const spot = at(room)
    const [from, to] = runs === 'x' ? [minX, maxX] : [minZ, maxZ]
    const [length, middle] = [to - from, (from + to) / 2]
    const local = (value) => (value - middle) * along
    const across = runs === 'x' ? 'z' : 'x'
    const doors = [
      ...house.doors.filter((door) => door.across === across && Math.abs(door[across] - spot) < 0.15 && door.at > from && door.at < to && door.floor >= level && door.floor < level + height),
      ...(gaps[name] ?? []),
    ].map((door) => ({ x: local(door.at), width: door.width, height: door.height, sill: (door.floor ?? level) - level, round: door.round }))
    // Never as far as the room next door: two walls in the same spot flicker.
    const past = runs === 'z' ? [0, 0] : along > 0 ? [out('west'), out('east')] : [out('east'), out('west')]
    const side = group(mesh(wallWith(length, height, out(name), { past, doors, windows: (windows[name] ?? []).map((each) => ({ ...each, x: local(each.at) })) }), paper))
    side.position.set(runs === 'x' ? middle : spot, 0, runs === 'x' ? spot : middle)
    side.rotation.y = turn
    // The trim stops at doorways.
    let start = -length / 2
    for (const { x, width } of [...doors.filter(({ sill }) => !sill).sort((a, b) => a.x - b.x), { x: length / 2, width: 0 }]) {
      const long = x - width / 2 - (width && 0.06) - start
      if (long > 0.05) side.add(
        mesh(box(long, 0.2, 0.07, 0.03, 0.003), boards, [start + long / 2, 0.1, 0.02]),
        mesh(box(long, 0.07, 0.1, 0.034, 0.004), rails, [start + long / 2, 0.22, 0.02]),
      )
      start = x + width / 2 + 0.06
    }
    side.add(mesh(box(length, 0.1, 0.12, 0.045, 0.004), rails, [0, height - 0.05, 0.02]))
    root.add(side)
  }
  const corner = new THREE.CylinderGeometry(0.08, 0.08, height, 16)
  const posts = toon(post, { rim: 0.5 })
  for (const x of [minX, maxX]) for (const z of [minZ, maxZ]) root.add(mesh(corner, posts, [x, height / 2, z]))
  root.position.y = level
  return still(root)
}

// A round window frame with something to look at behind it: a picture, or paint like townView(). at: the middle of the hole, on the inside of the wall.
export function porthole([x, y, z], turn, view, frame = 0xffffff) {
  const made = group(
    mesh(new THREE.TorusGeometry(0.54, 0.075, 14, 48), toon(frame, { rim: 0.5 }), [0, 0, 0.02]),
    mesh(new THREE.PlaneGeometry(4.2, 4.2), view.isMaterial ? view : new THREE.MeshBasicMaterial({ map: view }), [0, 0.1, -1.5], [0, 0, 0], { cast: false, receive: false }),
  )
  moving(made.children[1]).name = 'view' // only a picture, for when the real outside isn't there
  made.position.set(x, y, z)
  made.rotation.y = turn
  return made
}

// The soft glow around a lamp.
export function glowing() {
  return new THREE.Sprite(new THREE.SpriteMaterial({
    map: painting(128, 128, (g) => {
      const soft = g.createRadialGradient(64, 64, 6, 64, 64, 62)
      soft.addColorStop(0, 'rgba(255, 226, 140, .9)')
      soft.addColorStop(0.3, 'rgba(255, 200, 90, .35)')
      soft.addColorStop(1, 'rgba(255, 180, 60, 0)')
      g.fillStyle = soft
      g.fillRect(0, 0, 128, 128)
    }),
    blending: THREE.AdditiveBlending, depthWrite: false,
  }))
}

// The sun itself. around: { middle, wide, tall } what it can cast shadows on.
export function sunshine(toward, { middle = new THREE.Vector3(), wide = 6, tall = 5 } = {}) {
  const sun = new THREE.DirectionalLight(0xffdd9c, 4.2)
  sun.position.copy(middle).addScaledVector(toward, -wide - 3)
  sun.target.position.copy(middle).addScaledVector(toward, 2)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -wide, right: wide, top: tall, bottom: -tall, near: 0.1, far: wide * 2 + 6 })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.02
  sun.shadow.radius = 5
  return sun
}

// Sun through a round window, with a beam you can see and dust drifting in it. At night, it's the moon.
export function sunlight(window) {
  const sun = sunshine(window.toward, { middle: window.from.clone().addScaledVector(window.toward, 2) })
  const { parts, update } = sunbeam(window)
  return { parts: [sun, sun.target, ...parts], update }
}
export function sunbeam({ from, toward, length: beamLength }) {
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.56, beamLength, 40, 1, true),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: UNIFORMS,
      vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main() { vUv = uv; vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -p.xyz; gl_Position = projectionMatrix * p; }',
      fragmentShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; ${HOURS}
        void main() {
          float soft = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
          vec3 light = mix(mix(vec3(1., .86, .55), vec3(1., .56, .26), uGold), vec3(1., .66, .56), uRosy);
          gl_FragColor = vec4(mix(light, vec3(.5, .64, 1.), uDark), soft * smoothstep(0., .75, vUv.y) * (.13 + .05 * uGold - .02 * uDark));
        }`,
    }),
  )
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), toward)
  beam.position.copy(from).addScaledVector(toward, beamLength / 2 + 0.05)
  beam.renderOrder = 2

  const speck = painting(32, 32, (g) => {
    const soft = g.createRadialGradient(16, 16, 2, 16, 16, 15)
    soft.addColorStop(0, '#fff')
    soft.addColorStop(1, 'rgba(255, 255, 255, 0)')
    g.fillStyle = soft
    g.fillRect(0, 0, 32, 32)
  })
  const motes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xfff0c0, size: 0.013, map: speck, transparent: true, opacity: 0.75, depthWrite: false }))
  const spots = Array.from({ length: 90 }, () => [Math.random() * beamLength, Math.random() * 6.28, Math.sqrt(Math.random()) * 0.45, Math.random() * 9])
  motes.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(270), 3))
  motes.frustumCulled = false
  const side = new THREE.Vector3().crossVectors(toward, new THREE.Vector3(0, 1, 0)).normalize()
  const up = new THREE.Vector3().crossVectors(side, toward)
  return {
    parts: [beam, motes],
    update(t) {
      const p = motes.geometry.attributes.position
      spots.forEach(([along, angle, r, phase], i) => {
        const a = angle + t * 0.07
        const s = Math.cos(a) * r + Math.sin(t * 0.3 + phase) * 0.05
        const u = Math.sin(a) * r + Math.sin(t * 0.21 + phase * 2) * 0.06
        const l = along + Math.sin(t * 0.13 + phase) * 0.1
        p.setXYZ(i, from.x + toward.x * l + side.x * s + up.x * u, from.y + toward.y * l + side.y * s + up.y * u, from.z + toward.z * l + side.z * s + up.z * u)
      })
      p.needsUpdate = true
    },
  }
}
