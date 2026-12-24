// The people in the story, seen from the outside. Everyone has a body, googly eyes, a mouth and four noodles.
import * as THREE from 'three'
import { glove } from './clean.js'
import { COLORS, GooglyEye, Spring, box, clamp, ease, group, lumpy, mesh, mix, painting, toon } from './look.js'
import { NoodleArm } from './noodle.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const FORWARD = V(0, 0, -1)
const ink = new THREE.MeshBasicMaterial({ color: 0x2b1745, side: THREE.DoubleSide })
const plain = { cast: false, receive: false }
const lathe = (points, around = 40, ...arc) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), around, ...arc)
// The same, with every corner rounded off.
const turned = (points, around = 44) => lathe(new THREE.SplineCurve(points.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(points.length * 5).map(({ x, y }) => [Math.max(0, x), y]), around)
const ball = (r, x = 1, y = 1, z = 1) => new THREE.SphereGeometry(r, 26, 18).scale(x, y, z)

// smile: 1 is delighted, -1 is crushed. open: 0 to 1.
class Mouth extends THREE.Group {
  constructor(width, { teeth = false } = {}) {
    super()
    this.width = width
    this.line = mesh(new THREE.TorusGeometry(width * 0.5, width * 0.085, 8, 24, Math.PI), ink, [0, 0, 0], [0, 0, 0], plain)
    this.hole = mesh(ball(width * 0.5, 1, 1, 0.3), ink, [0, 0, 0], [0, 0, 0], plain)
    this.tongue = mesh(ball(width * 0.32, 1, 0.6, 0.3), new THREE.MeshBasicMaterial({ color: 0xff5f93 }), [0, 0, width * 0.08], [0, 0, 0], plain)
    this.teeth = mesh(box(width * 0.66, width * 0.2, width * 0.1, width * 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff }), [0, 0, width * 0.12], [0, 0, 0], plain)
    this.teeth.visible = teeth
    this.add(this.line, this.hole, this.tongue, this.teeth)
    this.smile = 0.7
    this.open = 0
    this.at = { smile: 0.7, open: 0 }
  }
  update(dt) {
    const { at, width } = this
    at.smile = ease(at.smile, this.smile, 14, dt)
    at.open = ease(at.open, this.open, 30, dt)
    const wide = at.open > 0.1
    this.line.visible = !wide
    this.hole.visible = this.tongue.visible = wide
    const bend = -0.75 * at.smile
    this.line.scale.y = Math.abs(bend) < 0.06 ? 0.06 : bend
    this.line.position.y = width * 0.22 * at.smile
    this.hole.scale.set(mix(0.72, 1, clamp(at.smile)), at.open * 0.95, 1)
    this.tongue.position.y = -width * 0.26 * at.open
    this.tongue.scale.y = at.open
    this.teeth.position.y = width * 0.32 * at.open
    this.teeth.scale.setScalar(wide && this.toothy ? 1 : 0.0001)
  }
}

