// Turns furniture into somebody: googly eyes, a mouth that talks, and a wobble when you touch it.
import * as THREE from 'three'
import { moving } from './melt.js'
import { GooglyEye, Spring, clamp, mesh } from './look.js'

// spots: [x, y, z, tilt] for each eye.
export const eyes = (size, lid, spots, options) => spots.map(([x, y, z, tilt = 0]) => {
  const eye = new GooglyEye(size, lid, options)
  eye.position.set(x, y, z)
  eye.rotation.x = tilt
  return eye
})
// A round mouth that opens up and down.
export const mouth = (size, [x, y, z], color = 0x5a1238, wide = 1.4) =>
  moving(mesh(new THREE.SphereGeometry(size, 20, 14).scale(wide, 1, 0.35), new THREE.MeshBasicMaterial({ color }), [x, y, z], [0, 0, 0], { cast: false }))

// Everyone in one room. move in with add(); the room asks for the rest every frame.
export function createHousehold(root) {
  const folks = []
  const pokeables = []
  const nooks = []
  return {
    pokeables,
    nooks,
    // who: their lines. body: what wobbles. center, radius: where you can touch them.
    // look: their eyes. say: their mouths. onPoke(world) and onUpdate(dt, t, world, talking) are for anything special.
    // hides: { id, words, center, radius, from, open, restless } if there's money in there.
    add({ who, body, center, radius, look = [], say = [], bounce = 200, onPoke, onUpdate, hides, ...more }) {
      const squash = new Spring(1, bounce, 8)
      const size = body.scale.clone()
      const folk = { who, talking: 0 }
      root.add(body)
      pokeables.push({
        ...more, who, center, radius,
        react(world) {
          squash.speed = -3
          look.forEach((eye) => eye.kick(5 - Math.random() * 10, 7))
          onPoke ? onPoke(world) : world.sound.pop()
        },
      })
      if (hides) nooks.push({ restless() {}, ...hides, who })
      folk.shake = (hard) => {
        squash.speed -= hard
        look.forEach((eye) => eye.kick(0, hard * 2.4))
      }
      folk.update = (dt, t, world) => {
        const tall = clamp(squash.update(dt), 0.7, 1.3)
        const fat = 1 + (1 - tall) * 0.4
        body.scale.set(size.x * fat, size.y * tall, size.z * fat)
        say.forEach((each) => (each.scale.y = 0.28 + folk.talking * 0.95))
        look.forEach((eye) => eye.update(dt, world.lookAt))
        onUpdate?.(dt, t, world, folk.talking)
      }
      folks.push(folk)
      return folk
    },
    // Everybody jumps at once. hard: how much.
    shake: (hard) => folks.forEach((folk) => folk.shake(hard)),
    talk: (speaker, open) => folks.forEach((folk) => (folk.talking = folk.who.name === speaker?.name ? open : 0)),
    update: (dt, t, world) => folks.forEach((folk) => folk.update(dt, t, world)),
  }
}
