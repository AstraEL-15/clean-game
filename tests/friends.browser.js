// Finding Ms. Germaphobe wherever she is, and talking to her. Import from the console on localhost, once he's at her place.
import { answer, listen, log, lookAt, manners, stand, step, tap, verb } from './helpers.browser.js'
const T = window.testing
const her = () => T.home.parts.her

// Runs until something is true, or for that many frames.
export function until(done, most = 1800) {
  for (let i = 0; i < most && !done(); i++) step(1)
  return done()
}
// Walks up to her. Says what E would do there.
export function near(far = 1.6) {
  const { plan } = T.home
  for (let n = 0; n < 60; n++) {
    const at = her().center
    const y = at.y > 2 ? 3.1 : 0
    for (let a = 0; a < 6.28; a += 0.4) {
      const [x, z] = [at.x + Math.cos(a) * far, at.z + Math.sin(a) * far]
      if (plan.roomAt(x, z, y) !== plan.roomAt(at.x, at.z, y) || T.home.blocks(y).some((b) => x > b.minX - 0.25 && x < b.maxX + 0.25 && z > b.minZ - 0.25 && z < b.maxZ + 0.25)) continue
      stand(x, z, 0, 0, y)
      const now = her().center
      lookAt(now.x, now.y + 0.1, now.z)
      step(2)
      if (verb().includes('talk')) return verb()
    }
    step(60)
  }
  return 'never found her'
}
// A whole chat. how: what manners to have. Says what everybody said, and what changed.
export function chat(how = {}) {
  Object.assign(manners, { kind: true, way: 1 }, how)
  manners.said = []
  const s = T.session()
  const before = { money: s.money(), friend: s.friend('germaphobe') }
  const found = near()
  const from = log.length
  tap('KeyE')
  const seconds = listen()
  return {
    found, seconds, clean: manners.said, said: log.slice(from).filter((line) => line.includes(' says: ')).map((line) => line.replace(/^[\d.]+ /, '')),
    before, after: { money: s.money(), friend: s.friend('germaphobe') }, pocket: s.pocket(), hint: document.getElementById('hint').innerText,
  }
}
export { answer }
// Plays the day she and Clean become best friends, up to a certain moment. pick: which kind of five.
export function best(stage, pick = 1, frames = 0) {
  const five = T.home.parts.highFive
  if (!five.stage) {
    near(1.9)
    for (let i = 0; i < 3 && five.stage !== 'dares'; i++) {
      if (!T.screen.talking) tap('KeyE')
      until(() => T.screen.asking || five.stage === 'dares')
      if (five.stage !== 'dares') tap('Digit2')
    }
  }
  if (five.stage === 'dares' && stage !== 'dares') {
    until(() => T.screen.asking)
    tap(`Digit${pick}`)
  }
  until(() => five.stage === stage)
  step(frames)
  return five.stage
}
