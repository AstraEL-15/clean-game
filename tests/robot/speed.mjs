// What every place costs: things drawn, triangles, and milliseconds per frame. Run it with nothing else going on. node tests/robot/speed.mjs [places] [root of another version]
import { launch, serve, sitDown } from './player.mjs'
const places = (process.argv[2] ?? 'town,room,family,germaphobe,shop,floorunder,aquarium,septic,slasher,treehouse').split(',')
const { url } = await serve(process.argv[3])
const browser = await launch()
const jobs = Object.fromEntries(['family', 'germaphobe', 'shop', 'floorunder', 'septic', 'slasher'].map((id) => [id, 'done']))
console.log('| Place | Drawn | Triangles | ms per frame |\n|---|---|---|---|')
for (const place of places) {
  const pockets = { version: 1, at: place, story: true, practice: 40, money: 300, told: [['first night', 0], ['met Smidge', 0]], jobs, day: 9, clock: { at: 200 } }
  const sam = await sitDown(browser, url, place, { save: { pockets }, wide: 1280, tall: 720 })
  await sam.play()
  await sam.page.waitForTimeout(1200)
  const { drawn, triangles, middle } = await sam.do(() => {
    const { renderer, scene, camera, clean } = testing
    const gl = renderer.getContext()
    const pixel = new Uint8Array(4)
    const picture = () => { renderer.render(typeof scene === 'function' ? scene() : scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel) } // waits until it's really drawn
    // All the way around, or it would depend on what he happens to look at.
    const [times, counts] = [[], []]
    const { yaw } = clean.look
    for (let i = 0; i < 24; i++) {
      camera.rotation.set(0, yaw + (i / 24) * Math.PI * 2, 0, 'YXZ')
      camera.updateMatrixWorld()
      picture()
      const from = performance.now()
      for (let k = 0; k < 4; k++) picture()
      times.push((performance.now() - from) / 4)
      counts.push([renderer.info.render.calls, renderer.info.render.triangles])
    }
    const middleOf = (list) => list.sort((a, b) => a - b)[list.length >> 1]
    return { drawn: middleOf(counts.map(([calls]) => calls)), triangles: middleOf(counts.map(([, all]) => all)), middle: middleOf(times) }
  })
  console.log(`| ${place} | ${drawn} | ${triangles.toLocaleString('en')} | ${middle.toFixed(2)} |${sam.oops.length ? ` ${sam.oops[0].slice(0, 200)}` : ''}`)
  await sam.page.context().close()
}
await browser.close()
process.exit(0)
