// Two robots in one house: one of them starts every kind of trouble, and the other one ends it. node tests/robot/scenes.mjs <house> <place> [folder for pictures]
import { launch, serve, sitDown } from './player.mjs'
const [house, place, pictures] = process.argv.slice(2)
const start = Date.now()
const log = (...a) => console.log(((Date.now() - start) / 1000).toFixed(1) + 's', house, ...a)
const wait = (seconds) => new Promise((go) => setTimeout(go, seconds * 1000))
const { url } = await serve()
const browser = await launch()
const jobs = Object.fromEntries(['family', 'germaphobe', 'floorunder', 'septic', 'slasher'].map((id) => [id, 'done']))
const pockets = { version: 1, at: place, story: true, practice: 30, money: 100, told: [], jobs, day: 5, clock: { at: 200 } }
const [ellie, sam] = await Promise.all(['ellie', 'sam'].map((name, i) => sitDown(browser, url, name, { save: { pockets: i ? { ...pockets, at: 'room', jobs: {} } : pockets, room: {}, look: { look: [i * 4, i, i * 5] } }, wide: 760, tall: 470 })))
const code = await ellie.invite()
await ellie.play()
await sam.join(code)
await sam.until(() => testing.together.friends.length === 1 && !testing.trip)
log('both in', await sam.do(() => testing.at))
const problems = await ellie.do((id) => testing.session().problems(id).map((each) => ({ id: each.id, tasks: each.tasks, emergency: testing.session().emergency(each.id) })), house)
for (const { id, tasks, emergency } of problems) {
  if (emergency) {
    const began = await ellie.do((which) => testing.session().begin(which), id)
    await wait(1.2)
    const there = await sam.do((which) => testing.session().emergency(which), id)
    log(id, 'began', began, 'at sam\'s', JSON.stringify(there))
    if (pictures) await sam.shot(`${pictures}/${id}.png`)
    await sam.do(() => testing.session().soothe(5))
    await wait(0.8)
    log(id, 'over at ellie\'s', await ellie.do((which) => testing.session().emergency(which).over, id))
  }
  // Whatever is left to wipe, one half each.
  for (const [who, half] of [[ellie, 0], [sam, 1]]) await who.do(([list, odd]) => {
    const { session } = testing
    const tools = { dust: 'rag', crumbs: 'vacuum', cobwebs: 'duster', grime: 'washer', fog: 'rag' }
    list.forEach((id, i) => { if (i % 2 === odd && session().has(id)) session().happened('robot', ['finish', id]) })
  }, [tasks, half])
  await wait(1)
  log(id, 'left', JSON.stringify(await Promise.all([ellie, sam].map((who) => who.do((list) => list.filter((task) => testing.session().cleanliness(task) < 1), tasks)))))
}
log('perfect', await Promise.all([ellie, sam].map((who) => who.do((id) => testing.session().perfect(id), house))), 'money', await Promise.all([ellie, sam].map((who) => who.do(() => testing.session().money()))))
if (pictures) await Promise.all([ellie.shot(`${pictures}/${house}-ellie.png`), sam.shot(`${pictures}/${house}-sam.png`)])
log('oops', JSON.stringify([...new Set([...ellie.oops, ...sam.oops])].slice(0, 5)))
await browser.close()
process.exit(0)
