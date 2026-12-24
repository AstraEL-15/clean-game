// The settings page: keys, bigger text, dirt that stands out, less motion, a save code for another computer, and a phone. node tests/robot/settings.mjs keys|looks|code|phone [folder for pictures]
import { launch, serve, sitDown } from './player.mjs'
const start = Date.now()
const log = (...a) => console.log(((Date.now() - start) / 1000).toFixed(1) + 's', ...a)
const wait = (seconds) => new Promise((go) => setTimeout(go, seconds * 1000))
const [, , what = 'keys', pics] = process.argv
const { url } = await serve()
const browser = await launch()
const jobs = { family: 'done', germaphobe: 'done' }
const late = { version: 1, at: 'germaphobe', story: true, practice: 40, money: 300, told: [['first night', 0]], jobs, kept: ['spray', 'vacuum'], day: 9, clock: { at: 200 } }
const all = []
const sit = async (name, pockets, about = {}) => { const one = await sitDown(browser, url, name, { save: pockets ? { pockets } : {}, wide: 900, tall: 560, ...about }); all.push(one); return one }
const shot = (who, name) => pics && who.shot(`${pics}/${name}.png`)
const caps = (who) => who.do(() => ({ tools: [...document.querySelectorAll('#tools kbd')].map((each) => each.textContent).join(''), hint: document.getElementById('hint').textContent, verb: document.getElementById('verb').textContent }))
// Whether anything on the screen sticks out of the window, or lies on top of something else.
const mess = (who) => who.do(() => {
  const boxes = ['says', 'hint', 'verb', 'aside', 'tools', 'soap', 'list', 'money', 'road'].map((id) => document.getElementById(id)).filter((el) => el && el.checkVisibility({ opacityProperty: true })).map((el) => [el.id, el.getBoundingClientRect()]).filter(([, box]) => box.width)
  const out = boxes.filter(([, box]) => box.left < -3 || box.top < -14 || box.right > innerWidth + 3 || box.bottom > innerHeight + 3).map(([id, box]) => `${id} sticks out: ${[box.left, box.top, box.right, box.bottom].map(Math.round)}`)
  for (const [i, [a, p]] of boxes.entries()) for (const [b, q] of boxes.slice(i + 1)) {
    const [w, h] = [Math.min(p.right, q.right) - Math.max(p.left, q.left), Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top)]
    if (w > 6 && h > 6) out.push(`${a} on ${b}: ${Math.round(w)} x ${Math.round(h)}`)
  }
  return out
})
const sets = (who, id, value) => who.do(([id, value]) => { const el = document.getElementById(id); if (el.type === 'checkbox') el.checked = value; else el.value = value; el.dispatchEvent(new Event('input')) }, [id, value])

