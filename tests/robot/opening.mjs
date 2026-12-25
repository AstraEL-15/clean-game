// The first minutes of somebody new: alone, or invited by a friend and back home afterwards. node tests/robot/opening.mjs alone|again|anew|invited|both [folder for pictures]
import { launch, log, serve, sitDown, wait } from './player.mjs'
const [, , what = 'alone', pics] = process.argv
const { url } = await serve()
const browser = await launch()
const all = []
const sit = async (...a) => { const one = await sitDown(browser, ...a); all.push(one); return one }
const shot = (who, name) => pics && who.shot(`${pics}/${name}.png`)
const menu = (who) => who.do(() => ({ title: title.textContent, go: go.textContent, watch: !watch.hidden, keys: [...document.querySelectorAll('#keys span')].filter((each) => each.offsetParent).length, crew: !crew.hidden, code: code.value }))
const is = (who) => who.do(() => ({ at: testing.at, show: testing.show?.on ?? null, dream: testing.dream, knows: testing.session().knowsStory(), menu: !document.getElementById('menu').hidden, hint: document.getElementById('hint').classList.contains('on') ? document.getElementById('hint').textContent : '', says: document.getElementById('says').classList.contains('on') ? document.getElementById('says').textContent : '', clean: Object.keys(testing.home.chores).map((id) => +testing.session().cleanliness(id).toFixed(2)), money: testing.session().money(), practice: testing.session().practice() }))
// Every new hint, with when it came.
const listens = (who) => who.do(() => { window.heard = []; let last = ''; setInterval(() => { const el = document.getElementById('hint'); const now = el.classList.contains('on') ? el.textContent : ''; if (now && now !== last) heard.push(now); last = now }, 100) })
const heard = (who) => who.do(() => heard)
// Rubs the desk like a person would, a bit everywhere, until something happens.
async function rubs(who, seconds, until, id = 'desk', tool = 'rag') {
  await who.do(([id, tool]) => {
    const { places, clean, choose } = testing
    const at = places[id].toWorld([places[id].size.width / 2, places[id].size.height / 2])
    Object.assign(clean.body, id === 'desk' ? { x: 0.1, z: 0.2 } : { x: at.x, z: at.z + 1.1 })
    choose(tool)
  }, [id, tool])
  await who.page.mouse.move(450, 280)
  await who.page.mouse.down()
  const from = Date.now()
  for (let i = 0; Date.now() - from < seconds * 1000; i++) {
    const over = await who.do(([i, id]) => {
      const { places, camera, clean: { look } } = testing
      const { width, height } = places[id].size
      const at = places[id].toWorld([width * (0.5 + 0.42 * Math.sin(i * 0.5)), height * (0.15 + 0.7 * ((i * 0.013) % 1))])
      look.yaw = Math.atan2(camera.position.x - at.x, camera.position.z - at.z)
      look.pitch = Math.atan2(at.y - camera.position.y, Math.hypot(at.x - camera.position.x, at.z - camera.position.z))
      return testing.dream !== null || Boolean(testing.show)
    }, [i, id])
    if (over && until) break
    await wait(0.03)
  }
  await who.page.mouse.up()
  return (Date.now() - from) / 1000
}

