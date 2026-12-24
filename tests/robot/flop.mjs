// One robot goes limp, and another one slides, drags and rubs him. Or one falls out of a tree house. Or runs out of soap somewhere deep. node tests/robot/flop.mjs two|fall|deep [folder for pictures]
import { launch, serve, sitDown } from './player.mjs'
const start = Date.now()
const log = (...a) => console.log(((Date.now() - start) / 1000).toFixed(1) + 's', ...a)
const wait = (seconds) => new Promise((go) => setTimeout(go, seconds * 1000))
const [, , what = 'two', pics] = process.argv
const { url } = await serve()
const browser = await launch()
const jobs = { family: 'done', germaphobe: 'done' }
const pockets = { version: 1, at: 'germaphobe', story: true, practice: 40, money: 300, told: [['first night', 0]], jobs, kept: ['spray', 'vacuum'], day: 9, clock: { at: 200 } }
const sit = (name, i, save) => sitDown(browser, url, name, { save: { pockets: save, look: { look: [i * 2, 1 + i, i * 3] } }, wide: 900, tall: 560 })
const key = (who, code) => who.page.keyboard.press(code)
const lies = (who) => who.do(() => { const { state, at, foamy } = testing.flop; return { state, at: [at.x, at.y, at.z].map((v) => +v.toFixed(2)), foamy: +foamy.toFixed(2) } })
const verb = (who) => who.do(() => ['verb', 'aside'].map((id) => { const el = document.getElementById(id); return el.hidden ? '' : el.textContent }))
const seen = (who) => who.do(() => testing.together.limp().map(({ name, at }) => [name, +at.x.toFixed(2), +at.y.toFixed(2), +at.z.toFixed(2)]))
// Goes to stand somewhere around the limp one and looks right at him. off: which side, in meters.
const at = (who, off) => who.do(([dx, dz]) => {
  const [{ at }] = testing.together.limp()
  const { body, look } = testing.clean
  Object.assign(body, { x: at.x + dx, z: at.z + dz })
  look.yaw = Math.atan2(-(at.x - body.x), -(at.z - body.z))
  look.pitch = Math.atan2(at.y - (body.y + 1.36), Math.hypot(dx, dz))
}, off)
const all = []
if (what === 'two') {
  const [ellie, sam] = await Promise.all([sit('ellie', 0, pockets), sit('sam', 1, pockets)])
  all.push(ellie, sam)
  const code = await ellie.invite()
  await ellie.play()
  await sam.join(code)
  await sam.until(() => testing.together.friends.length === 1 && !testing.trip)
  for (const who of all) await who.page.mouse.move(450, 280)
  await sam.do(() => { Object.assign(testing.clean.body, { x: 0.9, z: 0.6 }); testing.clean.look.yaw = 0 })
  await wait(0.8)
  await key(sam, 'KeyL')
  await wait(2)
  log('limp:', await lies(sam), 'ellie sees', await seen(ellie))
  if (pics) await sam.shot(`${pics}/flop-mine.png`)
  await at(ellie, [0, 1.5])
  await wait(0.6)
  log('offered:', await verb(ellie))
  if (pics) await ellie.shot(`${pics}/flop-seen.png`)
  const before = (await lies(sam)).at
  await key(ellie, 'KeyE')
  await wait(0.5)
  if (pics) await ellie.shot(`${pics}/flop-slides.png`)
  await wait(2)
  const after = (await lies(sam)).at
  log('slid', Math.hypot(after[0] - before[0], after[2] - before[2]).toFixed(2), 'meters', after, 'ellie sees', await seen(ellie))
  await sam.until(() => { const { x, z } = testing.flop.at; const was = window.wasAt ?? [9, 9]; window.wasAt = [x, z]; return Math.hypot(x - was[0], z - was[1]) < 0.004 }, null, 12000)
  await at(ellie, [0.2, 1.2])
  await wait(0.5)
  await ellie.page.keyboard.down('KeyE')
  await wait(0.7)
  log('holding:', await verb(ellie))
  const from = (await lies(sam)).at
  await ellie.do(() => { testing.clean.look.pitch = -0.6 })
  for (let i = 0; i < 12; i++) {
    await ellie.do(() => { testing.clean.body.z += 0.15 })
    await wait(0.1)
  }
  await wait(0.6)
  log('dragged from', from, 'to', (await lies(sam)).at, 'by ellie at', await ellie.do(() => [testing.clean.body.x, testing.clean.body.z].map((v) => +v.toFixed(2))))
  await ellie.page.keyboard.up('KeyE')
  await wait(1)
  await key(ellie, 'Digit1')
  await at(ellie, [0, 1.1])
  await wait(0.5)
  await ellie.page.mouse.down()
  for (let i = 0; i < 6; i++) {
    await at(ellie, [0, 1.1]).catch(() => {})
    await wait(0.5)
    if (i === 2) {
      log('rubbing:', await verb(ellie), await lies(sam))
      if (pics) await ellie.shot(`${pics}/flop-rubs.png`)
    }
  }
  await ellie.page.mouse.up()
  await wait(1)
  log('up again:', await lies(sam), 'ellie sees', await seen(ellie), 'sam stands at', await sam.do(() => [testing.clean.body.x, testing.clean.body.y, testing.clean.body.z].map((v) => +v.toFixed(2))))
}
if (what === 'fall') {
  const sam = await sit('sam', 1, { ...pockets, at: 'town' })
  all.push(sam)
  await sam.play()
  await sam.page.mouse.move(450, 280)
  await wait(1)
  await sam.do(() => import('/src/flop.js').then((all) => all.fetchPhysics()))
  await sam.do(() => { testing.clean.look.pitch = -0.2; testing.clean.body.y += 6; testing.clean.toss(0.1) })
  await sam.until(() => testing.flop.state !== 'up', null, 6000).catch(() => {})
  log('landed:', await lies(sam), 'bruise', await sam.do(() => testing.session().soap().bruised))
  await wait(0.35)
  if (pics) await sam.shot(`${pics}/flop-falls.png`)
  await sam.until(() => testing.flop.state === 'up', null, 9000)
  log('up again:', await lies(sam))
}
if (what === 'deep') {
  const sam = await sit('sam', 1, pockets)
  all.push(sam)
  await sam.play()
  await sam.page.mouse.move(450, 280)
  await wait(0.5)
  await sam.do(() => { testing.home.deep = true; const real = testing.session().soap; testing.session().soap = () => ({ ...real(), left: 0 }) })
  await wait(2.5)
  log('empty, down there:', await lies(sam), await verb(sam))
  await key(sam, 'KeyE')
  await wait(1)
  log('E does nothing:', await lies(sam))
  await sam.do(() => { testing.home.deep = false })
  await wait(1.5)
  log('out of there:', await lies(sam))
}
log('oops', JSON.stringify([...new Set(all.flatMap(({ oops }) => oops))].slice(0, 5)))
await browser.close()
process.exit(0)
