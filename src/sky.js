// The sky over Muckingham, and whoever works up there: a sun who takes the day shift very seriously, and a moon who sleeps through all of hers.
import * as THREE from 'three'
import { DARK, GOLD, HOURS, MOON_AT, SUN_AT, TWINKLE, UNIFORMS } from './daylight.js'
import { group, mesh, painting } from './look.js'

const NONE = [0, 0, 0]
const FLAT = { cast: false, receive: false }
const FAR = 100 // how far away everybody up there is. The sky itself is behind everything, however far that goes
const plain = (color) => new THREE.MeshBasicMaterial({ color, fog: false })
const disc = (r, sides = 48) => new THREE.CircleGeometry(r, sides)
const arch = (r, thick) => new THREE.TorusGeometry(r, thick, 6, 20, Math.PI)

// She's asleep already. She has an early start.
export function createMoon() {
  const [pale, spot, line, cap] = [0xffefb8, 0xf2d792, 0x9a6a50, 0x8c6bd6].map(plain)
  const hat = new THREE.Shape()
  hat.moveTo(-6.9, 4.6)
  hat.quadraticCurveTo(0, 8, 6.6, 5.2)
  hat.quadraticCurveTo(6.5, 13, 11.5, 9.5)
  hat.quadraticCurveTo(5, 17, -1, 13)
  hat.quadraticCurveTo(-6, 10, -6.9, 4.6)
  return group(
    mesh(disc(8), pale, NONE, NONE, FLAT), ...[[-4, 2.6, 1.3], [3.7, -4, 1.6], [-2.4, -5.2, 0.9], [5, 2, 0.8]].map(([x, y, r]) => mesh(disc(r, 24), spot, [x, y, 0.05], NONE, FLAT)),
    ...[-1, 1].map((side) => mesh(arch(1, 0.17), line, [side * 2.5, 0.4, 0.1], [0, 0, Math.PI], FLAT)), mesh(arch(0.9, 0.16), line, [0, -2.1, 0.1], [0, 0, Math.PI], FLAT),
    mesh(new THREE.ShapeGeometry(hat), cap, [0, 0, 0.2], NONE, FLAT), mesh(disc(1.35, 24), pale, [11.6, 9.2, 0.3], NONE, FLAT),
  )
}

// Sunglasses, because somebody has to look at him all day. That somebody is him, in the pond.
function createSun() {
  const [face, rays, dark, glint, line] = [0xffd94a, 0xffe98f, 0x2b1745, 0xffffff, 0xb8641e].map(plain)
  const spiky = new THREE.Shape()
  for (let i = 0; i < 48; i++) {
    const r = i % 2 ? 7.4 : i % 4 ? 11.4 : 9.7
    spiky[i ? 'lineTo' : 'moveTo'](Math.cos((i / 48) * 6.2832) * r, Math.sin((i / 48) * 6.2832) * r)
  }
  const glass = (side) => {
    const shape = new THREE.Shape()
    shape.moveTo(side * 0.6, 2.2)
    shape.lineTo(side * 5.2, 2.6)
    shape.quadraticCurveTo(side * 5.4, -1, side * 3, -1.1)
    shape.quadraticCurveTo(side * 0.8, -1, side * 0.6, 2.2)
    return mesh(new THREE.ShapeGeometry(shape), Object.assign(dark, { side: THREE.DoubleSide }), [0, 0, 0.12], NONE, FLAT)
  }
  const crown = mesh(new THREE.ShapeGeometry(spiky), rays, NONE, NONE, FLAT)
  const shades = group(glass(-1), glass(1), mesh(new THREE.PlaneGeometry(1.6, 0.5), dark, [0, 2, 0.12], NONE, FLAT), ...[-3.4, 1.6].map((x) => mesh(new THREE.PlaneGeometry(1.5, 0.32), glint, [x, 1.2, 0.14], [0, 0, 0.7], FLAT)))
  const lids = [-1, 1].map((side) => mesh(arch(1.1, 0.2), line, [side * 2.7, 0.9, 0.09], [0, 0, Math.PI], FLAT)) // what's behind them, once he's tired
  const smile = mesh(arch(2, 0.26), line, [0.3, -2.4, 0.1], [0, 0, Math.PI], FLAT)
  const yawn = mesh(disc(1.35, 28), line, [0, -4, 0.11], NONE, FLAT)
  const root = group(crown, mesh(disc(7.4), face, [0, 0, 0.04], NONE, FLAT), ...lids, smile, yawn, shades)
  return {
    root,
    update(t, calm) {
      const tired = GOLD.value
      crown.rotation.z = calm ? 0 : t * 0.06
      shades.position.set(0, -1.7 * tired, 0) // they slide down his nose
      shades.rotation.z = calm ? 0 : Math.sin(t * 0.7) * 0.03
      const wide = tired > 0.4 ? Math.max(0, calm ? 0.4 : Math.sin(t * 0.8)) : 0
      yawn.visible = wide > 0.05
      yawn.scale.set(0.75 + wide * 0.35, 0.3 + wide, 1)
      smile.visible = !yawn.visible
    },
  }
}

