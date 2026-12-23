// Tabletha, a coffee table who has never met coffee. Everything on her was invisible until a moment ago.
import * as THREE from 'three'
import { COLORS, GooglyEye, Spring, box, clamp, ease, group, lumpy, mesh, painting, toon } from './look.js'
import { TABLE, TABLETHA } from './jobs.js'
import { createFilth } from './filth.js'
import { createGerms } from './germs.js'

function lacquer() {
  return painting(1024, 551, (g, w, h) => {
    g.fillStyle = '#ffcf4d'
    g.fillRect(0, 0, w, h)
    // A crocheted doily, painted on. Real ones collect dust.
    g.save()
    g.translate(w / 2, h / 2)
    g.scale(1.75, 1)
    for (const [r, count, size] of [[214, 26, 22], [172, 22, 17], [126, 16, 17]]) {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2
        g.fillStyle = '#fff6dc'
        g.beginPath()
        g.arc(Math.cos(a) * r, Math.sin(a) * r, size, 0, 7)
        g.fill()
        g.fillStyle = '#ffcf4d'
        g.beginPath()
        g.arc(Math.cos(a) * r, Math.sin(a) * r, size * 0.45, 0, 7)
        g.fill()
      }
    }
    g.fillStyle = '#fff6dc'
    g.beginPath()
    g.arc(0, 0, 104, 0, 7)
    g.fill()
    g.restore()
    g.fillStyle = '#ff5f93'
    g.textAlign = 'center'
    g.font = '400 62px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.fillText('NO MUGS', w / 2, h / 2 + 2)
    g.font = '400 34px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.fillText('(please? one mug?)', w / 2, h / 2 + 46)
  })
}

