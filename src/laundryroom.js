// Ms. Germaphobe's laundry room: a noble marriage, a nervous iron and forty very friendly gloves.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { COLORS, Spring, box, clamp, group, lumpy, mesh, painting, toon } from './look.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { DWAIN, GLOVES, HAZEL, HER_HOUSE, IRONY, LAUNDRY, RINSEWORTH, TUMBELINA } from './herhouse.js'
import { CREASER } from './herlines.js'
import { createRagPile, laurels } from './rags.js'
import { cappedLamp, framed, plastic, sign, soapShelf } from './sterile.js'
import { shell, tiles } from './walls.js'

const { minX, maxX, minZ, maxZ } = LAUNDRY
const { height } = HER_HOUSE

// Blue, with suds drifting up it.
function sudsPaper() {
  const texture = painting(512, 512, (g) => {
    g.fillStyle = '#7fd0f7'
    g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 26; i++) {
      const [x, y, r] = [(i * 197) % 512, (i * 331) % 512, 12 + ((i * 53) % 34)]
      for (const [dx, dy] of [-512, 0, 512].flatMap((across) => [-512, 0, 512].map((down) => [across, down]))) {
        g.fillStyle = 'rgba(255, 255, 255, .3)'
        g.beginPath()
        g.arc(x + dx, y + dy, r, 0, 7)
        g.fill()
        g.strokeStyle = 'rgba(255, 255, 255, .75)'
        g.lineWidth = 3
        g.stroke()
        g.fillStyle = 'rgba(255, 255, 255, .95)'
        g.beginPath()
        g.ellipse(x + dx - r * 0.38, y + dy - r * 0.42, r * 0.24, r * 0.14, -0.7, 0, 7)
        g.fill()
      }
    }
  })
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}

// One rubber glove, hanging by its cuff, fingers down.
function gloveShape() {
  const parts = [
    new THREE.CapsuleGeometry(0.052, 0.07, 6, 14).scale(1, 1, 0.5).translate(0, -0.17, 0),
    new THREE.CylinderGeometry(0.056, 0.046, 0.11, 18).scale(1, 1, 0.6).translate(0, -0.055, 0),
    new THREE.TorusGeometry(0.054, 0.009, 6, 20).rotateX(Math.PI / 2).scale(1, 1, 0.6).translate(0, -0.006, 0),
    ...[-0.036, -0.012, 0.012, 0.036].map((x, i) => new THREE.CapsuleGeometry(0.0125, 0.06 + (i % 3 ? 0.014 : 0), 4, 10).rotateZ(x * 3).translate(x * 1.25, -0.275, 0)),
    new THREE.CapsuleGeometry(0.0135, 0.05, 4, 10).rotateZ(0.7).translate(0.066, -0.19, 0),
  ]
  return mergeGeometries(parts.map((part) => (part.index ? part.toNonIndexed() : part)))
}

