// A robot with a browser of its own, for playing together. Needs Playwright, which isn't part of the game: npm i --no-save playwright
import { chromium } from 'playwright'
import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const start = Date.now()
// Says something, and after how many seconds.
export const log = (...a) => console.log(((Date.now() - start) / 1000).toFixed(1) + 's', ...a)
export const wait = (seconds) => new Promise((go) => setTimeout(go, seconds * 1000))

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }
export async function serve(root = join(import.meta.dirname, '../..')) {
  const server = http.createServer(async (request, response) => {
    const { pathname } = new URL(request.url, 'http://x')
    const path = normalize(pathname === '/' ? '/index.html' : pathname)
    try {
      const file = await readFile(join(root, path))
      response.setHeader('content-type', TYPES[extname(path)] ?? 'application/octet-stream')
      response.end(file)
    } catch {
      response.statusCode = 404
      response.end()
    }
  })
  await new Promise((go) => server.listen(0, '127.0.0.1', go))
  return { url: `http://localhost:${server.address().port}/`, close: () => server.close() }
}
export const launch = () => chromium.launch({ executablePath: process.env.EXE || undefined, args: ['--autoplay-policy=no-user-gesture-required'].concat(process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']) })

// save: what's in this player's browser already: { pockets: {...}, room: {...} }.
export async function sitDown(browser, url, name, { save = {}, wide = 640, tall = 400, before = null } = {}) {
  const context = await browser.newContext({ viewport: { width: wide, height: tall } })
  const page = await context.newPage()
  page.setDefaultTimeout(12000)
  const oops = []
  page.on('pageerror', (error) => oops.push(`${name}: ${error.message} ${error.stack?.split('\n').slice(0, 3).join(' | ')}`))
  page.on('console', (message) => message.type() === 'error' && !/Failed to load resource|WebSocket/.test(message.text()) && oops.push(`${name}: ${message.text().slice(0, 300)}`))
  await page.addInitScript((all) => { if (!localStorage.getItem('clean-game check in')) { localStorage.setItem('clean-game check in', '1'); for (const [what, data] of Object.entries(all)) localStorage.setItem(`clean-game ${what}`, JSON.stringify(data)) } }, save)
  if (before) await page.addInitScript(before)
  await page.goto(url)
  await page.waitForFunction(() => window.testing && !document.getElementById('go').disabled, null, { timeout: 25000 }).catch((error) => {
    console.log('the game never got going:', oops)
    throw error
  })
  const player = {
    name, page, oops,
    // Something the game knows, or can do. about: whatever it needs, as plain data.
    do: (what, about) => page.evaluate(what, about),
    until: (what, about, timeout = 30000) => page.waitForFunction(what, about, { timeout, polling: 100 }),
    // Or it would start in the middle of whatever he's here to check.
    skipStory: () => page.evaluate(() => void testing.session().hearStory()),
    async invite() {
      await page.click('#friends')
      await page.click('#invite')
      return page.textContent('#thecode')
    },
    async join(code) {
      if (await page.isHidden('#crew')) await page.click('#friends')
      await page.fill('#code', code)
      await page.click('#join button')
    },
    play: () => page.click('#go'),
    shot: (path) => page.screenshot({ path }),
    words: () => page.textContent('#crewwords'),
  }
  return player
}
