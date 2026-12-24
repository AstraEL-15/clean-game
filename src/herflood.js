// The lake in the laundry room: one very long sock, everything that floats, and where all of it goes in the end.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { ADMIRAL, LAUNDRY_FLOOD, LAUNDRY_MOODS, REUNION, REUNION_AGAIN, SOCKRATES, SOCK_LENGTH as NEEDED } from './flood.js'
import { eyes, mouth } from './folks.js'
import { HER_HOUSE, LAUNDRY, OUTSIDE, RINSEWORTH, TUMBELINA } from './herhouse.js'
import { createLeash } from './leash.js'
import { COLORS, Spring, box, clamp, ease, group, lumpy, mesh, mix, painting, smooth, toon } from './look.js'
import { melt } from './melt.js'

const { id: ID, tasks: [TASK] } = LAUNDRY_FLOOD
const { minX, maxX, minZ, maxZ, drain } = LAUNDRY
const DEEP = 0.5 // meters
const POPS = 0.6 // seconds
const DRAINS = 6
const GIVING = 0.55
const DOOR = HER_HOUSE.doors.find(({ id }) => id === 'Dorian')
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const flat = { cast: false, receive: false }

// Pink and yellow, all the way down.
function stripes() {
  const map = painting(8, 64, (g) => {
    g.fillStyle = '#ffe14d'
    g.fillRect(0, 0, 8, 64)
    g.fillStyle = '#ff4f8b'
    g.fillRect(0, 0, 8, 32)
  })
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  return map
}

// The part of a sock that does the talking: a toe, folded over like a hand puppet.
function createToe() {
  const wool = toon(0xff4f8b, { rim: 0.6, grain: 0.3 })
  const heel = toon(0xffe14d, { rim: 0.6, grain: 0.3 })
  const look = eyes(0.044, 0xff4f8b, [[-0.043, 0.075, 0.052], [0.043, 0.075, 0.052]])
  const lips = mouth(0.03, [0, 0.005, 0.098], 0x6b1238, 1.7)
  const head = group(
    mesh(lumpy(new THREE.SphereGeometry(0.095, 26, 18).scale(1, 0.92, 1.06), 0.004, 40), wool, [0, 0.02, 0]),
    mesh(new THREE.TorusGeometry(0.083, 0.02, 10, 28), heel, [0, -0.035, -0.015], [Math.PI / 2 + 0.2, 0, 0]),
    // A beard, because he's a philosopher. It's lint.
    ...[-0.035, 0, 0.035].map((x, i) => mesh(lumpy(new THREE.SphereGeometry(0.026, 12, 9).scale(0.8, 1.5 - Math.abs(i - 1) * 0.4, 0.7), 0.004, 90), toon(0xe9e2f5, { rim: 0.8, grain: 0.7 }), [x, -0.05, 0.085])),
    ...look, lips,
  )
  melt(head)
  return { head, look, lips }
}

// One sock of any length. draw() takes a row of points and how thick he is.
function createTube(map, rings = 76, sides = 8) {
  const position = new THREE.BufferAttribute(new Float32Array(rings * (sides + 1) * 3), 3)
  const normal = new THREE.BufferAttribute(new Float32Array(rings * (sides + 1) * 3), 3)
  const uv = new Float32Array(rings * (sides + 1) * 2)
  const index = []
  for (let i = 0; i < rings; i++) {
    for (let k = 0; k <= sides; k++) {
      uv.set([k / sides, (i / (rings - 1)) * 17], (i * (sides + 1) + k) * 2)
      const at = i * (sides + 1) + k
      if (i < rings - 1 && k < sides) index.push(at, at + sides + 1, at + 1, at + 1, at + sides + 1, at + sides + 2)
    }
  }
  const shape = new THREE.BufferGeometry()
  shape.setAttribute('position', position.setUsage(THREE.DynamicDrawUsage))
  shape.setAttribute('normal', normal.setUsage(THREE.DynamicDrawUsage))
  shape.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  shape.setIndex(index)
  const tube = mesh(shape, toon(0xffffff, { map, rim: 0.5, grain: 0.2, side: THREE.DoubleSide }))
  tube.frustumCulled = false
  const [way, side, up, out] = [V(), V(), V(), V()]
  return {
    tube, rings,
    draw(points, thick) {
      for (let i = 0; i < rings; i++) {
        const [before, after] = [points[Math.max(0, i - 1)], points[Math.min(rings - 1, i + 1)]]
        way.set(after.x - before.x, after.y - before.y, after.z - before.z)
        if (way.lengthSq() < 1e-10) way.set(0, 1, 0)
        way.normalize()
        side.set(-way.z, 0, way.x)
        if (side.lengthSq() < 1e-4) side.set(1, 0, 0)
        up.crossVectors(side.normalize(), way)
        const wide = typeof thick === 'function' ? thick(i / (rings - 1)) : thick
        for (let k = 0; k <= sides; k++) {
          const a = (k / sides) * Math.PI * 2
          out.copy(side).multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a))
          const at = i * (sides + 1) + k
          normal.setXYZ(at, out.x, out.y, out.z)
          position.setXYZ(at, points[i].x + out.x * wide, points[i].y + out.y * wide, points[i].z + out.z * wide)
        }
      }
      position.needsUpdate = normal.needsUpdate = true
    },
  }
}

