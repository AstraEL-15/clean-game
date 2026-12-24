// When Clean has to sneeze. It's rare, unless there are feathers. No graphics.

const RARE = [200, 420] // seconds of play between two of them
const FEATHERY = 4 // how much quicker it comes with feathers around
const BREAK = 25 // seconds until a nose can be tickled again

export function createSneezes({ random = Math.random } = {}) {
  const between = ([low, high]) => low + random() * (high - low)
  let left = between(RARE)
  let sore = 0
  const sneezes = () => {
    left = between(RARE)
    sore = BREAK
    return true
  }
  return {
    // Time goes by. may: whether this is a good moment. feathers: whether anything tickles. Says whether he has to sneeze now.
    pass(dt, { may, feathers = false }) {
      left -= dt * (feathers ? FEATHERY : 1)
      sore = Math.max(0, sore - dt)
      if (left > 0 || !may) return false
      return sneezes()
    },
    // He holds a feather under his own nose. Says whether that does it.
    tickle: () => sore === 0 && sneezes(),
  }
}

// Everybody in the way of a sneeze, the nearest one first. crowd: things with a center. from: his nose. way: where it points, one meter long. reach: meters. wide: radians to either side.
// Only looks: a center can be the very spot somebody stands on.
export function inTheWayOf(crowd, { from, way, reach, wide }) {
  const told = crowd.map((one) => {
    const [x, y, z] = [one.center.x - from.x, one.center.y - from.y, one.center.z - from.z]
    const far = Math.hypot(x, y, z)
    return { one, far, ahead: far ? (x * way.x + y * way.y + z * way.z) / far : 1 }
  })
  return told.filter(({ far, ahead }) => far < reach && ahead > Math.cos(wide)).sort((a, b) => a.far - b.far).map(({ one }) => one)
}