// One person. Bodies stand on their own hips; hands and feet are given in the person's own space, where they face +Z.
export class Someone extends THREE.Group {
  constructor({ body, eyes, lid, sleepy = 0, mouth, brow, shoulders, skin, thick = 0.035, hand = 'ball', handSize = 1, hips = [0.1, 0.16], boots, bootSize = 1, reach = 0.5 }) {
    super()
    this.body = group(...[body].flat())
    this.add(this.body)
    this.hip = hips[1]
    this.reach = reach
    this.shoulders = [-1, 1].map((side) => V(side * shoulders[0], shoulders[1], shoulders[2] ?? 0))
    this.eyes = eyes.map(([x, y, z, r]) => {
      const eye = new GooglyEye(r, lid, { sleepy })
      eye.position.set(x, y, z)
      this.body.add(eye)
      return eye
    })
    this.sleepy = sleepy
    this.mouth = new Mouth(mouth[2], { teeth: Boolean(mouth[3]) })
    this.mouth.position.set(0, mouth[0], mouth[1])
    this.mouth.toothy = Boolean(mouth[3])
    this.body.add(this.mouth)
    this.brows = eyes.map(([x, y, z, r]) => {
      const one = mesh(new THREE.CapsuleGeometry(r * 0.15, r * 1.1, 4, 10), brow ?? ink, [x, y + r * 1.32, z + r * 0.72], [0, 0, Math.PI / 2], plain)
      one.userData = { side: Math.sign(x) || 1, y: y + r * 1.32, r }
      this.body.add(one)
      return one
    })
    const sleeve = skin
    this.arms = [-1, 1].map((side) => {
      const arm = new NoodleArm(sleeve, thick)
      const parts = hand === 'glove' ? glove(side) : { hand: group(mesh(ball(0.075), hand)), pose() {} }
      parts.hand.scale.multiplyScalar(handSize)
      this.add(arm, parts.hand)
      return { arm, ...parts, side, at: V(), cuff: hand === 'glove' ? 0.12 * handSize : 0 }
    })
    this.legs = [-1, 1].map((side) => {
      const leg = new NoodleArm(sleeve, thick * 1.05)
      const boot = group(
        mesh(box(0.13, 0.1, 0.2, 0.05), boots, [0, 0.05, 0.035]),
        mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.09, 18), boots, [0, 0.12, -0.01]),
      )
      boot.scale.setScalar(bootSize)
      this.add(leg, boot)
      return { leg, boot, side, hip: V(side * hips[0], hips[1] + 0.03, 0) }
    })
    this.hands = [V(), V()]
    this.feet = [V(), V()]
    this.squash = new Spring(1, 210, 11)
    this.look = V(0, 1, 5)
    this.hipWidth = hips[0]
    this.rest()
    this.settle()
  }

  // Standing around, arms hanging.
  rest() {
    const drop = this.shoulders[0].y + this.hip
    this.hands.forEach((hand, i) => hand.set(this.shoulders[i].x * 1.32, drop - this.reach * 0.78, 0.06))
    this.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * this.hipWidth * 1.05, 0, 0))
    this.body.position.set(0, this.hip, 0)
    this.body.rotation.set(0, 0, 0)
    this.smile = 0.7
    this.brow = 0 // -1 is worried, 1 is up to something
    this.lift = 0 // how high the brows go
    this.open = 0
    this.lean = 0
    this.curl = 0.25
    this.happy = false
    this.sleep = this.sleepy
    this.turns = [null, null]
    return this
  }
  // Puts the hands where they should be at once, instead of easing there.
  settle() {
    this.arms.forEach((arm, i) => arm.at.copy(this.hands[i]))
    this.snap = true
  }
  // Legs going. phase counts steps; run: how big they are.
  walk(phase, run = 1) {
    const swing = Math.PI * phase
    this.feet.forEach((foot, i) => {
      const a = swing + i * Math.PI
      foot.z = Math.sin(a) * 0.17 * run
      foot.y = Math.max(0, Math.cos(a)) * 0.1 * run
    })
    this.hands.forEach((hand, i) => (hand.z += Math.sin(swing + (1 - i) * Math.PI) * 0.16 * run))
    this.body.position.y = this.hip + Math.abs(Math.cos(swing)) * 0.035 * run
    this.body.rotation.z = Math.sin(swing) * 0.05 * run
    return this
  }
  // Puts a hand on a spot in the scene. k: how far it has got.
  touch(i, [x, y, z], k = 1) {
    this.updateMatrixWorld()
    this.hands[i].lerp(this.worldToLocal(V(x, y, z)), k)
    return this
  }
  // Moves the mouth if it's this person talking. mouth: { speaker, open }
  speak({ speaker, open }) {
    if (speaker && speaker === this.voice) this.open = open
  }
  kick(amount = 3) {
    this.squash.speed += amount
    for (const eye of this.eyes) eye.kick((Math.random() - 0.5) * 8, amount * 2)
  }

  update(dt, time) {
    const { body } = this
    const tall = clamp(this.squash.update(dt), 0.55, 1.6)
    body.scale.set(1 / Math.sqrt(tall), tall, 1 / Math.sqrt(tall))
    body.updateMatrix()
    this.mouth.smile = this.smile
    this.mouth.open = this.open
    this.mouth.update(dt)
    for (const eye of this.eyes) {
      Object.assign(eye, { nextBlink: this.eyes[0].nextBlink, blink: this.eyes[0].blink }) // both at once, or it's a wink
      eye.happy = this.happy
      eye.sleepy = this.sleep
      eye.update(dt, this.look)
      if (this.sleep > 0.9) {
        eye.pupil.visible = false
        eye.lid.rotation.x = 1.5
      }
    }
    for (const one of this.brows) {
      const { side, y, r } = one.userData
      one.position.y = y + r * 0.4 * this.lift - Math.abs(this.brow) * r * 0.1
      one.rotation.z = Math.PI / 2 + side * this.brow * 0.45
    }
    const shoulder = V()
    const bend = V()
    const way = V()
    this.arms.forEach((arm, i) => {
      const { side, at, hand } = arm
      at.lerp(this.hands[i], this.snap ? 1 : 1 - Math.exp(-24 * dt))
      shoulder.copy(this.shoulders[i]).applyMatrix4(body.matrix)
      const slack = Math.max(0.05, this.reach - shoulder.distanceTo(at)) * 0.75
      bend.lerpVectors(shoulder, at, 0.5)
      bend.x += side * slack
      bend.y -= slack * 0.75
      const wrist = way.copy(at).sub(bend).normalize()
      const end = at.clone().addScaledVector(wrist, -arm.cuff)
      hand.position.copy(at)
      if (this.turns[i]) hand.quaternion.copy(this.turns[i])
      else hand.quaternion.setFromUnitVectors(FORWARD, wrist)
      arm.arm.stretch(shoulder, bend, end)
      arm.elbow = bend.clone().lerp(shoulder, 0.35)
      arm.pose(this.curl, time, this.wiggle ?? 0)
    })
    this.legs.forEach(({ leg, boot, side, hip }, i) => {
      const foot = this.feet[i]
      boot.position.copy(foot)
      boot.rotation.x = -foot.y * 2.2
      boot.rotation.y = side * 0.22
      const top = hip.clone().add(V(body.position.x, body.position.y - this.hip, body.position.z))
      const low = foot.clone().add(V(0, 0.13, -0.01))
      leg.stretch(top, top.clone().lerp(low, 0.5).add(V(side * 0.02, 0, 0.03)), low)
    })
    this.snap = false
  }
}

