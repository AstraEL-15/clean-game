// Two robots watch everybody who lives somewhere: are they in the same spot on both computers? node tests/robot/folk.mjs <place,place>
import { launch, log, serve, sitDown, wait } from './player.mjs'
const { url } = await serve()
const browser = await launch()
const jobs = Object.fromEntries(['family', 'germaphobe', 'shop', 'floorunder', 'septic', 'slasher'].map((id) => [id, 'done']))
const places = (process.argv[2] ?? 'germaphobe,septic').split(',')
const pockets = { version: 1, at: places[0], story: true, practice: 40, money: 300, told: [['first night', 0]], jobs, day: 9, clock: { at: 200 } }
const [ellie, sam] = await Promise.all(['ellie', 'sam'].map((name, i) => sitDown(browser, url, name, { save: { pockets, look: { look: [i, i, i] } }, wide: 420, tall: 260 })))
const code = await ellie.invite()
await ellie.play()
await wait(4)
await sam.join(code)
await sam.until(() => testing.together.friends.length === 1 && !testing.trip)
for (const place of places) {
  for (const who of [ellie, sam]) if ((await who.do(() => testing.at)) !== place) await who.do((to) => testing.setOff(to), place)
  for (const who of [ellie, sam]) await who.until((to) => testing.at === to && !testing.trip, place)
  await wait(9)
  const where = (who) => who.do(() => Object.fromEntries(testing.pokeables.filter(({ center }) => center).map(({ who, center }) => [who.name, [center.x, center.y, center.z]])))
  const [a, b] = await Promise.all([where(ellie), where(sam)])
  await wait(5)
  const later = await where(ellie)
  const away = (p, q) => Math.hypot(p[0] - q[0], p[2] - q[2])
  const walkers = Object.keys(a).filter((name) => away(a[name], later[name]) > 0.3 || (b[name] && away(a[name], b[name]) > 0.3))
  log(place, Object.keys(a).length, 'folks. Apart:', JSON.stringify(Object.fromEntries(Object.keys(a).filter((name) => b[name] && away(a[name], b[name]) > 0.3).map((name) => [name, Number(away(a[name], b[name]).toFixed(1))]))), 'walking:', walkers.join(', '))
}
log('oops', JSON.stringify([...new Set([...ellie.oops, ...sam.oops])].slice(0, 5)))
await browser.close()
process.exit(0)
