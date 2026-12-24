// What the time of day does to the light, in every place at once. Only colors ever change, never what has to be drawn,
// so the evening can come whenever it likes and nobody's computer has to stop and think about it.
import * as THREE from 'three'

// Everything that's painted reads these by itself. All of them go from 0 to 1.
export const DARK = { value: 0 }
export const GOLD = { value: 0 }
export const ROSY = { value: 0 }
export const TWINKLE = { value: 0 } // seconds, for the stars
export const SUN_AT = { value: new THREE.Vector3(0.5, 0.75, 0.43) } // which way the sun is
export const MOON_AT = { value: new THREE.Vector3(-0.5, 0.6, 0.6) }
export const UNIFORMS = { uDark: DARK, uGold: GOLD, uRosy: ROSY, uTwinkle: TWINKLE, uSun: SUN_AT, uMoon: MOON_AT }
// Where the light comes from right now, never so low that the shadows go on forever.
export const LIGHT_FROM = new THREE.Vector3(0.5, 0.75, 0.43)

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value))
const smooth = (a, b, t) => {
  const k = clamp((t - a) / (b - a))
  return k * k * (3 - 2 * k)
}
// Up on the left, over the pond, down on the right. k: from 0 to 1.
function arc(to, k, lean) {
  const angle = Math.PI * k
  return to.set(Math.cos(angle), Math.sin(angle) * 0.87, Math.sin(angle) * lean).normalize()
}
let hands = 1 // how much light there is while the sun and the moon change places
// clock: from session.clock().
export function setDaylight({ at, dark, gold, rosy }) {
  DARK.value = dark
  GOLD.value = gold
  ROSY.value = rosy
  arc(SUN_AT.value, at < 840 ? 0.03 + (at / 840) * 0.95 : 0.98 + ((at - 840) / 600) * 1.05, 0.5) // and back under the tub at night, so he's in time
  arc(MOON_AT.value, 0.12 + (clamp(at - 780, 0, 700) / 700) * 0.78, 0.62)
  const moonlit = dark > 0.5
  LIGHT_FROM.copy(moonlit ? MOON_AT.value : SUN_AT.value)
  LIGHT_FROM.y = Math.max(0.46, LIGHT_FROM.y)
  LIGHT_FROM.normalize()
  hands = smooth(0.02, 0.22, Math.abs(dark - 0.5))
}
export const NOON = { at: 280, dark: 0, gold: 0, rosy: 0 }

// --- Paint that knows what time it is ---

export const HOURS = /* glsl */ `
uniform float uDark, uGold, uRosy, uTwinkle;
uniform vec3 uSun, uMoon;
vec3 lateIn(vec3 c, vec3 night) {
  c = mix(c, c * vec3(1.05, .74, .6), uGold * .75);
  c = mix(c, c * vec3(1.03, .82, .86), uRosy * .7);
  return mix(c, c * night, uDark);
}
float starry(vec2 grid, float much) {
  vec2 cell = floor(grid), off = fract(grid) - .5;
  float luck = fract(sin(dot(cell, vec2(12.9, 78.2))) * 43758.5);
  float size = .05 + .1 * fract(luck * 91.7);
  vec2 spot = off - (vec2(fract(luck * 53.1), fract(luck * 17.3)) - .5) * .7;
  float glint = max(smoothstep(size, size * .25, length(spot)), smoothstep(size * 2.6, 0., abs(spot.x) + abs(spot.y) * 9.) + smoothstep(size * 2.6, 0., abs(spot.y) + abs(spot.x) * 9.));
  return step(1. - much, luck) * min(1., glint) * smoothstep(.4, 1., uDark) * (.72 + .28 * sin(uTwinkle * (1. + luck * 2.5) + luck * 60.));
}`
const list = (hex) => new THREE.Color(hex).toArray().map((part) => part.toFixed(4)).join(', ')
// Something that brings its own light, like a cloud or a hill far away. Without this it would still be noon up there at midnight.
// night: what's left of its color then. stars: whether it's a painted sky. lamp: whether it's a window, with a light on behind it.
export function outdoors(material, night = 0x5a63b4, { stars = false, lamp = false } = {}) {
  material.userData.outdoors = { night, stars, lamp }
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, UNIFORMS)
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${HOURS}`)
      .replace('#include <opaque_fragment>', `outgoingLight = lateIn(outgoingLight, vec3(${list(night)}));
        ${lamp ? 'outgoingLight = mix(outgoingLight, vec3(1., .72, .3) * (.6 + .4 * dot(diffuseColor.rgb, vec3(.33))), uDark * .85);' : ''}
        ${stars ? 'outgoingLight += starry(vMapUv * vec2(64., 26.), .3) * uDark * smoothstep(.3, .5, vMapUv.y);' : ''}
        #include <opaque_fragment>`)
  }
  material.customProgramCacheKey = () => `outdoors ${night} ${stars} ${lamp}`
  return material
}

// --- Lamps, suns and fog ---

const WARM = { sun: new THREE.Color(0xff9450), above: new THREE.Color(0xffd2c4), below: new THREE.Color(0xc98a86), air: new THREE.Color(0xf6ae86) }
const PINK = { sun: new THREE.Color(0xffa98c), above: new THREE.Color(0xffdfe6), below: new THREE.Color(0xc6a0b4), air: new THREE.Color(0xffc6bd) }
// Blue, but bright enough to find every last crumb.
const BLUE = { sun: 0xb3c4ff, above: 0xa4acf2, below: 0x65609c, air: 0x2b2f6e }

// What a place looks like by day is what it's built with. Give its lights to this, and call what comes back every frame.
// sun: a DirectionalLight. fill: a HemisphereLight. air: its fog and its background, all the same Color or one each.
// night: { sun, above, below, air, shines, fills }: other colors, and how much of the light is left. much: how far any of it goes, for rooms with lamps in them.
export function createDaylight({ sun, fill, air = [], night = {}, much = 1 }) {
  const { shines = 0.42, fills = 0.74, ...colors } = night
  const late = Object.fromEntries(Object.entries({ ...BLUE, ...colors }).map(([name, hex]) => [name, new THREE.Color(hex)]))
  const by = { sun: sun?.color.clone(), above: fill?.color.clone(), below: fill?.groundColor.clone(), shines: sun?.intensity, fills: fill?.intensity, air: air.map((each) => each.clone()) }
  const blend = (to, day, name, k = 1) => to.copy(day).lerp(WARM[name], GOLD.value * 0.8 * k).lerp(PINK[name], ROSY.value * 0.65 * k).lerp(late[name], DARK.value * k)
  // dim: how far somebody turned the lights down for a party, from 0 to 1.
  return (dim = 0) => {
    const dark = DARK.value
    if (sun) {
      blend(sun.color, by.sun, 'sun')
      sun.intensity = by.shines * (1 - 0.14 * GOLD.value) * (1 - (1 - shines) * dark) * hands * (1 - 0.94 * dim)
    }
    if (fill) {
      blend(fill.color, by.above, 'above', much)
      blend(fill.groundColor, by.below, 'below', much)
      fill.intensity = by.fills * (1 - (1 - fills) * dark) * (1 - 0.68 * dim)
    }
    air.forEach((each, i) => blend(each, by.air[i], 'air'))
  }
}