const leafShape = (() => {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.quadraticCurveTo(0.09, 0.08, 0, 0.24)
  shape.quadraticCurveTo(-0.09, 0.08, 0, 0)
  return shape
})()
const leaf = (size = 1) => {
  const made = new THREE.ExtrudeGeometry(leafShape, { depth: 0.006, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 14 })
  const p = made.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + p.getY(i) ** 2 * 1.3 - Math.abs(p.getX(i)) * -0.6)
  made.computeVertexNormals()
  return made.scale(size, size, size)
}
const green = () => toon(0x4fc04a, { rim: 0.5 })
const foam = () => toon(0xf6fbff, { grain: 0.1, rim: 0.4, emissive: 0x7d93d8, emissiveIntensity: 0.3 })

// A drop of soap with a head of foam. The leaf is his mom's, the powdery freckles are his dad's.
export function createCleanKid(age = 'teen') {
  const { size, eye, foamy, legs, handSize } = {
    baby: { size: 0.46, eye: 0.135, foamy: 0.6, legs: 0.1, handSize: 0.62 },
    kid: { size: 0.8, eye: 0.115, foamy: 0.85, legs: 0.17, handSize: 0.86 },
    teen: { size: 1.12, eye: 0.102, foamy: 1.12, legs: 0.25, handSize: 0.86 },
    grown: { size: 1.36, eye: 0.1, foamy: 1.16, legs: 0.58, handSize: 0.86 }, // the same teen, as tall as he feels
  }[age]
  const skin = toon(COLORS.soap, { rim: 0.85, grain: 0.1 })
  const drop = mesh(turned([[0, 0], [0.13, 0.004], [0.24, 0.04], [0.305, 0.12], [0.325, 0.24], [0.3, 0.38], [0.24, 0.5], [0.16, 0.6], [0.08, 0.66], [0, 0.68]]), skin)
  const suds = foam()
  const curls = [[0, 0.66, 0, 0.13], [0.12, 0.6, 0.05, 0.1], [-0.13, 0.6, 0.04, 0.105], [0.02, 0.6, 0.13, 0.1], [0.07, 0.6, -0.12, 0.12], [-0.09, 0.62, -0.1, 0.115], [0.06, 0.76, 0.02, 0.085], [-0.05, 0.77, -0.02, 0.07], [0.19, 0.53, -0.02, 0.07], [-0.2, 0.53, -0.02, 0.075]]
  const hair = group(...curls.map(([x, y, z, r]) => mesh(ball(r * foamy), suds, [x, y + (foamy - 1) * 0.05, z])))
  const sprig = group(mesh(new THREE.CylinderGeometry(0.011, 0.014, 0.1, 8), toon(0x7a8f3a), [0, 0.04, 0]), mesh(leaf(0.95), green(), [0, 0.07, 0], [0.2, 0.3, -0.7]))
  sprig.position.set(0.04, 0.8 + (foamy - 1) * 0.1, 0)
  const freckle = foam()
  const freckles = [-1, 1].flatMap((side) => [[0.16, 0.265], [0.205, 0.295], [0.195, 0.235]].map(([x, y]) => mesh(ball(0.013), freckle, [side * x, y, Math.sqrt(0.322 ** 2 - x * x)], [0, 0, 0], plain)))
  const made = new Someone({
    body: [drop, hair, sprig, ...freckles],
    eyes: [[-0.112, 0.395, 0.235, eye], [0.112, 0.395, 0.235, eye]], lid: 0x7dcfd6,
    mouth: [0.235, 0.328, 0.13],
    shoulders: [0.27, 0.27], skin, thick: 0.036, hand: 'glove', handSize, reach: 0.56,
    hips: [0.12, legs], boots: toon(COLORS.glove, { grain: 0.08, rim: 0.55 }), bootSize: age === 'baby' ? 0.75 : 1,
  })
  made.scale.setScalar(size)
  made.hair = hair
  made.sprig = sprig
  made.skin = skin
  return made
}

