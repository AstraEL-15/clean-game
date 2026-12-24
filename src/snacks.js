// The snack stand: brave little Bananos and one very awake can.
import * as THREE from 'three'
import { COLORS, GooglyEye, Spring, box, clamp, group, mesh, painting, toon } from './look.js'
import { BANANO, CANDICE, PLAN, SNACKS } from './content.js'

const { stand: STAND } = PLAN
const TOP = STAND.top
const GRABBED = 0.3 // seconds into a snack when the hand has it
const BITES = [0.62, 0.84, 1.06]
const FLUNG = 1.25
const FLIGHT = 0.6
export const SNACK_TIME = 1.55 // how long the hand is busy

const AROUND = 16
const ALONG = 22
const BEND = 0.21
// Where a banana's middle is at a height from 0 to 1, and how thick it is there.
const spine = (s) => {
  const a = (s - 0.5) * 1.7
  return [BEND * (Math.cos(a) - 0.8), BEND * (Math.sin(a) + 0.752)]
}
const girth = (s) => 0.054 * Math.sin(Math.PI * (0.06 + 0.88 * s)) ** 0.42

export function bananaSkin() {
  const spots = []
  const index = []
  for (let row = 0; row <= ALONG; row++) {
    const s = row / ALONG
    const [x, y] = spine(s)
    const lean = (s - 0.5) * 1.7
    for (let i = 0; i < AROUND; i++) {
      const a = (i / AROUND) * Math.PI * 2
      const r = girth(s) * (1 + 0.05 * Math.cos(a * 5)) // bananas have edges
      spots.push(x + Math.cos(a) * r * Math.cos(lean), y + Math.cos(a) * r * Math.sin(lean), Math.sin(a) * r)
      if (row < ALONG) {
        const [b, c] = [row * AROUND + i, row * AROUND + ((i + 1) % AROUND)]
        index.push(b, b + AROUND, c, c, b + AROUND, c + AROUND)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

export function banano(flip) {
  const yellow = toon(0xffd93b, { rim: 0.5, side: THREE.DoubleSide })
  const brown = toon(0x7a4a1e)
  const skin = mesh(bananaSkin(), yellow)
  const flesh = mesh(new THREE.SphereGeometry(1, 18, 12), toon(0xfff3c4, { rim: 0.4 }))
  flesh.visible = false
  const stalk = mesh(new THREE.CylinderGeometry(0.013, 0.019, 0.05, 10), brown, [spine(1)[0] - 0.012, spine(1)[1] + 0.02, 0], [0, 0, 0.75])
  const [ex, ey] = spine(0.64)
  const eyes = [-0.032, 0.032].map((x) => {
    const eye = new GooglyEye(0.034, 0xe0a91f)
    eye.position.set(ex + x, ey, 0.045)
    return eye
  })
  const [mx, my] = spine(0.47)
  const smile = mesh(new THREE.TorusGeometry(0.024, 0.006, 8, 18, Math.PI), new THREE.MeshBasicMaterial({ color: COLORS.ink }), [mx, my, 0.053], [0, 0, Math.PI], { cast: false })
  // A cape, because he is a hero.
  const cloth = new THREE.PlaneGeometry(0.15, 0.19, 6, 8).translate(0, -0.085, 0)
  const p = cloth.attributes.position
  for (let i = 0; i < p.count; i++) {
    const down = -p.getY(i) / 0.18
    p.setXYZ(i, p.getX(i) * (0.6 + 0.55 * down), p.getY(i), -0.052 - 0.035 * down + 0.012 * Math.cos(p.getX(i) * 55) * down)
  }
  cloth.computeVertexNormals()
  const [cx, cy] = spine(0.5)
  const cape = mesh(cloth, toon(COLORS.pink, { side: THREE.DoubleSide, rim: 0.4 }), [cx, cy + 0.03, 0])
  const collar = mesh(new THREE.TorusGeometry(0.053, 0.0085, 8, 24).rotateX(Math.PI / 2), toon(COLORS.pink), [cx, cy + 0.025, 0])
  const whole = group(skin, flesh, stalk, smile, cape, collar, ...eyes)
  const peel = group(...[0, 1, 2, 3].map((i) => {
    const strip = group(mesh(new THREE.CapsuleGeometry(0.021, 0.1, 6, 12).scale(1, 1, 0.4).translate(0, -0.06, 0), yellow, [0, 0, 0], [-0.75, 0, 0]))
    strip.rotation.y = (i * Math.PI) / 2
    return strip
  }), mesh(new THREE.CapsuleGeometry(0.02, 0.05, 6, 12), yellow, [0, 0.03, 0]), mesh(new THREE.SphereGeometry(0.015, 10, 8), brown, [0, 0.075, 0]))
  whole.scale.x = flip
  return {
    whole,
    rubbish: peel,
    eyes,
    // Eaten from the top. bites: 0 to 3
    show(bites) {
      const left = [1, 0.72, 0.42, 0][bites]
      const rows = Math.round(ALONG * left)
      skin.geometry.setDrawRange(0, rows * AROUND * 6)
      flesh.visible = bites > 0
      if (rows) {
        const [x, y] = spine(rows / ALONG)
        const r = girth(rows / ALONG) * 0.93
        flesh.position.set(x, y, 0)
        flesh.scale.set(r, r * 0.6, r)
      }
      stalk.visible = bites < 1
      eyes.forEach((eye) => (eye.visible = bites < 1))
      smile.visible = cape.visible = collar.visible = bites < 2
      whole.visible = bites < 3
      peel.visible = bites === 3
    },
  }
}

export function candice() {
  const label = painting(256, 128, (g) => {
    g.fillStyle = '#22a39f'
    g.fillRect(0, 0, 256, 128)
    g.fillStyle = '#ffd21f'
    g.beginPath()
    for (let i = 0; i <= 16; i++) g.lineTo(i * 16, i % 2 ? 84 : 104)
    g.lineTo(256, 128)
    g.lineTo(0, 128)
    g.fill()
    g.fillStyle = '#fff'
    g.font = '400 30px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.textAlign = 'center'
    for (const x of [64, 192]) g.fillText('ZOOM', x, 78)
  })
  const metal = toon(COLORS.chrome, { rim: 0.6 })
  const eyes = [-0.034, 0.034].map((x) => {
    const eye = new GooglyEye(0.037, 0x137684)
    eye.position.set(x, 0.165, 0.05)
    return eye
  })
  const can = () => [
    mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.18, 30, 1, true), toon(0xffffff, { map: label, rim: 0.4 }), [0, 0.105, 0], [0, -Math.PI / 2, 0]),
    mesh(new THREE.CylinderGeometry(0.05, 0.064, 0.022, 30), metal, [0, 0.206, 0]),
    mesh(new THREE.CylinderGeometry(0.064, 0.05, 0.016, 30), metal, [0, 0.008, 0]),
    mesh(new THREE.TorusGeometry(0.016, 0.005, 6, 14).rotateX(Math.PI / 2), metal, [0, 0.22, 0.012]),
  ]
  const straw = group(
    mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.12, 10), toon(COLORS.pink), [0, 0.06, 0]),
    mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.06, 10), toon(0xffffff), [0.024, 0.133, 0], [0, 0, -1]),
  )
  straw.position.set(-0.02, 0.2, 0)
  const whole = group(...can(), straw, ...eyes)
  const crushed = group(...can())
  crushed.children.forEach((part) => (part.position.y -= 0.1))
  crushed.scale.set(1.15, 0.42, 1.15)
  return {
    whole,
    rubbish: crushed,
    eyes,
    show(bites) {
      whole.visible = bites < 3
      crushed.visible = bites === 3
    },
  }
}

