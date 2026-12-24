// Clean's sneeze: a soap bubble grows out of his nose, and then everything in front of him is full of soap.
import * as THREE from 'three'
import { bubbleMaterial } from './particles.js'
import { clamp, group, mesh, smooth, toon } from './look.js'
import { Heap } from './stage.js'
import { moving } from './melt.js'
import { createSneezes } from './sneeze.js'
import { ANYBODY, CLEAN_SNEEZING, NEIGHBORS, SNEEZE } from './noselines.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const AHS = [0.1, 0.66, 1.24] // when he breathes in, in seconds
const OUT = 2.05
const LANDS = 0.5 // how long it goes on landing after that
const TICKLES = 0.85 // how long a feather takes
const REACH = 3.8 // meters
const WIDE = 0.62 // how far to the side it goes, in radians
const DABS = 30 // how many dollops of soap there are in it
const DAB = 0.42 // meters: how far one of them goes on a surface

// One loose feather from the duster, in the same colors. Its tip is at 0, and it hangs down from there.
const LONG = 0.25
function plume() {
  const [WIDTH, ROWS] = [0.034, 30]
  const colors = [[0, 0xffd21f], [0.4, 0xff5f93], [0.8, 0x37b6ff], [1, 0xffffff]].map(([at, hex]) => [at, new THREE.Color(hex)])
  const shade = (k) => {
    const i = Math.max(0, colors.findLastIndex(([at]) => at <= k))
    const [[from, a], [until, b]] = [colors[i], colors[Math.min(colors.length - 1, i + 1)]]
    return a.clone().lerp(b, until > from ? (k - from) / (until - from) : 0)
  }
  const [spots, tints, faces] = [[], [], []]
  const bend = (k) => 0.05 * (1 - k) ** 2
  // Every row is a barb on each side, and a little gap before the next.
  for (let row = 0; row < ROWS; row++) for (const side of [-1, 1]) {
    const k = (row / ROWS) * 0.74
    const wide = WIDTH * Math.sin(Math.min(1, (k / 0.74) * 1.02 + 0.05) ** 0.62 * Math.PI) ** 0.7 * (0.84 + 0.16 * Math.sin(row * 5.3 + side))
    const n = spots.length / 3
    const { r, g, b } = shade(k / 0.74)
    const thick = (0.74 / ROWS) * LONG
    spots.push(bend(k), -k * LONG, 0, bend(k), -k * LONG - thick * 1.5, 0, bend(k) + side * wide, -k * LONG + wide * 0.55, 0.006, bend(k) + side * wide * 0.94, -k * LONG + wide * 0.55 - thick * 0.8, 0.006)
    for (let i = 0; i < 4; i++) tints.push(r, g, b)
    faces.push(n, n + 1, n + 2, n + 1, n + 3, n + 2)
  }
  const vane = new THREE.BufferGeometry()
  vane.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3))
  vane.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3))
  vane.setIndex(faces)
  const quill = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.3, 0.65, 1].map((k) => V(bend(k), -k * LONG, 0.002))), 14, 0.0019, 5)
  return moving(group(mesh(vane, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), [0, 0, 0], [0, 0, 0], { cast: false, receive: false }), mesh(quill, toon(0xfff4e0, { rim: 0.5 }))))
}