// Plastic with something blue sloshing around in it.
function bottle(color, liquid, level) {
  const tilt = { value: 0 }
  const material = toon(0xffffff, {
    rim: 0.7, grain: 0.05,
    patch(shader) {
      Object.assign(shader.uniforms, { uTilt: tilt, uEmpty: { value: new THREE.Color(color) }, uFull: { value: new THREE.Color(liquid) } })
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', 'uniform float uTilt; uniform vec3 uEmpty; uniform vec3 uFull;\nvoid main() {')
        .replace('#include <color_fragment>', `#include <color_fragment>
          float line = vLocal.y - ${level.toFixed(3)} - vLocal.x * uTilt - sin(vLocal.x * 21.) * .006;
          diffuseColor.rgb = mix(mix(uFull * 1.12, uFull * .82, smoothstep(0., -.5, line)), uEmpty, smoothstep(-.006, .006, line));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), .8 * smoothstep(.022, .014, abs(line - .0)) * step(line, .014));`)
    },
  })
  return { material, tilt }
}
function sprayHead(size, nozzle) {
  const cap = toon(COLORS.glove, { rim: 0.5 })
  const pink = toon(0xff3d7f, { rim: 0.5 })
  const trigger = mesh(new THREE.TorusGeometry(0.09, 0.026, 10, 18, 1.5), pink, [0.1, -0.005, 0], [0, 0, -0.95])
  const head = group(
    mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.085, 28), cap, [0, 0.03, 0]),
    mesh(box(0.3, 0.17, 0.17, 0.07), cap, [0, 0.155, 0]),
    mesh(box(nozzle, 0.08, 0.1, 0.03), cap, [0.13 + nozzle / 2, 0.17, 0]),
    mesh(new THREE.CylinderGeometry(0.058, 0.052, 0.055, 18), pink, [0.15 + nozzle, 0.17, 0], [0, 0, Math.PI / 2]),
    trigger,
  )
  head.scale.setScalar(size)
  head.trigger = trigger
  return head
}

