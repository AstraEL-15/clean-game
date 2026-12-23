// Mr. Floorunder's body: as flat as a doormat, with both eyes on top, and a skin that turns into whatever he's lying on.
import * as THREE from 'three'
import { GooglyEye, Spring, clamp, ease, group, mesh, mix, smooth, toon } from './look.js'
import { moving } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const TALL = 1.12 // from his tail to the top of his head
const MIDDLE = 0.62 // how far up that his middle is
// What he can look like, in the order the paint below knows them.
const SKINS = ['himself', 'grime', 'driveway', 'lawn', 'panic', 'yellow', 'waves', 'sand']
const FLAT = [0.4, 0.45, 0.05] // half of him, each way
const ROUND = 0.94 // the same, any way, once there's far too much air in him

// His outline, tail down. grow: how much wider. wavy: for the frill around the edge.
function outline(grow, wavy = 0) {
  const shape = new THREE.Shape()
  const steps = 96
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2 - Math.PI / 2 // from the tail, around, and back
    const ruffle = wavy * Math.sin(a * 26) * smooth(0.12, 0.4, Math.abs(Math.sin((a + Math.PI / 2) / 2)))
    const wide = (0.4 + grow + ruffle) * (0.94 + 0.1 * Math.sin(a))
    const high = 0.45 + grow + ruffle
    shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * wide, MIDDLE + 0.04 + Math.sin(a) * high)
  }
  return shape
}
const tail = () => {
  const shape = new THREE.Shape()
  shape.moveTo(-0.07, 0.24)
  shape.quadraticCurveTo(-0.1, 0.1, -0.25, -0.02)
  shape.quadraticCurveTo(-0.12, 0.03, 0, 0.0)
  shape.quadraticCurveTo(0.12, 0.03, 0.25, -0.02)
  shape.quadraticCurveTo(0.1, 0.1, 0.07, 0.24)
  return shape
}
const puffy = (shape, depth, soft) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: soft, bevelThickness: soft, bevelSegments: 5, curveSegments: 10 }).translate(0, 0, -depth / 2)