// A geometry in one color, so different colors can share one shape.
function tinted(geometry, color) {
  const plain = geometry.index ? geometry.toNonIndexed() : geometry
  const paint = new THREE.Color(color)
  const colors = new Float32Array(plain.attributes.position.count * 3)
  for (let i = 0; i < colors.length; i += 3) paint.toArray(colors, i)
  plain.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return plain
}
const FLEET = {
  duck: () => mergeGeometries([
    tinted(new THREE.SphereGeometry(0.07, 18, 12).scale(1, 0.75, 1.3).translate(0, 0.03, 0), 0xffd21f),
    tinted(new THREE.SphereGeometry(0.046, 16, 12).translate(0, 0.098, 0.05), 0xffd21f),
    tinted(new THREE.ConeGeometry(0.026, 0.05, 12).scale(1.2, 1, 0.5).rotateX(Math.PI / 2).translate(0, 0.092, 0.108), 0xff7a1a),
    tinted(new THREE.ConeGeometry(0.03, 0.06, 10).rotateX(-0.9).translate(0, 0.07, -0.09), 0xffd21f),
    ...[-1, 1].map((side) => tinted(new THREE.SphereGeometry(0.0095, 8, 6).translate(side * 0.024, 0.112, 0.087), COLORS.ink)),
  ]),
  soap: () => mergeGeometries([
    tinted(box(0.15, 0.06, 0.1, 0.028), 0xffffff),
    tinted(new THREE.TorusGeometry(0.026, 0.004, 6, 18).rotateX(Math.PI / 2).translate(0, 0.031, 0), 0xf2d8e6),
    tinted(new THREE.SphereGeometry(0.024, 10, 8).translate(0.045, 0.035, 0.02), 0xffffff),
    tinted(new THREE.SphereGeometry(0.017, 10, 8).translate(0.064, 0.038, -0.012), 0xffffff),
  ]),
  sock: () => mergeGeometries([
    tinted(new THREE.CapsuleGeometry(0.035, 0.1, 5, 12).rotateX(Math.PI / 2).scale(1, 0.6, 1), 0xffffff),
    tinted(new THREE.CapsuleGeometry(0.034, 0.05, 5, 12).rotateZ(Math.PI / 2).scale(1, 0.6, 1).translate(0.035, 0, 0.055), 0xffffff),
    tinted(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 14).rotateX(Math.PI / 2).scale(1, 0.62, 1).translate(0, 0, -0.085), 0xffe14d),
  ]),
}
const PAINTS = { duck: [0xffffff, 0xffffff, 0xffb4d0], soap: [0xff9dc4, 0xaee9d8, 0xfff1b0, 0xc9b8f5], sock: [0x7ed957, 0x37b6ff, 0xff8c33, 0x8c5bd6] }

// The admiral. His hat is bigger than his ship.
function createAdmiral() {
  const yellow = toon(0xffd21f, { rim: 0.8 })
  const navy = toon(0x2a3f8f, { rim: 0.6 })
  const gold = toon(0xffc21a, { rim: 0.9 })
  const look = eyes(0.04, 0xffd21f, [[-0.045, 0.27, 0.13], [0.045, 0.27, 0.13]])
  const lips = mouth(0.024, [0, 0.212, 0.17], 0x8a2f00, 1.6)
  const hat = group(
    mesh(new THREE.SphereGeometry(0.105, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.55, 1, 0.42), navy),
    mesh(new THREE.TorusGeometry(0.105, 0.011, 8, 30, Math.PI).scale(1.55, 1, 0.6), gold, [0, 0, 0.012]),
    mesh(new THREE.SphereGeometry(0.02, 12, 9), gold, [0, 0.045, 0.052]),
    mesh(new THREE.ConeGeometry(0.016, 0.07, 8), toon(0xffffff, { rim: 0.6 }), [0, 0.13, 0]),
  )
  hat.position.set(0, 0.308, 0.055)
  hat.rotation.set(-0.12, 0, 0.08)
  const body = group(
    mesh(lumpy(new THREE.SphereGeometry(0.14, 28, 18).scale(1, 0.75, 1.3), 0.003, 20), yellow, [0, 0.06, 0]),
    mesh(new THREE.SphereGeometry(0.094, 24, 16), yellow, [0, 0.235, 0.07]),
    mesh(new THREE.SphereGeometry(0.05, 18, 12).scale(1.25, 0.34, 1), toon(0xff7a1a, { rim: 0.6 }), [0, 0.228, 0.165]),
    mesh(new THREE.ConeGeometry(0.06, 0.12, 14).rotateX(-0.9), yellow, [0, 0.13, -0.19]),
    ...[-1, 1].map((side) => mesh(new THREE.SphereGeometry(0.075, 18, 12).scale(0.35, 0.7, 1.15), toon(0xf7bd12, { rim: 0.6 }), [side * 0.128, 0.08, -0.02])),
    ...[-1, 1].map((side) => mesh(box(0.06, 0.012, 0.045, 0.005), gold, [side * 0.1, 0.155, 0.03], [0, 0, side * -0.5])),
    ...look, lips, hat,
  )
  melt(body)
  return { body, look, lips }
}

