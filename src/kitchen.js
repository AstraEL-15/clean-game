// Scene one: a lemon, a box of baking soda, a kitchen counter at midnight, and chemistry.
import * as THREE from 'three'
import { LEMOM, SODA_POP } from './story.js'
import { ball, createCleanKid, createLemom, createLocal, createSodaPop, foam, green, leaf } from './cast.js'
import { COLORS, box, clamp, group, mesh, mix, painting, toon } from './look.js'
import { Heap, bump, createStage, dice, during, eased, film, springy } from './stage.js'
import { glowing, repeat, tiles } from './walls.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const COUNTER = 0 // everyone stands on it

function lemonSlice() {
  return painting(256, 256, (g) => {
    g.fillStyle = '#ffd21f'
    g.fillRect(0, 0, 256, 256)
    g.translate(128, 128)
    for (const [r, color] of [[124, '#ffd21f'], [108, '#fff8d0']]) {
      g.fillStyle = color
      g.beginPath()
      g.arc(0, 0, r, 0, 7)
      g.fill()
    }
    g.fillStyle = '#ffe233'
    for (let i = 0; i < 8; i++) {
      g.save()
      g.rotate((i * Math.PI) / 4)
      g.beginPath()
      g.moveTo(0, -14)
      g.quadraticCurveTo(44, -78, 24, -94)
      g.quadraticCurveTo(0, -104, -24, -94)
      g.quadraticCurveTo(-44, -78, 0, -14)
      g.fill()
      g.restore()
    }
  })
}

// Where chemistry takes you. Slow bands of color, folded like a paper snowflake. Nothing in here ever flashes.
function createTrip() {
  const uniforms = { uTime: { value: 0 }, uAspect: { value: 1.5 } }
  const swirl = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec2 vAt; void main() { vAt = position.xy; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `uniform float uTime; uniform float uAspect; varying vec2 vAt;
      vec3 paint(float v) {
        vec3 c[5];
        c[0] = vec3(1., .82, .09); c[1] = vec3(1., .33, .5); c[2] = vec3(.42, .24, .82); c[3] = vec3(.15, .68, .74); c[4] = vec3(.66, .92, .93);
        float at = fract(v) * 5.;
        int i = int(at);
        return mix(c[i], c[(i + 1) % 5], smoothstep(.86, 1., fract(at)));
      }
      void main() {
        vec2 p = vAt * vec2(uAspect, 1.) - vec2(0., .06);
        float r = length(p) + .001;
        float a = atan(p.y, p.x) + uTime * .1 + .25 * sin(r * 2.6 - uTime * .7);
        float fold = abs(mod(a, .7854) - .3927);
        float petals = sin(fold * 9. + uTime * .5) * .13 + sin(fold * 16. - r * 3.) * .05;
        vec3 color = paint(log(r) * .55 - uTime * .13 + petals);
        color = mix(vec3(1., .97, .8), color, smoothstep(.0, .55, r));
        gl_FragColor = vec4(pow(color, vec3(2.2)), 1.);
        #include <colorspace_fragment>
      }`,
  }))
  swirl.frustumCulled = false
  swirl.renderOrder = -1
  return { swirl, uniforms }
}

