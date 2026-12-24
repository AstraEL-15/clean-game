// Two robots walk through every place in the game, in opposite directions, and count whatever breaks. node tests/robot/tour.mjs
import assert from 'node:assert/strict'
import { launch, serve, sitDown } from './player.mjs'
const start = Date.now()
const log = (...a) => console.log(((Date.now() - start) / 1000).toFixed(1) + 's', ...a)
const { url } = await serve()
const browser = await launch()
const jobs = Object.fromEntries(['family', 'germaphobe', 'shop', 'floorunder', 'septic', 'slasher'].map((id) => [id, 'done']))
const pockets = { version: 1, at: 'family', story: true, practice: 40, money: 300, told: [['first night', 0]], jobs, day: 9, clock: { at: 200 } }
const [ellie, sam] = await Promise.all(['ellie', 'sam'].map((name, i) => sitDown(browser, url, name, { save: { pockets, look: { look: [i, i, i] } }, wide: 420, tall: 260 })))
const code = await ellie.invite()
await ellie.play()
await sam.join(code)
await sam.until(() => testing.together.friends.length === 1 && !testing.trip)
const places = (process.argv[2] ?? 'town,germaphobe,shop,floorunder,aquarium,septic,slasher,treehouse,room,family').split(',')
const go = async (who, list) => {
  for (const place of list) {
    await who.do((to) => testing.setOff(to), place)
    await who.until((to) => testing.at === to && !testing.trip, place, 9000).catch(async () => log(who.name, 'never got to', place, JSON.stringify(await who.do(() => ({ at: testing.at, trip: testing.trip, on: testing.together.on, arrival: Boolean(testing.together.crew()?.arrival()), friends: testing.together.friends.map(({ place, wobbly }) => [place, wobbly]) })))))
    await new Promise((on) => setTimeout(on, 500))
  }
}
await Promise.all([go(ellie, places), go(sam, [...places].reverse().slice(1).concat(places.at(-1)))])
await new Promise((on) => setTimeout(on, 1500))
const [a, b] = await Promise.all([ellie, sam].map((who) => who.do(() => ({ at: testing.at, here: testing.together.here.length, money: testing.session().money(), day: testing.session().day(), clock: Math.round(testing.session().clock().at) }))))
log(JSON.stringify([a, b]))
assert.deepEqual([a.at, a.here, a.money, a.day], [b.at, b.here, b.money, b.day])
assert.ok(Math.abs(a.clock - b.clock) <= 2, 'the same time of day')
log('oops', JSON.stringify([...new Set([...ellie.oops, ...sam.oops])].slice(0, 5)))
await browser.close()
process.exit(0)
