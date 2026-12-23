// Stills from the story, for checking how it looks. Import this from the console on localhost.
import { createCinema } from '../src/cinema.js'

const T = window.testing
const quiet = new Proxy({}, { get: () => () => {} })
T.renderer.setAnimationLoop(null)
export const film = createCinema({ sound: quiet, screen: T.screen, calm: false, wobble: () => 1, renderer: T.renderer })
// Plays up to a moment and stops there. Settles in for a second first, so springs and foam are where they would be.
export function still(seconds, lead = 1.2) {
  T.screen.menu(false)
  T.screen.story(true)
  film.seek(Math.max(0, seconds - lead))
  let now
  for (let t = Math.max(0, seconds - lead); t < seconds; t += 1 / 60) now = film.update(1 / 60)
  T.renderer.render(film.scene, film.camera)
  return `${now?.scene} ${now?.beat} ${now?.time.toFixed(1)}/${now?.length.toFixed(1)}`
}

// A strip of small pictures, evenly spread, to see how one stretch moves.
export async function strip(from, to, count = 12, wide = 4) {
  document.getElementById('strip')?.remove()
  const [w, h] = [Math.floor(innerWidth / wide), Math.floor(innerHeight / wide)]
  const sheet = Object.assign(document.createElement('canvas'), { id: 'strip', width: w * wide, height: h * Math.ceil(count / wide) })
  sheet.style.cssText = 'position:fixed;inset:0;z-index:99;width:auto;height:auto'
  const g = sheet.getContext('2d')
  still(from, 1)
  for (let i = 0, t = from; i < count; i++) {
    const until = from + ((to - from) * i) / (count - 1)
    let now
    for (; t < until; t += 1 / 60) now = film.update(1 / 60)
    T.renderer.render(film.scene, film.camera)
    const [x, y] = [(i % wide) * w, Math.floor(i / wide) * h]
    g.drawImage(T.renderer.domElement, x, y, w, h)
    g.fillStyle = '#000'
    g.fillRect(x, y, 118, 17)
    g.fillStyle = '#fff'
    g.font = '13px sans-serif'
    g.fillText(`${until.toFixed(2)} ${now?.beat ?? ''}`, x + 4, y + 13)
  }
  document.body.append(sheet)
}
