// Talking with somebody who listens: what they ask, what Clean says back, and calming them down when they boil over.
import * as THREE from 'three'
import { mesh, painting } from './look.js'
import { CLEAN_SINGING, SONGS } from './herchats.js'
import { createSpotted } from './spotted.js'

const EARSHOT = 3.6 // walk further than this from where you were asked, and you've left it unanswered

// A little speech bubble over somebody's head: there's something to talk about.
export function createMark() {
  const draw = (paint, ink, words) => painting(256, 220, (g) => {
    g.clearRect(0, 0, 256, 220)
    g.lineWidth = 14
    g.lineJoin = 'round'
    g.strokeStyle = '#2b1745'
    g.fillStyle = paint
    g.beginPath()
    g.roundRect(18, 16, 220, 140, 62)
    g.stroke()
    g.fill()
    g.beginPath()
    g.moveTo(92, 150)
    g.lineTo(106, 206)
    g.lineTo(150, 150)
    g.stroke()
    g.fill()
    g.fillRect(84, 130, 76, 24)
    g.fillStyle = ink
    words(g)
  })
  const dots = draw('#ffffff', '#ff5f93', (g) => [72, 128, 184].forEach((x) => {
    g.beginPath()
    g.arc(x, 87, 17, 0, 7)
    g.fill()
  }))
  const angry = draw('#ff4b2e', '#ffffff', (g) => {
    g.font = '400 128px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.textAlign = 'center'
    g.fillText('!!', 128, 132)
  })
  const heart = draw('#ff5f93', '#ffffff', (g) => {
    g.beginPath()
    g.moveTo(128, 134)
    g.bezierCurveTo(50, 84, 82, 34, 128, 66)
    g.bezierCurveTo(174, 34, 206, 84, 128, 134)
    g.fill()
  })
  const looks = [dots, angry, heart].map((map) => new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false }))
  const sign = mesh(new THREE.PlaneGeometry(0.44, 0.378), looks[0], [0, 0, 0], [0, 0, 0], { cast: false, receive: false })
  sign.renderOrder = 4
  sign.visible = false
  return { sign, looks }
}

