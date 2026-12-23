// The game session: every rule of the game, with no graphics.
// It takes player actions and reports what a player would notice.

const CELLS_PER_METER = 160
const FINISHES_ITSELF_AT = 0.95

const TOOLS = {
  // Rubbing in place cleans by time. Moving cleans by distance, so quick swipes count too.
  rag: { radius: 0.115, perSecond: 2, perMeter: 6.6 },
}

function createGrid({ id, width, height, dirt, lines = [] }) {
  const cols = Math.round(width * CELLS_PER_METER)
  const rows = Math.round(height * CELLS_PER_METER)
  const cells = new Float32Array(cols * rows)
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      cells[row * cols + col] = dirt((col + 0.5) / CELLS_PER_METER, (row + 0.5) / CELLS_PER_METER)
    }
  }
  const total = cells.reduce((sum, cell) => sum + cell, 0)
  return { id, cols, rows, cells, total, left: total, finished: false, linesLeft: [...lines] }
}

function wipeDisc(grid, x, y, radius, amount) {
  const cx = x * CELLS_PER_METER
  const cy = y * CELLS_PER_METER
  const r = radius * CELLS_PER_METER
  for (let row = Math.max(0, Math.floor(cy - r)); row < Math.min(grid.rows, cy + r); row++) {
    for (let col = Math.max(0, Math.floor(cx - r)); col < Math.min(grid.cols, cx + r); col++) {
      const distance = Math.hypot(col + 0.5 - cx, row + 0.5 - cy) / r
      if (distance >= 1) continue
      const softness = Math.min(1, (1 - distance) * 2.5) // full strength in the middle, gentle at the rim
      const i = row * grid.cols + col
      const removed = Math.min(grid.cells[i], amount * softness)
      grid.cells[i] -= removed
      grid.left -= removed
    }
  }
}

export function createSession({ surfaces }) {
  const grids = new Map(surfaces.map((surface) => [surface.id, createGrid(surface)]))
  let events = []

  const cleanliness = (grid) => (grid.finished ? 1 : 1 - grid.left / grid.total)

  function finish(grid) {
    grid.cells.fill(0)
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
      if (grid.finished) return
      const distance = Math.hypot(to[0] - from[0], to[1] - from[1])
      const steps = Math.max(1, Math.ceil(distance / (radius / 5)))
      const amount = (perSecond * dt + perMeter * distance) / steps
      for (let step = 1; step <= steps; step++) {
        const t = step / steps
        wipeDisc(grid, from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, radius, amount)
      }
      if (cleanliness(grid) >= FINISHES_ITSELF_AT) finish(grid)
      speak(grid)
    },

    // The live dirt picture, for drawing only.
    dirtPicture(surface) {
      const { cols, rows, cells } = grids.get(surface)
      return { cols, rows, cells }
    },

    cleanliness: (surface) => cleanliness(grids.get(surface)),

    takeEvents() {
      const taken = events
      events = []
      return taken
    },

    dirtAt(surface, x, y) {
      const grid = grids.get(surface)
      const col = Math.min(grid.cols - 1, Math.floor(x * CELLS_PER_METER))
      const row = Math.min(grid.rows - 1, Math.floor(y * CELLS_PER_METER))
      return grid.cells[row * grid.cols + col]
    },
  }
}
