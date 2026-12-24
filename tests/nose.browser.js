// Sneezing and singing, anywhere. Import from the console on localhost.
import { step, tap } from './helpers.browser.js'
const T = window.testing

// A whole sneeze, with a picture at each of these seconds. by: 'itself' or 'feather'. snap(name): takes one.
export function sneeze({ by = 'itself', at = [], snap = () => {}, name = 'sneeze' } = {}) {
  if (by === 'feather') {
    T.choose('duster')
    step(40)
    tap('KeyT')
  } else T.nose.now()
  const began = T.nose.busy
  const late = by === 'feather' ? 0.85 : 0
  let t = 0
  for (const each of [...at, 3.1]) {
    const frames = Math.max(0, Math.round((each + late - t) * 60))
    step(frames)
    t += frames / 60
    if (at.includes(each)) snap(`${name} ${each}`)
  }
  return { began, over: !T.nose.busy }
}
// How much of a surface has enough soap on it to loosen anything, from 0 to 1.
export function soapOn(id) {
  const { foam } = T.session().dirtPicture(id)
  return foam.reduce((sum, each) => sum + (each >= 0.3), 0) / foam.length
}
// A whole song.
export function song({ at = [], snap = () => {}, name = 'song' } = {}) {
  tap('KeyG')
  const began = T.serenade.busy
  let t = 0
  for (const each of [...at, 3.7]) {
    const frames = Math.max(0, Math.round((each - t) * 60))
    step(frames)
    t += frames / 60
    if (at.includes(each)) snap(`${name} ${each}`)
  }
  return { began, over: !T.serenade.busy }
}
