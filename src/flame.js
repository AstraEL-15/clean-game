// Flambert, a flame with a face and big plans. And his smoke.
import * as THREE from 'three'
import { eyes, mouth } from './folks.js'
import { COLORS, Spring, clamp, ease, group, mesh, mix, smooth, toon } from './look.js'

const SMOKE = 46
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

// One lick of fire: a ball, pulled up into a point that never holds still. In bands, like everything else in town.
const lick = (() => {
  const shape = new THREE.SphereGeometry(1, 30, 26)
  return (phase, time) => {
    const material = new THREE.ShaderMaterial({
      uniforms: { uTime: time, uPhase: { value: phase }, uCold: { value: 0 } },
      vertexShader: /* glsl */ `
        uniform float uTime, uPhase;
        varying vec3 vN; varying vec3 vV; varying float vH;
        void main() {
          float h = position.y * .5 + .5;
          float t = uTime + uPhase;
          float around = atan(position.z, position.x);
          float thin = mix(1., .16, smoothstep(.34, 1., h));
          float tongues = 1. + .13 * sin(around * 4. + t * 5. - h * 9.) * smoothstep(.12, .6, h) + .05 * sin(around * 7. - t * 7.);
          vec3 p = vec3(position.x * thin * tongues * .3, h, position.z * thin * tongues * .3);
          p.x += (sin(t * 4.3 + h * 5.) * .1 + sin(t * 7.1 + h * 9.) * .04) * h * h;
          p.z += (cos(t * 3.7 + h * 4.) * .08) * h * h;
          p.y += sin(t * 9. + around * 2.) * .03 * h;
          vec4 at = modelViewMatrix * vec4(p, 1.);
          vN = normalize(normalMatrix * vec3(position.x, position.y * .35 + .1, position.z));
          vV = normalize(-at.xyz);
          vH = h;
          gl_Position = projectionMatrix * at;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime, uPhase, uCold;
        varying vec3 vN; varying vec3 vV; varying float vH;
        void main() {
          float deep = clamp(dot(normalize(vN), normalize(vV)), 0., 1.);
          float glow = deep * 1.06 - vH * .52 + .05 * sin(uTime * 8. + uPhase + vH * 16.);
          vec3 fire = mix(vec3(1., .2, .1), vec3(1., .45, .08), smoothstep(.16, .2, glow));
          fire = mix(fire, vec3(1., .72, .12), smoothstep(.4, .44, glow));
          fire = mix(fire, vec3(1., .93, .5), smoothstep(.64, .69, glow));
          fire = mix(fire, vec3(.62, .82, .95), uCold * .5);
          gl_FragColor = vec4(fire, 1.);
          #include <colorspace_fragment>
        }`,
    })
    const flame = mesh(shape, material, [0, 0, 0], [0, 0, 0], { cast: false, receive: false })
    flame.frustumCulled = false
    return flame
  }
})()

