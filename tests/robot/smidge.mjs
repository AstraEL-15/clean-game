// A robot meets Smidge, sends him around the back room, and carries Sofia to the pool with him. Then a friend comes in, and he has to stay home. node tests/robot/smidge.mjs meets|sofa|friend|night|looks [folder for pictures]
import { launch, serve, sitDown } from './player.mjs'
const start = Date.now()
const log = (...a) => console.log(((Date.now() - start) / 1000).toFixed(1) + 's', ...a)
const wait = (seconds) => new Promise((go) => setTimeout(go, seconds * 1000))
const [, , what = 'meets', pics] = process.argv
const { url } = await serve()
const browser = await launch()
const jobs = { family: 'done', germaphobe: 'done' }
const met = [['first night', 0], ['met Smidge', 0]]
const pockets = { version: 1, at: 'germaphobe', story: true, practice: 40, money: 300, told: met, jobs, kept: ['spray', 'vacuum'], day: 9, clock: { at: 200 } }
const look = (i) => ({ look: [i * 2, 1 + i, i * 3] })
const sit = (name, i, save) => sitDown(browser, url, name, { save: { pockets: save, look: look(i) }, wide: 900, tall: 560 })
const middle = (who) => who.page.mouse.move(450, 280)
const verb = (who) => who.do(() => ['verb', 'aside'].map((id) => { const el = document.getElementById(id); return el.hidden ? '' : el.textContent }))
// Stands somewhere and looks right at a spot.
const stand = (who, x, z, [tx, ty, tz], y) => who.do(([x, z, tx, ty, tz, y]) => {
  const { body, look: at } = testing.clean
  Object.assign(body, { x, z }, y === null ? {} : { y })
  const eye = y === null ? testing.camera.position.y - body.y : 1.3
  at.yaw = Math.atan2(-(tx - x), -(tz - z))
  at.pitch = Math.atan2(ty - (body.y + eye), Math.hypot(tx - x, tz - z))
}, [x, z, tx, ty, tz, y ?? null])
const smidge = (who) => who.do(() => { const { at, doing, full, here } = testing.sidekick; return { here, doing, full: +full.toFixed(2), at: [at.x, at.y, at.z].map((v) => +v.toFixed(2)) } })
const says = (who) => who.do(() => document.querySelector('#says')?.textContent?.slice(0, 150))
const press = (who, key) => who.page.keyboard.press(key)
const talked = (who, most = 60) => who.do(async (most) => { const since = performance.now(); while (testing.screen.talking && performance.now() - since < most * 1000) { dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyP' })); await new Promise((go) => setTimeout(go, 200)) } return testing.screen.talking }, most)
const all = []

if (what === 'meets') {
  const sam = await sit('sam', 1, { version: 1, at: 'room', story: true, practice: 2, told: [] })
  all.push(sam)
  await sam.play()
  await middle(sam)
  await stand(sam, -1.3, -0.4, [-2.3, 0.1, -1.06])
  await wait(1.2)
  log('before:', await smidge(sam), await verb(sam))
  if (pics) await sam.shot(`${pics}/smidge-hides.png`)
  await press(sam, 'KeyE')
  await wait(1)
  if (pics) await sam.shot(`${pics}/smidge-meets.png`)
  log('says:', await says(sam), 'still talking:', await talked(sam))
  await wait(1)
  await stand(sam, 0.4, 1.3, [0.3, 0, 0.1])
  await wait(1.5)
  log('comes along:', await smidge(sam), await verb(sam))
  const before = await sam.do(() => testing.session().cleanliness('rug'))
  await press(sam, 'KeyZ')
  await wait(2.5)
  if (pics) await sam.shot(`${pics}/smidge-eats.png`)
  log('eats:', await smidge(sam), before, '->', await sam.do(() => testing.session().cleanliness('rug')))
  await wait(14)
  log('later:', await smidge(sam), await sam.do(() => testing.session().cleanliness('rug')), await says(sam))
  const full = await smidge(sam)
  await press(sam, 'Digit1')
  await stand(sam, full.at[0] + 0.9, full.at[2] + 0.8, await sam.do(() => testing.sidekick.pokeables[0].center.toArray()))
  await wait(0.7)
  log('E on him:', await verb(sam))
  if (pics) await sam.shot(`${pics}/smidge-full.png`)
  await press(sam, 'KeyE')
  await wait(0.3)
  if (pics) await sam.shot(`${pics}/smidge-wrung.png`)
  log('wrung out:', await smidge(sam))
  const sock = await sam.do(() => testing.session().things().find(({ state, y }) => state === 'resting' && y < 0.6))
  await stand(sam, 0.6, 0.6, [sock.x, sock.y, sock.z])
  await wait(1)
  log('at', sock.id, await verb(sam))
  await press(sam, 'KeyZ')
  await wait(4)
  log('brought:', await sam.do(() => testing.session().held()), await smidge(sam))
  await sam.do(() => testing.save())
  log('saved:', await sam.do(() => JSON.stringify(testing.records.pockets.smidge)))
}
if (what === 'sofa') {
  const sam = await sit('sam', 1, pockets)
  all.push(sam)
  await sam.play()
  await middle(sam)
  await stand(sam, 0.75, -1.7, [-0.05, 0.45, -2.24])
  await wait(1.5)
  log('offered:', await verb(sam), await smidge(sam))
  await press(sam, 'KeyE')
  await wait(0.6)
  log('with one end:', await verb(sam), 'load', await sam.do(() => testing.session().sofa().load))
  await press(sam, 'KeyZ')
  await wait(2.5)
  log('ends:', await sam.do(() => [testing.session().sofa().by, testing.session().sofa().load, testing.session().sofa().pace]), await smidge(sam))
  if (pics) await sam.shot(`${pics}/smidge-sofa.png`)
  const since = Date.now()
  const way = await sam.do(async (way) => {
    const { clean } = testing
    for (const [x, z] of way) {
      const since = performance.now()
      while (Math.hypot(clean.body.x - x, clean.body.z - z) > 0.25) {
        if (performance.now() - since > 14000) return `stuck at ${clean.body.x.toFixed(2)} ${clean.body.z.toFixed(2)} on the way to ${x} ${z}`
        clean.look.yaw = Math.atan2(-(x - clean.body.x), -(z - clean.body.z))
        clean.look.pitch = -0.15
        dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))
        await new Promise((go) => setTimeout(go, 16))
      }
    }
    dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }))
    return 'there'
  }, [[0.9, -0.9], [0.9, 4], [6, 4], [7, 7.2], [5, 11.5], [-5, 11.8], [-8.4, 8.6], [-7.7, 1.5], [-9, 0.1], [-12.6, 0.2]])
  log('to the pool:', way, ((Date.now() - since) / 1000).toFixed(1) + 's', await sam.do(() => [testing.session().sofa().by, testing.session().money()]), await smidge(sam))
  await wait(2)
  if (pics) await sam.shot(`${pics}/smidge-pool.png`)
  log('after:', await smidge(sam))
}
if (what === 'friend') {
  const at = { ...pockets, at: 'family' }
  const [ellie, sam] = await Promise.all([sit('ellie', 0, at), sit('sam', 1, at)])
  all.push(ellie, sam)
  const code = await ellie.invite()
  await ellie.play()
  await wait(1.5)
  log('alone:', await smidge(ellie))
  await sam.join(code)
  await sam.until(() => testing.together.friends.length === 1 && !testing.trip)
  await wait(2)
  log('with a friend:', await smidge(ellie), await smidge(sam))
  for (const who of all) await middle(who)
  await talked(ellie)
  await ellie.do(() => testing.sidekick.novel().write({ day: 8, friends: ['Peachy'] }))
  await stand(ellie, 1.7, -3.3, [1.72, 3.3, -4.3], 2.9)
  await wait(1.5)
  log('at his desk:', await verb(ellie))
  if (pics) await ellie.shot(`${pics}/smidge-writes.png`)
  await press(ellie, 'KeyE')
  await wait(1)
  log('reads:', await says(ellie), 'done:', !(await talked(ellie)))
  log('and then:', await verb(ellie))
}
// A whole day alone: past the sponge, a job, a night, and a new page in the morning.
if (what === 'night') {
  const sam = await sit('sam', 1, { ...pockets, at: 'family' })
  all.push(sam)
  await sam.play()
  await middle(sam)
  await wait(1)
  await talked(sam)
  await sam.until(() => !testing.screen.talking && !testing.screen.busy)
  await stand(sam, 1.6, -4.6, [1.52, 0.98, -5.56], 0)
  let scared = false
  for (let i = 0; i < 12 && !scared; i++) {
    await wait(0.3)
    const now = await says(sam)
    scared = /Smidge/.test(now) && now
  }
  log('at the sponge:', scared, await smidge(sam), await verb(sam))
  if (pics) await sam.shot(`${pics}/smidge-sponge.png`)
  await sam.do(() => { testing.sidekick.hears({ type: 'paid', job: 'germaphobe' }); testing.sidekick.hears({ type: 'delivered' }) })
  await sam.do(() => testing.goToBed())
  await sam.until(() => !testing.trip, null, 30000)
  await wait(1)
  log('morning:', await smidge(sam), await sam.do(() => [testing.session().day(), testing.sidekick.novel().unread, JSON.stringify(testing.sidekick.novel().last)]))
  await wait(1.5)
  await talked(sam)
  const { at } = await smidge(sam)
  await sam.do(() => { const { body, look } = testing.clean; const c = testing.sidekick.pokeables[0].center; const eye = testing.camera.position; look.yaw = Math.atan2(-(c.x - eye.x), -(c.z - eye.z)); look.pitch = Math.atan2(c.y - eye.y, Math.hypot(c.x - eye.x, c.z - eye.z)) })
  await wait(0.6)
  log('offered:', at, await verb(sam))
  if (pics) await sam.shot(`${pics}/smidge-morning.png`)
  await press(sam, 'KeyE')
  await wait(1.5)
  log('reads:', await says(sam))
}
// What he looks like with Sofia on top of him, under water, and in town. Only for pictures.
if (what === 'looks') {
  const [sam, wet, out] = await Promise.all(['germaphobe', 'aquarium', 'town'].map((at) => sit('sam', 1, { ...pockets, at, jobs: { ...jobs, floorunder: 'done' } })))
  all.push(sam, wet, out)
  for (const who of all) {
    await who.play()
    await middle(who)
  }
  await sam.do(() => { testing.sidekick.call; testing.clean.body.x = -0.4; testing.clean.body.z = 0.2 })
  await stand(sam, -0.6, -0.6, [-1.95, 0.4, -2.24])
  await wait(1.5)
  await press(sam, 'KeyZ')
  await wait(2.5)
  await sam.shot(`${pics}/looks-sofa.png`)
  log('sofa:', await smidge(sam))
  for (const [who, name] of [[wet, 'water'], [out, 'town']]) {
    await wait(0.5)
    await who.do(() => { const { look, body } = testing.clean; const at = testing.sidekick.pokeables[0].center; const eye = testing.camera.position; look.yaw = Math.atan2(-(at.x - eye.x), -(at.z - eye.z)); look.pitch = Math.atan2(at.y - eye.y, Math.hypot(at.x - eye.x, at.z - eye.z)) })
    await wait(0.8)
    await who.shot(`${pics}/looks-${name}.png`)
    log(name, await smidge(who))
  }
}
log('oops', JSON.stringify([...new Set(all.flatMap(({ oops }) => oops))].slice(0, 5)))
await browser.close()
process.exit(0)