// Before he was Cleaner: a travel-size bottle with something on his cheek.
export function createSmudge() {
  const { material, tilt } = bottle(0xc9f1ff, 0x37b6ff, 0.33)
  const shell = mesh(lathe([[0, 0], [0.2, 0], [0.25, 0.02], [0.275, 0.08], [0.275, 0.36], [0.25, 0.46], [0.18, 0.54], [0.115, 0.58], [0.11, 0.62]]).scale(1, 1, 0.84), material)
  const head = sprayHead(0.88, 0.09)
  head.position.y = 0.62
  const dirt = toon(0x6b4128, { grain: 0.7, rim: 0 })
  const smudge = group(mesh(ball(0.05, 1.25, 0.8, 0.3), dirt, [0, 0, 0], [0, 0, 0.4], plain), mesh(ball(0.028, 1, 1, 0.35), dirt, [0.05, 0.035, 0], [0, 0, 0], plain), mesh(ball(0.02, 1, 1, 0.35), dirt, [-0.055, -0.03, 0], [0, 0, 0], plain))
  smudge.position.set(0.172, 0.2, 0.183)
  smudge.rotation.y = 0.72
  const made = new Someone({
    body: [shell, head, smudge],
    eyes: [[-0.105, 0.36, 0.185, 0.108], [0.105, 0.36, 0.185, 0.108]], lid: 0x2b9be0,
    mouth: [0.185, 0.232, 0.13, true],
    shoulders: [0.24, 0.27], skin: toon(0x2f7fe6, { rim: 0.5 }), thick: 0.034, hand: foam(), reach: 0.52,
    hips: [0.11, 0.16], boots: toon(0xff3d7f, { rim: 0.5 }),
  })
  made.scale.setScalar(0.82)
  made.head = head
  made.tilt = tilt
  return made
}

// And after. He covered the smudge with a gold star, and hopes nobody asks.
export function createCleaner() {
  const { material, tilt } = bottle(0x7fdcff, 0x1b8cff, 0.93)
  const shape = [[0, 0], [0.2, 0], [0.25, 0.02], [0.275, 0.1], [0.315, 0.38], [0.375, 0.68], [0.385, 0.8], [0.34, 0.91], [0.22, 0.99], [0.125, 1.04], [0.12, 1.1]]
  const shell = mesh(lathe(shape).scale(1, 1, 0.74), material)
  const label = painting(512, 256, (g) => {
    g.fillStyle = '#ffd21f'
    g.fillRect(0, 0, 512, 256)
    g.fillStyle = '#ff3d7f'
    g.fillRect(0, 0, 512, 26)
    g.fillRect(0, 230, 512, 26)
    g.fillStyle = '#2b1745'
    g.textAlign = 'center'
    g.font = '400 168px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.fillText('110%', 256, 190)
  })
  const sticker = mesh(lathe([[0.286, 0.13], [0.3, 0.25], [0.318, 0.36]], 24, -0.78, 1.56).scale(1, 1, 0.74), toon(0xffffff, { map: label, side: THREE.DoubleSide, grain: 0.05 }), [0, 0, 0], [0, 0, 0], plain)
  const head = sprayHead(1.05, 0.17)
  head.position.y = 1.1
  const star = new THREE.Shape()
  for (let i = 0; i < 10; i++) star[i ? 'lineTo' : 'moveTo'](Math.sin((i * Math.PI) / 5) * (i % 2 ? 0.026 : 0.058), Math.cos((i * Math.PI) / 5) * (i % 2 ? 0.026 : 0.058))
  const gold = mesh(new THREE.ExtrudeGeometry(star, { depth: 0.008, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }), toon(0xffc21a, { rim: 0.8 }), [0.245, 0.53, 0.195], [0, 0.72, 0.1], plain)
  const skin = toon(0x1f6fe0, { rim: 0.5 })
  const made = new Someone({
    body: [shell, sticker, head, gold],
    eyes: [[-0.13, 0.735, 0.2, 0.115], [0.13, 0.735, 0.2, 0.115]], lid: 0x1467d8, sleepy: 0.5,
    mouth: [0.54, 0.262, 0.2, true],
    shoulders: [0.35, 0.72], skin, thick: 0.062, hand: foam(), handSize: 1.35, reach: 0.72,
    hips: [0.13, 0.26], boots: foam(), bootSize: 1.25,
  })
  // That's a lot of arm for a bottle.
  const muscles = [0, 1].map(() => mesh(ball(0.115, 1, 0.92, 0.92), skin))
  made.add(...muscles)
  const update = made.update
  made.update = function (dt, time) {
    update.call(made, dt, time)
    muscles.forEach((muscle, i) => muscle.position.copy(made.arms[i].elbow))
  }
  made.head = head
  made.tilt = tilt
  made.scale.setScalar(1.18)
  return made
}

