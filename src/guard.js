// Whoever guards the treasure of a house until the house is perfect, and how it gets from there to Clean's pocket.
import * as THREE from 'three'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const POCKET = V(-0.42, -0.3, -0.75) // seen from his eyes

// chest: what it's in, with a lamp for each of the count problems. inside: the treasure. who: what the chest says.
// room, here(): where it is, and where Clean is. closed(lit): what he reads before it opens.
// prize: { name, wear(), says(), hint }. says(): what the treasure has to say about it. onTaken(): what else happens then.
export function createGuard(game, { house, count, chest, inside, who, room, here, closed, prize, onTaken }) {
  const { camera, clean, particles, screen, session, sound } = game
  const treasure = () => session().treasure(house) // 'locked', 'open' or 'taken'
  const solved = () => (session().jobs()[house] === 'done' ? 1 : 0) + session().problems(house).filter((problem) => problem.solved).length
  const guard = Object.defineProperty({ ...who }, 'poked', { enumerable: true, get: () => who[{ locked: 'locked', open: 'offers', taken: 'empty' }[treasure()]] })
  chest.pokeable.who = guard
  const { react } = chest.pokeable
  chest.pokeable.react = (now) => {
    react(now)
    if (treasure() === 'locked') screen.hint(closed(`<b>${solved()} of ${count}</b>`), 7)
  }
  function take() {
    if (!session().claim(house)) return
    clean.reachFor(() => inside.getWorldPosition(V()), 0.5)
    sound.reveal()
    screen.dismissHint()
    chest.release(() => camera.localToWorld(POCKET.clone()), () => {
      sound.fanfare()
      prize.wear()
      screen.award(prize.name, 'You found the')
      clean.cheer()
      const near = camera.localToWorld(V(0, -0.05, -1.1))
      particles.stars(near, 40, 1.2)
      particles.bubbles(near, 26, 1.2)
      prize.says()
      screen.hint(`The <b>${prize.name}</b> is yours! ${prize.hint}`, 14)
    })
    game.save()
    onTaken()
  }

  return {
    guard, treasure, take,
    show() {
      chest.set(treasure() === 'open', treasure() !== 'taken')
      chest.light(solved())
    },
    // Whether he can reach it from here.
    hand(ray) {
      if (!chest.waiting || treasure() !== 'open' || screen.talking || here() !== room) return null
      const spot = inside.getWorldPosition(V())
      const along = spot.clone().sub(ray.origin).dot(ray.direction)
      return along > 0 && along < 2.9 && ray.distanceToPoint(spot) < 0.3 ? { words: `take the ${prize.name}`, run: take } : null
    },
    // mouth: whoever is talking right now. voice: whose voice the treasure has.
    update(mouth, voice) {
      chest.light(solved())
      chest.talking = mouth.speaker === guard ? mouth.open : 0
      chest.chatter = mouth.speaker === voice ? mouth.open : 0
    },
  }
}
