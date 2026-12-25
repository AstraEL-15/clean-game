// Shows the film: from the moment his thoughts wander off, or from the menu, until the suds open on the room again.
import * as THREE from 'three'
import { createCinema } from './cinema.js'
import { NOON, setDaylight } from './daylight.js'
import { DAYDREAM, THE_END } from './story.js'

export const SUDS = 0.55 // seconds for the suds to close in, and to open up again
const SNIFF = 1.1 // seconds with his nose in the rag
const DOZES = 1.9 // and how long the suds stay closed after that

// calm(), wobble(): what the settings say. stops(): he lets go of everything. meanwhile(dt): whatever goes on without him.
// carriesOn(): he's back where he was. describe(): puts the right words in the menu.
export function createProjector(game, { renderer, calm, wobble, stops, meanwhile, carriesOn, describe }) {
  const { camera, clean, screen, session, sound } = game
  let dream = null // seconds since his thoughts wandered off
  let show = null // { film, on: 'playing' or 'ending', time, from, opens, back } while there is one. back: he was in the middle of playing
  let curtain = 0 // seconds until the suds have opened on the room again
  let comesBack = false // and whether he goes on where he was then

  function roll(about = {}) {
    sound.start()
    show = { on: 'playing', time: 0, opens: 0, back: false, ...about, film: createCinema({ sound, screen, calm: calm(), renderer, wobble }) }
    screen.menu(false)
    screen.story(true)
    document.activeElement?.blur()
  }
  // Over, or skipped. Either way he knows it now.
  function end() {
    if (!show || show.on === 'ending') return
    screen.hush()
    Object.assign(show, { from: show.film.suds, on: 'ending', time: 0 })
    sound.mood('home')
    if (session().knowsStory()) return
    session().hearStory()
    game.save()
  }
  function dozesOff(dt) {
    dream += dt
    screen.trip(Math.min(1, Math.max(0, dream - SNIFF) / SUDS), DAYDREAM)
    if (dream < SNIFF + SUDS + DOZES) return
    dream = null
    roll({ back: true, opens: SUDS })
  }
  function project(dt) {
    const { film } = show
    setDaylight(NOON) // every film is shot by daylight
    if (show.on === 'playing') {
      film.update(dt)
      if (show.opens > 0) screen.trip(Math.max(0, (show.opens -= dt)) / SUDS, DAYDREAM)
      if (film.over) end()
    }
    meanwhile(dt)
    if (show?.on !== 'ending') return // a friend may have taken him away
    show.time += dt
    const closed = show.from + show.time / 0.35
    screen.trip(Math.min(1, closed), THE_END)
    if (closed < 1 || show.time < 1.7) return
    film.close()
    comesBack = show.back
    show = null
    curtain = SUDS
    if (!comesBack) describe()
  }
  function reveal(dt) {
    curtain = Math.max(0, curtain - dt)
    screen.trip(curtain / SUDS)
    if (curtain) return
    screen.story(false)
    if (comesBack && document.hasFocus()) {
      comesBack = false
      return carriesOn()
    }
    if (comesBack) describe()
    comesBack = false
    screen.menu(true)
    screen.ready()
  }

  return {
    end,
    // From the menu.
    watch: () => void (show || dream || curtain || roll()), // or the suds are busy
    // That rag smells like something. He's off to when it all started.
    daydream() {
      stops()
      dream = 0
      const nose = new THREE.Vector3()
      clean.reachFor(() => camera.localToWorld(nose.set(0.02, -0.13, -0.3)), SNIFF + SUDS)
      sound.sniff()
      screen.dismissHint()
    },
    next: () => show.film.next(),
    // He's needed somewhere else, right now.
    close() {
      dream = null
      if (!show) return
      show.film.close()
      show = null
      screen.story(false)
    },
    // Says whether the rest of the game goes on meanwhile.
    pass(dt) {
      if (show) {
        project(dt)
        return false
      }
      if (curtain) reveal(dt)
      if (dream !== null) dozesOff(dt)
      return !show
    },
    get show() { return show },
    get playing() { return show?.on === 'playing' },
    get dream() { return dream },
    get busy() { return Boolean(show) || dream !== null || curtain > 0 },
  }
}
