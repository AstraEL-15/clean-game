// An ordinary kitchen sponge, for once without a trophy under it. Not everybody is happy to see her.
import * as THREE from 'three'
import { Mouth } from './cast.js'
import { GooglyEye, Spring, box, group, mesh, toon } from './look.js'

export const ABSORBA = {
  name: 'Absorba', pitch: 262,
  poked: ['Mmh. Very ABSORBING conversation. Go on.', 'Squeeze me and I tell you what they had for DINNER.', "I've soaked up a lot in this kitchen. Mostly SECRETS. Some gravy.", 'Yellow side for plates. Green side for ENEMIES.'],
  wiped: ["You wipe ME? That's like tickling a comedian."], sprayed: ['Ahh. Room service.', 'Keep going. I can hold four of those.'],
  vacuumed: ['You took my crumbs! I was SAVING those!'], dusted: ['Heehee! It gets in the holes!'],
  smelled: ['Who did you bring? Something smells... DELICIOUS.', 'Is that a STAIN back there? Come closer, little one. I only want to talk.'],
}
const plain = { cast: false, receive: false }

export function createSponge() {
  const yellow = toon(0xffd84a, { grain: 0.5, rim: 0.3 })
  const holes = [[-0.1, 0.03], [0.11, 0.02], [-0.06, -0.035], [0.075, -0.045], [0.125, 0.05], [-0.125, -0.01]]
  const pore = new THREE.MeshBasicMaterial({ color: 0xc98a12 })
  const eyes = [-0.045, 0.045].map((x) => {
    const eye = new GooglyEye(0.034, 0xe0a81e)
    eye.position.set(x, 0.03, 0.062)
    return eye
  })
  const mouth = new Mouth(0.055)
  mouth.position.set(0, -0.028, 0.066)
  const body = group(
    mesh(box(0.31, 0.1, 0.12, 0.022, 0.004), yellow),
    mesh(box(0.312, 0.034, 0.122, 0.012, 0.003), toon(0x3fae62, { grain: 0.9 }), [0, 0.063, 0]),
    ...holes.map(([x, y], i) => mesh(new THREE.CircleGeometry(0.008 + (i % 3) * 0.003, 10), pore, [x, y, 0.0615], [0, 0, 0], plain)),
    ...eyes, mouth,
  )
  body.position.y = 0.055
  const root = group(body)
  root.userData.sponge = true // see sidekick.js
  const squash = new Spring(1, 210, 8)
  const center = new THREE.Vector3()
  return {
    root, who: ABSORBA, radius: 0.17, talking: 0,
    get center() { return root.getWorldPosition(center).setY(center.y + 0.06) },
    get top() { return root.getWorldPosition(center).y + 0.2 },
    react({ sound, particles }) {
      squash.speed -= 9
      sound.squeak(3)
      particles.bubbles(this.center, 7, 0.4)
    },
    update(dt, { lookAt }) {
      const tall = squash.update(dt)
      body.scale.set(2 - tall, Math.max(0.3, tall), 2 - tall)
      for (const eye of eyes) eye.update(dt, lookAt)
      mouth.open = this.talking
      mouth.smile = 0.7
      mouth.update(dt)
    },
  }
}
