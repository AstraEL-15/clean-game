// Deskmond, a very ticklish desk. Draws the dirt the rules keep track of, and does all his wriggling.
import * as THREE from 'three'
import { COLORS, GooglyEye, Spring, box, clamp, ease, group, lumpy, mesh, mix, painting, smooth, toon } from './look.js'
import { DESK, DESKMOND } from './content.js'

const TOP = 0.86
const CENTER = new THREE.Vector3(0.1, 0, -1.62)

function woodTop() {
  return painting(1024, 512, (g, w, h) => {
    g.fillStyle = '#ff8c33'
    g.fillRect(0, 0, w, h)
    for (let plank = 0; plank < 4; plank++) {
      const y = (plank * h) / 4
      g.fillStyle = ['#ff9238', '#fb8229', '#ff983f', '#f87c26'][plank]
      g.fillRect(0, y, w, h / 4)
      g.strokeStyle = 'rgba(178, 66, 16, .5)'
      g.lineWidth = 5
      g.lineCap = 'round'
      for (let line = 0; line < 4; line++) {
        const ly = y + 22 + line * 28
        const start = ((plank * 331 + line * 197) % 700) - 60
        g.beginPath()
        g.moveTo(start, ly)
        g.bezierCurveTo(start + 120, ly - 9, start + 220, ly + 9, start + 330 + line * 40, ly)
        g.stroke()
      }
      g.fillStyle = 'rgba(150, 50, 12, .75)'
      g.fillRect(0, y - 2, w, 5)
    }
    g.strokeStyle = 'rgba(178, 66, 16, .6)'
    g.lineWidth = 6
    for (const r of [10, 22, 34]) {
      g.beginPath()
      g.ellipse(250, 330, r * 1.5, r, 0.1, 0, 7)
      g.stroke()
    }
    // A little secret under the grime.
    g.save()
    g.translate(790, 330)
    g.rotate(-0.16)
    g.strokeStyle = '#8f300d'
    g.lineWidth = 8
    g.lineJoin = 'round'
    g.beginPath()
    g.moveTo(0, 62)
    g.bezierCurveTo(-120, -10, -70, -92, 0, -38)
    g.bezierCurveTo(70, -92, 120, -10, 0, 62)
    g.stroke()
    g.fillStyle = '#8f300d'
    g.font = '700 34px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.textAlign = 'center'
    g.fillText('D + MOP', 0, 6)
    g.restore()
  })
}

const cellUnder = ({ x, y }, { cols, rows }) => Math.floor((y / DESK.height) * rows) * cols + Math.floor((x / DESK.width) * cols)

