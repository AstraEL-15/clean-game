// Robots that bump into people in town. Only works while Clean is out there. See the other .browser.js files.
import * as H from './helpers.browser.js'
import { FILLERS } from '/src/townmap.js'

const { testing } = window
const people = () => testing.home.parts.people
const everywhere = { family: true, shop: true }

// Puts one of the scenes somewhere: at { x, z, turn }, or wherever the last one was.
export function cast(id, at = people().now?.at ?? { x: 14, z: -20.6, turn: Math.PI }) {
  const session = testing.session()
  for (let i = 0; i < 3000 && session.meeting()?.id !== id; i++) session.outing({ knows: everywhere, place: () => at })
  people().put()
  return people().now
}
// Stands in front of whoever it is.
export function face(far = 2.6, aside = 0, up = 0) {
  const { place } = people().here
  const { center } = people().pokeable
  const [s, c] = [Math.sin(place.rotation.y), Math.cos(place.rotation.y)]
  const [x, z] = [place.position.x + s * far + c * aside, place.position.z + c * far - s * aside]
  const yaw = Math.atan2(-(place.position.x - x), -(place.position.z - z))
  H.stand(x, z, yaw, 0, testing.home.plan.ground(x, z))
  H.step(2)
  H.lookAt(center.x, center.y + up, center.z)
  H.step(2)
}
// Walks up, says hi, and hears everything out. Says what it was good for.
export function hi() {
  const session = testing.session()
  const before = { money: session.money(), pocket: session.pocket() }
  const { center } = people().pokeable
  face(2.4)
  H.lookAt(center.x, center.y, center.z)
  H.step(2)
  const verb = H.verb()
  H.tap('KeyE')
  let steps = 0
  while ((testing.screen.talking || !session.meeting()?.had) && steps++ < 9000) H.step(1)
  H.step(150)
  const now = session.meeting()
  return { verb, seconds: Math.round(steps / 60), id: now.id, kind: now.kind, earned: session.money() - before.money, pocket: session.pocket(), errand: session.errand(), had: now.had }
}
// Brings the parcel where it has to go.
export function bring() {
  const session = testing.session()
  const { to } = session.errand()
  const { x, z, y, turn } = FILLERS.find(({ who }) => who === to)
  const [ax, az] = [x + Math.sin(turn) * 1.5, z + Math.cos(turn) * 1.5]
  const before = session.money()
  H.stand(ax, az, turn, 0, testing.home.plan.ground(ax, az))
  H.step(3)
  H.lookAt(x, y + 1.2, z)
  H.step(3)
  const verb = H.verb()
  H.tap('KeyE')
  let steps = 0
  do H.step(1)
  while (testing.screen.talking && steps++ < 3000)
  H.step(150)
  return { to, verb, earned: session.money() - before, errand: session.errand() }
}