if (what === 'alone' || what === 'again') {
  const sam = await sit(url, 'sam', { wide: 900, tall: 560 })
  log('the start screen:', await menu(sam))
  await shot(sam, 'opening-1-start')
  await listens(sam)
  await sam.play()
  await sam.page.mouse.move(450, 280)
  await wait(2.5)
  log('playing:', await is(sam))
  await shot(sam, 'opening-2-first-hint')
  await sam.page.keyboard.down('KeyW')
  await wait(1)
  await sam.page.keyboard.up('KeyW')
  log('wiped for', (await rubs(sam, 60, true)).toFixed(1), 'seconds, and then:', await is(sam))
  await wait(0.8)
  await shot(sam, 'opening-3-sniffs')
  await sam.until(() => testing.show?.film.seconds > 0.1)
  await wait(0.2)
  await shot(sam, 'opening-4-opens')
  await wait(3)
  log('the film:', await is(sam))
  await shot(sam, 'opening-5-film')
  log('hints so far:', await heard(sam))
  await sam.page.keyboard.press('Escape')
  await sam.until(() => !testing.show, null, 9000)
  await wait(1.6)
  log('skipped, and back:', await is(sam))
  await shot(sam, 'opening-6-back')
  log('wiped on for', (await rubs(sam, 20, true)).toFixed(1), 'seconds:', await is(sam))
  await sam.page.keyboard.press('Escape')
  await wait(0.4)
  log('the menu:', await menu(sam))
  await sam.page.reload()
  await sam.until(() => window.testing && !document.getElementById('go').disabled)
  log('after a reload:', await menu(sam), await is(sam))
  if (what === 'again') {
    await sam.page.click('#again')
    await sam.page.click('#again')
    await wait(0.5)
    log('started over:', await menu(sam), await is(sam))
    await sam.play()
    log('wiped for', (await rubs(sam, 42, true)).toFixed(1), 'seconds, and no film:', await is(sam))
  }
}
if (what === 'anew') {
  // He walks a bit and starts over before he has seen the film, all without a reload. Then he's somebody new again.
  const sam = await sit(url, 'sam', { wide: 900, tall: 560 })
  await listens(sam)
  for (const round of ['the first time', 'started over']) {
    await sam.play()
    await sam.page.mouse.move(450, 280)
    await wait(3)
    log(`${round}, standing still:`, await heard(sam))
    await shot(sam, `opening-11-${round.replaceAll(' ', '-')}`)
    await sam.page.keyboard.down('KeyW')
    await wait(1.2)
    await sam.page.keyboard.up('KeyW')
    await wait(3)
    log(`${round}, after walking:`, await heard(sam), 'knows the film:', (await is(sam)).knows)
    await sam.do(() => { heard.length = 0 })
    await sam.page.keyboard.press('Escape')
    await wait(0.4)
    if (round === 'started over') break
    await sam.page.click('#again')
    await sam.page.click('#again')
    await wait(0.5)
  }
}
if (what === 'invited') {
  const jobs = { family: 'done', germaphobe: 'done' }
  const ellie = await sit(url, 'ellie', { save: { pockets: { version: 1, at: 'germaphobe', story: true, practice: 40, money: 300, told: [['first night', 0]], jobs, kept: ['spray', 'vacuum'], solved: [], day: 9, clock: { at: 200 } } }, wide: 900, tall: 560 })
  const code = await ellie.invite()
  await ellie.play()
  await ellie.page.mouse.move(450, 280)
  const sam = await sit(`${url}#crew=${code.trim().replaceAll(' ', '-')}`, 'sam', { wide: 900, tall: 560 })
  log('the invited one:', await menu(sam), await sam.do(() => document.activeElement.textContent))
  await shot(sam, 'opening-7-invited')
  await listens(sam)
  await sam.page.click('#join button')
  await sam.until(() => testing.at === 'germaphobe' && !testing.trip)
  await wait(3)
  log('there:', await is(sam), 'tools', await sam.do(() => testing.session().tools()))
  await shot(sam, 'opening-8-there')
  await sam.page.keyboard.down('KeyW')
  await wait(1.2)
  await sam.page.keyboard.up('KeyW')
  await wait(3)
  await rubs(sam, 5, false, 'rug', 'vacuum')
  await shot(sam, 'opening-8b-helps')
  await rubs(sam, 5, false, 'table')
  log('helped, with', await sam.do(() => testing.session().tools()), await sam.do(() => ['table', 'rug'].map((id) => +testing.session().cleanliness(id).toFixed(2))), 'and ellie sees', await ellie.do(() => ['table', 'rug'].map((id) => +testing.session().cleanliness(id).toFixed(2))), 'knows how to', await sam.do(() => testing.records.pockets.told ?? null))
  await wait(6)
  await sam.page.keyboard.press('KeyE')
  await wait(2)
  await sam.page.keyboard.press('KeyV')
  await wait(2)
  log('hints:', await heard(sam))
  await sam.page.keyboard.press('Escape')
  await wait(0.6)
  await sam.page.click('#leave')
  await sam.until(() => testing.at === 'room' && !testing.trip)
  await wait(1.5)
  log('home:', await is(sam), await sam.do(() => ({ told: testing.records.pockets.told, jobs: testing.session().jobs(), day: testing.session().day() })))
  await shot(sam, 'opening-9-home')
  log('wiped for', (await rubs(sam, 60, true)).toFixed(1), 'seconds, and then:', await is(sam))
  await sam.until(() => testing.show?.film.seconds > 2)
  log('their own film:', await is(sam))
}
if (what === 'both') {
  // Two people who have never played, in the same room.
  const [ellie, sam] = await Promise.all([sit(url, 'ellie', { wide: 900, tall: 560 }), sit(url, 'sam', { wide: 900, tall: 560 })])
  const code = await ellie.invite()
  await ellie.play()
  await sam.join(code)
  await sam.until(() => testing.together.friends.length === 1 && !testing.trip)
  await Promise.all([listens(ellie), listens(sam)])
  const desk = (who) => who.do(() => +testing.session().cleanliness('desk').toFixed(3))
  log('wiped for', (await rubs(ellie, 60, true)).toFixed(1), 'seconds', await is(ellie))
  await ellie.until(() => testing.show?.film.seconds > 1)
  await shot(sam, 'opening-10-flashback')
  log('ellie watches, sam hears:', await heard(sam))
  const before = await desk(sam)
  await rubs(sam, 5, false)
  await wait(0.6)
  log('sam wipes on:', before, 'to', await desk(sam), 'and ellie\'s computer knows', await desk(ellie), 'while', (await is(ellie)).show)
  await ellie.page.keyboard.press('Escape')
  await ellie.until(() => !testing.show && !document.body.classList.contains('watching'), null, 9000)
  await wait(1)
  log('ellie is back:', await is(ellie), 'and sam is still a guest who hasn\'t seen it:', (await is(sam)).knows)
}
log('oops', JSON.stringify([...new Set(all.flatMap(({ oops }) => oops))].slice(0, 5)))
await browser.close()
process.exit(0)
