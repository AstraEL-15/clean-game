// Everything drawn on top of the game: speech, hints, the aiming ring and the menu.
import { LETTERS, linger } from './talk.js'

const find = (id) => document.getElementById(id)

// settings: { speed, volume, wobble } from last time. onSetting is told the name and the new value.
export function createScreen({ settings, onStart, onStartOver, onSetting, onLetter, onWatch, onSkip }) {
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
  const promotion = find('promotion')
  let promotionTime = 0
  let offered = ''
  const phone = find('phone')
  const list = find('list')
  const money = find('money')
  const trip = find('trip')
  let talk = null // { steps, wait, onEnd } a conversation: nobody else gets a word in
  let later = null // what somebody tried to say in the meantime
  let calling = '' // what the phone and the list show now, so they only change when they have to
  let listed = ''
  let purse = { shown: 0, real: 0 }

  find('go').addEventListener('click', onStart)
  find('watch').addEventListener('click', onWatch)
  find('skip').addEventListener('click', onSkip)
  for (const [name, value] of Object.entries(settings)) {
    const slider = find(name)
    slider.value = value // the slider itself keeps this in range
    onSetting(name, +slider.value)
    slider.addEventListener('input', () => onSetting(name, +slider.value, true))
  }
  // Starting over takes two clicks, so nobody loses a spotless room by accident.
  const again = find('again')
  let sure = 0
  const calmDown = () => {
    clearTimeout(sure)
    sure = 0
    again.textContent = 'Start over'
  }
  again.addEventListener('click', () => {
    if (sure) {
      calmDown()
      onStartOver()
      return
    }
    again.textContent = 'Forget it all? Click again'
    sure = setTimeout(calmDown, 5000)
  })

  const spoken = (speaker, text) => ({ speaker, text, shown: 0, rest: linger(text) })
  let aside = null // what was being said when the story came on

  return {
    ready() {
      find('go').disabled = false
      find('go').focus({ preventScroll: true })
    },
    broken(message) {
      find('title').textContent = "The room won't load"
      find('blurb').textContent = message
      find('go').hidden = find('watch').hidden = true
    },
    menu(open) {
      find('menu').hidden = !open
      says.hidden = hint.hidden = verb.hidden = promotion.hidden = paused = open // speech waits, so nobody's joke gets lost
      aim.toggleAttribute('hidden', open)
      find('tools').hidden = soap.hidden = open
      for (const thing of [phone, list, money]) thing.classList.toggle('away', open)
    },
    // Clears the screen for the story, and afterwards puts back whoever was in the middle of a sentence.
    story(on) {
      if (on === Boolean(aside)) return
      find('story').hidden = !on
      document.body.classList.toggle('watching', on)
      if (on) {
        aside = { line, talk, later, queue: [...queue] }
        talk = later = line = null
        queue.length = 0
        says.classList.remove('on')
        return
      }
      ;({ line, talk, later } = aside)
      queue.splice(0, queue.length, ...aside.queue)
      aside = null
      says.classList.toggle('on', Boolean(line))
      if (!line) return
      who.textContent = line.speaker.name
      words.textContent = line.text.slice(0, line.shown)
    },
    // What the menu says. saves: whether this browser remembers progress. fresh: there's none to lose yet.
    // watch: the button about the story. poster: the story hasn't been told, so the keys can wait.
    menuWords({ title, blurb, go, saves, fresh, watch = 'Watch the story', poster = false }) {
      find('watch').textContent = watch
      find('keys').hidden = poster
      find('title').textContent = title
      find('blurb').textContent = blurb
      find('go').textContent = go
      find('saves').textContent = saves ? 'Your progress saves by itself, in this browser.' : "This browser won't let the game save. Your progress lasts until you close it."
      again.hidden = fresh
      if (sure) calmDown()
    },
    tool(name) {
      for (const slot of document.querySelectorAll('#tools li')) slot.toggleAttribute('data-held', slot.dataset.tool === name)
    },
    // Fills a tool's button up with dirt. words: what to call it once it's full. now: says it whatever the amount.
    full(name, amount, words, now = false) {
      const slot = document.querySelector(`#tools li[data-tool=${name}]`)
      slot.style.setProperty('--full', `${Math.round(amount * 100)}%`)
      if (amount < 1 && !now) delete slot.dataset.full
      else if (slot.dataset.full !== words) slot.dataset.full = words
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
    // Whether that soap is made of gold.
    golden: (on) => soap.classList.toggle('golden', on),
    // What the name badge says about Clean.
    rank: (name) => (find('rank').textContent = name),
    promote(name) {
      find('rank').textContent = name
      this.award(name, "Promoted! Hello, I'm")
    },
    // The same badge for anything else worth dropping one for.
    award(name, small) {
      promotion.firstElementChild.textContent = small
      promotion.lastElementChild.textContent = name
      promotion.classList.add('on')
      promotionTime = 3.6
    },
    // A few words under the aiming ring about what a click would do here.
    offer(html = '') {
      if (html !== offered) verb.innerHTML = offered = html
      verb.hidden = !html || paused
    },
    // Shows a line, typed out letter by letter. Urgent lines interrupt; others wait for the current one to end.
    say(speaker, text, urgent = true) {
      if (talk) {
        if (urgent) later = spoken(speaker, text)
        return
      }
      queue.length = 0
      if (urgent) line = null
      queue.push(spoken(speaker, text))
    },
    // Adds a line after whatever is being said now.
    add(speaker, text) {
      if (!talk) queue.push(spoken(speaker, text))
    },
    get busy() { return Boolean(line || queue.length || talk) },
    // A whole conversation. steps: { speaker, text }, or things to do, which return how many seconds they take.
    // now: false waits for whoever is speaking to finish first.
    converse(steps, { now = true, onEnd } = {}) {
      if (now) {
        queue.length = 0
        line = null
      }
      talk = { steps: [...steps], wait: 0, onEnd }
    },
    get talking() { return Boolean(talk) },
    // Skips ahead: first to the end of the line, then to the next one.
    hurry() {
      if (!talk || !line) return
      if (line.shown < line.text.length) {
        line.shown = line.text.length
        words.textContent = line.text
      } else line.rest = 0
    },
    // Forgets everything anyone was going to say.
    hush() {
      talk = later = line = null
      queue.length = 0
      says.classList.remove('on')
    },

    // The phone. call: { name, ringing, talking }, or null to put it away.
    phone(call) {
      const now = call ? `${call.name} ${call.ringing}` : ''
      if (now !== calling) {
        calling = now
        phone.classList.toggle('on', Boolean(call))
        phone.classList.toggle('ringing', Boolean(call?.ringing))
        if (call) {
          find('caller').textContent = call.name
          find('press').innerHTML = `<kbd>P</kbd> ${call.ringing ? 'answer' : 'go on'}`
        }
      }
      phone.classList.toggle('talking', Boolean(call?.talking))
    },
    // The job's list. { title, day, tasks: [{ words, done, kind }], pays, paid, note }, or null. sum: what it says there instead of what it pays.
    // kind: a 'problem' in the house, the one he 'picked', or a 'task' that belongs to it.
    list(job) {
      const now = JSON.stringify(job)
      if (now === listed) return
      const before = listed ? JSON.parse(listed) : null
      listed = now
      list.classList.toggle('on', Boolean(job))
      document.body.classList.toggle('has-list', Boolean(job))
      if (!job) return
      find('job').textContent = job.title
      find('day').textContent = job.day ? `Day ${job.day}` : ''
      find('tasks').replaceChildren(...job.tasks.map((task) => {
        const item = document.createElement('li')
        item.textContent = task.words
        item.classList.toggle('done', task.done)
        if (task.kind) item.classList.add(task.kind)
        const was = before?.title === job.title && before.tasks.find(({ words }) => words === task.words)
        item.classList.toggle('new', Boolean(was) && task.done && !was.done)
        item.setAttribute('aria-label', `${task.words}: ${task.done ? 'done' : 'to do'}`)
        return item
      }))
      find('pays').textContent = job.sum ?? (job.paid ? `PAID $${job.pays}` : `Pays $${job.pays}`)
      find('pays').classList.toggle('paid', Boolean(job.paid))
      find('note').innerHTML = job.note ?? ''
    },
    // What's in Clean's pocket. It counts up as the money lands. null hides it.
    money(amount) {
      money.classList.toggle('on', amount !== null)
      if (amount === null || amount === purse.real) return
      if (amount > purse.real && !paused) {
        money.classList.remove('more')
        void money.offsetWidth // so it can bounce again right away
        money.classList.add('more')
      }
      purse.real = amount
    },
    // Which tools there are to pick from, and which of those are his to keep.
    tools(there, kept) {
      for (const slot of document.querySelectorAll('#tools li')) {
        const { tool } = slot.dataset
        slot.classList.toggle('new', slot.hidden && there.includes(tool) && !paused)
        slot.hidden = !there.includes(tool)
        slot.toggleAttribute('data-kept', kept.includes(tool))
      }
    },
    // Soapsuds over the whole screen, from 0 to 1, with a word about where he's going.
    // look: 'night' and 'morning' are eyelids instead.
    trip(suds, [title, aside] = [], look = '') {
      trip.hidden = suds <= 0
      if (trip.className !== look) trip.className = look
      trip.style.setProperty('--suds', suds)
      if (title === undefined) return
      trip.children[0].textContent = title
      trip.children[1].textContent = aside
    },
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
      if (!aside && promotionTime > 0 && (promotionTime -= dt) <= 0) promotion.classList.remove('on')
      if (!aside && hintTime > 0 && (hintTime -= dt) <= 0) hint.classList.remove('on')
      if (purse.shown !== purse.real) {
        const step = Math.max(1, Math.round(Math.abs(purse.real - purse.shown) * dt * 9))
        purse.shown = purse.shown < purse.real ? Math.min(purse.real, purse.shown + step) : purse.real
        find('dollars').textContent = `$${purse.shown.toLocaleString('en-US')}`
      }
      if (talk && !line && !queue.length) {
        if (talk.wait > 0) talk.wait -= dt
        else if (talk.steps.length) {
          const step = talk.steps.shift()
          if (typeof step === 'function') talk.wait = step() ?? 0
          else queue.push(spoken(step.speaker, step.text))
        } else {
          const { onEnd } = talk
          talk = null
          if (later) queue.push(later)
          later = null
          onEnd?.()
        }
      }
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
        line.shown = Math.min(text.length, line.shown + dt * LETTERS)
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
