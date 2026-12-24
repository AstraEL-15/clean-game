// The little things people give Clean: what they look like, and what happens when he uses one.
import * as THREE from 'three'
import { GooglyEye, box, clamp, group, mesh, painting, smooth, toon } from './look.js'
import { TREAT_WHO as WHO } from './munchlines.js'
import { MUNCHIES } from './munchies.js'
import { popcornShape } from './corncob.js'

const LAST = 1.15 // seconds it takes to use one
const HELD = 0.2 // seconds he holds the key before he gets to choose
const OPENS = 0.42 // when the wrapper comes off
const CRUNCH = [0.62, 0.8, 0.98]

// A mint with a cap, a chain and a record deal.
function mint() {
  const swirl = painting(256, 128, (g) => {
    g.fillStyle = '#ffffff'
    g.fillRect(0, 0, 256, 128)
    g.fillStyle = '#7fe3c4'
    for (let i = 0; i < 6; i++) {
      g.beginPath()
      g.moveTo(i * 42.7, 0)
      g.bezierCurveTo(i * 42.7 + 40, 40, i * 42.7 - 10, 90, i * 42.7 + 24, 128)
      g.lineTo(i * 42.7 + 45, 128)
      g.bezierCurveTo(i * 42.7 + 12, 90, i * 42.7 + 62, 40, i * 42.7 + 21, 0)
      g.fill()
    }
  })
  const foil = toon(0xff9dc2, { rim: 0.9, side: THREE.DoubleSide })
  const gold = toon(0xffc21a, { rim: 0.9 })
  const ink = toon(0x2b1745, { rim: 0.6 })
  const paper = [-1, 1].map((side) => {
    const twist = new THREE.ConeGeometry(0.036, 0.055, 9, 1, true)
    const p = twist.attributes.position
    for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setY(i, p.getY(i) + (i % 2) * 0.012)
    return mesh(twist, foil, [side * 0.076, 0, 0], [0, 0, side * (Math.PI / 2)])
  })
  const ball = mesh(new THREE.SphereGeometry(0.055, 26, 18), toon(0xffffff, { map: swirl, rim: 0.7 }))
  const eyes = [-0.02, 0.02].map((x) => {
    const eye = new GooglyEye(0.017, 0xb8f2df)
    eye.position.set(x, 0.008, 0.047)
    return eye
  })
  const cap = group(
    mesh(new THREE.SphereGeometry(0.057, 22, 10, 0, 6.3, 0, 1.25), ink),
    mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.006, 20).scale(1, 1, 1.25), ink, [0.03, 0.022, 0.04], [0.15, 0, -0.1]),
  )
  cap.rotation.set(-0.18, 0, 0.16)
  const chain = Array.from({ length: 9 }, (_, i) => mesh(new THREE.SphereGeometry(0.0062, 8, 6), gold, [Math.sin((i - 4) * 0.3) * 0.047, -0.03 - Math.cos((i - 4) * 0.3) * 0.013, 0.037]))
  const smile = mesh(new THREE.TorusGeometry(0.014, 0.0036, 6, 14, Math.PI), ink, [0.004, -0.014, 0.053], [0, 0, Math.PI])
  return { root: group(ball, ...paper, ...eyes, cap, ...chain, smile), paper, eyes }
}

// A clean rag that hasn't breathed since the factory.
function sealed() {
  const label = painting(200, 60, (g) => {
    g.fillStyle = '#ff5f93'
    g.fillRect(0, 0, 200, 60)
    g.fillStyle = '#ffffff'
    g.font = '400 38px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.textAlign = 'center'
    g.fillText('SEALED!', 100, 43)
  })
  const cloth = toon(0xffd21f, { rim: 0.4 })
  const rag = group(...[0, 1, 2].map((i) => mesh(box(0.13, 0.036, 0.05, 0.015, 0.004), cloth, [0, -0.045 + i * 0.036, 0], [0, 0, (i - 1) * 0.04])))
  const plastic = new THREE.MeshBasicMaterial({ color: 0xd6f4ff, transparent: true, opacity: 0.34, depthWrite: false })
  const bag = mesh(box(0.18, 0.19, 0.075, 0.03), plastic, [0, 0, 0], [0, 0, 0], { cast: false, receive: false })
  bag.renderOrder = 2
  const top = mesh(box(0.185, 0.05, 0.05, 0.014), toon(0xffffff, { map: label }), [0, 0.098, 0])
  const eyes = [-0.026, 0.026].map((x) => {
    const eye = new GooglyEye(0.021, 0xffd21f)
    eye.position.set(x, 0.004, 0.034)
    return eye
  })
  return { root: group(rag, bag, top, ...eyes), paper: [bag, top], eyes }
}

