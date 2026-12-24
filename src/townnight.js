// Muckingham after dark: the lampposts glow, soap bubbles wander about like fireflies, and every house snores in its own key.
// Nothing here is a real light. It's all paint that wakes up when the sun goes to bed.
import * as THREE from 'three'
import { DARK, TWINKLE, UNIFORMS } from './daylight.js'
import { FILLERS, LAMPS, PLACES, POND, TOWN, doorstep, ground } from './townmap.js'
import { dice } from './stage.js'
import { group, painting } from './look.js'

const BULB = [0.68, 3.24] // how far a lamp hangs over the road, and how high
const NEAR = 8 // from here on he hears them snore
const BREATH = 3.3 // seconds between two snores

const lit = LAMPS.map(({ x, z, turn }) => {
  const by = turn - Math.PI / 2
  return { x: x + Math.cos(by) * BULB[0], z: z - Math.sin(by) * BULB[0], y: ground(x, z) + BULB[1] }
})
const glow = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }
const sleepless = 'attribute float aSeed; varying float vSeed; uniform float uDark, uTwinkle;'

// Soft round light around every bulb. One of them has a loose wire. Every town has one.
function halos() {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(lit.flatMap(({ x, y, z }) => [x, y, z]), 3))
  geometry.setAttribute('aSeed', new THREE.Float32BufferAttribute(lit.map((_, i) => i), 1))
  return new THREE.Points(geometry, new THREE.ShaderMaterial({
    ...glow, uniforms: UNIFORMS,
    vertexShader: `${sleepless}
      void main() {
        vSeed = aSeed;
        vec4 seen = modelViewMatrix * vec4(position, 1.);
        gl_Position = projectionMatrix * seen;
        gl_PointSize = min(420., projectionMatrix[1][1] * 2100. / max(.1, -seen.z)) * step(.02, uDark);
      }`,
    fragmentShader: `varying float vSeed; uniform float uDark, uTwinkle;
      void main() {
        float far = length(gl_PointCoord - .5) * 2.;
        float loose = vSeed == 4. ? .62 + .38 * step(.12, fract(sin(floor(uTwinkle * 9.) * 12.99) * 437.5)) : 1.;
        gl_FragColor = vec4(1., .8, .46, (pow(max(0., 1. - far), 2.6) * .85 + smoothstep(.2, .05, far) * .5) * uDark * loose);
      }`,
  }))
}

