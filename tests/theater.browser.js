// Plays the story by hand and writes down what happened. Import this from the console on localhost.
const T = window.testing
T.renderer.setAnimationLoop(null)
export const press = (code, target = document.body) => target.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true, cancelable: true }))
export const on = (id) => { const { display, visibility } = getComputedStyle(document.getElementById(id)); return display !== 'none' && visibility !== 'hidden' }
export const state = () => ({
  show: T.show?.on ?? null, beat: T.show && +T.show.film.seconds.toFixed(1), menu: on('menu'), story: on('story'), suds: on('trip'),
  title: document.getElementById('title').textContent, go: document.getElementById('go').textContent, watch: document.getElementById('watch').textContent,
  says: document.getElementById('says').classList.contains('on') ? document.getElementById('says').textContent : '', card: on('trip') ? document.getElementById('trip').textContent : '',
  hud: ['aim', 'tools', 'energy', 'money', 'phone', 'list'].filter(on), knows: T.session().knowsStory(), focus: document.activeElement?.id,
})
// Every line and card, with when it came, and how long the slowest step took.
export function wholeThing() {
  const seen = []
  let last = ''
  let clock = 0
  let slowest = {}
  while (!on('menu') && clock < 200) {
    const t = performance.now()
    T.play(1 / 30, 30)
    if (T.show) T.renderer.render(T.show.film.scene, T.show.film.camera)
    const took = performance.now() - t
    clock += 1 / 30
    const { says, card } = state()
    const now = card && getComputedStyle(document.getElementById('trip')).getPropertyValue('--suds') >= 0.99 ? `[${card}]` : says
    if (took > 25) slowest[clock.toFixed(1)] = Math.round(took)
    if (now && !now.startsWith(last || '\u0000')) seen.push(`${clock.toFixed(1)} ${now}`)
    else if (now && seen.length) seen[seen.length - 1] = seen.at(-1).split(' ')[0] + ' ' + now
    last = now
  }
  return { clock: +clock.toFixed(1), seen, slowest }
}
