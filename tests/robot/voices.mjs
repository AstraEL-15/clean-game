// Three robots talk to each other. Their microphones play a steady tone, so it can be measured how loud each one arrives. node tests/robot/voices.mjs [folder for pictures]
import assert from 'node:assert/strict'
import { launch, serve, sitDown } from './player.mjs'
const start = Date.now()
const log = (...a) => console.log(((Date.now() - start) / 1000).toFixed(1) + 's', ...a)
const wait = (seconds) => new Promise((go) => setTimeout(go, seconds * 1000))
// Whoever is asked for a microphone gives a tone. window.refuses: says no.
const tone = () => {
  window.asked = 0
  const give = async () => {
    window.asked++
    if (window.refuses) throw new DOMException('no', 'NotAllowedError')
    const audio = new AudioContext()
    const [wave, gain, out] = [audio.createOscillator(), audio.createGain(), audio.createMediaStreamDestination()]
    wave.frequency.value = 330
    gain.gain.value = 0.35
    wave.connect(gain).connect(out)
    wave.start()
    return out.stream
  }
  if (!navigator.mediaDevices) Object.defineProperty(navigator, 'mediaDevices', { value: {} })
  navigator.mediaDevices.getUserMedia = give
}
const { url } = await serve()
const browser = await launch()
const jobs = Object.fromEntries(['family', 'germaphobe', 'floorunder', 'septic', 'slasher'].map((id) => [id, 'done']))
const pockets = { version: 1, at: 'germaphobe', story: true, practice: 40, money: 300, told: [['first night', 0]], jobs, day: 9, clock: { at: 200 } }
const all = await Promise.all(['ellie', 'sam', 'kim'].map((name, i) => sitDown(browser, url, name, { save: { pockets, look: { look: [i * 2, 1 + i, i * 3] } }, wide: 700, tall: 440, before: tone })))
const [ellie, sam, kim] = all
const code = await ellie.invite()
await ellie.play()
for (const guest of [sam, kim]) await guest.join(code)
for (const guest of [sam, kim]) await guest.until(() => testing.together.friends.length === 2 && !testing.trip)
await wait(1)
assert.deepEqual(await Promise.all(all.map((who) => who.do(() => window.asked))), [0, 0, 0], 'nobody\'s microphone opens by itself')
await kim.do(() => { window.refuses = true })
for (const who of all) await who.page.keyboard.press('KeyM')
await wait(3)
log('microphones:', await Promise.all(all.map((who) => who.do(() => testing.together.mic.state()))), '| Kim sees:', await kim.page.textContent('#mic'))
const stand = (who, x, z, tx, tz) => who.do(([x, z, tx, tz]) => { const { body, look } = testing.clean; body.x = x; body.z = z; look.yaw = Math.atan2(-(tx - x), -(tz - z)); look.pitch = 0 }, [x, z, tx, tz])
const nameOf = { sam: await sam.do(() => testing.together.crew().id), ellie: await ellie.do(() => testing.together.crew().id) }
// How loud somebody arrives, as an average over a second.
const loud = async (at, from) => at.do(async (id) => { let sum = 0; for (let i = 0; i < 20; i++) { sum += testing.together.voices.arrives(id) ?? 0; await new Promise((go) => setTimeout(go, 50)) } return Number((sum / 20).toFixed(4)) }, nameOf[from])
const [far, near] = [[-2.3, 1.9], [0.2, 0]]
await stand(ellie, ...near, 1.2, 0)
await stand(kim, 0.2, 1.3, 1.2, 0)
await stand(sam, 1.4, 0, 0.2, 0)
await wait(1.2)
const next = [await loud(ellie, 'sam'), await loud(kim, 'sam')]
log('Sam right next to them, at Ellie\'s and at Kim\'s:', next)
if (process.argv[2]) await ellie.shot(`${process.argv[2]}/talking.png`)
log('his mouth:', await ellie.do((id) => testing.together.voices.level(id).toFixed(2), nameOf.sam))
await stand(ellie, ...far, 2, -2)
await stand(sam, 2.1, -1.9, -2, 2)
await wait(1.2)
const across = await loud(ellie, 'sam')
await stand(sam, 1.2, 6.6, 1.2, 3)
await stand(ellie, 1.2, 1.9, 1.2, 6)
await wait(1.2)
const wall = await loud(ellie, 'sam')
log('across the room:', across, '| behind a wall:', wall)
await sam.page.keyboard.press('KeyM')
await wait(0.8)
await stand(ellie, 1.2, 5.8, 1.2, 6.6)
await wait(0.8)
const muted = await loud(ellie, 'sam')
await sam.page.keyboard.press('KeyM')
await wait(0.8)
const back = await loud(ellie, 'sam')
log('muted:', muted, '| and back:', back)
await sam.do(() => testing.setOff('town'))
await sam.until(() => testing.at === 'town' && !testing.trip)
await wait(1)
const away = await loud(ellie, 'sam')
log('in another place:', away)
assert.ok(next[0] > 0.1 && next[1] > 0.1, 'also passed on to somebody he has no line to')
assert.ok(across < next[0] * 0.75 && across > 0.02)
assert.ok(wall < across * 0.8 && wall > 0.002)
assert.ok(muted < 0.002 && back > 0.1 && away < 0.001)
// Holding the key, instead of pressing it.
await ellie.page.keyboard.press('Escape')
await ellie.page.check('#hold')
await ellie.page.click('#go')
await wait(0.5)
const before = await ellie.do(() => testing.together.mic.open())
await ellie.page.keyboard.down('KeyM')
const during = await ellie.do(() => testing.together.mic.open())
await ellie.page.keyboard.up('KeyM')
log('holding:', before, during, await ellie.do(() => testing.together.mic.open()))
log('oops', JSON.stringify([...new Set(all.flatMap(({ oops }) => oops))].slice(0, 5)))
await browser.close()
process.exit(0)
