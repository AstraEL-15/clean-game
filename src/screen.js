// Everything drawn on top of the game: speech, hints, the aiming ring and the menu.
const find = (id) => document.getElementById(id)

export function createScreen({ onStart, onSpeed, onVolume, onLetter }) {
  const says = find('says')
  const [who, words] = says.children
  const hint = find('hint')
  const aim = find('aim')
  const ring = aim.querySelector('.done')
  const queue = []
  let line = null
  let hintTime = 0
  let paused = true
  const verb = find('verb')
  const soap = find('energy')
  let shownEnergy = -1
  let offered = ''

  find('go').addEventListener('click', onStart)
  find('speed').addEventListener('input', (event) => onSpeed(+event.target.value))
  find('volume').addEventListener('input', (event) => onVolume(+event.target.value))

  return {
    ready() {
      find('go').disabled = false
      find('go').textContent = 'Grab the rag'
      find('go').focus({ preventScroll: true })
    },
    broken(message) {
      find('title').textContent = "The room won't load"
      find('blurb').textContent = message
      find('go').hidden = true
    },
    menu(open, onBreak) {
      find('menu').hidden = !open
      says.hidden = hint.hidden = verb.hidden = paused = open // speech waits, so nobody's joke gets lost
      aim.toggleAttribute('hidden', open)
      find('tools').hidden = soap.hidden = open
      if (onBreak) {
        find('title').textContent = 'Tea break'
        find('blurb').textContent = 'The dirt will wait. It has nowhere to be.'
        find('go').textContent = 'Back to work'
      }
    },
    tool(name) {
      for (const slot of document.querySelectorAll('#tools li')) slot.toggleAttribute('data-held', slot.dataset.tool === name)
    },
    // Fills a tool's button up with dirt. words: what to call it once it's full.
    full(name, amount, words) {
      const slot = document.querySelector(`#tools li[data-tool=${name}]`)
      slot.style.setProperty('--full', `${Math.round(amount * 100)}%`)
      if (amount === 1) slot.dataset.full = words
      else delete slot.dataset.full
    },
    // The bar of soap that shows how much energy Clean has. mood: 'fine', 'tired', 'resting' or 'eating'.
    energy(amount, mood) {
      const percent = Math.round(amount * 200) / 2
      if (percent !== shownEnergy) {
        soap.style.setProperty('--energy', (shownEnergy = percent) / 100)
        soap.setAttribute('aria-valuenow', Math.round(percent))
      }
      if (soap.dataset.mood !== mood) soap.dataset.mood = mood
    },
    // A few words under the aiming ring about what a click would do here.
    offer(html = '') {
      if (html !== offered) verb.innerHTML = offered = html
      verb.hidden = !html || paused
    },
    // Shows a line, typed out letter by letter. Urgent lines interrupt; others wait for the current one to end.
    say(speaker, text, urgent = true) {
      queue.length = 0
      if (urgent) line = null
      queue.push({ speaker, text, shown: 0, rest: 1 + text.length * 0.02 })
    },
    get busy() { return Boolean(line || queue.length) },
    hint(html, seconds = 5) {
      hint.innerHTML = html
      hint.classList.add('on')
      hintTime = seconds
    },
    dismissHint: () => hintTime > 0.2 && (hintTime = 0.2),
    aim(near, cleanliness, [x, y] = []) {
      aim.classList.toggle('near', near)
      ring.style.strokeDashoffset = 100 - cleanliness * 100
      ring.style.opacity = cleanliness > 0.005 ? 1 : 0 // the round end would show as a dot
      aim.style.left = x === undefined ? '' : `${x}px`
      aim.style.top = y === undefined ? '' : `${y}px`
      verb.style.left = aim.style.left
      verb.style.top = aim.style.top
    },
    // Returns who is talking and how open their mouth is.
    update(dt) {
      if (paused) return { speaker: null, open: 0 }
      if (hintTime > 0 && (hintTime -= dt) <= 0) hint.classList.remove('on')
      if (!line && queue.length) {
        line = queue.shift()
        who.textContent = line.speaker.name
        words.textContent = ''
        says.classList.add('on')
      }
      if (!line) return { speaker: null, open: 0 }
      const { text, speaker } = line
      if (line.shown < text.length) {
        const before = Math.floor(line.shown)
        line.shown = Math.min(text.length, line.shown + dt * 34)
        const now = Math.floor(line.shown)
        if (now !== before) {
          words.textContent = text.slice(0, now)
          if (now % 3 === 0 && /\w/.test(text[now - 1])) onLetter(speaker)
        }
        return { speaker, open: 0.35 + 0.65 * Math.abs(Math.sin(line.shown * 0.95)) }
      }
      if ((line.rest -= dt) < 0) {
        line = null
        if (!queue.length) says.classList.remove('on')
      }
      return { speaker, open: 0 }
    },
  }
}
