// Cleaner stole a customer. On a page that was only just loaded: await (await import('/tests/contest.browser.js')).stolen('septic'), wait 9 seconds, play({ K: 'contest' }).
import { jump } from './start.browser.js'

export const stolen = (house, more = {}) => jump({ at: 'town', ...(house === 'slasher' && { jobs: { germaphobe: 'done', floorunder: 'done', septic: 'done', slasher: 'done' } }), rival: { last: 11, did: 'steals', act: { kind: 'steals', house, since: 12 } }, ...more })
const show = () => testing.home.parts.show
const stage = () => show().parts.stage
// Seen from the gate: side, and out into the street. Looks at a spot that's given the same way.
const at = (side, out) => {
  const { x, z, turn } = stage()
  return [x + Math.cos(turn) * side + Math.sin(turn) * out, z - Math.sin(turn) * side + Math.cos(turn) * out]
}
export function stand(side = 0, out = 6.5, [toSide, toOut] = [side, 0], pitch = 0, wait = 30) {
  if (testing.home.riding) M.hopOff()
  const [x, z] = at(side, out)
  const [tx, tz] = at(toSide, toOut)
  H.stand(x, z, Math.atan2(x - tx, z - tz), pitch)
  H.step(wait)
}
// In front of his own painting.
export function ready(wait = 30) {
  if (testing.home.riding) M.hopOff()
  const { x, z, yaw } = stage().stand
  H.stand(x, z, yaw, -0.05)
  H.step(wait)
}
// Wipes until it's this clean. Says how clean it is.
export async function wipe(until = 1, gap = 0.16, pace = 2.2, rounds = 6) {
  const { width, height } = testing.home.places.portrait.size
  const path = []
  for (let y = 0.05, i = 0; y <= height; y += gap, i++) path.push(...(i % 2 ? [[width - 0.04, y], [0.04, y]] : [[0.04, y], [width - 0.04, y]]))
  for (let round = 0; round < rounds && H.cleanliness('portrait') < until; round++) {
    H.tap('Digit1')
    H.step(25)
    ready(5)
    H.lookAt(...testing.home.places.portrait.toWorld(path[0]).toArray())
    H.mouse('mousedown', ...H.middle())
    H.sweep('portrait', path, pace, () => H.cleanliness('portrait') >= until)
    await H.release()
  }
  return H.cleanliness('portrait')
}
export const now = () => ({ state: show().state, t: +show().parts.t.toFixed(2), worse: +show().parts.his.worse.toFixed(2), money: s().money(), act: s().mischief(), hint: document.getElementById('hint')?.innerText, verb: H.verb(), note: text('job'), tasks: text('tasks') })
// Lets it play until it gets there, or gives up.
export function until(state, seconds = 30) {
  for (let i = 0; i < seconds * 10 && show().state !== state; i++) H.step(6)
  return show().state
}
// The whole show with pictures, from the first look to the gate opening. For long().
export async function whole(out = {}) {
  stand(0.4, 7.5)
  snapNow('gate')
  ready(40)
  snapNow('mine')
  out.half = await wipe(0.55)
  ready(30)
  snapNow('half')
  stand(2.2, 3.5, [2.3, 1.2], 0, 50)
  snapNow('his')
  out.whole = await wipe(1)
  stand(-0.6, 5.6, [0.7, 1.2], 0.05, 150)
  snapNow('done')
  out.begs = [until('begs', 20), H.step(60)][0]
  snapNow('begs')
  out.flies = until('flies', 25)
  H.step(30)
  snapNow('boing')
  H.step(45)
  stand(-0.6, 7, [0.7, 1.2], 0.4, 1)
  snapNow('high')
  out.over = until('over', 12)
  stand(0, 4.6, [0, 1], -0.15, 30)
  snapNow('after')
  return Object.assign(out, { now: now() })
}
// Follows him through the air. Only right after until('flies').
export function flight(times = [0.3, 0.8, 1.4, 2.2, 3.2, 4.4, 5.6, 5.8]) {
  const spot = testing.camera.position.clone()
  for (const when of times) {
    while (show().parts.t < when && show().state === 'flies') H.step(2)
    const { cleaner, twinkle } = show().parts
    ;(cleaner.visible ? cleaner : twinkle).getWorldPosition(spot)
    stand(-0.6, 6.5, [0, 1], 0, 0)
    H.lookAt(spot.x, spot.y, spot.z)
    H.step(1)
    snapNow(`${show().state} ${show().parts.t.toFixed(1)}`)
  }
}
