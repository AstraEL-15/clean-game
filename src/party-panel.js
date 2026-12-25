// The part of the menu about playing with friends: what you look like, the code, who's there, and what went wrong. No rules in here.
import { FOAMS, SCENTS, SOAPS, readLook } from './crewlook.js'

// What it says next to his soap about being heard.
const MIC = {
  off: '<kbd>M</kbd> to talk to each other',
  asking: 'Your browser is asking for the microphone...',
  refused: 'No microphone, and that\'s fine. <kbd>M</kbd> to try again',
  live: '<i></i><b>They can hear you.</b> <kbd>M</kbd> to stop',
  muted: '<b>Nobody can hear you.</b> <kbd>M</kbd> to talk',
  holding: '<b>Nobody can hear you.</b> Hold <kbd>M</kbd> to talk',
}
const find = (id) => document.getElementById(id)
const css = (color) => `#${color.toString(16).padStart(6, '0')}`

// on: { invite, join(text), leave, link(), look(look), sendHome(id), hold(on), volume(id, much), volumeOf(id) }.
export function createPanel(on) {
  const panel = find('crew')
  let look = [0, 0, 0]
  let listed = ''
  const row = (list, i, draw) => {
    const box = panel.querySelector(`[data-pick="${i}"]`)
    box.replaceChildren(...list.map((each, k) => {
      const one = Object.assign(document.createElement('button'), { type: 'button', className: 'swatch' })
      draw(one, each)
      one.addEventListener('click', () => {
        look = look.map((was, n) => (n === i ? k : was))
        mark()
        on.look(look)
      })
      return one
    }))
  }
  const mark = () => [0, 1, 2].forEach((i) => [...panel.querySelector(`[data-pick="${i}"]`).children].forEach((one, k) => one.setAttribute('aria-pressed', String(look[i] === k))))
  row(SOAPS, 0, (one, color) => {
    one.style.background = css(color)
    one.setAttribute('aria-label', 'Soap color')
    one.classList.add('round')
  })
  row(FOAMS, 1, (one, name) => (one.textContent = name))
  row(SCENTS, 2, (one, { name, puff }) => {
    one.textContent = name
    one.style.background = css(puff)
  })
  find('friends').addEventListener('click', () => {
    panel.hidden = !panel.hidden
    if (!panel.hidden) panel.scrollIntoView({ block: 'nearest' })
  })
  find('invite').addEventListener('click', () => on.invite())
  find('join').addEventListener('submit', (event) => {
    event.preventDefault()
    on.join(find('code').value)
  })
  find('leave').addEventListener('click', () => on.leave())
  find('copy').addEventListener('click', async () => {
    const copied = await navigator.clipboard?.writeText(on.link()).then(() => true, () => false)
    find('copy').textContent = copied ? 'Copied!' : 'Select it above'
    setTimeout(() => (find('copy').textContent = 'Copy it'), 1800)
  })
  find('hold').addEventListener('change', () => on.hold(find('hold').checked))
  find('code').addEventListener('keydown', (event) => event.stopPropagation())

  return {
    open: () => (panel.hidden = false),
    holds: (is) => (find('hold').checked = is),
    // Whether they can hear him: see voices.js.
    mic(state) {
      find('mic').dataset.state = state
      find('mic').innerHTML = MIC[state]
    },
    loud: (much) => find('mic').style.setProperty('--loud', much.toFixed(2)),
    fill: (code) => (find('code').value = code),
    look(is) {
      look = readLook(is)
      mark()
    },
    // Who is where, all the time: [{ name, color, where }].
    mates(all) {
      find('mic').hidden = !all.length
      find('mates').replaceChildren(...all.map(({ name, color, where }) => {
        const one = document.createElement('li')
        const dot = document.createElement('i')
        dot.style.background = css(color)
        one.append(dot, Object.assign(document.createElement('b'), { textContent: name }), ` ${where}`)
        return one
      }))
    },
    // state: 'alone', 'knocking', 'hosting' or 'guest'. crew: [{ id, name, where }]. words: what's going on, and bad if that's no good.
    show({ state, code = '', link = '', crew = [], words = '', bad = false }) {
      panel.dataset.state = state
      find('thecode').textContent = code
      find('thelink').textContent = link
      find('crewwords').textContent = words
      find('crewwords').classList.toggle('bad', bad)
      find('leave').textContent = state === 'knocking' ? 'Never mind' : state === 'hosting' ? 'End the crew' : 'Go home'
      find('friends').textContent = state === 'hosting' || state === 'guest' ? `Your crew (${crew.length + 1})` : 'Play with friends'
      if (listed === (listed = JSON.stringify([state, crew]))) return // or a slider would slip out of his hand
      find('who').replaceChildren(...crew.map(({ id, name, where }) => {
        const line = document.createElement('li')
        line.append(Object.assign(document.createElement('b'), { textContent: name }), ` ${where}`)
        const loud = Object.assign(document.createElement('input'), { type: 'range', min: 0, max: 2, step: 0.1, value: on.volumeOf(id) })
        loud.setAttribute('aria-label', `How loud ${name} is`)
        loud.addEventListener('input', () => on.volume(id, Number(loud.value)))
        line.append(' ', loud)
        if (state === 'hosting') {
          const out = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Send home' })
          out.addEventListener('click', () => on.sendHome(id))
          line.append(' ', out)
        }
        return line
      }))
    },
  }
}
