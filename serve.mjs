// Small local server for playing the game while it's being made. Never caches, so a reload is always current.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' }

createServer(async (request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
  const file = normalize(join(root, path === '/' ? 'index.html' : path))
  try {
    if (!file.startsWith(root.endsWith(sep) ? root : root + sep) || !types[extname(file)]) throw new Error('not served')
    const body = await readFile(file)
    response.writeHead(200, { 'content-type': `${types[extname(file)]}; charset=utf-8`, 'cache-control': 'no-store' })
    response.end(body)
  } catch {
    response.writeHead(404).end('Not found')
  }
}).listen(5180, '127.0.0.1', () => console.log('Playing at http://localhost:5180'))