// room: the laundry room, with its folks. root: what it's all in. scene: for whatever leaves it.
// here(): the room Clean is in. soil(id): puts a mess in its place.
export function createFlood(game, { scene, root, room, here, soil }) {
  const { camera, clean, particles, say, screen, sound, session, world } = game
  const state = () => session().emergency(ID)
  const mine = () => session().problems('germaphobe').find(({ id }) => id === ID)
  const invited = () => session().jobs().germaphobe === 'done'
  const mayStart = () => invited() && !state().over && !session().doneForToday()

  let stage = 'dry' // or 'still', 'pulls', 'pops', 'carried', 'given'
  let since = 0
  let level = 0
  let draining = 0 // seconds
  let twist = 0
  let told = 0 // how long he was when he last had something to say about it
  let creak = 0
  let wade = 0
  let sank = 0
  let dunked = false // which side of the water in the doorway he's on
  let later = [] // [seconds, what to do then]
  let rings = [] // on the water: { x, z, age }
  let leash = null

  // --- The water ---
  const lake = group()
  const [NX, NZ] = [22, 20]
  const film = painting(256, 256, (g) => {
    g.fillStyle = '#5fd0f7'
    g.fillRect(0, 0, 256, 256)
    g.strokeStyle = 'rgba(255, 255, 255, .6)'
    g.lineWidth = 6
    g.lineCap = 'round'
    for (let i = 0; i < 9; i++) for (const across of [-256, 0, 256]) for (const down of [-256, 0, 256]) {
      g.beginPath()
      g.arc(((i * 83) % 256) + across, ((i * 59) % 256) + down, 18 + (i % 3) * 8, 0.4 + i, 2.4 + i)
      g.stroke()
    }
  })
  film.wrapS = film.wrapT = THREE.RepeatWrapping
  const wet = new THREE.MeshBasicMaterial({ map: film, transparent: true, opacity: 0.8, vertexColors: true })
  const sheet = new THREE.PlaneGeometry(maxX - minX, maxZ - minZ, NX, NZ).rotateX(-Math.PI / 2)
  const count = sheet.attributes.position.count
  sheet.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * 3).fill(1), 3))
  const spots = Array.from({ length: count }, (_, i) => {
    const [x, z] = [sheet.attributes.position.getX(i) + (minX + maxX) / 2, sheet.attributes.position.getZ(i) + (minZ + maxZ) / 2]
    return { x, z, far: Math.hypot(x - drain.x, z - drain.z), around: Math.atan2(z - drain.z, x - drain.x) }
  })
  const surface = mesh(sheet, wet, [(minX + maxX) / 2, 0, (minZ + maxZ) / 2], [0, 0, 0], flat)
  surface.renderOrder = 1
  surface.frustumCulled = false
  // In the doorway it stands up by itself. Dorian says that's him.
  const jellyShape = box(DOOR.width, 1, 0.2, 0.07).translate(0, 0.5, 0)
  jellyShape.setAttribute('color', new THREE.BufferAttribute(new Float32Array(jellyShape.attributes.position.count * 3).fill(0.94), 3))
  const jelly = mesh(jellyShape, wet, [DOOR.x, 0, minZ - 0.1], [0, 0, 0], flat)
  jelly.renderOrder = 1
  const wobble = new Spring(0, 150, 5)
  // Suds, all along the edge.
  const suds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), toon(0xf6fdff, { rim: 0.8, grain: 0.05 }), 64)
  suds.frustumCulled = suds.castShadow = false
  const lather = Array.from({ length: 64 }, (_, i) => {
    const along = (i / 64) * 2 * (maxX - minX + maxZ - minZ)
    const [wide, long] = [maxX - minX, maxZ - minZ]
    const inset = 0.05 + ((i * 0.618) % 1) * 0.1
    const [x, z] = along < wide ? [minX + along, minZ + inset] : along < wide + long ? [maxX - inset, minZ + along - wide] : along < 2 * wide + long ? [maxX - (along - wide - long), maxZ - inset] : [minX + inset, maxZ - (along - 2 * wide - long)]
    return { x, z, size: 0.035 + ((i * 0.377) % 1) * 0.05 }
  }).filter(({ x, z }) => z > minZ + 0.3 || Math.abs(x - DOOR.x) > DOOR.width / 2)
  lake.add(surface, jelly, suds)

  // --- Everything that floats ---
  const kinds = { duck: 6, soap: 5, sock: 6 }
  const heaps = Object.fromEntries(Object.entries(kinds).map(([kind, many]) => {
    const heap = new THREE.InstancedMesh(FLEET[kind](), toon(0xffffff, { rim: 0.6, grain: 0.08, vertexColors: true }), many)
    heap.frustumCulled = false
    heap.castShadow = heap.receiveShadow = true
    for (let i = 0; i < many; i++) heap.setColorAt(i, new THREE.Color(PAINTS[kind][i % PAINTS[kind].length]))
    lake.add(heap)
    return [kind, heap]
  }))
  const bill = createAdmiral()
  const fleet = [
    ...Object.entries(kinds).flatMap(([kind, many]) => Array.from({ length: many }, (_, slot) => ({ kind, slot, wide: 0.12 }))),
    { kind: 'admiral', wide: 0.24 },
  ].map((float, i) => ({ ...float, x: 0, z: 0, vx: 0, vz: 0, turn: i * 1.9, spin: 0, phase: i * 1.3, gone: 0 }))
  const admiral = fleet.at(-1)
  root.add(lake, bill.body)
  const solids = HER_HOUSE.solids.filter((it) => (it.bottom ?? 0) < 0.5 && it.minX < maxX && it.maxX > minX && it.minZ < maxZ && it.maxZ > minZ)
  const PERCH = V(LAUNDRY.washer.x + 0.2, 0.955, LAUNDRY.washer.z - 0.06)
  function launch() {
    fleet.forEach((float, i) => {
      const a = i * 2.4
      const far = 0.5 + 0.85 * Math.sqrt((i + 0.5) / fleet.length)
      Object.assign(float, { x: clamp(-2.75 + Math.cos(a) * far * 1.1, minX + 0.4, maxX - 0.3), z: clamp(6.6 + Math.sin(a) * far, minZ + 0.35, 7.5), vx: 0, vz: 0, spin: Math.sin(i * 7) * 0.2, gone: 0 })
    })
    sank = 0
  }

  // --- Sockrates ---
  const map = stripes()
  const { tube, rings: RINGS, draw } = createTube(map)
  const toe = createToe()
  const wool = toon(0xffffff, { map: (() => {
    const wound = stripes()
    wound.repeat.set(1, 1)
    wound.rotation = Math.PI / 2
    wound.repeat.set(1, 9)
    return wound
  })(), rim: 0.5, grain: 0.2 })
  const coils = group(
    ...[[0.2, 0, 0.1, 0], [0.185, 0.085, -0.12, 0.05], [0.16, 0.165, 0.14, -0.06], [0.125, 0.235, -0.1, 0.1]].map(([wide, y, tip, lean]) => mesh(new THREE.TorusGeometry(wide, 0.056, 12, 40).rotateX(Math.PI / 2), wool, [0, y, 0], [tip, 0, lean])),
    mesh(new THREE.CapsuleGeometry(0.05, 0.3, 6, 14), wool, [0.2, -0.17, 0.04], [0.1, 0, 0.16]),
  )
  melt(coils)
  scene.add(tube, toe.head, coils)
  // What she does with him afterwards: he goes twice around her, and he can see everything.
  const wrap = (() => {
    const [w, d, r] = [0.41, 0.35, 0.09]
    const path = new THREE.CurvePath()
    const corner = (x, z, a) => Array.from({ length: 5 }, (_, i) => V(x + Math.cos(a + (i * Math.PI) / 8) * r, 0, z + Math.sin(a + (i * Math.PI) / 8) * r))
    const points = [...corner(w - r, d - r, 0), ...corner(-w + r, d - r, Math.PI / 2), ...corner(-w + r, -d + r, Math.PI), ...corner(w - r, -d + r, Math.PI * 1.5)]
    path.add(new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.2))
    return path
  })()
  const scarves = [0, 1].map((nth) => {
    const cloth = stripes()
    cloth.rotation = Math.PI / 2
    cloth.repeat.set(1, 16)
    if (nth) cloth.offset.y = 0.5
    const band = mesh(new THREE.TubeGeometry(wrap, 90, 0.036, 8, false), toon(nth ? 0xc9f0ff : 0xffffff, { map: cloth, rim: 0.5, grain: 0.2 }), [0, 0.945, 0])
    band.scale.setScalar(1 + nth * 0.075)
    band.scale.y = 1
    band.visible = false
    room.couple.wife.add(band)
    return band
  })
  const SEAT = V(LAUNDRY.dryer.x + 0.3, 0.98, LAUNDRY.dryer.z - 0.4)

  const row = Array.from({ length: RINGS }, () => ({ x: 0, y: 0, z: 0 }))
  const HANDED = 12 // how much of him is around Clean
  const trail = Array.from({ length: RINGS - HANDED }, () => ({ x: 0, y: 0, z: 0 }))
  const hands = [V(), V()]
  const end = V()
  const grip = new THREE.Quaternion()
  const tilt = new THREE.Euler(0, 0, 0, 'YXZ')
  const from = { at: V(), turn: new THREE.Quaternion() }
  const goal = V()
  const spot = V()
  const matrix = new THREE.Matrix4()
  const turn = new THREE.Quaternion()
  const size = V()
  const flip = new THREE.Euler()
  const toeAt = V(drain.x, DEEP, drain.z)
  const squash = new Spring(1, 230, 8)
  const twang = new Spring(0, 160, 3)

  const go = (next) => {
    stage = next
    since = 0
  }
  const stretched = () => clamp((leash?.length() ?? 0) / NEEDED)
  const high = () => level * DEEP
  const ripple = (x, z) => {
    rings.push({ x, z, age: 0 })
    if (rings.length > 7) rings.shift()
  }

  // --- What happens, in order ---
  function grab() {
    if (!session().choose(ID)) return game.home().urgent()
    game.save()
    clean.hold(null)
    leash = createLeash({ x: drain.x, y: 0, z: drain.z }, HER_HOUSE.blocks)
    told = 0
    go('pulls')
    sound.squelch()
    sound.pop()
    ripple(drain.x, drain.z)
    say(SOCKRATES, 'grabbed')
    screen.hint('Got him! Now <b>walk away</b> with him. Out of the room, out of the HOUSE. Keep GOING', 14)
  }
  // Snaps back to where he was.
  function lose(quietly) {
    leash = null
    go('still')
    twang.speed = 14
    if (quietly) return
    game.handsFree()
    sound.boing()
    sound.sploort()
    say(SOCKRATES, 'letGo')
    screen.hint('He snapped back. Press <kbd>E</kbd> on him to try again', 7)
  }
  function pop() {
    if (!session().begin(ID)) return lose()
    go('pops')
    draining = 0
    sound.uncork()
    clean.hop()
    particles.stars(end, 30, 0.7)
    particles.bubbles(end, 40, 1.2)
    session().soothe(1)
  }
  function give() {
    go('given')
    from.at.copy(coils.position)
    from.turn.copy(coils.quaternion)
    clean.fling()
    sound.whoosh()
    screen.dismissHint()
    const lines = mine()?.again ? REUNION_AGAIN : REUNION
    const people = { wife: TUMBELINA, sock: SOCKRATES, lord: RINSEWORTH }
    const poke = (who) => room.pokeables.find((each) => each.who === who).react(world)
    later.push([GIVING, () => {
      settle()
      poke(TUMBELINA)
      sound.fwump()
      sound.reveal()
      particles.stars(SEAT, 34, 0.9)
      particles.bubbles(SEAT, 30, 1.1)
      screen.converse(lines.flatMap(({ who, text }, i) => [...(i ? [] : [() => 0.4]), { speaker: people[who], text }]), {
        onEnd() {
          poke(RINSEWORTH)
          particles.stars(V((LAUNDRY.washer.x + LAUNDRY.dryer.x) / 2, 1.2, LAUNDRY.dryer.z - 0.3), 30, 0.9)
          const left = LAUNDRY_FLOOD.tasks.find(({ id }) => session().cleanliness(id) < 1)
          if (left) screen.hint(game.home().words.next[left.id], 12)
        },
      })
    }])
  }
  // Where he sits from now on.
  function settle() {
    const solved = invited() && Boolean(mine()?.solved || mine()?.again)
    const { over } = state()
    game.handsFree()
    go('dry')
    scarves[0].visible = over || solved
    scarves[1].visible = over && Boolean(mine()?.again)
  }

  // --- Drawing him ---
  // Out of the drain and up to the surface, where he looks around.
  function dangle(t) {
    const lift = high()
    toeAt.set(drain.x + 0.1 + (world.calm ? 0 : Math.sin(t * 0.7) * 0.05), lift + 0.04 + (world.calm ? 0 : Math.sin(t * 1.9) * 0.02) + twang.value * 0.03, drain.z - 0.16 + (world.calm ? 0 : Math.cos(t * 0.53) * 0.05))
    row.forEach((point, i) => {
      const k = i / (RINGS - 1)
      point.x = mix(drain.x, toeAt.x, smooth(0, 1, k)) + Math.sin(k * 8 + t * (world.calm ? 0 : 1.3)) * 0.05 * Math.sin(k * Math.PI)
      point.y = mix(0.02, toeAt.y - 0.03, k)
      point.z = mix(drain.z, toeAt.z, smooth(0, 1, k)) + Math.cos(k * 7 + t * (world.calm ? 0 : 1.1)) * 0.05 * Math.sin(k * Math.PI)
    })
    draw(row, 0.05)
  }
  // From the drain, around every corner, into Clean's hands. missing: how much of him has already caught up.
  function stretchOut(t, missing = 0) {
    const far = stretched()
    leash.spread(trail.length, trail)
    const { x, y } = clean.body
    const [sin, cos] = [Math.sin(clean.look.yaw), Math.cos(clean.look.yaw)]
    const hip = spot.set(x + cos * 0.24 + sin * 0.05, y + 0.82, clean.body.z - sin * 0.24 + cos * 0.05)
    trail.forEach((point, i) => {
      const k = i / (trail.length - 1)
      const point2 = row[i]
      const near = smooth(0.75, 1, k)
      point2.x = mix(point.x, hip.x, near * near)
      point2.z = mix(point.z, hip.z, near * near)
      point2.y = mix(point.y + mix(0.06, 0.82, smooth(0, 0.3, k)), hip.y, near) - Math.sin(k * Math.PI) * 0.12 * (1 - far) + (world.calm ? 0 : Math.sin(k * 26 - t * 30) * 0.02 * Math.sin(k * Math.PI) * (0.3 + far))
    })
    for (let i = 0; i < HANDED; i++) {
      const k = (i + 1) / HANDED
      const point = row[trail.length + i]
      point.x = mix(hip.x, end.x, k)
      point.y = mix(hip.y, end.y, k) + Math.sin(k * Math.PI) * 0.03
      point.z = mix(hip.z, end.z, k)
    }
    // No sharp corners on a sock.
    for (let pass = 0; pass < 2; pass++) for (let i = 1; i < RINGS - 1; i++) for (const axis of ['x', 'y', 'z']) row[i][axis] = (row[i - 1][axis] + row[i][axis] * 2 + row[i + 1][axis]) / 4
    if (missing) {
      const first = Math.min(RINGS - 2, Math.floor(missing * (RINGS - 1)))
      for (let i = 0; i < RINGS; i++) {
        const along = first + (i / (RINGS - 1)) * (RINGS - 1 - first)
        const [a, b, k] = [row[Math.floor(along)], row[Math.min(RINGS - 1, Math.floor(along) + 1)], along % 1]
        shorter[i].x = mix(a.x, b.x, k)
        shorter[i].y = mix(a.y, b.y, k) + Math.sin((i / (RINGS - 1)) * 5 - since * 30) * 0.13 * (1 - i / RINGS)
        shorter[i].z = mix(a.z, b.z, k)
      }
      return draw(shorter, (k) => mix(0.034, 0.06, missing) * (k < 0.04 ? 0.6 : 1))
    }
    draw(row, 0.056 - far * 0.024)
  }
  const shorter = Array.from({ length: RINGS }, () => ({ x: 0, y: 0, z: 0 }))

  const close = (ray, at, radius, far = 2.9) => {
    const along = spot.copy(at).sub(ray.origin).dot(ray.direction)
    return along > 0 && along < far && ray.distanceToPoint(at) < radius
  }
  const talkers = { sock: 0, bill: 0 }
  const pokeables = [
    {
      who: SOCKRATES, radius: 0.17,
      get center() { return toe.head.position },
      get gone() { return !toe.head.visible || !['still', 'dry'].includes(stage) || !toe.head.parent.visible },
      react() {
        squash.speed = -3
        twang.speed = 6
        toe.look.forEach((eye) => eye.kick(4 - Math.random() * 8, 7))
        sound.squeaky()
      },
    },
    {
      who: Object.defineProperty({ ...ADMIRAL }, 'poked', { enumerable: true, get: () => (admiral.gone || stage === 'dry' ? ADMIRAL.retired : ADMIRAL.poked) }), radius: 0.24,
      get center() { return spot2.copy(bill.body.position).setY(bill.body.position.y + 0.17) },
      get gone() { return !bill.body.visible },
      react() {
        squash.speed = -3
        bill.look.forEach((eye) => eye.kick(4 - Math.random() * 8, 7))
        admiral.vx += (admiral.x - clean.body.x) * 1.6
        admiral.vz += (admiral.z - clean.body.z) * 1.6
        sound.quack()
      },
    },
  ]
  const spot2 = V()

  function drift(dt, t) {
    const pull = draining ? clamp(draining / 1.2) : 0
    const lift = high()
    const inRoom = here() === 'laundry'
    fleet.forEach((float, i) => {
      if (float.gone >= 1) return
      const [dx, dz] = [float.x - drain.x, float.z - drain.z]
      const far = Math.hypot(dx, dz) || 0.01
      if (pull) {
        // Round and round, and then down.
        const speed = pull * (0.9 + 0.6 / (far + 0.25))
        const inward = pull * (0.16 + 0.05 * (i % 5) + draining * 0.09)
        float.vx = ease(float.vx, (-dz / far) * speed - (dx / far) * inward, 5, dt)
        float.vz = ease(float.vz, (dx / far) * speed - (dz / far) * inward, 5, dt)
        float.spin = ease(float.spin, 5, 3, dt)
        if (far < 0.17 || float.gone) {
          if (!float.gone) {
            sound.bloop()
            if (float === admiral) screen.say(pokeables[1].who, ADMIRAL.sinks[0])
            else if (++sank === 3 && !screen.talking) say(room.pokeables.find(({ who }) => who.name === 'Dwain').who, 'crowded')
          }
          float.gone = Math.min(1, float.gone + dt * 3.2)
        }
      } else {
        float.vx += (Math.sin(t * 0.31 + float.phase) * 0.05 - float.vx * 0.7) * dt
        float.vz += (Math.cos(t * 0.27 + float.phase * 1.7) * 0.05 - float.vz * 0.7) * dt
        float.spin = ease(float.spin, Math.sin(float.phase * 3) * 0.22, 0.6, dt)
        // Out of his way, and out of each other's.
        const [px, pz] = [float.x - clean.body.x, float.z - clean.body.z]
        const near = Math.hypot(px, pz) || 0.01
        if (inRoom && near < 0.42 + float.wide) {
          const push = (0.42 + float.wide - near) * 14
          float.vx += (px / near) * push * dt * 4
          float.vz += (pz / near) * push * dt * 4
          float.spin += dt * 8 * Math.sin(float.phase)
        }
        for (const other of fleet) {
          if (other === float || other.gone) continue
          const [ox, oz] = [float.x - other.x, float.z - other.z]
          const apart = Math.hypot(ox, oz) || 0.01
          const wanted = float.wide + other.wide
          if (apart >= wanted) continue
          float.vx += (ox / apart) * (wanted - apart) * 9 * dt * 4
          float.vz += (oz / apart) * (wanted - apart) * 9 * dt * 4
        }
      }
      float.x += float.vx * dt
      float.z += float.vz * dt
      float.turn += float.spin * dt
      if (!pull) {
        const { wide } = float
        for (const it of solids) {
          if (float.x < it.minX - wide || float.x > it.maxX + wide || float.z < it.minZ - wide || float.z > it.maxZ + wide) continue
          const ways = [[float.x - (it.minX - wide), -1, 0], [it.maxX + wide - float.x, 1, 0], [float.z - (it.minZ - wide), 0, -1], [it.maxZ + wide - float.z, 0, 1]].sort((a, b) => a[0] - b[0])
          const [deep, sx, sz] = ways[0]
          float.x += sx * deep
          float.z += sz * deep
          if (sx) float.vx = sx * Math.abs(float.vx) * 0.5
          else float.vz = sz * Math.abs(float.vz) * 0.5
        }
      }
      const { wide } = float
      if (float.x < minX + wide || float.x > maxX - wide) float.vx *= -0.5
      if (float.z < minZ + wide || float.z > maxZ - wide) float.vz *= -0.5
      float.x = clamp(float.x, minX + wide, maxX - wide)
      float.z = clamp(float.z, minZ + wide, maxZ - wide)
    })
    for (const float of fleet) {
      const shown = (1 - float.gone) * (level > 0.02 ? 1 : 0)
      const far = Math.hypot(float.x - drain.x, float.z - drain.z)
      const y = lift - funnel(far) - 0.012 + (world.calm ? 0 : Math.sin(t * 1.8 + float.phase) * 0.012) - float.gone * 0.25
      flip.set(world.calm ? 0 : Math.sin(t * 1.5 + float.phase) * 0.08, float.turn, world.calm ? 0 : Math.cos(t * 1.7 + float.phase) * 0.08)
      if (float.kind === 'admiral') {
        if (stage === 'dry' && !level) continue
        bill.body.position.set(float.x, y, float.z)
        bill.body.quaternion.setFromEuler(flip)
        bill.body.scale.setScalar(Math.max(0.001, shown))
      } else heaps[float.kind].setMatrixAt(float.slot, matrix.compose(spot.set(float.x, y, float.z), turn.setFromEuler(flip), size.setScalar(Math.max(0.0001, shown))))
    }
    for (const heap of Object.values(heaps)) heap.instanceMatrix.needsUpdate = true
  }
  const funnel = (far) => (draining ? clamp(draining / 0.8) * Math.min(high(), 0.42) * Math.exp(-((far / 0.32) ** 2)) : 0)

  function waves(dt, t) {
    const { position, uv, color } = sheet.attributes
    const swirl = draining ? clamp(draining / 1.5) : 0
    twist += swirl * dt
    rings = rings.filter((ring) => (ring.age += dt) < 1.8)
    const lift = high()
    for (let i = 0; i < count; i++) {
      const { x, z, far, around } = spots[i]
      let up = world.calm ? 0 : Math.sin(x * 3.1 + t * 1.5) * 0.008 + Math.cos(z * 3.7 - t * 1.2) * 0.008
      for (const ring of rings) up += 0.035 * Math.exp(-(((Math.hypot(x - ring.x, z - ring.z) - ring.age * 1.5) / 0.14) ** 2)) * (1 - ring.age / 1.8)
      const down = funnel(far)
      position.setY(i, Math.max(0.004, lift + up * Math.min(1, level * 4) - down))
      const shade = 0.9 + up * 9 - down * 1.1
      color.setXYZ(i, shade, shade, Math.min(1.1, shade + 0.06))
      // The picture on it goes round with it, faster near the hole.
      const a = around + twist * 5 * Math.exp(-far * 1.3)
      uv.setXY(i, (drain.x + Math.cos(a) * far) * 0.55 + (world.calm ? 0 : t * 0.012), (drain.z + Math.sin(a) * far) * 0.55)
    }
    position.needsUpdate = uv.needsUpdate = color.needsUpdate = true
    jelly.scale.set(1, Math.max(0.001, lift), 1 + clamp(wobble.update(dt), -0.6, 0.6))
    jelly.visible = lift > 0.02
    lather.forEach(({ x, z, size: big }, i) => {
      const s = big * Math.min(1, level * 5)
      suds.setMatrixAt(i, matrix.compose(spot.set(x, lift + 0.005, z), turn.identity(), size.set(s, s * 0.7, s)))
    })
    suds.count = lather.length
    suds.instanceMatrix.needsUpdate = true
  }

  return {
    pokeables,
    // Nobody has to hurry, so nothing else has to wait for it.
    urgent: false,
    avoid: () => (stage === 'dry' ? [] : ['soap']),
    // What somebody in there says instead of the usual.
    mood(who, kind) {
      if (kind !== 'poked') return null
      const now = stage === 'still' ? 'flooded' : stage === 'pulls' ? 'pulling' : ['pops', 'carried', 'given'].includes(stage) ? 'carrying' : state()?.over || mine()?.solved ? 'after' : null
      return LAUNDRY_MOODS[now]?.[who.name] ?? (now === 'pulling' ? LAUNDRY_MOODS.flooded[who.name] : null)
    },
    // Doors stay open for him.
    get trail() { return stage === 'pulls' || stage === 'pops' ? trail : [] },
    middle: () => V(drain.x, 0.3, drain.z),
    armful: {
      weight: 0.5,
      get holding() { return stage === 'pulls' || stage === 'pops' || stage === 'carried' },
      get drag() { return stage === 'pulls' ? 0.12 + 0.46 * stretched() ** 2 : 0 },
      hug() {
        if (!this.holding) return null
        const { yaw, pitch } = clean.look
        grip.setFromEuler(tilt.set(clamp(pitch, -1, 0.6) * 0.6, yaw, 0))
        if (stage === 'carried') {
          goal.set(0, -0.6, -0.64).applyQuaternion(grip).add(camera.position)
          const k = smooth(0, 0.3, since)
          coils.position.lerpVectors(from.at, goal, k)
          coils.quaternion.slerpQuaternions(from.turn, grip, k)
          hands.forEach((hand, i) => hand.set(i ? 0.2 : -0.2, 0.05, 0.05).applyQuaternion(grip).add(coils.position))
          return { hands, turn: grip }
        }
        const effort = world.calm ? 0 : Math.sin(game.time() * 8) * 0.015 * stretched()
        end.set(0.12, -0.3 + effort, -0.46).applyQuaternion(grip).add(camera.position)
        hands.forEach((hand, i) => hand.set(i ? 0.19 : 0.06, i ? -0.35 + effort : -0.31 + effort, i ? -0.36 : -0.45).applyQuaternion(grip).add(camera.position))
        return { hands, turn: grip }
      },
      press() {
        if (stage !== 'carried') return
        squash.speed = -3
        sound.squeaky()
        if (!screen.busy) say(SOCKRATES, 'carried')
      },
      release() {},
      leave() {
        if (stage === 'pulls') lose()
        else if (stage === 'carried') say(TUMBELINA, 'hers')
      },
      job(ray) {
        if (stage !== 'carried') return stage === 'pulls' ? { words: 'let go of him', run: () => lose() } : null
        return close(ray, goal.set(LAUNDRY.dryer.x, 0.75, LAUNDRY.dryer.z - 0.2), 0.6, 3.1) ? { words: 'give Tumbelina her sock', run: give } : null
      },
    },
    seek() {
      if (stage === 'still') particles.stars(toeAt, 26, 0.5)
    },
    mutter() {
      if (stage !== 'pulls' && stage !== 'carried') return false
      say(SOCKRATES, stage === 'carried' ? 'carried' : 'poked')
      return true
    },

    reset() {
      if (stage === 'pulls') {
        game.handsFree()
        lose(true)
      } else if (stage !== 'still' && stage !== 'dry') settle()
      later = []
    },
    // The way things are when he comes in.
    show() {
      this.reset()
      rings = []
      twist = draining = 0
      leash = null
      if (invited() && !state().over) {
        go('still')
        level = 1
        launch()
        const again = Boolean(mine()?.again)
        scarves[0].visible = again
        scarves[1].visible = false
        return
      }
      level = 0
      settle()
      bill.body.visible = scarves[0].visible
    },
    showAll() {
      for (const part of [tube, toe.head, coils, bill.body, lake, jelly, ...scarves]) part.visible = true
    },
    turned() {},
    // The task is done: he's out.
    out() {
      soil('tide')
      later.push(
        [0.15, () => soil('whirl')], // one at a time, or the picture stutters
        [0.9, () => screen.hint('He is Tumbelina\'s long-lost SOCK! Bring him back to <b>Tumbelina</b>, the pink dryer, and press <kbd>E</kbd>', 14)],
      )
    },

    // What the free hand could do here.
    hand(ray) {
      if (stage !== 'still' || !mayStart() || screen.talking || here() !== 'laundry') return null
      return close(ray, toe.head.position, 0.34) || close(ray, goal.set(drain.x, 0.1, drain.z), 0.3) ? { words: 'grab the stripy thing', run: grab } : null
    },
    guide() {
      if (stage === 'pulls') return V(OUTSIDE.gate.x, 1.6, OUTSIDE.gate.z)
      if (stage === 'carried') return V(LAUNDRY.dryer.x, 1.5, LAUNDRY.dryer.z - 0.2)
      if (stage === 'still' && session().chosen() === ID && here() === 'laundry') return goal.copy(toe.head.position).setY(high() + 0.5)
      return null
    },

    update(dt, t, { mouth: voice, drawn }) {
      since += dt
      for (const each of later) if ((each[0] -= dt) <= 0) each[1]()
      later = later.filter(([left]) => left > 0)
      const { body } = clean
      const seen = drawn.includes('laundry')

      // --- Him ---
      if (stage === 'pulls') {
        const before = leash.length()
        leash.pull({ x: body.x, y: body.y, z: body.z })
        const now = leash.length()
        const far = stretched()
        if (now > before + 0.0005 && (creak -= dt * (1 + far)) <= 0) {
          creak = 0.34
          sound.stretch(far)
        }
        // A philosopher finishes his thought before he starts the next one.
        const news = SOCKRATES.stretches.find(({ at }) => at > told)
        if (news && news.at <= far && !screen.busy) {
          told = news.at
          screen.say(SOCKRATES, news.text)
          if (told > 0.5) screen.hint('He is still COMING! Keep walking!', 6)
        }
        if (now >= NEEDED) pop()
      }
      if (stage === 'pops' && since > POPS) {
        go('carried')
        from.at.copy(end)
        from.turn.copy(camera.quaternion)
        leash = null
        sound.fwump()
        clean.reachFor(() => coils.position, 0.2)
        say(SOCKRATES, 'out')
      }
      if (stage === 'given') {
        const k = smooth(0, GIVING, since)
        coils.position.lerpVectors(from.at, goal.copy(SEAT).setY(1.1), k)
        coils.position.y += Math.sin(k * Math.PI) * 0.35
        coils.quaternion.copy(from.turn)
        coils.rotateY(world.calm ? 0 : k * 8)
        coils.scale.setScalar(1 - 0.55 * k)
      } else coils.scale.setScalar(1)
      coils.visible = stage === 'carried' || stage === 'given'
      tube.visible = (stage === 'still' && seen) || ((stage === 'pulls' || stage === 'pops') && Boolean(leash))
      const { head, look, lips } = toe
      const tall = clamp(squash.update(dt), 0.7, 1.3)
      twang.update(dt)
      head.scale.set(1 + (1 - tall) * 0.5, tall, 1 + (1 - tall) * 0.5)
      if (stage === 'still') {
        if (seen) dangle(t)
        head.position.copy(toeAt)
        head.rotation.set(-0.35, Math.atan2(camera.position.x - toeAt.x, camera.position.z - toeAt.z), world.calm ? 0 : Math.sin(t * 1.1) * 0.14)
      } else if (leash) {
        stretchOut(t, stage === 'pops' ? clamp(since / POPS) * 0.96 : 0)
        head.position.copy(end).add(spot.set(0, 0.055, -0.02).applyQuaternion(grip))
        head.quaternion.copy(grip).multiply(turn.setFromEuler(flip.set(-0.25, world.calm ? 0.25 : 0.25 + Math.sin(t * 5) * 0.1, 0)))
      } else if (coils.visible) {
        head.position.copy(spot.set(0, 0.33, 0.02).multiplyScalar(coils.scale.x).applyQuaternion(coils.quaternion)).add(coils.position)
        head.quaternion.copy(coils.quaternion).multiply(turn.setFromEuler(flip.set(-0.3, world.calm ? 0 : Math.sin(t * 1.3) * 0.2, 0)))
      } else {
        head.position.copy(SEAT)
        head.rotation.set(0.1, Math.PI + Math.sin(t * 0.5) * (world.calm ? 0 : 0.2), 0)
      }
      head.visible = stage !== 'dry' ? stage !== 'still' || seen : scarves[0].visible && seen
      talkers.sock = voice.speaker === SOCKRATES ? voice.open : 0
      lips.scale.y = 0.28 + talkers.sock * 0.95
      if (head.visible) look.forEach((eye) => eye.update(dt, world.lookAt))

      // --- The water ---
      // It waits for him to come and see. For a while.
      if (level && ['pops', 'carried', 'given', 'dry'].includes(stage) && !draining && (here() === 'laundry' || since > 25)) {
        draining = 0.001
        sound.swallow(DRAINS)
      }
      if (draining && level) {
        draining += dt
        level = 1 - smooth(0.4, DRAINS, draining)
        if (seen && Math.random() < dt * 12) particles.bubbles(spot.set(drain.x + (Math.random() - 0.5) * 0.5, high() * 0.6, drain.z + (Math.random() - 0.5) * 0.5), 2, 0.5)
        if (draining >= DRAINS) {
          level = draining = 0
          sound.burp()
          admiral.gone = 1
          bill.body.visible = false
          later.push([1.6, () => {
            // Nobody knows how he got up there.
            bill.body.visible = true
            sound.quack()
            particles.stars(PERCH, 20, 0.4)
          }])
        }
      }
      lake.visible = level > 0
      if (stage !== 'dry' || level) bill.body.visible = level > 0
      if (lake.visible && seen) {
        waves(dt, t)
        drift(dt, t)
        // Wading, and going in and out through the wall of it.
        const inside = body.y < 0.5 && body.x > minX && body.x < maxX && body.z > minZ - 0.1
        if (inside !== dunked && Math.abs(body.x - DOOR.x) < 0.7 && Math.abs(body.z - minZ) < 0.5) {
          wobble.speed = 9
          sound.bloop()
          sound.slosh()
          particles.bubbles(spot.set(DOOR.x, high() * 0.8, minZ - 0.1), 20, 0.9)
        }
        dunked = inside
        const pace = Math.hypot(body.x - last.x, body.z - last.z) / Math.max(dt, 0.001)
        if (inside && level > 0.15 && pace > 0.6 && (wade -= dt * pace) <= 0) {
          wade = 0.95
          ripple(body.x, body.z)
          sound.slosh()
        }
      }
      last.copy(body)
      if (!level) {
        bill.body.position.copy(PERCH)
        bill.body.rotation.set(0, Math.PI + 0.35 + (world.calm ? 0 : Math.sin(t * 0.6) * 0.1), 0)
        bill.body.scale.setScalar(0.92)
      }
      talkers.bill = voice.speaker?.name === ADMIRAL.name ? voice.open : 0
      bill.lips.scale.y = 0.28 + talkers.bill * 0.95
      if (bill.body.visible && seen) bill.look.forEach((eye) => eye.update(dt, world.lookAt))
    },
    parts: { lake, tube, toe, coils, bill, fleet, scarves, get level() { return level }, get stage() { return stage }, get draining() { return draining }, get stretched() { return stretched() } },
  }
}
const last = V()
