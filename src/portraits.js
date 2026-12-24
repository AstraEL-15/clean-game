// Two paintings of the same customer, on two easels. They're alive: they look at whoever walks by. One of them can go very, very wrong.
import * as THREE from 'three'
import { NOISE, Spring, box, clamp, group, mesh, painting, toon } from './look.js'
import { createFlounder } from './flounder.js'
import { createGermaphobe } from './bubble.js'
import { createSeptic, createSlasher } from './oddfolk.js'
import { melt } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const FINE = 400 // dots for every meter of painting

// Somebody with noodles for arms.
const noodly = (make) => () => {
  const one = make()
  return {
    root: one,
    update(dt, time, { look, talking, calm }) {
      one.rest()
      one.look.copy(look)
      one.open = talking
      one.smile = 0.8
      if (!calm) one.body.rotation.z = Math.sin(time * 1.3) * 0.03
      one.update(dt, time)
    },
  }
}
// By house: who it is, what the painter saw ([middle, how high]), and the colors behind them.
const SITTERS = {
  germaphobe: { frame: [0.06, 1.62], paper: ['#ffd1ea', '#ff9fd0'], make() {
    const lady = createGermaphobe({ x: 0, y: 0, z: 0, yaw: 0 })
    lady.hide()
    return { root: lady.root, update(dt, time, { look, talking, calm }) {
      lady.talking = talking
      lady.update(dt, { lookAt: look, camera: LENS, calm })
    } }
  } },
  floorunder: { frame: [0.62, 1.42], paper: ['#bff5e6', '#5fd3c0'], make() {
    const fish = createFlounder()
    fish.stand(1)
    fish.wear('himself', true)
    return { root: fish.root, update(dt, time, { look, talking, calm }) {
      fish.look = look
      fish.talking = talking
      fish.update(dt, { calm })
    } }
  } },
  septic: { frame: [0.74, 1.5], paper: ['#efe0ff', '#b78cf0'], make: noodly(createSeptic) },
  slasher: { frame: [1.62, 1.95], paper: ['#5b4a86', '#2c2450'], make: noodly(createSlasher) },
}
const LENS = new THREE.PerspectiveCamera(20, 1, 0.5, 30)

// Five points, slightly puffy.
export function starSticker(size) {
  const shape = new THREE.Shape()
  for (let i = 0; i < 10; i++) shape[i ? 'lineTo' : 'moveTo'](Math.sin((i * Math.PI) / 5) * size * (i % 2 ? 0.46 : 1), Math.cos((i * Math.PI) / 5) * size * (i % 2 ? 0.46 : 1))
  return new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelSize: 0.016, bevelThickness: 0.012, bevelSegments: 3 })
}

