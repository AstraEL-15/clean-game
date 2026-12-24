// A whole game as one piece of text, to take to another computer. Nothing in here touches the game that's there: see memory.js. No graphics.

const VERSION = 1
const MOST = 2e7 // letters, unpacked. More than any game ever needs
const NAMES = /^[a-z]{2,24}$/
const plain = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)

async function through(bytes, stream, most = Infinity) {
  const parts = []
  let size = 0
  for await (const part of new Blob([bytes]).stream().pipeThrough(stream)) {
    if ((size += part.length) > most) throw new Error('too much')
    parts.push(part)
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer())
}
// Tells a typo from the real thing.
function checksum(text) {
  let sum = 0x811c9dc5
  for (let i = 0; i < text.length; i++) sum = Math.imul(sum ^ text.charCodeAt(i), 0x01000193) >>> 0
  return sum.toString(16).padStart(8, '0')
}
const toText = (bytes) => {
  let all = ''
  for (let i = 0; i < bytes.length; i += 0x8000) all += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(all).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}
const toBytes = (text) => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (letter) => letter.charCodeAt(0))

// all: everything this browser remembers, by name.
export async function pack(all) {
  const body = toText(await through(new TextEncoder().encode(JSON.stringify(all)), new CompressionStream('deflate-raw')))
  return `CLEAN${VERSION}.${body}.${checksum(body)}`
}

// Gives { all }, or { why }: 'empty', 'friend' (that's a code to join somebody), 'nonsense', 'newer', 'cut' or 'typo'.
export async function unpack(text) {
  const code = String(text ?? '').replace(/\s/g, '')
  if (!code) return { why: 'empty' }
  if (/^[a-z]+-[a-z]+-[a-z]+-\d{3}$/i.test(code)) return { why: 'friend' }
  const [, version, rest] = /^CLEAN(\d+)\.(.*)$/i.exec(code) ?? []
  if (!version) return { why: 'nonsense' }
  if (Number(version) > VERSION) return { why: 'newer' }
  const [, body, sum] = /^([\w-]+)\.([0-9a-f]{8})$/.exec(rest) ?? []
  if (!body) return { why: 'cut' }
  if (checksum(body) !== sum) return { why: 'typo' }
  try {
    const found = JSON.parse(new TextDecoder().decode(await through(toBytes(body), new DecompressionStream('deflate-raw'), MOST)))
    if (!plain(found) || !plain(found.pockets)) return { why: 'nonsense' }
    return { all: Object.fromEntries(Object.entries(found).filter(([name, data]) => NAMES.test(name) && plain(data))) }
  } catch {
    return { why: 'nonsense' }
  }
}

// A phone has no keys to walk with. fine: whether there's a mouse or something like it. touch: how many fingers its screen feels.
export const needsComputer = ({ fine, touch }) => !fine && touch > 0
