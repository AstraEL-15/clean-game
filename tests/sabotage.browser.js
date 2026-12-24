// Cleaner's morning after. In the console on localhost, on a page that was only just loaded: await (await import('/tests/sabotage.browser.js')).morning('septic'), wait 9 seconds, play({ S: 'sabotage' }).
import { jump } from './start.browser.js'

export const morning = (house, more = {}) => jump({ at: 'town', ...(house === 'slasher' && { jobs: { germaphobe: 'done', floorunder: 'done', septic: 'done', slasher: 'done' } }), rival: { last: 11, act: { kind: 'dirties', house, since: 12, soaped: false, tidy: false } }, ...more })
const bush = () => testing.home.parts.bush
// In front of the car. along: toward its nose. out: away from it, on the sidewalk.
export function stand(along = 0.5, out = 4.2, pitch = -0.08) {
  const { x, z, turn } = bush().plan.car
  const [dx, dz] = [Math.cos(turn), -Math.sin(turn)]
  const [px, pz] = [x + dx * along - dz * out, z + dz * along + dx * out]
  H.stand(px, pz, Math.atan2(px - x, pz - z), pitch)
  H.step(20)
}
// On one of his prints, looking at a later one.
export function follow(i, j, pitch = -0.25) {
  const { prints } = bush().plan
  H.stand(prints[i].x, prints[i].z, Math.atan2(prints[i].x - prints[j].x, prints[i].z - prints[j].z), pitch)
  H.step(20)
}
// One bar of soap, and the time it takes to get there.
export function soap(wait = 40) {
  const verb = H.verb()
  H.tap('KeyE')
  H.step(wait)
  return [verb, bush().hits, bush().state]
}
// Cleans whatever he did. code: the key of the tool. from: [x, z, yaw, pitch], one or more places to do it from.
export async function tidy(id, code, from, gap = 0.3, pace = 2.2, rounds = 5) {
  const { width, height } = testing.home.places[id].size
  const path = []
  for (let y = 0.08, i = 0; y <= height; y += gap, i++) path.push(...(i % 2 ? [[width - 0.06, y], [0.06, y]] : [[0.06, y], [width - 0.06, y]]))
  for (let round = 0; round < rounds && H.cleanliness(id) < 1; round++) for (const spot of from) {
    H.tap(code)
    H.step(25)
    H.stand(...spot)
    H.lookAt(...testing.home.places[id].toWorld(path[0]).toArray())
    H.mouse('mousedown', ...H.middle())
    H.sweep(id, path, pace, () => H.cleanliness(id) >= 1)
    await H.release()
  }
  return H.cleanliness(id)
}
// The whole morning in one house. Only for right after morning(house) and play().
export async function visit(house) {
  if (testing.home.riding) M.hopOff()
  M.poseAt(house)
  await M.goIn(house)
  if (testing.at === 'town') { // she got in the way
    M.hopOff()
    M.poseAt(house)
    await M.goIn(house)
  }
  H.step(100)
  return { at: testing.at, job: document.getElementById('job').innerText, tasks: document.getElementById('tasks').innerText, note: document.getElementById('note').innerText, hint: document.getElementById('hint').innerText, said: H.log.at(-1) }
}
