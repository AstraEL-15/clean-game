// The room behind the laundromat, and everyone who lives in it.
import * as THREE from 'three'
import { COLORS, GooglyEye, Spring, box, clamp, group, lumpy, mesh, mix, painting, toon } from './look.js'
import { DUCK, POSTER, SOCK, WASHINGTON } from './content.js'

const ROOM = { left: -2.7, right: 2.7, back: -2.25, front: 2.5, height: 2.75 }
const WINDOW = new THREE.Vector3(ROOM.left, 1.72, -0.35)
const SUN = new THREE.Vector3(2.6, -0.92, -1.0).normalize()

function wallpaper() {
  const texture = painting(512, 512, (g) => {
    g.fillStyle = '#2bb3ad'
    g.fillRect(0, 0, 512, 512)
    g.lineWidth = 7
    for (let i = 0; i < 16; i++) {
      const x = (i % 4) * 128 + (Math.floor(i / 4) % 2 ? 96 : 32)
      const y = Math.floor(i / 4) * 128 + 60
      const r = [26, 15, 21, 11][(i * 7) % 4]
      g.strokeStyle = 'rgba(190, 255, 246, .38)'
      g.beginPath()
      g.arc(x, y, r, 0, 7)
      g.stroke()
      g.fillStyle = 'rgba(220, 255, 250, .5)'
      g.beginPath()
      g.arc(x - r * 0.35, y - r * 0.35, r * 0.2, 0, 7)
      g.fill()
    }
  })
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}

function tiles(colors, line) {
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

const repeat = (texture, x, y) => {
  const copy = texture.clone()
  copy.repeat.set(x, y)
  copy.needsUpdate = true
  return copy
}

function townView() {
  return painting(512, 512, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 512)
    sky.addColorStop(0, '#55c8f5')
    sky.addColorStop(0.6, '#ffe9a8')
    g.fillStyle = sky
    g.fillRect(0, 0, 512, 512)
    g.fillStyle = '#fff8d6'
    g.beginPath()
    g.arc(150, 150, 46, 0, 7)
    g.fill()
    g.fillStyle = '#7ed957'
    g.beginPath()
    g.ellipse(120, 470, 260, 130, 0, 0, 7)
    g.ellipse(430, 480, 220, 150, 0, 0, 7)
    g.fill()
    // A teapot house, a boot house and a fish-bowl house.
    g.fillStyle = '#ff5f93'
    g.beginPath()
    g.ellipse(130, 330, 66, 52, 0, 0, 7)
    g.fill()
    g.lineWidth = 14
    g.strokeStyle = '#ff5f93'
    g.beginPath()
    g.arc(62, 326, 26, 1.2, 5)
    g.moveTo(188, 335)
    g.lineTo(226, 296)
    g.stroke()
    g.fillRect(118, 262, 24, 20)
    g.fillStyle = '#8c5bd6'
    g.beginPath()
    g.roundRect(268, 232, 58, 130, 18)
    g.roundRect(268, 312, 116, 50, 24)
    g.fill()
    g.fillStyle = 'rgba(190, 240, 255, .9)'
    g.beginPath()
    g.arc(442, 318, 46, 0, 7)
    g.fill()
    g.fillStyle = '#ff8c33'
    g.beginPath()
    g.ellipse(440, 326, 18, 11, 0, 0, 7)
    g.fill()
    g.fillStyle = '#fff2a0'
    for (const [x, y] of [[104, 322], [150, 322], [286, 262], [286, 318], [346, 330]]) g.fillRect(x, y, 18, 22)
  })
}