export function createFlounder() {
  const skin = { uFrom: { value: 0 }, uTo: { value: 0 }, uTurn: { value: 1 }, uTime: { value: 0 } }
  const paint = (darker) => toon(0xffffff, {
    rim: 0.35, grain: 0.1,
    patch(shader) {
      Object.assign(shader.uniforms, skin)
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', `uniform float uFrom, uTo, uTurn, uTime;
          vec3 pattern(float kind, vec3 p) {
            float big = noise3(p * vec3(5., 5., 2.) + 3.), fine = noise3(p * vec3(26., 26., 6.));
            if (kind < .5) { // worried, with spots
              float spot = smoothstep(.62, .7, noise3(p * vec3(9., 9., 3.) + 11.));
              return mix(mix(vec3(.93, .53, .27), vec3(.98, .68, .4), big), vec3(.62, .24, .16), spot * .8);
            }
            if (kind < 1.5) return mix(vec3(.15, .1, .045), vec3(.1, .22, .03), smoothstep(.35, .65, big)) * (.75 + .7 * fine);
            if (kind < 2.5) return vec3(.62, .55, .74) * (.86 + .2 * fine + .08 * big);
            if (kind < 3.5) return mix(vec3(.2, .62, .1), vec3(.32, .78, .16), step(.5, fract(p.x * 9. + fine * .5))) * (.85 + .3 * fine);
            if (kind < 4.5) { // a chessboard, which is what he does when he panics
              float check = mod(floor(p.x * 8.5 + .5) + floor(p.y * 8.5), 2.);
              float flash = step(.5, fract(uTime * 5.));
              return mix(mix(vec3(.02, .01, .05), vec3(1.), check), mix(vec3(1., .85, .05), vec3(.95, .08, .3), check), flash);
            }
            if (kind < 5.5) return vec3(1., .72, .02) * (.92 + .1 * fine);
            if (kind < 6.5) { // the wallpaper, more or less
              float wave = abs(fract(p.y * 5. + sin(p.x * 17.) * .09) - .5);
              return mix(vec3(.02, .28, .31), mix(vec3(.05, .45, .43), vec3(.28, .86, .73), smoothstep(.09, .05, wave)), smoothstep(.24, .2, wave));
            }
            return mix(vec3(1., .72, .32), vec3(.86, .53, .2), smoothstep(.45, .7, fine)) * (.92 + .16 * big);
          }
          void main() {`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          // The new one spreads out from his middle.
          float reach = distance(vLocal.xy, vec2(0., ${MIDDLE.toFixed(2)})) + noise3(vLocal * 14.) * .12;
          vec3 was = pattern(uFrom, vLocal), now = pattern(uTo, vLocal);
          diffuseColor.rgb = mix(was, now, smoothstep(reach - .06, reach, uTurn * 1.1)) * ${darker.toFixed(2)};`)
    },
  })
  const scales = paint(1)
  const fins = paint(0.86)
  const body = group(
    mesh(puffy(outline(0), 0.018, 0.045), scales),
    mesh(puffy(outline(0.075, 0.014), 0.004, 0.012), fins),
    mesh(puffy(tail(), 0.004, 0.012), fins),
  )
  // Both eyes on the same side, and much too close together.
  const eyes = [[-0.115, 0.9, 0.125], [0.115, 0.865, 0.105]].map(([x, y, r]) => {
    const eye = new GooglyEye(r, 0xe08a4a)
    eye.position.set(x, y, 0.085)
    return eye
  })
  const ink = toon(0x4a1c3a, { rim: 0.2 })
  const brows = [-1, 1].map((side) => moving(mesh(new THREE.CapsuleGeometry(0.016, 0.1, 5, 10).rotateZ(Math.PI / 2), ink, [side * 0.125, side < 0 ? 1.035 : 0.985, 0.13], [0, 0, side * -0.42], { cast: false })))
  const mouth = moving(mesh(new THREE.SphereGeometry(0.075, 22, 14).scale(1.35, 1, 0.3), new THREE.MeshBasicMaterial({ color: 0x5a1238 }), [0.03, 0.665, 0.062], [0, 0, -0.1], { cast: false }))
  const lip = moving(mesh(new THREE.TorusGeometry(0.085, 0.02, 10, 28).scale(1.3, 1, 1), toon(0xff9a7a, { rim: 0.5 }), [0.03, 0.665, 0.06], [0, 0, -0.1], { cast: false }))
  // He dresses for work. Nobody knows what work.
  const silk = toon(0xff4f8b, { rim: 0.6 })
  const stripe = toon(0xffffff, { rim: 0.4 })
  const tie = moving(group(
    mesh(new THREE.SphereGeometry(0.034, 14, 10).scale(1.2, 1, 0.8), silk),
    mesh(new THREE.ConeGeometry(0.062, 0.2, 4).rotateY(Math.PI / 4).scale(1, 1, 0.3), silk, [0, -0.1, 0]),
    ...[-0.085, -0.14].map((y, i) => mesh(new THREE.CylinderGeometry(0.026 + i * 0.013, 0.031 + i * 0.013, 0.02, 4).rotateY(Math.PI / 4).scale(1.12, 1, 0.38), stripe, [0, y, 0], [0, 0, 0.12])),
  ))
  tie.position.set(0.01, 0.5, 0.075)
  const hands = [-1, 1].map((side) => {
    const hand = moving(group(mesh(new THREE.SphereGeometry(0.13, 20, 12).scale(1.05, 0.62, 0.2).translate(side * 0.1, 0, 0), fins)))
    hand.position.set(side * 0.36, 0.58, 0.05)
    return hand
  })
  // Everything he is when he's full of air.
  const ball = moving(mesh(new THREE.SphereGeometry(FLAT[1], 44, 30), scales))
  ball.visible = false
  const face = [...eyes, ...brows, mouth, lip, tie].map((part) => ({ part, y: part.position.y, z: part.position.z }))
  const inner = group(body, ...eyes, ...brows, mouth, lip, tie, ...hands, ball)
  const root = group(inner)
  const squash = new Spring(1, 230, 9)
  const wave = new Spring(0, 90, 6)
  const at = { x: 0, y: 0, z: 0, yaw: 0 }
  const center = V()
  let up = 0 // 0: flat on the ground, 1: standing on his tail
  let air = 0 // how high off the ground he is, and how far around
  let spin = 0
  let time = 0
  let scared = 0

  return {
    root, at, eyes, center,
    // How far up he's standing, from 0 to 1. air, spin: for when he jumps.
    stand: (value) => (up = value),
    leap: (high, around) => ([air, spin] = [high, around]),
    get up() { return up },
    talking: 0,
    look: null,
    shut: 0, // from 0 to 1: how tightly he keeps his eyes closed, hoping nobody sees him
    pitch: 0, // how steeply he swims up
    roll: 0,
    puff: 0, // from 0 to 1: how round he is
    // How far it is from the middle of him to the outside.
    get wide() { return mix(FLAT[1], ROUND, smooth(0, 1, this.puff)) },
    wriggling: 0,
    // Turns into something. at once: he already was.
    wear(name, atOnce = false) {
      const next = SKINS.indexOf(name)
      if (skin.uTo.value === next && !atOnce) return
      skin.uFrom.value = atOnce ? next : skin.uTo.value
      skin.uTo.value = next
      skin.uTurn.value = atOnce ? 1 : 0
    },
    get wears() { return SKINS[skin.uTo.value] },
    scare() {
      scared = 1
      squash.speed = 6
      wave.speed = 9
      eyes.forEach((eye) => eye.kick(6 - Math.random() * 12, 9))
    },
    poke() {
      squash.speed = -4
      wave.speed += 3
      eyes.forEach((eye) => eye.kick(5 - Math.random() * 10, 6))
    },
    update(dt, { calm }) {
      time += dt
      skin.uTime.value = calm ? 0 : time
      skin.uTurn.value = Math.min(1, skin.uTurn.value + dt * 1.7)
      scared = Math.max(0, scared - dt * 0.8)
      const k = smooth(0, 1, up)
      const tall = clamp(squash.update(dt), 0.6, 1.5)
      const wag = wave.update(dt)
      const wriggle = calm ? 0 : this.wriggling
      const breath = calm ? 0 : Math.sin(time * 2.1) * 0.012
      root.position.set(at.x, at.y + 0.06 * (1 - k) + 0.02 * k + air, at.z)
      root.rotation.set(0, at.yaw, 0)
      // Lying down, his head points the way he faces.
      inner.rotation.set(-(Math.PI / 2) * (1 - k) + spin + this.pitch + wag * 0.03 * k, 0, this.roll + wag * 0.05 * k + Math.sin(time * 17) * 0.13 * wriggle)
      inner.scale.set((1 + (1 - tall) * 0.4) * (1 - 0.05 * wriggle), tall, 1 + (tall - 1) * 0.6 + breath * 4 * (1 - k))
      // He turns around his middle, not around his tail.
      const [y, z] = [MIDDLE * (1 - k), 0]
      inner.position.set(0, 0, 0)
      inner.position.sub(V(0, y, z).applyEuler(inner.rotation))
      if (spin) inner.position.y += MIDDLE * k * (1 - Math.cos(spin))
      root.updateMatrixWorld()
      const fat = smooth(0, 1, this.puff)
      const lifts = (ROUND + 0.1 - MIDDLE - 0.04) * fat // so his tail stays on the outside
      center.set(0, MIDDLE + 0.12 * (1 - fat) + lifts, 0.05 * (1 - fat)).applyMatrix4(inner.matrixWorld)
      ball.visible = fat > 0.01
      const [rx, ry, rz] = FLAT.map((half) => mix(half, ROUND, fat))
      ball.scale.set(rx / FLAT[1], ry / FLAT[1], rz / FLAT[1])
      ball.position.y = MIDDLE + 0.04 + lifts
      // His face stays on the outside.
      for (const { part, y, z: usual } of face) {
        part.position.y = y + lifts * 0.95
        const [fx, fy] = [part.position.x / rx, (part.position.y - ball.position.y) / ry]
        part.position.z = usual + (rz * Math.sqrt(Math.max(0, 1 - fx * fx - fy * fy)) - FLAT[2]) * (fat ? 1 : 0)
      }
      const gasp = Math.max(this.talking, scared)
      mouth.scale.set(1 - 0.2 * gasp, 0.16 + gasp * 1.15, 1)
      lip.scale.set(1 - 0.16 * gasp, 0.3 + gasp * 1.02, 1)
      tie.rotation.z = -inner.rotation.z * 0.8 + wag * 0.12
      tie.rotation.x = 0.1 * k
      hands.forEach((hand, i) => {
        const side = i ? 1 : -1
        const fret = calm ? 0 : Math.sin(time * (5 + 9 * scared) + i) * (0.12 + 0.5 * scared) // wringing what he has instead of hands
        hand.rotation.set(0, 0, side * (-0.5 * k + fret - 0.7 * scared))
        hand.position.set(side * mix(0.36, ROUND * 0.95, fat), 0.58 + lifts, 0.05)
      })
      brows.forEach((brow, i) => (brow.position.y += 0.05 * scared + 0.012 * this.talking))
      for (const eye of eyes) {
        eye.squint = ease(eye.squint, scared ? 0 : this.shut, 9, dt)
        eye.scale.setScalar(1 + 0.35 * scared)
        eye.update(dt, this.look)
      }
    },
  }
}
