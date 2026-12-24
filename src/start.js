// The very first thing that runs. A phone has no keys to walk with, so it gets a friendly word instead of the whole game.
import { needsComputer } from './savecode.js'

const find = (id) => document.getElementById(id)
const game = () => import('./main.js')
if (!needsComputer({ fine: matchMedia('(any-pointer: fine)').matches, touch: navigator.maxTouchPoints })) game()
else {
  const invited = location.hash.startsWith('#crew=')
  document.body.classList.add('handheld')
  find('handheld').hidden = false
  find('handwords').textContent = invited
    ? 'A friend has a terrible mess for you! You need a mouse and a keyboard to rub it, though. Send yourself this link and open it on a computer.'
    : 'You need a mouse and a keyboard for all that rubbing. Send yourself this link and open it on a computer.'
  find('sendlink').addEventListener('click', async () => {
    const sent = navigator.share ? await navigator.share({ url: location.href }).then(() => true, () => false) : await navigator.clipboard?.writeText(location.href).then(() => true, () => false)
    find('sendlink').textContent = sent ? 'Off it goes!' : location.href
  })
  find('anyway').addEventListener('click', () => {
    document.body.classList.remove('handheld')
    find('handheld').hidden = true
    game()
  })
}
