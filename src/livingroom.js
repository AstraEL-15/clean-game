// Ms. Germaphobe's living room, and everyone who is stuck in it with her. Everything is wrapped in something.
import * as THREE from 'three'
import { COLORS, GooglyEye, Spring, box, clamp, ease, group, lumpy, mesh, painting, toon } from './look.js'
import { GRANDPA, LIVING_ROOM, PLANTHONY, PUMP, SHOES, SOFIA } from './jobs.js'
import { glowing, repeat, sunlight, tiles, townView, wallWithHole } from './walls.js'

const { minX, maxX, minZ, maxZ, height } = LIVING_ROOM.bounds
const WINDOW = new THREE.Vector3(maxX, 1.78, 1.05)
const SUN = new THREE.Vector3(-2.7, -1.12, -1.35).normalize()
const LOUD = '"Darumadrop One", "Comic Sans MS", sans-serif'

// Bubble wrap, on the walls, from the floor up. Popping it is not allowed.
function bubbleWrap() {
  const texture = painting(512, 512, (g) => {
    g.fillStyle = '#cbb2ff'
    g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 64; i++) {
      const row = Math.floor(i / 8)
      const x = (i % 8) * 64 + (row % 2 ? 48 : 16)
      const y = row * 64 + 32
      const dome = g.createRadialGradient(x - 8, y - 9, 2, x, y, 27)
      dome.addColorStop(0, '#f3eaff')
      dome.addColorStop(0.55, '#d6c2ff')
      dome.addColorStop(1, '#b497f2')
      for (const wrap of [0, -512]) { // so nothing is cut off at the seam
        g.save()
        g.translate(wrap, 0)
        g.fillStyle = dome
        g.beginPath()
        g.arc(x, y, 26, 0, 7)
        g.fill()
        g.fillStyle = 'rgba(255, 255, 255, .85)'
        g.beginPath()
        g.ellipse(x - 9, y - 11, 7, 4, -0.7, 0, 7)
        g.fill()
        g.restore()
      }
    }
  })
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}

// Clear plastic you can only see by its shine.
const plastic = () => new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main() { vec4 at = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -at.xyz; vP = position; gl_Position = projectionMatrix * at; }',
  fragmentShader: /* glsl */ `
    varying vec3 vN; varying vec3 vV; varying vec3 vP;
    void main() {
      vec3 n = normalize(vN), v = normalize(vV);
      float rim = pow(1. - abs(dot(n, v)), 2.2);
      float crinkle = sin(vP.x * 23. + sin(vP.y * 17. + vP.z * 9.) * 2.4) * sin(vP.y * 19. + sin(vP.x * 13.) * 2.);
      float shine = smoothstep(.82, .97, crinkle * .5 + .5 + dot(n, normalize(vec3(.3, .7, .5))) * .16);
      gl_FragColor = vec4(vec3(1.), clamp(rim * .5 + shine * .42 + .05, 0., .8));
      #include <colorspace_fragment>
    }`,
})

function portrait() {
  return painting(384, 480, (g, w, h) => {
    const back = g.createRadialGradient(w / 2, h * 0.42, 30, w / 2, h / 2, 330)
    back.addColorStop(0, '#5c8f7f')
    back.addColorStop(1, '#1f3b3f')
    g.fillStyle = back
    g.fillRect(0, 0, w, h)
    g.lineCap = g.lineJoin = 'round'
    // A distinguished bar of soap, worn smooth by a long life.
    g.fillStyle = '#6a4b9c'
    g.beginPath()
    g.ellipse(w / 2, h + 26, 176, 130, 0, 0, 7)
    g.fill()
    g.fillStyle = '#ffe3b0'
    g.beginPath()
    g.roundRect(84, 116, 216, 236, 84)
    g.fill()
    g.fillStyle = 'rgba(255, 255, 255, .6)'
    g.beginPath()
    g.roundRect(108, 134, 92, 20, 10)
    g.fill()
    g.fillStyle = '#f0c98c'
    g.font = `400 34px ${LOUD}`
    g.textAlign = 'center'
    g.fillText('SOAP', w / 2, 186)
    for (const x of [148, 236]) {
      g.fillStyle = '#ffffff'
      g.beginPath()
      g.arc(x, 226, 25, 0, 7)
      g.fill()
      g.fillStyle = '#1a0d2b'
      g.beginPath()
      g.arc(x + 4, 230, 10, 0, 7)
      g.fill()
    }
    g.strokeStyle = '#ffd21f' // the monocle, and its chain
    g.lineWidth = 8
    g.beginPath()
    g.arc(236, 226, 35, 0, 7)
    g.moveTo(268, 244)
    g.quadraticCurveTo(312, 320, 262, 398)
    g.stroke()
    g.strokeStyle = '#fffaf0' // eyebrows and a mustache made of lather
    g.lineWidth = 15
    g.beginPath()
    g.moveTo(120, 186)
    g.quadraticCurveTo(146, 168, 172, 188)
    g.moveTo(212, 182)
    g.quadraticCurveTo(240, 160, 268, 180)
    g.stroke()
    g.fillStyle = '#fffaf0'
    for (const [x, y, r] of [[192, 276, 20], [162, 282, 21], [222, 282, 21], [132, 278, 17], [252, 278, 17], [108, 264, 12], [276, 264, 12]]) {
      g.beginPath()
      g.arc(x, y, r, 0, 7)
      g.fill()
    }
    g.strokeStyle = '#8f5c3a'
    g.lineWidth = 7
    g.beginPath()
    g.moveTo(170, 316)
    g.quadraticCurveTo(192, 326, 214, 316)
    g.stroke()
    g.fillStyle = '#ff5f93' // bow tie
    g.beginPath()
    g.moveTo(192, 376)
    g.lineTo(134, 346)
    g.lineTo(134, 410)
    g.lineTo(192, 380)
    g.lineTo(250, 410)
    g.lineTo(250, 346)
    g.fill()
    g.fillStyle = '#ffd21f'
    g.beginPath()
    g.roundRect(82, 434, 220, 36, 8)
    g.fill()
    g.fillStyle = '#2b1745'
    g.font = `400 25px ${LOUD}`
    g.fillText('He slipped away', w / 2, 460, 200)
  })
}