// A paper bag with a tie. What's in it is family.
function bag() {
  const stripes = painting(256, 128, (g) => {
    for (let i = 0; i < 12; i++) {
      g.fillStyle = i % 2 ? '#ffffff' : '#ff4f5e'
      g.fillRect(i * 21.34, 0, 22, 128)
    }
  })
  const ink = toon(0x2b1745, { rim: 0.6 })
  const pop = toon(0xfff6dc, { rim: 0.5, grain: 0.15 })
  const sack = mesh(new THREE.CylinderGeometry(0.062, 0.046, 0.13, 20), toon(0xffffff, { map: stripes, rim: 0.4 }), [0, -0.025, 0])
  const heap = Array.from({ length: 11 }, (_, i) => mesh(popcornShape(0.021 + (i % 3) * 0.003), pop, i < 7 ? [Math.cos(i * 0.9) * 0.042, 0.045 + (i % 2) * 0.006, Math.sin(i * 0.9) * 0.042] : [Math.cos(i * 1.6) * 0.018, 0.066, Math.sin(i * 1.6) * 0.018], [i, i * 2, 0]))
  const eyes = [-0.021, 0.021].map((x) => {
    const eye = new GooglyEye(0.018, 0xff4f5e, { sleepy: 0.4 })
    eye.position.set(x, 0.002, 0.052)
    return eye
  })
  const hat = group(mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.006, 22), ink), mesh(new THREE.CylinderGeometry(0.029, 0.033, 0.034, 20), ink, [0, 0.019, 0]), mesh(new THREE.CylinderGeometry(0.0345, 0.0345, 0.009, 20), toon(0xff5f93), [0, 0.008, 0]))
  hat.position.set(0.006, 0.092, 0)
  hat.rotation.set(0.1, 0, -0.16)
  const tie = [mesh(new THREE.ConeGeometry(0.012, 0.045, 4), ink, [0, -0.058, 0.052]), mesh(new THREE.TorusGeometry(0.012, 0.003, 6, 14, Math.PI), ink, [0, -0.028, 0.055])]
  return { root: group(sack, ...heap, ...eyes, hat, ...tie), paper: [hat], eyes }
}

const MADE = { mint, popcorn: bag, 'fresh rag': sealed, ...MUNCHIES }
const edible = (kind) => !['fresh rag', 'plaster'].includes(kind) // whether it goes in his mouth

