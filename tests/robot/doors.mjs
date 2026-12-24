// A robot opens the door of every place there is, and says which ones don't open. node tests/robot/doors.mjs [root of another version]
import { launch, serve, sitDown } from './player.mjs'
const places = ['room', 'family', 'germaphobe', 'floorunder', 'aquarium', 'treehouse', 'town', 'shop', 'slasher', 'septic']
const { url } = await serve(process.argv[2])
const browser = await launch()
const jobs = Object.fromEntries(['family', 'germaphobe', 'shop', 'floorunder', 'septic', 'slasher'].map((id) => [id, 'done']))
let bad = 0
for (let i = 0; i < places.length; i += 4) {
  await Promise.all(places.slice(i, i + 4).map(async (place) => {
    const pockets = { version: 1, at: place, story: true, practice: 40, money: 300, told: [['first night', 0], ['met Smidge', 0]], jobs, day: 9, clock: { at: 200 } }
    try {
      const sam = await sitDown(browser, url, place, { save: { pockets }, wide: 500, tall: 320 })
      await sam.play()
      await sam.page.waitForTimeout(1500)
      const at = await sam.do(() => testing.at)
      const fine = at === place && !sam.oops.length
      if (!fine) bad++
      console.log(fine ? 'opens ' : 'BROKEN', place, fine ? '' : JSON.stringify([at, ...new Set(sam.oops)]).slice(0, 400))
      await sam.page.close()
    } catch {
      bad++
      console.log('BROKEN', place)
    }
  }))
}
console.log(bad ? `${bad} places are broken` : 'every place opens')
await browser.close()
process.exit(bad ? 1 : 0)