// What people here see in the stars. They're bathroom people.
const PICTURES = [
  // The Big Dripper.
  { at: [-0.62, 0.62, -0.5], size: 46, lines: [[[60, 190], [150, 180], [240, 190], [330, 200], [372, 250], [366, 320]], [[210, 186], [206, 110], [140, 96]], [[206, 110], [276, 100]]], extra: [[366, 392], [368, 440]] },
  // Ursa Rubber: the great duck.
  { at: [0.55, 0.66, -0.52], size: 40, lines: [[[90, 300], [130, 390], [260, 420], [380, 380], [430, 280], [340, 300], [286, 268], [300, 190], [240, 130], [170, 150], [150, 220], [90, 232], [150, 250], [160, 290], [90, 300]]], extra: [[214, 186]] },
  // The Toothbrush. There's always one more star in it than last night.
  { at: [0.1, 0.72, 0.7], size: 38, lines: [[[70, 430], [170, 330], [270, 230], [380, 120], [430, 170]], [[300, 200], [350, 250]], [[340, 160], [390, 210]]], extra: [] },
]
function createPicture({ at, size, lines, extra }) {
  const art = painting(512, 512, (g) => {
    g.lineCap = g.lineJoin = 'round'
    g.strokeStyle = 'rgba(170, 196, 255, .34)'
    g.lineWidth = 5
    for (const line of lines) {
      g.beginPath()
      line.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y))
      g.stroke()
    }
    for (const [i, [x, y]] of [...lines.flat(), ...extra].entries()) {
      const r = 15 + ((i * 7) % 4) * 4
      const soft = g.createRadialGradient(x, y, 1, x, y, r)
      soft.addColorStop(0, '#ffffff')
      soft.addColorStop(0.3, 'rgba(214, 226, 255, .8)')
      soft.addColorStop(1, 'rgba(160, 186, 255, 0)')
      g.fillStyle = soft
      g.fillRect(x - r, y - r, r * 2, r * 2)
    }
  })
  const made = mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: art, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }), NONE, NONE, FLAT)
  made.position.set(...at).normalize().multiplyScalar(FAR - 4)
  made.lookAt(0, 0, 0)
  return made
}

