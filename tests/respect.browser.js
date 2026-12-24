// Holy or weirdo, played by a robot: Clean in the mirror, and who's looking at his tools. Import from the console on localhost.
import * as H from './helpers.browser.js'

const T = window.testing
// In front of the big mirror in his room, for a while. wait: frames, so he starts showing off.
export function mirror(wait = 200) {
  H.stand(1.1, -4.35, -Math.PI / 2, -0.05, 2.9)
  H.step(wait)
}
// Pretends everybody likes him this much, right away. It isn't saved.
export function as(side, much) {
  const real = T.session().path
  T.session().path = () => ({ side, much, stage: much > 0.8 ? 3 : much > 0.4 ? 2 : much > 0.03 ? 1 : 0 })
  T.lean.jump()
  return () => (T.session().path = real)
}
// Holds a tool where somebody can see it until something comes of it. Says when they wondered and when they were sure.
export function show(key, glance, frames = 400) {
  H.tap(key)
  const told = {}
  for (let i = 0; i < frames; i++) {
    H.step(1)
    if (glance.open > 0.22) told.wonders ??= +(i / 60).toFixed(1)
    if (glance.open === 1) told.sees ??= +(i / 60).toFixed(1)
  }
  return told
}
// Stands right in front of somebody who can become a friend, far meters away, and looks at them. body: { center, yaw }.
export function facing({ center: c, yaw }, far = 2.6, up = 0.35) {
  const floor = Math.max(0, T.home.plan.ground?.(c.x, c.z, c.y) ?? c.y - 0.9)
  H.stand(c.x + Math.sin(yaw) * far, c.z + Math.cos(yaw) * far, 0, 0, floor)
  H.lookAt(c.x, c.y + up, c.z)
}
// The same, but somewhere near them where there's a floor.
export function near(body, y, far = 1.6, up = 0.5) {
  for (let i = 0; i < 12; i++) {
    const { center: c, yaw } = body
    const a = yaw + ((i + 1) >> 1) * (i % 2 ? 1 : -1) * 0.5
    H.stand(c.x + Math.sin(a) * far, c.z + Math.cos(a) * far, 0, 0, y)
    H.step(8)
    const { x, z, y: now } = T.clean.body
    if (Math.abs(now - y) < 0.1 && Math.hypot(x - c.x, z - c.z) > far * 0.7) return look(body, up), i
  }
  return null
}
export const look = ({ center: c }, up = 0.5) => H.lookAt(c.x, c.y + up, c.z)