// id: whose house. who: how they talk, with lines for all of this. body: { center, radius, yaw, lid(out), heat, bump(hard), boiling, sing }.
// out: where things they give him come from. best(ask): what happens on the day they're best friends, as steps for a conversation.
export function createSmallTalk(game, { id, who, body, scene, best, out = () => body.center }) {
  const { camera, clean, particles, screen, sound, treats } = game
  const session = () => game.session()
  const { sign, looks } = createMark()
  scene.add(sign)
  const spotted = createSpotted(game, { id, who, body, scene })
  const turns = {}
  // Everything they can say about something, one after the other.
  const next = (kind) => who[kind][(turns[kind] = (turns[kind] ?? -1) + 1) % who[kind].length]
  const line = (text, speaker = who) => ({ speaker, text })
  const asked = new THREE.Vector3() // where he stood when they asked
  let mine = false // whether it's them he hasn't answered yet
  let singing = 0
  let listening = 0 // seconds they still stand there for a song, and for what they think of it
  let hears = false // whether they'd notice a song right now
  let time = 0
  const steamAt = new THREE.Vector3()
  const show = (change) => screen.friend({ name: who.name, ...session().friend(id) }, change)
  const boils = () => Boolean(session().friend(id)?.upset)
  const close = () => Boolean(best) && session().friend(id)?.best === 'ready'

  // A question that waits for an answer.
  const question = (text, replies, pick) => ({
    speaker: who, text, replies,
    pick(i) {
      mine = false
      return pick(i)
    },
  })
  const wait = (step) => [() => {
    asked.copy(clean.body)
    mine = true
    show()
    if (game.firstTime('somebody asked him something')) screen.hint('Press <kbd>1</kbd>, <kbd>2</kbd> or <kbd>3</kbd> to say something back. What you say matters!', 12)
    return 0
  }, step]

  function asking(kind) {
    const chat = session().chat(id, kind)
    if (!chat) return []
    return wait(question(chat.ask, chat.replies.map(({ say }) => ({ say })), (i) => {
      const { back, feels } = chat.replies[i]
      const react = () => {
        const came = session().reply(id, kind, i)
        show(came.feels)
        game.save()
        if (came.upset) {
          boilOver()
          return 0.9
        }
        body.bump(1.6)
        sound.fond()
        particles.hearts(body.center, came.feels > 0 ? 12 : 0)
        return Math.max(0.7, came.tip && game.pocket(out(), came.tip), came.gives ? treats.give(came.gives, out()) : 0)
      }
      const { gives, tip } = chat.replies[i]
      const keeps = tip ? spotted.keeps() : null
      return feels < 0 ? [react, line(back)] : [line(back), react, ...(gives ? [treats.line(gives)] : []), ...(keeps ? [line(keeps)] : [])]
    }))
  }

  function boilOver() {
    body.bump(3)
    sound.kettle()
    particles.steam(body.lid(steamAt), 16, 1.2)
  }
  function cool() {
    const { points } = session().friend(id)
    return (calm) => {
      if (!calm) return 0
      show(session().friend(id).points - points)
      game.save()
      sound.cooling()
      body.bump(-3)
      particles.steam(body.lid(steamAt), 40, 1.6)
      particles.hearts(body.center, 14)
      return 1.3
    }
  }
  // They boil, and there's more than one way to do something about it.
  function soothing(dare = next('dares')) {
    const ways = session().comforts(id)
    if (!ways.length) return []
    const snack = ways.find(({ way }) => way === 'snack')
    const { replies } = ways.find(({ way }) => way === 'words')
    const done = cool()
    return wait(question(dare, [
      { say: 'Sing a little song' },
      { say: 'Offer a wrapped mint', off: !snack.ready, note: snack.ready ? '' : 'none in your pocket' },
      { say: 'Find the right words' },
    ], (i) => [sing, share, speak][i]()))

    function sing() {
      const which = Math.max(0, (turns.songs = (turns.songs ?? -1) + 1)) % SONGS.length
      return [
        () => {
          sound.song(which)
          singing = 2.9
          return 0
        },
        line(SONGS[which], CLEAN_SINGING),
        () => done(session().comfort(id, 'song')?.calm),
        line(next('sungTo')),
      ]
    }
    function share() {
      return [
        () => {
          sound.crinkle()
          return treats.share('mint', () => body.center)
        },
        () => (sound.munch(), done(session().comfort(id, 'snack')?.calm)),
        line(next('minted')),
      ]
    }
    function speak() {
      return wait(question(next('well'), replies.map(({ say }) => ({ say })), (i) => {
        const { calm, back } = session().comfort(id, 'words', i)
        if (calm) return [() => done(true), line(back)]
        return [() => (boilOver(), 0.5), line(back), ...soothing(next('dareAgain'))]
      }))
    }
  }

  return {
    get boils() { return boils() },
    // Whether today is the day.
    get close() { return close() },
    asking,
    // Starts whatever there is to talk about. Says whether there was anything.
    start(onEnd) {
      const { upset } = session().friend(id)
      const steps = close() ? best((text, replies, pick) => wait(question(text, replies, pick))) : upset ? [line(upset.over === 'words' ? next('wasRude') : upset.over), ...soothing()] : session().chat(id, 'paid') ? asking('paid') : asking('small')
      if (!steps.length) return false
      screen.dismissHint()
      // One good answer can be all it takes.
      const was = close()
      screen.converse(steps, { onEnd: () => (was ? null : close() ? this.start(onEnd) : onEnd(boils())) }) // what a best friend shows him has a hint of its own
      return true
    },
    // Lines for whoever is boiling, whatever they were going to say.
    mood: (someone, kind) => (someone === who && boils() && ['waiting', 'chat', 'perfect', 'floating', 'rolling', 'running', 'poked'].includes(kind) ? who.boiling : null),
    get singing() { return singing > 0 },
    who,
    get at() { return body.center },
    // Whether they'd hear him if he sang now.
    get hears() { return hears && !screen.talking && body.center.distanceTo(clean.body) < 6 },
    // He sings to them from wherever he is, for that long.
    listens(seconds) {
      singing = seconds
      listening = seconds + 4.5
    },
    get listening() { return listening > 0 },
    // And that was the song. sung, again: what they say about it, the first time that day and later.
    serenaded({ sung, again }) {
      const was = session().friend(id).points
      const upset = boils()
      const cooled = upset ? cool() : null
      const came = session().serenade(id)
      if (!came) return
      if (came.calm) cooled(true)
      else {
        if (came.feels) show(session().friend(id).points - was)
        body.bump(1.4)
        sound.fond()
        particles.hearts(body.center, came.feels ? 14 : 5)
        game.save()
      }
      const lines = came.calm ? 'sungTo' : came.again ? again : sung
      screen.add(who, typeof lines === 'string' ? next(lines) : lines[(turns[lines[0]] = (turns[lines[0]] ?? -1) + 1) % lines.length])
    },
    // cold: true while there are bigger things going on. free: whether there's time for a chat. seen: whether they're in sight.
    update(dt, { cold, free, seen, calm }) {
      time += dt
      listening = Math.max(0, listening - dt)
      const boiling = boils() && !cold
      hears = seen && !cold
      if (boiling && seen && !screen.busy && body.center.distanceTo(clean.body) < 5 && game.firstTime('a song would help')) screen.hint(`${who.name} is <b>boiling</b>. Come closer and press <kbd>G</kbd> to sing, or go and talk`, 10)
      body.boiling = boiling
      if (mine && !screen.asking && !screen.talking) mine = false
      if (mine && screen.asking && asked.distanceTo(clean.body) > EARSHOT) {
        mine = false
        screen.leaveIt()
      }
      if (singing > 0 && (singing -= dt) > 0 && Math.random() < dt * 6) {
        const away = body.center.clone().sub(camera.position).setY(0).normalize()
        particles.notes(camera.position.clone().addScaledVector(away, 0.7).add(steamAt.set(0, -0.2, 0)), away.multiplyScalar(1.3), 1)
      }
      if (seen && body.heat > 0.3 && Math.random() < dt * 26 * body.heat) particles.steam(body.lid(steamAt), 1, 0.7)
      spotted.update(dt, { seen: seen && !cold && !boiling, calm })
      sign.visible = seen && free && !cold && !spotted.on && !screen.talking && (boiling || close() || Boolean(session().chat(id, 'paid') ?? session().chat(id, 'small')))
      if (!sign.visible) return
      sign.material = looks[boiling ? 1 : close() ? 2 : 0]
      sign.position.copy(body.center)
      sign.position.y += (body.tall ?? body.radius) + 0.34 + (calm ? 0 : 0.035 * Math.sin(time * 3.2))
      sign.quaternion.copy(camera.quaternion)
      if (!calm) sign.rotateZ(boiling ? Math.sin(time * 21) * 0.07 : Math.sin(time * 1.9) * 0.05)
    },
    showAll() {
      sign.visible = true
      spotted.showAll()
    },
    hide() {
      sign.visible = false
      spotted.reset()
    },
    spotted,
  }
}
