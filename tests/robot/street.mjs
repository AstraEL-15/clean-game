// Pictures of the first street, always from the same spots, by day and at night. node tests/robot/street.mjs <folder> [name]
import { mkdirSync } from 'node:fs'
import { launch, serve, sitDown } from './player.mjs'
const [, , folder, name = 'now'] = process.argv
mkdirSync(folder, { recursive: true })
const VIEWS = { // where he stands, and where he looks: [x, z], [x, z, how far up]
  'along the street': [[-46, -26.4], [-20, -29, 13.5]], 'your home': [[-24.5, -24.4], [-27.5, -36, 14.6]], 'the neighbors': [[2.5, -24.6], [-4.5, -36, 14]],
  'her house': [[25.5, -21.6], [20, -36, 13.4]], 'looking back': [[36, -21.6], [4, -31, 13]], 'the wall': [[-39, -24.4], [-40, -46, 17]],
}
const { url } = await serve()
const browser = await launch()
const jobs = Object.fromEntries(['family', 'germaphobe'].map((id) => [id, 'done']))
await Promise.all([['day', 280], ['night', 1150]].map(async ([when, at]) => {
  const pockets = { version: 1, at: 'town', story: true, practice: 40, money: 300, told: [['first night', 0]], jobs, day: 9, clock: { at } }
  const sam = await sitDown(browser, url, when, { save: { pockets }, wide: 1280, tall: 720 })
  await sam.play()
  await sam.page.mouse.move(640, 360)
  await sam.page.addStyleTag({ content: 'body > *:not(canvas) { opacity: 0 !important; }' })
  await sam.page.waitForTimeout(1500)
  for (const [view, [from, to]] of Object.entries(VIEWS)) {
    await sam.do(([[x, z], [tx, tz, up]]) => {
      const { body, look } = testing.clean
      Object.assign(body, { x, z, y: 20 })
      look.yaw = Math.atan2(-(tx - x), -(tz - z))
      window.up = up
    }, [from, to])
    await sam.page.waitForTimeout(900)
    await sam.do(([[x, z], [tx, tz, up]]) => { testing.clean.look.pitch = Math.atan2(up - testing.camera.position.y, Math.hypot(tx - x, tz - z)) }, [from, to])
    await sam.page.waitForTimeout(350)
    await sam.shot(`${folder}/${view} - ${when} - ${name}.png`)
  }
  if (sam.oops.length) console.log(when, [...new Set(sam.oops)].slice(0, 4).join('\n').slice(0, 900))
}))
console.log('pictures of', Object.keys(VIEWS).length, 'spots, by day and at night')
await browser.close()
process.exit(0)
