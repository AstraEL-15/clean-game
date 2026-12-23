// Counts flashes the way the accessibility rules do: a flash is a pair of opposite jumps in brightness of a tenth or more,
// and no more than three may happen in any second over a quarter of the picture. Import this from the console on localhost.
import * as THREE from 'three'
import { createCinema } from '../src/cinema.js'

const T = window.testing
const quiet = new Proxy({}, { get: () => () => {} })
const [W, H, FPS] = [48, 36, 30]
const linear = Array.from({ length: 256 }, (_, i) => (i / 255 <= 0.04045 ? i / 255 / 12.92 : ((i / 255 + 0.055) / 1.055) ** 2.4))

export function count(from, to, calm = false) {
  T.renderer.setAnimationLoop(null)
  const film = createCinema({ sound: quiet, screen: { say() {}, hush() {}, trip() {}, update: () => ({ speaker: null, open: 0 }) }, calm, wobble: () => (calm ? 0 : 1), renderer: T.renderer })
  const target = new THREE.WebGLRenderTarget(W, H)
  target.texture.colorSpace = THREE.SRGBColorSpace
  const pixels = new Uint8Array(W * H * 4)
  const spots = Array.from({ length: W * H }, () => ({ low: 1, high: 0, going: 0, flips: [] }))
  let worst = { area: 0, at: 0 }
  let most = 0
  film.seek(from)
  for (let t = from; t < to; t += 1 / FPS) {
    film.update(1 / FPS)
    T.renderer.setRenderTarget(target)
    T.renderer.render(film.scene, film.camera)
    T.renderer.readRenderTargetPixels(target, 0, 0, W, H, pixels)
    let over = 0
    spots.forEach((spot, i) => {
      const light = 0.2126 * linear[pixels[i * 4]] + 0.7152 * linear[pixels[i * 4 + 1]] + 0.0722 * linear[pixels[i * 4 + 2]]
      // Follow it until it turns round by a tenth or more.
      spot.low = Math.min(spot.low, light)
      spot.high = Math.max(spot.high, light)
      if (spot.going <= 0 && light - spot.low >= 0.1 && spot.low < 0.8) Object.assign(spot, { going: 1, high: light, low: light }), spot.flips.push(t)
      else if (spot.going >= 0 && spot.high - light >= 0.1 && light < 0.8) Object.assign(spot, { going: -1, high: light, low: light }), spot.flips.push(t)
      else if (spot.going > 0) spot.low = spot.high
      else if (spot.going < 0) spot.high = spot.low
      while (spot.flips.length && spot.flips[0] < t - 1) spot.flips.shift()
      const flashes = Math.floor(spot.flips.length / 2)
      most = Math.max(most, flashes)
      if (flashes > 3) over++
    })
    if (over / spots.length > worst.area) worst = { area: +(over / spots.length).toFixed(3), at: +t.toFixed(1) }
  }
  T.renderer.setRenderTarget(null)
  film.close()
  target.dispose()
  return { from, to, calm, mostFlashesInOneSpot: most, worst }
}
