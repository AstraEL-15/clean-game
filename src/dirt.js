// The dirt on one surface, spot by spot, and what tools do to it. No graphics.
import { pulpAt } from './boss.js'
import { packDirt, packLines, packSharply, unpackDirt, unpackLines, unpackSharply } from './packing.js'

const FINE = 160 // cells of dirt per meter, unless a surface says otherwise
const SOAKED = 0.3 // how foamy sticky dirt must be before it lets go
// Under water, soap does some of the work by itself.
const SCRUBS = 0.17 // how much dirt a spot full of soap eats in a second
const SOAP_LASTS = 8 // seconds
const CLINGS = 3 // on anything sticky it takes this many times as long over everything

// up: how many meters above the floor the surface is. fine: cells of dirt per meter. A whole floor needs less detail than a desk.
// deep: how much fits on every spot, for a surface that starts out clean and gets dirty later.
// problem: the one this belongs to, if it isn't part of the first job. done: that one is solved, so there's no dirt left to work out.
export function createGrid({ id, width, height, mess = 'dust', up = 0, fine = FINE, deep = 0, problem = null, dirt, sticky = () => false, lines: speech = [] }, done = false) {
  const cols = Math.round(width * fine)
  const rows = Math.round(height * fine)
  const cells = new Float32Array(cols * rows)
  const glued = new Uint8Array(cols * rows)
  const foam = new Float32Array(cols * rows)
  const lines = new Float32Array(cols * rows * 2) // which way the carpet was last brushed
  for (let row = 0; row < rows && !done; row++) {
    for (let col = 0; col < cols; col++) {
      const x = (col + 0.5) / fine
      const y = (row + 0.5) / fine
      cells[row * cols + col] = dirt(x, y)
      glued[row * cols + col] = sticky(x, y) ? 1 : 0
    }
  }
  const there = cells.reduce((sum, cell) => sum + cell, 0)
  const total = deep * cols * rows || there
  const gluedTotal = cells.reduce((sum, cell, i) => sum + cell * glued[i], 0)
  return { id, mess, up, fine, problem, cols, rows, cells, fresh: cells.slice(), glued, foam, lines, deep, total, left: there, gluedTotal, gluedLeft: gluedTotal, finished: done, linesLeft: [...speech], note: null }
}

// Returns true where the dirt is too sticky to move.
export function wipe(grid, i, amount) {
  if (grid.glued[i] && grid.cells[i] > 0 && grid.foam[i] < SOAKED) return true
  const removed = Math.min(grid.cells[i], amount)
  grid.cells[i] -= removed
  grid.left -= removed
  if (grid.glued[i]) grid.gluedLeft -= removed
  if (grid.cells[i] === 0) grid.foam[i] = Math.max(0, grid.foam[i] - amount) // nothing left but suds
}

export function soak(grid, i, amount) {
  grid.foam[i] = Math.min(1, grid.foam[i] + amount)
}

// Lays the carpet down in one direction, the way a vacuum does.
export function comb(grid, x, y, radius, [dx, dy]) {
  eachCell(grid, x, y, radius, (i) => {
    grid.lines[i * 2] = dx
    grid.lines[i * 2 + 1] = dy
  })
}

// Returns how much of the tool was held fast, from 0 to 1.
export function press(grid, x, y, { radius, touch, crisp = 2.5 }, amount) {
  let held = 0
  let touched = 0
  eachCell(grid, x, y, radius, (i, distance) => {
    const softness = Math.min(1, (1 - distance) * crisp) // full strength in the middle, gentle at the rim
    touched++
    if (touch(grid, i, amount * softness)) held++
  })
  return touched ? held / touched : 0
}

// Visits every cell under a round tool. Distance runs from 0 in the middle to 1 at the rim.
function eachCell(grid, x, y, radius, visit) {
  const cx = x * grid.fine
  const cy = y * grid.fine
  const r = radius * grid.fine
  for (let row = Math.max(0, Math.floor(cy - r)); row < Math.min(grid.rows, cy + r); row++) {
    for (let col = Math.max(0, Math.floor(cx - r)); col < Math.min(grid.cols, cx + r); col++) {
      const distance = Math.hypot(col + 0.5 - cx, row + 0.5 - cy) / r
      if (distance < 1) visit(row * grid.cols + col, distance)
    }
  }
}

// Something juicy lands on it.
export function splat(grid, x, y, radius) {
  eachCell(grid, x, y, radius, (i) => {
    const [col, row] = [i % grid.cols, Math.floor(i / grid.cols)]
    const more = Math.min(grid.deep - grid.cells[i], pulpAt([(col + 0.5) / grid.fine, (row + 0.5) / grid.fine], [x, y], radius))
    if (more <= 0) return
    grid.cells[i] += more
    grid.left += more
    grid.foam[i] = 0
  })
  grid.note = null
}

export function rinse(grid) {
  grid.cells.fill(0)
  grid.foam.fill(0)
  grid.left = 0
  grid.note = null
}

export function wipeOut(grid) {
  rinse(grid)
  grid.finished = true
}

// Soap at work without anybody rubbing. Says whether there's any left.
export function fizz(grid, dt) {
  const [eats, fades] = [SCRUBS * dt, dt / SOAP_LASTS]
  let left = false
  grid.note = null
  for (let i = 0; i < grid.foam.length; i++) {
    if (!grid.foam[i]) continue
    const slow = grid.glued[i] && grid.cells[i] > 0 ? CLINGS : 1
    const removed = Math.min(grid.cells[i], (eats / slow) * grid.foam[i])
    grid.cells[i] -= removed
    grid.left -= removed
    if (grid.glued[i]) grid.gluedLeft -= removed
    grid.foam[i] = Math.max(0, grid.foam[i] - fades / slow)
    left ||= grid.foam[i] > 0
  }
  return left
}

export function restore(grid, was) {
  unpackLines(grid, was?.lines)
  if (was?.finished === true) wipeOut(grid)
  else if (unpackSharply(grid, was?.sharp) || unpackDirt(grid, was?.dirt)) {
    grid.left = grid.cells.reduce((sum, cell) => sum + cell, 0)
    grid.gluedLeft = grid.cells.reduce((sum, cell, i) => sum + cell * grid.glued[i], 0)
  }
  grid.linesLeft = grid.linesLeft.filter(({ at }) => at > howClean(grid))
}

// Only looks again at surfaces that changed since the last time.
export function remember(grid) {
  const { finished, mess } = grid
  return grid.note ??= { finished, ...(!finished && { dirt: packDirt(grid) }), ...(mess === 'crumbs' && { lines: packLines(grid) }) }
}

// For somebody who is looking at it at another computer.
export const describe = (grid) => ({ finished: grid.finished, ...(!grid.finished && { sharp: packSharply(grid) }), ...(grid.mess === 'crumbs' && { lines: packLines(grid) }) })

export const howClean = (grid) => (grid.finished ? 1 : 1 - grid.left / grid.total)

export function cellAt(grid, x, y) {
  const col = Math.min(grid.cols - 1, Math.floor(x * grid.fine))
  const row = Math.min(grid.rows - 1, Math.floor(y * grid.fine))
  return row * grid.cols + col
}