export function createCoffeeTable({ x: homeX, z: homeZ, top: TOP }) {
  const { width, height } = TABLE
  const frame = toon(0xff8fb4, { rim: 0.5 })
  const body = group()
  const root = group(body)
  root.position.set(homeX, 0, homeZ)

  const gloss = { uShift: { value: 0 } }
  const lacquered = toon(0xffffff, {
    map: lacquer(), grain: 0.05,
    patch(shader) {
      Object.assign(shader.uniforms, gloss)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uShift;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          float slant = fract(vMapUv.x * 1.7 - vMapUv.y * .8 + uShift);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), .32 * (smoothstep(.0, .03, slant) * smoothstep(.16, .13, slant) + smoothstep(.2, .22, slant) * smoothstep(.27, .25, slant)));`)
    },
  })
  body.add(
    mesh(box(width + 0.09, 0.075, height + 0.09, 0.036, 0.003), frame, [0, TOP - 0.042, 0]),
    mesh(new THREE.PlaneGeometry(width, height), lacquered, [0, TOP, 0], [-Math.PI / 2, 0, 0], { cast: false }),
    mesh(box(width - 0.2, 0.08, height - 0.16, 0.03), toon(0xe56a96), [0, TOP - 0.11, 0]),
  )
  // Paper booties on all four feet.
  const paper = toon(0x74c9ff, { rim: 0.6, grain: 0.35 })
  const booties = []
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const at = [x * (width / 2 - 0.09), z * (height / 2 - 0.08)]
    body.add(mesh(new THREE.CylinderGeometry(0.042, 0.03, TOP - 0.1, 14), frame, [at[0], TOP / 2, at[1]], [z * 0.09, 0, -x * 0.09]))
    const bootie = group(
      mesh(lumpy(new THREE.SphereGeometry(0.075, 20, 14).scale(1, 0.72, 1.45), 0.006, 60), paper, [0, 0.05, 0.03]),
      mesh(lumpy(new THREE.TorusGeometry(0.046, 0.014, 8, 22).rotateX(Math.PI / 2), 0.004, 90), paper, [0, 0.105, -0.01]),
    )
    bootie.position.set(at[0] * 1.03, 0, at[1] * 1.04)
    bootie.rotation.y = x * 0.35
    booties.push(bootie)
    root.add(bootie)
  }

  // Her face sits on a little rail at the back, so you can see it while you scrub.
  const face = group()
  face.position.set(0, TOP, -height / 2 + 0.005)
  const eyes = [-0.13, 0.13].map((x) => {
    const eye = new GooglyEye(0.105, 0xff8fb4)
    eye.position.set(x, 0.22, 0.01)
    eye.rotation.x = 0.1
    for (const lean of [-0.5, 0, 0.5]) eye.lid.add(mesh(new THREE.CapsuleGeometry(0.0065, 0.045, 3, 6), toon(COLORS.ink), [Math.sin(lean) * 0.075, 0.032, 0.115], [1.15, 0, -lean], { cast: false }))
    return eye
  })
  const mouthDark = new THREE.MeshBasicMaterial({ color: 0x6b0f35 })
  const lips = toon(0xe0234f, { rim: 0.6 })
  const mouth = group(
    mesh(new THREE.CircleGeometry(0.052, 24), mouthDark, [0, 0, 0], [0, 0, 0], { cast: false }),
    mesh(new THREE.TorusGeometry(0.054, 0.016, 10, 28), lips, [0, 0, 0], [0, 0, 0], { cast: false }),
  )
  mouth.position.set(0, 0.072, 0.047)
  const blush = [-0.27, 0.27].map((x) => mesh(new THREE.CircleGeometry(0.042, 18), new THREE.MeshBasicMaterial({ color: 0xff4f86, transparent: true, opacity: 0.55 }), [x, 0.085, 0.043], [0, 0, 0], { cast: false, receive: false }))
  face.add(mesh(box(0.84, 0.17, 0.075, 0.036, 0.004), frame, [0, 0.075, 0]), ...eyes, mouth, ...blush)
  body.add(face)

  const filth = createFilth(TABLE, new THREE.PlaneGeometry(width, height).rotateX(-Math.PI / 2))
  filth.layer.position.y = TOP + 0.004
  body.add(filth.layer)
  const germs = createGerms(body, TABLE, (seat, [x, y]) => seat.position.set(x - width / 2, TOP, y - height / 2))

  const squash = new Spring(1, 250, 9)
  const lean = new Spring(0, 200, 8)
  let tickle = 0
  let talking = 0
  let proud = 0
  let time = 0

  return {
    root,
    who: TABLETHA,
    size: TABLE,
    mess: 'dust',
    giggle: 400,
    germs,
    face: { get center() { return face.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.17, 0)) }, radius: 0.27 },
    soil(picture, mess, done) {
      proud = done ? 1 : 0
      filth.soil(picture, mess, done)
      germs.settleIn(mess.germs, picture)
    },
    show(picture) {
      filth.show(picture)
      germs.notice(picture, this.toWorld)
    },
    hide() {
      filth.hide()
      germs.hide()
    },
    reveal() {
      filth.reveal()
      return germs.reveal()
    },
    jeer: germs.jeer,
    find: filth.find,
    aim(ray, reach = 2.6) {
      if (ray.direction.y > -0.02) return null
      const distance = (TOP - ray.origin.y) / ray.direction.y
      if (distance > reach) return null
      const x = ray.origin.x + ray.direction.x * distance - homeX + width / 2
      const y = ray.origin.z + ray.direction.z * distance - homeZ + height / 2
      const spare = 0.13
      if (x < -spare || y < -spare || x > width + spare || y > height + spare) return null
      return [clamp(x, 0.03, width - 0.03), clamp(y, 0.03, height - 0.03)]
    },
    toWorld: ([x, y], lift = 0) => body.localToWorld(new THREE.Vector3(x - width / 2, TOP + lift, y - height / 2)),
    rub(dx, dy, dt) {
      tickle = Math.min(1, tickle + dt * (0.6 + Math.min(4, Math.hypot(dx, dy) / Math.max(dt, 0.001)) * 0.8))
      lean.speed += dx * 9
      eyes.forEach((eye, i) => eye.kick(dx * (24 + i * 8), -dy * 24))
    },
    // On a beat.
    bop: () => (squash.speed -= 1.8),
    poke() {
      squash.speed -= 2.8
      tickle = Math.min(1, tickle + 0.5)
      eyes.forEach((eye) => eye.kick(4 - Math.random() * 8, 5))
    },
    celebrate(spot) {
      filth.sweep(spot)
      squash.speed = -5
      proud = 1
    },
    set talking(amount) { talking = amount },
    update(dt, { lookAt, camera, calm }) {
      time += dt
      tickle = Math.max(0, tickle - dt * 0.9)
      const wriggle = calm ? 0 : tickle
      const tall = squash.update(dt) + Math.sin(time * 33) * 0.01 * wriggle
      body.scale.set(1 + (1 - tall) * 0.5, tall, 1 + (1 - tall) * 0.5)
      body.rotation.z = lean.update(dt) * 0.05 + Math.sin(time * 26) * 0.007 * wriggle
      booties.forEach((bootie, i) => {
        const tap = Math.max(0, Math.sin(time * 25 + i * 2.1)) * wriggle + (proud && !calm ? Math.max(0, Math.sin(time * 9 + i * Math.PI)) * 0.5 : 0)
        bootie.position.y = tap * 0.03
        bootie.rotation.x = -tap * 0.3
      })
      const open = Math.max(talking, tickle > 0.12 ? tickle * (0.5 + 0.35 * Math.sin(time * 24)) : 0, proud * 0.3)
      mouth.scale.set(1.05 - 0.3 * open, 0.32 + open * 1.05, 1)
      for (const eye of eyes) {
        eye.squint = tickle > 0.12 && !proud ? tickle * 0.6 : 0
        eye.happy = tickle > 0.85 || (proud > 0 && !talking)
        eye.update(dt, lookAt)
      }
      for (const cheek of blush) cheek.material.opacity = ease(cheek.material.opacity, 0.35 + 0.5 * Math.max(tickle, proud), 6, dt)
      filth.update(dt, calm)
      germs.update(dt, { camera, calm })
      gloss.uShift.value = camera.position.x * 0.3 + camera.rotation.y * 0.5
    },
  }
}
