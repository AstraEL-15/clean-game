// Cleaner has a customer that isn't his, a banner that says so, and a jury he brought himself. Clean only has a rag. That's plenty.
import * as THREE from 'three'
import { HIGH, LAYOUT, SPOT, TILT, makeMud, stageAt } from './contest.js'
import { CHAMPION, JURY, STOLEN, WARES } from './stolenlines.js'
import { JOBS } from './jobs.js'
import { clamp, ease, group, box, mesh, painting, smooth, toon } from './look.js'
import { createCleaner, createFan, createGoldSponge } from './cast.js'
import { createPatch } from './patch.js'
import { createPortraits, starSticker } from './portraits.js'
import { createPrints } from './starprints.js'
import { getaway } from './getaway.js'
import { melt } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const NOWHERE = { minX: 999, maxX: 999, minZ: 999, maxZ: 999 }
const PAVED = 0.065 // how much higher the street is than the ground
const HEARS = 9.5 // meters
const WATCHES = 46 // farther than this, nobody can see whether they move
const BOX = 0.42 // how high the jury stands
const STARTS = 0.03 // how clean Clean's has to be before Cleaner notices it has started
const TURNS = [0.14, 0.45, 0.74] // by then he has something to say about it
const WALKS = 1.5 // seconds to the doormat
const FLIES = 5.2 // seconds until he's a dot
const AROUND = { slasher: [-4.2, 0.6] } // there's a tree in the way: how fast to the side, and how much less far back
const LOUD = '"Darumadrop One", "Comic Sans MS", sans-serif'
const shortest = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// The one thing they can always talk about while it's getting clean.
const LINES = [0.3, 0.7]
// was: what was saved. The rest is only for how it is at the start: whose painting it is, and the mud on it.
export function paintingFor(was) {
  const act = was?.rival?.act
  const mud = makeMud(Number.isInteger(act?.since) ? act.since : 0, SPOT)
  const lines = STOLEN[act?.house]?.smears?.map((text, i) => ({ at: LINES[i], text })) ?? []
  return { id: 'portrait', ...SPOT, ...mud, mess: 'dust', lines, winsBack: true, made: mud }
}