// size: { width, height } of the paintings.
export function createPortraits({ width, height }) {
  const film = new THREE.WebGLRenderTarget(Math.round(width * FINE), Math.round(height * FINE), { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter })
  film.texture.anisotropy = 4
  const studio = new THREE.Scene()
  const lamp = new THREE.DirectionalLight(0xfff2dc, 3)
  lamp.position.set(-2.4, 3.4, 4)
  studio.add(lamp, new THREE.HemisphereLight(0xffffff, 0xd9b8e8, 1.9))
  const backs = {}
  const sitters = {}
  let house = null
  let fresh = false // whether the film still shows who it should
  let taking = false
  const look = V(0, 0, 5)
  LENS.aspect = width / height

  function backdrop([light, dark]) {
    const rays = painting(256, 256, (g) => {
      g.fillStyle = light
      g.fillRect(0, 0, 256, 256)
      g.fillStyle = dark
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2
        g.beginPath()
        g.moveTo(128, 118)
        g.arc(128, 118, 260, a, a + Math.PI / 14)
        g.fill()
      }
      const glow = g.createRadialGradient(128, 118, 10, 128, 118, 170)
      glow.addColorStop(0, light)
      glow.addColorStop(1, `${light}00`)
      g.fillStyle = glow
      g.fillRect(0, 0, 256, 256)
    })
    const back = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: rays }))
    back.position.z = -2.2
    return back
  }
  function sit(next) {
    for (const [id, { root }] of Object.entries(sitters)) root.visible = backs[id].visible = id === next
    house = next
    if (!sitters[next]) {
      const { make, paper } = SITTERS[next]
      sitters[next] = make()
      sitters[next].root.traverse((part) => (part.castShadow = part.receiveShadow = false))
      studio.add(sitters[next].root, (backs[next] = backdrop(paper)))
    }
    const [middle, high] = SITTERS[next].frame
    const far = high / 2 / Math.tan((LENS.fov * Math.PI) / 360)
    LENS.position.set(0, middle, far)
    LENS.lookAt(0, middle, 0)
    LENS.updateProjectionMatrix()
    backs[next].position.y = middle
    backs[next].scale.setScalar(((far + 2.2) / far) * high * 1.05)
    fresh = false
  }
  // Like a mirror: it's drawn just before it is needed, and only if somebody can see it.
  function take(renderer) {
    if (fresh || taking || !house) return
    taking = fresh = true
    const before = renderer.getRenderTarget()
    const { autoUpdate } = renderer.shadowMap
    renderer.shadowMap.autoUpdate = false
    renderer.setRenderTarget(film)
    renderer.state.buffers.depth.setMask(true)
    renderer.clear()
    renderer.render(studio, LENS)
    renderer.setRenderTarget(before)
    renderer.shadowMap.autoUpdate = autoUpdate
    taking = false
  }

  const wood = toon(0xb9793f, { grain: 0.4, rim: 0.3 })
  const gold = toon(0xffc93f, { rim: 0.8, grain: 0.1 })
  // One painting. worse: how much Cleaner has "cleaned" it, from 0 to 1. mud: whether there's any on it that isn't dirt for the rules.
  function easel({ mud }) {
    const uniforms = { uWorse: { value: 0 }, uMud: { value: mud ? 1 : 0 } }
    const paint = new THREE.MeshBasicMaterial({ map: film.texture })
    paint.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${NOISE}
          uniform float uWorse, uMud;
          vec2 stir(vec2 p, vec2 c, float r, float turn) {
            vec2 d = (p - c) * vec2(${(width / height).toFixed(3)}, 1.);
            float a = turn * pow(max(0., 1. - length(d) / r), 1.5);
            d = mat2(cos(a), -sin(a), sin(a), cos(a)) * d;
            return c + d / vec2(${(width / height).toFixed(3)}, 1.);
          }`)
        .replace('#include <map_fragment>', `
          vec2 at = vMapUv;
          float w = uWorse * 5.;
          at.x += uWorse * .035 * sin(at.y * 26. + 1.);
          at = stir(at, vec2(.5, .6), .4, 3.4 * clamp(w, 0., 1.));
          at = stir(at, vec2(.27, .36), .34, -4.4 * clamp(w - 1., 0., 1.));
          at = stir(at, vec2(.75, .5), .36, 4.6 * clamp(w - 2., 0., 1.));
          at = stir(at, vec2(.4, .82), .3, -5. * clamp(w - 3., 0., 1.));
          at = stir(at, vec2(.62, .2), .36, 5.4 * clamp(w - 4., 0., 1.));
          at.y += uWorse * .16 * pow(noise3(vec3(vMapUv.x * 13., 1., 3.)), 2.); // it's running
          vec3 seen = texture2D(map, clamp(at, .012, .988)).rgb;
          float lump = noise3(vec3(at * 6.5, 2.)) * .7 + noise3(vec3(at * 19., 5.)) * .3;
          float muddy = smoothstep(.36, .5, lump) * uMud;
          vec3 mud = mix(vec3(.2, .075, .03), vec3(.36, .16, .06), noise3(vec3(at * 24., 8.)));
          mud = mix(mud, vec3(.9, .16, .5), .45 * uWorse * smoothstep(.45, .7, noise3(vec3(at * 9., 4.))));
          seen = mix(seen, mud, muddy * .93);
          float fleck = step(.86, noise3(vec3(vMapUv * 85., 6.))) * uWorse * uMud;
          seen = mix(seen, vec3(1., .72, .1), fleck);
          diffuseColor.rgb *= seen;`)
    }
    paint.customProgramCacheKey = () => 'a painting that is alive'
    const canvas = mesh(new THREE.PlaneGeometry(width, height), paint, [0, 0, 0], [0, 0, 0], { cast: false, receive: false })
    canvas.onBeforeRender = take
    const [w, h, bar] = [width / 2, height / 2, 0.075]
    const frame = melt(group(
      ...[-1, 1].flatMap((side) => [mesh(box(bar, height + bar * 2, 0.07, 0.02), gold, [side * (w + bar / 2), 0, -0.005]), mesh(box(width + 0.02, bar, 0.07, 0.02), gold, [0, side * (h + bar / 2), -0.005])]),
      mesh(box(width + 0.04, height + 0.04, 0.03, 0.01), wood, [0, 0, -0.03]),
      // Three legs and a ledge.
      ...[-1, 1].map((side) => mesh(box(0.055, 2.35, 0.045, 0.015), wood, [side * 0.34, -0.36, -0.12], [0.06, 0, side * 0.1])),
      mesh(box(0.05, 2.2, 0.045, 0.015), wood, [0, -0.42, -0.38], [-0.26, 0, 0]),
      mesh(box(width + 0.24, 0.05, 0.16, 0.015), wood, [0, -h - bar - 0.02, 0.02]),
    ))
    return { root: group(canvas, frame), canvas, set worse(k) { uniforms.uWorse.value = k }, get worse() { return uniforms.uWorse.value } }
  }
  const mine = easel({ mud: false })
  const his = easel({ mud: true })
  // What makes it art.
  const star = group(mesh(starSticker(0.2), gold))
  star.position.set(0.27, 0.36, 0.03)
  star.rotation.z = -0.3
  his.root.add(star)
  const pop = new Spring(0, 260, 11)
  const from = V()

  return {
    mine, his, star,
    // Somebody new to paint.
    of(next) {
      sit(next)
      his.worse = 0
      Object.assign(pop, { value: 0, target: 0, speed: 0 })
      star.visible = false
    },
    sticker() {
      star.visible = true
      pop.target = 1
      pop.speed = 14
    },
    showAll: () => (star.visible = true),
    // eye: where whoever looks at it has their eyes. talking: how far its mouth is open.
    update(dt, time, { eye, talking, calm }) {
      if (star.visible) star.scale.setScalar(Math.max(0.01, pop.update(dt)))
      if (!house) return
      // From the painting's own side of things.
      mine.root.worldToLocal(from.copy(eye))
      const [middle] = SITTERS[house].frame
      look.set(clamp(from.x, -6, 6), middle + clamp(from.y, -1, 2), Math.max(1.4, from.z + 1))
      sitters[house].update(dt, time, { look, talking, calm })
      fresh = false
    },
  }
}