if (what === 'keys') {
  const sam = await sit('sam', { ...late, at: 'room', jobs: {} })
  await sam.page.click('#settle')
  await wait(0.3)
  await shot(sam, 'settings-1')
  const change = async (words, key) => {
    await sam.page.click(`#keylist button:has-text("${words}")`)
    await sam.page.keyboard.press(key)
    return sam.page.textContent('#keywords')
  }
  log(await change('talk, grab', 'KeyJ'), '|', await change('rag', 'KeyE'), '|', await change('walk forward', 'ArrowUp'), '|', await change('sing', 'F5'))
  await sam.page.keyboard.press('Escape')
  await shot(sam, 'settings-2-changed')
  await sam.play()
  await sam.page.mouse.move(450, 280)
  await sam.do(() => testing.screen.hint('<kbd>E</kbd> or <kbd>hold E</kbd>, <kbd>W</kbd>, <kbd>1</kbd> and <kbd>F</kbd>', 30))
  await wait(0.3)
  log('on the screen:', await caps(sam))
  const held = () => sam.do(() => document.querySelector('#tools [data-held]').dataset.tool)
  await sam.page.keyboard.press('Digit3')
  const three = await held()
  await sam.page.keyboard.press('Digit1')
  const one = await held()
  await sam.page.keyboard.press('KeyE')
  log('3 gives', three, '1 gives', one, 'and E gives', await held())
  const z = () => sam.do(() => +testing.clean.body.z.toFixed(2))
  const from = await z()
  await sam.page.keyboard.down('KeyW')
  await wait(0.5)
  await sam.page.keyboard.up('KeyW')
  const still = await z()
  await sam.page.keyboard.down('ArrowUp')
  await wait(0.4)
  await sam.page.keyboard.up('ArrowUp')
  log('W walked', from, 'to', still, 'and the arrow to', await z())
  await sam.page.reload()
  await sam.until(() => window.testing && !document.getElementById('go').disabled)
  log('after a reload:', await caps(sam), await sam.do(() => testing.keyboard.says('E')))
  await sam.page.click('#settle')
  await sam.page.click('#samekeys')
  log('all back:', await sam.page.textContent('#keywords'), await sam.do(() => testing.keyboard.says('E')), (await caps(sam)).tools)
}
if (what === 'looks') {
  for (const [wide, tall] of [[1280, 720], [900, 560], [640, 400]]) {
    const sam = await sit('sam', late, { wide, tall })
    await sam.play()
    await sam.page.mouse.move(wide / 2, tall / 2)
    await wait(1.5)
    for (const size of [1, 1.3, 1.6]) {
      await sets(sam, 'text', size)
      await sam.do(() => testing.screen.hint('Something is living under the bed, and it has opinions. Press <kbd>Tab</kbd> to pick another one', 30))
      await wait(0.5)
      log(`${wide} x ${tall}, text ${size}, really ${await sam.do(() => +Number(getComputedStyle(document.documentElement).getPropertyValue('--text')).toFixed(2))}:`, await mess(sam))
      await shot(sam, `text-${wide}-${size}`)
    }
    await sam.page.keyboard.press('Escape')
    await wait(0.3)
    await shot(sam, `text-${wide}-menu`)
  }
  const sam = await sit('sam', { ...late, at: 'room', jobs: {} })
  await sam.play()
  await sam.page.mouse.move(450, 280)
  await sam.do(() => { testing.clean.look.pitch = -0.35 })
  await sets(sam, 'plain', true)
  await wait(0.6)
  await sam.page.keyboard.press('KeyQ')
  await wait(3.8)
  await shot(sam, 'plain-room')
  await sam.do(() => { testing.clean.look.pitch = 0.75 })
  await wait(0.4)
  await shot(sam, 'plain-ceiling')
  await sets(sam, 'calm', true)
  await wait(0.2)
  log('less motion:', await sam.do(() => [document.body.classList.contains('calm'), testing.settings.calm]))
}
if (what === 'code') {
  const [ellie, sam] = [await sit('ellie', late), await sit('sam', { ...late, at: 'room', jobs: {}, money: 7, day: 2 })]
  await ellie.play()
  await wait(1)
  await ellie.page.keyboard.press('Escape')
  await ellie.page.click('#settle')
  await ellie.page.click('#makecode')
  await wait(0.8)
  const code = await ellie.page.inputValue('#savecode')
  log('a code of', code.length, 'letters:', code.slice(0, 24), await ellie.page.textContent('#codewords'))
  const is = () => sam.do(() => ({ money: testing.session().money(), day: testing.session().day(), at: testing.at, saved: JSON.parse(localStorage.getItem('clean-game pockets')).money }))
  await sam.page.click('#settle')
  for (const broken of ['', 'fluffy-pink-sock-794', code.slice(0, -40), code.slice(0, 80) + 'x' + code.slice(81)]) {
    await sam.page.fill('#savecode', broken)
    await sam.page.click('#usecode')
    await wait(0.2)
    log('broken:', await sam.page.textContent('#codewords'), await is())
  }
  await sam.page.fill('#savecode', code)
  await sam.page.click('#usecode')
  await wait(0.3)
  log('asks:', await sam.page.textContent('#codewords'), await is())
  await shot(sam, 'settings-3-code')
  await Promise.all([sam.page.waitForNavigation(), sam.page.click('#usecode')])
  await sam.until(() => window.testing && !document.getElementById('go').disabled)
  log('now sam has', await is())
  await sam.page.click('#settle')
  await Promise.all([sam.page.waitForNavigation(), sam.page.click('#oldgame')])
  await sam.until(() => window.testing && !document.getElementById('go').disabled)
  log('and the old one is back:', await is())
}
if (what === 'phone') {
  for (const [name, hash] of [['phone-invited', '#crew=fluffy-pink-sock-794'], ['phone', '']]) {
    const context = await browser.newContext({ viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
    const page = await context.newPage()
    let loaded = 0
    page.on('request', (request) => /three|main\.js/.test(request.url()) && loaded++)
    await page.goto(url + hash)
    await wait(1.5)
    log(name, await page.evaluate(() => [matchMedia('(any-pointer: fine)').matches, navigator.maxTouchPoints, document.getElementById('handheld').hidden, document.getElementById('handwords').textContent]), 'pieces of the game it had to load:', loaded)
    if (pics) await page.screenshot({ path: `${pics}/${name}.png` })
  }
}
log('oops', JSON.stringify([...new Set(all.flatMap(({ oops }) => oops))].slice(0, 5)))
await browser.close()
process.exit(0)