export function createLemom() {
  const peel = toon(0xffe233, { grain: 0.42, rim: 0.5 })
  const lemon = mesh(lumpy(turned([[0, 0], [0.05, 0.004], [0.085, 0.035], [0.16, 0.08], [0.29, 0.2], [0.35, 0.34], [0.345, 0.46], [0.28, 0.6], [0.17, 0.71], [0.09, 0.755], [0.055, 0.79], [0, 0.8]], 44), 0.004, 14), peel)
  const twigs = group(mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.08, 10), toon(0x7a8f3a), [0, 0.81, 0]), mesh(leaf(1.35), green(), [0.01, 0.82, 0], [0.25, 0.2, -1.15]), mesh(leaf(1.1), green(), [-0.01, 0.82, 0], [0.25, -0.2, 0.95]))
  const blush = new THREE.MeshBasicMaterial({ color: 0xff9a5c, transparent: true, opacity: 0.75 })
  const cheeks = [-1, 1].map((side) => mesh(ball(0.05, 1.2, 0.75, 0.25), blush, [side * 0.225, 0.325, 0.262], [0, side * 0.7, 0], plain))
  const made = new Someone({
    body: [lemon, twigs, ...cheeks],
    eyes: [[-0.115, 0.46, 0.262, 0.105], [0.115, 0.46, 0.262, 0.105]], lid: 0xff8fb4,
    mouth: [0.29, 0.342, 0.12], brow: toon(0x7a8f3a),
    shoulders: [0.31, 0.32], skin: toon(0xffd21f, { rim: 0.4 }), thick: 0.032, hand: toon(0xffe233, { rim: 0.4 }), reach: 0.55,
    hips: [0.1, 0.17], boots: toon(0xff5f93, { rim: 0.5 }),
  })
  for (const eye of made.eyes) {
    for (const a of [-0.5, 0, 0.5]) {
      const lash = mesh(new THREE.CapsuleGeometry(0.008, 0.05, 4, 8), ink, [Math.sin(a + eye.position.x * 4) * 0.115, Math.cos(a) * 0.115, 0.045], [0.35, 0, -a - eye.position.x * 4], plain)
      eye.add(lash)
    }
  }
  made.leaves = twigs
  return made
}

export function createSodaPop() {
  const card = toon(0xf4516c, { grain: 0.12, rim: 0.35 })
  const W = 0.62
  const H = 0.86
  const D = 0.36
  const front = painting(620, 860, (g) => {
    g.fillStyle = '#f4516c'
    g.fillRect(0, 0, 620, 860)
    g.fillStyle = '#fff3d6'
    g.beginPath()
    g.roundRect(34, 596, 552, 226, 40)
    g.fill()
    g.fillStyle = '#2b1745'
    g.textAlign = 'center'
    g.font = '400 122px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.fillText('BAKING', 310, 704)
    g.fillText('SODA', 310, 804)
  })
  const powder = toon(0xffffff, { grain: 0.35, rim: 0.3 })
  const heap = group(...[[0, 0.86, 0, 0.17], [0.15, 0.84, 0.02, 0.13], [-0.16, 0.84, 0, 0.14], [0.05, 0.95, -0.02, 0.11], [-0.07, 0.93, 0.03, 0.1]].map(([x, y, z, r]) => mesh(ball(r, 1, 0.85, 0.85), powder, [x, y, z])))
  const flap = (side) => mesh(box(0.29, 0.02, D, 0.008), card, [side * 0.42, 0.9, 0], [0, 0, side * 0.5])
  const tash = group(...[-1, 1].map((side) => mesh(lumpy(new THREE.CapsuleGeometry(0.042, 0.09, 8, 16), 0.005, 30), powder, [side * 0.066, 0, 0], [0, 0, side * 1.18], plain)))
  tash.position.set(0, 0.42, D / 2 + 0.03)
  const made = new Someone({
    body: [
      mesh(box(W, H, D, 0.035, 0.004), card, [0, H / 2, 0]),
      mesh(new THREE.PlaneGeometry(W - 0.06, H - 0.06), toon(0xffffff, { map: front, grain: 0.1, rim: 0 }), [0, H / 2, D / 2 + 0.007], [0, 0, 0], plain),
      heap, flap(-1), flap(1), tash,
    ],
    eyes: [[-0.11, 0.59, D / 2 + 0.01, 0.105], [0.11, 0.59, D / 2 + 0.01, 0.105]], lid: 0xd93a56,
    mouth: [0.335, D / 2 + 0.02, 0.12], brow: powder,
    shoulders: [W / 2, 0.36], skin: toon(0xf4516c, { rim: 0.4 }), thick: 0.034, hand: foam(), reach: 0.6,
    hips: [0.15, 0.17], boots: toon(0x7a4fd0, { rim: 0.5 }), bootSize: 1.15,
  })
  made.tash = tash
  made.heap = heap
  return made
}