const sign = (width, high, paper, ink, lines) => painting(width, high, (g) => {
  g.fillStyle = paper
  g.fillRect(0, 0, width, high)
  g.strokeStyle = ink
  g.lineWidth = 8
  g.setLineDash([16, 11]) // stitched by hand, in gloves
  g.strokeRect(16, 16, width - 32, high - 32)
  g.fillStyle = ink
  g.textAlign = 'center'
  lines.forEach(([text, size], i) => {
    g.font = `400 ${size}px ${LOUD}`
    g.fillText(text, width / 2, (high * (i + 1)) / (lines.length + 1) + size * 0.34, width - 60)
  })
})

export function createLivingRoom(scene) {
  const width = maxX - minX
  const depth = maxZ - minZ
  const updates = []
  const pokeables = []
  const nooks = [] // places where something is hidden: { id, words, who, center, radius, open(), from }
  const talkers = [] // [who, set how open the mouth is]
  const add = (...things) => (scene.add(...things), things[0])

  // --- The room itself ---
  const wrap = bubbleWrap()
  const floorTile = tiles(['#ffffff', '#bdf0dd'], '#86d3bb')
  const wall = (w, h = height) => toon(0xffffff, { map: repeat(wrap, w / 1.5, h / 1.5), grain: 0.05, rim: 0 })
  add(mesh(new THREE.BoxGeometry(width + 0.4, 0.2, depth + 0.4), toon(0xffffff, { map: repeat(floorTile, 3.2, 2.9), grain: 0.05, rim: 0 }), [0, -0.1, 0]))
  add(mesh(new THREE.BoxGeometry(width + 0.4, 0.2, depth + 0.4), toon(0xfff3fb, { rim: 0 }), [0, height + 0.1, 0]))
  add(mesh(new THREE.BoxGeometry(width + 0.4, height, 0.2), wall(width), [0, height / 2, minZ - 0.1]))
  add(mesh(new THREE.BoxGeometry(width + 0.4, height, 0.2), wall(width), [0, height / 2, maxZ + 0.1]))
  add(mesh(new THREE.BoxGeometry(0.2, height, depth), wall(depth), [minX - 0.1, height / 2, 0]))
  add(mesh(wallWithHole(depth, height, WINDOW.z, WINDOW.y), toon(0xffffff, { map: repeat(wrap, 1 / 1.5, 1 / 1.5), grain: 0.05, rim: 0 }), [maxX + 0.2, 0, 0], [0, -Math.PI / 2, 0]))
  const rail = toon(COLORS.pink, { rim: 0.5 })
  const board = toon(0xffffff, { rim: 0.4 })
  for (const [w, [x, z], turn] of [[width, [0, minZ + 0.02], 0], [width, [0, maxZ - 0.02], 0], [depth, [maxX - 0.02, 0], Math.PI / 2], [depth, [minX + 0.02, 0], Math.PI / 2]]) {
    add(mesh(box(w, 0.2, 0.07, 0.03, 0.003), board, [x, 0.1, z], [0, turn, 0]))
    add(mesh(box(w, 0.07, 0.1, 0.034, 0.004), rail, [x, 0.22, z], [0, turn, 0]))
    add(mesh(box(w, 0.1, 0.12, 0.045, 0.004), rail, [x, height - 0.05, z], [0, turn, 0]))
  }
  for (const x of [minX, maxX]) for (const z of [minZ, maxZ]) add(mesh(new THREE.CylinderGeometry(0.08, 0.08, height, 16), toon(0xe3d3ff, { rim: 0.5 }), [x, height / 2, z]))

  // The window has five locks. The town is out there, and it's full of outside.
  const frame = toon(0xffffff, { rim: 0.5 })
  add(mesh(new THREE.TorusGeometry(0.54, 0.075, 14, 48), frame, [maxX - 0.02, WINDOW.y, WINDOW.z], [0, Math.PI / 2, 0]))
  add(mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: townView() }), [maxX + 1.5, WINDOW.y + 0.1, WINDOW.z], [0, -Math.PI / 2, 0], { cast: false, receive: false }))
  const gold = toon(0xffc21a, { rim: 0.8 })
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.52
    const lock = group(
      mesh(box(0.1, 0.085, 0.045, 0.018), gold, [0, -0.04, 0]),
      mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 18, Math.PI), toon(COLORS.chrome, { rim: 0.7 }), [0, 0, 0]),
      mesh(new THREE.CircleGeometry(0.012, 12), new THREE.MeshBasicMaterial({ color: COLORS.ink }), [0, -0.036, 0.0235], [0, 0, 0], { cast: false }),
    )
    lock.position.set(maxX - 0.11, WINDOW.y + Math.sin(a) * 0.55, WINDOW.z - Math.cos(a) * 0.55)
    lock.rotation.y = -Math.PI / 2
    add(lock)
    updates.push((dt, t) => (lock.rotation.x = Math.sin(t * 1.4 + i * 1.7) * 0.07))
  }

  const daylight = sunlight({ from: WINDOW, toward: SUN, length: 3.4 })
  add(...daylight.parts)
  updates.push((dt, t) => daylight.update(t))
  add(new THREE.HemisphereLight(0xf2ecff, 0xffb7c9, 2.2))
  const glow = new THREE.PointLight(0xffd9f0, 3.4, 8, 1.6)
  glow.position.set(-0.4, 2.2, 0.4)
  add(glow)

  // A lamp with its own shower cap.
  const lamp = group(
    mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.5, 6), toon(0xffffff), [0, -0.25, 0]),
    mesh(new THREE.SphereGeometry(0.13, 24, 18), new THREE.MeshBasicMaterial({ color: 0xfff6dc }), [0, -0.6, 0], [0, 0, 0], { cast: false }),
    mesh(new THREE.SphereGeometry(0.17, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x8fe3cf, { rim: 0.6 }), [0, -0.59, 0]),
    mesh(lumpy(new THREE.TorusGeometry(0.17, 0.022, 8, 34).rotateX(Math.PI / 2), 0.007, 40), toon(0xffffff), [0, -0.59, 0]),
  )
  const halo = glowing()
  halo.position.y = -0.64
  halo.scale.setScalar(0.7)
  lamp.add(halo)
  lamp.position.set(-0.4, height, 0.4)
  add(lamp)
  updates.push((dt, t) => lamp.rotation.set(Math.sin(t * 0.8) * 0.04, 0, Math.sin(t * 1.05) * 0.05))

  const hang = (texture, w, h, [x, y, z], [tilt, turn] = [0, 0], edge = 0xffffff) => {
    const picture = group(
      mesh(box(w + 0.09, h + 0.09, 0.05, 0.022, 0.003), toon(edge, { rim: 0.5 })),
      mesh(new THREE.PlaneGeometry(w, h), toon(0xffffff, { map: texture, grain: 0.05, rim: 0 }), [0, 0, 0.0265], [0, 0, 0], { cast: false }),
    )
    picture.position.set(x, y, z)
    picture.rotation.set(0, turn, tilt)
    return add(picture)
  }
  hang(sign(512, 330, '#fff6fb', '#e0528a', [['HOME', 78], ['SWEET', 78], ['STERILE HOME', 62]]), 0.7, 0.45, [0.72, 1.98, minZ + 0.04], [-0.05, 0], 0x8fe3cf)
  hang(sign(420, 420, '#ffd21f', '#2b1745', [['CAUTION', 74], ['FLOOR', 112]]), 0.5, 0.5, [minX + 0.04, 1.75, 0.62], [0.06, Math.PI / 2], 0x2b1745)

  // Every soap in town, on a shelf. In order of trust.
  {
    add(mesh(box(1.5, 0.055, 0.24, 0.024, 0.004), toon(0xffffff, { rim: 0.4 }), [2.05, 2.02, minZ + 0.14]))
    const colors = [0xff5f93, 0x37b6ff, 0xffd21f, 0x7ed957, 0x8c5bd6, 0xff8c33, 0x22a39f]
    for (let i = 0; i < 9; i++) {
      const tall = 0.13 + 0.075 * Math.abs(Math.sin(i * 2.7))
      const fat = 0.04 + 0.016 * Math.abs(Math.cos(i * 1.9))
      const soap = toon(colors[i % 7], { rim: 0.7 })
      const bottle = group(
        mesh(new THREE.CylinderGeometry(fat, fat * 1.08, tall, 18), soap, [0, tall / 2, 0]),
        mesh(new THREE.SphereGeometry(fat, 18, 8, 0, 6.3, 0, 1.6).scale(1, 0.55, 1), soap, [0, tall, 0]),
        mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 10), board, [0, tall + fat * 0.55 + 0.018, 0]),
        mesh(box(0.06, 0.016, 0.022, 0.007), board, [0.014, tall + fat * 0.55 + 0.046, 0]),
      )
      bottle.position.set(1.43 + i * 0.155, 2.047, minZ + 0.13 + Math.sin(i * 5) * 0.02)
      bottle.rotation.y = Math.sin(i * 3.3) * 0.8
      add(bottle)
    }
  }

  // --- Sofia, a sofa who has never been sat on ---
  {
    const cloth = painting(256, 256, (g) => {
      g.fillStyle = '#ff8a5c'
      g.fillRect(0, 0, 256, 256)
      for (const [x, y, r] of [[60, 60, 24], [190, 90, 18], [110, 190, 22], [226, 214, 15], [24, 156, 14]]) {
        for (let i = 0; i < 6; i++) {
          g.fillStyle = '#ffe6c7'
          g.beginPath()
          g.arc(x + Math.cos(i * 1.047) * r * 0.62, y + Math.sin(i * 1.047) * r * 0.62, r * 0.44, 0, 7)
          g.fill()
        }
        g.fillStyle = '#ff4f7d'
        g.beginPath()
        g.arc(x, y, r * 0.38, 0, 7)
        g.fill()
      }
    })
    cloth.wrapS = cloth.wrapT = THREE.RepeatWrapping
    const fabric = (x, y) => toon(0xffffff, { map: repeat(cloth, x, y), rim: 0.35, grain: 0.12 })
    const sheet = plastic()
    const wrapped = (geometry, material, at, turn = [0, 0, 0]) => {
      const cover = mesh(geometry, sheet, [0, 0, 0], [0, 0, 0], { cast: false, receive: false })
      cover.scale.set(1.012, 1.03, 1.035)
      cover.renderOrder = 1
      const part = mesh(geometry, material, at, turn)
      part.add(cover)
      return part
    }
    const cushion = () => wrapped(box(0.84, 0.17, 0.62, 0.075, 0.008), fabric(2.2, 1), [0, 0, 0.31])
    const flaps = [-0.43, 0.43].map((x) => {
      const flap = group(cushion())
      flap.position.set(x, 0.395, -0.24)
      return flap
    })
    const eyes = [-0.27, 0.27].map((x) => {
      const eye = new GooglyEye(0.13, 0xff8a5c)
      eye.position.set(x, 0.98, -0.2)
      eye.rotation.x = -0.08
      return eye
    })
    const mouth = group(
      mesh(new THREE.CircleGeometry(0.1, 28, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: 0x7a1240 }), [0, 0, 0], [0, 0, 0], { cast: false }),
      mesh(new THREE.TorusGeometry(0.1, 0.014, 8, 26, Math.PI).rotateZ(Math.PI), toon(0xd8345f), [0, 0, 0], [0, 0, 0], { cast: false }),
      mesh(new THREE.CapsuleGeometry(0.012, 0.18, 4, 8).rotateZ(Math.PI / 2), toon(0xd8345f), [0, 0, 0], [0, 0, 0], { cast: false }),
    )
    mouth.position.set(0, 0.76, -0.155)
    const sofa = group(
      wrapped(box(2.1, 0.26, 0.86, 0.07, 0.008), fabric(5, 0.7), [0, 0.21, 0]),
      wrapped(box(2, 0.66, 0.28, 0.12, 0.01), fabric(4.4, 1.5), [0, 0.69, -0.31]),
      ...[-1, 1].map((side) => wrapped(box(0.24, 0.56, 0.88, 0.11, 0.008), fabric(0.6, 1.2), [side * 0.99, 0.36, 0])),
      ...[-1, 1].flatMap((x) => [-1, 1].map((z) => mesh(new THREE.CylinderGeometry(0.045, 0.03, 0.09, 14), gold, [x * 0.92, 0.045, z * 0.33]))),
      ...flaps, ...eyes, mouth,
    )
    sofa.position.set(-1, 0, minZ + 0.46)
    add(sofa)
    const squash = new Spring(1, 210, 8)
    const lift = new Spring(0, 120, 8)
    let lifted = 0
    let talking = 0
    talkers.push([SOFIA, (open) => (talking = open)])
    pokeables.push({
      who: SOFIA, center: new THREE.Vector3(-1, 0.72, minZ + 0.42), radius: 0.62,
      react(world) {
        squash.speed = -3
        eyes.forEach((eye) => eye.kick(4 - Math.random() * 8, 7))
        world.sound.squeak(9)
        world.sound.giggle(300)
      },
    })
    nooks.push({
      id: 'under Sofia', who: SOFIA, words: 'look under the cushion',
      center: new THREE.Vector3(-0.57, 0.46, minZ + 0.6), radius: 0.4,
      from: new THREE.Vector3(-0.57, 0.52, minZ + 0.62),
      open: () => (lifted = 1.6),
      // There's a lump in it, and it fidgets.
      restless: (on) => (flaps[1].userData.lump = on),
    })
    updates.push((dt, t, world) => {
      const tall = clamp(squash.update(dt), 0.7, 1.3)
      sofa.scale.set(1 + (1 - tall) * 0.3, tall, 1 + (1 - tall) * 0.3)
      lifted = Math.max(0, lifted - dt)
      lift.target = lifted > 0 ? 0.85 : 0
      const fidget = flaps[1].userData.lump && !world.calm ? Math.max(0, Math.sin(t * 1.1) - 0.86) * 0.9 * Math.abs(Math.sin(t * 13)) : 0
      flaps[1].rotation.x = -Math.max(0, lift.update(dt)) - fidget
      mouth.scale.set(1, 0.3 + talking * 1.1, 1)
      eyes.forEach((eye) => eye.update(dt, world.lookAt))
    })
  }

  // --- Grandpa. He slipped away. ---
  {
    const picture = hang(portrait(), 0.62, 0.775, [-1, 1.98, minZ + 0.05], [0.09, 0], 0xffc21a)
    const swing = new Spring(0.09, 45, 2.6)
    swing.target = 0.09
    pokeables.push({
      who: GRANDPA, center: picture.position.clone(), radius: 0.4,
      react(world) {
        swing.speed = 2.6
        world.sound.thud(0.2)
      },
    })
    nooks.push({
      id: 'behind Grandpa', who: GRANDPA, words: 'look behind Grandpa',
      center: picture.position.clone(), radius: 0.42, from: picture.position.clone().add(new THREE.Vector3(0, -0.3, 0.1)),
      open: () => (swing.speed = 9),
      restless(on) { swing.target = on ? 0.09 : 0 }, // hangs straight once there's nothing left to hide
    })
    updates.push((dt) => (picture.rotation.z = clamp(swing.update(dt), -1, 1)))
  }

  // --- Pump-ernickel, a very large bottle of hand gel ---
  {
    const gel = toon(0x3fb4ff, { rim: 0.9, grain: 0.05, transparent: true, opacity: 0.86 })
    const white = toon(0xffffff, { rim: 0.5 })
    const label = painting(512, 160, (g) => {
      g.fillStyle = '#ffffff'
      g.fillRect(0, 0, 512, 160)
      g.fillStyle = '#ff5f93'
      g.textAlign = 'center'
      g.font = `400 84px ${LOUD}`
      g.fillText('KILLS 99%', 256, 82)
      g.fillStyle = '#2b1745'
      g.font = `400 38px ${LOUD}`
      g.fillText('of small talk', 256, 132)
    })
    const eyes = [-0.1, 0.1].map((x) => {
      const eye = new GooglyEye(0.098, 0x2f9be0)
      eye.position.set(x, 0.61, 0.235)
      return eye
    })
    const mouth = mesh(new THREE.SphereGeometry(0.05, 20, 14).scale(1.2, 1, 0.35), new THREE.MeshBasicMaterial({ color: 0x0b3a63 }), [0, 0.46, 0.288], [0, 0, 0], { cast: false })
    const bubbles = Array.from({ length: 12 }, (_, i) => mesh(new THREE.SphereGeometry(0.014 + (i % 4) * 0.007, 10, 8), new THREE.MeshBasicMaterial({ color: 0xd8f4ff }), [Math.sin(i * 2.4) * 0.19, 0.1 + (i / 12) * 0.6, Math.cos(i * 2.4) * 0.19], [0, 0, 0], { cast: false }))
    const head = group(
      mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 16), white, [0, 0.08, 0]),
      mesh(box(0.15, 0.085, 0.17, 0.035), white, [0, 0.2, 0]),
      mesh(box(0.07, 0.055, 0.3, 0.025), white, [0, 0.2, 0.2]),
      mesh(new THREE.CylinderGeometry(0.021, 0.028, 0.06, 12), white, [0, 0.165, 0.325]),
    )
    head.position.y = 0.9
    const blob = mesh(lumpy(new THREE.SphereGeometry(0.075, 18, 14), 0.008, 40), toon(0xf4fdff, { rim: 0.8 }), [0, 0.97, 0.33], [0, 0, 0], { cast: false })
    const pump = group(
      ...bubbles, // drawn first, so they show through the gel
      mesh(box(0.56, 0.74, 0.56, 0.15, 0.008), gel, [0, 0.38, 0]),
      mesh(new THREE.CylinderGeometry(0.13, 0.2, 0.09, 24), gel, [0, 0.78, 0]),
      mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.1, 28), white, [0, 0.86, 0]),
      mesh(new THREE.PlaneGeometry(0.44, 0.14), toon(0xffffff, { map: label, rim: 0 }), [0, 0.25, 0.284], [0, 0, 0], { cast: false }),
      ...eyes, mouth, head, blob,
    )
    const home = new THREE.Vector3(-2.66, 0, -0.2)
    pump.position.copy(home)
    pump.rotation.y = Math.PI / 2 - 0.12
    add(pump)
    const press = new Spring(0, 190, 8)
    const squash = new Spring(1, 200, 8)
    let washing = 0
    let talking = 0
    talkers.push([PUMP, (open) => (talking = open)])
    const nozzle = home.clone().add(new THREE.Vector3(0.36, 0.86, -0.04))
    pokeables.push({
      who: PUMP, center: home.clone().setY(0.6), radius: 0.44, top: 1.32,
      cleans: ['rag'],
      mouth: nozzle,
      // Two good pumps of gel, right on the rag.
      take(world, seconds) {
        washing = seconds
        press.speed = 14
        eyes.forEach((eye) => eye.kick(0, 9))
      },
      react(world) {
        press.speed = 12
        squash.speed = -3
        eyes.forEach((eye) => eye.kick(5, 8))
        world.particles.bubbles(nozzle, 22, 1.1)
        world.sound.sploort()
      },
    })
    updates.push((dt, t, world) => {
      if (washing > 0) {
        const before = washing
        washing -= dt
        if (before > 0.65 && washing <= 0.65) {
          press.speed = 14
          world.sound.sploort()
        }
        if (Math.random() < dt * 34) world.particles.bubbles(nozzle, 1, 0.6)
      }
      const down = clamp(press.update(dt), 0, 1)
      head.position.y = 0.9 - down * 0.09
      blob.scale.setScalar(Math.max(0.001, down * 1.1))
      const tall = clamp(squash.update(dt), 0.7, 1.3) - down * 0.03
      pump.scale.set(1 + (1 - tall) * 0.5, tall, 1 + (1 - tall) * 0.5)
      mouth.scale.set(1 + down * 0.3, 0.25 + Math.max(talking, down) * 0.9, 1)
      bubbles.forEach((bubble, i) => {
        if (!world.calm) bubble.position.y = 0.1 + ((i / 12 + t * 0.045) % 1) * 0.6
      })
      eyes.forEach((eye) => eye.update(dt, world.lookAt))
    })
  }

  // --- Planthony, a plastic plant with a price tag ---
  {
    const leaf = toon(0x31c46b, { rim: 0.9 })
    const dark = toon(0x1f9c55, { rim: 0.7 })
    const pot = toon(0xffd21f, { rim: 0.5 })
    const eyes = [-0.075, 0.075].map((x) => {
      const eye = new GooglyEye(0.078, 0xffd21f, { sleepy: 0.2 })
      eye.position.set(x, 0.25, 0.185)
      return eye
    })
    const mouth = mesh(new THREE.SphereGeometry(0.03, 16, 12).scale(1.4, 1, 0.4), new THREE.MeshBasicMaterial({ color: 0x6b3a00 }), [0, 0.135, 0.205], [0, 0, 0], { cast: false })
    const leaves = Array.from({ length: 9 }, (_, i) => {
      const a = i * 2.4
      const lean = 0.35 + (i % 3) * 0.3
      const blade = group(
        mesh(new THREE.CapsuleGeometry(0.011, 0.4, 4, 8), dark, [0, 0.2, 0]),
        mesh(lumpy(new THREE.SphereGeometry(0.12, 20, 12).scale(0.9, 1.6, 0.1), 0.006, 20), i % 2 ? leaf : dark, [0, 0.5, 0]),
      )
      blade.rotation.set(Math.cos(a) * lean, 0, -Math.sin(a) * lean)
      blade.position.y = 0.36
      return blade
    })
    const tag = group(
      mesh(new THREE.CapsuleGeometry(0.004, 0.1, 3, 6), toon(0xffffff), [0, 0.06, 0]),
      mesh(box(0.15, 0.09, 0.008, 0.004), toon(0xffffff), [0, -0.03, 0]),
      ...[1, -1].map((side) => mesh(new THREE.PlaneGeometry(0.14, 0.08), toon(0xffffff, { rim: 0, map: sign(256, 146, '#ffffff', '#ff3b5c', [['$4.99', 74]]) }), [0, -0.03, side * 0.0048], [0, side > 0 ? 0 : Math.PI, 0], { cast: false })),
    )
    tag.position.set(0.17, 0.62, 0.17)
    const plant = group(
      mesh(new THREE.CylinderGeometry(0.235, 0.17, 0.36, 28), pot, [0, 0.18, 0]),
      mesh(lumpy(new THREE.TorusGeometry(0.235, 0.032, 10, 34).rotateX(Math.PI / 2), 0.004, 20), pot, [0, 0.36, 0]),
      mesh(lumpy(new THREE.CylinderGeometry(0.215, 0.215, 0.03, 24), 0.008, 40), toon(0x7a4a32), [0, 0.35, 0]),
      ...leaves, ...eyes, mouth, tag,
    )
    const home = new THREE.Vector3(2.68, 0, 2.36)
    plant.position.copy(home)
    plant.rotation.y = -2.36
    add(plant)
    const squash = new Spring(1, 230, 7)
    let rustle = 0
    let talking = 0
    talkers.push([PLANTHONY, (open) => (talking = open)])
    pokeables.push({
      who: PLANTHONY, center: home.clone().setY(0.55), radius: 0.42,
      react(world) {
        squash.speed = -4
        rustle = 1
        eyes.forEach((eye) => eye.kick(5, 8))
        world.sound.boing()
      },
    })
    nooks.push({
      id: 'in Planthony', who: PLANTHONY, words: 'dig in his pot',
      center: home.clone().setY(0.36), radius: 0.3, from: home.clone().add(new THREE.Vector3(-0.14, 0.44, -0.14)),
      open() {
        rustle = 1.8
        squash.speed = -4
      },
      restless() {},
    })
    updates.push((dt, t, world) => {
      rustle = Math.max(0, rustle - dt * 0.9)
      const tall = clamp(squash.update(dt), 0.6, 1.4)
      plant.scale.set(1 + (1 - tall) * 0.5, tall, 1 + (1 - tall) * 0.5)
      leaves.forEach((blade, i) => (blade.rotation.y = world.calm ? 0 : Math.sin(t * 0.9 + i) * 0.05 + Math.sin(t * 31 + i * 2) * 0.14 * rustle))
      tag.rotation.set(Math.sin(t * 1.7) * 0.16, t * 0.35, 0)
      mouth.scale.y = 0.35 + talking * 1.1
      eyes.forEach((eye) => eye.update(dt, world.lookAt))
    })
  }

  // --- Shoe jail. They touched grass. ---
  {
    const bar = toon(0x8b93a8, { rim: 0.7 })
    const slab = toon(0x5d6478, { rim: 0.4 })
    const home = new THREE.Vector3(-2.7, 0, 1.48)
    const cell = group(
      mesh(box(0.72, 0.06, 0.5, 0.02), slab, [0, 0.03, 0]),
      mesh(box(0.72, 0.06, 0.5, 0.02), slab, [0, 0.53, 0]),
      ...[-0.31, -0.155, 0, 0.155, 0.31].map((x) => mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.46, 10), bar, [x, 0.28, 0.22])),
      ...[-1, 1].flatMap((side) => [-0.12, 0.06].map((z) => mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.46, 10), bar, [side * 0.33, 0.28, z]))),
      mesh(box(0.5, 0.17, 0.035, 0.014), toon(0xffffff), [0, 0.65, 0.12], [-0.1, 0, 0]),
      mesh(new THREE.PlaneGeometry(0.47, 0.145), toon(0xffffff, { rim: 0, map: sign(512, 158, '#ffffff', '#e0234f', [['SHOE JAIL', 92]]) }), [0, 0.65, 0.1385], [-0.1, 0, 0], { cast: false }),
    )
    const inmates = [-1, 1].map((side) => {
      const canvas = toon(side > 0 ? 0xff3b5c : 0xe02a4c, { rim: 0.5 })
      const eye = new GooglyEye(0.062, 0xff3b5c)
      eye.position.set(0, 0.155, 0.035)
      const shoe = group(
        mesh(new THREE.SphereGeometry(0.095, 22, 14).scale(0.82, 0.66, 1.45), canvas, [0, 0.07, 0.03]),
        mesh(new THREE.CylinderGeometry(0.056, 0.07, 0.12, 18), canvas, [0, 0.12, -0.05]),
        mesh(box(0.15, 0.035, 0.29, 0.016), toon(0xffffff), [0, 0.02, 0.03]),
        mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.1, 6).rotateZ(Math.PI / 2), toon(0xffffff), [0, 0.125, 0.07]),
        eye,
      )
      shoe.position.set(side * 0.13, 0.06, 0.02)
      shoe.rotation.y = -side * 0.12
      cell.add(shoe)
      return { shoe, eye, side }
    })
    cell.position.copy(home)
    cell.rotation.y = Math.PI / 2
    add(cell)
    let rattle = 0
    let talking = 0
    talkers.push([SHOES, (open) => (talking = open)])
    pokeables.push({
      who: SHOES, center: home.clone().setY(0.32), radius: 0.38,
      react(world) {
        rattle = 1
        inmates.forEach(({ eye }) => eye.kick(4 - Math.random() * 8, 8))
        world.sound.rattle()
        world.sound.thud(0.16)
      },
    })
    updates.push((dt, t, world) => {
      rattle = Math.max(0, rattle - dt * 1.4)
      cell.rotation.z = world.calm ? 0 : Math.sin(t * 47) * 0.02 * rattle
      for (const { shoe, eye, side } of inmates) {
        // They take turns talking, and they pace.
        const mine = Math.sin(t * 2.6) * side > 0 ? talking : 0
        shoe.position.y = 0.06 + (world.calm ? 0 : mine * 0.05 + Math.max(0, Math.sin(t * 2.1 + side) - 0.7) * 0.05)
        shoe.rotation.x = -mine * 0.25
        eye.update(dt, world.lookAt)
      }
    })
  }

  // --- The door you are not supposed to touch ---
  {
    const door = group(
      mesh(box(1, 2.1, 0.08, 0.05, 0.01), toon(0xffffff, { rim: 0.4 }), [0, 1.05, 0]),
      mesh(box(0.7, 0.62, 0.05, 0.05, 0.008), toon(0xffd3e3), [0, 0.55, 0.035]),
      mesh(new THREE.SphereGeometry(0.055, 18, 14), gold, [0.38, 1.02, 0.09]),
      mesh(box(0.62, 0.44, 0.02, 0.009), toon(0xffffff), [0, 1.52, 0.05], [0, 0, 0.05]),
      mesh(new THREE.PlaneGeometry(0.58, 0.4), toon(0xffffff, { rim: 0, map: sign(512, 353, '#ff3b5c', '#ffffff', [['DO NOT', 96], ['TOUCH', 96]]) }), [0, 1.52, 0.0612], [0, 0, 0.05], { cast: false }),
    )
    // A knob in a glove. You can't be too careful.
    for (const lean of [-0.5, 0, 0.5]) door.add(mesh(new THREE.CapsuleGeometry(0.018, 0.05, 4, 10), toon(COLORS.pink, { rim: 0.6 }), [0.38 + Math.sin(lean) * 0.07, 1.02 + Math.cos(lean) * 0.07, 0.1], [0, 0, -lean]))
    door.position.set(0.9, 0, maxZ - 0.03)
    door.rotation.y = Math.PI
    add(door)
    add(mesh(box(0.86, 0.03, 0.5, 0.014, 0.004), toon(0x8fe3cf, { rim: 0.4 }), [0.9, 0.012, maxZ - 0.36]))
  }

  return {
    pokeables,
    nooks,
    talk: (speaker, open) => talkers.forEach(([who, set]) => set(who === speaker ? open : 0)),
    colliders: [
      { minX: -2.12, maxX: 0.12, minZ, maxZ: -1.78 }, // Sofia
      { minX, maxX: -2.36, minZ: -0.5, maxZ: 0.1 }, // Pump-ernickel
      { minX, maxX: -2.44, minZ: 1.12, maxZ: 1.84 }, // the shoe jail
      { minX: 2.42, maxX, minZ: 2.1, maxZ }, // Planthony
    ],
    update: (dt, t, world) => updates.forEach((update) => update(dt, t, world)),
  }
}
