// Playing with friends: brings the crew's rules, the network, their bodies and the menu together, so the rest of the game hardly has to know.
import { Vector3 } from 'three'
import { createCrew } from './crew.js'
import { pickSoap } from './aura.js'
import { ANSWERED, BACK, BED, DREAMS, ELSEWHERE, FIVES, HOME_TOO, JOINED, LEFT, OVER, TROUBLE, WOBBLES, goesTo, whereIs } from './crewlines.js'
import { SOAPS, anyLook, called, nameOf, readLook } from './crewlook.js'
import { DOES, TOOLS, createFriends } from './friends.js'
import { memory } from './memory.js'
import { newCode, openDoor, readCode } from './net.js'
import { createPanel } from './party-panel.js'
import { bringsHome } from './souvenirs.js'
import { createVoices } from './voice.js'
import { createMic } from './voices.js'

const APART = 0.9 // meters between two of them, or somebody's nose is in the picture
const round = (value) => Math.round(value * 1000) / 1000
const pick = (lines) => lines[Math.floor(Math.random() * lines.length)]

// game: see main.js. scene: what comes along from place to place. wordsFor(place): what somewhere is called.
// begin(place): walks him in there, with what records say. packs(): the place he's in, for somebody who comes in. home(why): back to his own town.
export function createTogether({ game, scene, records, wordsFor, begin, packs, home, describe, refresh, wallsTo }) {
  const { screen, sound, particles, clean } = game
  const id = Array.from(crypto.getRandomValues(new Uint8Array(9)), (each) => each.toString(36).padStart(2, '0')).join('').slice(0, 12)
  const friends = createFriends(scene)
  // Whoever never picked anything looks like Clean always did. But not next to another one.
  let picked = Array.isArray(memory.read('look').look)
  let look = readLook(memory.read('look').look)
  const soapUp = () => {
    pickSoap(SOAPS[look[0]])
    screen.soapColor(SOAPS[look[0]])
  }
  soapUp()
  function wear(is) {
    look = readLook(is)
    picked = true
    soapUp()
    memory.write('look', { look })
  }
  let door = null
  let crew = null
  let code = ''
  let words = ''
  let bad = false
  let own = null // while he's a guest: his own town, the way he left it
  let time = 0
  let hosting = false
  const names = new Map()
  const aside = new Vector3()
  const ears = new Vector3()
  let shown = '[]' // of who is where
  const waved = new Map() // by name, when they last waved, his own too
  const voices = createVoices(sound)
  const talks = memory.read('voice') // { hold, volume: { name: how loud } }
  const mic = createMic({ hold: talks.hold === true })
  let ear = null // his own microphone: { stream, track, level(), stop() }
  let far = [] // what every voice has to get past
  let listens = 0
  let folk = {} // by name: what whoever lives here is doing, according to the computer that decides
  let folkTold = '' // and what the others heard about that last
  let retell = 0

  const nameFor = (friend) => {
    if (!names.has(friend)) names.set(friend, called(crew?.friends().find((each) => each.id === friend)?.card.look, [nameOf(look), ...names.values()]))
    return names.get(friend)
  }
  const about = (lines, friend, more = '') => (Array.isArray(lines) ? pick(lines) : lines).replace('NAME', nameFor(friend)) + more
  // A link only helps if this page is somewhere a friend can open it.
  const link = () => (/^https?:$/.test(location.protocol) && !['localhost', '127.0.0.1'].includes(location.hostname) && window.top === window ? `${location.origin}${location.pathname}#crew=${code}` : code)
  const state = () => (!door ? 'alone' : hosting ? 'hosting' : crew?.friends().length ? 'guest' : 'knocking')
  const show = () => panel.show({ state: state(), code, link: link() === code ? '' : link(), words, bad, crew: (crew?.friends() ?? []).map((each) => ({ id: each.id, name: nameFor(each.id), where: each.wobbly ? 'has a bad line' : `is ${whereIs(each.place, wordsFor(each.place), game.at())}` })) })
  function says(what, wrong = false) {
    words = what
    bad = wrong
    show()
  }

  function opens(as, host) {
    hosting = as
    names.clear()
    const make = (inviter) => createCrew({ id, host: inviter, card: { look, get practice() { return game.session().practice() }, get kept() { return game.session().theirs().kept } }, send: (to, raw, fast) => door?.send(to, raw, fast), pack: packs, recordOf: (place) => (records[place]?.room ? records[place] : null) })
    if (hosting) crew = make(id)
    door = openDoor({
      code, id, hosting,
      onMeets(who) {
        if (!hosting) crew ??= make(who)
        crew?.meets(who)
      },
      onLoses() {}, // the crew notices by itself, and it may come back
      onVoice: (who, stream) => voices.hears(who, stream),
      onHears: (who, raw) => crew?.hears(who, raw),
      onTrouble(why) {
        if (hosting && why !== 'offline') return
        if (!hosting && crew) return
        if (!hosting && why === 'offline') shut() // anything else may still work out, so he keeps knocking
        says(TROUBLE[why], true)
      },
    })
    if (hosting) crew.enter(game.session(), game.at())
  }
  function shut() {
    for (const friend of names.keys()) voices.hears(friend, null)
    ear?.stop()
    ear = null
    mic.close()
    door?.close()
    door = crew = null
    hosting = false
    friends.update(0, [], {})
    panel.mates([])
    shown = '[]'
    names.clear()
  }
  // wanted: a code that was agreed on before, for test robots.
  function invite(wanted) {
    if (door) return
    code = readCode(wanted) ?? newCode()
    opens(true)
    says('Tell a friend this code. They can come in whenever they like')
  }
  function join(text) {
    if (door) return
    const wanted = readCode(text)
    if (!wanted) return says(TROUBLE.code, true)
    code = wanted
    if (!picked) wear(anyLook().map((some, i) => (i && !some ? 1 : some)))
    panel.look(look)
    opens(false)
    says('Knocking...')
  }
  function leave() {
    if (!door) return
    crew?.leave()
    hear()
    if (door) shut()
    says('')
  }

  // --- His microphone ---
  // Only ever opened because he pressed the key. As long as he can't be heard, nothing but silence leaves this computer.
  async function openMic() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
      if (!door) return stream.getTracks().forEach((track) => track.stop())
      const audio = sound.context()
      const listener = audio.createAnalyser()
      const wave = new Float32Array((listener.fftSize = 512))
      audio.createMediaStreamSource(stream).connect(listener)
      ear = {
        stream, track: stream.getAudioTracks()[0], stop: () => stream.getTracks().forEach((track) => track.stop()),
        level() {
          listener.getFloatTimeDomainData(wave)
          return Math.min(1, Math.hypot(...wave) / 3)
        },
      }
      mic.got(true)
      heed()
      door.voice(stream)
    } catch {
      mic.got(false)
    }
    heed()
  }
  function heed() {
    if (ear) ear.track.enabled = mic.open()
    panel.mic(mic.state())
  }
  function talkKey(down) {
    if (!crew?.friends().length && !ear) return
    if (!down) {
      if (!mic.holds) return
      mic.release()
    } else {
      if (mic.press() === 'ask') openMic()
      sound.tick()
    }
    heed()
  }

  const panel = createPanel({
    hold(on) {
      mic.hold(on)
      talks.hold = on
      memory.write('voice', talks)
      heed()
    },
    volume(friend, much) {
      talks.volume = { ...talks.volume, [nameFor(friend)]: much }
      memory.write('voice', talks)
    },
    volumeOf: (friend) => talks.volume?.[nameFor(friend)] ?? 1,
    invite, join, leave, link,
    sendHome: (friend) => crew?.sendHome(friend),
    look: wear,
  })
  panel.look(look)
  panel.holds(mic.holds)
  show()
  const invited = readCode(location.hash)
  if (invited) {
    panel.open()
    panel.fill(invited)
    says('You\'re invited! Pick a look, and press Join')
  }

  // What happened to the crew since the last time.
  function hear() {
    for (const event of crew?.takeNews() ?? []) {
      const { type, who } = event
      if (type === 'joined') {
        screen.hint(about(JOINED, who), 7)
        sound.squeak(0.9)
        sound.chime()
        if (mic.state() === 'off' && !talks.told) {
          talks.told = true
          memory.write('voice', talks)
          setTimeout(() => crew && mic.state() === 'off' && screen.hint('Want to talk to each other? <kbd>M</kbd> asks for your microphone. Only your crew hears it, and nothing is recorded', 14), 7500)
        }
        panel.mic(mic.state())
        says(hosting ? 'Tell a friend this code. They can come in whenever they like' : '')
      } else if (type === 'left') {
        screen.hint(about(LEFT[event.why] ?? LEFT.home, who), 7)
        sound.sploort()
        voices.hears(who, null)
        names.delete(who)
      } else if (type === 'wobbles') screen.hint(about(WOBBLES, who), 6)
      else if (type === 'back') screen.hint(about(BACK, who), 5)
      else if (type === 'moved') event.to === game.at() ? sound.door() : screen.hint(`<b>${nameFor(who)}</b> ${goesTo(event.to, wordsFor(event.to))}`, 4)
      else if (type === 'keep') records[event.place] = event.record
      else if (type === 'more to clean') refresh()
      else if (type === 'bed') screen.hint(about(BED[event.on ? 0 : 1], who), 6)
      else if (type === 'shows') shows(who, event.what, event.about)
      else if (type === 'welcome') {
        own = { records: { ...records }, at: game.at() }
        for (const place of Object.keys(records)) if (place !== 'pockets') records[place] = {}
        says('')
        begin(event.to)
      } else if (type === 'over') {
        const { why } = event
        const guest = own
        own = null
        shut()
        if (guest) {
          Object.assign(records, guest.records)
          home(guest.at, OVER[why])
        }
        says(why === 'left' ? '' : OVER[why] ?? '', why !== 'left' && why !== 'home')
        describe()
      }
      show()
    }
  }
  function shows(who, what, more) {
    if (what === 'wave') {
      friends.wave(who)
      sound.giggle(330)
      waved.set(who, time)
      fives(who)
    }
    if (['shove', 'drag', 'rub'].includes(what) && Array.isArray(more) && more[0] === id) game.flop.feels(what, more.slice(1))
    if (what === 'dreams') screen.hint(about(DREAMS, who), 8)
    if (what === 'folk' && more?.at === game.at() && more.all && typeof more.all === 'object') folk = more.all
    if (what === 'point' && Array.isArray(more) && more.length === 3 && more.every(Number.isFinite)) {
      friends.point(who, more)
      sound.pop()
    }
  }

  // They waved at each other, and they're close enough to reach.
  function fives(who) {
    const is = crew?.here().find((each) => each.id === who)?.pose
    if (!is || time - (waved.get(who) ?? -9) > 1.6 || time - (waved.get(id) ?? -9) > 1.6) return
    aside.set((clean.body.x + is[0]) / 2, is[1] + 1.35, (clean.body.z + is[2]) / 2)
    if (Math.hypot(clean.body.x - is[0], clean.body.z - is[2]) > 2.4) return
    waved.clear()
    particles.stars(aside, 22, 0.4)
    particles.bubbles(aside, 40, 1.3)
    sound.squeak(1.5)
    sound.pop()
    clean.cheer()
    screen.hint(about(FIVES, who), 4)
  }

  // Where he is, and what he's up to, in as few numbers as possible.
  function pose({ tool, reach, free }) {
    const { body, look: { yaw, pitch }, sliding } = clean
    const session = game.session()
    const busy = session.emergency(session.chosen())?.underway
    const does = (reach ? DOES.reaches : 0) | (session.held() || game.home().holding ? DOES.carries : 0) | (session.carryingBin() ? DOES.hauls : 0) | (session.end() !== null ? DOES.lifts : 0) | (sliding ? DOES.slides : 0) | (game.flop?.down ? DOES.limp : 0) | (game.flop?.unsteady(session.soap().left) > 0.3 ? DOES.sways : 0) | (busy ? DOES.busy : 0) | (free ? 0 : DOES.away) | (session.bare() ? DOES.bare : 0)
    const lies = game.flop?.down ? game.flop.lies() : null
    if (lies) return [...lies.slice(0, 3), yaw, pitch].map(round).concat(-1, does, lies.slice(3).map(round))
    return [body.x, body.y, body.z, yaw, pitch].map(round).concat(TOOLS.indexOf(tool), does, reach ? [reach.x, reach.y, reach.z].map(round) : [])
  }

  return {
    get on() { return Boolean(crew) && !crew.over() },
    // Whether he's in somebody else's town, so nothing of that goes into his own.
    get guest() { return Boolean(own) },
    get friends() { return crew?.friends() ?? [] },
    get here() { return crew?.here() ?? [] },
    // Whether anybody is in the middle of something the morning should wait for.
    get waits() { return (crew?.friends() ?? []).some(({ pose: is }) => is && is[6] & DOES.busy) },
    own: () => own,
    // Something got finished while he was there. If he had got that far at home, it's finished there too. Says so once.
    brings(event, place, record) {
      const before = own
      if (own) own = bringsHome(own, event, { place, record })
      if (own === before) return
      memory.write(place, own.records[place] ?? {})
      screen.hint(HOME_TOO, 6)
    },
    get look() { return look },
    // Whether he got here by a friend's link.
    invited: Boolean(invited),
    // Whether he waved just now.
    get waving() { return time - (waved.get(id) ?? -9) < 0.3 },
    nameFor,
    // Who's lying around in here: { who, name, at }.
    limp: () => (crew && !crew.over() ? crew.here().filter(({ pose: is }) => is && is[6] & DOES.limp).map(({ id: who, pose: is }) => ({ who, name: nameFor(who), at: aside.clone().set(is[0], is[1], is[2]) })) : []),
    tell: (what, more) => crew && !crew.over() && crew.show(what, more),
    // Where everybody else in here stands, by who they are: { id: [x, z] }.
    spots: () => (crew && !crew.over() ? Object.fromEntries(crew.here().filter(({ pose: is }) => is).map(({ id: who, pose: is }) => [who, [is[0], is[2]]])) : {}),
    invite, join, leave, talkKey, voices, mic,
    code: () => code,
    crew: () => crew,
    body: (who) => friends.get(who),
    // He's somewhere else now, with a fresh session.
    entered(session, place) {
      folk = {}
      if (crew && !crew.over()) crew.enter(session, place)
    },
    goes(to) {
      if (crew && !crew.over()) crew.goes(to)
    },
    // Whether the next place is ready for him. If it is, that's what records say from now on.
    ready() {
      if (!crew || crew.over()) return true
      const came = crew.arrival()
      if (!came) return false
      records[came.place] = came.record ?? {}
      return true
    },
    // What he takes along: what's his, and the town everybody shares.
    pockets(theirs) {
      const came = crew && !crew.over() ? crew.arrival() : null
      return came && !hosting ? { ...theirs, ...came.town } : null
    },
    bed: (on) => crew?.bed(on),
    // What somebody who lives here should be doing now, or null if this computer may decide.
    told(name, doing) {
      if (!crew?.here().length) return null
      if (!crew.runs()) return folk[name] ?? null
      if (doing) folk[name] = doing
      return null
    },
    wave() {
      if (!crew?.friends().length) return screen.hint('Nobody to wave at. Invite a friend from the menu', 4)
      crew.show('wave')
      sound.giggle(360)
      waved.set(id, time)
      for (const each of crew.here()) fives(each.id)
      return true
    },
    point(at) {
      if (!crew?.friends().length) return false
      crew.show('point', [at.x, at.y, at.z].map(round))
      particles.stars(at, 6, 0.15)
      sound.pop()
      return true
    },
    // Somebody finished something, so everybody jumps.
    cheer: () => friends.cheer(),
    elsewhere: (type, amount) => screen.hint(pick(ELSEWHERE[type]).replace('AMOUNT', amount), 6),
    answered: (who) => screen.hint(about(ANSWERED, who), 5),
    // Every moment, also while the page is out of sight. what: { tool, reach, free }.
    pass(dt, what) {
      if (!crew) return
      crew.pass(dt, pose(what))
      if ((retell -= dt) < 0 && crew.runs() && crew.here().length) {
        const now = JSON.stringify(folk)
        if (now !== '{}') crew.show('folk', { at: game.at(), all: folk })
        retell = now === folkTold ? 3 : 0.4
        folkTold = now
      }
      hear()
    },
    draw(dt, { camera, calm }) {
      if (!crew) return
      time += dt
      const mates = crew.friends().map((each) => ({ name: nameFor(each.id), color: SOAPS[readLook(each.card.look)[0]], where: each.wobbly ? 'has a bad line' : each.bed ? 'in bed' : whereIs(each.place, wordsFor(each.place), game.at()) }))
      if (JSON.stringify(mates) !== shown) {
        shown = JSON.stringify(mates)
        panel.mates(mates)
        show()
      }
      // Nobody stands inside anybody else. They slide off each other, like soap does.
      for (const { id: who, pose: is } of crew.here()) {
        if (!is) continue
        aside.set(clean.body.x - is[0], 0, clean.body.z - is[2])
        const far = aside.length()
        if (far > APART || Math.abs(clean.body.y - is[1]) > 1) continue
        if (far < 0.02) aside.set(who < id ? 1 : -1, 0, 0.3)
        clean.drift(aside.normalize(), (APART - far) * 7 * dt)
      }
      const here = crew.here().map((each) => ({ id: each.id, name: nameFor(each.id), look: each.card.look, pose: each.pose, talking: voices.level(each.id), status: each.wobbly ? 'bad line...' : each.pose && each.pose[6] & DOES.away ? 'on a tea break' : each.bed ? 'zzz...' : '' }))
      friends.update(dt, here, { time, calm, camera, particles })
      if (ear) panel.loud(mic.open() ? ear.level() : 0)
      if ((listens -= dt) < 0) {
        listens = 0.1
        far = crew.friends().map(({ id: who, pose: is, place }) => {
          if (!is || place !== game.at()) return { id: who, away: 99, walls: 0, here: false, side: 0, volume: 1 }
          aside.set(is[0], is[1] + 1.35, is[2])
          const walls = wallsTo(aside)
          const away = aside.distanceTo(camera.position)
          return { id: who, away, walls, here: true, side: (away > 0.2 ? aside.sub(camera.position).normalize().dot(ears.set(1, 0, 0).applyQuaternion(camera.quaternion)) : 0), volume: talks.volume?.[nameFor(who)] ?? 1 }
        })
      }
      voices.update(dt, game.at(), far)
    },
  }
}