// The first prize. It has seen things.
export function createGoldSponge() {
  const gold = toon(0xffc21a, { grain: 0.1, rim: 0.9 })
  const deep = toon(0xa86a00, { rim: 0 })
  const holes = [[-0.17, 0.1], [0.18, 0.13], [-0.19, -0.05], [0.2, -0.07], [0.02, 0.15], [-0.08, -0.13], [0.09, -0.14], [-0.03, -0.02]]
  const top = group(
    mesh(box(0.5, 0.36, 0.2, 0.06, 0.006), gold),
    ...holes.map(([x, y], i) => mesh(ball(0.028 + (i % 3) * 0.009, 1, 1, 0.3), deep, [x, y, 0.093], [0, 0, 0], plain)),
  )
  const eyes = [-0.095, 0.095].map((x) => {
    const eye = new GooglyEye(0.072, 0xf2a900)
    eye.position.set(x, 0.035, 0.1)
    top.add(eye)
    return eye
  })
  const mouth = new Mouth(0.1)
  mouth.position.set(0, -0.08, 0.108)
  top.add(mouth)
  top.position.y = 0.42
  const handles = [-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.1, 0.022, 10, 24), gold, [side * 0.29, 0.42, 0]))
  const root = group(top, ...handles, mesh(lathe([[0, 0], [0.17, 0], [0.17, 0.05], [0.06, 0.1], [0.045, 0.2], [0.1, 0.25], [0, 0.25]]), gold), mesh(box(0.42, 0.07, 0.3, 0.02), toon(0x5a2bd9), [0, -0.03, 0]))
  return {
    root, top, mouth, awake: 0, look: V(0, 0, 9), smile: 0.6, open: 0,
    update(dt) {
      for (const eye of eyes) {
        eye.visible = this.awake > 0.02 // a trophy until it isn't
        eye.scale.setScalar(Math.max(0.01, this.awake))
        eye.update(dt, this.look)
      }
      mouth.visible = this.awake > 0.3
      mouth.smile = this.smile
      mouth.open = this.open
      mouth.update(dt)
      top.scale.y = 1 + this.open * 0.05
    },
  }
}

// Everyone else in town, or at least whoever turns up when there is free food.
const LOCALS = {
  onion: { color: 0xc77dd6, lid: 0xa55bb8, shape: [[0, 0], [0.12, 0.01], [0.27, 0.1], [0.33, 0.25], [0.29, 0.4], [0.16, 0.52], [0.06, 0.6], [0.035, 0.72], [0, 0.73]], face: 0.3 },
  carrot: { color: 0xff8a2b, lid: 0xe06d12, shape: [[0, 0], [0.07, 0.01], [0.13, 0.12], [0.2, 0.4], [0.25, 0.66], [0.22, 0.78], [0.1, 0.82], [0, 0.82]], face: 0.56, green: true },
  pear: { color: 0xa9d64a, lid: 0x86b32e, shape: [[0, 0], [0.16, 0.01], [0.28, 0.1], [0.32, 0.24], [0.27, 0.4], [0.19, 0.53], [0.16, 0.65], [0.1, 0.73], [0, 0.75]], face: 0.33, green: true },
  egg: { color: 0xfff3d6, lid: 0xf0cf9a, shape: [[0, 0], [0.14, 0.02], [0.25, 0.12], [0.29, 0.27], [0.25, 0.46], [0.16, 0.6], [0.07, 0.67], [0, 0.68]], face: 0.33 },
  jar: { color: 0xff6f91, lid: 0xd94a70, shape: [[0, 0], [0.24, 0], [0.27, 0.04], [0.27, 0.42], [0.23, 0.5], [0.23, 0.54], [0.27, 0.54], [0.27, 0.64], [0, 0.64]], face: 0.27 },
  pepper: { color: 0x37b45e, lid: 0x23924a, shape: [[0, 0], [0.13, 0], [0.22, 0.05], [0.26, 0.25], [0.29, 0.48], [0.25, 0.6], [0.12, 0.62], [0.05, 0.58], [0.035, 0.7], [0, 0.7]], face: 0.38 },
}
export function createLocal(kind) {
  const { color, lid, shape, face, green: leafy } = LOCALS[kind]
  const paint = toon(color, { grain: 0.25, rim: 0.4 })
  const next = shape.findIndex(([, y]) => y >= face)
  const [low, high] = [shape[next - 1], shape[next]]
  const deep = mix(low[0], high[0], (face - low[1]) / (high[1] - low[1]))
  const extras = leafy ? [mesh(leaf(1.1), green(), [0, shape.at(-1)[1] - 0.02, 0], [0.2, 0, -0.5]), mesh(leaf(0.95), green(), [0, shape.at(-1)[1] - 0.02, 0], [0.2, 0, 0.45])] : []
  const z = Math.sqrt(deep ** 2 - 0.085 ** 2) - 0.03
  const made = new Someone({
    body: [mesh((kind === 'jar' ? lathe : turned)(shape, 36), paint), ...extras],
    eyes: [[-0.085, face, z, 0.082], [0.085, face, z, 0.082]], lid,
    mouth: [face - 0.14, deep - 0.01, 0.11],
    shoulders: [deep * 0.9, face - 0.1], skin: paint, thick: 0.028, hand: paint, handSize: 0.85, reach: 0.5,
    hips: [0.08, 0.12], boots: toon([0x5a2bd9, 0xff5f93, 0x22a39f][kind.length % 3]), bootSize: 0.85,
  })
  return made
}

