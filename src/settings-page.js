// The settings in the menu: text size, what stands out, every key, and taking the whole game to another computer.
import { memory } from './memory.js'
import { pack, unpack } from './savecode.js'

const find = (id) => document.getElementById(id)
const BASICS = 17 // the first keys on the list. The rest would give things away to somebody new
const WHY = {
  empty: 'Paste your save code in the box first',
  friend: 'That code is for joining a friend. It goes under "Play with friends"',
  nonsense: 'That isn\'t a save code. They start with CLEAN',
  newer: 'That code comes from a newer version of the game. Reload this page and try again',
  cut: 'A piece of that code is missing. Copy all of it, right to the end',
  typo: 'Something in that code got changed along the way. Copy it again',
}
const SMALLEST = [640, 400] // the smallest window everything fits in

// Every kbd on the page, now and later, says the key he picked.
export function nameKeys(keys) {
  const name = (kbd) => {
    const now = keys.says((kbd.dataset.was ??= kbd.textContent))
    if (kbd.textContent !== now) kbd.textContent = now
  }
  const all = (root) => {
    if (root.nodeType !== 1) return
    if (root.matches('kbd')) name(root)
    else for (const kbd of root.getElementsByTagName('kbd')) name(kbd)
  }
  const watcher = new MutationObserver((changes) => { for (const { addedNodes } of changes) addedNodes.forEach(all) })
  return () => {
    watcher.disconnect() // as long as nothing is changed, nobody has to look
    all(document.body)
    if (keys.changed) watcher.observe(document.body, { childList: true, subtree: true })
  }
}

// Makes everything on the screen bigger. The layouts for small windows come in sooner, because there's less room.
const rules = [] // only this page's own: nobody may look into the one that came with the lettering
let wanted = 1
export function sizeText(much = wanted) {
  wanted = much
  const now = Math.max(1, Math.min(wanted, innerWidth / SMALLEST[0], innerHeight / SMALLEST[1]))
  if (!rules.length) for (const sheet of document.styleSheets) for (const rule of sheet.href ? [] : sheet.cssRules) if (rule.media && /\d+px/.test(rule.media.mediaText)) rules.push({ rule, was: rule.media.mediaText })
  for (const { rule, was } of rules) rule.media.mediaText = was.replace(/([\d.]+)px/g, (_, wide) => `${Math.round(wide * now)}px`)
  document.documentElement.style.setProperty('--text', now)
}
addEventListener('resize', () => sizeText())

// onKeys(): one of them changed. keep(): writes down how things are right now.
export function createSettingsPage({ keys, onKeys, keep }) {
  const page = find('settings')
  const rename = nameKeys(keys)
  let waits = null // the key he's changing: { id, button }
  let novice = false

  const says = (words, bad = false) => {
    find('codewords').textContent = words
    find('codewords').classList.toggle('bad', bad)
  }
  function draw() {
    find('keylist').replaceChildren(...keys.list().slice(0, novice ? BASICS : undefined).map(({ id, words, label }) => {
      const button = Object.assign(document.createElement('button'), { type: 'button', className: 'key' })
      const cap = Object.assign(document.createElement('b'), { textContent: label })
      button.append(cap, ` ${words}`)
      button.setAttribute('aria-label', `${words}: ${label}. Press to change`)
      button.addEventListener('click', () => {
        draw()
        const now = [...find('keylist').children][keys.list().findIndex((each) => each.id === id)]
        now.classList.add('waits')
        now.firstChild.textContent = '...'
        now.focus()
        waits = { id }
        find('keywords').textContent = `Press a key for "${words}". Esc leaves it the way it is`
      })
      return button
    }))
    find('samekeys').hidden = !keys.changed
  }
  function changed(words) {
    memory.write('keys', keys.save())
    waits = null
    draw()
    rename()
    onKeys()
    find('keywords').textContent = words
  }
  addEventListener('keydown', (event) => {
    if (!waits) return
    event.preventDefault()
    event.stopImmediatePropagation()
    const { id } = waits
    if (event.code === 'Escape') return changed('')
    const done = keys.set(id, event.code, event.key)
    if (!done) return void (find('keywords').textContent = 'That one belongs to your computer. Try another key')
    const other = done.swapped && keys.list().find((each) => each.id === done.swapped)
    changed(other ? `They swapped: "${other.words}" is ${other.label} now` : 'Done')
    find('keylist').children[keys.list().findIndex((each) => each.id === id)]?.focus()
  }, true)

  find('settle').addEventListener('click', () => {
    page.hidden = !page.hidden
    waits = null
    if (page.hidden) return
    draw()
    page.scrollIntoView({ block: 'nearest' })
  })
  find('samekeys').addEventListener('click', () => {
    keys.reset()
    changed('Every key is back where it was')
  })

  // --- Taking the game along ---
  const box = find('savecode')
  box.addEventListener('keydown', (event) => event.stopPropagation())
  find('makecode').addEventListener('click', async () => {
    keep()
    box.value = await pack(memory.all())
    box.select()
    const copied = await navigator.clipboard?.writeText(box.value).then(() => true, () => false)
    says(`${copied ? 'Copied!' : 'Copy all of it.'} Paste it in here on the other computer, and press "Use this code". It's your game the way it is NOW`)
  })
  let sure = false
  box.addEventListener('input', () => (sure = false))
  find('usecode').addEventListener('click', async () => {
    const { all, why } = await unpack(box.value)
    if (why) return says(WHY[why], true)
    if (!sure) {
      sure = true
      const { money = 0, day = 1 } = all.pockets
      return says(`That's a game on day ${Number(day) || 1}, with $${Number(money) || 0}. It takes the place of the one in this browser. Press again if you're sure`)
    }
    if (!memory.replace(all)) return says('This browser has no room for it. Nothing changed', true)
    location.reload()
  })
  find('oldgame').addEventListener('click', () => memory.back() ? location.reload() : says('That didn\'t work. Nothing changed', true))
  find('oldgame').hidden = !memory.hasOld

  rename()
  return {
    novice(is) {
      novice = is
      if (!page.hidden) draw()
    },
  }
}
