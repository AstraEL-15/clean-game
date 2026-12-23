// Plays Sir Plus's shop by itself, for checking things in the browser. Import it when Clean is in there: await import('/tests/shop.browser.js')
import { lookAt, stand, tap } from './helpers.browser.js'

const T = window.testing
const { wares } = T.home.parts
const find = (id) => wares.find((ware) => ware.id === id)
// Where to stand to look at something, without standing in something else.
const FROM = { 'power washer': [-1.2, 0.8], 'long duster': [-1.4, 0.4], 'garden gnome': [-1.2, -0.4], 'lawn flamingo': [-1.5, -0.2], 'magic plant': [-1.4, -1], mint: [0.1, 1.3], 'fresh rag': [0.1, 1.3], 'mirror ball': [-0.8, 1.2] }

// Listens to the whole speech.
export function welcome() {
  T.run(1.5)
  let taps = 0
  while (T.screen.talking && taps < 80) {
    tap('KeyE')
    T.run(0.35)
    taps++
  }
  T.run(1)
  return taps
}
export function look(id, seconds = 0.2) {
  const { center } = find(id)
  const [dx, dz] = FROM[id] ?? [1.3, 0.2]
  stand(center.x + dx, center.z + dz, 0, 0)
  lookAt(center.x, center.y, center.z)
  T.run(seconds)
  return T.aimed().offer
}
// Presses E on it, whatever that does.
export function ask(id) {
  const offered = look(id)
  const before = T.session().money()
  tap('KeyE')
  T.run(1.2)
  return { offered, paid: before - T.session().money(), left: T.session().money(), state: T.session().offer(id).state, there: find(id).spot.visible, sold: find(id).gone.visible }
}
