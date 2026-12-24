// Smidge comes along when there's nobody else, and stays home with his novel when there is. What he may do is in smidge.js, and what he looks like in smidgebody.js.
import * as THREE from 'three'
import { JOBS } from './jobs.js'
import { clamp, ease } from './look.js'
import { UPSTAIRS } from './familyhouse.js'
import { homeOf } from './homes.js'
import { createNovel } from './novel.js'
import { createSmidge } from './smidge.js'
import { createBook, createSmidgeBody } from './smidgebody.js'
import { SMIDGE } from './smidgelines.js'

const LOST = 14 // meters behind, and he finds a way of his own
const HOLDS = 1.6 // rags' worth of dirt fit into him
const SEES = 7 // meters away that he can be sent to
const MET = 'met Smidge'
// Where he sits and writes: behind the laundry basket, and next to Clean's bed at home.
const CORNERS = {
  room: { x: -2.3, y: 0, z: -1.06, turn: 1.1 },
  family: { x: 1.72, y: UPSTAIRS, z: -4.3, turn: -1.2 },
}
const NAME = 'smidge'

// crew: whatever comes along from place to place. lookedAt(ray, reach): the dirt he points at. loose(ray, reach): the thing lying there.
// inside(x, z, y): whether that's in a wall or in furniture. grab(thing): puts it into Clean's hand. friends(): who's here instead of him, by name.
export function createSidekick(game, { crew, lookedAt, loose, inside, grab, friends }) {
  const { clean, particles, say, screen, sound, world } = game
  const body = createSmidgeBody()
  const book = createBook()
  crew.add(body.root, body.drops, book.root)
  body.root.visible = body.drops.visible = book.root.visible = false
  const session = () => game.session()
  const home = () => game.home()
  const met = () => game.toldBefore(MET)
  const spot = new THREE.Vector3()
  const looks = new THREE.Vector3()
  const hands = [new THREE.Vector3(), new THREE.Vector3()]
  const center = new THREE.Vector3()
  let it = createSmidge({ at: { x: 0, z: 0 } })
  let novel = createNovel()
  let today = null // the day his notes are about
  let company = new Set() // who was here today instead of him
  let does = null // everything he can do in this session, see session.helper()
  let of = null // and whose session that is
  let here = false // whether he's in this place at all
  let writing = false
  let y = 0
  let bite = null // { id, at, stuck, shown, chew } what he's eating, and where on it
  let turn = 0
  let blocked = 0 // seconds he has been standing in a wall
  let quiet = 0
  let calls = 6 // seconds until he says psst
  let joined = false // whether friends were here a moment ago
  let looked = 0 // seconds Clean has been pointing at the same thing
  let last = ''

  const talk = (kind, wait = 4) => {
    if (quiet > 0 || (screen.busy && !['full', 'panics', 'wrung'].includes(kind))) return
    quiet = wait
    say(SMIDGE, kind)
  }
  const corner = () => CORNERS[game.at()]
  const lives = () => (homeOf(session().jobs()) === 'family' ? 'family' : 'room')
  const ground = (x, z, near) => home().plan.ground?.(x, z, near) ?? 0
  const sofa = () => session().sofa?.() ?? null
  const endOf = (id) => (String(id).startsWith('end ') ? Number(id.slice(4)) : null)
  // Just outside one of her ends.
  function beside(end) {
    const { a, b, middle } = sofa()
    const [x, z] = end ? b : a
    const far = Math.hypot(x - middle[0], z - middle[1]) || 1
    return { x: x + ((x - middle[0]) / far) * 0.34, z: z + ((z - middle[1]) / far) * 0.34 }
  }
  function letsGo() {
    if (does?.end() != null) does.letGo()
    const id = does?.held()
    if (id) does.toss({ from: [it.at.x, y + 0.4, it.at.z], to: [it.at.x + 0.2, y, it.at.z + 0.2] })
  }
  // Whatever he was at, he's back to following.
  function comes() {
    letsGo()
    it.put(it.at)
    bite = null
  }
  function appears(at, height) {
    it.put(at)
    y = height
    body.root.position.set(at.x, y, at.z)
    body.forget()
    bite = null
    blocked = 0
  }
  // Somewhere free close to Clean, behind him if there's room.
  function nearby() {
    const { x, z, y: high } = clean.body
    for (let i = 0; i < 8; i++) {
      const way = clean.look.yaw + [0, 0.8, -0.8, 1.6, -1.6, 2.4, -2.4, 3.1][i]
      const at = { x: x + Math.sin(way) * 1.25, z: z + Math.cos(way) * 1.25 }
      const { minX, maxX, minZ, maxZ } = home().plan.bounds
      if (at.x > minX && at.x < maxX && at.z > minZ && at.z < maxZ && !inside(at.x, at.z, high) && (home().water || Math.abs(ground(at.x, at.z, high) - high) < 0.6)) return at
    }
    return { x, z }
  }

  function meet() {
    const one = (text) => ({ speaker: SMIDGE, text })
    screen.converse([
      ...SMIDGE.meets.map(one),
      () => {
        sound.pop()
        body.squash(5)
        return 0.35
      },
      one(SMIDGE.shake[0]),
      () => {
        sound.pop()
        setTimeout(() => sound.pop(), 170)
        setTimeout(() => sound.squeak(5), 380)
        setTimeout(() => sound.splat(), 720)
        clean.cheer()
        body.swell(5)
        return 1.1
      },
      one(SMIDGE.shake[1]),
      ...SMIDGE.joins.map(one),
    ], {
      onEnd() {
        game.firstTime(MET)
        sound.chime()
        particles.stars(body.head, 16, 0.4)
        screen.hint(friends().length ? 'Clean just can\'t wipe him. <b>Smidge</b> helps whenever you play alone. Right now you have friends, so he stays here and writes'
          : 'Clean just can\'t wipe him. <b>Smidge</b> helps while you\'re alone: point at dirt, a sock or somebody heavy and press <kbd>Z</kbd>', 14)
        game.save()
      },
    })
  }
  function reads() {
    const { chapter, title, lines } = novel.read()
    screen.converse([{ speaker: SMIDGE, text: `Ahem. Chapter ${chapter}. "${title}."` }, ...lines.map((text) => ({ speaker: SMIDGE, text }))], { onEnd: () => { sound.chime(); game.save() } })
  }
  function wrings() {
    const much = it.wring()
    clean.reachFor(() => body.head, 0.7)
    sound.sploort()
    setTimeout(() => sound.splat(), 260)
    body.swell(-9)
    body.squash(7)
    for (let i = 0; i < 5 + much * 16; i++) particles.dust(body.head, new THREE.Vector3((Math.random() - 0.5) * 3, 1.6 + Math.random() * 1.6, (Math.random() - 0.5) * 3), 2)
    particles.bubbles(body.head, 8, 0.5)
    quiet = 0
    say(SMIDGE, 'wrung')
    novel.note('wrung')
    game.save()
  }

  // What Z would send him to do, or null if there's nothing to say about it: { words, run }.
  function order(ray) {
    if (!here || writing || !met() || !does || screen.talking || home().riding) return null
    const is = sofa()
    if (is?.carry) {
      if (is.by.includes('me') && is.by.some((by) => !by)) return holdsEnd(is.by.indexOf(null))
      for (const end of [0, 1]) {
        if (is.by[end]) continue
        const [x, z] = end ? is.b : is.a
        spot.set(x, 0.45, z)
        const along = spot.clone().sub(ray.origin).dot(ray.direction)
        if (along > 0 && along < SEES && ray.distanceToPoint(spot) < 0.5) return holdsEnd(end)
      }
    }
    const thing = it.carries || it.doing === 'fetches' ? null : loose(ray, SEES)
    if (thing) return { words: `fetch the ${thing.id.replace(/ \d+$/, '')}`, run: () => goes('fetches', { x: thing.x, z: thing.z, y: thing.y, id: thing.id }) }
    const hit = home().ready() ? lookedAt(ray, SEES) : null
    if (hit && session().cleanliness(hit.id) < 1) {
      const at = home().places[hit.id].toWorld(hit.spot)
      return { words: 'eat this', run: () => eats(hit, at) }
    }
    return it.doing === 'comes' ? null : { words: 'come', run: () => (comes(), talk('comes'), sound.pop()) }
  }
  const holdsEnd = (end) => ({ words: "hold Sofia's other end", run: () => goes('holds', { ...beside(end), y: 0, id: `end ${end}` }) })
  function goes(what, target) {
    letsGo()
    it.put(it.at)
    bite = null
    if (!it.tell(what, target)) return talk(it.full >= 1 ? 'stuffed' : 'done')
    sound.pop()
    body.squash(4)
    quiet = 0
    talk(what)
  }
  function eats(hit, at) {
    const clean1 = session().cleanliness(hit.id)
    const low = ground(at.x, at.z, clean.body.y)
    // On the floor he sits right behind it, so you can watch him eat. Anywhere else he has to stand in front, on Clean's side.
    const far = Math.hypot(clean.body.x - at.x, clean.body.z - at.z) || 1
    const side = (off) => [at.x + ((clean.body.x - at.x) / far) * off, at.z + ((clean.body.z - at.z) / far) * off]
    const behind = at.y - low < 0.25 && !inside(...side(-0.36), low)
    const [x, z] = side(behind ? -0.36 : 0.42)
    goes('cleans', { x, z, y: at.y, id: hit.id, clean: clean1 })
    if (it.doing === 'cleans') bite = { id: hit.id, at: [...hit.spot], stuck: 0, shown: 0, chew: 0 }
  }
  // The closest dirt to where his mouth is.
  function sniffs({ cols, rows, cells }, { width, height }, [x, y1]) {
    const [cx, cy] = [(x / width) * cols, (y1 / height) * rows]
    for (let far = 0; far < Math.max(cols, rows); far += Math.max(1.5, far * 0.35)) {
      const start = Math.random() * 6.3
      for (let i = 0; i < 9; i++) {
        const [col, row] = [Math.floor(cx + Math.cos(start + i * 0.7) * far), Math.floor(cy + Math.sin(start + i * 0.7) * far)]
        if (col >= 0 && row >= 0 && col < cols && row < rows && cells[row * cols + col] > 0.25) return [((col + 0.5) / cols) * width, ((row + 0.5) / rows) * height]
      }
    }
    return null
  }
  function chews(dt) {
    const place = home().places[bite.id]
    if (!place) return comes()
    const picture = session().dirtPicture(bite.id)
    if ((bite.chew -= dt) <= 0) {
      bite.chew = 0.22
      bite.to = sniffs(picture, place.size, bite.at)
      if (!screen.busy || Math.random() < 0.3) sound.munch()
    }
    if (bite.to) bite.at = bite.at.map((value, i) => value + clamp(bite.to[i] - value, -0.5 * dt, 0.5 * dt))
    const ate = does.eat({ surface: bite.id, at: bite.at, dt })
    const at = place.toWorld(bite.at, 0.02)
    bite.stuck = ate > 0 ? 0 : bite.stuck + dt
    if (ate > 0) {
      it.eats(ate / HOLDS)
      if (Math.random() < dt * 7) particles.dust(at, new THREE.Vector3(0, 0.7, 0), 1)
    }
    if ((bite.shown += dt) > 0.09) {
      bite.shown = 0
      place.show(picture)
    }
    // Once it's too far to reach, he shuffles along.
    const [dx, dz] = [at.x - it.at.x, at.z - it.at.z]
    if (it.target && Math.hypot(dx, dz) > 0.55) it.drag(it.target.x + dx * 0.4, it.target.z + dz * 0.4)
    looks.copy(at)
    if (bite.stuck > 1.6) {
      comes()
      talk('sticky')
    }
    return at
  }
  const reacts = {
    there({ id }) {
      const end = endOf(id)
      if (end === null) return
      if (does.takeEnd(end)) sound.squeak(3)
      else comes()
    },
    'picks up'({ id }) {
      if (does.grab(id)) sound.pop()
      else comes()
    },
    brings({ id }) {
      const thing = session().things().find((each) => each.id === id)
      does.toss({ from: [it.at.x, y + body.tall, it.at.z], to: [clean.body.x, clean.body.y + 0.1, clean.body.z] })
      body.squash(6)
      sound.whoosh()
      if (thing && !session().held() && !game.busyArms()) grab({ ...thing, x: it.at.x, y: y + body.tall, z: it.at.z })
      talk('brings')
    },
    panics() {
      sound.eek()
      body.squash(8)
      letsGo()
      quiet = 0
      talk('panics', 7)
      home().smells?.()
    },
    full() {
      sound.stuffed()
      body.swell(4)
      bite = null
      quiet = 0
      talk('full')
      if (game.firstTime('Smidge is full')) screen.hint('Smidge is FULL. Point at him and press <kbd>E</kbd> to wring him out', 10)
    },
    'leaves the rest'() {
      bite = null
      sound.chime()
      quiet = 0
      talk('rest')
    },
  }

  const pokeable = {
    who: SMIDGE,
    get gone() { return !here },
    get center() { return center.copy(body.head).setY(y + Math.max(0.12, body.tall * 0.55)) },
    get top() { return y + body.tall + 0.2 },
    get radius() { return 0.2 + 0.22 * body.tall + 0.06 * it.full },
    react() {
      body.squash(-7)
      body.kick((Math.random() - 0.5) * 20, 9)
      sound.squeak(4)
      if (!met() && !screen.talking) meet()
    },
  }

  return {
    pokeables: [pokeable],
    order,
    get here() { return here },
    get grip() { return spot.copy(body.head).setY(body.head.y + 0.1) },
    get doing() { return it.doing },
    get full() { return it.full },
    // Whether somebody could take the other end of something.
    get helps() { return here && met() && !writing },
    get at() { return { ...it.at, y } },
    novel: () => novel,
    // What E would do with him.
    hand(ray) {
      if (!here || screen.talking || ray.distanceToPoint(pokeable.center) > pokeable.radius || pokeable.center.distanceTo(ray.origin) > 2.6) return null
      if (!met()) return { words: 'talk to that stain', run: meet }
      if (it.full > 0.3) return { words: 'wring out Smidge', run: wrings }
      if (novel.unread) return { words: "hear Smidge's new page", run: reads }
      return writing ? { words: 'talk to Smidge', run: () => say(SMIDGE, 'writes') } : null
    },
    // What the crosshair says about Z. Only if he's been pointing at it for a moment, and not while he's wiping it himself.
    offer(ray, dt, busy) {
      const job = busy ? null : order(ray)
      looked = job && job.words === last ? looked + dt : 0
      last = job?.words ?? ''
      return job && looked > 0.35 ? `<kbd>Z</kbd> Smidge: ${job.words}` : ''
    },
    call(ray) {
      if (!met()) return
      if (writing || !here) return screen.hint(friends().length ? 'Smidge is at home, writing. You have friends for that now' : 'Smidge can\'t come right now', 5)
      const job = order(ray)
      if (job) return job.run()
      sound.pop()
      talk('comes')
      if (Math.hypot(it.at.x - clean.body.x, it.at.z - clean.body.z) > 4) appears(nearby(), clean.body.y)
    },
    // Something happened that belongs in a novel.
    hears(event) {
      if (event.type === 'paid') novel.note('job', JOBS[event.job]?.who.name)
      if (event.type === 'solved') novel.note('solved', Object.values(JOBS).flatMap(({ problems = [] }) => problems).find(({ id }) => id === event.problem)?.words ?? 'Something terrible')
      if (event.type === 'delivered') novel.note('sofa')
      if (event.type === 'tipped') novel.note('tipped')
      if (event.type === 'promoted') novel.note('rank', event.name)
      if (event.type === 'won') novel.note('boss', 'Cleaner')
      if (event.type === 'crash') novel.note('crash')
      if (event.type === 'flopped') {
        novel.note('flop')
        if (here && met() && !writing) quiet = 0, talk('flopped', 8)
      }
      if (event.type === 'finished' && session().clock().phase === 'night') novel.note('night')
      if (event.type === 'delivered' || event.type === 'tipped') if (it.doing === 'holds') comes()
    },
    // Clean walked in somewhere.
    entered() {
      of = null
      does = null
      joined = friends().length > 0
      const at = !met() || joined ? corner() : null
      writing = Boolean(at) && met() && joined
      here = at ? !met() || game.at() === lives() : met() && !joined
      if (!here) return
      if (at) {
        appears(at, at.y)
        turn = at.turn
      } else appears(nearby(), clean.body.y)
    },
    load(saved) {
      it = createSmidge({ at: it.at, saved: saved?.body })
      novel = createNovel(saved?.novel)
      today = Number.isFinite(saved?.today) ? saved.today : null
      company = new Set(Array.isArray(saved?.company) ? saved.company.filter((name) => typeof name === 'string').slice(0, 3) : [])
    },
    save: () => ({ body: it.save(), novel: novel.save(), today, company: [...company] }),

    update(dt, { mouth, time, free }) {
      const calm = world.calm
      const day = session().day()
      today ??= day
      const others = friends()
      for (const name of others) company.add(name)
      if (day !== today) {
        if (met()) novel.write({ day: today, friends: [...company] })
        today = day
        company = new Set(others)
        if (met() && here && !writing) quiet = 0, talk('page')
      }
      if (others.length > 0 !== joined) {
        const was = here
        if (others.length && met() && was) {
          letsGo()
          quiet = 0
          say(SMIDGE, 'home', false)
        }
        this.entered()
      }
      if (of !== session()) {
        of = session()
        does = met() && here && !writing ? of.helper(NAME) : null
      } else if (does && writing) {
        of.dismiss(NAME)
        does = null
      } else if (!does && met() && here && !writing) does = of.helper(NAME)
      body.root.visible = here
      if (!here) body.drops.visible = false
      const at = corner()
      book.root.visible = Boolean(at) && met() && game.at() === lives()
      if (book.root.visible) {
        book.root.position.set(at.x + Math.sin(at.turn) * 0.36, at.y + 0.01, at.z + Math.cos(at.turn) * 0.36)
        book.root.rotation.y = at.turn + Math.PI
        book.update(dt, { writing, calm })
      }
      if (!here) return
      quiet = Math.max(0, quiet - dt)
      if (home().water && met() && !writing && free && !screen.busy && !screen.talking && game.firstTime('Smidge in a bubble')) talk('bubble')

      const { x: bx, y: by, z: bz } = clean.body
      const swims = Boolean(home().water)
      const rides = Boolean(home().riding)
      let reach = 0
      let toward = [0, 0]
      let holds = null
      looks.copy(world.camera.position)
      if (!writing && met()) {
        // On the way he's thin enough for any wall. Standing in one is another matter.
        const door = inside(it.at.x, it.at.z, y)
        const end = it.doing === 'holds' ? endOf(it.target.id) : null
        if (end !== null) {
          if (!sofa() || (does.end() === null && sofa().by[end])) comes()
          else it.drag(...Object.values(beside(end)))
        }
        const target = it.target
        const events = it.pass(free || end !== null ? dt : 0, {
          boss: clean.body, door, clean: it.doing === 'cleans' ? session().cleanliness(target.id) : 0,
          sponges: screen.talking ? [] : sponges(), // he won't scream through somebody else's story
        })
        for (const event of events) reacts[event.type]?.(event)
        if (rides) Object.assign(it.at, { x: bx + Math.sin(clean.look.yaw) * 0.6, z: bz + Math.cos(clean.look.yaw) * 0.6 })
        else if (Math.hypot(it.at.x - bx, it.at.z - bz) > LOST && it.doing !== 'holds') {
          const from = it.doing
          appears(nearby(), by)
          body.squash(6)
          sound.pop()
          if (from !== 'comes' || Math.random() < 0.4) talk('lost', 20)
        }
        blocked = door && !it.pace ? blocked + dt : 0
        if (blocked > 0.3 && it.doing === 'comes') appears(nearby(), by)
        // How high up he is: the floor under him, or wherever Clean floats.
        const aims = it.doing === 'comes' || !it.target ? by : it.target.y
        const floor = swims ? Math.max(ground(it.at.x, it.at.z, aims), aims - 0.35) : rides ? by + 0.3 : ground(it.at.x, it.at.z, aims + 0.1)
        y = Math.abs(floor - y) > 3 ? floor : ease(y, floor, 12, dt)

        const mouthful = it.eating && bite && free ? chews(dt) : null
        const goal = mouthful ?? (it.doing === 'fetches' && !it.carries ? spot.set(target.x, target.y, target.z) : null)
        if (goal && Math.hypot(goal.x - it.at.x, goal.z - it.at.z) < 1.2) {
          reach = Math.max(0, goal.y - y + 0.1)
          const [dx, dz] = [goal.x - it.at.x, goal.z - it.at.z]
          const [s, c] = [Math.sin(turn), Math.cos(turn)]
          toward = [(dx * c - dz * s) * 0.7, (dx * s + dz * c) * 0.7]
          looks.copy(goal)
        }
        if (does?.end() != null) {
          const [x, z] = does.end() ? sofa().b : sofa().a
          const [dx, dz] = [x - it.at.x, z - it.at.z]
          const long = Math.hypot(dx, dz) || 1
          holds = hands
          reach = 0.86 // so he can look over her
          hands.forEach((hand, i) => hand.set(x - (dz / long) * (i ? -0.26 : 0.26), y + 0.4, z + (dx / long) * (i ? -0.26 : 0.26)))
        }
        const facing = it.pace > 0.05 ? it.turn : holds || goal ? Math.atan2((goal ?? hands[0]).x - it.at.x, (goal ?? hands[0]).z - it.at.z) : Math.atan2(bx - it.at.x, bz - it.at.z)
        turn += Math.atan2(Math.sin(facing - turn), Math.cos(facing - turn)) * (1 - Math.exp(-9 * dt))
        // Somebody stepped on him.
        if (it.doing === 'comes' && Math.hypot(bx - it.at.x, bz - it.at.z) < 0.34 && Math.abs(by - y) < 0.4 && body.tall > 0.35 && !rides) {
          body.squash(-9)
          sound.squeak(8)
          talk('stepped', 9)
        }
      } else if (!met() && free && !screen.talking && !screen.busy && session().practice() > 0 && (calls -= dt) < 0) {
        calls = 45
        say(SMIDGE, 'psst')
        body.squash(6)
      }
      body.root.position.set(it.at.x, y, it.at.z)
      body.root.rotation.y = turn
      if (writing) looks.copy(book.root.position)
      const speaks = mouth.speaker === SMIDGE
      if (speaks) looks.copy(world.camera.position)
      body.update(dt, {
        flat: (it.flat && it.pace > 0) || (!met() && !speaks && !screen.talking && Math.hypot(bx - it.at.x, bz - it.at.z) > 2.4),
        size: it.size, full: it.full, walking: it.pace, reach, toward, hands: holds, open: speaks ? mouth.open : 0,
        chewing: Boolean(it.eating && bite), bows: Boolean(it.eating && bite) && reach < 0.3, scared: it.scared, happy: false, lookAt: looks, bubble: swims, calm, time,
      })
    },
  }

  // Whatever around here has holes in it, on his floor.
  function sponges() {
    const { scene } = home()
    scene.userData.sponges ??= (() => {
      const found = []
      scene.traverse((part) => part.userData.sponge && found.push(part))
      return found
    })()
    return scene.userData.sponges.filter((part) => part.visible && part.parent).map((part) => part.getWorldPosition(new THREE.Vector3())).filter((at) => Math.abs(at.y - y) < 1.9)
  }
}