// friends: whether the sun, the moon and the pictures are up there too, or only the colors.
export function createSky({ friends = true } = {}) {
  const shot = { value: new THREE.Vector4(0, 0, 0, 9) } // a shooting star: where it starts, and how long ago that was
  const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { ...UNIFORMS, uShot: shot },
    // As far away as it gets, whatever the camera can see.
    vertexShader: 'varying vec3 vAt; void main() { vAt = position; gl_Position = (projectionMatrix * modelViewMatrix * vec4(position, 1.)).xyww; }',
    fragmentShader: `varying vec3 vAt;
      uniform vec4 uShot;
      ${HOURS}
      void main() {
        vec3 at = normalize(vAt);
        float h = at.y;
        vec3 low = vec3(.98, .9, .78), middle = vec3(.45, .82, .96), top = vec3(.13, .55, .9);
        float west = .5 + .5 * dot(normalize(at.xz + .0001), normalize(uSun.xz + .0001));
        low = mix(low, mix(vec3(1., .6, .55), vec3(1., .72, .36), west), uGold);
        middle = mix(middle, mix(vec3(.62, .4, .72), vec3(1., .5, .44), west), uGold);
        top = mix(top, vec3(.27, .24, .62), uGold);
        low = mix(low, vec3(1., .8, .68), uRosy); middle = mix(middle, vec3(1., .66, .74), uRosy); top = mix(top, vec3(.42, .5, .9), uRosy);
        low = mix(low, vec3(.13, .11, .34), uDark); middle = mix(middle, vec3(.042, .045, .2), uDark); top = mix(top, vec3(.01, .012, .075), uDark);
        vec3 c = mix(mix(low, middle, smoothstep(-.05, .2, h)), top, smoothstep(.18, .8, h));
        c = mix(c, mix(vec3(.5, .2, .5), vec3(.16, .08, .42), smoothstep(0., .5, h)), uDark * (1. - uDark) * 2.); // halfway there, everything is purple
        c += vec3(1., .62, .3) * pow(max(0., dot(at, uSun)), 9.) * (.1 + .3 * uGold + .2 * uRosy) * (1. - uDark);
        c += vec3(.36, .42, .85) * pow(max(0., dot(at, uMoon)), 26.) * .3 * uDark;
        if (uDark > .02 && h > -.05) {
          float up = smoothstep(.02, .3, h);
          vec2 where = vec2(atan(at.z, at.x), asin(clamp(h, -1., 1.)));
          // Closer to the top there's less room, so fewer of them fit.
          float around = floor(cos(where.y) * 30. + 4.);
          c += starry(vec2(where.x * around, where.y * 30.), .2) * uDark * up;
          // Spilled bath foam. Astronomers have a longer word for it.
          float band = exp(-pow(dot(at, normalize(vec3(.55, .42, -.72))) * 5.5, 2.));
          float suds = starry(at.xz * 46. + at.y * 21., .55) + starry(at.zy * 71. + at.x * 13., .5) * .7;
          c += (vec3(.06, .055, .17) + vec3(.8, .86, 1.) * suds * .3) * band * uDark * up;
          if (uShot.w < 1.) {
            vec3 from = uShot.xyz, way = normalize(vec3(-from.z, -.35, from.x));
            vec3 off = at - from;
            float along = dot(off, way), beside = length(off - way * along), head = uShot.w * .75;
            c += vec3(1., .96, .8) * smoothstep(.007, 0., beside) * smoothstep(head - .3, head, along) * step(along, head) * smoothstep(1., .6, uShot.w) * uDark;
          }
        }
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  }))
  dome.renderOrder = -1000
  dome.frustumCulled = false
  const root = group(dome)
  if (!friends) return { root, dome, update: () => {} }
  const sun = createSun()
  const moon = createMoon()
  moon.scale.setScalar(0.92)
  sun.root.scale.setScalar(0.8)
  const pictures = PICTURES.map(createPicture)
  root.add(sun.root, moon, ...pictures)
  let next = 14 // seconds until something falls down
  const put = (part, at, tilt) => {
    part.position.copy(at.value).multiplyScalar(FAR)
    part.lookAt(root.position)
    part.rotateZ(tilt)
  }
  return {
    root, dome, sun, moon, shot,
    // from: whoever looks at it. No matter how far he walks, it stays this far away.
    update(dt, t, { from, calm }) {
      if (from) root.position.copy(from)
      root.updateMatrixWorld()
      if (!calm) TWINKLE.value = t
      sun.root.visible = SUN_AT.value.y > -0.14
      moon.visible = DARK.value > 0.1 && MOON_AT.value.y > -0.1
      if (sun.root.visible) {
        put(sun.root, SUN_AT, 0)
        sun.update(t, calm)
      }
      if (moon.visible) put(moon, MOON_AT, calm ? 0 : Math.sin(t * 0.35) * 0.05)
      for (const picture of pictures) {
        picture.visible = DARK.value > 0.3
        picture.material.opacity = DARK.value * 0.9
      }
      shot.value.w += dt / 0.9
      if (DARK.value < 0.8 || calm || (next -= dt) > 0) return
      next = 16 + Math.random() * 26
      const angle = Math.random() * 6.283
      shot.value.set(Math.cos(angle) * 0.72, 0.62, Math.sin(angle) * 0.72, 0)
    },
  }
}