// crew: what comes along from place to place. holding(): the tool in his hand. aimed(ray, reach): what's in the way there, as { id, spot, along }, or null.
// able(): whether there's time for this. idle(): and whether nothing else is going on at all.
export function createNose(game, { crew, holding, aimed, able, idle }) {
  const { camera, clean, particles, screen, sound } = game
  const nose = createSneezes()
  const bubble = new Heap(1, new THREE.SphereGeometry(1, 36, 26), bubbleMaterial, { cast: false, receive: false })
  bubble.renderOrder = 4
  const feather = plume()
  const root = moving(group(bubble, feather))
  root.visible = false
  crew.add(root)
  const turns = {}
  const next = (key, list) => list[(turns[key] = (turns[key] ?? -1) + 1) % list.length]
  let since = null // seconds since it began, below 0 while the feather is at it
  let ahs = 0
  let dabs = DABS // how many have landed
  let soaped = new Map() // what got some of it, and when that was last drawn
  const at = V()
  const to = V()
  const ray = new THREE.Ray()
  const way = V()
  const inFront = (x, y, z, into = at) => camera.localToWorld(into.set(x, y, z))
  const nostril = () => inFront(0, -0.2, -0.5, to)

  function begin(tickled) {
    since = tickled ? -TICKLES : 0
    ahs = 0
    soaped = new Map()
    root.visible = true
    if (tickled) {
      sound.tickle()
      clean.reachFor(() => inFront(-0.14, -0.33, -0.52, to), TICKLES + 0.25)
    }
    screen.say(CLEAN_SNEEZING, tickled ? SNEEZE.tickled : SNEEZE.builds)
    if (!tickled && game.firstTime('sneezed')) screen.hint('Uh-oh. Clean has to <b>SNEEZE</b>. Quick, look at something dirty!', 4)
  }
  function choo() {
    dabs = 0
    sound.choo()
    clean.nod(-0.2, 3.4)
    const mouth = inFront(0, -0.14, -0.35)
    particles.blow(mouth, camera.getWorldDirection(way), 80)
    particles.bubbles(nostril(), 16, 0.5)
    screen.say(CLEAN_SNEEZING, SNEEZE.out)
  }
  // One dollop. They come out in a spiral, from the middle to the rim.
  function dab(i) {
    const k = Math.sqrt((i + 0.5) / DABS) * Math.tan(WIDE)
    const a = i * 2.4
    ray.origin.copy(camera.position)
    ray.direction.copy(way.set(Math.cos(a) * k, Math.sin(a) * k * 0.8, -1).transformDirection(camera.matrixWorld))
    const hit = aimed(ray, REACH)
    if (!hit || !game.home().ready()) return
    const place = game.home().places[hit.id]
    if (!game.session().sneeze(hit.id, hit.spot, DAB)) return
    if (!soaped.has(hit.id)) {
      soaped.set(hit.id, -1)
      place.poke()
    }
    particles.bubbles(place.toWorld(hit.spot, 0.03), 3, 0.6)
  }
  // Everybody who got some of it, and what the nearest one thinks of that.
  function splashes() {
    camera.getWorldDirection(way)
    const wet = game.home().pokeables
      .filter((one) => !one.gone && one.who && game.home().sees?.(one) !== false)
      .map((one) => ({ one, far: one.center.distanceTo(camera.position), ahead: one.center.sub(camera.position).normalize().dot(way) }))
      .filter(({ far, ahead }) => far < REACH + 0.4 && ahead > Math.cos(WIDE))
      .sort((a, b) => a.far - b.far)
      .filter(({ one }) => !game.wallBetween(camera.position, one.center))
      .slice(0, 3)
    for (const { one } of wet) one.react(game.world)
    const neighbor = wet.find(({ one }) => NEIGHBORS[one.who.name]) ?? (game.home().listener?.hears && { one: { who: game.home().listener.who } })
    if (neighbor && !game.home().listener?.boils) return screen.add(neighbor.one.who, next(neighbor.one.who.name, NEIGHBORS[neighbor.one.who.name].sneezed))
    const [who] = [...wet.map(({ one }) => one.who), ...[...soaped.keys()].map((id) => game.home().places[id].who)]
    if (who) screen.add(who, next('anybody', ANYBODY.sneezed))
  }
  function after() {
    const session = game.session()
    if (soaped.size && game.firstTime('sneezed on something')) screen.hint('Everything in front of you is <b>soapy</b>! Press <kbd>1</kbd> and wipe it all away', 8)
    else if (session.tools().includes('duster') && game.firstTime('feathers tickle')) screen.hint('Want to do that again? Hold the <b>feather duster</b> and press <kbd>T</kbd>. Feathers tickle!', 9)
  }

  return {
    get busy() { return since !== null },
    // Whether he needs his left hand for it.
    get tickling() { return since !== null && since < 0.12 },
    // He tickles himself with one of his feathers.
    tickle() {
      if (since !== null || !able()) return
      if (holding() !== 'duster') return screen.hint(game.session().tools().includes('duster') ? 'You need something that <b>tickles</b>. Take the feather duster first: <kbd>4</kbd>' : 'You need something that <b>tickles</b>. A feather, for example', 5)
      if (!nose.tickle()) return screen.hint('Your nose is all <b>sneezed out</b>. Give it a moment', 4)
      game.firstTime('feathers tickle')
      begin(true)
    },
    // For the robots: right now, whether he has to or not.
    now: () => since === null && begin(false),
    stop() {
      since = null
      dabs = DABS
      root.visible = false
    },
    update(dt, { calm }) {
      const feathers = holding() === 'duster'
      if (since === null) {
        if (nose.pass(dt, { may: idle(), feathers })) begin(false)
        return
      }
      const was = since
      since += dt
      // The feather, right under his nose.
      feather.visible = since < 0.12
      if (feather.visible) {
        const k = 1 + since / TICKLES
        const wiggle = calm ? 0 : Math.sin(since * 34)
        feather.position.copy(inFront(0.02 + wiggle * 0.02, -0.28 + smooth(0, 0.35, k) * 0.15 - smooth(0, 0.12, since) * 0.2, -0.5))
        feather.quaternion.copy(camera.quaternion)
        feather.rotateZ(-0.62 + wiggle * 0.14)
        feather.scale.setScalar(1.25)
      }
      if (ahs < AHS.length && since >= AHS[ahs]) {
        sound.ah(ahs)
        clean.nod(0.05 + ahs * 0.05)
        ahs++
      }
      // It gets a good deal bigger with every breath.
      const wide = AHS.reduce((sum, from, i) => sum + smooth(from, from + 0.42, since) * [0.04, 0.05, 0.075][i], 0) * (since < OUT ? 1 : 0)
      bubble.visible = wide > 0.001
      if (bubble.visible) {
        const shake = calm ? 0 : clamp((since - AHS[2]) / 0.7) * 0.004
        inFront(Math.sin(since * 61) * shake, -0.2 - wide * 0.3 + Math.sin(since * 53) * shake, -0.56)
        bubble.put(0, at.x, at.y, at.z, wide)
      }
      if (was < OUT && since >= OUT) choo()
      while (dabs < DABS && since > OUT + 0.08 + (dabs / DABS) * LANDS) dab(dabs++)
      for (const [id, drawn] of soaped) {
        if (drawn >= since - 0.09 && dabs < DABS) continue
        if (dabs === DABS && drawn > OUT + LANDS + 0.08) continue
        game.home().places[id]?.show(game.session().dirtPicture(id))
        soaped.set(id, since)
      }
      if (was < OUT + 0.25 && since >= OUT + 0.25) splashes()
      if (since < OUT + LANDS + 0.4) return
      since = null
      root.visible = false
      after()
    },
  }
}