export function createDesk() {
  const wood = toon(COLORS.wood)
  const woodDark = toon(COLORS.woodDark)
  const body = group()
  const root = group(body)
  root.position.copy(CENTER)

  // Clean wood, with cartoon shine that slides as you move your head.
  const topShader = { uShift: { value: 0 }, uGlow: { value: 0 } }
  const topMaterial = toon(0xffffff, {
    map: woodTop(),
    grain: 0.1,
    patch(shader) {
      Object.assign(shader.uniforms, topShader)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uShift, uGlow;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          float slant = vMapUv.x * 2.1 - vMapUv.y * .75 + uShift;
          float bands = smoothstep(.0, .03, fract(slant)) * smoothstep(.2, .17, fract(slant)) + smoothstep(.24, .26, fract(slant)) * smoothstep(.31, .29, fract(slant));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .96, .8), bands * (.2 + .25 * uGlow));`)
    },
  })
  const slab = mesh(box(DESK.width + 0.1, 0.1, DESK.height + 0.1, 0.05, 0.004), wood, [0, TOP - 0.055, 0])
  const top = mesh(new THREE.PlaneGeometry(DESK.width, DESK.height), topMaterial, [0, TOP, 0], [-Math.PI / 2, 0, 0], { cast: false })

  // The dirt itself.
  const uniforms = {
    tDirt: { value: null },
    tColor: { value: null },
    uTexel: { value: new THREE.Vector2() },
    uSize: { value: new THREE.Vector2(DESK.width, DESK.height) },
    uSweep: { value: -1 },
    uSweepFrom: { value: new THREE.Vector2() },
    uFind: { value: 0 },
    uTime: { value: 0 },
  }
  const dirtMaterial = toon(0xffffff, {
    transparent: true,
    depthWrite: false,
    grain: 0.02,
    rim: 0,
    patch(shader) {
      Object.assign(shader.uniforms, uniforms)
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vDesk;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDesk = vec2(uv.x, 1. - uv.y);')
      shader.fragmentShader = shader.fragmentShader
        // Goes right before main, below the noise helpers that toon() adds.
        .replace('void main() {', `
          uniform sampler2D tDirt, tColor;
          uniform vec2 uTexel, uSize, uSweepFrom;
          uniform float uSweep;
          varying vec2 vDesk;
          uniform float uFind, uTime;
          float thick(vec2 at) { return texture2D(tDirt, at).r * 3.; }
          // Round soap bubbles: distance from the nearest bubble's middle, and which side faces the light.
          vec2 suds(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            vec2 best = vec2(1.6, 0.);
            for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
              vec2 g = vec2(float(x), float(y));
              vec2 d = g + vec2(hash3(vec3(i + g, 1.5)), hash3(vec3(i + g, 7.5))) - f;
              float r = .5 + .4 * hash3(vec3(i + g, 3.5));
              float k = length(d) / r;
              if (k < best.x) best = vec2(k, dot(d, vec2(.7, .7)) / r);
            }
            return best;
          }
          void main() {`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float h = thick(vDesk);
          vec2 at = vDesk * uSize;
          float crumbs = noise3(vec3(at * 38., 1.)) * .55 + noise3(vec3(at * 95., 4.)) * .45;
          float cover = smoothstep(crumbs * .42, crumbs * .42 + .16, h);
          vec2 slope = vec2(thick(vDesk + vec2(uTexel.x, 0.)) - thick(vDesk - vec2(uTexel.x, 0.)),
                            thick(vDesk + vec2(0., uTexel.y)) - thick(vDesk - vec2(0., uTexel.y)));
          vec3 filth = texture2D(tColor, vDesk).rgb;
          float gooey = smoothstep(1.05, 1.5, h);
          filth *= 1. + (crumbs - .5) * mix(.5, .08, gooey);
          float lit = dot(slope, normalize(vec2(1., .45)));
          filth *= 1. + clamp(lit * .9, -.4, .5);
          filth = mix(filth, vec3(1.), smoothstep(.34, .55, lit) * gooey * .85);
          float away = distance(at, uSweepFrom);
          float ring = uSweep < 0. ? 0. : smoothstep(.14, .0, abs(away - uSweep));
          cover *= uSweep < 0. ? 1. : smoothstep(uSweep - .02, uSweep + .06, away);
          vec2 bubble = suds(at * 24.);
          vec2 tiny = suds(at * 80. + 9.);
          float foam = texture2D(tDirt, vDesk).g;
          float foamy = smoothstep(.12, .3, foam - (bubble.x - .6) * .22);
          vec3 lather = mix(vec3(.8, .95, 1.), vec3(.3, .68, .92), smoothstep(.5, 1.05, bubble.x) * .85 + smoothstep(.6, 1., tiny.x) * .2);
          lather = mix(lather, vec3(1.), smoothstep(.3, .5, bubble.y) * .9);
          foamy *= uSweep < 0. ? 1. : 0.;
          diffuseColor.rgb = mix(mix(filth, lather, foamy), vec3(1., 1., .86), ring);
          diffuseColor.a = max(max(cover * .97, foamy * .96), ring * .9);
          // Looking for leftovers: everything dirty glows, with a halo so even specks show up.
          float near = h;
          float glue = h > .03 ? 1. - texture2D(tColor, vDesk).a : 0.;
          for (int k = 0; k < 8; k++) {
            float a = float(k) * .7854;
            vec2 beside = vDesk + vec2(cos(a), sin(a)) * .014 / uSize;
            float there = thick(beside);
            near = max(near, there);
            if (there > .03) glue = max(glue, 1. - texture2D(tColor, beside).a); // the halo matches its dirt
          }
          float found = smoothstep(.03, .16, near) * uFind * (uSweep < 0. ? 1. : 0.);
          vec3 findColor = mix(vec3(.12, .95, 1.), vec3(1., .2, .62), smoothstep(.3, .6, glue));
          findColor *= .86 + .2 * sin(uTime * 9. - (at.x + at.y) * 14.);
          diffuseColor.a = max(diffuseColor.a, found * .95);`)
        .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, findColor, found * .82);\n#include <opaque_fragment>')
    },
  })
  const dirtLayer = mesh(new THREE.PlaneGeometry(DESK.width, DESK.height), dirtMaterial, [0, TOP + 0.004, 0], [-Math.PI / 2, 0, 0], { cast: false })
  dirtLayer.renderOrder = 1

  // Legs in tiny sneakers.
  const sneaker = toon(0xff3b5c)
  const sole = toon(0xffffff)
  const feet = []
  for (const [x, z] of [[-0.8, 0.3], [0.8, 0.3], [-0.8, -0.32], [0.8, -0.32]]) {
    const foot = group(
      mesh(box(0.17, 0.1, 0.27, 0.05), sneaker, [0, 0.085, 0.045]),
      mesh(box(0.185, 0.045, 0.29, 0.02), sole, [0, 0.026, 0.05]),
      mesh(box(0.09, 0.012, 0.02, 0.005), sole, [0, 0.138, 0.07]),
      mesh(box(0.09, 0.012, 0.02, 0.005), sole, [0, 0.13, 0.11]),
    )
    foot.position.set(x, 0, z)
    foot.rotation.y = x > 0 ? 0.25 : -0.25
    feet.push(foot)
    root.add(foot)
    body.add(mesh(new THREE.CylinderGeometry(0.075, 0.05, 0.62, 12), woodDark, [x, 0.42, z]))
  }

  // Drawers, with knobs.
  body.add(mesh(box(1.72, 0.24, 0.74, 0.04, 0.005), woodDark, [0, 0.68, 0]))
  const drawers = [-0.43, 0.43].map((x) => {
    const drawer = group(
      mesh(box(0.76, 0.17, 0.06, 0.03, 0.004), wood),
      mesh(new THREE.SphereGeometry(0.036, 16, 12), toon(COLORS.glove), [0, 0, 0.05]),
    )
    drawer.position.set(x, 0.68, 0.37)
    body.add(drawer)
    return drawer
  })

  // His face lives on the backboard, where you can see it while you scrub.
  const face = group()
  face.position.set(0, TOP, -0.44)
  const board = mesh(box(1.72, 0.6, 0.13, 0.06, 0.012), wood, [0, 0.27, 0])
  const eyes = [-0.25, 0.25].map((x) => {
    const eye = new GooglyEye(0.175, COLORS.woodDark)
    eye.position.set(x, 0.49, 0.06)
    eye.rotation.x = 0.18
    return eye
  })
  const brows = [-1, 1].map((side) => {
    const brow = mesh(box(0.24, 0.055, 0.06, 0.025, 0.004), toon(0x7a2c12), [side * 0.26, 0.73, 0.13])
    return brow
  })
  const mouthDark = new THREE.MeshBasicMaterial({ color: 0x5b0f2e })
  const halfMoon = new THREE.Shape()
  halfMoon.moveTo(-0.2, 0)
  halfMoon.quadraticCurveTo(0, -0.035, 0.2, 0)
  halfMoon.bezierCurveTo(0.2, -0.26, -0.2, -0.26, -0.2, 0)
  const mouth = group(
    mesh(new THREE.ShapeGeometry(halfMoon, 20), mouthDark, [0, 0, 0], [0, 0, 0], { cast: false }),
    mesh(new THREE.SphereGeometry(0.09, 18, 12).scale(1.15, 0.62, 0.3), toon(COLORS.pink), [0.02, -0.14, 0.004], [0, 0, 0], { cast: false }),
    mesh(box(0.066, 0.06, 0.03, 0.014), toon(0xffffff), [-0.036, -0.036, 0.012], [0, 0, 0.05], { cast: false }),
    mesh(box(0.066, 0.052, 0.03, 0.014), toon(0xffffff), [0.036, -0.032, 0.012], [0, 0, -0.06], { cast: false }),
  )
  mouth.position.set(0, 0.26, 0.075)
  const grin = mesh(new THREE.TorusGeometry(0.15, 0.017, 8, 24, Math.PI * 0.75), mouthDark, [0, 0.35, 0.072], [0, 0, Math.PI * 1.125], { cast: false })
  const cheeks = [-0.55, 0.55].map((x) =>
    mesh(new THREE.CircleGeometry(0.085, 20), new THREE.MeshBasicMaterial({ color: COLORS.pink, transparent: true, opacity: 0 }), [x, 0.27, 0.078], [0, 0, 0], { cast: false, receive: false }))
  face.add(board, ...eyes, ...brows, mouth, grin, ...cheeks)

  body.add(slab, top, dirtLayer, face)

  // Germs: small, rude and terrified of soap.
  const germs = []
  const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff })
  const eyeDark = new THREE.MeshBasicMaterial({ color: 0x1a0d2b })
  function addGerm({ x, y, size, color }, index) {
    const skin = toon(color, { rim: 0.8 })
    const legs = [-1, 1].map((side) => mesh(new THREE.CapsuleGeometry(0.006, 0.018, 3, 6), skin, [side * 0.018, 0.012, 0]))
    const eyeCount = [2, 1, 3, 2][index % 4]
    const eyeballs = Array.from({ length: eyeCount }, (_, i) => {
      const r = eyeCount === 1 ? 0.024 : 0.015
      const spread = (i - (eyeCount - 1) / 2) * 0.027
      return group(
        mesh(new THREE.SphereGeometry(r, 14, 10), eyeWhite, [spread, 0.066 - Math.abs(spread) * 0.25, 0.031], [0, 0, 0], { cast: false }),
        mesh(new THREE.SphereGeometry(r * 0.55, 10, 8), eyeDark, [spread, 0.066 - Math.abs(spread) * 0.25, 0.031 + r * 0.62], [0, 0, 0], { cast: false }),
      )
    })
    const mouthHole = mesh(new THREE.SphereGeometry(0.012, 12, 8).scale(1.2, 0.8, 0.4), eyeDark, [0, 0.037, 0.04], [0, 0, 0], { cast: false })
    const germBody = group(mesh(lumpy(new THREE.SphereGeometry(0.042, 26, 18), 0.005, 60), skin, [0, 0.05, 0]), ...legs, ...eyeballs, mouthHole)
    germBody.scale.setScalar(size)
    germBody.position.set(x - DESK.width / 2, TOP + 0.012, y - DESK.height / 2)
    body.add(germBody)
    germs.push({ x, y, size, body: germBody, mouth: mouthHole, panic: 0, scared: false, phase: index * 1.9, gone: 0, rude: 0 })
  }
  const clearGerms = () => {
    for (const { body: old } of germs) {
      old.removeFromParent()
      old.traverse((part) => part.geometry?.dispose())
    }
    germs.length = 0
  }

  const squash = new Spring(1, 240, 9)
  const lean = new Spring(0, 200, 8)
  const nod = new Spring(0, 160, 9)
  let tickle = 0
  let talking = 0
  let proud = 0
  let pixels
  let time = 0
  let finding = 0

  return {
    root,
    colliders: [{ minX: CENTER.x - 1, maxX: CENTER.x + 1, minZ: CENTER.z - 0.6, maxZ: CENTER.z + 0.72 }],
    face: { get center() { return face.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.45, 0)) }, radius: 0.55 },

    // Paints a brand new mess.
    // done: it was already finished when the game was last closed.
    soil(picture, mess, done) {
      const { cols, rows } = picture
      pixels = new Uint8Array(cols * rows * 2) // dirt, foam
      // Color is painted finer than the dirt grid, so slime and jam get smooth edges.
      const wide = cols * 2
      const tall = rows * 2
      const colors = new Uint8Array(wide * tall * 4)
      for (let row = 0; row < tall; row++) {
        for (let col = 0; col < wide; col++) {
          const x = ((col + 0.5) / wide) * DESK.width
          const y = ((row + 0.5) / tall) * DESK.height
          const [r, g, b] = mess.color(x, y)
          colors.set([Math.min(255, r), Math.min(255, g), Math.min(255, b), mess.sticky(x, y) ? 0 : 255], (row * wide + col) * 4)
        }
      }
      uniforms.tDirt.value?.dispose()
      uniforms.tColor.value?.dispose()
      const dirt = new THREE.DataTexture(pixels, cols, rows, THREE.RGFormat)
      const color = new THREE.DataTexture(colors, wide, tall, THREE.RGBAFormat)
      color.colorSpace = THREE.SRGBColorSpace
      for (const texture of [dirt, color]) texture.minFilter = texture.magFilter = THREE.LinearFilter
      dirt.unpackAlignment = 1
      color.needsUpdate = true
      uniforms.tDirt.value = dirt
      uniforms.tColor.value = color
      uniforms.uTexel.value.set(1.5 / cols, 1.5 / rows)
      uniforms.uSweep.value = -1
      dirtLayer.visible = !done
      proud = done ? 1 : 0
      clearGerms()
      mess.germs.forEach(addGerm)
      for (const germ of germs) if (picture.cells[cellUnder(germ, picture)] < 0.5) germ.gone = 1 // popped last time
      this.show(picture)
    },

    show({ cells, foam, cols, rows }) {
      for (let i = 0; i < cells.length; i++) {
        pixels[i * 2] = Math.min(255, cells[i] * 85)
        pixels[i * 2 + 1] = foam[i] * 255
      }
      uniforms.tDirt.value.needsUpdate = true
      for (const germ of germs) {
        if (germ.gone) continue
        const i = cellUnder(germ, { cols, rows })
        const at = this.toWorld([germ.x, germ.y], 0.05)
        if (cells[i] < 0.5) {
          germ.gone = 0.001
          this.onGermGone?.(at)
        } else if (foam[i] > 0.3 && !germ.scared) {
          germ.scared = true
          germ.panic = 1
          this.onGermScared?.(at)
        }
      }
    },

    // A dry rag got stuck on the slime. The germs find this hilarious.
    jeer() {
      for (const germ of germs) if (!germ.scared) germ.rude = 1.4
    },
    find: () => (finding = 3.2),

    who: DESKMOND,
    size: DESK,

    // Where a look lands on the desktop, forgiving near the edges. Coordinates match the rules.
    aim(ray, reach = 2.6) {
      if (ray.direction.y > -0.02) return null
      const distance = (TOP - ray.origin.y) / ray.direction.y
      if (distance > reach) return null
      const x = ray.origin.x + ray.direction.x * distance - (CENTER.x - DESK.width / 2)
      const y = ray.origin.z + ray.direction.z * distance - (CENTER.z - DESK.height / 2)
      const spare = 0.16
      if (x < -spare || y < -spare || x > DESK.width + spare || y > DESK.height + spare) return null
      return [clamp(x, 0.03, DESK.width - 0.03), clamp(y, 0.03, DESK.height - 0.03)]
    },

    toWorld: ([x, y], lift = 0) =>
      body.localToWorld(new THREE.Vector3(x - DESK.width / 2, TOP + lift, y - DESK.height / 2)),

    rub(dx, dy, dt) {
      const speed = Math.min(4, Math.hypot(dx, dy) / Math.max(dt, 0.001))
      tickle = Math.min(1, tickle + dt * (0.6 + speed * 0.9))
      lean.speed += dx * 9
      nod.speed += dy * 6
      eyes.forEach((eye, i) => eye.kick(dx * (24 + i * 8), -dy * 24))
    },

    poke() {
      squash.speed -= 2.6
      tickle = Math.min(1, tickle + 0.5)
      eyes.forEach((eye) => eye.kick(4 - Math.random() * 8, 5))
    },

    celebrate([x, y]) {
      uniforms.uSweep.value = 0
      finding = 0
      uniforms.uSweepFrom.value.set(x, y)
      squash.speed = -5
      proud = 1
    },

    get tickle() { return tickle },
    set talking(amount) { talking = amount },

    update(dt, { lookAt, camera, calm }) {
      time += dt
      tickle = Math.max(0, tickle - dt * 0.9)
      const wriggle = calm ? 0 : tickle
      squash.target = 1
      const tall = squash.update(dt) + Math.sin(time * 1.7) * 0.004 + Math.sin(time * 34) * 0.009 * wriggle
      body.scale.set(1 + (1 - tall) * 0.6, tall, 1 + (1 - tall) * 0.6)
      body.rotation.z = lean.update(dt) * 0.05 + Math.sin(time * 27) * 0.006 * wriggle
      body.rotation.x = nod.update(dt) * 0.03
      face.rotation.x = -0.05 + nod.value * 0.09 + Math.sin(time * 21) * 0.02 * wriggle
      face.rotation.z = -lean.value * 0.05 + Math.sin(time * 19) * 0.02 * wriggle

      feet.forEach((foot, i) => {
        const tap = Math.max(0, Math.sin(time * 26 + i * 2.1)) * wriggle + (proud ? Math.max(0, Math.sin(time * 9 + i * Math.PI)) * 0.5 : 0)
        foot.position.y = tap * 0.035
        foot.rotation.x = -tap * 0.3
      })
      drawers.forEach((drawer, i) => {
        const pop = Math.max(0, Math.sin(time * 15 + i * 2.4)) * wriggle
        drawer.position.z = 0.37 + pop * 0.045
      })

      const giggling = tickle > 0.12
      const open = Math.max(talking, giggling ? tickle * (0.5 + 0.35 * Math.sin(time * 24)) : 0, proud ? 0.75 + 0.12 * Math.sin(time * 9) : 0)
      mouth.scale.set(1 + 0.12 * open, clamp(open * 1.25, 0.001, 1.25), 1)
      mouth.visible = open > 0.12
      grin.visible = !mouth.visible
      for (const eye of eyes) {
        eye.squint = giggling && !proud ? clamp(tickle * 0.62) : 0
        eye.happy = proud > 0 || tickle > 0.82
        eye.update(dt, lookAt)
      }
      brows.forEach((brow, i) => {
        const side = i ? 1 : -1
        brow.position.y = ease(brow.position.y, 0.73 + 0.05 * tickle + 0.06 * proud + 0.03 * talking, 14, dt)
        brow.rotation.z = -side * mix(0.12, 0.42, Math.max(tickle, proud)) + Math.sin(time * 23 + i) * 0.07 * wriggle
      })
      for (const cheek of cheeks) cheek.material.opacity = ease(cheek.material.opacity, 0.75 * Math.max(tickle, proud), 6, dt)

      finding = Math.max(0, finding - dt)
      uniforms.uFind.value = smooth(0, 0.5, finding) * smooth(3.2, 3, finding)
      uniforms.uTime.value = calm ? 0 : time

      const here = body.worldToLocal(camera.position.clone())
      for (const germ of germs) {
        if (germ.gone) {
          germ.gone += dt * 6
          germ.body.scale.setScalar(Math.max(0.001, germ.size * (1 + germ.gone * 0.9) * (1 - smooth(0.4, 1, germ.gone))))
          germ.body.visible = germ.gone < 1
          continue
        }
        germ.rude = Math.max(0, germ.rude - dt)
        const fear = germ.scared ? 1 : 0
        const bounce = calm ? 0 : germ.rude > 0 ? Math.abs(Math.sin(time * 17 + germ.phase)) : fear ? Math.abs(Math.sin(time * 23 + germ.phase)) * 0.5 : 0
        const breathe = 1 + Math.sin(time * 3 + germ.phase) * 0.05 + bounce * 0.12
        germ.body.scale.set(germ.size * (2 - breathe), germ.size * breathe, germ.size * (2 - breathe))
        germ.body.position.y = TOP + 0.012 + bounce * 0.03
        germ.body.position.x = germ.x - DESK.width / 2 + (calm ? 0 : Math.sin(time * 41 + germ.phase) * 0.003 * fear)
        germ.body.rotation.y = Math.atan2(here.x - germ.body.position.x, here.z - germ.body.position.z)
        germ.body.rotation.z = Math.sin(time * 2.2 + germ.phase) * 0.12
        germ.mouth.scale.setScalar(fear ? 1.7 : germ.rude > 0 ? 1 + bounce * 0.6 : 0.7)
      }

      topShader.uShift.value = camera.position.x * 0.35 + camera.rotation.y * 0.5
      topShader.uGlow.value = ease(topShader.uGlow.value, proud, 3, dt)
      if (uniforms.uSweep.value >= 0) {
        uniforms.uSweep.value += dt * 2.6
        if (uniforms.uSweep.value > 2.6) dirtLayer.visible = false
      }
    },
  }
}
