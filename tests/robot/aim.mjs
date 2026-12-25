// Checks what's in front of the crosshair, in a small room of its own. The checks are in tests/aim.browser.js. node tests/robot/aim.mjs
import { launch, serve, sitDown } from './player.mjs'
const { url } = await serve()
const browser = await launch()
const sam = await sitDown(browser, url, 'sam', { wide: 420, tall: 260 })
const all = await sam.do(async () => (await import('/tests/aim.browser.js')).check())
for (const { words, wrong } of all) console.log(wrong ? 'WRONG' : 'fine ', words, wrong ?? '')
await browser.close()
process.exit(all.some(({ wrong }) => wrong) || sam.oops.length ? 1 : 0)
