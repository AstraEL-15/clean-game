// Somebody's daily life at home: what they do, where, in which order, and what they do about visitors. No graphics.

const PACE = 1.15 // meters per second
const ON_STAIRS = 0.8
const NOTICES = 2.3 // meters
const CHATS_FOR = 6 // seconds
const AGAIN_AFTER = 45 // seconds before the same visitor is news again
const PERSONAL_SPACE = 1 // meters between her middle and his. Any closer and she rolls aside.
const ARMS_LENGTH = 0.86 // the same, for somebody who's wiping her
const SHOVED = 5 // meters per second, at most
const UP = 4.5 // how fast she floats up when there's nowhere to go
const DOWN = 1.3
const CEILING = 1.38 // meters: high enough to walk under, low enough for a room
const FINISHING = 3 // seconds she needs to put everything away
const ROOMY = 0.6 // meters around her that make a good place to stop

const turnTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z)

// habits: [{ id, at: [x, z], floor, turn, lasts: [from, to] }]. turn: which way she looks. lasts: in seconds.
// random: gives numbers from 0 to 1. paths: from createPaths().
export function createLife(house, { habits, random, paths }) {
  const all = habits.map((habit) => ({ lasts: [12, 20], floor: 0, turn: 0, ...habit, x: habit.at[0], z: habit.at[1], y: habit.floor ?? 0 }))
  const between = ([low, high]) => low + random() * (high - low)
  let bag = []
  // Everything once, in a new order every time around. taken: what somebody else is busy with.
  function pick(last, taken) {
    if (!bag.length) {
      bag = [...all]
      for (let i = bag.length - 1; i > 0; i--) {
        const other = Math.floor(random() * (i + 1))
        ;[bag[i], bag[other]] = [bag[other], bag[i]]
      }
      if (bag.at(-1) === last) bag.unshift(bag.pop())
    }
    const free = bag.findLastIndex(({ id }) => !taken.includes(id))
    if (free >= 0) return bag.splice(free, 1)[0]
    bag = [] // nothing left in it for her, so she starts over
    return pick(last, taken)
  }
  const find = (id) => all.find((habit) => habit.id === id)

  const at = { x: 0, y: 0, z: 0 }
  let doing = all[0]
  let arrived = true
  let left = 0 // seconds until she's done with it
  let spent = 0 // seconds she has been at it
  let chat = 0 // seconds she still stops for him
  let again = 0 // seconds until she'd stop for him again
  let lift = 0
  let yaw = doing.turn
  let moving = 0 // how fast she's going, for whoever draws her

  function settle(id) {
    doing = find(id)
    Object.assign(at, { x: doing.x, y: doing.y, z: doing.z })
    arrived = true
    left = between(doing.lasts)
    chat = lift = spent = 0
    yaw = doing.turn
  }
  settle(all[0].id)

  const onStairs = () => Math.abs(at.y - (house.rooms[house.roomAt(at.x, at.z, at.y)]?.floor ?? 0)) > 0.05
  // Somewhere she'd be in the way isn't a place to stop for a chat.
  const roomy = () => !onStairs() && (paths.near(at)?.room ?? 0) >= ROOMY
  const canStand = (x, z) => {
    const spot = paths.near({ x, y: at.y, z })
    return Boolean(spot) && Math.hypot(spot.x - x, spot.z - z) < 0.15
  }
  function put(x, z) {
    at.x = x
    at.z = z
    at.y = house.ground(x, z, at.y)
  }

  // Makes way for him, whatever she's doing. Says whether that worked without leaving the ground.
  function makeWay(visitor, dt, space) {
    const [dx, dz] = [at.x - visitor.x, at.z - visitor.z]
    const away = Math.hypot(dx, dz)
    if (away >= space || Math.abs(visitor.y - at.y) > 1.2) return true
    if (lift > 0.7) return false // already over his head, and staying there until she's past
    const push = Math.min(space - away, SHOVED * dt)
    const [ux, uz] = away > 0.01 ? [dx / away, dz / away] : [1, 0]
    // Straight back if she can, or along whatever is behind her.
    for (const [x, z] of [[ux, uz], [Math.sign(ux), 0], [0, Math.sign(uz)]]) {
      if (x * ux + z * uz < 0.3 || !canStand(at.x + x * push, at.z + z * push)) continue
      put(at.x + x * push, at.z + z * push)
      return Math.hypot(at.x - visitor.x, at.z - visitor.z) > space - 0.2
    }
    return false
  }
  // One step on the way there. Says whether she has arrived.
  function go(dt, visitor) {
    if (Math.hypot(doing.x - at.x, doing.z - at.z) < 0.02) return true
    const to = paths.ahead(at, doing)
    if (!to) return settle(doing.id), true // lost, somehow. Nobody has to know.
    const far = Math.hypot(to.x - at.x, to.z - at.z)
    const step = Math.min(far, (onStairs() ? ON_STAIRS : PACE) * dt)
    if (far > 0.001) {
      const [x, z] = [at.x + ((to.x - at.x) / far) * step, at.z + ((to.z - at.z) / far) * step]
      // Not into him, unless she's floating over his head anyway.
      const closer = Math.hypot(x - visitor.x, z - visitor.z) < Math.hypot(at.x - visitor.x, at.z - visitor.z)
      if (closer && lift < 0.9 && Math.hypot(x - visitor.x, z - visitor.z) < PERSONAL_SPACE && Math.abs(visitor.y - at.y) < 1.2) {
        lift = Math.min(1, lift + (UP / CEILING) * dt * 1.5)
        return false
      }
      yaw = turnTo(at, to)
      put(x, z)
      moving = step / dt
    }
    return Math.hypot(doing.x - at.x, doing.z - at.z) < 0.02
  }

  return {
    at,
    settle,
    get doing() { return doing.id },
    get arrived() { return arrived },
    get chatting() { return chat > 0 },
    get lift() { return lift * CEILING },
    get yaw() { return yaw },
    get speed() { return moving },
    get spent() { return spent },
    get left() { return left },
    // Whether she's right where she does it, and how much room there is around her.
    get there() { return arrived && Math.hypot(doing.x - at.x, doing.z - at.z) < 0.08 },
    get room() { return paths.near(at)?.room ?? 0 },
    // visitor: where his feet are. held: he's talking to her or wiping her, so she stays right here and carries on. stay: the one thing she does for now.
    // avoid: the habits she can't get to, because somebody else is in the middle of it.
    // Says what happened: 'leaves', 'starts', 'meets' and 'goes on', each with the habit she's in the middle of.
    update(dt, { visitor, held = false, stay, avoid = [] }) {
      const events = []
      const tell = (type) => events.push({ type, habit: doing.id })
      moving = 0
      const away = Math.hypot(visitor.x - at.x, visitor.z - at.z)
      const close = away < NOTICES && Math.abs(visitor.y - at.y) < 0.9 && house.roomAt(visitor.x, visitor.z, visitor.y) === house.roomAt(at.x, at.z, at.y)
      again = Math.max(0, again - dt)
      const space = held ? ARMS_LENGTH : PERSONAL_SPACE
      const wayClear = makeWay(visitor, dt, space)
      const under = away < space - 0.1 && Math.abs(visitor.y - at.y) < 1.2
      lift = !wayClear || (lift > 0.3 && under) ? Math.min(1, lift + (UP / CEILING) * dt) : Math.max(0, lift - (DOWN / CEILING) * dt)
      if (held) {
        if (chat) chat = Math.max(chat, 1.5)
        else if (arrived) {
          spent += dt
          left = Math.max(Math.min(left, FINISHING), left - dt)
        }
        return events
      }

      if (close && !chat && !again && roomy()) {
        chat = CHATS_FOR
        again = AGAIN_AFTER
        tell('meets')
      }
      if (chat) {
        yaw = turnTo(at, visitor)
        chat = close ? Math.max(0, chat - dt) : 0
        if (chat) return events
        tell('goes on')
      }
      if (stay && doing.id !== stay) {
        tell('leaves')
        doing = find(stay)
        arrived = false
      } else if (!stay && avoid.includes(doing.id)) {
        tell('leaves')
        doing = pick(doing, avoid)
        arrived = false
      }
      if (!arrived) {
        if (!go(dt, visitor)) return events
        arrived = true
        left = between(doing.lasts)
        spent = 0
        tell('starts')
      }
      yaw = doing.turn
      if (away > PERSONAL_SPACE + 0.5) go(dt, visitor) // back to her spot, if she was shoved
      spent += dt
      if (stay || (left -= dt) > 0) return events
      tell('leaves')
      doing = pick(doing, avoid)
      arrived = false
      return events
    },
  }
}