function posterArt() {
  return painting(512, 720, (g) => {
    const back = g.createLinearGradient(0, 0, 512, 720)
    back.addColorStop(0, '#5a2bd9')
    back.addColorStop(1, '#ff3d7f')
    g.fillStyle = back
    g.fillRect(0, 0, 512, 720)
    g.save()
    g.translate(256, 330)
    g.fillStyle = 'rgba(255, 220, 60, .45)'
    for (let i = 0; i < 16; i++) {
      g.rotate(Math.PI / 8)
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(-34, -640)
      g.lineTo(34, -640)
      g.fill()
    }
    g.restore()
    // Cleaner: a smug, flexing spray bottle. The trigger on his head is his pride and joy.
    g.lineCap = g.lineJoin = 'round'
    for (const side of [-1, 1]) { // flexing arms
      const x = (d) => 256 + side * d
      g.strokeStyle = '#0b5fe0'
      g.lineWidth = 34
      g.beginPath()
      g.moveTo(x(100), 420)
      g.lineTo(x(176), 400)
      g.lineTo(x(166), 306)
      g.stroke()
      g.fillStyle = '#0b5fe0'
      g.beginPath()
      g.ellipse(x(142), 392, 34, 27, 0, 0, 7) // that's a lot of arm for a bottle
      g.fill()
      g.fillStyle = '#ffffff'
      g.beginPath()
      g.arc(x(166), 290, 27, 0, 7)
      g.fill()
    }
    g.fillStyle = '#ffd21f' // spray head: cap, nozzle, trigger
    g.beginPath()
    g.roundRect(212, 236, 88, 44, 10)
    g.roundRect(196, 164, 124, 80, [44, 18, 12, 22])
    g.roundRect(300, 176, 82, 34, 10)
    g.fill()
    g.fillStyle = '#ff3d7f'
    g.beginPath()
    g.roundRect(372, 170, 22, 46, 8)
    g.fill()
    g.strokeStyle = '#ff3d7f'
    g.lineWidth = 18
    g.beginPath()
    g.moveTo(322, 222)
    g.quadraticCurveTo(352, 236, 338, 270)
    g.stroke()
    const liquid = g.createLinearGradient(140, 0, 372, 0)
    liquid.addColorStop(0, '#5fe0ff')
    liquid.addColorStop(0.5, '#1ba3ff')
    liquid.addColorStop(1, '#0b5fe0')
    g.fillStyle = liquid
    g.beginPath()
    g.moveTo(222, 276)
    g.lineTo(290, 276)
    g.bezierCurveTo(296, 330, 366, 326, 366, 392)
    g.lineTo(356, 560)
    g.quadraticCurveTo(352, 592, 320, 592)
    g.lineTo(192, 592)
    g.quadraticCurveTo(160, 592, 156, 560)
    g.lineTo(146, 392)
    g.bezierCurveTo(146, 326, 216, 330, 222, 276)
    g.fill()
    g.fillStyle = 'rgba(255, 255, 255, .55)'
    g.beginPath()
    g.roundRect(166, 388, 14, 120, 7)
    g.fill()
    for (const x of [214, 298]) { // bored, half-closed eyes
      g.fillStyle = '#fff'
      g.beginPath()
      g.arc(x, 402, 35, 0.12, Math.PI - 0.12)
      g.fill()
      g.fillStyle = '#1a0d2b'
      g.beginPath()
      g.arc(x + 9, 412, 13, 0, 7)
      g.fill()
      g.strokeStyle = '#0a3f9e'
      g.lineWidth = 11
      g.beginPath()
      g.moveTo(x - 37, 404)
      g.lineTo(x + 37, 404)
      g.stroke()
    }
    g.beginPath()
    g.moveTo(264, 372)
    g.quadraticCurveTo(300, 344, 336, 366)
    g.stroke()
    g.fillStyle = '#fff'
    g.beginPath()
    g.moveTo(200, 470)
    g.quadraticCurveTo(270, 500, 330, 452)
    g.quadraticCurveTo(318, 530, 250, 522)
    g.quadraticCurveTo(212, 514, 200, 470)
    g.fill()
    g.stroke()
    g.fillStyle = '#ffd21f'
    g.font = '400 38px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.textAlign = 'center'
    g.fillText('110%', 256, 574)
    g.fillStyle = '#fff'
    g.save()
    g.translate(318, 470)
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 2)
      g.beginPath()
      g.moveTo(-8, 0)
      g.lineTo(0, -40)
      g.lineTo(8, 0)
      g.fill()
    }
    g.restore()
    g.fillStyle = '#fff'
    g.textAlign = 'center'
    g.font = '400 92px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.fillText('CLEANER', 256, 92)
    g.font = '400 42px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.fillText("he's just better", 256, 660)
  })
}