export function createKitchen({ sound }) {
  const stage = createStage({ sky: [0x1a1140, 0x241457, 0x32195f], ambient: 1.15, above: 0xb9a6ff, ground: 0xff9a5c, sun: [0xffd48f, 3.6, [1.4, 7, 4]], area: 6 })
  const { scene, particles } = stage
  const night = group()
  scene.add(night)

  // The counter, the wall behind it and a window full of moon.
  const wood = toon(0xc88f62, { grain: 0.4, rim: 0.1 })
  night.add(
    mesh(box(16, 0.5, 6, 0.12), wood, [0, COUNTER - 0.25, 0]),
    mesh(box(16.1, 0.12, 0.2, 0.05), toon(0x9a5f3c), [0, COUNTER - 0.42, 3]),
    mesh(new THREE.BoxGeometry(18, 9, 0.2), toon(0xffffff, { map: repeat(tiles(['#1d5f84', '#246f94'], '#133f63'), 3.4, 1.7), grain: 0.1, rim: 0 }), [0, 4, -2.7]),
  )
  const moon = mesh(new THREE.CircleGeometry(1.05, 48), new THREE.MeshBasicMaterial({
    map: painting(512, 512, (g) => {
      const sky = g.createLinearGradient(0, 0, 0, 512)
      sky.addColorStop(0, '#2a1a6e')
      sky.addColorStop(1, '#6a3fb0')
      g.fillStyle = sky
      g.fillRect(0, 0, 512, 512)
      g.fillStyle = '#fff6cf'
      g.beginPath()
      g.arc(318, 200, 84, 0, 7)
      g.fill()
      g.fillStyle = '#f0dc9c'
      for (const [x, y, r] of [[296, 176, 18], [344, 226, 24], [336, 160, 10]]) {
        g.beginPath()
        g.arc(x, y, r, 0, 7)
        g.fill()
      }
      g.fillStyle = '#fff'
      for (const [x, y, r] of [[110, 130, 5], [180, 70, 4], [90, 270, 4], [200, 330, 6], [420, 360, 4], [440, 90, 5], [140, 400, 4]]) {
        g.beginPath()
        g.arc(x, y, r, 0, 7)
        g.fill()
      }
    }),
  }), [0, 2.25, -2.58], [0, 0, 0], { cast: false, receive: false })
  night.add(moon, mesh(new THREE.TorusGeometry(1.08, 0.11, 14, 48), toon(COLORS.pink, { rim: 0.5 }), [0, 2.25, -2.55]))
  // Shelf, jars and a mug. Kitchens are bigger than you remember when you're a lemon.
  const jar = (x, h, color, z = -1.7) => {
    const glass = group(
      mesh(new THREE.CylinderGeometry(0.42, 0.42, h, 30), toon(color, { rim: 0.6 }), [0, h / 2, 0]),
      mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.14, 30), toon(color, { rim: 0.6 }), [0, h + 0.07, 0]),
      mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.2, 30), toon(COLORS.cream), [0, h + 0.24, 0]),
      mesh(box(0.5, 0.36, 0.04, 0.03), toon(COLORS.cream), [0, h * 0.5, 0.42]),
    )
    glass.position.set(x, COUNTER, z)
    glass.rotation.y = x * 0.1
    return glass
  }
  night.add(jar(-4.6, 1.5, 0x8c5bd6), jar(-3.5, 1.05, 0x22a39f, -1.9), jar(4.1, 1.7, 0xff5f93), jar(5.2, 1.2, 0x37b45e, -1.9))
  const mug = group(
    mesh(new THREE.CylinderGeometry(0.5, 0.44, 0.95, 32), toon(COLORS.pink, { rim: 0.5 }), [0, 0.475, 0]),
    mesh(new THREE.TorusGeometry(0.26, 0.08, 12, 26), toon(COLORS.pink, { rim: 0.5 }), [0.55, 0.5, 0]),
  )
  mug.position.set(2.9, 0, -1.5)
  night.add(mug)
  const board = mesh(box(2.4, 0.1, 1.5, 0.05), toon(0xffc98a, { grain: 0.3 }), [-2.6, 0.05, 0.1], [0, 0.08, 0])
  night.add(board)
  const lamp = group(mesh(new THREE.ConeGeometry(0.62, 0.5, 36, 1, true), toon(COLORS.glove, { side: THREE.DoubleSide, rim: 0.5 }), [0, 0, 0]), mesh(new THREE.CylinderGeometry(0.02, 0.02, 4, 8), toon(COLORS.ink), [0, 2.2, 0]))
  lamp.position.set(0.2, 3.7, -0.4)
  const halo = glowing()
  halo.position.set(0.2, 3.45, -0.4)
  halo.scale.setScalar(2.6)
  const bulb = new THREE.PointLight(0xffc46b, 26, 9, 1.5)
  bulb.position.set(0.2, 3.2, 0.4)
  night.add(lamp, halo, bulb)

  // The couple, two gossips and what comes of it.
  const lemom = createLemom()
  const pop = createSodaPop()
  const gossips = [createLocal('onion'), createLocal('egg')]
  gossips.forEach((one, i) => {
    one.position.set(1.55 + i * 0.72, 0, -1.15 - i * 0.1)
    one.rotation.y = -0.35 - i * 0.35
  })
  const baby = createCleanKid('baby')
  const couple = group(lemom, pop)
  scene.add(couple, baby)
  night.add(...gossips)

  // Foam. It starts between them and does not know when to stop.
  const roll = dice(4)
  const lumps = Array.from({ length: 420 }, (_, i) => {
    const a = roll(0, Math.PI * 2)
    const far = Math.sqrt(i / 420) * 1.62
    return { x: Math.cos(a) * far * 1.25, z: Math.sin(a) * far * 0.8, y: Math.max(0, 0.86 - far * 0.46) * roll(0.3, 1), r: roll(0.07, 0.2), wait: far * 0.34 + roll(0, 0.2), wobble: roll(0, 6) }
  })
  const froth = new Heap(lumps.length, new THREE.SphereGeometry(1, 20, 14), toon(0xe2edff, { grain: 0.08, rim: 0.4, emissive: 0x7d93d8, emissiveIntensity: 0.45 })) // the lamp warms it up
  scene.add(froth)
  const grow = (amount, clock, tall = 1) => {
    froth.visible = amount > 0
    lumps.forEach(({ x, y, z, r, wait, wobble }, i) => {
      const k = clamp((amount - wait) / 0.5)
      froth.put(i, x * (0.4 + 0.6 * k), y * k * tall, z * (0.4 + 0.6 * k) + 0.1, r * k * (1 + Math.sin(clock * 3 + wobble) * 0.04))
    })
  }

  // The trip.
  const { swirl, uniforms } = createTrip()
  const slices = new Heap(18, new THREE.CylinderGeometry(0.34, 0.34, 0.05, 30).rotateX(Math.PI / 2), [toon(0xffd21f), toon(0xffffff, { map: lemonSlice(), rim: 0 }), toon(0xffffff, { map: lemonSlice(), rim: 0 })], { cast: false, receive: false })
  const sprigs = new Heap(10, leaf(1.6), green(), { cast: false, receive: false })
  const beyond = group(slices, sprigs)
  scene.add(swirl, beyond)

  const looking = (who, x, y, z) => who.look.set(x, y, z)
  const face = (who, x, z, turn) => {
    who.position.set(x, COUNTER, z)
    who.rotation.set(0, turn, 0)
    who.scale.setScalar(1)
  }

  // Arms round each other, cheek to cardboard.
  function hug(squeeze, clock) {
    const shake = Math.sin(clock * 38) * 0.012 * squeeze
    face(lemom, mix(-0.75, -0.33, squeeze) + shake, 0.06, mix(1.2, 0.95, squeeze))
    face(pop, mix(0.85, 0.36, squeeze) - shake, 0, mix(-1.2, -0.75, squeeze))
    lemom.hands[0].set(-0.12, 0.62, 0.62)
    lemom.hands[1].set(0.2, 0.5, 0.66)
    pop.hands[0].set(-0.22, 0.6, 0.62)
    pop.hands[1].set(0.16, 0.5, 0.6)
    lemom.happy = pop.happy = squeeze > 0.6
    lemom.smile = pop.smile = 1
    lemom.body.rotation.x = 0.08 * squeeze
  }

  const beats = {
    lemon({ time, k, clock }) {
      film(this.camera, { from: [-3.1, 1.25, 4.1], to: [-2.45, 0.95, 3.3], at: [-3.35, 0.95, 0], then: [-2.4, 0.42, 0], fov: 34 }, k, this.lens)
      lemom.position.y = 0.1
      lemom.body.rotation.z = Math.sin(clock * 1.7) * 0.05
      // Fixing her leaves. She has a feeling about tonight.
      const fuss = bump(time, 2.1, 1.5)
      lemom.hands[1].lerp(V(0.2, 1.0 + Math.sin(clock * 9) * 0.03, 0.12), fuss)
      lemom.leaves.rotation.z = Math.sin(clock * 9) * 0.12 * fuss
      looking(lemom, ...(time > 3.6 ? [2.4, 0.8, 0.4] : [-2.2, 1.2, 4]))
      lemom.lift = eased(time, 3.6, 3.9) * 0.9
      face(pop, 2.5, 0, -0.9)
    },
    box({ time, k, clock }) {
      film(this.camera, { from: [1.5, 1.1, 4.4], to: [1.9, 0.95, 3.7], at: [2.35, 0.55, -0.2], fov: 34 }, k, this.lens)
      // He leans out from behind his nerves.
      face(pop, mix(3.3, 2.35, springy(time, 0.1, 0.9)), 0.15, -0.5)
      pop.body.rotation.z = 0.16 * (1 - eased(time, 0.6, 1.3))
      const wave = bump(time, 2.2, 1.3)
      pop.hands[0].lerp(V(-0.55, 1.05 + Math.sin(clock * 11) * 0.06, 0.2), wave)
      pop.lift = 0.6
      looking(pop, -2.2, 0.6, 0.6)
      // Everyone said it would fizzle, and here they are, saying it.
      gossips.forEach((one, i) => {
        one.look.set(i ? 1.5 : 2.4, 0.4, i ? -0.9 : -0.9)
        one.brow = -0.7
        one.smile = -0.5
        one.open = time > 1.9 && Math.sin(clock * (13 + i * 3) + i * 2) > 0.1 ? 0.7 : 0
        one.body.rotation.y = Math.sin(clock * 6 + i) * 0.14
      })
    },
    flirt({ time, k, clock }) {
      film(this.camera, { from: [0, 1.05, 4.6], to: [0, 0.95, 3.9], at: [0, 0.42, 0], fov: 32 }, k, this.lens)
      const near = eased(time, 0, 1.4)
      face(lemom, mix(-1.7, -0.78, near), 0.06, 1.2 - 0.35 * near)
      face(pop, mix(1.9, 0.85, near), 0, -1.2 + 0.3 * near)
      if (near < 1) for (const who of [lemom, pop]) who.walk(clock * 3.4, 0.8)
      // The box shuffles his feet. The lemon does not.
      const shy = eased(time, 1.4, 1.9) * (1 - eased(time, 2.9, 3.2))
      pop.hands[0].lerp(V(-0.08, 0.36, 0.34), shy)
      pop.hands[1].lerp(V(0.08, 0.36, 0.34), shy)
      pop.body.rotation.z = Math.sin(clock * 4) * 0.05 * shy
      const arms = springy(time, 3.0, 0.7)
      lemom.hands[0].lerp(V(-0.62, 0.95, 0.4), arms)
      lemom.hands[1].lerp(V(0.62, 0.95, 0.4), arms)
      lemom.body.position.y += arms * 0.04 + bump(time, 3.2, 0.25) * 0.12
      lemom.lift = arms
      pop.lift = arms * 1.4
    },
    hug({ time, k, clock }) {
      film(this.camera, { from: [0, 0.95, 3.9], to: [0, 0.8, 2.5], at: [0, 0.42, 0], then: [0, 0.52, 0], fov: 32 }, k, this.lens)
      const squeeze = eased(time, 0.1, 0.6)
      hug(squeeze, clock)
      for (const who of [lemom, pop]) {
        who.body.position.y += bump(time, 0.35, 0.3) * 0.2
        who.lift = squeeze
      }
      const foamy = during(time, 0.7, this.length) ** 1.5 * 1.75
      grow(foamy, clock, 1.25)
      if (time > 0.6) particles.bubbles(V((Math.random() - 0.5) * 1.2, 0.5 + Math.random() * 0.5, 0.35), Math.random() < 0.5 ? 1 : 2, 0.9)
    },
    trip({ time, k, clock }) {
      const pace = this.calm ? 0.25 : 1
      night.visible = false
      swirl.visible = beyond.visible = true
      uniforms.uTime.value = clock * pace
      uniforms.uAspect.value = this.camera.aspect
      film(this.camera, { from: [0, 0.62, 2.3], to: [0, 0.62, 4.6], at: [0, 0.42, 0], fov: 34 }, eased(k, 0, 0.5), { ...this.lens, wobble: 0 })
      stage.sun.color.set(0xffffff)
      stage.fill.intensity = 2.3
      hug(1, clock * 0.4)
      // The two of them turn together, all the way round.
      couple.rotation.z = (this.calm ? 0.35 : Math.PI * 2) * eased(k, 0.02, 0.96)
      couple.position.set(Math.sin(couple.rotation.z) * 0.5, 0.5 - Math.cos(couple.rotation.z) * 0.5 + Math.sin(clock * 0.9 * pace) * 0.08, 0)
      for (const [who, side] of [[lemom, -1], [pop, 1]]) {
        const jelly = 1 + Math.sin(clock * 1.9 * pace + side) * 0.13
        who.scale.set(jelly, 2 - jelly, 1)
        who.feet.forEach((foot, i) => foot.set(foot.x * 1.4, 0.05 + Math.sin(clock * 3 + i * 2) * 0.08, Math.cos(clock * 3 + i * 2) * 0.12))
      }
      for (let i = 0; i < 18; i++) {
        const a = i * 2.399 + clock * 0.24 * pace * (i % 2 ? 1 : -1)
        const far = 1.5 + (i % 6) * 0.42 + Math.sin(clock * 0.8 * pace + i) * 0.14
        slices.put(i, Math.cos(a) * far * 1.35, 0.5 + Math.sin(a) * far * 0.85, -0.9 - (i % 3) * 0.5, 0.6 + (i % 4) * 0.28, [Math.sin(clock * 0.7 * pace + i) * 0.5, Math.cos(clock * 0.6 * pace + i) * 0.5, clock * 0.5 * pace + i])
        if (i < 10) sprigs.put(i, Math.cos(a + 0.6) * far * 1.6, 0.4 + Math.sin(a + 0.6) * far, -1.3, 1, [0, 0, -clock * 0.6 * pace + i])
      }
      if (Math.random() < 0.3) particles.bubbles(V((Math.random() - 0.5) * 4, -0.6 + Math.random() * 0.6, -0.3), 2, 1)
    },
    born({ time, k, clock }) {
      film(this.camera, { from: [0, 1.15, 4.3], to: [0, 1.12, 2.7], at: [0, 0.6, 0], then: [0, 0.74, 0], fov: 32 }, k, this.lens)
      grow(1.75 - 0.35 * eased(time, 3, 6), clock, 0.95)
      const up = springy(time, 0.75, 0.9)
      // Two foamy parents surface, one after the other.
      for (const [who, side, at] of [[lemom, -1, 1.25], [pop, 1, 1.45]]) {
        const risen = springy(time, at, 0.8)
        face(who, side * (0.98 + (side > 0 ? 0.08 : 0)), 0.22, -side * 0.5)
        who.position.y = mix(-1.1, 0, risen)
        who.hands[0].set(-0.3, 0.42, 0.42)
        who.hands[1].set(0.3, 0.42, 0.42)
        who.look.set(0, 0.95, 0.5)
        who.smile = 1
        who.lift = 0.7
        who.brow = -0.35
        who.body.rotation.z = -side * 0.08 + Math.sin(clock * 2 + side) * 0.02
      }
      baby.position.set(0, mix(-0.5, 0.66, up) + bump(time, 1.0, 0.5) * 0.34, 0.36)
      baby.scale.setScalar(0.64 * (0.4 + 0.6 * clamp(up * 1.4)))
      baby.body.rotation.z = Math.sin(clock * 3.1) * 0.09
      const glance = time < 2.2 ? [0, 1, 4] : time < 4.4 ? [-1.4, 0.8, 0.6] : [1.4, 0.9, 0.6]
      looking(baby, ...(time > this.length - 1.9 ? [0, 0.9, 4] : glance))
      baby.happy = time > this.length - 1.5
      baby.open = baby.happy ? 0.75 : 0
      baby.smile = 1
      const clap = bump(time, this.length - 0.9, 0.9)
      baby.hands[0].set(mix(-0.4, -0.1, clap * (0.5 + 0.5 * Math.sin(clock * 16))), 0.42, 0.42)
      baby.hands[1].set(mix(0.4, 0.1, clap * (0.5 + 0.5 * Math.sin(clock * 16))), 0.42, 0.42)
    },
  }

  return {
    scene,
    voices: [[LEMOM, lemom], [SODA_POP, pop]],
    cues: {
      lemon: [[1.6, () => sound.hum()]],
      box: [[0.1, () => sound.boing()], [0.2, () => particles.fluff(V(2.3, 1, 0.2), V(), 10)]],
      flirt: [[3.0, () => { sound.boing(); lemom.kick(4) }]],
      hug: [[0.42, () => { sound.flop(1); lemom.kick(-5); pop.kick(-5); particles.fluff(V(0.4, 1, 0.2), V(0, 0.6, 0), 22) }], [0.65, () => sound.fizz(2)]],
      trip: [[0, () => sound.trippy()]],
      born: [[0.6, () => sound.fizz(0.6)], [0.78, () => { sound.bloop(); baby.kick(6); particles.bubbles(V(0, 1.1, 0.4), 36, 1.3); particles.stars(V(0, 1.1, 0.5), 14, 0.9) }], [1.25, () => sound.pop()], [1.45, () => sound.pop()], [6.1, () => { sound.giggle(560); particles.bubbles(V(0, 1.25, 0.5), 8, 0.5) }]],
    },
    act(now) {
      night.visible = true
      swirl.visible = beyond.visible = false
      froth.visible = false
      baby.visible = now.beat === 'born'
      couple.position.set(0, 0, 0)
      couple.rotation.set(0, 0, 0)
      stage.sun.color.set(0xffd48f)
      stage.fill.intensity = 1.15
      for (const who of [lemom, pop, baby, ...gossips]) who.rest()
      face(lemom, -2.4, 0.1, 0.35)
      face(pop, 2.4, 0, -0.5)
      looking(lemom, 3, 0.7, 0.6)
      looking(pop, -3, 0.6, 0.6)
      gossips.forEach((one) => one.look.set(0, 0.6, 1))
      beats[now.beat].call(now, now)
      for (const who of [lemom, pop, baby, ...gossips]) who.speak(now.mouth)
      for (const who of [lemom, pop, baby, ...gossips]) if (who.visible) who.update(now.dt, now.clock)
      particles.update(now.dt, now.camera)
    },
  }
}