export function createLaundryRoom(root) {
  const home = createHousehold(root)
  const couple = {} // what each of them is made of, for whoever wants to give them something to wear
  const updates = []
  const add = (...things) => (root.add(...things), things[0])
  const white = toon(0xffffff, { rim: 0.4 })
  const gold = toon(0xffc21a, { rim: 0.8 })
  const chrome = toon(COLORS.chrome, { rim: 0.8 })
  const sheet = plastic()

  add(shell(LAUNDRY, height, {
    house: HER_HOUSE, thin: ['north', 'east'],
    wall: sudsPaper(), floor: tiles(['#ffffff', '#8cc9ff'], '#d8efff'), tile: 2, ceiling: 0xf2fbff, rail: 0x2f7de0, post: 0xbfe6ff,
  }))
  const { lamp, sway } = cappedLamp(0xffd21f, 0.3)
  lamp.position.set(-3, height, 6.2)
  add(lamp)
  updates.push((dt, t) => sway(t))
  add(mesh(box(0.8, 0.03, 0.5, 0.014, 0.004), toon(0xffd21f, { rim: 0.4 }), [-2.05, 0.012, minZ + 0.36]))

  const hang = (texture, w, h, [x, y, z], turn, tilt, edge) => {
    const picture = add(framed(texture, w, h, edge))
    picture.position.set(x, y, z)
    picture.rotation.set(0, turn, tilt)
  }
  hang(sign(480, 480, '#ffffff', '#2f7de0', [['WASH', 96], ['WASH THE WASH', 60], ['REPEAT', 88]]), 0.56, 0.56, [minX + 0.04, 1.78, 7.5], Math.PI / 2, 0.04, 0xffd21f)
  hang(sign(560, 300, '#ffd21f', '#2b1745', [['LOST SOCKS', 84], ['WE MISS YOU', 72]]), 0.6, 0.32, [maxX - 0.04, 1.95, 6.35], -Math.PI / 2, -0.04, 0xffffff)
  // The ones that came back alone.
  ;[0xff5f93, 0x7ed957, 0x8c5bd6].forEach((color, i) => {
    const sock = add(group(
      mesh(new THREE.CapsuleGeometry(0.035, 0.1, 5, 12), toon(color, { rim: 0.5 }), [0, -0.08, 0]),
      mesh(new THREE.CapsuleGeometry(0.034, 0.06, 5, 12), toon(color, { rim: 0.5 }), [0.03, -0.15, 0], [0, 0, 1.3]),
      mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 16), white, [0, -0.01, 0]),
    ))
    sock.position.set(maxX - 0.06, 1.7, 6.16 + i * 0.19)
    sock.rotation.y = -Math.PI / 2
    updates.push((dt, t, world) => (sock.rotation.x = world.calm ? 0 : Math.sin(t * 1.5 + i * 1.4) * 0.1))
  })
  const soaps = soapShelf(8, 1.5)
  soaps.position.set(-3.5, 1.72, maxZ)
  soaps.rotation.y = Math.PI
  add(soaps)

  // The happy couple, more or less. Both are a box with a window; what's in the window differs.
  function machine({ paint, trim, at, drum, extras }) {
    const [W, H, D] = [0.78, 0.96, 0.66]
    const front = D / 2
    const body = toon(paint, { rim: 0.5 })
    const spin = group(...drum)
    spin.position.set(0, 0.42, front + 0.012)
    const made = group(
      mesh(box(W, H, D, 0.07, 0.005), body, [0, H / 2, 0]),
      mesh(box(W - 0.06, 0.22, 0.05, 0.022, 0.003), toon(trim, { rim: 0.4 }), [0, 0.81, front]),
      mesh(new THREE.CircleGeometry(0.2, 36), toon(0x2b3f63, { rim: 0 }), [0, 0.42, front + 0.004], [0, 0, 0], { cast: false }),
      mesh(new THREE.TorusGeometry(0.215, 0.036, 12, 40), chrome, [0, 0.42, front + 0.012]),
      mesh(new THREE.SphereGeometry(0.205, 30, 10, 0, 6.3, 0, 1.57).rotateX(Math.PI / 2).scale(1, 1, 0.3), sheet, [0, 0.42, front + 0.03], [0, 0, 0], { cast: false, receive: false }),
      spin, ...extras,
    )
    made.position.set(at.x, 0, at.z)
    made.rotation.y = Math.PI
    return { made, spin, front }
  }

  // --- Lord Rinseworth ---
  {
    const front = 0.33
    const look = eyes(0.088, 0xf4eeff, [[-0.13, 0.83, front + 0.02], [0.13, 0.83, front + 0.02]])
    const lips = mouth(0.04, [0, 0.7, front + 0.025], 0x2b2350)
    const lather = toon(0xf6fbff, { rim: 0.6 })
    const drum = [
      ...Array.from({ length: 9 }, (_, i) => mesh(new THREE.SphereGeometry(0.035 + (i % 3) * 0.013, 14, 10).scale(1, 1, 0.4), lather, [Math.cos(i * 0.7) * 0.12, Math.sin(i * 0.7) * 0.12, 0], [0, 0, 0], { cast: false })),
      mesh(new THREE.CapsuleGeometry(0.03, 0.1, 5, 12).scale(1, 1, 0.4), toon(COLORS.pink), [0.03, -0.03, 0.01], [0, 0, 0.8], { cast: false }),
      mesh(new THREE.CapsuleGeometry(0.03, 0.1, 5, 12).scale(1, 1, 0.4), toon(COLORS.pink), [-0.05, 0.04, 0.008], [0, 0, -0.5], { cast: false }),
    ]
    const curl = [-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.04, 0.015, 8, 18, Math.PI * 1.2), toon(0x7a5bd0, { rim: 0.5 }), [side * 0.052, 0.735, front + 0.04], [0, 0, side < 0 ? Math.PI * 0.95 : Math.PI * 0.85], { cast: false }))
    const crown = group(
      mesh(new THREE.CylinderGeometry(0.15, 0.135, 0.07, 28, 1, true), toon(0xffc21a, { rim: 0.8, side: THREE.DoubleSide }), [0, 0.035, 0]),
      ...Array.from({ length: 7 }, (_, i) => mesh(new THREE.ConeGeometry(0.036, 0.08, 10), gold, [Math.sin(i * 0.898) * 0.145, 0.1, Math.cos(i * 0.898) * 0.145])),
      ...Array.from({ length: 7 }, (_, i) => mesh(new THREE.SphereGeometry(0.014, 10, 8), toon([COLORS.pink, 0x37b6ff][i % 2], { rim: 0.8 }), [Math.sin(i * 0.898) * 0.145, 0.145, Math.cos(i * 0.898) * 0.145])),
    )
    crown.position.set(0.05, 0.96, 0)
    crown.rotation.z = -0.12
    const { made, spin } = machine({
      paint: 0xe9e2ff, trim: 0xa58cf0, at: LAUNDRY.washer, drum,
      extras: [...look, lips, ...curl, crown, mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 30), gold, [0.13, 0.83, front + 0.05], [0, 0, 0], { cast: false })],
    })
    couple.lord = made
    let churn = 0
    home.add({
      who: RINSEWORTH, body: made, look, say: [lips], bounce: 260, center: new THREE.Vector3(LAUNDRY.washer.x, 0.65, LAUNDRY.washer.z - 0.1), radius: 0.44,
      top: 1.45, cleans: ['rag'], mouth: new THREE.Vector3(LAUNDRY.washer.x, 0.42, LAUNDRY.washer.z - 0.42),
      // He'd never say it, but he loves a good rag.
      take(world, seconds) {
        churn = seconds
        look.forEach((eye) => eye.kick(0, 9))
        world.particles.bubbles(new THREE.Vector3(LAUNDRY.washer.x, 0.5, LAUNDRY.washer.z - 0.5), 24, 1)
      },
      onPoke(world) {
        churn = 1.6
        world.sound.tumble()
        world.particles.bubbles(new THREE.Vector3(LAUNDRY.washer.x, 1, LAUNDRY.washer.z - 0.2), 14, 0.7)
      },
      onUpdate(dt, t, world, talking) {
        churn = Math.max(0, churn - dt)
        spin.rotation.z -= dt * (0.8 + Math.min(1, churn) * 9)
        const shake = world.calm ? 0 : Math.min(1, churn)
        made.rotation.z = Math.sin(t * 41) * 0.014 * shake
        crown.position.y = 0.96 + Math.abs(Math.sin(t * 20)) * 0.03 * shake
        curl.forEach((half, i) => (half.position.y = 0.735 + talking * 0.012 * (i ? 1 : 0.7)))
      },
    })
  }

  // --- Tumbelina, his wife. One sock short ---
  {
    const front = 0.33
    const look = eyes(0.092, 0xff9ec4, [[-0.12, 0.83, front + 0.02], [0.12, 0.83, front + 0.02]])
    const lips = mouth(0.036, [0, 0.705, front + 0.03], 0xb3123f)
    const cloth = (color, x, y, turn) => mesh(new THREE.CapsuleGeometry(0.034, 0.1, 5, 12).scale(1, 1, 0.4), toon(color, { rim: 0.5 }), [x, y, 0], [0, 0, turn], { cast: false })
    // Lashes, and a bow where the vent goes.
    const lashes = [-1, 1].flatMap((side) => [0, 1, 2].map((i) => mesh(new THREE.CapsuleGeometry(0.006, 0.035, 3, 6), toon(COLORS.ink), [side * (0.15 + i * 0.026), 0.925 - i * 0.012, front + 0.05], [0, 0, side * (-0.35 - i * 0.3)], { cast: false })))
    const bow = group(
      ...[-1, 1].map((side) => mesh(new THREE.SphereGeometry(0.075, 18, 12).scale(1.2, 0.8, 0.5), toon(0xff3f7f, { rim: 0.6 }), [side * 0.085, 0, 0], [0, 0, side * 0.35])),
      mesh(new THREE.SphereGeometry(0.036, 14, 10), toon(0xffd21f, { rim: 0.6 })),
    )
    bow.position.set(-0.2, 1.01, 0.12)
    // The lint trap. A lady has her secrets.
    const fuzz = mesh(lumpy(new THREE.SphereGeometry(0.1, 16, 10).scale(1.2, 0.5, 0.6), 0.016, 50), toon(0xcfc4e6, { grain: 0.9, rim: 0.6 }), [0, 0.05, -0.05])
    const drawer = group(
      mesh(box(0.42, 0.12, 0.04, 0.018), toon(0xff7eae, { rim: 0.5 }), [0, 0, 0.02]),
      mesh(box(0.34, 0.03, 0.2, 0.012), white, [0, -0.03, -0.1]),
      mesh(new THREE.SphereGeometry(0.02, 12, 10), gold, [0, 0, 0.05]),
      fuzz,
    )
    drawer.position.set(0, 0.13, front)
    const { made, spin } = machine({
      paint: 0xffb3d1, trim: 0xff7eae, at: LAUNDRY.dryer,
      drum: [cloth(0xffd21f, 0.08, 0.06, 0.6), cloth(0x37b6ff, -0.09, 0.02, -0.8), cloth(0x7ed957, 0.02, -0.1, 1.5)],
      extras: [...look, lips, ...lashes, bow, drawer],
    })
    couple.wife = made
    const slide = new Spring(0, 90, 9)
    let whirl = 0
    let open = 0
    let nervous = false
    home.add({
      who: TUMBELINA, body: made, look, say: [lips], bounce: 240, center: new THREE.Vector3(LAUNDRY.dryer.x, 0.68, LAUNDRY.dryer.z - 0.1), radius: 0.42,
      onPoke(world) {
        whirl = 1.6
        world.sound.tumble()
        world.sound.giggle(430)
      },
      hides: {
        id: 'in the lint', words: 'peek in the lint trap', center: new THREE.Vector3(...HER_HOUSE.nooks['in the lint']), radius: 0.3,
        from: new THREE.Vector3(LAUNDRY.dryer.x, 0.3, LAUNDRY.dryer.z - 0.55),
        open: () => (open = 1.7), restless: (on) => (nervous = on),
      },
      onUpdate(dt, t, world) {
        whirl = Math.max(0, whirl - dt)
        spin.rotation.z += dt * (1.1 + Math.min(1, whirl) * 11)
        made.rotation.z = world.calm ? 0 : Math.sin(t * 37) * 0.012 * Math.min(1, whirl)
        open = Math.max(0, open - dt)
        slide.target = open ? 1 : 0
        const peep = nervous && !world.calm ? Math.max(0, Math.sin(t * 1.2 + 2) - 0.75) * 0.13 : 0
        drawer.position.z = front + clamp(slide.update(dt), 0, 1.2) * 0.17 + peep
        fuzz.scale.setScalar(nervous ? 1 : 0.55)
      },
    })
  }

  // --- Irony, an iron with a fear of wrinkles, on her board ---
  {
    const { x, z } = LAUNDRY.board
    const stripes = painting(256, 128, (g) => {
      for (let i = 0; i < 8; i++) {
        g.fillStyle = i % 2 ? '#ffffff' : '#ff8c33'
        g.fillRect(i * 32, 0, 32, 128)
      }
    })
    const top = new THREE.Shape()
    top.moveTo(-0.19, -0.62)
    top.lineTo(0.19, -0.62)
    top.lineTo(0.19, 0.25)
    top.quadraticCurveTo(0.17, 0.66, 0, 0.66)
    top.quadraticCurveTo(-0.17, 0.66, -0.19, 0.25)
    const cover = new THREE.ExtrudeGeometry(top, { depth: 0.045, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 3, curveSegments: 14 }).rotateX(-Math.PI / 2)
    const cloth = toon(0xffffff, { map: stripes, rim: 0.3 })
    stripes.wrapS = stripes.wrapT = THREE.RepeatWrapping
    stripes.repeat.set(2.4, 1)
    add(
      mesh(cover, cloth, [x, 0.84, z]),
      ...[-1, 1].flatMap((side) => [-1, 1].map((edge) => mesh(new THREE.CapsuleGeometry(0.014, 0.98, 4, 10), chrome, [x + edge * 0.11, 0.43, z], [side * 0.6, 0, 0]))),
      ...[-0.29, 0.29].map((along) => mesh(new THREE.CapsuleGeometry(0.014, 0.28, 4, 10).rotateZ(Math.PI / 2), chrome, [x, 0.03, z + along])),
      // Tonight's outfit, pressed.
      mesh(box(0.24, 0.012, 0.3, 0.005), toon(0xffd21f, { rim: 0.5 }), [x, 0.91, z + 0.32], [0, 0.2, 0]),
    )
    const sole = new THREE.Shape()
    sole.moveTo(-0.085, -0.13)
    sole.lineTo(0.085, -0.13)
    sole.quadraticCurveTo(0.09, 0.07, 0, 0.17)
    sole.quadraticCurveTo(-0.09, 0.07, -0.085, -0.13)
    const slab = (depth, bevel) => new THREE.ExtrudeGeometry(sole, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 12 }).rotateX(Math.PI / 2).rotateY(Math.PI)
    const look = eyes(0.05, 0x37b8c4, [[-0.052, 0.15, 0.07], [0.052, 0.15, 0.07]])
    const lips = mouth(0.02, [0, 0.085, 0.135], 0x0d4a4c)
    const iron = group(
      mesh(slab(0.02, 0.006), chrome, [0, 0.03, 0]),
      mesh(slab(0.05, 0.022), toon(0x37b8c4, { rim: 0.7 }), [0, 0.1, 0]),
      mesh(new THREE.TorusGeometry(0.06, 0.021, 10, 22, Math.PI).rotateY(Math.PI / 2), white, [0, 0.12, -0.05]),
      ...look, lips,
    )
    iron.position.set(x, 0.9, z - 0.18)
    iron.rotation.y = Math.PI / 2 + 0.25
    let steam = 0
    home.add({
      who: IRONY, body: iron, look, say: [lips], bounce: 300, center: new THREE.Vector3(x, 1, z - 0.18), radius: 0.26,
      onPoke(world) {
        steam = 0.7
        world.sound.steam()
      },
      onUpdate(dt, t, world) {
        steam = Math.max(0, steam - dt)
        if (steam && Math.random() < dt * 30) world.particles.mist(new THREE.Vector3(x + 0.12, 1.02, z - 0.18), new THREE.Vector3(x + 0.4, 1.5, z - 0.2), 3)
        // Back and forth, back and forth. Can't stop. Won't stop.
        iron.position.z = z - 0.18 + (world.calm ? 0 : Math.sin(t * 0.9) * 0.16)
      },
    })
  }

  // --- The gloves. All forty of them (she counts the fingers) ---
  {
    const { y, z } = LAUNDRY.line
    const long = maxX - minX
    const count = 13
    const spots = Array.from({ length: count }, (_, i) => {
      const s = (i + 0.7) / (count + 0.4)
      return { x: minX + s * long, y: y - Math.sin(s * Math.PI) * 0.12 }
    })
    const star = 7 // the one who does the talking
    const string = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => new THREE.Vector3(minX + (i / 12) * long, y - Math.sin((i / 12) * Math.PI) * 0.12, z)))
    add(mesh(new THREE.TubeGeometry(string, 40, 0.007, 6), white))
    const shape = gloveShape()
    const many = new THREE.InstancedMesh(shape, toon(0xffffff, { rim: 0.6 }), count - 1)
    const pegs = new THREE.InstancedMesh(box(0.016, 0.055, 0.022, 0.006), toon(0xf6b26b), count * 2)
    many.castShadow = pegs.castShadow = true
    many.frustumCulled = pegs.frustumCulled = false
    const colors = [0xffd21f, 0xff5f93, 0x7ed957, 0x37b6ff, 0xff8c33, 0x8c5bd6]
    const place = new THREE.Object3D()
    for (let i = 0; i < count - 1; i++) many.setColorAt(i, new THREE.Color(colors[i % 6]))
    spots.forEach((spot, i) => [-1, 1].forEach((side, k) => {
      place.position.set(spot.x + side * 0.034, spot.y, z)
      place.updateMatrix()
      pegs.setMatrixAt(i * 2 + k, place.matrix)
    }))
    add(many)
    add(pegs)
    // The star has a face, and it's always ready.
    const look = eyes(0.034, 0xffd21f, [[-0.03, -0.135, 0.028], [0.03, -0.135, 0.028]])
    const back = eyes(0.034, 0xffd21f, [[-0.03, -0.135, 0.028], [0.03, -0.135, 0.028]])
    const lips = [mouth(0.013, [0, -0.19, 0.03]), mouth(0.013, [0, -0.19, 0.03])]
    const behind = group(...back, lips[1])
    behind.rotation.y = Math.PI
    const leader = group(mesh(shape, toon(0xffd21f, { rim: 0.6 })), ...look, lips[0], behind)
    leader.scale.setScalar(1.45)
    leader.position.set(spots[star].x, spots[star].y, z)
    const slap = new Spring(0, 130, 5)
    let thrill = 0
    home.add({
      who: GLOVES, body: leader, look: [...look, ...back], say: lips, bounce: 200, center: new THREE.Vector3(spots[star].x, y - 0.38, z), radius: 0.34,
      onPoke(world) {
        thrill = 1
        slap.speed = world.camera.position.z < z ? -13 : 13
        world.sound.clap()
        ;[0, 1, 2].forEach(() => world.sound.squeaky())
        world.particles.stars(new THREE.Vector3(spots[star].x, y - 0.42, z), 10, 0.3)
      },
      onUpdate(dt, t, world, talking) {
        thrill = Math.max(0, thrill - dt * 0.35)
        leader.rotation.x = clamp(slap.update(dt), -1.5, 1.5)
        leader.rotation.z = world.calm ? 0 : Math.sin(t * 9) * (0.12 * talking + 0.3 * thrill) + Math.sin(t * 1.7) * 0.06
        // They wave when he comes in, one after another.
        const near = world.near(leader.position)
        for (let i = 0; i < count - 1; i++) {
          const { x: at, y: up } = spots[i < star ? i : i + 1]
          place.position.set(at, up, z)
          place.rotation.set(world.calm ? 0 : Math.sin(t * 1.1 + i) * 0.08 + slap.value * 0.35 * Math.cos(i), Math.sin(i * 7) * 0.4, world.calm ? 0 : Math.sin(t * 7 - i * 0.8) * ((near ? 0.2 : 0.04) + thrill * 0.35))
          place.updateMatrix()
          many.setMatrixAt(i, place.matrix)
        }
        many.instanceMatrix.needsUpdate = true
        place.rotation.set(0, 0, 0)
      },
    })
  }

  // --- Dwain, a drain. Deep ---
  {
    const { x, z } = LAUNDRY.drain
    const dark = toon(0x274066, { rim: 0.2 })
    const look = eyes(0.05, 0x9fb4c9, [[-0.052, 0.035, 0.025, -0.7], [0.052, 0.035, 0.025, -0.7]])
    const lid = group(
      mesh(new THREE.CylinderGeometry(0.15, 0.155, 0.018, 32), chrome),
      ...[-0.09, -0.045, 0, 0.045, 0.09].map((across) => mesh(box(2 * Math.sqrt(0.0169 - across * across) * 0.9, 0.004, 0.018, 0.0015), dark, [0, 0.0105, across], [0, 0, 0], { cast: false })),
    )
    lid.position.set(0, 0.012, 0)
    const drain = group(mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.01, 32), dark, [0, 0.004, 0]), mesh(new THREE.TorusGeometry(0.16, 0.014, 8, 36).rotateX(Math.PI / 2), toon(0x9fb4c9, { rim: 0.6 }), [0, 0.008, 0]), lid, ...look)
    drain.position.set(x, 0, z)
    drain.rotation.y = Math.PI
    const peek = new Spring(0, 80, 9)
    let glug = 0
    home.add({
      who: DWAIN, body: drain, look, center: new THREE.Vector3(x, 0.05, z), radius: 0.24,
      onPoke(world) {
        glug = 1.2
        world.sound.bloop()
        world.sound.trickle(0.8)
      },
      onUpdate(dt, t, world, talking) {
        glug = Math.max(0, glug - dt)
        // He lifts his lid when someone's close, like a very shy crocodile.
        peek.target = glug || talking || world.near(drain.position, 1.7) ? 1 : 0
        const up = clamp(peek.update(dt), 0, 1.2)
        lid.position.set(0, 0.012 + up * 0.095 + talking * 0.025, -up * 0.1)
        lid.rotation.x = -up * 0.95
        look.forEach((eye) => {
          eye.visible = up > 0.25
          eye.position.y = 0.055 * Math.min(1, up)
        })
        if (glug && Math.random() < dt * 14) world.particles.bubbles(new THREE.Vector3(x, 0.08, z), 1, 0.7)
      },
    })
  }

  // --- Hazel, a hazmat suit who has been outside. Twice ---
  {
    const { x, z } = LAUNDRY.suit
    const rubber = toon(0xffd21f, { rim: 0.6 })
    const orange = toon(0xff8c33, { rim: 0.5 })
    const look = eyes(0.068, 0xffe27a, [[-0.075, 1.6, 0.115], [0.075, 1.6, 0.115]])
    const lips = mouth(0.028, [0, 1.49, 0.14], 0x7a3a00)
    const torso = lumpy(new THREE.CapsuleGeometry(0.2, 0.44, 8, 22).scale(1, 1, 0.72), 0.01, 11)
    const arms = [-1, 1].map((side) => {
      const arm = group(
        mesh(lumpy(new THREE.CapsuleGeometry(0.066, 0.38, 6, 14), 0.006, 18), rubber, [0, -0.22, 0]),
        mesh(new THREE.CylinderGeometry(0.074, 0.074, 0.04, 18), orange, [0, -0.45, 0]),
        mesh(new THREE.SphereGeometry(0.068, 16, 12).scale(1, 1.2, 0.7), orange, [0, -0.52, 0]),
      )
      arm.position.set(side * 0.21, 1.24, 0)
      return arm
    })
    const suit = group(
      mesh(torso, rubber, [0, 0.95, 0]),
      mesh(lumpy(new THREE.SphereGeometry(0.2, 26, 18).scale(1, 1.06, 0.92), 0.006), rubber, [0, 1.57, 0]),
      mesh(box(0.33, 0.25, 0.1, 0.045), toon(0x274066, { rim: 0.3 }), [0, 1.57, 0.125]),
      mesh(box(0.37, 0.29, 0.07, 0.034), orange, [0, 1.57, 0.112]),
      ...[-1, 1].map((side) => mesh(lumpy(new THREE.CapsuleGeometry(0.085, 0.42, 6, 14), 0.006, 18), rubber, [side * 0.105, 0.42, 0])),
      ...[-1, 1].map((side) => mesh(box(0.15, 0.12, 0.27, 0.05), orange, [side * 0.105, 0.08, 0.04])),
      mesh(new THREE.PlaneGeometry(0.2, 0.12), toon(0xffffff, { rim: 0, map: sign(320, 192, '#ffffff', '#e0345f', [['VISITOR', 70], ['(EVERYWHERE)', 38]]) }), [0, 1.14, 0.153], [0, 0, 0.05], { cast: false }),
      ...arms, ...look, lips,
    )
    const hook = add(mesh(new THREE.TorusGeometry(0.05, 0.012, 8, 20, Math.PI * 1.5), chrome, [maxX - 0.03, 1.87, z]))
    hook.rotation.set(0, 0, 2.2)
    suit.position.set(x + 0.02, 0, z)
    suit.rotation.y = -Math.PI / 2
    let puff = 0
    home.add({
      who: HAZEL, body: suit, look, say: [lips], bounce: 150, center: new THREE.Vector3(x, 1.2, z), radius: 0.38, // any bigger and you could poke her from the kitchen
      onPoke(world) {
        puff = 1
        world.sound.steam()
        world.sound.squeaky()
      },
      onUpdate(dt, t, world, talking) {
        puff = Math.max(0, puff - dt * 0.6)
        const swell = 1 + puff * 0.12
        suit.scale.x *= swell
        suit.scale.z *= swell
        arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * (0.16 + puff * 1.1 + (world.calm ? 0 : talking * 0.35 * Math.abs(Math.sin(t * 6 + i * 1.5))))))
      },
    })
  }

  // --- Julius Creaser, up on the dryer, folded ---
  const pile = createRagPile({ who: CREASER, at: [LAUNDRY.dryer.x - 0.1, 0.965, LAUNDRY.dryer.z - 0.04], turn: Math.PI + 0.12, wears: laurels() })
  add(pile.root)
  home.pokeables.push(pile)

  return {
    ...home, pile, couple,
    talk(speaker, open) {
      home.talk(speaker, open)
      pile.talking = speaker === CREASER ? open : 0
    },
    update(dt, t, world) {
      home.update(dt, t, world)
      pile.update(dt, { lookAt: world.lookAt, calm: world.calm, wanted: world.session().bare(), time: t })
      updates.forEach((update) => update(dt, t, world))
    },
  }
}
