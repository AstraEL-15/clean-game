// A house: rooms with walls around them and doors in between. Plain numbers, no graphics.

const THICK = 0.2 // of every wall
const OVERHEAD = 9 // walls go up further than anything can fly
const SLAB = 0.2 // between downstairs and upstairs
const STEP_UP = 0.4 // how high you can step without jumping
const BOARD = 0.3 // how thick the steps are, if there's room underneath
const HEAD = 1.5 // from someone's feet to the top of their head

// rooms: { name: box }, 20 cm apart wherever they share a wall. floor: how high up it is. tall: if it's not as high as the others.
// A room can have flights: [{ ...box, low, high, rises, steps }]. rises: '+x', '-x', '+z' or '-z', the way that goes up. Without it, it's a landing.
// hollow: there's room underneath. A solid that is low is only in the way of who could walk into it, not of who stands above it.
// doors: [{ id, between: [room, room], at, width, height }]. at: how far along the wall, in x or z, whichever way the wall runs.
// outside: the box of ground all around the house, if you can go there. A door to it says which side of its room it's on.
// arch: a doorway without a door in it. round: a hole you can look through from anywhere. sill: how high up it starts, for those who don't need the floor.
export function createHouse({ height, rooms: indoors, outside, doors, solids = [], ...more }) {
  const rooms = { ...Object.fromEntries(Object.entries(indoors).map(([name, room]) => [name, { tall: height, ...room }])), ...(outside && { outside: { ...outside, tall: OVERHEAD } }) } // last, because it's everywhere the others aren't
  const names = Object.keys(rooms)
  const all = Object.values(rooms)
  const base = ({ floor = 0 }) => floor
  const roof = ({ floor = 0, tall = height }) => floor + tall
  const most = (key, pick) => pick(...all.map((room) => room[key]))
  const bounds = { minX: most('minX', Math.min), maxX: most('maxX', Math.max), minZ: most('minZ', Math.min), maxZ: most('maxZ', Math.max), height: Math.max(...all.map((room) => roof(room))) }
  const covered = (room) => all.some((other) => base(other) >= roof(room) && other.minX < room.maxX && other.maxX > room.minX && other.minZ < room.maxZ && other.maxZ > room.minZ)

  // across: the way you walk through it.
  const placed = doors.map((door) => {
    const [a, b] = door.between.map((name) => rooms[name])
    const floor = Math.max(base(a), base(b)) + (door.sill ?? 0)
    if (door.side) {
      const [across, edge, out] = { east: ['x', 'maxX', 1], west: ['x', 'minX', -1], south: ['z', 'maxZ', 1], north: ['z', 'minZ', -1] }[door.side]
      const middle = a[edge] + (out * THICK) / 2
      return { ...door, floor, across, x: across === 'x' ? middle : door.at, z: across === 'x' ? door.at : middle }
    }
    for (const [across, low, high] of [['x', 'minX', 'maxX'], ['z', 'minZ', 'maxZ']]) {
      for (const [from, to] of [[a, b], [b, a]]) {
        if (Math.abs(to[low] - from[high] - THICK) > 0.001) continue
        const middle = from[high] + THICK / 2
        return { ...door, floor, across, x: across === 'x' ? middle : door.at, z: across === 'x' ? door.at : middle }
      }
    }
    throw new Error(`The ${door.id} door is not in a wall`)
  })

  // One wall per side of each room, cut into pieces where there are doors.
  const walls = new Map()
  for (const room of all) { // outside, that's the fence
    const { minX, maxX, minZ, maxZ } = room
    const foot = base(room)
    const head = covered(room) ? roof(room) + SLAB : OVERHEAD
    for (const [across, from, start, end] of [
      ['x', minX - THICK, minZ - THICK, maxZ + THICK], ['x', maxX, minZ - THICK, maxZ + THICK],
      ['z', minZ - THICK, minX - THICK, maxX + THICK], ['z', maxZ, minX - THICK, maxX + THICK],
    ]) {
      const piece = (low, high, bottom = foot, top = head) => {
        if (high - low < 0.001 || top - bottom < 0.001) return
        const wall = across === 'x' ? { minX: from, maxX: from + THICK, minZ: low, maxZ: high } : { minX: low, maxX: high, minZ: from, maxZ: from + THICK }
        const made = { ...wall, top, ...(bottom && { bottom }) }
        walls.set(JSON.stringify(made), made) // rooms next door ask for the same one
      }
      const middle = from + THICK / 2
      const gaps = placed.filter((door) => door.across === across && Math.abs(door[across] - middle) < 0.001 && door.at > start && door.at < end && door.floor < head && door.floor >= foot).sort((a, b) => a.at - b.at)
      let low = start
      for (const { at, width, height: up, floor } of gaps) {
        piece(low, at - width / 2)
        piece(at - width / 2, at + width / 2, foot, floor)
        piece(at - width / 2, at + width / 2, floor + up)
        low = at + width / 2
      }
      piece(low, end)
    }
  }

  // What you walk on upstairs, and bump your head on downstairs.
  const ceilings = all.filter(covered).map((room) => ({ minX: room.minX - THICK, maxX: room.maxX + THICK, minZ: room.minZ - THICK, maxZ: room.maxZ + THICK, bottom: roof(room), top: roof(room) + SLAB }))

  const flights = all.flatMap((room) => (room.flights ?? []).map((flight) => ({ ...flight, foot: base(room) })))
  const uphill = ({ minX, maxX, minZ, maxZ, rises }, x, z) => {
    const [along, low, high] = rises.endsWith('x') ? [x, minX, maxX] : [z, minZ, maxZ]
    const share = Math.min(1, Math.max(0, (along - low) / (high - low)))
    return rises.startsWith('+') ? share : 1 - share
  }
  // Feet glide up a slope. Everything else gets real steps.
  const slope = (flight, x, z) => flight.low + (flight.rises ? (flight.high - flight.low) * uphill(flight, x, z) : 0)
  const steps = flights.flatMap(({ minX, maxX, minZ, maxZ, low, high, rises, steps: count = 1, foot, hollow }) => Array.from({ length: count }, (_, i) => {
    const top = rises ? low + ((high - low) * (i + 1)) / count : high
    const bottom = hollow ? Math.max(foot, top - BOARD) : foot
    const step = { minX, maxX, minZ, maxZ, top, ...(bottom && { bottom }) }
    if (!rises) return step
    const [from, to] = rises.endsWith('x') ? ['minX', 'maxX'] : ['minZ', 'maxZ']
    const [start, long] = [step[from], step[to] - step[from]]
    const nth = rises.startsWith('+') ? i : count - 1 - i
    return { ...step, [from]: start + (long * nth) / count, [to]: start + (long * (nth + 1)) / count }
  }))
  const over = ({ minX, maxX, minZ, maxZ }, x, z) => x >= minX && x <= maxX && z >= minZ && z <= maxZ
  const sill = ({ across, x, z, width }) => (across === 'x'
    ? { minX: x - THICK / 2, maxX: x + THICK / 2, minZ: z - width / 2, maxZ: z + width / 2 }
    : { minX: x - width / 2, maxX: x + width / 2, minZ: z - THICK / 2, maxZ: z + THICK / 2 })

  const inside = ({ minX, maxX, minZ, maxZ }, x, z) => x >= minX - THICK / 2 && x <= maxX + THICK / 2 && z >= minZ - THICK / 2 && z <= maxZ + THICK / 2
  const nextTo = (name) => placed.filter(({ between }) => between.includes(name)).map((door) => ({ door, room: door.between.find((each) => each !== name) }))

  return {
    ...more, height, rooms, bounds,
    doors: placed,
    walls: [...walls.values()],
    furniture: solids,
    solids: [...solids, ...walls.values(), ...ceilings, ...steps], // everything you can bump into
    partitions: [...walls.values(), ...ceilings, ...steps], // what you can't see or reach through
    // The room a spot is in. Doorways belong to whichever is nearer. y: how high up it is.
    roomAt: (x, z, y = 0) => names.find((name) => inside(rooms[name], x, z) && y > base(rooms[name]) - SLAB && y < roof(rooms[name])) ?? null,
    // How high the ground is under someone whose feet are at y.
    ground(x, z, y) {
      const under = [
        ...flights.filter((flight) => over(flight, x, z)).map((flight) => slope(flight, x, z)),
        ...all.filter((room) => inside(room, x, z)).map(base),
        ...placed.filter((door) => over(sill(door), x, z)).map((door) => door.floor),
      ].filter((height) => height <= y + STEP_UP)
      return Math.max(0, ...under)
    },
    // What someone with their feet at y can walk into. Furniture always is, however low, so nobody ends up standing on it.
    blocks: (y) => [
      ...solids.filter(({ bottom = 0, top, low }) => bottom < y + HEAD && (low ? top > y + STEP_UP : y < Math.max(top, bottom + height))),
      ...[...walls.values()].filter(({ bottom = 0, top }) => bottom < y + HEAD && top > y + STEP_UP),
    ],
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
    seen(from, open, inView = () => true) {
      const rooms = [from]
      const bent = new Set() // the ones behind an archway: that's as far as you can look
      for (const room of rooms) {
        for (const next of nextTo(room)) {
          const { arch, round } = next.door
          if (rooms.includes(next.room) || !inView(next.door) || (arch ? !round && bent.has(room) : !open.includes(next.door.id))) continue
          rooms.push(next.room)
          if ((arch && !round) || bent.has(room)) bent.add(next.room)
        }
      }
      return rooms
    },
  }
}