// Light on the ground, under every lamp and in front of every door. It lies on the hills like a blanket.
function pools() {
  const spots = [...lit.map(({ x, z }) => [x, z, 5.6, 0.85]), ...Object.keys(PLACES).map((id) => [doorstep(id).x, doorstep(id).z, 3.2, 0.6]), ...FILLERS.map(({ x, z, turn }) => [x + Math.sin(turn) * 1.1, z + Math.cos(turn) * 1.1, 2.6, 0.5])]
  const [at, shine, index] = [[], [], []]
  const [RINGS, AROUND] = [6, 26]
  for (const [x, z, wide, much] of spots) {
    const first = at.length / 3
    for (let r = 0; r <= RINGS; r++) for (let a = 0; a < AROUND; a++) {
      const [far, angle] = [r / RINGS, (a / AROUND) * Math.PI * 2]
      const [px, pz] = [x + Math.cos(angle) * far * wide, z + Math.sin(angle) * far * wide]
      at.push(px, ground(px, pz) + 0.05, pz)
      shine.push(much * (1 - far) ** 1.6)
      if (r === RINGS) continue
      const [here, next] = [first + r * AROUND + a, first + r * AROUND + ((a + 1) % AROUND)]
      index.push(here, next, here + AROUND, next, next + AROUND, here + AROUND)
    }
  }
  const geometry = new THREE.BufferGeometry().setIndex(index)
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  geometry.setAttribute('aSeed', new THREE.Float32BufferAttribute(shine, 1))
  return new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    ...glow, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: UNIFORMS,
    vertexShader: `${sleepless} void main() { vSeed = aSeed; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: 'varying float vSeed; uniform float uDark; void main() { gl_FragColor = vec4(1., .72, .38, vSeed * uDark); }',
  }))
}

// Soap bubbles that swallowed a bit of lamplight. The biologist who came to count them is still counting.
function fireflies() {
  const roll = dice(41)
  const [at, seeds] = [[], []]
  const round = [...Object.values(PLACES), ...FILLERS, { x: POND.x, z: POND.z }, { x: POND.x + 4, z: POND.z + 3 }]
  for (let i = 0; i < 130; i++) {
    const { x, z } = round[i % round.length]
    const [px, pz] = [x + roll(-7, 7), z + roll(-7, 7)]
    at.push(px, ground(px, pz) + roll(0.5, 2.3), pz)
    seeds.push(roll(0, 100))
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  geometry.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds, 1))
  return new THREE.Points(geometry, new THREE.ShaderMaterial({
    ...glow, uniforms: UNIFORMS,
    vertexShader: `${sleepless}
      void main() {
        vSeed = aSeed;
        vec3 at = position + vec3(sin(uTwinkle * .31 + aSeed) * 1.3, sin(uTwinkle * .5 + aSeed * 2.) * .35, cos(uTwinkle * .27 + aSeed * 1.7) * 1.3);
        vec4 seen = modelViewMatrix * vec4(at, 1.);
        gl_Position = projectionMatrix * seen;
        gl_PointSize = min(46., projectionMatrix[1][1] * (70. + 30. * sin(aSeed)) / max(.1, -seen.z)) * step(.02, uDark);
      }`,
    fragmentShader: `varying float vSeed; uniform float uDark, uTwinkle;
      void main() {
        vec2 off = (gl_PointCoord - .5) * 2.;
        float far = length(off);
        float skin = smoothstep(.62, .74, far) * smoothstep(.86, .76, far), heart = pow(max(0., 1. - far), 2.) * .9, glint = smoothstep(.2, .06, length(off - vec2(-.3, -.34)));
        vec3 tint = mix(vec3(1., .86, .42), vec3(.55, 1., .82), fract(vSeed * .37));
        gl_FragColor = vec4(tint, (skin * .5 + heart + glint) * uDark * (.45 + .55 * sin(uTwinkle * 1.3 + vSeed * 3.)));
      }`,
  }))
}

// Three letters over every roof where somebody is asleep. It's always the same letter.
function letters(roofs) {
  const [at, seeds, sleeps] = [[], [], []]
  roofs.forEach(({ x, y, z }, i) => {
    for (let n = 0; n < 3; n++) {
      at.push(x, y, z)
      seeds.push(i * 0.37 + n / 3)
      sleeps.push(0)
    }
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  geometry.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds, 1))
  geometry.setAttribute('aSleeps', new THREE.Float32BufferAttribute(sleeps, 1))
  const art = painting(64, 64, (g) => {
    g.lineWidth = 11
    g.lineCap = g.lineJoin = 'round'
    g.strokeStyle = '#ffffff'
    g.beginPath()
    g.moveTo(16, 16)
    g.lineTo(48, 16)
    g.lineTo(16, 48)
    g.lineTo(48, 48)
    g.stroke()
  })
  const points = new THREE.Points(geometry, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, uniforms: { ...UNIFORMS, uArt: { value: art } },
    vertexShader: `${sleepless} attribute float aSleeps; varying float vShows;
      void main() {
        vSeed = aSeed;
        float up = fract(uTwinkle * .16 + aSeed);
        vec3 at = position + vec3(sin(up * 7. + aSeed * 9.) * .3 + up * .5, up * 2.6, 0.);
        vec4 seen = modelViewMatrix * vec4(at, 1.);
        gl_Position = projectionMatrix * seen;
        vShows = aSleeps * uDark * smoothstep(0., .15, up) * smoothstep(1., .65, up);
        gl_PointSize = min(120., projectionMatrix[1][1] * (150. + 260. * up) / max(.1, -seen.z)) * step(.02, vShows);
      }`,
    fragmentShader: 'uniform sampler2D uArt; varying float vShows; void main() { gl_FragColor = vec4(.86, .92, 1., texture2D(uArt, gl_PointCoord).a * vShows * .9); }',
  }))
  return { points, show: (i, on) => {
    const { aSleeps } = geometry.attributes
    if (aSleeps.getX(i * 3) === Number(on)) return
    for (let n = 0; n < 3; n++) aSleeps.setX(i * 3 + n, Number(on))
    aSleeps.needsUpdate = true
  } }
}

// doors: [{ id, who, top }], from the town. asleep(id): whether somebody who has a job for him is in bed. quiet: whether somebody is talking.
export function createTownNight(doors, { sound, asleep }) {
  const homes = doors.filter(({ id }) => !id || ['family', 'germaphobe', 'floorunder', 'septic', 'slasher'].includes(id)).map(({ id, who, top }) => ({ id, pitch: who?.pitch ?? { family: 210, germaphobe: 420, floorunder: 520, septic: 240, slasher: 110 }[id], x: top.x, y: top.y + 1.6, z: top.z }))
  const roofs = letters(homes)
  const root = group(halos(), pools(), fireflies(), roofs.points)
  root.children.forEach((part) => ((part.frustumCulled = false), (part.renderOrder = 3)))
  root.name = `${TOWN} by night`
  let breath = 1
  let checked = 0
  const sleeps = ({ id }) => DARK.value > 0.6 && (!id || asleep(id))
  return {
    root,
    // The nearest one asleep, if he's close enough to hear it.
    update(dt, { x, z }, { calm, time, quiet }) {
      if (!calm) TWINKLE.value = time
      root.visible = DARK.value > 0.02
      if (!root.visible) return
      if ((checked -= dt) <= 0) {
        checked = 0.5
        homes.forEach((home, i) => roofs.show(i, sleeps(home)))
      }
      if ((breath -= dt) > 0) return
      breath = BREATH
      const near = homes.filter(sleeps).map((home) => ({ home, far: Math.hypot(home.x - x, home.z - z) })).sort((a, b) => a.far - b.far)[0]
      if (near?.far < NEAR && !quiet) sound.snore({ loud: 0.75 * (1 - near.far / NEAR) ** 0.8, pitch: Math.sqrt(near.home.pitch / 300) })
    },
  }
}
