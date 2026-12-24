// When a hop counts. Nobody presses a key at exactly the right moment, so a bit early or a bit late is fine too. No graphics.

const EARLY = 0.14 // seconds before he lands
const LATE = 0.1 // and after he ran over an edge

export function createHops() {
  let wanted = 0 // seconds until a press is forgotten
  let over = Infinity // seconds since the floor ran out under him, or since forever if he left it himself
  return {
    // He'd like to, but there's nothing to push off from.
    press: () => (wanted = EARLY),
    // He's in the air because he wants to be.
    left() {
      wanted = 0
      over = Infinity
    },
    // Whether he only just ran over an edge.
    get late() { return over <= LATE },
    // Time goes by. Says whether he should push off right now.
    step(dt, grounded) {
      over = grounded ? 0 : over + dt
      const now = grounded && wanted > 0
      wanted = Math.max(0, wanted - dt)
      if (now) wanted = 0
      return now
    },
  }
}
