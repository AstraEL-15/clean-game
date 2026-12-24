// Two robots carry Sofia to the pool, through all the doors, and one of them runs ahead once. Or one drags her there alone. node tests/robot/sofa.mjs together|alone [folder for pictures]
import assert from 'node:assert/strict'
import { launch, serve, sitDown } from './player.mjs'
const start = Date.now()
const log = (...a) => console.log(((Date.now() - start) / 1000).toFixed(1) + 's', ...a)
const wait = (seconds) => new Promise((go) => setTimeout(go, seconds * 1000))
const { url } = await serve()
const browser = await launch()
const jobs = Object.fromEntries(['family', 'germaphobe'].map((id) => [id, 'done']))
const pockets = { version: 1, at: 'germaphobe', story: true, practice: 40, money: 300, told: [['first night', 0]], jobs, kept: ['spray', 'vacuum'], day: 9, clock: { at: 200 } }
const all = await Promise.all((process.argv[2] === 'alone' ? ['sam'] : ['ellie', 'sam']).map((name, i) => sitDown(browser, url, name, { save: { pockets, look: { look: [i * 2, 1 + i, i * 3] } }, wide: 900, tall: 560 })))
const sam = all.at(-1)
const ellie = all[0]
const [, , how, pics] = process.argv
if (how === 'alone') await sam.play()
else {
  const code = await ellie.invite()
  await ellie.play()
  await sam.join(code)
  await sam.until(() => testing.together.friends.length === 1 && !testing.trip)
}
for (const who of all) await who.page.mouse.move(450, 280) // or his hand goes where the button was
await wait(1)
const stand = (who, x, z, tx, tz) => who.do(([x, z, tx, tz]) => { const { body, look } = testing.clean; body.x = x; body.z = z; look.yaw = Math.atan2(-(tx - x), -(tz - z)); look.pitch = -Math.atan2(0.85, Math.hypot(tx - x, tz - z)) }, [x, z, tx, tz])
const sofa = (who) => who.do(() => testing.session().sofa())
// Walks along some spots with the real keys, looking where it's going. Stops when somebody is in the way for too long.
const walk = (who, way, pace) => who.do(async ([way, pace]) => {
  const { clean } = testing
  for (const [x, z] of way) {
    const since = performance.now()
    while (Math.hypot(clean.body.x - x, clean.body.z - z) > 0.25) {
      if (performance.now() - since > 14000) return `stuck at ${clean.body.x.toFixed(2)} ${clean.body.z.toFixed(2)} on the way to ${x} ${z}`
      clean.look.yaw = Math.atan2(-(x - clean.body.x), -(z - clean.body.z))
      dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))
      clean.look.pitch = -0.15
      if (pace) await new Promise((go) => setTimeout(go, 60)), dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' })), await new Promise((go) => setTimeout(go, pace))
      await new Promise((go) => setTimeout(go, 16))
    }
  }
  dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }))
  return 'there'
}, [way, pace])
if (how === 'alone') {
  // Sam drags her alone, through the front door and all around the house.
  await stand(sam, 0.75, -1.7, -0.05, -2.24)
  await wait(0.6)
  log('offered:', await sam.page.textContent('#verb').catch(() => '?'))
  await sam.page.keyboard.press('KeyE')
  await wait(0.4)
  log('alone:', await sam.do(() => [testing.session().end(), testing.session().sofa().load, testing.session().sofa().pace]))
  const alone = await walk(sam, [[0.9, -0.9], [0.9, 4], [6, 4], [7, 7.2], [5, 11.5], [-5, 11.8], [-8.4, 8.6], [-7.7, 1.5], [-9, 0.1], [-12.6, 0.2]])
  log('to the pool:', alone, JSON.stringify(await sofa(sam)).slice(0, 230))
} else {
  await stand(ellie, -2.55, -1.4, -1.95, -2.24)
  await stand(sam, 0.75, -1.7, -0.05, -2.24)
  await wait(0.6)
  log('offered:', await Promise.all(all.map((who) => who.page.textContent('#verb').catch(() => '?'))))
  for (const who of all) await who.page.keyboard.press('KeyE')
  await wait(1)
  log('ends:', await Promise.all(all.map((who) => who.do(() => testing.session().end()))), 'load', (await sofa(sam)).load)
  if (pics) for (const who of all) await who.shot(`${pics}/sofa-${who.name}.png`)
  const front = [[0.9, -0.9], [0.9, 2.8], [0.9, 4], [3.1, 4], [6, 4]]
  const back = [[0.6, -1.4], [0.9, 0.6], [0.9, 2.8], [1.1, 4], [3.6, 4]]
  const went = Promise.all([walk(sam, front), wait(0.5).then(() => walk(ellie, back))])
  await wait(2.6)
  if (pics) { await ellie.shot(`${pics}/sofa-door.png`) }
  log('through the doors:', await went)
  const [a, b] = await Promise.all(all.map(sofa))
  log('the same at both:', a.a.map((v, i) => Math.abs(v - b.a[i]).toFixed(2)), a.b.map((v, i) => Math.abs(v - b.b[i]).toFixed(2)), 'by', a.by, b.by)
  // One runs ahead.
  if (a.by.every(Boolean)) {
    await sam.do(() => { testing.clean.look.yaw = -Math.PI / 2 })
  await sam.page.keyboard.down('ShiftLeft')
  await sam.page.keyboard.down('KeyW')
  await wait(1.4)
  await sam.page.keyboard.up('KeyW')
  await sam.page.keyboard.up('ShiftLeft')
    await wait(1)
    log('ran ahead:', (await sofa(ellie)).by, (await sofa(sam)).by)
    if (pics) await ellie.shot(`${pics}/sofa-tipped.png`)
  }
}
await wait(1.5)
log('money:', await Promise.all(all.map((who) => who.do(() => testing.session().money()))))
if (how === 'alone') {
  await stand(sam, -12.9, 1.15, -11, 0.2)
  await wait(1)
  if (pics) await sam.shot(`${pics}/sofa-pool.png`)
}
log('oops', JSON.stringify([...new Set(all.flatMap(({ oops }) => oops))].slice(0, 5)))
await browser.close()
process.exit(0)
