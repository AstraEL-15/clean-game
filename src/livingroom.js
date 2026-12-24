// Ms. Germaphobe's living room, and everyone who is stuck in it with her. Everything is wrapped in something.
import * as THREE from 'three'
import { COLORS, GooglyEye, Spring, box, clamp, ease, group, lumpy, mesh, painting, toon } from './look.js'
import { HER_HOUSE, LIVING_ROOM, SOFIAS_TRIP } from './herhouse.js'
import { createBend, longBox } from './couch.js'
import { GRANDPA, PLANTHONY, PUMP, SHOES, SOFIA } from './jobs.js'
import { LOUD, bubbleWrap, cappedLamp, framed, plastic, sign, soapShelf } from './sterile.js'
import { porthole, repeat, shell, sunbeam, tiles, townView } from './walls.js'

const { minX, maxX, minZ, maxZ, height } = LIVING_ROOM.bounds
export const WINDOW = new THREE.Vector3(maxX, 1.78, 1.05)
export const SUN = new THREE.Vector3(-2.7, -1.12, -1.35).normalize()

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

export function createLivingRoom(root) {
  const updates = []
  const pokeables = []
  const nooks = [] // places where something is hidden: { id, words, who, center, radius, open(), from }
  const dancers = [] // what each of them does on a beat, if there's music
  const talkers = [] // [who, set how open the mouth is]
  const add = (...things) => (root.add(...things), things[0])

  // --- The room itself ---
  add(shell(LIVING_ROOM.bounds, height, {
    house: HER_HOUSE, thin: ['south'], windows: { east: [{ at: WINDOW.z, up: WINDOW.y }] },
    wall: bubbleWrap(), floor: tiles(['#ffffff', '#bdf0dd'], '#86d3bb'), tile: 2,
  }))

  // The window has five locks. The town is out there, and it's full of outside.
  add(porthole([maxX, WINDOW.y, WINDOW.z], -Math.PI / 2, townView()))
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

  const daylight = sunbeam({ from: WINDOW, toward: SUN, length: 3.4 })
  add(...daylight.parts)
  updates.push((dt, t) => daylight.update(t))
  const { lamp, sway } = cappedLamp()
  lamp.position.set(-0.4, height, 0.4)
  add(lamp)
  updates.push((dt, t) => sway(t))

  const hang = (texture, w, h, [x, y, z], [tilt, turn] = [0, 0], edge = 0xffffff) => {
    const picture = framed(texture, w, h, edge)
    picture.position.set(x, y, z)
    picture.rotation.set(0, turn, tilt)
    return add(picture)
  }
  hang(sign(512, 330, '#fff6fb', '#e0528a', [['HOME', 78], ['SWEET', 78], ['STERILE HOME', 62]]), 0.7, 0.45, [0.72, 1.98, minZ + 0.04], [-0.05, 0], 0x8fe3cf)
  hang(sign(420, 420, '#ffd21f', '#2b1745', [['CAUTION', 74], ['FLOOR', 112]]), 0.5, 0.5, [minX + 0.04, 1.75, 0.62], [0.06, Math.PI / 2], 0x2b1745)

  const soaps = soapShelf(9)
  soaps.position.set(2.05, 2.02, minZ)
  add(soaps)

  // --- Sofia, a sofa who has never been sat on ---
  let couch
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
    const long = [
      wrapped(longBox(2.1, 0.26, 0.86, 0.07), fabric(5, 0.7), [0, 0.21, 0]),
      wrapped(longBox(2, 0.66, 0.28, 0.12), fabric(4.4, 1.5), [0, 0.69, -0.31]),
    ]
    const short = [
      ...[-1, 1].map((side) => wrapped(box(0.24, 0.56, 0.88, 0.11, 0.008), fabric(0.6, 1.2), [side * 0.99, 0.36, 0])),
      ...[-1, 1].flatMap((x) => [-1, 1].map((z) => mesh(new THREE.CylinderGeometry(0.045, 0.03, 0.09, 14), gold, [x * 0.92, 0.045, z * 0.33]))),
      ...flaps, ...eyes, mouth,
    ]
    const sofa = group(...long, ...short)
    sofa.position.set(-1, 0, minZ + 0.46)
    add(sofa)
    const squash = new Spring(1, 210, 8)
    const lift = new Spring(0, 120, 8)
    let lifted = 0
    let talking = 0
    let breath = 0
    let ducks = 0
    talkers.push([SOFIA, (open) => (talking = open)])
    const poke = {
      who: SOFIA, center: new THREE.Vector3(-1, 0.72, minZ + 0.42), radius: 0.62,
      react(world) {
        squash.speed = -3
        eyes.forEach((eye) => eye.kick(4 - Math.random() * 8, 7))
        world.sound.squeak(9)
        world.sound.giggle(300)
      },
    }
    pokeables.push(poke)
    const nook = {
      id: 'under Sofia', who: SOFIA, words: 'look under the cushion',
      center: new THREE.Vector3(-0.57, 0.46, minZ + 0.6), radius: 0.4,
      from: new THREE.Vector3(-0.57, 0.52, minZ + 0.62),
      open: () => (lifted = 1.6),
      // There's a lump in it, and it fidgets.
      restless: (on) => (flaps[1].userData.lump = on),
    }
    nooks.push(nook)
    // What it takes to carry her: see sofatrip.js.
    couch = {
      home: [new THREE.Vector3(-1.95, 0, minZ + 0.46), new THREE.Vector3(-0.05, 0, minZ + 0.46)], goals: SOFIAS_TRIP.goals,
      root: sofa, bend: createBend(long, short), react: poke.react,
      squash: (hard) => (squash.speed = hard),
      breathe: (much, low) => ([breath, ducks] = [much, low]),
      // What you can poke, and what's under her cushion, come along.
      moves(root, middle) {
        root.updateMatrixWorld()
        poke.center.set(middle.x, 0.72 + root.position.y, middle.z)
        root.localToWorld(nook.center.set(0.43, 0.46, 0.14))
        root.localToWorld(nook.from.set(0.43, 0.52, 0.16))
      },
    }
    dancers.push(() => (squash.speed = -2.6))
    updates.push((dt, t, world) => {
      const tall = clamp(squash.update(dt), 0.7, 1.3)
      sofa.scale.set(1 + (1 - tall) * 0.3, tall + breath * 0.1 - ducks, 1 + (1 - tall) * 0.3 - breath * 0.24)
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
    dancers.push((beat) => (swing.speed += beat % 2 ? 1.5 : -1.5))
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
    let talking = 0
    talkers.push([PUMP, (open) => (talking = open)])
    const nozzle = home.clone().add(new THREE.Vector3(0.36, 0.86, -0.04))
    pokeables.push({
      who: PUMP, center: home.clone().setY(0.6), radius: 0.44, top: 1.32,
      react(world) {
        press.speed = 12
        squash.speed = -3
        eyes.forEach((eye) => eye.kick(5, 8))
        world.particles.bubbles(nozzle, 22, 1.1)
        world.sound.sploort()
      },
    })
    dancers.push((beat) => {
      squash.speed -= 2
      if (beat % 2) press.speed = 7
    })
    updates.push((dt, t, world) => {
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
    dancers.push(() => {
      squash.speed -= 2.4
      rustle = 0.6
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
    let [up, jump] = [0, 0] // which shoe is dancing, and how far into it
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
    dancers.push((beat) => {
      rattle = 0.5
      jump = 1
      up = beat % 2 ? 1 : -1
    })
    updates.push((dt, t, world) => {
      jump = Math.max(0, jump - dt * 2.6)
      rattle = Math.max(0, rattle - dt * 1.4)
      cell.rotation.z = world.calm ? 0 : Math.sin(t * 47) * 0.02 * rattle
      for (const { shoe, eye, side } of inmates) {
        // They take turns talking, and they pace.
        const mine = Math.sin(t * 2.6) * side > 0 ? talking : 0
        shoe.position.y = 0.06 + (side === up ? Math.sin(jump * Math.PI) * 0.09 : 0) + (world.calm ? 0 : mine * 0.05 + Math.max(0, Math.sin(t * 2.1 + side) - 0.7) * 0.05)
        shoe.rotation.x = -mine * 0.25
        eye.update(dt, world.lookAt)
      }
    })
  }

  add(mesh(box(0.86, 0.03, 0.5, 0.014, 0.004), toon(0x8fe3cf, { rim: 0.4 }), [0.9, 0.012, maxZ - 0.36]))

  return {
    pokeables,
    nooks,
    dancers,
    couch,
    talk: (speaker, open) => talkers.forEach(([who, set]) => set(who === speaker ? open : 0)),
    colliders: [
      { minX: -2.12, maxX: 0.12, minZ, maxZ: -1.78 }, // Sofia
      { minX, maxX: -2.36, minZ: -0.5, maxZ: 0.1 }, // Pump-ernickel
      { minX, maxX: -2.44, minZ: 1.12, maxZ: 1.84 }, // the shoe jail
      { minX, maxX: -2.44, minZ: -1.22, maxZ: -0.5 }, // Vaultaire
      { minX: 2.42, maxX, minZ: 2.1, maxZ }, // Planthony
    ],
    update: (dt, t, world) => updates.forEach((update) => update(dt, t, world)),
  }
}