// A bar of soap in a very tall hat.
export function createMayor() {
  const soap = toon(0xbdf0c8, { rim: 0.6, grain: 0.08 })
  const felt = toon(0x3a2160, { rim: 0.4 })
  const sash = mesh(box(0.13, 0.64, 0.37, 0.03), toon(0xff5f93), [0, 0.25, 0], [0, 0, 1.0])
  return new Someone({
    body: [
      mesh(box(0.56, 0.76, 0.34, 0.15, 0.006), soap, [0, 0.38, 0]), sash,
      mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 32), felt, [0, 0.76, 0]),
      mesh(new THREE.CylinderGeometry(0.21, 0.18, 0.34, 32), felt, [0, 0.93, 0]),
      mesh(new THREE.CylinderGeometry(0.187, 0.184, 0.06, 32), toon(COLORS.glove), [0, 0.81, 0]),
    ],
    eyes: [[-0.1, 0.55, 0.14, 0.09], [0.1, 0.55, 0.14, 0.09]], lid: 0x8fd6a0,
    mouth: [0.38, 0.19, 0.13], shoulders: [0.27, 0.36], skin: soap, thick: 0.034, hand: foam(), reach: 0.56,
    hips: [0.13, 0.15], boots: felt,
  })
}

// The fan club: bath puffs, already fainting.
export function createFan(color) {
  const fluff = new THREE.SphereGeometry(0.27, 84, 56).rotateY(-Math.PI / 2) // the seam goes at the back
  const p = fluff.attributes.position
  const at = V()
  for (let i = 0; i < p.count; i++) {
    at.fromBufferAttribute(p, i)
    const { x, y, z } = at
    at.multiplyScalar(1 + 0.13 * Math.sin(x * 38 + Math.sin(y * 31) * 2) * Math.sin(y * 36 + Math.sin(z * 33) * 2) * Math.sin(z * 37 + 1))
    p.setXYZ(i, at.x, at.y + 0.29, at.z)
  }
  fluff.computeVertexNormals()
  const puff = toon(color, { rim: 0.8, grain: 0.3 })
  return new Someone({
    body: [mesh(fluff, puff), mesh(new THREE.TorusGeometry(0.07, 0.014, 8, 20), foam(), [0, 0.62, 0])],
    eyes: [[-0.095, 0.36, 0.215, 0.088], [0.095, 0.36, 0.215, 0.088]], lid: color,
    mouth: [0.2, 0.272, 0.13], shoulders: [0.22, 0.24], skin: puff, thick: 0.026, hand: puff, reach: 0.5,
    hips: [0.08, 0.1], boots: toon(COLORS.glove), bootSize: 0.8,
  })
}

export { Mouth, ball, foam, green, ink, lathe, leaf, plain, turned }
