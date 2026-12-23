// Bedward, a bed who has never once been made.
import * as THREE from 'three'
import { COLORS, GooglyEye, Spring, box, clamp, ease, group, mesh, mix, painting, smooth, toon } from './look.js'
import { BEDWARD, PLAN } from './content.js'

const { minX, maxX, minZ, maxZ, top: TOP } = PLAN.bed
const WIDTH = maxX - minX - 0.04
const LENGTH = maxZ - minZ
const ACROSS = 30
const ALONG = 34
const OVERHANG = 0.17

const quilt = () => painting(256, 384, (g, w, h) => {
  const patches = ['#ff5f93', '#ffd21f', '#f96a12', '#8c5bd6', '#37b6ff', '#fff3d6']
  for (let y = 0; y < 9; y++) {
    for (let x = 0; x < 6; x++) {
      g.fillStyle = patches[(x * 2 + y * 3 + ((x * y) % 2)) % 6]
      g.fillRect((x * w) / 6, (y * h) / 9, w / 6, h / 9)
      g.setLineDash([5, 4])
      g.strokeStyle = 'rgba(255, 255, 255, .85)'
      g.lineWidth = 2
      g.strokeRect((x * w) / 6 + 4, (y * h) / 9 + 4, w / 6 - 8, h / 9 - 8)
    }
  }
  g.fillStyle = '#fff3d6'
  g.fillRect(0, 0, w, 34) // the folded-down edge
})
const pinstripe = () => painting(128, 128, (g) => {
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, 128, 128)
  g.fillStyle = '#a9e6dc'
  for (let i = 0; i < 8; i++) g.fillRect(i * 16, 0, 6, 128)
})

// A cover: a crumpled heap at the foot of the bed that smooths out as it is pulled up.
class Cover extends THREE.Mesh {
  constructor(map, layer, reach) {
    super(new THREE.PlaneGeometry(1, 1, ACROSS, ALONG), toon(0xffffff, { map, side: THREE.DoubleSide, rim: 0.2 }))
    this.castShadow = this.receiveShadow = true
    this.layer = layer
    this.reach = reach // how close to the headboard it ends
    this.pull = new Spring(0, 90, 11)
    this.flap = 0
    this.time = 0
    this.shape(0)
  }
  shape(up) {
    const p = this.geometry.attributes.position
    const mess = clamp(1 - up)
    const foot = LENGTH / 2 - 0.02
    const half = WIDTH / 2 + 0.012 + this.layer * 0.012
    this.edge = mix(foot - 0.72 + this.layer * 0.12, -LENGTH / 2 + this.reach, up)
    let i = 0
    for (let row = 0; row <= ALONG; row++) {
      const v = 1 - row / ALONG // 1 at the top edge, 0 at the foot
      for (let col = 0; col <= ACROSS; col++) {
        const u = (col / ACROSS) * 2 - 1
        const out = u * (half + OVERHANG * (1 - 0.45 * mess))
        const over = Math.max(0, Math.abs(out) - half) // how far this bit hangs down the side
        // Fat, soft rolls of cloth, all pushed down to the foot of the bed.
        const wave = Math.sin(v * 13 + u * 2.6 + this.layer * 1.4) * 0.62 + Math.sin(u * 5.5 - v * 6 + this.layer) * 0.3 + Math.sin(v * 21 - u * 4) * 0.14
        const heap = mess * (0.1 + 0.055 * this.layer + 0.075 * wave) * Math.sin(clamp(v * 1.04) * Math.PI * 0.8 + 0.35)
        const flutter = this.flap * 0.085 * Math.sin(v * 8 - this.time * 17) * v
        const x = Math.sign(out) * Math.min(Math.abs(out), half) + mess * 0.07 * Math.sin(v * 6 + this.layer * 2)
        const y = TOP + 0.012 + this.layer * 0.016 + (over ? -over + 0.012 * Math.sin(v * 26) : heap + flutter + 0.004 * wave)
        const z = mix(foot, this.edge, v) + mess * v * (0.17 * u + 0.07 * Math.sin(u * 4 + this.layer * 2)) - (over ? 0 : mess * 0.035 * Math.cos(v * 13 + u * 2.6))
        p.setXYZ(i++, x, y, z)
      }
    }
    p.needsUpdate = true
    this.geometry.computeVertexNormals()
  }
  update(dt, up, calm) {
    this.pull.target = up
    this.flap = Math.max(0, this.flap - dt * 1.7)
    const still = Math.abs(this.pull.value - up) < 0.0005 && Math.abs(this.pull.speed) < 0.001 && !this.flap
    if (still && this.settled) return
    this.settled = still
    this.time += calm ? 0 : dt
    this.shape(clamp(this.pull.update(dt), -0.05, 1.03))
  }
}

