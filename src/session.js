// The game session: every rule of the game, with no graphics.
// It takes player actions and reports what a player would notice.
import { createTossing } from './tossing.js'

const CELLS_PER_METER = 160
const FINISHES_ITSELF_AT = 0.95
const SOAKED = 0.3 // how foamy sticky dirt must be before it lets go
const WHEN_FULL = 0.2 // a full tool never stops cleaning, but it only works this well
const LASTS = 45 // seconds of solid cleaning in a full tank of energy
const LOW = 0.25 // energy left when Clean starts to slow down
const HARDLY = 0.003 // square meters a second: polishing this little isn't tiring
const BREATHER = 1 // seconds without rubbing before he starts to recover
const RECOVERS_IN = 12 // seconds of rest from empty to full
const PERKY = 0.6 // energy he needs back before he can complain of being tired again
const NOT_HUNGRY = 0.9 // too much energy left to bother with a snack
const WHEN_TIRED = 0.55 // how well he works with none left. He never stops.
const STUCK_AT = 0.3 // how much of the rag must be on dry stickiness before it won't budge

// Each tool suits one kind of mess and does nothing to the others.
// holds: how much it picks up before it's full, in square meters of ordinary dirt.
const TOOLS = {
  // Rubbing in place cleans by time. Moving cleans by distance, so quick swipes count too.
  rag: { suits: 'dust', reachesUp: 2.2, radius: 0.115, perSecond: 2, perMeter: 6.6, touch: wipe, holds: 1 },
  spray: { suits: 'dust', reachesUp: 2.2, radius: 0.17, perSecond: 6, perMeter: 0, touch: soak },
  vacuum: { suits: 'crumbs', reachesUp: 1.2, radius: 0.15, perSecond: 5, perMeter: 10, touch: wipe, combs: true, holds: 2.6 },
  duster: { suits: 'cobwebs', reachesUp: 4, radius: 0.2, perSecond: 3, perMeter: 9, touch: wipe, holds: 3.4 },
}

// up: how many meters above the floor the surface is.
function createGrid({ id, width, height, mess = 'dust', up = 0, dirt, sticky = () => false, lines: speech = [] }) {
  const cols = Math.round(width * CELLS_PER_METER)
  const rows = Math.round(height * CELLS_PER_METER)
  const cells = new Float32Array(cols * rows)
  const glued = new Uint8Array(cols * rows)
  const foam = new Float32Array(cols * rows)
  const lines = new Float32Array(cols * rows * 2) // which way the carpet was last brushed
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = (col + 0.5) / CELLS_PER_METER
      const y = (row + 0.5) / CELLS_PER_METER
      cells[row * cols + col] = dirt(x, y)
      glued[row * cols + col] = sticky(x, y) ? 1 : 0
    }
  }
  const total = cells.reduce((sum, cell) => sum + cell, 0)
  const gluedTotal = cells.reduce((sum, cell, i) => sum + cell * glued[i], 0)
  return { id, mess, up, cols, rows, cells, glued, foam, lines, total, left: total, gluedTotal, gluedLeft: gluedTotal, finished: false, linesLeft: [...speech] }
}

// Returns true where the dirt is too sticky to move.
function wipe(grid, i, amount) {
  if (grid.glued[i] && grid.cells[i] > 0 && grid.foam[i] < SOAKED) return true
  const removed = Math.min(grid.cells[i], amount)
  grid.cells[i] -= removed
  grid.left -= removed
  if (grid.glued[i]) grid.gluedLeft -= removed
  if (grid.cells[i] === 0) grid.foam[i] = Math.max(0, grid.foam[i] - amount) // nothing left but suds
}

function soak(grid, i, amount) {
  grid.foam[i] = Math.min(1, grid.foam[i] + amount)
}

// Lays the carpet down in one direction, the way a vacuum does.
function comb(grid, x, y, radius, [dx, dy]) {
  eachCell(grid, x, y, radius, (i) => {
    grid.lines[i * 2] = dx
    grid.lines[i * 2 + 1] = dy
  })
}

// Returns how much of the tool was held fast, from 0 to 1.
function press(grid, x, y, { radius, touch }, amount) {
  let held = 0
  let touched = 0
  eachCell(grid, x, y, radius, (i, distance) => {
    const softness = Math.min(1, (1 - distance) * 2.5) // full strength in the middle, gentle at the rim
    touched++
    if (touch(grid, i, amount * softness)) held++
  })
  return touched ? held / touched : 0
}

// Visits every cell under a round tool. Distance runs from 0 in the middle to 1 at the rim.
function eachCell(grid, x, y, radius, visit) {
  const cx = x * CELLS_PER_METER
  const cy = y * CELLS_PER_METER
  const r = radius * CELLS_PER_METER
  for (let row = Math.max(0, Math.floor(cy - r)); row < Math.min(grid.rows, cy + r); row++) {
    for (let col = Math.max(0, Math.floor(cx - r)); col < Math.min(grid.cols, cx + r); col++) {
      const distance = Math.hypot(col + 0.5 - cx, row + 0.5 - cy) / r
      if (distance < 1) visit(row * grid.cols + col, distance)
    }
  }
}

function cellAt(grid, x, y) {
  const col = Math.min(grid.cols - 1, Math.floor(x * CELLS_PER_METER))
  const row = Math.min(grid.rows - 1, Math.floor(y * CELLS_PER_METER))
  return row * grid.cols + col
}

