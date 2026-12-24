// Ms. Germaphobe: a cotton swab in a soap bubble she has fogged up from the inside. Wipe it and you finally meet her.
import * as THREE from 'three'
import { COLORS, GooglyEye, Spring, box, clamp, ease, group, lumpy, mesh, mix, painting, toon } from './look.js'
import { BUBBLE, GERMAPHOBE } from './jobs.js'
import { createFilth } from './filth.js'
import { createGerms } from './germs.js'
import { NoodleArm } from './noodle.js'

const { radius: R, width, height } = BUBBLE
const HIGH = 0.48 // how far down from the top the wipeable part starts, as an angle
const UP = new THREE.Vector3(0, 1, 0)

// A spot on the wipeable part, as a direction from the middle of the bubble.
function outward([x, y], out = new THREE.Vector3()) {
  const around = (x - width / 2) / R
  const down = HIGH + y / R
  return out.set(Math.sin(around) * Math.sin(down), Math.cos(down), Math.cos(around) * Math.sin(down))
}

// What a soap bubble is made of.
export const film = () => new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  uniforms: { uTime: { value: 0 }, uJiggle: { value: 0 } },
  vertexShader: /* glsl */ `
    uniform float uTime, uJiggle;
    varying vec3 vN; varying vec3 vV; varying vec3 vP;
    void main() {
      vec3 p = position * (1. + (.006 + uJiggle * .05) * sin(position.y * 9. + uTime * 5.) * sin(position.x * 7. - uTime * 3.7));
      vec4 at = modelViewMatrix * vec4(p, 1.);
      vN = normalize(normalMatrix * normal);
      vV = normalize(-at.xyz);
      vP = position;
      gl_Position = projectionMatrix * at;
    }`,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    varying vec3 vN; varying vec3 vV; varying vec3 vP;
    void main() {
      float rim = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.);
      float swirl = vP.y * 2.4 + sin(vP.x * 5. + uTime * .5) * .22 + rim * 1.3;
      vec3 oil = .74 + .26 * cos(6.283 * (vec3(0., .33, .67) + swirl));
      float glint = smoothstep(.955, .975, dot(normalize(vN), normalize(vec3(-.5, .62, .6)))) + .7 * smoothstep(.985, .992, dot(normalize(vN), normalize(vec3(-.28, .8, .53))));
      gl_FragColor = vec4(mix(oil, vec3(1.), min(1., glint)), clamp(rim * .8 + .07 + glint, 0., 1.));
      #include <colorspace_fragment>
    }`,
})

export function createGermaphobe({ x, y, z, yaw }) {
  const ball = group()
  const root = group(ball)
  root.position.set(x, y, z)
  root.rotation.y = yaw

  // --- Her ---
  const cotton = toon(0xffffff, { rim: 0.7, grain: 0.22 })
  const fluff = (count, place) => {
    const puffs = new THREE.InstancedMesh(lumpy(new THREE.SphereGeometry(0.1, 16, 12), 0.007, 26), cotton, count)
    const matrix = new THREE.Matrix4()
    const turn = new THREE.Quaternion()
    for (let i = 0; i < count; i++) {
      const [at, size] = place(i)
      puffs.setMatrixAt(i, matrix.compose(at, turn, new THREE.Vector3(size, size, size)))
    }
    puffs.castShadow = true
    return puffs
  }
  const dots = painting(256, 128, (g) => {
    g.fillStyle = '#ffd21f'
    g.fillRect(0, 0, 256, 128)
    g.fillStyle = '#ffffff'
    for (let i = 0; i < 24; i++) {
      g.beginPath()
      g.arc((i % 8) * 32 + (Math.floor(i / 8) % 2 ? 24 : 8), Math.floor(i / 8) * 44 + 22, 9, 0, 7)
      g.fill()
    }
  })
  const eyes = [-0.108, 0.108].map((x) => {
    const eye = new GooglyEye(0.112, 0xe9d8ff)
    eye.position.set(x, 0.035, 0.232)
    for (const lean of [-0.55, 0, 0.55]) eye.lid.add(mesh(new THREE.CapsuleGeometry(0.007, 0.05, 3, 6), toon(COLORS.ink), [Math.sin(lean) * 0.08, 0.035, 0.122], [1.1, 0, -lean], { cast: false }))
    return eye
  })
  // Her mouth is behind a mask, which puffs out when she talks.
  const mask = group(
    mesh(lumpy(new THREE.SphereGeometry(0.105, 24, 16).scale(1.25, 0.82, 0.62), 0.003, 40), toon(0x8fe3cf, { rim: 0.5 }), [0, 0, 0.02]),
    ...[-0.025, 0.025].map((y) => mesh(new THREE.TorusGeometry(0.118, 0.0055, 6, 24, 1.9).rotateX(Math.PI / 2).rotateY(-Math.PI / 2 - 0.95 + Math.PI / 2 + 0.62), toon(0x5cc4ab), [0, y, -0.03], [0, 0, 0], { cast: false })),
  )
  mask.position.set(0, -0.115, 0.235)
  const straps = [-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.1, 0.006, 6, 20, 2.2), toon(0xffffff), [side * 0.17, -0.09, 0.17], [0.2, side * 1.1, side > 0 ? -1.1 : 1.1 + Math.PI - 2.2], { cast: false }))
  // The frilly edge of her shower cap.
  const ruffle = () => {
    const frill = new THREE.TorusGeometry(0.322, 0.026, 10, 120).rotateX(Math.PI / 2)
    const p = frill.attributes.position
    for (let i = 0; i < p.count; i++) {
      const wave = Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 20)
      p.setXYZ(i, p.getX(i) * (1 + wave * 0.022), p.getY(i) + wave * 0.012, p.getZ(i) * (1 + wave * 0.022))
    }
    frill.computeVertexNormals()
    return mesh(frill, toon(0xffd21f, { rim: 0.5 }))
  }
  const cap = group(
    mesh(new THREE.SphereGeometry(0.318, 34, 18, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.82, 1), toon(0xffffff, { map: dots, rim: 0.5 }), [0, 0, 0]),
    ruffle(),
  )
  cap.position.set(0, 0.17, -0.025)
  cap.rotation.x = -0.2
  const face = group(...eyes, mask, ...straps) // stays about as big as it is, however big she gets
  const head = group(
    mesh(lumpy(new THREE.SphereGeometry(0.265, 30, 22), 0.01, 16), cotton),
    fluff(46, (i) => {
      const t = (i + 0.5) / 46
      const a = i * 2.4
      const y = 1 - 2 * t
      const r = Math.sqrt(1 - y * y)
      const at = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(0.245)
      return [at, at.z > 0.1 && at.y > -0.2 && at.y < 0.16 ? 0.001 : 0.82 + 0.3 * Math.sin(i * 7.7)]
    }),
    face, cap,
  )
  head.position.y = 0.17
  const pearls = Array.from({ length: 11 }, (_, i) => mesh(new THREE.SphereGeometry(0.019, 12, 8), toon(0xfff0f6, { rim: 0.9 }), [Math.sin(i * 0.571) * 0.085, -0.135 - Math.cos(i * 0.571) * 0.012, Math.cos(i * 0.571) * 0.085]))
  const stick = mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.46, 20), toon(0xff8fb4, { rim: 0.5 }), [0, -0.27, 0])
  const skirt = fluff(24, (i) => {
    const a = i * 2.4
    const y = (i % 6) / 6
    return [new THREE.Vector3(Math.cos(a) * (0.09 + 0.09 * Math.sin(y * 3)), -0.6 + y * 0.17, Math.sin(a) * (0.09 + 0.09 * Math.sin(y * 3))), 0.75 + 0.2 * Math.sin(i * 5.1)]
  })
  const lady = group(head, ...pearls, stick, skirt)
  ball.add(lady)

  // Arms in dishwashing gloves.
  const rubber = toon(0xff5f93, { rim: 0.6 })
  const arms = [-1, 1].map((side) => {
    const arm = new NoodleArm(cotton, 0.027)
    const hand = group(
      mesh(lumpy(new THREE.SphereGeometry(0.052, 18, 12).scale(1, 1.05, 0.6), 0.002, 50), rubber),
      ...[-0.028, 0, 0.028].map((x) => mesh(new THREE.CapsuleGeometry(0.014, 0.034, 4, 10), rubber, [x, 0.058, 0], [0, 0, -x * 7])),
      mesh(new THREE.CapsuleGeometry(0.014, 0.026, 4, 10), rubber, [-side * 0.054, 0.016, 0], [0, 0, side * 0.9]),
      mesh(new THREE.TorusGeometry(0.032, 0.012, 8, 18).rotateX(Math.PI / 2), rubber, [0, -0.052, 0]),
    )
    ball.add(arm, hand)
    return { side, arm, hand, at: new THREE.Vector3(side * 0.2, -0.2, 0.2), goal: new THREE.Vector3(), from: new THREE.Vector3(), bend: new THREE.Vector3() }
  })

  // --- Her bubble ---
  const skin = film()
  const shell = mesh(new THREE.SphereGeometry(R, 56, 40), skin, [0, 0, 0], [0, 0, 0], { cast: false, receive: false })
  shell.renderOrder = 3
  const filth = createFilth(BUBBLE, new THREE.SphereGeometry(R * 1.004, 64, 44, Math.PI / 2 - width / 2 / R, width / R, HIGH, height / R), { fog: true })
  filth.layer.receiveShadow = false
  filth.layer.renderOrder = 2
  const germs = createGerms(ball, BUBBLE, (seat, spot) => {
    const away = outward(spot)
    seat.position.copy(away).multiplyScalar(R)
    seat.quaternion.setFromUnitVectors(UP, away)
  })
  ball.add(shell, filth.layer)

  const squash = new Spring(1, 130, 7)
  const wobble = new Spring(0, 90, 5)
  const spin = new Spring(0, 40, 7)
  let talking = 0
  let time = 0
  let fright = 0
  let proud = 0 // she can see
  let delighted = 0 // everything is clean
  let bobbing = 1
  let touched = 99 // seconds since somebody wiped her
  let act = null // what she's busy with
  let thin = 1
  let lean = 0
  let boiling = 0 // whether she is
  let heat = 0 // and how red that makes her by now
  // What water does to cotton. puff: how much bigger than usual, 0 to 1 is a whole pool. wet: 0 to 1. twist: how hard she's being wrung.
  // film: how much of her bubble there is around her.
  const soaked = { puff: 0, wet: 0, twist: 0, film: 1 }
  const [dry, damp, hot] = [new THREE.Color(0xffffff), new THREE.Color(0x9adcf7), new THREE.Color(0xff5b3d)]
  const local = new THREE.Ray()
  const inverse = new THREE.Matrix4()
  const point = new THREE.Vector3()
  const turn = new THREE.Quaternion()

  return {
    root,
    who: GERMAPHOBE,
    size: BUBBLE,
    mess: 'fog',
    germs,
    radius: R,
    get center() { return ball.getWorldPosition(new THREE.Vector3()) },
    get yaw() { return root.rotation.y },
    // For whoever gives her something to do: her hands, and what they're up to.
    // act: { left, right, leftTurn, rightTurn: where her hands go. look: what she looks at. sleepy: 0 to 1. bigEye: how much bigger. nod. firm: even when she's delighted }
    hands: arms.map(({ hand }) => hand),
    act: (now) => (act = now),
    // How much thinner than round, and how far she leans into it.
    shape: (sides, forward) => ([thin, lean] = [sides, forward]),
    bump: (hard) => (squash.speed += hard),
    soaked,
    // How far up and how wide her head goes by now, seen from the middle of her bubble.
    get crown() { return 0.17 + 0.36 * (1 + 2.2 * soaked.puff) },
    get wide() { return 0.36 * (1 + 2.2 * soaked.puff) },
    shiver() {
      fright = Math.max(fright, 0.3)
      wobble.speed += 3
    },
    get touched() { return touched },
    soil(picture, mess, done) {
      proud = done ? 1 : 0
      filth.soil(picture, mess, done)
      germs.settleIn(mess.germs, picture)
    },
    show(picture) {
      filth.show(picture)
      germs.notice(picture, this.toWorld)
    },
    // The fog was always there. Only the germ on it was a secret.
    hide: () => germs.hide(),
    reveal: () => germs.reveal(),
    jeer: germs.jeer,
    find: filth.find,

    aim(ray, reach = 2.4) {
      if (soaked.film < 1) return null
      local.copy(ray).applyMatrix4(inverse.copy(ball.matrixWorld).invert())
      const { origin, direction } = local
      const nearest = -origin.dot(direction)
      const miss = Math.sqrt(Math.max(0, origin.lengthSq() - nearest * nearest))
      if (miss > R + 0.12) return null
      const along = nearest - Math.sqrt(Math.max(0, R * R - miss * miss))
      if (along < 0 || along > reach) return null
      point.copy(origin).addScaledVector(direction, along).normalize()
      const x = Math.atan2(point.x, point.z) * R + width / 2
      const y = (Math.acos(point.y) - HIGH) * R
      const spare = 0.2
      if (x < -spare || y < -spare || x > width + spare || y > height + spare) return null
      return [clamp(x, 0.04, width - 0.04), clamp(y, 0.04, height - 0.04)]
    },
    toWorld: (spot, lift = 0) => ball.localToWorld(outward(spot).multiplyScalar(R + lift)),
    normal: (spot) => outward(spot).transformDirection(ball.matrixWorld),

    rub(dx, dy, dt) {
      touched = 0
      wobble.speed += (Math.abs(dx) + Math.abs(dy)) * 3
      spin.speed += dx * 2
      eyes.forEach((eye, i) => eye.kick(dx * (20 + i * 9), -dy * 20))
      fright = Math.max(fright, dt * 4)
    },
    poke() {
      squash.speed -= 2.4
      wobble.speed += 4
      fright = 1
      eyes.forEach((eye) => eye.kick(4 - Math.random() * 8, 7))
    },
    react() { this.poke() },
    // Something is on its way through the wall of the bubble.
    bloop() {
      squash.speed += 2
      wobble.speed += 7
    },
    celebrate(spot) {
      filth.sweep(spot)
      squash.speed = -4
      proud = 1
    },
    set delighted(on) { delighted = on ? 1 : 0 },
    // Furious, until somebody does something about it.
    set boiling(on) { boiling = on ? 1 : 0 },
    get heat() { return heat },
    // The gap under her shower cap, where the steam gets out.
    lid: (out) => cap.localToWorld(out.set(0, 0, 0)),
    set talking(amount) { talking = amount },

    update(dt, { lookAt, camera, calm }) {
      time += dt
      touched += dt
      fright = Math.max(0, fright - dt * 0.8)
      skin.uniforms.uTime.value = calm ? 0 : time
      skin.uniforms.uJiggle.value = calm ? 0 : clamp(Math.abs(wobble.update(dt)), 0, 1)
      const tall = clamp(squash.update(dt), 0.7, 1.3)
      const fat = (1 + (1 - tall) * 0.45) * thin
      ball.scale.set(fat, tall * (1 + (1 - thin) * 0.35), fat)
      ball.rotation.x = lean
      bobbing = ease(bobbing, delighted ? 2.4 : 1, 3, dt)
      ball.position.y = calm ? 0 : Math.sin(time * 1.5) * 0.022 + delighted * Math.abs(Math.sin(time * 5.2)) * 0.09
      const nerves = calm ? 0 : 0.35 + fright + heat * 2.6
      lady.rotation.y = clamp(spin.update(dt), -0.6, 0.6) + (delighted && !calm ? Math.sin(time * 2.6) * 0.45 : 0)
      lady.rotation.z = Math.sin(time * 2.1) * 0.035 * bobbing + Math.sin(time * 31) * 0.004 * nerves
      lady.position.y = Math.sin(time * 3.1) * 0.008 * bobbing + talking * 0.02
      head.rotation.z = Math.sin(time * 1.3) * 0.05 + talking * Math.sin(time * 13) * 0.05
      head.rotation.x = ease(head.rotation.x, act?.nod ?? 0, 4, dt)
      const big = 1 + 2.2 * soaked.puff
      const small = (1 + 0.55 * Math.min(1, soaked.puff)) / big // a tiny face on an enormous lady
      const turned = soaked.twist * (calm ? 0.4 : Math.sin(time * 9))
      head.scale.set(big * (1 - soaked.twist * 0.16), big * (1 + talking * 0.035 + soaked.twist * 0.14), big * (1 - soaked.twist * 0.16))
      head.rotation.y = turned * 0.7
      face.scale.setScalar(small)
      face.position.z = 0.262 * (1 - small)
      cap.scale.setScalar(small)
      // Her cap rattles like the lid on a pan.
      heat = ease(heat, boiling, boiling ? 1.6 : 2.6, dt)
      cap.position.y = 0.17 + 0.12 * (1 - small) + heat * (calm ? 0.05 : 0.045 + 0.04 * Math.abs(Math.sin(time * 17)))
      cap.rotation.z = calm ? 0 : heat * Math.sin(time * 23) * 0.13
      skirt.scale.setScalar(1 + 1.5 * soaked.puff)
      skirt.position.y = 0.52 * 1.5 * soaked.puff
      skirt.rotation.y = -turned
      cotton.color.lerpColors(dry, damp, soaked.wet).lerp(hot, heat * 0.85)
      shell.visible = filth.layer.visible = soaked.film > 0
      shell.scale.setScalar(Math.max(0.001, soaked.film))
      mask.scale.set(1 + talking * 0.1, 1 + talking * 0.18, 1 + talking * 0.75)

      for (const { side, arm, hand, at, goal, from, bend } of arms) {
        const busy = act && fright < 0.5 && !(delighted && !act.sleepy && !act.firm) && act[side < 0 ? 'left' : 'right']
        // Hands pressed on the glass while she can't see, wringing when she's worried, waving when she's happy.
        if (busy) goal.copy(busy)
        else if (heat > 0.5) goal.set(side * 0.24, -0.1 + (calm ? 0 : 0.03 * Math.sin(time * 14 + side * 1.6)), 0.12) // fists on her hips
        else if (delighted) goal.set(side * 0.36, 0.24 + 0.1 * Math.sin(time * 9 + side), 0.18)
        else if (fright > 0.35 || talking > 0.05) goal.set(side * 0.27, 0.1 + 0.05 * Math.sin(time * 11 + side * 2) * (0.4 + talking), 0.3)
        else if (!proud) goal.set(side * 0.24, -0.16 + 0.02 * Math.sin(time * 1.9 + side), 0.5)
        else goal.set(side * 0.055, -0.2 + 0.018 * Math.sin(time * 7 + side), 0.27)
        const k = 1 - Math.exp(-(busy ? 14 : 9) * dt)
        at.lerp(goal, k)
        hand.position.copy(at)
        if (busy) hand.quaternion.slerp(turn.setFromEuler(act[side < 0 ? 'leftTurn' : 'rightTurn']), k)
        else hand.rotation.set(proud || talking ? -0.15 : -0.45, side * -0.25, -side * mix(0.15, 0.35, talking) + (delighted ? Math.sin(time * 11) * 0.4 : 0))
        from.set(side * 0.05, -0.17, 0.02)
        bend.copy(from).lerp(at, 0.5).add(point.set(side * 0.13, -0.1, 0.02))
        arm.stretch(from, bend, point.set(0, -0.055, 0).applyEuler(hand.rotation).add(at))
      }
      for (const eye of eyes) {
        eye.happy = delighted > 0 && !talking && !act?.sleepy && !act?.firm
        eye.squint = Math.max(act?.sleepy || (!proud && !talking ? 0.14 : 0), heat * 0.34)
        eye.update(dt, act?.look ?? lookAt)
      }
      eyes[1].scale.setScalar(ease(eyes[1].scale.x, act?.bigEye ?? 1, 8, dt))
      filth.update(dt, calm)
      germs.update(dt, { camera, calm })
    },
  }
}
