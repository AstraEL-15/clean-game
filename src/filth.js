// A layer of filth on any surface: dust, slime, jam, soapsuds, or fog on a bubble. Draws the dirt the rules keep track of.
import * as THREE from 'three'
import { mesh, smooth, toon } from './look.js'

const EVERYWHERE = 99 // farther than any surface is wide

// geometry: the surface itself, with its picture's top left corner at the top left. fog: see-through mist instead of dust.
// crumbs: it takes a vacuum. fine: dots of color for every cell of dirt.
export function createFilth({ width, height }, geometry, { fog = false, crumbs = false, fine = 2 } = {}) {
  const uniforms = {
    tDirt: { value: null },
    tColor: { value: null },
    uTexel: { value: new THREE.Vector2() },
    uSize: { value: new THREE.Vector2(width, height) },
    uSweep: { value: -1 },
    uSweepFrom: { value: new THREE.Vector2() },
    uReveal: { value: EVERYWHERE },
    uFind: { value: 0 },
    uTime: { value: 0 },
  }
  const material = toon(0xffffff, {
    transparent: true,
    depthWrite: false,
    grain: 0.02,
    rim: 0,
    side: fog ? THREE.DoubleSide : THREE.FrontSide,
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
          uniform float uSweep, uReveal;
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
          float cover = ${fog ? 'smoothstep(.0, .62, h) * mix(.72, 1., smoothstep(1.05, 1.5, h))' : 'smoothstep(crumbs * .42, crumbs * .42 + .16, h)'};
          vec2 slope = vec2(thick(vDesk + vec2(uTexel.x, 0.)) - thick(vDesk - vec2(uTexel.x, 0.)),
                            thick(vDesk + vec2(0., uTexel.y)) - thick(vDesk - vec2(0., uTexel.y)));
          vec3 filth = texture2D(tColor, vDesk).rgb;
          float gooey = smoothstep(1.05, 1.5, h);
          filth *= 1. + (crumbs - .5) * mix(${fog ? '.05' : '.5'}, .08, gooey);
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
          vec3 findColor = mix(vec3(${crumbs ? '1., .82, .06' : '.12, .95, 1.'}), vec3(1., .2, .62), smoothstep(.3, .6, glue));
          findColor *= .86 + .2 * sin(uTime * 9. - (at.x + at.y) * 14.);
          diffuseColor.a = max(diffuseColor.a, found * .95);
          // Dirt you couldn't see until a moment ago, spreading out from the middle.
          float outward = distance(at, uSize * .5);
          float front = uReveal > 50. || uReveal <= 0. ? 0. : smoothstep(.13, .0, abs(outward - uReveal));
          diffuseColor.a = max(diffuseColor.a * (1. - smoothstep(uReveal - .03, uReveal, outward)), front * .9);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.6, 1., .3), front);`)
        .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, findColor, found * .82);\n#include <opaque_fragment>')
    },
  })
  const layer = mesh(geometry, material, [0, 0, 0], [0, 0, 0], { cast: false })
  layer.renderOrder = 1
  let pixels
  let finding = 0
  let time = 0

  return {
    layer,
    // Paints a brand new mess. done: it was already finished when the game was last closed.
    soil(picture, mess, done) {
      const { cols, rows } = picture
      pixels = new Uint8Array(cols * rows * 2) // dirt, foam
      // Color is painted finer than the dirt grid, so slime and jam get smooth edges.
      const wide = Math.round(cols * fine)
      const tall = Math.round(rows * fine)
      const colors = new Uint8Array(wide * tall * 4)
      for (let row = 0; row < tall; row++) {
        for (let col = 0; col < wide; col++) {
          const x = ((col + 0.5) / wide) * width
          const y = ((row + 0.5) / tall) * height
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
      uniforms.uReveal.value = EVERYWHERE
      layer.visible = !done
      this.show(picture)
    },
    show({ cells, foam }) {
      for (let i = 0; i < cells.length; i++) {
        pixels[i * 2] = Math.min(255, cells[i] * 85)
        pixels[i * 2 + 1] = foam[i] * 255
      }
      uniforms.tDirt.value.needsUpdate = true
    },
    // Clears the last of it in a shiny ring from this spot.
    sweep([x, y]) {
      uniforms.uSweep.value = 0
      finding = 0
      uniforms.uSweepFrom.value.set(x, y)
    },
    // Hides the dirt, or lets it spread into view.
    hide: () => (uniforms.uReveal.value = 0),
    reveal: () => (uniforms.uReveal.value = 0.001),
    find: () => (finding = 3.2),
    update(dt, calm) {
      time += dt
      finding = Math.max(0, finding - dt)
      uniforms.uFind.value = smooth(0, 0.5, finding) * smooth(3.2, 3, finding)
      uniforms.uTime.value = calm ? 0 : time
      const seen = uniforms.uReveal
      if (seen.value > 0 && seen.value < EVERYWHERE) seen.value = seen.value > Math.hypot(width, height) ? EVERYWHERE : seen.value + dt * 1.1
      if (uniforms.uSweep.value >= 0) {
        uniforms.uSweep.value += dt * 2.6
        if (uniforms.uSweep.value > 2.6) layer.visible = false
      }
    },
  }
}
