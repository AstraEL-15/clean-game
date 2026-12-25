// Everything drawn on top of the game: speech, hints, the aiming ring and the menu.
import { LETTERS, linger } from './talk.js'
import { createSoapShow } from './soapshow.js'
import { KINDS, iconOf, titleOf } from './treaticons.js'
import { createWheel } from './wheel.js'
import { FACES } from './callers.js'

const find = (id) => document.getElementById(id)
const IN_VIEW = 4 // how many things from his pocket there's room for next to the soap

// settings: { speed, volume, wobble } from last time. onSetting is told the name and the new value.
export function createScreen({ settings, calm, onStart, onStartOver, onSetting, onLetter, onWatch, onSkip }) {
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
  const second = find('aside')
  const soap = find('soap')
  const bar = createSoapShow(soap, () => settings.calm > 0)
  const wheel = createWheel(find('wheel'))
  let shownSoap = -1
  const promotion = find('promotion')
  let promotionTime = 0
  let offered = ''
  const phone = find('phone')
  const list = find('list')
  const money = find('money')
  const road = find('road')
  const trip = find('trip')
  let talk = null // { steps, wait, onEnd } a conversation: nobody else gets a word in
  let later = null // what somebody tried to say in the meantime
  const replies = find('replies')
  const friend = find('friend')
  const pocket = find('pocket')
  let asking = null // { answers, pick, at, since } while somebody waits for an answer. at: the one he's about to pick, or -1.
  let friendTime = 0
  const boss = find('boss')
  const fight = { name: '', health: -1, fruit: -1, look: '' } // what his bar shows now
  let pocketed = ''
  let calling = '' // what the phone and the list show now, so they only change when they have to
  let listed = ''
  let hers // who's on the phone in the page itself: Ms. Germaphobe, who always calls first
  let purse = { shown: 0, real: 0 }
  const hour = { turn: null, phase: null } // what the little window shows

  find('go').addEventListener('click', onStart)
  find('watch').addEventListener('click', onWatch)
  find('skip').addEventListener('click', onSkip)
  for (const [name, value] of Object.entries(settings)) {
    const slider = find(name)
    const box = slider.type === 'checkbox'
    const now = () => (box ? Number(slider.checked) : +slider.value)
    if (box) slider.checked = value > 0
    else slider.value = value // the slider itself keeps this in range
    onSetting(name, now())
    slider.addEventListener('input', () => onSetting(name, now(), true))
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

  const spoken = (speaker, text, ask) => ({ speaker, text, ask, shown: 0, rest: linger(text) })

  // The cards with what Clean could say. ask: { replies: [{ say, off, note }], pick(index) }. off: he can't say that now, and note is why.
  function showReplies(ask) {
    asking = { answers: ask.replies, pick: ask.pick, at: -1 }
    replies.replaceChildren(...ask.replies.map(({ say, off, note }, i) => {
      const card = document.createElement('li')
      const number = document.createElement('kbd')
      const said = document.createElement('span')
      number.textContent = i + 1
      said.textContent = say
      card.append(number, said)
      if (note) card.append(Object.assign(document.createElement('small'), { textContent: note }))
      card.classList.toggle('off', Boolean(off))
      card.style.setProperty('--turn', i)
      card.addEventListener('mouseenter', () => asking && point(i))
      card.addEventListener('click', () => pickReply(i))
      return card
    }))
    replies.hidden = paused
    document.body.classList.add('asking')
    document.body.style.setProperty('--replies', `${replies.offsetHeight}px`)
  }
  function hideReplies() {
    asking = null
    replies.hidden = true
    document.body.classList.remove('asking')
  }
  function point(at) {
    asking.at = at
    ;[...replies.children].forEach((card, i) => card.classList.toggle('at', i === at))
  }
  const wiggle = (cards) => cards.forEach((card) => card.animate([{ translate: '0' }, { translate: '-7px' }, { translate: '7px' }, { translate: '0' }], { duration: 170, iterations: 2 }))
  // Says whether that one could be picked.
  function pickReply(i) {
    const answer = asking?.answers[i]
    if (!answer) return false
    if (answer.off) return wiggle([replies.children[i]]), false
    const { pick } = asking
    hideReplies()
    line = null
    says.classList.remove('on')
    talk?.steps.unshift(...(pick(i) ?? []))
    return true
  }
  let aside = null // what was being said when the story came on
  let aided = '' // what the second line under the crosshair says
  let trippy = null // and the small words on the suds

  return {
    ready() {
      find('go').disabled = false
      if (!find('crew').hidden && find('code').value) return find('join').querySelector('button').focus({ preventScroll: true })
      find('go').focus({ preventScroll: true })
    },
    broken(message) {
      find('title').textContent = "The room won't load"
      find('blurb').textContent = message
      find('go').hidden = find('watch').hidden = true
    },
    // The bar of soap that says how much of him is left is made of the same stuff as he is.
    soapColor(color) {
      const of = (much) => `rgb(${[16, 8, 0].map((shift) => Math.round(((color >> shift) & 255) * much)).join(' ')})`
      soap.style.setProperty('--own', of(1))
      soap.style.setProperty('--own-dark', of(0.78))
    },
    menu(open) {
      find('menu').hidden = !open
      replies.hidden = open || !asking
      friend.hidden = open
      says.hidden = hint.hidden = verb.hidden = second.hidden = promotion.hidden = paused = open // speech waits, so nobody's joke gets lost
      aim.toggleAttribute('hidden', open)
      find('tools').hidden = soap.hidden = open
      for (const thing of [phone, list, money, road, boss]) thing.classList.toggle('away', open)
    },
    // Clears the screen for the story, and afterwards puts back whoever was in the middle of a sentence.
    story(on) {
      if (on === Boolean(aside)) return
      find('story').hidden = !on
      document.body.classList.toggle('watching', on)
      if (on) {
        if (asking) hideReplies() // she'll ask again afterwards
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
    // For somebody who just got here, only the keys he needs, and not a word about a story.
    novice(is) {
      find('watch').hidden = is
      find('keys').classList.toggle('few', is)
    },
    // What the menu says. saves: whether this browser remembers progress. fresh: there's none to lose yet. invited: by a friend's link.
    menuWords({ title, blurb, go, saves, fresh, invited = false }) {
      find('menu').toggleAttribute('data-invited', invited)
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
    // The piece of soap: { left, most, hungry, dirty, cold, bruised, loaded }. mood: which face it makes. needs: a word about what would help, or ''.
    // holds: he's chewing, and it grows with every bite instead.
    soap(dt, now, { mood, needs = '', holds = false }) {
      bar.update(dt, now, { holds, preview: wheel.open && wheel.chosen?.helps ? wheel.chosen.after : null })
      const percent = Math.round(now.left * 100)
      if (percent !== shownSoap) soap.setAttribute('aria-valuenow', (shownSoap = percent))
      if (soap.dataset.mood !== mood) soap.dataset.mood = mood
      if (needs && soap.lastElementChild.textContent !== needs) soap.lastElementChild.textContent = needs
      soap.classList.toggle('says', Boolean(needs))
    },
    soapBar: bar,
    // Choosing something out of his pocket: see wheel.js.
    wheel,
    choosing(choices) {
      choices ? wheel.show(choices) : wheel.hide()
      document.body.classList.toggle('choosing', Boolean(choices))
    },
    // Whether that soap is made of gold.
    golden: (on) => soap.classList.toggle('golden', on),
    // Whether a pearl keeps an eye on his tools.
    wise: (on) => find('tools').classList.toggle('wise', on),
    // Whether there's a halo over it.
    holy: (on) => soap.classList.toggle('holy', on),
    // Whether somebody gave him some of theirs, which makes it a longer piece of soap.
    longer: (on) => soap.classList.toggle('longer', on),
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
    // The same, for somebody who can be sent to do it.
    sends(html = '') {
      if (html && html !== aided) second.innerHTML = aided = html
      second.hidden = !html || paused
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
    // A step with replies: [{ say, off, note }] waits for one of them, and pick(index) may return more steps to go on with.
    // now: false waits for whoever is speaking to finish first.
    converse(steps, { now = true, onEnd } = {}) {
      if (now) {
        queue.length = 0
        line = null
      }
      talk = { steps: [...steps], wait: 0, onEnd }
    },
    get talking() { return Boolean(talk) },
    // What he could say now, or null if nobody asked.
    get asking() { return asking?.answers ?? null },
    // Picks one of them by its place in the list, or moves along the list, or picks the one he moved to.
    reply: pickReply,
    replyNext: (step) => asking && point((asking.at + step + asking.answers.length + (asking.at < 0 && step < 0 ? 1 : 0)) % asking.answers.length),
    replyNow: () => Boolean(asking && asking.at >= 0 && pickReply(asking.at)),
    // He walked off without a word. Whatever else they had to say, they still say.
    leaveIt() {
      if (!asking) return
      hideReplies()
      line = null
      says.classList.remove('on')
    },
    // Skips ahead: first to the end of the line, then to the next one.
    hurry() {
      if (!talk || !line) return
      if (asking) return this.replyNow() || wiggle([...replies.children])
      if (line.shown < line.text.length) {
        line.shown = line.text.length
        words.textContent = line.text
      } else line.rest = 0
    },
    // Forgets everything anyone was going to say.
    hush() {
      if (asking) hideReplies()
      talk = later = line = null
      queue.length = 0
      says.classList.remove('on')
    },

    // How somebody feels about Clean: { name, points, most, upset, best }. It shows for a moment, or for as long as they're asking him something.
    // better: how that just changed. news: what to say about it.
    friend({ name, points, most, upset, best }, better = 0, news = better > 0 ? 'likes that' : '') {
      friend.querySelector('b').textContent = upset ? `${name} is boiling` : news && better <= 0 ? `${name} ${news}` : best === 'yes' ? `${name}, best friend` : news ? `${name} ${news}` : name
      friend.classList.toggle('best', best === 'yes')
      friend.classList.toggle('upset', Boolean(upset))
      friend.querySelector('p').replaceChildren(...Array.from({ length: most / 2 }, (_, i) => {
        const bubble = document.createElement('i')
        bubble.style.setProperty('--fill', Math.max(0, Math.min(1, points / 2 - i)))
        if (better && Math.ceil(points / 2) - 1 === i) bubble.className = 'new'
        return bubble
      }))
      friend.setAttribute('aria-label', `${name}: friendship ${points} of ${most}`)
      friend.classList.add('on')
      friendTime = 3.8
    },
    // A boss and his health: { name, health, fruit, look, words }, or null when nobody is fighting. health, fruit: from 0 to 1.
    // look: '', 'stunned', 'panics' or 'flooded'. words: what it says under the bar.
    boss(now) {
      if (Boolean(now) === boss.hidden) {
        boss.hidden = !now
        document.body.classList.toggle('fighting', Boolean(now))
        Object.assign(fight, { health: -1, fruit: -1 })
      }
      if (!now) return
      const [health, fruit] = [Math.ceil(now.health * 500) / 500, Math.round(now.fruit * 50) / 50]
      if (now.name !== fight.name) {
        boss.querySelector('b').textContent = fight.name = now.name
        boss.setAttribute('aria-label', `${now.name}'s health`)
      }
      if (health !== fight.health) {
        if (fight.health - health > 0.03) {
          boss.classList.remove('hit')
          void boss.offsetWidth // so he can be hit again right away
          boss.classList.add('hit')
        }
        boss.style.setProperty('--health', (fight.health = health))
        boss.setAttribute('aria-valuenow', Math.round(health * 100))
      }
      if (fruit !== fight.fruit) boss.style.setProperty('--fruit', (fight.fruit = fruit))
      if (now.look !== fight.look) {
        for (const look of ['stunned', 'panics', 'flooded']) boss.classList.toggle(look, look === now.look)
        fight.look = now.look
      }
      const words = boss.querySelector('span')
      if (words.textContent !== now.words) words.textContent = now.words
    },
    // The little things in his pocket: { mint: 2 }. ready: the one that would help right now.
    pocket(inside, ready) {
      const now = JSON.stringify([inside, ready])
      if (now === pocketed) return
      pocketed = now
      const kinds = KINDS.filter((kind) => inside[kind])
      pocket.hidden = !kinds.length
      // The one that helps comes first, and there's room for a few.
      if (ready) kinds.sort((a, b) => (b === ready) - (a === ready))
      const more = kinds.length > IN_VIEW ? kinds.length - IN_VIEW + 1 : 0
      const slots = kinds.slice(0, more ? IN_VIEW - 1 : IN_VIEW).map((kind) => {
        const slot = document.createElement('div')
        slot.innerHTML = iconOf(kind)
        slot.title = titleOf(kind)
        slot.dataset.treat = kind
        slot.dataset.amount = inside[kind] > 1 ? inside[kind] : ''
        slot.classList.toggle('ready', kind === ready)
        return slot
      })
      if (more) slots.push(Object.assign(document.createElement('b'), { textContent: `+${more}` }))
      pocket.replaceChildren(pocket.firstElementChild, ...slots)
    },

    // The phone. call: { name, ringing, talking, missed }, or null to put it away.
    phone(call) {
      const now = call ? `${call.name} ${call.ringing} ${call.missed}` : ''
      if (now !== calling) {
        calling = now
        phone.classList.toggle('on', Boolean(call))
        phone.classList.toggle('ringing', Boolean(call?.ringing))
        phone.classList.toggle('missed', Boolean(call?.missed))
        if (call) {
          find('caller').textContent = call.name
          const face = phone.querySelector('svg')
          hers ??= face.innerHTML
          face.innerHTML = FACES[call.name] ?? hers
          find('press').innerHTML = `<kbd>P</kbd> ${call.ringing ? 'answer' : call.missed ? 'call back' : 'go on'}`
        }
      }
      phone.classList.toggle('talking', Boolean(call?.talking))
    },
    // The job's list. { title, day, tasks: [{ words, done, kind }], pays, paid, note, blessed }, or null. sum: what it says there instead of what it pays.
    // kind: a 'problem' in the house, the one he 'picked', or a 'task' that belongs to it.
    list(job) {
      const now = JSON.stringify(job)
      if (now === listed) return
      const before = listed ? JSON.parse(listed) : null
      listed = now
      list.classList.toggle('on', Boolean(job))
      list.classList.toggle('blessed', Boolean(job?.blessed))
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
    // What the sun is up to, in a little window next to his money. clock: from session.clock().
    hour({ day, night, phase, dark, gold, rosy }) {
      const turn = (phase === 'night' ? 180 + night * 180 : day * 180).toFixed(1)
      if (turn === hour.turn && phase === hour.phase) return
      Object.assign(hour, { turn, phase })
      const sky = find('hour')
      sky.title = `It's ${{ morning: 'morning', noon: 'the middle of the day', evening: 'evening', night: 'night' }[phase]}`
      for (const [name, value] of Object.entries({ turn: `${turn}deg`, dark: dark.toFixed(3), gold: Math.max(gold, rosy * 0.7).toFixed(3) })) sky.style.setProperty(`--${name}`, value)
    },
    // The road to the sports car, under his money. far: how much of it he's done, from 0 to 1. left: dollars to go. null: he hasn't started.
    road(way) {
      road.classList.toggle('on', Boolean(way))
      const words = way && (way.left ? `$${way.left.toLocaleString('en-US')} to go` : 'Go and get her!')
      if (!way || words === find('togo').textContent) return
      find('togo').textContent = words
      road.style.setProperty('--far', way.far.toFixed(4))
    },
    // Which tools there are to pick from, and which of those are his to keep.
    // kind(tool): 'plain', or what's so special about the one he's using.
    tools(there, kept, kind = () => 'plain') {
      for (const slot of document.querySelectorAll('#tools li')) {
        const { tool } = slot.dataset
        slot.classList.toggle('new', slot.hidden && there.includes(tool) && !paused)
        slot.hidden = !there.includes(tool)
        slot.toggleAttribute('data-kept', kept.includes(tool))
        slot.dataset.kind = there.includes(tool) ? kind(tool) : 'plain'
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
      if (aside !== trippy) trip.children[1].innerHTML = trippy = aside ?? ''
    },
    hint(html, seconds = 5) {
      hint.innerHTML = html
      hint.classList.add('on')
      hintTime = seconds
    },
    get hinting() { return hintTime > 0 },
    dismissHint: () => hintTime > 0.2 && (hintTime = 0.2),
    aim(near, cleanliness, [x, y] = []) {
      aim.classList.toggle('near', near)
      ring.style.strokeDashoffset = 100 - cleanliness * 100
      ring.style.opacity = cleanliness > 0.005 ? 1 : 0 // the round end would show as a dot
      aim.style.left = x === undefined ? '' : `${x}px`
      aim.style.top = y === undefined ? '' : `${y}px`
      verb.style.left = second.style.left = aim.style.left
      verb.style.top = second.style.top = aim.style.top
    },
    // Returns who is talking, how open their mouth is, and what they're saying.
    update(dt) {
      if (paused) return { speaker: null, open: 0 }
      if (!aside && promotionTime > 0 && (promotionTime -= dt) <= 0) promotion.classList.remove('on')
      if (friendTime > 0 && !asking && (friendTime -= dt) <= 0) friend.classList.remove('on')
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
          else queue.push(spoken(step.speaker, step.text, step.replies && step))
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
        line.shown = Math.min(text.length, line.shown + dt * LETTERS * (speaker.pace ?? 1)) // some take their time
        const now = Math.floor(line.shown)
        if (now !== before) {
          words.textContent = text.slice(0, now)
          if (now % 3 === 0 && /\w/.test(text[now - 1])) onLetter(speaker)
        }
        return { speaker, words: text, open: 0.35 + 0.65 * Math.abs(Math.sin(line.shown * 0.95)) }
      }
      if (line.ask) {
        if (!asking) showReplies(line.ask)
        return { speaker, words: text, open: 0 }
      }
      if ((line.rest -= dt) < 0) {
        line = null
        if (!queue.length) says.classList.remove('on')
      }
      return { speaker, words: text, open: 0 }
    },
  }
}
