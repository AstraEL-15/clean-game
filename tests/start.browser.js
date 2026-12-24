// Gets a browser ready for the robots. In the console on localhost, after every load: await (await import('/tests/start.browser.js')).play()
const fresh = (name) => import(`/tests/${name}.browser.js?${Date.now()}`)

// Loads the robots into window and starts the game, without drawing it. more: { letter: file }.
export async function play(more = {}) {
  window.H = await import('/tests/helpers.browser.js')
  window.C = await fresh('chores')
  window.M = await fresh('town')
  for (const [letter, file] of Object.entries(more)) window[letter] = await fresh(file)
  C.drawing(false)
  H.start()
  Object.assign(window, {
    s: () => testing.session(), text: (id) => document.getElementById(id)?.innerText, errors: [], P: testing.home.parts,
    snapNow(name) {
      C.drawing(true)
      C.snap(name)
      C.drawing(false)
    },
    // Stands somewhere, waits a bit, and takes a picture.
    shot(name, x, z, yaw = 0, pitch = 0, y, wait = 40) {
      H.stand(x, z, yaw, pitch, y)
      H.step(wait)
      snapNow(name)
    },
    // For anything that takes longer than a call may take. Then read window.stage and window.out.
    long(run) {
      window.stage = 'running'
      window.out = {}
      setTimeout(async () => {
        try {
          await run(window.out)
          window.stage = 'done'
        } catch (error) {
          window.stage = error.stack
        }
      }, 5)
      return 'started'
    },
  })
  addEventListener('error', (event) => errors.push(event.message))
  return testing.at
}

const FINISHED = { version: 1, mess: 0 }
const finished = (place, surfaces, done = surfaces, away = []) => localStorage.setItem(`clean-game ${place}`, JSON.stringify({ ...FINISHED, done, room: { surfaces: Object.fromEntries(surfaces.map((id) => [id, { finished: true }])), loose: { things: Object.fromEntries(away.map((id) => [id, 'away'])) } } }))
const HERS = ['her bedroom', 'her garage', 'her laundry', 'her kitchen', 'her pool']
const HIS = ['his parlor', 'his bedroom', 'his kitchen', 'his bathroom']
// A made-up save, a long way into the game, and a reload. Always on a page that was only just loaded. over: whatever should be different.
export async function jump(over = {}) {
  const chores = await fresh('chores')
  const { told = [], ...rest } = over
  chores.skipAhead({
    at: 'town', day: 12, today: {}, solved: [...HERS, ...HIS], practice: 16, money: 225, parties: ['germaphobe', 'floorunder'], treasures: ['pearl'],
    jobs: { germaphobe: 'done', floorunder: 'done', septic: 'done' }, kept: ['spray', 'vacuum', 'washer', 'duster'], specials: { owned: ['blessed duster'] },
    told: ['met Gee P.S.', 'met Waggles', 'Lemom welcome', 'met Sir Plus', 'first dive', 'temple welcome', ...told].map((what) => [what, 0]), ...rest,
  })
  finished('floorunder', ['drive', 'glass'], ['drive', 'glass', 'laundry'])
  finished('septic', ['tablet', 'mat', 'rafters'], ['tablet', 'mat', 'laundry', 'rafters'], [1, 2, 3, 4, 5].map((n) => `crumpled wish ${n}`))
  for (const place of ['aquarium', 'slasher', 'treehouse']) localStorage.removeItem(`clean-game ${place}`)
  if (rest.jobs?.slasher === 'done') finished('slasher', ['slabs', 'shed', 'lid'], ['slabs', 'shed', 'lid', 'laundry'], ['striped sleeve', 'skull sock', 'woolly leg'].flatMap((name) => [`${name} 1`, `${name} 2`]))
  if (rest.jobs?.germaphobe !== 'accepted') localStorage.setItem('clean-game family', JSON.stringify({ ...FINISHED, done: [], room: { surfaces: {} } })) // he has been home
  setTimeout(() => location.reload(), 50)
}
// Straight into Mr. Slasher's tree. solved: how many of his four problems are done. more: like jump().
export const upTheTree = (solved = 0, more = {}) => jump({
  at: 'treehouse', ...more, told: ['slasher welcome', 'treehouse welcome', 'first fall', ...(more.told ?? [])], jobs: { germaphobe: 'done', floorunder: 'done', septic: 'done', slasher: 'done' },
  solved: [...HERS, ...HIS, ...['the knitting room', 'the tree kitchen', 'under the bed', 'the noise room'].slice(0, solved)],
})