export function createCleanOff(game, { words, ground, onOpen }) {
  const { clean, particles, screen, session, sound, world } = game
  const root = group()
  root.visible = false
  const street = group() // everything that stands still in front of the gate, seen from the gate
  const prints = createPrints(90)
  root.add(street, prints.root)

  // --- The paintings ---
  const portraits = createPortraits(SPOT)
  const { mine, his } = portraits
  const voice = { name: '', pitch: 300 } // whoever is painted on it
  const patch = createPatch({ who: voice, size: SPOT, at: [0, 0, 0.012], faces: 0, giggle: 1.1, leans: 0.3 })
  mine.root.add(patch.root)
  mine.root.rotation.y = TILT
  his.root.rotation.y = -TILT
  street.add(mine.root, his.root)

  // --- Under new cleanagement ---
  const cloth = painting(1024, 256, (g) => {
    g.fillStyle = '#ff3d7f'
    g.fillRect(0, 0, 1024, 256)
    g.fillStyle = '#ffd21f'
    g.fillRect(0, 0, 1024, 20)
    g.fillRect(0, 236, 1024, 20)
    g.fillStyle = '#ffffff'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `400 74px ${LOUD}`
    g.fillText(WARES.banner[0], 512, 74, 700)
    g.font = `400 126px ${LOUD}`
    g.fillText(WARES.banner[1], 512, 164, 860)
  })
  const sheet = new THREE.PlaneGeometry(2.86, 0.74, 34, 5)
  const p = sheet.attributes.position
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i), p.getY(i) - 0.09 * (1 - (p.getX(i) / 1.43) ** 2), 0.045 * Math.sin(p.getX(i) * 5.2 + p.getY(i) * 1.6))
  sheet.computeVertexNormals()
  const banner = mesh(sheet, toon(0xffffff, { map: cloth, side: THREE.DoubleSide, rim: 0.15, grain: 0.06 }))
  const gold = toon(0xffc93f, { rim: 0.8, grain: 0.1 })
  const velvet = toon(0xd3204f, { rim: 0.7, grain: 0.35 })
  const fence = group() // poles, posts and ropes: gone once he is
  const pole = new THREE.CylinderGeometry(0.035, 0.04, 3.15, 14)
  for (const [x, z] of LAYOUT.poles) fence.add(mesh(pole, gold, [x, 1.575, z]), mesh(new THREE.SphereGeometry(0.075, 18, 14), gold, [x, 3.18, z]))
  for (const [x, z] of LAYOUT.ropes) fence.add(mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.9, 14), gold, [x, 0.45, z]), mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.05, 20), gold, [x, 0.025, z]), mesh(new THREE.SphereGeometry(0.062, 16, 12), gold, [x, 0.95, z]))
  const [[lx, lz], [rx, rz]] = LAYOUT.ropes
  const hang = ([ax, az], [bx, bz]) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map((k) => V(ax + (bx - ax) * k, 0.84 - 0.3 * Math.sin(k * Math.PI), az + (bz - az) * k))), 22, 0.032, 8), velvet)
  fence.add(hang([lx, lz], [rx, rz]), hang(LAYOUT.poles[0], [lx, lz]), hang([rx, rz], LAYOUT.poles[1]))
  melt(fence)
  street.add(fence, banner)

  // --- The doormat ---
  const matted = (paper, ink, lines) => painting(512, 300, (g) => {
    g.fillStyle = paper
    g.fillRect(0, 0, 512, 300)
    g.strokeStyle = ink
    g.lineWidth = 12
    g.strokeRect(20, 20, 472, 260)
    g.fillStyle = ink
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    lines.forEach(([text, size, y]) => {
      g.font = `400 ${size}px ${LOUD}`
      g.fillText(text, 256, y, 440)
    })
  })
  const rough = (map) => toon(0xffffff, { map, grain: 0.5, rim: 0 })
  const mat = group(
    mesh(box(1, 0.045, 0.6, 0.02), toon(0xa86f3a, { grain: 0.7 })),
    mesh(new THREE.PlaneGeometry(0.96, 0.56).rotateX(-Math.PI / 2), rough(matted('#c68a4c', '#5a2b12', [['WELCOME', 118, 156]])), [0, 0.0235, 0], [0, 0, 0], { cast: false }),
    mesh(new THREE.PlaneGeometry(0.96, 0.56).rotateX(Math.PI / 2), rough(matted('#ff7fb2', '#5a1238', [['BYE BYE', 118, 156]])), [0, -0.0235, 0], [0, 0, 0], { cast: false }),
  )
  const coil = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 60 }, (_, i) => V(Math.cos(i * 0.62) * 0.17, i / 59, Math.sin(i * 0.62) * 0.17))), 150, 0.02, 7), toon(0xc9d4e6, { rim: 0.9 }))
  street.add(mat, coil)

  // --- Him ---
  const cleaner = createCleaner()
  const sponge = createGoldSponge()
  sponge.awake = 1
  const held = group(sponge.top)
  sponge.top.position.set(0, 0, 0)
  held.scale.setScalar(0.62)
  held.position.set(0, 0, 0.13)
  cleaner.arms[0].hand.add(held)
  cleaner.rotation.order = 'YXZ'
  const fans = [0xff9dc8, 0xffe066, 0xa6f0d0].map(createFan)
  const stand = melt(group(mesh(box(1.86, BOX + 0.14, 0.56, 0.03, 0.004), toon(0x7a4be0, { grain: 0.25, rim: 0.4 }), [0, BOX / 2 - 0.07, 0]), mesh(box(1.94, 0.06, 0.64, 0.025), gold, [0, BOX, 0])))
  const plate = words.board(1.3, 0.3, [['THE JURY', 62], ['(HIS FAN CLUB)', 34]], '#fff3d6', '#5a1238')
  plate.position.set(0, BOX * 0.48, 0.285)
  const jury = group(stand, plate)
  // Front: what they think. Back: what they really think.
  const cards = [['10', 'HIM!'], ['11', 'BOO!'], ['10', '10?']].map(([front, back], i) => {
    const card = group(mesh(box(0.36, 0.3, 0.02, 0.01), toon(0xffffff, { rim: 0.4 })))
    const [a, b] = [words.board(0.32, 0.26, [[front, 100]], '#ffffff', '#ff3d7f'), words.board(0.32, 0.26, [[back, 76]], i === 2 ? '#d9ffe6' : '#ffe1ea', '#2b1745')]
    a.position.z = 0.0115
    b.position.z = -0.0115
    b.rotation.y = Math.PI
    card.add(a, b)
    return card
  })
  fans.forEach((fan, i) => {
    fan.rotation.order = 'YXZ'
    jury.add(fan, cards[i])
  })
  street.add(jury, cleaner)
  // Where he ends up.
  const twinkle = mesh(starSticker(1), new THREE.MeshBasicMaterial({ color: 0xfff3a0, toneMapped: false, fog: false }), [0, 0, 0], [0, 0, 0], { cast: false, receive: false })
  street.add(twinkle)

  let state = 'none' // then 'waits', 'wipes', 'done', 'walks', 'begs', 'flies' and 'over'
  let t = 0
  let house = null
  let stage = null
  let clock = 0
  let speaks = 0
  let told = 0 // how many of the TURNS he has had
  let told2 = 0
  let greeted = false
  let flipped = 0
  let launched = false
  let made = null
  const solids = Array.from({ length: 5 }, () => ({ ...NOWHERE, top: 2 }))
  const eye = V()
  const spot = V()
  const center = V()
  const chest = V()
  const heights = {}
  const at = (name) => V(LAYOUT[name][0], heights[name], LAYOUT[name][1])
  const near = (reach) => Boolean(stage) && Math.hypot(stage.x - clean.body.x, stage.z - clean.body.z) < reach
  const says = (who, kind, urgent) => game.say(who, kind, urgent)
  const go = (next) => ([state, t] = [next, 0])

  function clear() {
    go('none')
    root.visible = false
    patch.clear()
    solids.forEach((solid) => Object.assign(solid, NOWHERE))
    ;[speaks, told, told2, greeted, flipped, launched] = [0, 0, 0, false, 0, false]
    if (banner.parent !== street) street.add(banner)
    banner.position.set(0, 2.72, LAYOUT.poles[0][1])
    banner.rotation.set(0, 0, 0)
    banner.scale.setScalar(1)
    fence.scale.setScalar(1)
    fence.visible = banner.visible = true
    twinkle.visible = coil.visible = false
    for (const one of [cleaner, ...fans, ...cards]) one.visible = true
    for (const one of [cleaner, ...fans]) {
      one.rotation.set(0, 0, 0)
      one.scale.setScalar(one === cleaner ? 1.18 : 1)
    }
    fans.forEach((fan, i) => fan.position.set((i - 1) * 0.6, BOX + 0.03, 0))
  }
  // A flight over the roofs. k: seconds into it. Seen from the gate, so it's always over their own house.
  function arc(one, from, k, side, spin) {
    const [aside, far] = AROUND[house] ?? [0, 1]
    one.position.set(from.x + (side + aside) * k, from.y + 9 * k - 0.65 * k * k, from.z - (3.2 * k + 0.2 * k * k) * far) // never past the edge of the tub
    one.rotation.x = world.calm ? -0.35 : -k * spin
    one.rotation.z = world.calm ? 0 : Math.sin(k * 3) * 0.3
  }
  const home = V()
  const goal = V()

  // --- What everybody does with their arms ---
  function perform(dt, time, { calm, mouth }) {
    const busy = clean.contact > 0.5 && near(4) // he only works as hard as somebody is watching
    const beat = calm ? 0 : 1
    cleaner.rest()
    cleaner.look.copy(world.lookAt)
    cleaner.open = mouth.speaker?.name === CHAMPION.name ? mouth.open : 0
    cleaner.sleep = 0.35
    cleaner.smile = 0.9
    cleaner.brow = 0.7
    sponge.look.copy(world.lookAt)
    const [right, left] = cleaner.hands // his own right hand is the one with the sponge
    street.worldToLocal(spot.copy(clean.body))
    const toClean = Math.atan2(spot.x - cleaner.position.x, spot.z - cleaner.position.z)
    let facing = toClean
    if (state === 'waits') {
      // Look at these. LOOK at them.
      const flex = calm ? 0.5 : 0.5 + 0.5 * Math.sin(time * 2.3)
      right.set(-0.52, 0.98 + flex * 0.16, 0.16)
      left.set(0.52, 0.98 + (1 - flex) * 0.16, 0.16)
      cleaner.body.rotation.z = (flex - 0.5) * 0.12
    } else if (state === 'wipes' || (state === 'done' && t < 0.4)) {
      const target = his.root.position
      facing = Math.atan2(target.x - 0.1 - cleaner.position.x, target.z - cleaner.position.z)
      const pace = (busy ? 13 : 5) * beat
      const round = 0.3 + 0.12 * Math.sin(time * 0.7)
      his.root.localToWorld(spot.set(0.1 + Math.cos(time * pace) * round, Math.sin(time * pace) * round * 1.1 + 0.12 * Math.sin(time * 1.9), 0.14))
      cleaner.touch(0, spot.toArray(), 1)
      left.set(0.44, 0.62, 0.1)
      cleaner.brow = mix3(his.worse)
      cleaner.smile = 0.8 - 1.3 * his.worse
      cleaner.look.copy(his.root.getWorldPosition(center))
      cleaner.body.rotation.z = Math.sin(time * pace) * 0.05
      if (busy && Math.random() < dt * 16) particles.dust(spot, V(0, 0.3, 0), 1)
    } else if (state === 'done') {
      right.set(-0.58, 1.12, 0.2) // ta-da
      left.set(0.58, 1.12, 0.2)
      if (t > 2.2) cleaner.look.copy(his.root.getWorldPosition(center))
      if (t > 2.2) cleaner.brow = -0.6
    } else if (state === 'walks') {
      facing = Math.atan2(goal.x - home.x, goal.z - home.z)
      cleaner.walk(t * 4.6, 1.1)
    } else if (state === 'begs') {
      facing = t < 2.4 || calm ? Math.PI : toClean // at the gate first
      const hop = Math.abs(Math.sin(time * 6)) * beat
      right.set(-0.2, 0.78 + hop * 0.05, 0.42)
      left.set(0.2, 0.78 + hop * 0.05, 0.42)
      cleaner.brow = -0.9
      cleaner.lift = 0.6
      cleaner.position.y = goal.y + hop * 0.05
    } else if (state === 'flies') {
      facing = cleaner.rotation.y
      const flail = calm ? 0 : Math.sin(time * 17)
      right.set(-0.62, 1 + flail * 0.2, 0.1)
      left.set(0.62, 1 - flail * 0.2, 0.1)
      cleaner.smile = -0.6
      cleaner.open = Math.max(cleaner.open, 0.8)
      cleaner.brow = -1
      cleaner.sleep = 0
    }
    if (state !== 'flies') cleaner.rotation.y += shortest(facing - cleaner.rotation.y) * (1 - Math.exp(-dt * 7))
    if (cleaner.visible) cleaner.update(dt, time)
    sponge.update(dt)
    // The jury is out. Of its mind.
    flipped = ease(flipped, ['done', 'walks', 'begs', 'flies', 'over'].includes(state) && t + (state === 'done' ? 0 : 9) > 1 ? 1 : 0, 7, dt)
    fans.forEach((fan, i) => {
      if (!fan.visible) return
      const flying = state === 'flies' && t > 1 + i * 0.35
      fan.rest()
      fan.look.copy(state === 'waits' || state === 'wipes' ? cleaner.getWorldPosition(center).setY(center.y + 1.2) : world.lookAt)
      fan.open = mouth.speaker?.name === JURY.name && i === (state === 'done' ? 2 : 1 + (Math.floor(time / 4) % 3) - 1) ? mouth.open : 0
      fan.happy = ['waits', 'wipes'].includes(state) && Math.sin(time * 1.7 + i * 2) > -0.3
      const jump = Math.max(0, Math.sin(time * 7 + i * 2.1)) * (state === 'waits' || state === 'wipes' ? 0.07 : 0) * beat
      if (!flying) {
        fan.position.y = BOX + 0.03 + jump
        fan.rotation.y += shortest(Math.atan2(spot.x - jury.position.x - fan.position.x, spot.z - jury.position.z) * 0.7 - fan.rotation.y) * (1 - Math.exp(-dt * 5))
      }
      const [a, b] = fan.hands
      a.set(-0.17, 0.72, 0.16)
      b.set(0.17, 0.72, 0.16)
      cards[i].visible = !flying
      cards[i].position.set(fan.position.x, BOX + 0.9 + jump, 0.16)
      cards[i].rotation.set(-0.06, fan.rotation.y * 0.5 + flipped * Math.PI, Math.sin(time * 3 + i) * 0.05 * beat)
      fan.update(dt, time)
    })
  }
  const mix3 = (worse) => (worse < 0.3 ? 0.6 : worse < 0.65 ? 0 : -0.8)

  // --- The doormat has an opinion ---
  function launch() {
    launched = true
    sound.boing()
    sound.fwump()
    sound.whee(1.3)
    says(CHAMPION, 'launched')
    coil.visible = true
    particles.dust(street.localToWorld(goal.clone()), V(0, 2, 0), 16)
    solids.forEach((solid, i) => i > 2 && Object.assign(solid, NOWHERE))
    cleaner.kick(-6)
    clean.cheer()
    onOpen()
  }
  function fly(dt, time) {
    if (!launched) launch()
    arc(cleaner, goal, t, -0.35, 6.5)
    cleaner.scale.setScalar(1.18 + 0.9 * smooth(0.4, 3, t)) // it's far, and nobody should miss it
    // He takes the banner with him.
    if (banner.parent === street && t > 0.16) {
      cleaner.add(banner)
      banner.position.set(0, 0.72, 0.42)
      banner.rotation.set(0.12, 0, 0.16)
      banner.scale.setScalar(0.52)
      sound.flop(0.8)
    }
    fence.scale.y = Math.max(0.001, 1 - smooth(0.1, 0.5, t))
    fence.visible = t < 0.5
    if (Math.random() < dt * 26 && t < FLIES) particles.stars(cleaner.getWorldPosition(spot), 1, 0.5)
    // Up on its spring, over, and down again the other way.
    const up = Math.sin(clamp(t / 0.9) * Math.PI)
    mat.position.y = goal.y + 0.025 + 0.85 * up
    mat.rotation.x = -Math.PI * smooth(0.12, 0.85, t)
    coil.scale.set(1, Math.max(0.02, 0.84 * up), 1)
    coil.visible = t < 0.9
    fans.forEach((fan, i) => {
      const k = t - 1 - i * 0.35
      if (k <= 0) return
      if (!fan.userData.gone) {
        fan.userData.gone = true
        sound.boing()
        if (i === 0) game.add(JURY, 'follows')
      }
      arc(fan, spot.set((i - 1) * 0.6, BOX, 0), k, 0.3 - i * 0.5, 7)
      fan.scale.setScalar(1 + smooth(0.4, 3, k))
      if (k > 3.4) fan.visible = false
    })
    if (t < FLIES) return
    if (cleaner.visible) {
      cleaner.visible = false
      twinkle.visible = true
      twinkle.position.copy(cleaner.position)
      sound.ting()
    }
    const glint = clamp((t - FLIES) / 0.9)
    twinkle.scale.setScalar(Math.max(0.01, 4.2 * Math.sin(glint * Math.PI)))
    twinkle.rotation.z = glint * 2.4
    twinkle.quaternion.premultiply(back.copy(street.quaternion).invert().multiply(world.camera.quaternion).multiply(twinkle.quaternion.clone().invert())).multiply(roll.setFromAxisAngle(AXIS, glint * 2.4))
    if (t < FLIES + 1.6) return
    twinkle.visible = false
    go('over')
    says({ ...JOBS[house].who, ...STOLEN[house] }, 'thanks')
    screen.hint(WARES.won(JOBS[house].who.name), 11)
  }
  const back = new THREE.Quaternion()
  const roll = new THREE.Quaternion()
  const AXIS = V(0, 0, 1)

  function happen(dt, { free }) {
    if (state === 'waits' || state === 'wipes') {
      const clear1 = session().cleanliness('portrait')
      const worse = clamp((clear1 - STARTS) / (0.94 - STARTS))
      his.worse = ease(his.worse, worse, 2.4, dt)
      speaks = Math.max(0, speaks - dt)
      if (state === 'waits' && clear1 > STARTS) {
        go('wipes')
        speaks = 1.2
      }
      if (!free || !near(HEARS) || speaks || screen.busy) return
      if (state === 'wipes') {
        const next = TURNS.filter((turn) => clear1 >= turn).length
        if (next <= told) return
        told = next
        says(CHAMPION, `wipes${told}`)
        if (told % 2 === 0) game.add(JURY, 'wipes')
        else sound.squeaky()
        speaks = 3
        return
      }
      speaks = 10
      if (!greeted) {
        greeted = true
        sound.honk()
        screen.hint(WARES.starts, 16)
      }
      says(CHAMPION, 'brags', false)
      if (told2++ % 2 === 0) game.add(JURY, 'brags')
      return
    }
    if (state === 'done') {
      his.worse = ease(his.worse, 1, 5, dt)
      if (t - dt < 0.5 && t >= 0.5) {
        portraits.sticker()
        sound.plink?.()
        particles.stars(his.root.localToWorld(spot.set(0.27, 0.36, 0.1)), 10, 0.5)
        says(CHAMPION, 'done')
        game.add(JURY, 'slips')
      }
      if (t > 4.6) {
        go('walks')
        home.copy(cleaner.position)
      }
    } else if (state === 'walks') {
      const k = clamp(t / WALKS)
      cleaner.position.lerpVectors(home, goal, k)
      cleaner.position.z += Math.sin(k * Math.PI) * 0.9 // around his own easel
      cleaner.position.y += Math.sin(smooth(0.6, 1, k) * Math.PI) * 0.75 // and over the rope
      if (k < 1) return
      go('begs')
      sound.thud(0.3)
      game.add(CHAMPION, 'begs')
      game.add({ ...JOBS[house].who, ...STOLEN[house] }, 'back')
    } else if (state === 'begs') {
      if ((t > 2 && !screen.busy) || t > 20) go('flies')
    }
  }

  const gone = () => !['waits', 'wipes'].includes(state)
  clear()
  return {
    root, solids, patch,
    who: voice,
    get state() { return state },
    get house() { return state === 'none' ? null : house },
    pokeables: [
      { who: CHAMPION, center, radius: 0.62, get top() { return center.y + 1 }, get gone() { return gone() }, react() { cleaner.kick(4); sound.thud(0.2) } },
      { who: JURY, center: chest, radius: 0.55, get top() { return chest.y + 0.7 }, get gone() { return gone() }, react() { fans.forEach((fan) => fan.kick(5)); sound.squeak(1.2) } },
    ],
    // For the rules, before anything is there to see.
    surface(was) {
      const { made: mud, ...rest } = paintingFor(was)
      made = mud
      return rest
    },
    // The way things are this morning.
    show() {
      clear()
      const act = session().mischief()
      if (act?.kind !== 'steals') return
      house = act.house
      stage = stageAt(house)
      go('waits')
      root.visible = true
      street.position.set(stage.x, stage.y + PAVED, stage.z)
      street.rotation.y = stage.turn
      for (const [name, { y }] of Object.entries(stage.spots)) heights[name] = y - stage.y
      mine.root.position.copy(at('mine')).y += HIGH
      his.root.position.copy(at('his')).y += HIGH
      cleaner.position.copy(at('boss'))
      cleaner.rotation.y = 0
      jury.position.copy(at('jury'))
      jury.rotation.y = -0.3
      goal.copy(at('mat'))
      mat.position.copy(goal).y += 0.025
      mat.rotation.set(0, 0, Math.atan2(heights.his - heights.mine, LAYOUT.his[0] - LAYOUT.mine[0]), 'ZYX') // the street slopes
      coil.position.copy(goal)
      fans.forEach((fan) => (fan.userData.gone = false))
      stage.solids.forEach((solid, i) => Object.assign(solids[i], solid))
      Object.assign(voice, JOBS[house].who, { name: `Painted ${JOBS[house].who.name}`, poked: STOLEN[house].smears, waiting: STOLEN[house].smears, sprayed: STOLEN[house].smears, finished: null })
      portraits.of(house)
      patch.soil(session().dirtPicture('portrait'), made, false)
      his.worse = clamp((session().cleanliness('portrait') - STARTS) / (0.94 - STARTS))
      told = TURNS.filter((turn) => session().cleanliness('portrait') >= turn).length
      if (session().cleanliness('portrait') > STARTS) go('wipes')
      const { prints: steps } = getaway(house) ?? { prints: [] }
      prints.lay(steps.map(({ x, z, turn }) => ({ x, z, turn: turn + Math.PI })), (x, z) => ground(x, z) + PAVED + 0.01)
      root.updateMatrixWorld(true)
      cleaner.getWorldPosition(center).y += 1.05
      jury.getWorldPosition(chest).y += BOX + 0.35
    },
    showAll() {
      if (state === 'none') return
      root.visible = twinkle.visible = coil.visible = true
      patch.showAll()
      portraits.showAll()
    },
    // Clean's is spotless, and everybody can see it.
    won({ amount }) {
      go('done')
      const middle = mine.root.localToWorld(V(0, 0.1, 0.1))
      game.pocket(middle, amount)
      sound.register()
      particles.hearts(middle, 16)
    },
    // Whether that gate stays shut: until he's in the air.
    shuts: (id) => id === house && !['none', 'flies', 'over'].includes(state),
    // Whether Clean stands in front of his own painting, with work to do.
    get painting() { return !gone() && Math.hypot(stage.stand.x - clean.body.x, stage.stand.z - clean.body.z) < 1.9 },
    get busy() { return near(HEARS) && !['none', 'over'].includes(state) },
    // What's left of the mud.
    seek() {
      if (gone() || !near(HEARS)) return false
      patch.find()
      screen.hint(WARES.leftovers, 6)
      return true
    },
    ring: () => says({ ...JOBS[house].who, ...STOLEN[house] }, 'ring'),
    // Where the pointer goes: over the painting that's his, and over whoever is on the doormat.
    guide() {
      if (!gone() && near(15)) return mine.root.localToWorld(V(0, SPOT.height / 2 + 0.42, 0))
      return state === 'begs' && near(15) ? street.localToWorld(goal.clone().setY(goal.y + 2.5)) : null
    },
    // What's playing, if it's him who brought the music.
    get mood() { return !gone() && near(16) ? (state === 'wipes' ? 'stereo' : 'cleaner') : null },
    update(dt, time, { calm, mouth, free }) {
      if (state === 'none') return false
      clock += dt
      t += dt
      patch.update(dt, { camera: world.camera, calm })
      if (state === 'flies') fly(dt, time)
      else happen(dt, { free })
      if (!near(WATCHES)) return false
      if (state !== 'over') perform(dt, clock, { calm, mouth })
      if (near(14)) portraits.update(dt, clock, { eye: eye.copy(world.lookAt), talking: mouth.speaker === voice || mouth.speaker?.name === voice.name ? mouth.open : 0, calm })
      if (!calm && banner.parent === street) banner.rotation.x = Math.sin(clock * 1.7) * 0.05
      return near(HEARS) && state !== 'over'
    },
    parts: { cleaner, fans, twinkle, mine, his, portraits, mat, banner, street, jury, get stage() { return stage }, get t() { return t } },
  }
}