export function createSession({ surfaces, things, room, snacks = [] }) {
  const grids = new Map(surfaces.map((surface) => [surface.id, createGrid(surface)]))
  const carried = { rag: 0, spray: 0, vacuum: 0, duster: 0 } // square meters of dirt in each tool
  let events = []
  let energy = 1 // Clean's own, from 0 to 1
  let tired = false
  let larder = [...snacks]
  let rested = 0 // seconds since he last rubbed at anything

  const tossing = createTossing({ ...room, things, announce: (event) => events.push(event) })

  const fullness = (tool) => Math.min(1, carried[tool] / (TOOLS[tool].holds ?? Infinity))

  function perkUp(amount) {
    energy = Math.min(1, energy + amount)
    if (energy >= PERKY) tired = false
  }

  // How well Clean works: 1 until he runs low, then gently less.
  const weariness = () => Math.max(0, 1 - energy / LOW)
  const vigor = () => 1 - (1 - WHEN_TIRED) * weariness()

  const cleanliness = (grid) => (grid.finished ? 1 : 1 - grid.left / grid.total)

  // Sticky dirt has to be nearly gone too, or the desk would forgive jam nobody sprayed.
  const nearlyDone = (grid) =>
    cleanliness(grid) >= FINISHES_ITSELF_AT && grid.gluedLeft <= grid.gluedTotal * (1 - FINISHES_ITSELF_AT)

  function finish(grid) {
    grid.cells.fill(0)
    grid.foam.fill(0)
    grid.left = 0
    grid.finished = true
    events.push({ type: 'finished', surface: grid.id })
  }

  function speak(grid) {
    while (grid.linesLeft.length && cleanliness(grid) >= grid.linesLeft[0].at) {
      events.push({ type: 'said', surface: grid.id, text: grid.linesLeft.shift().text })
    }
  }

  return {
    // Uses a tool from one spot to another. Says what went wrong, if anything: 'too high', 'wrong tool' or 'sticky'.
    stroke({ surface, tool, from, to, dt }) {
      const { suits, reachesUp, radius, perSecond, perMeter, combs } = TOOLS[tool]
      const grid = grids.get(surface)
      if (grid.up > reachesUp) return { problem: 'too high' }
      if (suits !== grid.mess) return { problem: 'wrong tool' }
      let held = 0
      const before = grid.left
      const distance = Math.hypot(to[0] - from[0], to[1] - from[1])
      const steps = Math.max(1, Math.ceil(distance / (radius / 5)))
      const wasFull = fullness(tool) === 1
      const strength = Math.min(wasFull ? WHEN_FULL : 1, vigor()) // whichever is worse, never both
      const amount = (strength * (perSecond * dt + perMeter * distance)) / steps
      for (let step = 1; step <= steps; step++) {
        const t = step / steps
        const x = from[0] + (to[0] - from[0]) * t
        const y = from[1] + (to[1] - from[1]) * t
        if (combs && distance > 0) comb(grid, x, y, radius, [(to[0] - from[0]) / distance, (to[1] - from[1]) / distance])
        if (!grid.finished) held = press(grid, x, y, TOOLS[tool], amount)
      }
      const cleaned = (before - grid.left) / CELLS_PER_METER ** 2
      carried[tool] += cleaned
      rested = 0
      if (cleaned > HARDLY * dt) {
        energy = Math.max(0, energy - dt / LASTS)
        if (energy < LOW && !tired) {
          tired = true
          events.push({ type: 'tired' })
        }
      }
      if (!wasFull && fullness(tool) === 1) events.push({ type: 'full', tool })
      if (!grid.finished && nearlyDone(grid)) finish(grid)
      speak(grid)
      return { problem: held > STUCK_AT ? 'sticky' : null }
    },

    // The live dirt picture, for drawing only.
    dirtPicture(surface) {
      const { cols, rows, cells, foam, lines } = grids.get(surface)
      return { cols, rows, cells, foam, lines }
    },

    // How far along a surface or a chore is, from 0 to 1.
    cleanliness(id) {
      if (id === 'laundry') return tossing.tidied('basket')
      if (id === 'bed') return tossing.made()
      return cleanliness(grids.get(id))
    },

    // How full of dirt a tool is, from 0 to 1.
    fullness,
    freshen: (tool) => (carried[tool] = 0),

    // How much energy Clean has left, from 0 to 1.
    energy: () => energy,
    // 0 until he runs low, then up to 1.
    weariness,
    // The snacks that are left. Eating one gives its energy back at once.
    snacks: () => larder.map((snack) => snack.id),
    eat(id) {
      const snack = larder.find((each) => each.id === id)
      if (!snack || energy > NOT_HUNGRY) return false
      larder = larder.filter((each) => each !== snack)
      perkUp(snack.energy)
      return true
    },

    // Time goes by: thrown things fly, and Clean gets his breath back.
    pass(dt) {
      tossing.pass(dt)
      rested += dt
      if (rested > BREATHER) perkUp(dt / RECOVERS_IN)
    },

    // Loose things: laundry and a pillow. Only one fits in your hand.
    things: tossing.list,
    held: tossing.held,
    grab: tossing.grab,
    toss: tossing.toss,
    tug: tossing.tug,
    covers: tossing.covers,

    takeEvents() {
      const taken = events
      events = []
      return taken
    },

    dirtAt: (surface, x, y) => grids.get(surface).cells[cellAt(grids.get(surface), x, y)],
    foamAt: (surface, x, y) => grids.get(surface).foam[cellAt(grids.get(surface), x, y)],

    // The direction the carpet was last vacuumed in, or null if it never was.
    lineAt(surface, x, y) {
      const grid = grids.get(surface)
      const i = cellAt(grid, x, y) * 2
      const [dx, dy] = [grid.lines[i], grid.lines[i + 1]]
      return dx || dy ? [dx, dy] : null
    },
  }
}
