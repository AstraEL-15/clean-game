// Squeezes a surface into a short piece of text and back. Dirt is remembered in little
// blocks, each one a letter that says how much of its dirt is left.
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const MOST = LETTERS.length - 1
const BLOCK = 4 // cells along each side of a block

const across = ({ cols }) => Math.ceil(cols / BLOCK)
const down = ({ rows }) => Math.ceil(rows / BLOCK)

// Reads text back as numbers from 0 to MOST, or null if it isn't what this surface would have written.
function read(grid, text) {
  if (typeof text !== 'string' || text.length !== across(grid) * down(grid)) return null
  const numbers = Uint8Array.from(text, (letter) => LETTERS.indexOf(letter)) // an unknown letter becomes 255
  return numbers.every((number) => number <= MOST) ? numbers : null
}

export function packDirt(grid) {
  const { cols, rows, cells, fresh } = grid
  const wide = across(grid)
  const left = new Float32Array(wide * down(grid))
  const once = new Float32Array(left.length)
  for (let row = 0, i = 0; row < rows; row++) {
    const line = Math.floor(row / BLOCK) * wide
    for (let col = 0; col < cols; col++, i++) {
      const block = line + ((col / BLOCK) | 0)
      left[block] += cells[i]
      once[block] += fresh[i]
    }
  }
  let text = ''
  for (let i = 0; i < left.length; i++) text += LETTERS[once[i] ? Math.round((left[i] / once[i]) * MOST) : 0]
  return text
}

// Takes away the dirt that was gone. Returns false if the text makes no sense.
export function unpackDirt(grid, text) {
  const blocks = read(grid, text)
  if (!blocks) return false
  const { cols, rows, cells, fresh } = grid
  const wide = across(grid)
  const tall = down(grid)
  const at = (x, y) => blocks[Math.min(tall - 1, Math.max(0, y)) * wide + Math.min(wide - 1, Math.max(0, x))]
  for (let row = 0, i = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++, i++) {
      const block = at((col / BLOCK) | 0, (row / BLOCK) | 0)
      if (block === MOST) continue
      if (block === 0) {
        cells[i] = 0
        continue
      }
      // Blends with the neighbors, so half-wiped edges come back soft.
      const u = (col + 0.5) / BLOCK - 0.5
      const v = (row + 0.5) / BLOCK - 0.5
      const [x, y] = [Math.floor(u), Math.floor(v)]
      const top = at(x, y) * (1 - u + x) + at(x + 1, y) * (u - x)
      const bottom = at(x, y + 1) * (1 - u + x) + at(x + 1, y + 1) * (u - x)
      cells[i] = (fresh[i] * (top * (1 - v + y) + bottom * (v - y))) / MOST
    }
  }
  return true
}

// Which way the carpet was brushed: the letter A for never, then all the way round.
export function packLines(grid) {
  const { cols, rows, lines } = grid
  let text = ''
  for (let y = 0; y < down(grid); y++) {
    for (let x = 0; x < across(grid); x++) {
      const i = (Math.min(rows - 1, y * BLOCK + 2) * cols + Math.min(cols - 1, x * BLOCK + 2)) * 2
      const turn = Math.atan2(lines[i + 1], lines[i]) / (Math.PI * 2)
      text += LETTERS[lines[i] || lines[i + 1] ? 1 + (Math.round((turn + 1) * MOST) % MOST) : 0]
    }
  }
  return text
}

export function unpackLines(grid, text) {
  const blocks = read(grid, text)
  if (!blocks) return
  const { cols, rows, lines } = grid
  for (let row = 0, i = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++, i++) {
      const block = blocks[Math.floor(row / BLOCK) * across(grid) + Math.floor(col / BLOCK)]
      if (!block) continue
      const turn = ((block - 1) / MOST) * Math.PI * 2
      lines[i * 2] = Math.cos(turn)
      lines[i * 2 + 1] = Math.sin(turn)
    }
  }
}

// The same, but sharp, for somebody who's looking at it right now: smaller blocks that never blend, so the sum stays exactly what it was. The same block many times in a row is written down once.
const SMALL = 2
function eachSmall({ cols, rows }, visit) {
  const wide = Math.ceil(cols / SMALL)
  for (let row = 0, i = 0; row < rows; row++) for (let col = 0; col < cols; col++, i++) visit(i, ((row / SMALL) | 0) * wide + ((col / SMALL) | 0))
  return wide * Math.ceil(rows / SMALL)
}
export function packSharply(grid) {
  const { cells, fresh, cols, rows } = grid
  const left = new Float32Array(Math.ceil(cols / SMALL) * Math.ceil(rows / SMALL))
  const once = new Float32Array(left.length)
  eachSmall(grid, (i, block) => {
    left[block] += cells[i]
    once[block] += fresh[i]
  })
  let text = ''
  for (let i = 0; i < left.length; ) {
    const letter = (at) => LETTERS[once[at] ? Math.min(MOST, Math.round((left[at] / once[at]) * MOST)) : 0]
    const start = i
    while (i < left.length && letter(i) === letter(start)) i++
    text += letter(start) + (i - start > 3 ? `*${(i - start).toString(36)}.` : letter(start).repeat(i - start - 1))
  }
  return text
}
export function unpackSharply(grid, text) {
  if (typeof text !== 'string') return false
  const blocks = []
  const most = Math.ceil(grid.cols / SMALL) * Math.ceil(grid.rows / SMALL)
  for (const [, letter, many] of text.matchAll(/([\w-])(?:\*([0-9a-z]+)\.)?/g)) {
    const times = many ? parseInt(many, 36) : 1
    if (blocks.length + times > most) return false
    for (let i = 0; i < times; i++) blocks.push(LETTERS.indexOf(letter))
  }
  if (blocks.length !== most) return false
  eachSmall(grid, (i, block) => { if (blocks[block] !== MOST) grid.cells[i] = (grid.fresh[i] * blocks[block]) / MOST })
  return true
}