// crew: what comes along from place to place. holding: which tool is in his hand. take: puts one there.
export function createTreats(game, { crew, holding, take }) {
  const { camera, cash, clean, particles, screen, sound } = game
  const own = Object.fromEntries(Object.entries(MADE).map(([kind, make]) => [kind, make()])) // the ones he uses up himself
  for (const { root } of Object.values(own)) {
    root.visible = false
    crew.add(root)
  }
  let using = null // { kind, t } while he is at it
  let eaten = 0
  let coming = [] // what's still floating over to him
  let since = 0 // seconds the key has been down, or 0
  let introduces = null // who came along with his pay and hasn't said hello yet
  let sharing = null // { t, to } while a mint is on its way to somebody else
  const spot = new THREE.Vector3()
  const from = new THREE.Vector3()

  // What to say when he digs around in there for nothing.
  function nothing(session) {
    if (Object.keys(session.pocket()).length) return screen.hint('Nothing wrong with Clean. <kbd>Hold F</kbd> to look at what is in your pocket', 5)
    if (session.errand()) return screen.hint('That parcel is not for you. Somebody has it hanging over their door already', 6)
    screen.hint('Nothing in your pocket yet. People feed you when a job is done, and they give you things if they like what you say', 7)
  }
  // Reaches into his pocket for one of them. Says whether he took it.
  function reach(kind) {
    const session = game.session()
    if (using || sharing || !session.use(kind)) return false
    using = { kind, t: 0 }
    eaten = 0
    screen.dismissHint()
    sound.pop()
    own[kind].paper.forEach((part) => (part.visible = true))
    clean.reachFor(() => spot, LAST)
    if (kind === 'fresh rag') take()
    return true
  }

  return {
    get busy() { return Boolean(using) },
    // Whether he's chewing.
    get eating() { return Boolean(using) && edible(using.kind) },
    // Somebody gives him one. Says how long that takes, and then what it has to say for itself.
    give(kind, at) {
      const { root } = MADE[kind]()
      root.scale.setScalar(2)
      coming.push(kind)
      sound.bloop()
      return cash.gift(root, at, (where) => {
        coming.splice(coming.indexOf(kind), 1)
        particles.bubbles(where, 22, 0.9)
        particles.stars(where, 12, 0.5)
        sound.pop()
        sound.fond()
      })
    },
    // Hands one of his own over. to(): where to. Says how long that takes.
    share(kind, to) {
      sharing = { kind, to, t: 0 }
      own[kind].paper.forEach((part) => (part.visible = true))
      own[kind].root.visible = true
      clean.fling()
      return 0.75
    },
    line: (kind) => ({ speaker: WHO[kind], text: WHO[kind].given[0] }),
    // The same, but it waits until everybody else is done talking, and only says hello the first time.
    meet: (kind) => game.toldBefore(`met ${kind}`) || (introduces = kind),
    // The key goes down: a short press takes whatever fits, and holding it lets him choose. up: and it's let go again.
    press: () => (since = 0.0001),
    up() {
      const held = since
      since = 0
      if (screen.wheel.open) return this.choose()
      if (!held || using || sharing) return
      const kind = game.session().fits(holding())
      if (!kind || !reach(kind)) nothing(game.session())
    },
    // Takes the one he's pointing at, or puts them all back.
    choose() {
      const { chosen } = screen.wheel
      this.putBack()
      if (!chosen) return sound.crinkle()
      if (!reach(chosen.kind)) sound.boing()
    },
    putBack() {
      since = 0
      if (screen.wheel.open) screen.choosing(null)
    },
    update(dt, { calm, lookAt }) {
      const session = game.session()
      const inside = session.pocket()
      for (const kind of coming) if (!--inside[kind]) delete inside[kind]
      screen.pocket(session.errand() ? { ...inside, parcel: 1 } : inside, session.fits(holding()))
      if (since && !screen.wheel.open && (since += dt) > HELD) {
        const choices = session.choices(holding())
        if (choices.length) {
          screen.choosing(choices)
          sound.crinkle()
        }
      }
      // Where he's needed next comes first.
      if (introduces && !screen.busy && !coming.length && !screen.hinting) {
        game.firstTime(`met ${introduces}`)
        screen.say(WHO[introduces], WHO[introduces].given[0], false)
        screen.hint(`<b>${WHO[introduces].name}</b> is in your pocket. <kbd>F</kbd> takes what fits, <kbd>hold F</kbd> lets you choose`, 9)
        introduces = null
      }
      if (sharing) {
        const { kind, to } = sharing
        const { root } = own[kind]
        const t = (sharing.t += dt / 0.75)
        root.position.lerpVectors(camera.localToWorld(from.set(-0.2, -0.24, -0.45)), to(), smooth(0, 1, t))
        root.position.y += Math.sin(clamp(t) * Math.PI) * 0.3
        root.quaternion.copy(camera.quaternion)
        if (!calm) root.rotateZ(t * 6.28)
        root.scale.setScalar(1.5)
        if (t < 1) return
        particles.stars(root.position, 9, 0.2)
        root.visible = false
        sharing = null
      }
      if (!using) return
      const { kind } = using
      const before = using.t
      const t = (using.t += dt)
      const { root, paper, eyes } = own[kind]
      const passed = (moment) => before < moment && t >= moment
      // Out of his pocket and up to where he can see it. A mint goes on to his mouth.
      camera.localToWorld(from.set(-0.34, -0.46, -0.5))
      camera.localToWorld(spot.set(-0.07, -0.06, -0.42))
      spot.lerpVectors(from, spot, smooth(0, 0.3, t))
      if (edible(kind)) spot.lerp(game.mouthSpot(), smooth(OPENS + 0.08, CRUNCH[0], t))
      // It sits on his fingers, a bit closer than his hand.
      root.position.copy(clean.freeHandAt).add(from.set(0, 0.085, 0.085).applyQuaternion(camera.quaternion))
      root.quaternion.copy(camera.quaternion)
      if (!calm) root.rotateZ(Math.sin(t * 9) * 0.14)
      root.scale.setScalar(clamp(t / 0.12) * 1.35 * (edible(kind) ? 1 - 0.3 * CRUNCH.filter((moment) => t > moment).length : 1 - 0.75 * smooth(OPENS + 0.15, LAST, t)))
      root.visible = true
      eyes.forEach((eye) => eye.update(dt, lookAt))
      if (passed(0.12)) sound.crinkle()
      if (passed(OPENS)) {
        paper.forEach((part) => (part.visible = false))
        sound.pop()
        particles.stars(spot, 7, 0.12)
        if (!screen.busy) screen.say(WHO[kind], WHO[kind].eaten[Math.floor(Math.random() * 3)], false)
      }
      if (edible(kind)) CRUNCH.forEach((moment, i) => {
        if (!passed(moment)) return
        sound.bite(i)
        game.fillUp(i)
        eaten = i + 1
      })
      if (t < LAST && eaten < 3) return
      root.visible = false
      using = null
      particles.stars(spot, 10, 0.3)
      if (kind === 'fresh rag') sound.finished()
      if (kind === 'plaster') sound.schlup()
    },
    // For when he goes somewhere else in the middle of it.
    reset() {
      using = sharing = introduces = null
      coming = []
      this.putBack()
      for (const { root } of Object.values(own)) root.visible = false
    },
    showAll() {
      for (const { root, paper } of Object.values(own)) [root, ...paper].forEach((part) => (part.visible = true))
    },
  }
}
