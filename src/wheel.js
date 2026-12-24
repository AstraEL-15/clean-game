// Choosing something out of his pocket: hold the key, point at it, let go. The game goes on in the meantime.
import { iconOf, titleOf } from './treaticons.js'
import { TREAT_WORDS } from './munchlines.js'

const NEAR = 26 // pixels from the middle in which he means none of them
const FAR = 92 // and how far the pointer gets, so it never takes long to come back

// Which slice of the wheel a direction is in, with the first one on top, or -1 in the middle.
export const sliceAt = (x, y, count) => (Math.hypot(x, y) < NEAR || !count ? -1 : Math.round((Math.atan2(x, -y) / (Math.PI * 2)) * count + count) % count)

const dots = (amount) => Array.from({ length: 5 }, (_, i) => `<i${amount * 5 > i + 0.01 ? ' class="on"' : ''}></i>`).join('')

export function createWheel(root) {
  const [ring, name, words, does] = ['ring', 'name', 'words', 'does'].map((each) => root.querySelector(`.${each}`))
  let choices = []
  let at = -1
  const pull = { x: 0, y: 0 }

  function point(next) {
    if (next === at) return false
    at = next
    ;[...ring.children].forEach((slot, i) => slot.classList.toggle('at', i === at))
    const chosen = choices[at]
    name.textContent = chosen ? titleOf(chosen.kind) : 'Never mind'
    words.textContent = !chosen ? 'Let go to put it all back' : chosen.helps ? TREAT_WORDS[chosen.kind] : chosen.kind === 'fresh rag' ? 'Your own rag is still clean' : 'He does not need that now'
    does.innerHTML = !chosen || chosen.kind === 'fresh rag' ? '' : chosen.heals ? `<span>heals bruises</span>${dots(chosen.heals)}` : `<span>fills you up</span>${dots(chosen.food)}<span>wakes you up</span>${dots(chosen.pep)}`
    return true
  }

  return {
    get open() { return !root.hidden },
    // The one he's pointing at, or null.
    get chosen() { return choices[at] ?? null },
    show(some) {
      choices = some
      ring.replaceChildren(...some.map(({ kind, amount, helps, best }, i) => {
        const slot = document.createElement('li')
        const angle = (i / some.length) * Math.PI * 2
        slot.style.setProperty('--x', Math.sin(angle).toFixed(3))
        slot.style.setProperty('--y', (-Math.cos(angle)).toFixed(3))
        slot.innerHTML = iconOf(kind)
        if (amount > 1) slot.dataset.amount = amount
        slot.classList.toggle('no', !helps)
        slot.classList.toggle('best', best)
        slot.setAttribute('aria-label', titleOf(kind))
        return slot
      }))
      at = -2
      pull.x = pull.y = 0
      point(-1)
      root.hidden = false
    },
    hide: () => (root.hidden = true),
    // Each of these says whether he's pointing at something else now.
    pull(dx, dy) {
      pull.x += dx
      pull.y += dy
      const far = Math.hypot(pull.x, pull.y)
      if (far > FAR) for (const axis of ['x', 'y']) pull[axis] *= FAR / far
      return point(sliceAt(pull.x, pull.y, choices.length))
    },
    turn: (step) => point(((at < 0 ? (step > 0 ? -1 : 0) : at) + step + choices.length) % choices.length),
    pick: (index) => (index < choices.length ? point(index) : false),
  }
}