export function createRoom(scene) {
  const { left, right, back, front, height } = ROOM
  const width = right - left
  const depth = front - back
  const midZ = (front + back) / 2
  const paper = wallpaper()
  const wallTile = tiles(['#137684', '#1a8390'], '#0c5561')
  const floorTile = tiles(['#ffd46b', '#fff0cc'], '#d99a45')
  const updates = []
  const pokeables = []
  const add = (...things) => (scene.add(...things), things[0])

  // Shell. Walls are thick so sunlight only comes in through the window.
  add(mesh(new THREE.BoxGeometry(width + 0.4, 0.2, depth + 0.4), toon(0xffffff, { map: repeat(floorTile, 3.2, 2.8), grain: 0.14, rim: 0 }), [0, -0.1, midZ]))
  add(mesh(new THREE.BoxGeometry(width + 0.4, 0.2, depth + 0.4), toon(0xffe2b8, { rim: 0 }), [0, height + 0.1, midZ]))
  const wall = (w) => toon(0xffffff, { map: repeat(paper, w / 1.9, 1.4), grain: 0.16, rim: 0 })
  add(mesh(new THREE.BoxGeometry(width + 0.4, height, 0.2), wall(width), [0, height / 2, back - 0.1]))
  add(mesh(new THREE.BoxGeometry(width + 0.4, height, 0.2), wall(width), [0, height / 2, front + 0.1]))
  add(mesh(new THREE.BoxGeometry(0.2, height, depth), wall(depth), [right + 0.1, height / 2, midZ]))

  const holed = new THREE.Shape()
  holed.moveTo(-depth / 2, 0)
  holed.lineTo(depth / 2, 0)
  holed.lineTo(depth / 2, height)
  holed.lineTo(-depth / 2, height)
  const hole = new THREE.Path()
  hole.absarc(WINDOW.z - midZ, WINDOW.y, 0.5, 0, Math.PI * 2)
  holed.holes.push(hole)
  const holedGeometry = new THREE.ExtrudeGeometry(holed, { depth: 0.2, bevelEnabled: false, curveSegments: 40 })
  const windowPaper = repeat(paper, 1 / 1.9, 1.4 / height)
  add(mesh(holedGeometry, toon(0xffffff, { map: windowPaper, grain: 0.16, rim: 0 }), [left, 0, midZ], [0, -Math.PI / 2, 0]))

  // Tiled lower walls with a fat rounded rail.
  const rail = toon(COLORS.pink)
  const panel = (w) => toon(0xffffff, { map: repeat(wallTile, w * 0.9, 0.86), grain: 0.12, rim: 0.1 })
  const skirts = [
    [width, [0, 0.47, back + 0.02], 0], [width, [0, 0.47, front - 0.02], 0],
    [depth, [right - 0.02, 0.47, midZ], Math.PI / 2], [depth, [left + 0.02, 0.47, midZ], Math.PI / 2],
  ]
  for (const [w, [x, y, z], turn] of skirts) {
    add(mesh(new THREE.BoxGeometry(w, 0.94, 0.05), panel(w), [x, y, z], [0, turn, 0]))
    add(mesh(box(w, 0.075, 0.1, 0.035, 0.004), rail, [x, 0.965, z], [0, turn, 0]))
  }

  // Rounded corner trim hides the seams.
  for (const x of [left, right]) for (const z of [back, front]) add(mesh(new THREE.CylinderGeometry(0.07, 0.07, height, 14), toon(0x239a95, { rim: 0 }), [x, height / 2, z]))

  // Window: a washing-machine door, with the town outside.
  const chrome = toon(COLORS.chrome, { rim: 0.6 })
  add(mesh(new THREE.TorusGeometry(0.53, 0.075, 14, 44), chrome, [left + 0.03, WINDOW.y, WINDOW.z], [0, Math.PI / 2, 0]))
  add(mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: townView() }), [left - 1.5, WINDOW.y + 0.1, WINDOW.z], [0, Math.PI / 2, 0], { cast: false, receive: false }))
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4
    add(mesh(new THREE.SphereGeometry(0.026, 12, 8), toon(COLORS.glove), [left + 0.1, WINDOW.y + Math.sin(a) * 0.53, WINDOW.z + Math.cos(a) * 0.53]))
  }

  // Light.
  const sun = new THREE.DirectionalLight(0xffdd9c, 4.2)
  sun.position.copy(WINDOW).addScaledVector(SUN, -7)
  sun.target.position.copy(WINDOW).addScaledVector(SUN, 2)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5, near: 0.1, far: 16 })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.02
  sun.shadow.radius = 5
  add(sun, sun.target, new THREE.HemisphereLight(0xe6f6ff, 0xffa06a, 2.1))
  const glow = new THREE.PointLight(0xffb866, 3.4, 8, 1.6)
  glow.position.set(0.5, 2.1, 0.3)
  add(glow)

  // The sunbeam, with dust drifting through it.
  const beamLength = 3.3
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.56, beamLength, 40, 1, true),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main() { vUv = uv; vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -p.xyz; gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main() { float soft = pow(abs(dot(normalize(vN), normalize(vV))), 1.6); gl_FragColor = vec4(1., .86, .55, soft * smoothstep(0., .75, vUv.y) * .13); }',
    }),
  )
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), SUN)
  beam.position.copy(WINDOW).addScaledVector(SUN, beamLength / 2 + 0.05)
  beam.renderOrder = 2
  add(beam)
  const speck = painting(32, 32, (g) => {
    const soft = g.createRadialGradient(16, 16, 2, 16, 16, 15)
    soft.addColorStop(0, '#fff')
    soft.addColorStop(1, 'rgba(255, 255, 255, 0)')
    g.fillStyle = soft
    g.fillRect(0, 0, 32, 32)
  })
  const motes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xfff0c0, size: 0.013, map: speck, transparent: true, opacity: 0.75, depthWrite: false }))
  const moteSpots = Array.from({ length: 90 }, () => [Math.random() * beamLength, Math.random() * 6.28, Math.sqrt(Math.random()) * 0.45, Math.random() * 9])
  motes.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(270), 3))
  motes.frustumCulled = false
  add(motes)
  const side = new THREE.Vector3().crossVectors(SUN, new THREE.Vector3(0, 1, 0)).normalize()
  const up = new THREE.Vector3().crossVectors(side, SUN)
  updates.push((dt, t) => {
    const p = motes.geometry.attributes.position
    moteSpots.forEach(([along, angle, r, phase], i) => {
      const a = angle + t * 0.07
      const s = Math.cos(a) * r + Math.sin(t * 0.3 + phase) * 0.05
      const u = Math.sin(a) * r + Math.sin(t * 0.21 + phase * 2) * 0.06
      const l = along + Math.sin(t * 0.13 + phase) * 0.1
      p.setXYZ(i, WINDOW.x + SUN.x * l + side.x * s + up.x * u, WINDOW.y + SUN.y * l + side.y * s + up.y * u, WINDOW.z + SUN.z * l + side.z * s + up.z * u)
    })
    p.needsUpdate = true
  })

  // A bare bulb that sways.
  const bulb = group(
    mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.6, 6), toon(COLORS.ink), [0, -0.3, 0]),
    mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.09, 12), toon(COLORS.ink), [0, -0.62, 0]),
    mesh(new THREE.SphereGeometry(0.075, 18, 14).scale(1, 1.15, 1), new THREE.MeshBasicMaterial({ color: 0xffedb0 }), [0, -0.72, 0], [0, 0, 0], { cast: false }),
  )
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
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
  halo.position.y = -0.72
  halo.scale.setScalar(0.62)
  bulb.add(halo)
  bulb.position.set(0.5, height, 0.05)
  add(bulb)
  updates.push((dt, t) => bulb.rotation.set(Math.sin(t * 0.9) * 0.05, 0, Math.sin(t * 1.17) * 0.07))

  // Washington, a washing machine with a big appetite.
  {
    const enamel = toon(0xf3f8ff)
    const swirl = group()
    ;[0xff5f93, 0xffd21f, 0x8c5bd6, 0x7ed957, 0xf47b2a].forEach((color, i) => {
      const a = (i / 5) * Math.PI * 2
      swirl.add(mesh(lumpy(new THREE.IcosahedronGeometry(0.1, 2), 0.03, 14), toon(color), [Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0], [a, a * 2, 0], { cast: false }))
    })
    swirl.position.set(0, 0.42, 0.29)
    swirl.scale.z = 0.4
    const door = group(
      mesh(new THREE.TorusGeometry(0.245, 0.05, 14, 40), chrome, [0.245, 0, 0]),
      mesh(new THREE.CircleGeometry(0.23, 36), new THREE.MeshBasicMaterial({ color: 0xa8e4ff, transparent: true, opacity: 0.22, side: THREE.DoubleSide }), [0.245, 0, 0.01], [0, 0, 0], { cast: false, receive: false }),
      mesh(new THREE.CapsuleGeometry(0.02, 0.1, 4, 10), toon(COLORS.glove), [0.48, 0, 0.05]),
    )
    door.position.set(-0.245, 0.42, 0.375)
    const eyes = [-0.16, 0.16].map((x) => {
      const eye = new GooglyEye(0.115, 0xbfd6ea, { sleepy: 0.34 })
      eye.position.set(x, 0.97, 0.2)
      return eye
    })
    const body = group(
      mesh(box(0.82, 0.9, 0.7, 0.08, 0.008), enamel, [0, 0.47, 0]),
      mesh(new THREE.CircleGeometry(0.24, 36), new THREE.MeshBasicMaterial({ color: 0x17324d }), [0, 0.42, 0.356], [0, 0, 0], { cast: false }),
      swirl, door, ...eyes,
      mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 16), toon(COLORS.pink), [0.27, 0.8, 0.36], [Math.PI / 2, 0, 0]),
      mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 16), toon(COLORS.glove), [0.16, 0.8, 0.36], [Math.PI / 2, 0, 0]),
      mesh(box(0.24, 0.07, 0.03, 0.015), toon(COLORS.teal), [-0.21, 0.8, 0.35]),
    )
    swirl.position.z = 0.37
    const home = new THREE.Vector3(1.85, 0, -1.78)
    body.position.copy(home)
    body.rotation.y = -0.22
    add(body)
    const squash = new Spring(1, 200, 8)
    const lid = new Spring(0, 90, 9)
    let hop = 0
    let nextHop = 5
    let burping = 0
    let washing = 0
    pokeables.push({
      who: WASHINGTON, center: home.clone().setY(0.6), radius: 0.55,
      top: 1.2,
      cleans: ['rag'],
      mouth: home.clone().add(new THREE.Vector3(-0.09, 0.42, 0.42)),
      // Swallows the rag and gives it a good spin.
      take(world, seconds) {
        washing = seconds
        squash.speed = 3
        eyes.forEach((eye) => eye.kick(0, 9))
      },
      react(world) {
        squash.speed = -4
        burping = 0.7
        eyes.forEach((eye) => eye.kick(5, 8))
        world.particles.bubbles(home.clone().add(new THREE.Vector3(-0.1, 0.45, 0.5)), 34, 1.6)
        world.sound.burp()
      },
    })
    updates.push((dt, t, world) => {
      swirl.rotation.z -= dt * (washing > 0 ? 24 : 5)
      if (washing > 0) {
        washing -= dt
        if (Math.random() < dt * 26) world.particles.bubbles(home.clone().add(new THREE.Vector3(-0.1, 0.62, 0.45)), 1, 0.7)
      }
      nextHop -= dt
      if (nextHop < 0) {
        nextHop = 6 + Math.random() * 6
        hop = 1
        world.sound.thud(0.25)
      }
      hop = Math.max(0, hop - dt * 2.4)
      burping = Math.max(0, burping - dt)
      lid.target = burping > 0 ? -1.5 : 0
      door.rotation.y = lid.update(dt)
      const tall = squash.update(dt)
      const shake = world.calm ? 0 : washing > 0 ? 7 : 1
      body.scale.set(1 + (1 - tall) * 0.5, tall, 1 + (1 - tall) * 0.5)
      body.position.set(home.x + Math.sin(t * 41) * 0.003 * shake, Math.abs(Math.sin(hop * Math.PI * 2)) * hop * 0.07 * Math.min(1, shake), home.z)
      body.rotation.z = Math.sin(t * 37) * 0.004 * shake
      eyes.forEach((eye) => {
        eye.sleepy = burping > 0 || washing > 0 ? 0 : 0.34
        eye.update(dt, world.lookAt)
      })
    })
  }

  // The lost sock, who hides when you look.
  {
    const weave = painting(256, 128, (g) => {
      g.fillStyle = '#d99a45'
      g.fillRect(0, 0, 256, 128)
      for (let i = 0; i < 32; i++) {
        g.fillStyle = (i + Math.floor(i / 8)) % 2 ? '#f0b862' : '#c07f30'
        g.beginPath()
        g.roundRect((i % 8) * 32 + 2, Math.floor(i / 8) * 32 + 4, 28, 24, 8)
        g.fill()
      }
    })
    weave.wrapS = THREE.RepeatWrapping
    weave.repeat.set(3, 1)
    const home = new THREE.Vector3(-1.75, 0, -1.72)
    const basket = group(
      mesh(new THREE.CylinderGeometry(0.36, 0.29, 0.5, 28, 1, true), toon(0xffffff, { map: weave, side: THREE.DoubleSide }), [0, 0.26, 0]),
      mesh(new THREE.TorusGeometry(0.36, 0.035, 10, 32), toon(0xf0b862), [0, 0.51, 0], [Math.PI / 2, 0, 0]),
    )
    ;[[0xff5f93, -0.14, 0.1], [0x8c5bd6, 0.15, 0.09], [0x7ed957, -0.05, -0.16], [0xfff3d6, 0.16, -0.12]].forEach(([color, x, z], i) =>
      basket.add(mesh(lumpy(new THREE.IcosahedronGeometry(0.17, 3), 0.035, 13), toon(color), [x, 0.45, z], [i, i * 2, 0])))
    basket.position.copy(home)
    add(basket)

    const stripes = painting(16, 128, (g) => {
      for (let i = 0; i < 8; i++) {
        g.fillStyle = i % 2 ? '#ffffff' : '#ff3b5c'
        g.fillRect(0, i * 16, 16, 16)
      }
    })
    const eyes = [-0.055, 0.055].map((x) => {
      const eye = new GooglyEye(0.058, 0xff3b5c)
      eye.position.set(x, 0.44, 0.075)
      return eye
    })
    const sock = group(
      mesh(new THREE.CapsuleGeometry(0.085, 0.36, 8, 20), toon(0xffffff, { map: stripes }), [0, 0.22, 0]),
      mesh(new THREE.SphereGeometry(0.09, 18, 14).scale(1, 0.75, 1.35), toon(0xff3b5c), [0, 0.36, 0.09]),
      ...eyes,
    )
    sock.position.copy(home)
    add(sock)
    const peek = new Spring(0, 120, 11)
    const toSock = new THREE.Vector3()
    let shy = 2
    pokeables.push({
      who: SOCK, center: home.clone().setY(0.62), radius: 0.4,
      react(world) {
        shy = 2.4
        peek.speed = 5
        world.sound.squeak(9)
      },
    })
    updates.push((dt, t, world) => {
      toSock.copy(home).setY(0.8).sub(world.camera.position).normalize()
      const watched = toSock.dot(world.gaze) > 0.93
      shy = watched ? Math.min(3, shy + dt * 2.4) : Math.max(0, shy - dt)
      peek.target = shy > 1.4 ? 0 : 1
      const out = peek.update(dt)
      sock.position.y = mix(0.02, 0.42, out)
      sock.rotation.z = Math.sin(t * 2.2) * 0.14 * out
      sock.rotation.y = Math.atan2(world.camera.position.x - home.x, world.camera.position.z - home.z)
      eyes.forEach((eye) => eye.update(dt, world.lookAt))
    })
  }

  // A clothesline of underthings.
  {
    const a = new THREE.Vector3(left + 0.05, 2.42, 0.95)
    const b = new THREE.Vector3(right - 0.05, 2.5, 0.55)
    const sag = a.clone().lerp(b, 0.5).setY(2.18)
    const line = new THREE.QuadraticBezierCurve3(a, sag, b)
    add(mesh(new THREE.TubeGeometry(line, 40, 0.009, 6), toon(COLORS.cream)))
    const pants = new THREE.Shape()
    pants.moveTo(-0.17, 0)
    pants.lineTo(0.17, 0)
    pants.quadraticCurveTo(0.19, -0.14, 0.22, -0.27)
    pants.lineTo(0.03, -0.28)
    pants.lineTo(0, -0.17)
    pants.lineTo(-0.03, -0.28)
    pants.lineTo(-0.22, -0.27)
    pants.quadraticCurveTo(-0.19, -0.14, -0.17, 0)
    const sockShape = new THREE.Shape()
    sockShape.moveTo(-0.05, 0)
    sockShape.lineTo(0.05, 0)
    sockShape.lineTo(0.05, -0.17)
    sockShape.quadraticCurveTo(0.17, -0.19, 0.17, -0.25)
    sockShape.quadraticCurveTo(0.16, -0.3, 0.02, -0.3)
    sockShape.quadraticCurveTo(-0.06, -0.29, -0.05, 0)
    const puffy = { depth: 0.012, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 3 }
    const hang = (shape, color, at, extra) => {
      const thing = group(mesh(new THREE.ExtrudeGeometry(shape, puffy), toon(color)), ...(extra ?? []))
      thing.position.copy(line.getPoint(at))
      thing.rotation.y = 0.07
      for (const x of [-0.045, 0.045]) thing.add(mesh(box(0.018, 0.07, 0.03, 0.006), toon(COLORS.glove), [x, 0.01, 0]))
      add(thing)
      updates.push((dt, t) => (thing.rotation.x = Math.sin(t * 1.3 + at * 9) * 0.09))
    }
    const heart = new THREE.Shape()
    heart.moveTo(0, -0.03)
    heart.bezierCurveTo(-0.055, 0.01, -0.03, 0.045, 0, 0.02)
    heart.bezierCurveTo(0.03, 0.045, 0.055, 0.01, 0, -0.03)
    const hearts = [[-0.1, -0.08], [0.09, -0.07], [-0.13, -0.2], [0.13, -0.19]].flatMap(([x, y]) =>
      [-0.0115, 0.0235].map((z) => mesh(new THREE.ShapeGeometry(heart), new THREE.MeshBasicMaterial({ color: COLORS.pink, side: THREE.DoubleSide }), [x, y, z], [0, 0, 0], { cast: false })))
    hang(sockShape, 0x8c5bd6, 0.14)
    hang(pants, 0xffffff, 0.31, hearts)
    hang(sockShape, 0x7ed957, 0.46)
    hang(pants, COLORS.glove, 0.7)
    hang(sockShape, 0xff3b5c, 0.86)
  }

  // Cleaner's poster. Of course he sent one.
  {
    const poster = group(
      mesh(box(0.7, 0.98, 0.03, 0.012), toon(COLORS.glove)),
      mesh(new THREE.PlaneGeometry(0.63, 0.89), toon(0xffffff, { map: posterArt(), grain: 0.05, rim: 0 }), [0, 0, 0.017], [0, 0, 0], { cast: false }),
    )
    poster.position.set(-1.62, 1.73, back + 0.03)
    poster.rotation.z = 0.07
    add(poster)
    const swing = new Spring(0.07, 60, 3)
    swing.target = 0.07
    pokeables.push({
      who: POSTER, center: poster.position.clone(), radius: 0.45,
      react(world) {
        swing.speed = 2.4
        world.sound.thud(0.2)
      },
    })
    updates.push((dt) => (poster.rotation.z = swing.update(dt)))
  }

  // Shelf with a professional duck, a mug and a plant.
  {
    add(mesh(box(1, 0.06, 0.28, 0.025, 0.006), toon(COLORS.wood), [1.75, 1.55, back + 0.15]))
    for (const x of [1.4, 2.1]) add(mesh(box(0.05, 0.16, 0.2, 0.02), toon(COLORS.woodDark), [x, 1.46, back + 0.11]))
    const yellow = toon(0xffe03a)
    const duck = group(
      mesh(new THREE.SphereGeometry(0.095, 22, 16).scale(1, 0.78, 1.25), yellow, [0, 0.075, 0]),
      mesh(new THREE.SphereGeometry(0.066, 20, 16), yellow, [0, 0.175, 0.055]),
      mesh(new THREE.SphereGeometry(0.03, 14, 10).scale(1.2, 0.45, 1.2), toon(COLORS.wood), [0, 0.165, 0.12]),
      mesh(new THREE.SphereGeometry(0.011, 8, 8), toon(COLORS.ink), [-0.03, 0.195, 0.108]),
      mesh(new THREE.SphereGeometry(0.011, 8, 8), toon(COLORS.ink), [0.03, 0.195, 0.108]),
      mesh(box(0.1, 0.035, 0.012, 0.006), toon(0xff3b5c), [0, 0.118, 0.105]),
    )
    duck.position.set(1.55, 1.58, back + 0.15)
    duck.rotation.y = 0.2
    add(duck)
    const squash = new Spring(1, 260, 7)
    pokeables.push({
      who: DUCK, center: duck.position.clone().setY(1.68), radius: 0.17,
      react(world) {
        squash.speed = -7
        world.sound.quack()
      },
    })
    updates.push((dt) => {
      const tall = clamp(squash.update(dt), 0.4, 1.5)
      duck.scale.set(1 + (1 - tall) * 0.6, tall, 1 + (1 - tall) * 0.6)
    })
    add(group(
      mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.11, 18), toon(COLORS.teal), [1.83, 1.635, back + 0.14]),
      mesh(new THREE.TorusGeometry(0.033, 0.011, 8, 16), toon(COLORS.teal), [1.895, 1.635, back + 0.14]),
    ))
    const leaf = toon(0x4fbf4a)
    const plant = group(mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.12, 14), toon(0xe0623a), [0, 0.06, 0]))
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2
      plant.add(mesh(new THREE.SphereGeometry(0.05, 12, 8).scale(0.55, 1.9, 0.25), leaf, [Math.cos(a) * 0.05, 0.2, Math.sin(a) * 0.05], [Math.sin(a) * 0.6, -a, -Math.cos(a) * 0.6]))
    }
    plant.position.set(2.08, 1.58, back + 0.15)
    add(plant)
    updates.push((dt, t) => (plant.rotation.z = Math.sin(t * 1.1) * 0.04))
  }

  // Door, pipes and a stack of soap boxes.
  const door = add(group(
    mesh(box(1, 2.1, 0.08, 0.05, 0.012), toon(0x8c5bd6), [0, 1.05, 0]),
    mesh(box(0.7, 0.7, 0.05, 0.05, 0.008), toon(0x7446bd), [0, 1.5, -0.04]),
    mesh(box(0.7, 0.75, 0.05, 0.05, 0.008), toon(0x7446bd), [0, 0.6, -0.04]),
    mesh(new THREE.SphereGeometry(0.055, 18, 14), toon(COLORS.glove), [0.38, 1.02, -0.09]),
  ))
  door.position.set(-0.9, 0, front - 0.03)
  const pipe = toon(0xe0623a)
  add(mesh(new THREE.CylinderGeometry(0.055, 0.055, width, 16), pipe, [0, 2.6, back + 0.16], [0, 0, Math.PI / 2]))
  for (const x of [-2.2, -0.2, 2.3]) add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 16), pipe, [x, 2.6, back + 0.16], [0, 0, Math.PI / 2]))
  add(mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.75, 16), pipe, [2.45, 1.8, back + 0.16]))
  const soap = painting(256, 256, (g) => {
    g.fillStyle = '#ff5f93'
    g.fillRect(0, 0, 256, 256)
    g.fillStyle = '#ffd21f'
    g.beginPath()
    g.ellipse(128, 128, 112, 66, -0.12, 0, 7)
    g.fill()
    g.fillStyle = '#2b1745'
    g.font = '400 58px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.textAlign = 'center'
    g.fillText('SOAP-ISH', 128, 146, 200)
  })
  const boxes = [[2.3, 0.2, 0.9, 0.1], [2.32, 0.6, 0.92, -0.16], [2.28, 0.2, 1.42, -0.3]]
  for (const [x, y, z, turn] of boxes) add(mesh(new THREE.BoxGeometry(0.42, 0.4, 0.42), toon(0xffffff, { map: soap }), [x, y, z], [0, turn, 0]))

  return {
    pokeables,
    bounds: { minX: left + 0.05, maxX: right - 0.05, minZ: back + 0.05, maxZ: front - 0.08 },
    colliders: [
      { minX: 1.42, maxX: 2.3, minZ: -2.25, maxZ: -1.38 },
      { minX: -2.1, maxX: -1.4, minZ: -2.1, maxZ: -1.38 },
      { minX: 2.05, maxX: 2.7, minZ: 0.66, maxZ: 1.66 },
    ],
    update: (dt, t, world) => updates.forEach((update) => update(dt, t, world)),
  }
}
