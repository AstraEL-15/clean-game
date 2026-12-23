// The game session: every rule of the game, with no graphics.
// It takes player actions and reports what a player would notice.

const CELLS_PER_METER = 160
const FINISHES_ITSELF_AT = 0.95
const SOAKED = 0.3 // how foamy sticky dirt must be before it lets go
const STUCK_AT = 0.3 // how much of the rag must be on dry stickiness before it won't budge

const TOOLS = {
  // Rubbing in place cleans by time. Moving cleans by distance, so quick swipes count too.
  rag: { radius: 0.115, perSecond: 2, perMeter: 6.6, touch: wipe },
  spray: { radius: 0.17, perSecond: 6, perMeter: 0, touch: soak },
}

function createGrid({ id, width, height, dirt, sticky = () => false, lines = [] }) {
  const cols = Math.round(width * CELLS_PER_METER)
  const rows = Math.round(height * CELLS_PER_METER)
  const cells = new Float32Array(cols * rows)
  const glued = new Uint8Array(cols * rows)
  const foam = new Float32Array(cols * rows)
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
  return { id, cols, rows, cells, glued, foam, total, left: total, gluedTotal, gluedLeft: gluedTotal, finished: false, linesLeft: [...lines] }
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

// Returns how much of the tool was held fast, from 0 to 1.
function press(grid, x, y, { radius, touch }, amount) {
  let held = 0
  let touched = 0
  const cx = x * CELLS_PER_METER
  const cy = y * CELLS_PER_METER
  const r = radius * CELLS_PER_METER
  for (let row = Math.max(0, Math.floor(cy - r)); row < Math.min(grid.rows, cy + r); row++) {
    for (let col = Math.max(0, Math.floor(cx - r)); col < Math.min(grid.cols, cx + r); col++) {
      const distance = Math.hypot(col + 0.5 - cx, row + 0.5 - cy) / r
      if (distance >= 1) continue
      const softness = Math.min(1, (1 - distance) * 2.5) // full strength in the middle, gentle at the rim
      touched++
      if (touch(grid, row * grid.cols + col, amount * softness)) held++
    }
  }
  return touched ? held / touched : 0
}

function at(grid, layer, x, y) {
  const col = Math.min(grid.cols - 1, Math.floor(x * CELLS_PER_METER))
  const row = Math.min(grid.rows - 1, Math.floor(y * CELLS_PER_METER))
  return grid[layer][row * grid.cols + col]
}

export function createSession({ surfaces }) {
  const grids = new Map(surfaces.map((surface) => [surface.id, createGrid(surface)]))
  let events = []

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
    stroke({ surface, tool, from, to, dt }) {
      const { radius, perSecond, perMeter } = TOOLS[tool]
      const grid = grids.get(surface)
      if (grid.finished) return { stuck: false }
      let held = 0
      const distance = Math.hypot(to[0] - from[0], to[1] - from[1])
      const steps = Math.max(1, Math.ceil(distance / (radius / 5)))
      const amount = (perSecond * dt + perMeter * distance) / steps
      for (let step = 1; step <= steps; step++) {
        const t = step / steps
        held = press(grid, from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, TOOLS[tool], amount)
      }
      if (nearlyDone(grid)) finish(grid)
      speak(grid)
      return { stuck: held > STUCK_AT }
    },

    // The live dirt picture, for drawing only.
    dirtPicture(surface) {
      const { cols, rows, cells, foam } = grids.get(surface)
      return { cols, rows, cells, foam }
    },

    cleanliness: (surface) => cleanliness(grids.get(surface)),

    takeEvents() {
      const taken = events
      events = []
      return taken
    },

    dirtAt: (surface, x, y) => at(grids.get(surface), 'cells', x, y),
    foamAt: (surface, x, y) => at(grids.get(surface), 'foam', x, y),
  }
}
