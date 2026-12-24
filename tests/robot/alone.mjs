// Whatever can go wrong with nobody around: playing alone asks nothing of the network, and every kind of trouble is said out loud. node tests/robot/alone.mjs [folder of an older version, to bring its save]
import assert from 'node:assert/strict'
import { launch, serve, sitDown } from './player.mjs'
const start = Date.now()
const log = (...a) => console.log(((Date.now() - start) / 1000).toFixed(1) + 's', ...a)
const { url } = await serve()
const browser = await launch()
const pockets = { version: 1, at: 'room', story: true, practice: 5, money: 20, told: [['first night', 0]], jobs: { germaphobe: 'accepted' } }
const older = async () => {
  if (!process.argv[2]) return
  const old = await serve(process.argv[2])
  const was = await sitDown(browser, old.url, 'was', { save: { pockets }, wide: 420, tall: 260 })
  await was.play()
  await was.do(() => { for (let y = 0.1; y < 0.6; y += 0.05) testing.session().stroke({ surface: 'desk', tool: 'rag', from: [0.1, y], to: [1.2, y], dt: 0.05 }); testing.session().choose?.('x'); testing.save() })
  const before = await was.do(() => ({ dirt: Object.keys(testing.home.chores).map((id) => testing.session().cleanliness(id).toFixed(2)), money: testing.session().money(), rest: Object.fromEntries(Object.entries(localStorage).filter(([key]) => /^clean-game (?!check)/.test(key)).map(([key, data]) => [key.slice(11), JSON.parse(data)])) }))
  const now = await sitDown(browser, url, 'now', { save: before.rest, wide: 420, tall: 260 })
  await now.play()
  assert.deepEqual(await now.do(() => ({ dirt: Object.keys(testing.home.chores).map((id) => testing.session().cleanliness(id).toFixed(2)), money: testing.session().money() })), { dirt: before.dirt, money: before.money })
  assert.equal(await now.do(() => testing.together.look.join()), '0,0,0', 'he still looks like himself')
  log('an older save is still the same', before.dirt.join(' '), now.oops.length)
}
const alone = async () => {
  const me = await sitDown(browser, url, 'alone', { save: { pockets }, wide: 420, tall: 260 })
  const asked = new Set()
  me.page.on('request', (request) => asked.add(new URL(request.url()).host))
  me.page.on('websocket', () => asked.add('a meeting point'))
  await me.play()
  await new Promise((go) => setTimeout(go, 4000))
  assert.deepEqual([...asked].filter((host) => !host.startsWith('localhost')), [])
  log('alone, the game asks nobody anything')
}
const offline = async () => {
  const me = await sitDown(browser, url, 'offline', { save: { pockets }, wide: 420, tall: 260 })
  await me.page.context().setOffline(true)
  await me.join('soapy-pink-duck-123')
  const at = Date.now()
  await me.until(() => /can't be reached/.test(document.getElementById('crewwords').textContent), null, 40000)
  log('no internet, said after', (Date.now() - at) / 1000, 's:', await me.words())
  await me.play()
  assert.equal(await me.do(() => testing.together.on), false)
}
const nobody = async () => {
  const me = await sitDown(browser, url, 'nobody', { save: { pockets }, wide: 420, tall: 260 })
  await me.join('foamy-lonely-otter-987')
  const at = Date.now()
  await me.until(() => /Nobody answers/.test(document.getElementById('crewwords').textContent), null, 40000)
  log('wrong code, said after', (Date.now() - at) / 1000, 's:', await me.words())
}
for (const [i, result] of (await Promise.allSettled([older(), alone(), offline(), nobody()])).entries()) if (result.status === 'rejected') log('NOT GOOD', ['older', 'alone', 'offline', 'nobody'][i], result.reason.message.slice(0, 400))
await browser.close()
process.exit(0)