export function createBed() {
  const wood = toon(0x37a6ff, { rim: 0.5 })
  const dark = toon(0x1f6fd0, { rim: 0.4 })
  const back = -LENGTH / 2
  const sheet = new Cover(pinstripe(), 0, 0.42)
  const blanket = new Cover(quilt(), 1, 0.62)
  const eyes = [-0.17, 0.17].map((x) => {
    const eye = new GooglyEye(0.112, 0x1f6fd0, { sleepy: 0.5 })
    eye.position.set(x, 1.02, back + 0.075)
    return eye
  })
  const mouth = mesh(new THREE.SphereGeometry(0.06, 20, 14).scale(1, 0.8, 0.3), new THREE.MeshBasicMaterial({ color: 0x0f2f63 }), [0, 0.84, back + 0.062], [0, 0, 0], { cast: false })
  // A floppy nightcap: a cone that flops over to one side.
  const floppy = new THREE.ConeGeometry(0.15, 0.5, 28, 14, true).translate(0, 0.25, 0)
  const lean = (height) => 0.36 * clamp(height / 0.5) ** 2
  const rise = (height) => height * (1 - 1.7 * lean(height))
  {
    const p = floppy.attributes.position
    for (let i = 0; i < p.count; i++) {
      const h = p.getY(i)
      p.setXYZ(i, p.getX(i) + lean(h), rise(h) + 0.006 * Math.sin(h * 60), p.getZ(i))
    }
    floppy.computeVertexNormals()
  }
  const stars = painting(256, 128, (g) => {
    g.fillStyle = '#8c5bd6'
    g.fillRect(0, 0, 256, 128)
    g.fillStyle = '#ffd21f'
    for (let i = 0; i < 14; i++) {
      g.beginPath()
      g.arc((i * 73) % 256, 14 + ((i * 41) % 108), 7, 0, 7)
      g.fill()
    }
  })
  const cap = group(
    mesh(new THREE.TorusGeometry(0.15, 0.036, 12, 28).rotateX(Math.PI / 2), toon(0xffd21f)),
    mesh(floppy, toon(0xffffff, { map: stars, side: THREE.DoubleSide, rim: 0.4 })),
  )
  const pom = mesh(new THREE.SphereGeometry(0.058, 18, 14), toon(0xffd21f), [lean(0.5) + 0.005, rise(0.5) - 0.02, 0])
  cap.add(pom)
  cap.position.set(0.14, 1.245, back)
  cap.rotation.z = -0.12
  const slipper = toon(COLORS.pink, { rim: 0.6 })
  const feet = [[-1, -1], [1, -1], [-1, 1], [1, 1]].flatMap(([sx, sz]) => {
    const [x, z] = [sx * (WIDTH / 2 - 0.1), sz * (LENGTH / 2 - 0.13)]
    return [
      mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.2, 12), dark, [x, 0.17, z]),
      mesh(new THREE.SphereGeometry(0.085, 18, 14).scale(1.45, 0.72, 1), slipper, [x + 0.035, 0.055, z]),
      mesh(new THREE.SphereGeometry(0.032, 12, 10), toon(0xffffff), [x + 0.1, 0.115, z]),
    ]
  })
  const body = group(
    mesh(box(WIDTH + 0.05, 0.16, LENGTH, 0.05, 0.004), wood, [0, 0.27, 0]),
    mesh(box(WIDTH, 0.2, LENGTH - 0.05, 0.075, 0.004), toon(0xfff3d6), [0, TOP - 0.1, 0]),
    mesh(box(WIDTH + 0.07, 1.0, 0.11, 0.05, 0.008), wood, [0, 0.74, back]),
    mesh(box(WIDTH + 0.07, 0.3, 0.09, 0.04, 0.006), wood, [0, 0.4, LENGTH / 2 + 0.02]),
    sheet, blanket, ...eyes, mouth, cap,
  )
  const root = group(body, ...feet)
  root.position.set((minX + maxX) / 2, 0, (minZ + maxZ) / 2)

  const squash = new Spring(1, 190, 9)
  const face = new THREE.Vector3(root.position.x, 1.0, minZ + 0.05)
  const lying = new THREE.Box3(new THREE.Vector3(minX, 0.1, minZ), new THREE.Vector3(maxX, TOP + 0.16, maxZ))
  const at = new THREE.Vector3()
  let talking = 0
  let time = 0
  let awake = 0
  let made = false
  let tugged = blanket
  let finding = 0
  const orange = new THREE.Color(0xff5a05)
  for (const cover of [sheet, blanket]) cover.material.emissive = orange

  return {
    root,
    who: BEDWARD,
    center: face,
    radius: 0.32,
    top: 1.5,
    collider: { minX: minX - 0.05, maxX: maxX + 0.03, minZ: minZ - 0.06, maxZ: maxZ + 0.07 },
    find: () => (finding = 3.2),
    react() {
      squash.speed = -3.4
      awake = 3
      eyes.forEach((eye) => eye.kick(4 - Math.random() * 8, 7))
    },
    // Where on the covers you're pointing, or null.
    aim: (ray, reach = 2.9) => (ray.intersectBox(lying, at) && at.distanceTo(ray.origin) < reach ? at.clone() : null),
    // How high the covers are piled at a spot, for things lying on them.
    pileAt(x, z) {
      if (x < minX || x > maxX || z < minZ || z > maxZ) return 0
      return [sheet, blanket].reduce((high, cover) => (z - root.position.z > cover.edge - 0.12 ? Math.max(high, 0.03 + 0.2 * clamp(1 - cover.pull.value)) : high), 0)
    },
    // Starts a tug on 'sheet' or 'blanket'.
    tug(name) {
      tugged = name === 'sheet' ? sheet : blanket
      tugged.flap = 1
      squash.speed = 1.8
      awake = 2
    },
    bounce: () => (squash.speed = -3),
    // The top edge of the cover being pulled, for a hand to hold on to.
    edge: () => new THREE.Vector3(root.position.x + WIDTH * 0.32, TOP + 0.08, root.position.z + tugged.edge),
    // covers: how far up the sheet and blanket already are. done: the bed was made last time.
    reset(covers, done) {
      made = done
      for (const [cover, up] of [[sheet, covers.sheet], [blanket, covers.blanket]]) {
        Object.assign(cover.pull, { value: up, speed: 0 })
        cover.shape(up)
      }
    },
    celebrate() {
      made = true
      squash.speed = 3
    },
    middle: () => new THREE.Vector3(root.position.x, TOP + 0.15, root.position.z),
    set talking(amount) { talking = amount },
    update(dt, { covers, lookAt, calm }) {
      time += dt
      awake = Math.max(0, awake - dt)
      finding = Math.max(0, finding - dt)
      const glow = smooth(0, 0.5, finding) * smooth(3.2, 3, finding) * (calm ? 0.8 : 0.6 + 0.25 * Math.sin(time * 9))
      for (const [name, cover] of [['sheet', sheet], ['blanket', blanket]]) cover.material.emissiveIntensity = covers[name] < 1 ? glow : 0
      sheet.update(dt, covers.sheet, calm)
      blanket.update(dt, covers.blanket, calm)
      const tall = clamp(squash.update(dt), 0.75, 1.25)
      body.scale.set(1 + (1 - tall) * 0.25, tall, 1 + (1 - tall) * 0.25)
      const breath = calm ? 0 : Math.sin(time * 1.7)
      for (const eye of eyes) {
        eye.sleepy = ease(eye.sleepy, awake > 0 || talking > 0 ? 0.12 : 0.55, 8, dt)
        eye.happy = made && awake <= 0
        eye.update(dt, lookAt)
      }
      const wide = talking > 0 ? talking : 0.4 + 0.22 * breath
      mouth.scale.set(1 + 0.3 * wide, 0.35 + 1.1 * wide, 1)
      cap.rotation.z = -0.12 + 0.05 * breath
      pom.scale.setScalar(1 + 0.05 * breath)
    },
  }
}