// at: where he starts, on the stove. spots: where he puts more of himself as he grows: [x, y, z, from how big on, how big].
export function createFlame({ who, at, spots }) {
  const time = { value: 0 }
  const main = lick(0, time)
  const look = eyes(0.075, 0xff7a1a, [[-0.083, 0.34, 0.272], [0.083, 0.34, 0.272]])
  const lips = mouth(0.045, [0, 0.215, 0.306], 0x5a0f12, 1.5)
  const brows = [-1, 1].map((side) => mesh(new THREE.CapsuleGeometry(0.0135, 0.075, 4, 10).rotateZ(Math.PI / 2), toon(0xa81f0a, { rim: 0.3 }), [side * 0.086, 0.432, 0.268], [0, 0, side * 0.36], { cast: false }))
  const face = group(...look, lips, ...brows)
  const body = group(main, face)
  body.position.set(...at)
  const dark = new THREE.MeshBasicMaterial({ color: COLORS.ink })
  const more = spots.map(([x, y, z, from, size], i) => {
    const small = group(lick(i * 2.3 + 1, time), ...[-0.07, 0.07].map((side) => mesh(new THREE.SphereGeometry(0.036, 12, 10).scale(1, 1.5, 0.5), dark, [side, 0.32, 0.285], [0, 0, 0], { cast: false })))
    small.position.set(x, y, z)
    return { small, from, size, grown: 0 }
  })
  const root = group(body, ...more.map(({ small }) => small))
  const smoke = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), toon(0x9384ab, { rim: 0.75, grain: 0.35 }), SMOKE)
  smoke.frustumCulled = false
  root.add(smoke)

  const matrix = new THREE.Matrix4()
  const turn = new THREE.Quaternion()
  const scale = V()
  const spot = V()
  const size = new Spring(0, 80, 9)
  let shown = 0
  let cold = 0 // he was just sprayed
  let talking = 0
  let yaw = Math.PI
  let puffing = 0 // how much smoke there still is
  const tall = () => mix(0.24, 1.12, shown) // meters

  return {
    root, who, look,
    get center() { return V(at[0], at[1] + tall() * 0.42, at[2]) },
    get radius() { return Math.max(0.17, tall() * 0.42) },
    get tall() { return tall() },
    gone: true,
    talk: (open) => (talking = open),
    react(world) {
      look.forEach((eye) => eye.kick(6, 7))
      size.speed += 1.4
      world.sound.crackle(1)
    },
    // Foam in his face.
    hit() {
      if (cold < 0.4) look.forEach((eye) => eye.kick(4 - Math.random() * 8, 5))
      cold = 1
    },
    showAll() {
      root.visible = body.visible = true
      smoke.count = SMOKE
      more.forEach(({ small }) => (small.visible = true))
    },

    // big: from 0 to 1, or null when he isn't there. spark: he's out, but not gone.
    update(dt, t, world, { big, spark, ceiling = 2.6 }) {
      time.value = world.calm ? t * 0.35 : t
      const there = big !== null || spark
      this.gone = !there
      size.target = big === null ? 0 : 1
      const pop = clamp(size.update(dt), 0, 1.5)
      shown = ease(shown, big ?? 0, big === null ? 20 : 4, dt)
      cold = Math.max(0, cold - dt * 3)
      puffing = ease(puffing, big === null ? 0 : 0.35 + 0.65 * big, 1.4, dt)
      root.visible = there || puffing > 0.02
      if (!root.visible) return
      const flinch = 1 - 0.16 * cold * (world.calm ? 0.4 : 0.7 + 0.3 * Math.sin(t * 40))
      const high = spark ? 0.15 : tall() * Math.max(0, pop) * flinch
      body.visible = there && high > 0.01
      // Wider as he gets bigger, and always eager.
      body.scale.set(high * (spark ? 1.25 : 1.08) * (2 - flinch), high, high * (spark ? 1.25 : 1.08) * (2 - flinch))
      const { x, z } = world.camera.position
      yaw += Math.atan2(Math.sin(Math.atan2(x - at[0], z - at[2]) - yaw), Math.cos(Math.atan2(x - at[0], z - at[2]) - yaw)) * (1 - Math.exp(-6 * dt))
      body.rotation.y = yaw
      body.position.set(at[0], at[1] + (world.calm ? 0 : Math.abs(Math.sin(t * 5.5)) * 0.02 * (1 + (big ?? 0))), at[2])
      main.material.uniforms.uCold.value = cold * 0.8
      lips.scale.set(1 + 0.25 * (big ?? 0), 0.3 + talking * 1.25 + cold * 0.7, 1)
      brows.forEach((brow, i) => {
        brow.rotation.z = (i ? 1 : -1) * mix(0.42, -0.5, spark ? 1 : cold)
        brow.position.y = 0.432 + talking * 0.015
      })
      look.forEach((eye) => eye.update(dt, world.camera.position))
      for (const each of more) {
        each.grown = ease(each.grown, big === null ? 0 : smooth(each.from, each.from + 0.16, big), 5, dt)
        each.small.visible = each.grown > 0.02
        each.small.scale.setScalar(Math.max(0.001, each.size * each.grown * (world.calm ? 1 : 1 + 0.12 * Math.sin(t * 11 + each.from * 40))))
        each.small.rotation.y = yaw
      }
      // Up to the ceiling, and then along it.
      const top = at[1] + (there ? tall() * 0.85 : 0.1)
      const reach = Math.min(SMOKE, Math.ceil(SMOKE * puffing))
      smoke.count = spark && puffing < 0.02 ? 0 : reach
      for (let i = 0; i < reach; i++) {
        const age = (t * (world.calm ? 0.1 : 0.19) + i / SMOKE * 7.3) % 1
        const rise = Math.min(1, age * 1.9)
        const along = Math.max(0, age * 1.9 - 1)
        const way = i * 2.39996
        spot.set(
          at[0] + Math.cos(way) * (0.05 + rise * 0.12 + along * 1.5) + Math.sin(t * 1.3 + i) * 0.04,
          mix(top, ceiling - 0.13, rise) - 0.05 * Math.abs(Math.sin(i)),
          at[2] - 0.12 - Math.abs(Math.sin(way)) * (rise * 0.1 + along * 1.9),
        )
        const puff = (0.06 + 0.15 * rise + 0.06 * along) * Math.sin(Math.min(1, age * 6) * 1.57) * (1 - smooth(0.72, 1, age)) * (0.55 + 0.7 * puffing)
        smoke.setMatrixAt(i, matrix.compose(spot, turn, scale.set(puff, puff * 0.8, puff)))
      }
      smoke.instanceMatrix.needsUpdate = true
    },
  }
}
