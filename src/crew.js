// A crew: a few computers that play in one town together. Who's in it, who is where, and how everybody hears what everybody does. No graphics and no network in here.
// Everybody has the whole game. The inviter's computer is in the middle: everybody talks to that one, and it passes things on.
import { createLine } from './steady.js'

export const VERSION = 1 // of what they say to each other. Two games that don't speak the same language can't play together.
export const MOST = 4 // friends, the inviter too
const TELLS_EVERY = 0.08 // seconds between two bundles of deeds
const MOVES_EVERY = 1 / 15 // and between two looks at where somebody stands
const CHECKS_EVERY = 4
const KEEPS_EVERY = 30 // and between two copies of a place for the inviter, who isn't there
const WOBBLES_AFTER = 5 // seconds without a sign of life
const GONE_AFTER = 25
const PATIENCE = 4 // seconds until somebody else's copy has to do

// What counts for everybody, wherever they are. Anything else only matters to whoever is in the same place.
const TOWNWIDE = new Set(['settled', 'accept', 'party', 'note', 'bless', 'find', 'out', 'met', 'soaped', 'cameBy', 'rings', 'missed', 'answer', 'dawn', 'slept', 'wake', 'over', 'beaten'])

// id: what this computer is called. host: the inviter's, which can be the same one. card: what the others may know about him: { name, look, practice, kept }.
// send(to, raw, fast): puts something on the wire.
// pack(): the place he's in, for somebody who comes in. recordOf(place): what the inviter remembers of a place nobody is in.
// What somebody has with them that matters to the others: how good they are, and the tools they share.
const brings = ({ practice, kept }) => ({ practice, kept })
export function createCrew({ id, host, card, send, pack, recordOf = () => null }) {
  const hosting = id === host
  const lines = new Map() // by name: the computers this one talks to
  const friends = new Map() // by name, in the order they came: { id, card, place, pose, bed, wobbly }
  const counts = new Map() // how many deeds of everybody's arrived here
  const banned = new Set()
  let news = []
  let mine = 0 // deeds of his own
  let session = null
  let place = null // where he is, or null while he's on his way
  let going = null // { to, waited, early, arrival } on his way
  let asked = [] // whoever waits for a place somebody else has to pack: { who, place, from, waited }
  let telling = 0
  let moving = 0
  let checking = 0
  let keeping = 0
  let over = false
  let inBed = false

  const tell = (event) => news.push(event)
  const order = () => (hosting ? [id, ...friends.keys()] : [host, ...[...friends.keys(), id].filter((who) => who !== host).sort()])
  const whereIs = (who) => (who === id ? place : friends.get(who)?.place)
  // Whose computer decides what happens by itself in a place: always the first one there, in an order everybody agrees on.
  const runs = (where) => order().find((who) => whereIs(who) === where) ?? null
  const everybody = (not) => (hosting ? [...lines.keys()].filter((who) => who !== not && friends.has(who)) : [host])
  const say = (m, not) => { for (const who of everybody(not)) lines.get(who)?.say(m) }
  const lead = () => session?.follows({ town: !hosting, place: place !== null && runs(place) !== id })

  function line(who) {
    if (!lines.has(who)) {
      lines.set(who, createLine({
        send: (raw, fast) => send(who, raw, fast),
        heard: (m) => heard(who, m),
        glimpsed(m) {
          if (hosting) for (const each of everybody(who)) lines.get(each)?.flash([who, m[1]])
          const friend = friends.get(hosting ? who : m[0])
          if (friend) friend.pose = m[1]
        },
      }))
    }
    return lines.get(who)
  }

  function meet(who, about, where) {
    friends.set(who, { id: who, card: about, place: where, pose: null, bed: false, wobbly: false })
    counts.set(who, 0)
    session?.join(who, brings(about))
    lead()
  }
  function lose(who, why) {
    if (!friends.has(who)) return
    const friend = friends.get(who)
    friends.delete(who)
    counts.delete(who)
    session?.leave(who)
    lead()
    tell({ type: 'left', who, card: friend.card, why })
    if (!hosting) return
    if (why !== 'sent home') lines.delete(who) // or he'd never hear about it
    for (const each of asked.filter(({ from }) => from === who)) deliver(each, null)
    asked = asked.filter((each) => each.who !== who && each.from !== who)
    say({ is: 'left', who, why })
    everybodyAsleep()
  }
  function end(why) {
    if (over) return
    over = true
    session?.share(false)
    session?.follows({ town: false, place: false })
    for (const who of friends.keys()) session?.leave(who)
    friends.clear()
    tell({ type: 'over', why })
  }

  // --- What somebody did ---
  function happens({ who, at, first, deeds }, from) {
    const passes = [] // whatever the inviter agrees with
    deeds.forEach((deed, i) => {
      counts.set(who, first + i)
      const here = place !== null && at === place
      if (!here && !TOWNWIDE.has(deed[0])) return passes.push(deed)
      if (session.happened(who, deed, { final: !hosting }) !== false) passes.push(deed)
      else passes.push(['nothing'])
    })
    if (hosting && passes.length) say({ is: 'did', who, at, first, deeds: passes }, from)
  }
  function tells() {
    const deeds = session?.takeDeeds() ?? []
    if (!deeds.length) return
    say({ is: 'did', who: id, at: place, first: mine + 1, deeds })
    mine += deeds.length
  }

  // --- Comparing ---
  const seen = () => ({ ...Object.fromEntries(counts), [id]: mine })
  // Two of them can only compare when both know exactly the same.
  const level = (theirs) => Object.entries(theirs).every(([who, count]) => (who === id ? mine : counts.get(who) ?? 0) === count) && !session.hasDeeds()
  function check() {
    const [about, town] = [session.checkup(id), hosting]
    const { town: book, ...rest } = about
    if (runs(place) === id) say({ is: 'check', from: id, at: place, seen: seen(), about: town ? about : rest })
    else if (town) say({ is: 'check', from: id, at: null, seen: seen(), about: { town: book } })
  }
  function checked({ from, at, seen: theirs, about }) {
    if (!session || !level(theirs)) return
    const here = at !== null && at === place
    if (!here && !about.town) return
    if (session.adopt(here ? about : { town: about.town }, id)) tell({ type: 'more to clean' })
    const some = here ? session.astray(about) : []
    if (some.length) reach(from, { is: 'ask', who: id, some })
  }
  // Says something to one of them, by way of the inviter if that's what it takes.
  function reach(who, m) {
    if (hosting || who === host) return line(who).say(m)
    line(host).say({ is: 'pass', to: who, m })
  }

  // --- Coming, going and packing ---
  function packed() {
    tells() // whatever is in there, they've heard about
    return JSON.parse(JSON.stringify(pack()))
  }
  function everythingAbout(where) {
    const record = where === place ? packed() : recordOf(where)
    return { place: where, record, town: session.town(), seen: seen() }
  }
  // Somebody wants to know what a place looks like by now.
  function wants(who, where) {
    const from = order().find((each) => each !== who && whereIs(each) === where)
    if (!from || from === id) return deliver({ who, place: where }, null)
    asked.push({ who, place: where, from, waited: 0 })
    line(from).say({ is: 'pack', who, place: where })
  }
  function deliver({ who, place: where }, record, theirs) {
    asked = asked.filter((each) => each.who !== who)
    const all = everythingAbout(where)
    if (record) Object.assign(all, { record, seen: theirs })
    if (who === id) arrives(all)
    else line(who).say({ is: 'place', ...all })
  }
  function arrives(all) {
    if (going?.to === all.place) going.arrival = all
  }
  function moved(who, to) {
    const friend = friends.get(who)
    if (!friend) return
    friend.place = to
    friend.pose = null
    session?.leave(who) // whatever he was holding stays there
    session?.join(who, brings(friend.card))
    lead()
    tell({ type: 'moved', who, to })
  }

  // --- Sleep ---
  // The night is over as soon as nobody is left to stay up.
  function everybodyAsleep() {
    if (!hosting || !session || !inBed || [...friends.values()].some(({ bed }) => !bed)) return
    session.skipNight()
    inBed = false
    for (const friend of friends.values()) friend.bed = false
  }

  function heard(from, m) {
    if (over) return
    const who = hosting ? from : m.who
    if (m.is === 'hello') return hello(from, m)
    if (hosting && !friends.has(from)) return
    if (m.is === 'did') {
      if (hosting) m = { ...m, who }
      if (!session || going) return void going?.early.push(m)
      return happens(m, from)
    }
    if (m.is === 'check') {
      if (hosting) say(m, from)
      return checked(m)
    }
    if (m.is === 'pass') return void (m.to === id ? heard(from, m.m) : line(m.to).say({ ...m.m }))
    if (m.is === 'ask') return m.some.forEach((some) => session?.surface(some) && reach(m.who, { is: 'surface', at: place, id: some, seen: seen(), was: session.surface(some) }))
    if (m.is === 'surface') return void (session && m.at === place && level(m.seen) && session.replace(m.id, m.was))
    if (m.is === 'show') {
      if (hosting) say({ ...m, who }, from)
      return tell({ type: 'shows', who, what: m.what, about: m.about })
    }
    if (m.is === 'bed') {
      const friend = friends.get(who)
      if (friend) friend.bed = m.on
      tell({ type: 'bed', who, on: m.on })
      if (hosting) say({ is: 'bed', who, on: m.on }, from)
      return everybodyAsleep()
    }
    if (m.is === 'moves') {
      if (m.record) keeps(m.from, m.record)
      for (const each of asked.filter((some) => some.from === who && some.place === m.from)) deliver(each, m.record, m.seen)
      if (hosting) say({ is: 'moves', who, to: m.to }, from)
      moved(who, m.to)
      if (hosting) wants(who, m.to)
      return
    }
    if (m.is === 'keep') return keeps(m.place, m.record)
    if (m.is === 'pack') {
      const record = place === m.place ? packed() : null
      return line(host).say({ is: 'packed', who: m.who, place: m.place, record, seen: seen() })
    }
    if (m.is === 'packed') return void (asked.some((each) => each.who === m.who && each.place === m.place) && deliver(m, m.record, m.seen))
    if (m.is === 'bye') return hosting ? lose(from, 'home') : end('home')
    // Only the inviter says these.
    if (hosting) return
    if (m.is === 'sorry') return end(m.why)
    if (m.is === 'welcome') return welcome(m)
    if (m.is === 'place') return arrives(m)
    if (m.is === 'came') {
      meet(m.who, m.card, m.place)
      return tell({ type: 'joined', who: m.who, card: m.card })
    }
    if (m.is === 'left') return lose(m.who, m.why)
  }
  const keeps = (where, record) => hosting && record && tell({ type: 'keep', place: where, record })

  // Somebody knocks.
  function hello(from, { version, card: about }) {
    if (!hosting || friends.has(from)) return
    const why = version !== VERSION ? 'version' : banned.has(from) ? 'sent home' : friends.size >= MOST - 1 ? 'full' : null
    if (why) return line(from).say({ is: 'sorry', why })
    const at = place ?? going?.to
    tells()
    const others = [{ id, card, place: at }, ...[...friends.values()].map((each) => ({ id: each.id, card: each.card, place: each.place }))]
    meet(from, about, at)
    say({ is: 'came', who: from, card: about, place: at }, from)
    line(from).say({ is: 'welcome', crew: others, ...(place === null ? { place: at, record: recordOf(at), town: session.town(), seen: seen() } : everythingAbout(at)) })
    tell({ type: 'joined', who: from, card: about })
  }
  function welcome({ crew, ...arrival }) {
    for (const each of crew) friends.set(each.id, { ...each, pose: null, bed: false, wobbly: false })
    going = { to: arrival.place, waited: 0, early: [], arrival }
    tell({ type: 'welcome', to: arrival.place })
  }

  return {
    id, hosting,
    // There's a line to somebody now. Whoever comes in introduces himself.
    meets(who) {
      if (over) return
      if (hosting && !friends.has(who)) lines.delete(who) // somebody new, or somebody who starts all over
      const known = lines.has(who)
      line(who)
      if (!hosting && !known) line(who).say({ is: 'hello', version: VERSION, card })
    },
    hears(who, raw) {
      if (over || !raw || typeof raw !== 'object') return
      if (raw.gone && who === host) return end('lost')
      // Somebody who thinks he's still in the crew. He was away for too long.
      if (hosting && !friends.has(who) && raw.n > 1 && !lines.has(who)) return send(who, { gone: 1 }, false)
      if (hosting || lines.has(who)) line(who).hears(raw)
    },

    // He's in a place, with a fresh session for it. Everybody else is there too now, as far as this session cares.
    enter(fresh, where) {
      session = fresh
      const { early = [], arrival } = going ?? {}
      place = where
      going = null
      session.share()
      for (const { id: who, card: about } of friends.values()) session.join(who, brings(about))
      lead()
      // What they did in the meantime, unless that was packed already.
      if (arrival?.seen) for (const [who, count] of Object.entries(arrival.seen)) if (who !== id) counts.set(who, count)
      for (const m of early) {
        const known = counts.get(m.who) ?? 0
        const skip = Math.max(0, known - m.first + 1)
        if (skip < m.deeds.length) happens({ ...m, first: m.first + skip, deeds: m.deeds.slice(skip) }, m.who)
      }
      checking = CHECKS_EVERY / 2
    },
    // He walks out of a door. The next place is ready as soon as arrival() has something.
    goes(to) {
      tells()
      const from = place
      const last = runs(from) === id && ![...friends.values()].some((each) => each.place === from)
      const record = !hosting && last ? packed() : null
      place = null
      going = { to, waited: 0, early: [], arrival: null }
      if (hosting) {
        say({ is: 'moves', who: id, to })
        friends.size ? wants(id, to) : arrives(everythingAbout(to))
      } else say({ is: 'moves', from, to, record, seen: seen() })
    },
    // What it looks like where he's going: { place, record, town }, or null as long as nobody has said so.
    arrival: () => going?.arrival ?? null,

    // where: what the others see of him, as a short list of numbers.
    pass(dt, where) {
      if (over) return
      for (const each of lines.values()) each.pass(dt)
      for (const [who, each] of [...lines]) {
        const friend = friends.get(who)
        if (!friend) continue
        const wobbly = each.silent() > WOBBLES_AFTER
        if (wobbly !== friend.wobbly) tell({ type: wobbly ? 'wobbles' : 'back', who, card: friend.card })
        friend.wobbly = wobbly
        if (each.silent() > GONE_AFTER) hosting ? lose(who, 'lost') : end('lost')
      }
      if (over || !session) return
      for (const each of asked) if ((each.waited += dt) > PATIENCE) deliver(each, null)
      if (place === null) return
      if ((telling += dt) >= TELLS_EVERY) {
        telling = 0
        tells()
      }
      if (where && (moving += dt) >= MOVES_EVERY) {
        moving = 0
        for (const who of everybody()) lines.get(who)?.flash([id, where])
      }
      if (friends.size && (checking += dt) >= CHECKS_EVERY) {
        checking = 0
        tells()
        check()
      }
      if (!hosting && whereIs(host) !== place && runs(place) === id && (keeping += dt) >= KEEPS_EVERY) {
        keeping = 0
        say({ is: 'keep', place, record: packed() })
      }
    },
    // What everybody notices: joined, left, moved, wobbles, back, shows, bed, keep, welcome, 'more to clean' and over.
    takeNews() {
      const some = news
      news = []
      return some
    },
    // Waving, pointing and whatever else is only for looking at.
    show: (what, about) => say({ is: 'show', who: id, what, about }),
    // He's in bed, or he got up again. Morning comes once everybody is.
    bed(on) {
      inBed = on
      say({ is: 'bed', who: id, on })
      everybodyAsleep()
    },
    friends: () => [...friends.values()],
    here: () => [...friends.values()].filter((each) => place !== null && each.place === place),
    // Whether this computer decides what happens by itself where he is.
    runs: () => runs(place) === id,
    // The inviter sends somebody home, and they can't come back in.
    sendHome(who) {
      if (!hosting || !friends.has(who)) return
      banned.add(who)
      line(who).say({ is: 'sorry', why: 'sent home' })
      lose(who, 'sent home')
    },
    leave() {
      if (over) return
      tells()
      say({ is: 'bye' })
      end('left')
    },
    over: () => over,
  }
}
