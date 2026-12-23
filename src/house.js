// A house: rooms with walls around them and doors in between. Plain numbers, no graphics.

const THICK = 0.2 // of every wall
const OVERHEAD = 9 // walls go up further than anything can fly

// rooms: { name: box }, 20 cm apart wherever they share a wall.
// doors: [{ id, between: [room, room], at, width, height }]. at: how far along the wall, in x or z, whichever way the wall runs.
export function createHouse({ height, rooms, doors, solids = [], ...more }) {
  const names = Object.keys(rooms)
  const all = Object.values(rooms)
  const most = (key, pick) => pick(...all.map((room) => room[key]))
  const bounds = { minX: most('minX', Math.min), maxX: most('maxX', Math.max), minZ: most('minZ', Math.min), maxZ: most('maxZ', Math.max), height }

  // across: the way you walk through it.
  const placed = doors.map((door) => {
    const [a, b] = door.between.map((name) => rooms[name])
    for (const [across, low, high] of [['x', 'minX', 'maxX'], ['z', 'minZ', 'maxZ']]) {
      for (const [from, to] of [[a, b], [b, a]]) {
        if (Math.abs(to[low] - from[high] - THICK) > 0.001) continue
        const middle = from[high] + THICK / 2
        return { ...door, across, x: across === 'x' ? middle : door.at, z: across === 'x' ? door.at : middle }
      }
    }
    throw new Error(`The ${door.id} door is not in a wall`)
  })

  // One wall per side of each room, cut into pieces where there are doors.
  const walls = new Map()
  for (const { minX, maxX, minZ, maxZ } of all) {
    for (const [across, from, start, end] of [
      ['x', minX - THICK, minZ - THICK, maxZ + THICK], ['x', maxX, minZ - THICK, maxZ + THICK],
      ['z', minZ - THICK, minX - THICK, maxX + THICK], ['z', maxZ, minX - THICK, maxX + THICK],
    ]) {
      const piece = (low, high, more = {}) => {
        if (high - low < 0.001) return
        const wall = across === 'x' ? { minX: from, maxX: from + THICK, minZ: low, maxZ: high } : { minX: low, maxX: high, minZ: from, maxZ: from + THICK }
        const made = { ...wall, top: OVERHEAD, ...more }
        walls.set(JSON.stringify(made), made) // rooms next door ask for the same one
      }
      const middle = from + THICK / 2
      const gaps = placed.filter((door) => door.across === across && Math.abs(door[across] - middle) < 0.001 && door.at > start && door.at < end).sort((a, b) => a.at - b.at)
      let low = start
      for (const { at, width, height: up } of gaps) {
        piece(low, at - width / 2)
        piece(at - width / 2, at + width / 2, { bottom: up })
        low = at + width / 2
      }
      piece(low, end)
    }
  }

  const inside = ({ minX, maxX, minZ, maxZ }, x, z) => x >= minX - THICK / 2 && x <= maxX + THICK / 2 && z >= minZ - THICK / 2 && z <= maxZ + THICK / 2
  const nextTo = (name) => placed.filter(({ between }) => between.includes(name)).map((door) => ({ door, room: door.between.find((each) => each !== name) }))

  return {
    ...more, height, rooms, bounds,
    doors: placed,
    walls: [...walls.values()],
    furniture: solids,
    solids: [...solids, ...walls.values()], // everything you can bump into
    // The room a spot is in. Doorways belong to whichever is nearer.
    roomAt: (x, z) => names.find((name) => inside(rooms[name], x, z)) ?? null,
    // The first door to take from one room to another, or null if you're there.
    way(from, to) {
      const todo = [{ room: from, first: null }]
      const been = new Set([from])
      for (const { room, first } of todo) {
        if (room === to) return first
        for (const next of nextTo(room)) {
          if (been.has(next.room)) continue
          been.add(next.room)
          todo.push({ room: next.room, first: first ?? next.door })
        }
      }
      return null
    },
    // Every room you could look into from this one, if these doors are open.
    seen(from, open) {
      const rooms = [from]
      for (const room of rooms) for (const next of nextTo(room)) if (open.includes(next.door.id) && !rooms.includes(next.room)) rooms.push(next.room)
      return rooms
    },
  }
}