export function createSnacks({ onBite, onFling, onEaten }) {
  // The stand, with a stripy roof. Built facing you, then turned to face the room.
  const wood = toon(COLORS.glove, { rim: 0.4 })
  const sign = painting(512, 256, (g) => {
    g.fillStyle = '#ff5f93'
    g.beginPath()
    g.roundRect(8, 8, 496, 240, 46)
    g.fill()
    g.fillStyle = '#fff'
    g.textAlign = 'center'
    g.font = '400 128px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.fillText('SNACKS', 256, 146)
    g.font = '400 42px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.fillText('they want you to', 256, 206)
  })
  const [wide, deep] = [STAND.maxZ - STAND.minZ, STAND.maxX - STAND.minX]
  const stripes = 7
  const awning = Array.from({ length: stripes }, (_, i) => {
    const w = (wide + 0.12) / stripes
    const paint = toon(i % 2 ? 0xffffff : COLORS.pink, { rim: 0.3 })
    const x = (i - (stripes - 1) / 2) * w
    return group(
      mesh(box(w + 0.002, 0.03, 0.5, 0.012), paint, [x, TOP + 0.79, 0.08], [0.42, 0, 0]),
      mesh(new THREE.CylinderGeometry(w / 2, w / 2, 0.026, 20, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), paint, [x, TOP + 0.695, 0.3]),
    )
  })
  const root = group(
    mesh(box(wide, TOP - 0.06, deep - 0.04, 0.05, 0.006), wood, [0, (TOP - 0.06) / 2, 0]),
    mesh(box(wide + 0.07, 0.07, deep + 0.05, 0.03, 0.004), toon(COLORS.wood), [0, TOP - 0.035, 0]),
    mesh(new THREE.PlaneGeometry(wide * 0.86, wide * 0.43), toon(0xffffff, { map: sign, transparent: true, rim: 0 }), [0, TOP * 0.5, deep / 2 - 0.014], [0, 0, 0.03], { cast: false }),
    ...[-1, 1].map((side) => mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.86, 12), toon(0xffffff), [side * (wide / 2 - 0.03), TOP + 0.42, -deep / 2 + 0.06])),
    ...awning,
  )
  root.position.set((STAND.minX + STAND.maxX) / 2, 0, (STAND.minZ + STAND.maxZ) / 2)
  root.rotation.y = -Math.PI / 2
  const all = group(root)

  const items = SNACKS.map((snack, i) => {
    const look = snack.kind === 'can' ? candice() : banano(i % 2 ? -1 : 1)
    const home = new THREE.Vector3(root.position.x - 0.02, TOP, STAND.minZ + 0.15 + i * 0.235)
    const body = group(look.whole, look.rubbish)
    all.add(body)
    return { ...snack, ...look, home, body, squash: new Spring(1, 230, 9), phase: i * 1.9, t: -1, bites: 0, eaten: false }
  })
  const bananos = items.filter((item) => item.kind === 'banano')
  const can = items.find((item) => item.kind === 'can')
  const talking = new Map()
  const middle = new THREE.Vector3()
  const spot = new THREE.Vector3()
  const from = new THREE.Vector3()
  const turn = new THREE.Quaternion()
  const tilt = new THREE.Euler()
  const facing = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -Math.PI / 2, 0))
  const there = (item) => !item.eaten && item.t < 0
  let time = 0

  const jolt = (some, world, at) => {
    for (const item of some.filter(there)) {
      item.squash.speed = -5
      item.eyes.forEach((eye) => eye.kick(4 - Math.random() * 8, 7))
    }
    world.particles.stars(at, 3, 0.2)
  }

  return {
    root: all,
    items,
    collider: { minX: STAND.minX - 0.03, maxX: STAND.maxX + 0.05, minZ: STAND.minZ - 0.03, maxZ: STAND.maxZ + 0.03 },
    top: new THREE.Vector3(root.position.x - 0.24, TOP + 0.98, root.position.z),
    pokeables: [
      {
        who: BANANO, radius: 0.24,
        get gone() { return !bananos.some(there) },
        get center() {
          const left = bananos.filter(there)
          middle.set(0, 0, 0)
          for (const { home } of left) middle.addScaledVector(home, 1 / left.length)
          return middle.clone().setY(TOP + 0.15)
        },
        react(world) { jolt(bananos, world, this.center) },
      },
      {
        who: CANDICE, radius: 0.13, center: can.home.clone().setY(TOP + 0.12),
        get gone() { return !there(can) },
        react(world) { jolt([can], world, this.center) },
      },
    ],
    set talking({ who, open }) {
      talking.clear()
      talking.set(who, open)
    },
    // The snack you're pointing at, if it's close enough.
    aim(ray) {
      let best = null
      for (const item of items.filter(there)) {
        spot.copy(item.home).setY(TOP + 0.14)
        const along = spot.clone().sub(ray.origin).dot(ray.direction)
        const miss = ray.distanceToPoint(spot)
        if (along > 0 && along < 3 && miss < 0.2 && (!best || miss < best.miss)) best = { item, miss }
      }
      return best?.item ?? null
    },
    get busy() { return items.some((item) => item.t >= 0 && item.t < SNACK_TIME) },
    // It goes in his pocket, so it's gone from here. Says which one that was.
    pack(id) {
      const item = items.find((each) => each.id === id)
      item.eaten = true
      return item
    },
    eat(id) {
      const item = items.find((each) => each.id === id)
      item.t = 0
      item.squash.speed = 5
      return item
    },
    // Where the hand should be: at the snack, then at Clean's mouth.
    handSpot(item, mouth) {
      return item.t < GRABBED + 0.03 ? spot.copy(item.home).setY(TOP + 0.1) : mouth
    },
    // left: the ids of the snacks nobody has eaten yet.
    restock(left) {
      for (const item of items) Object.assign(item, { t: -1, bites: 0, eaten: !left.includes(item.id) })
      items.forEach((item) => (item.squash.value = 0.2))
    },
    // hand: the hand doing the eating. bin: where the rubbish flies. wanted: Clean is tired.
    update(dt, { hand, yaw, bin, lookAt, wanted, calm }) {
      time += dt
      for (const item of items) {
        const { body, home, eyes, squash, phase } = item
        body.visible = !item.eaten
        if (item.eaten) continue
        const before = item.t
        if (item.t >= 0) item.t += dt
        const { t } = item
        const passed = (moment) => before >= 0 && before < moment && t >= moment
        BITES.forEach((moment, i) => {
          if (!passed(moment)) return
          item.bites = i + 1
          squash.speed = -3
          onBite(item, i)
        })
        if (passed(FLUNG)) {
          from.copy(body.position)
          onFling(item, FLIGHT)
        }
        item.show(item.bites)
        if (t >= FLUNG + FLIGHT) {
          item.eaten = true
          onEaten(item)
          continue
        }
        const jitter = calm ? 0 : item.kind === 'can' ? 0.004 : 0
        if (t < GRABBED) {
          // Can't wait. Hops about when Clean needs a snack.
          const hop = wanted && !calm ? Math.abs(Math.sin(time * 6 + phase)) * 0.055 : 0
          body.position.set(home.x + Math.sin(time * 71) * jitter, home.y + hop, home.z + Math.sin(time * 83) * jitter)
          body.quaternion.copy(facing).multiply(turn.setFromEuler(tilt.set(0, 0, calm ? 0 : Math.sin(time * 2 + phase) * 0.07)))
        } else if (t < FLUNG) {
          const chew = Math.sin(clamp((t - GRABBED) / 0.2) * Math.PI) * 0.03
          body.position.set(hand.x, hand.y + 0.015 + chew, hand.z)
          const tip = item.kind === 'can' ? -1.1 * clamp((t - 0.45) / 0.25) : -0.35
          body.quaternion.setFromEuler(tilt.set(tip, yaw + 0.3, 0.12, 'YXZ'))
          tilt.order = 'XYZ'
        } else {
          const k = (t - FLUNG) / FLIGHT
          body.position.lerpVectors(from, bin, k)
          body.position.y += Math.sin(k * Math.PI) * 0.55
          if (!calm) body.quaternion.setFromEuler(tilt.set(k * 9, k * 5, 0))
        }
        const speaks = talking.get(item.kind === 'can' ? CANDICE : BANANO) ?? 0
        const tall = clamp(squash.update(dt), 0.3, 1.5) + (t < 0 ? speaks * 0.09 * (0.5 + 0.5 * Math.sin(phase)) : 0)
        body.scale.set(1 + (1 - tall) * 0.5, tall, 1 + (1 - tall) * 0.5)
        for (const eye of eyes) {
          eye.happy = wanted && t < 0 && item.kind === 'banano' && Math.sin(time * 1.3 + phase) > 0.4
          eye.update(dt, lookAt)
        }
      }
    },
  }
}
