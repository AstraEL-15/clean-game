// The big eye over somebody's head. It opens while they try to work out what Clean is holding, and there's time to put it away.
import * as THREE from 'three'
import { couldSee, createGlance } from './glance.js'
import { GLANCES } from './glancelines.js'
import { Spring, mesh, smooth } from './look.js'

const [WIDE, TALL] = [256, 208]
const INK = '#2b1745'
const COLORS = { evil: ['#ff3b3b', '#7d0f2c'], blessed: ['#ffc62e', '#b8780a'] }
const KEYS = { washer: 5, duster: 4 }
const STEP = 1 / 24 // how often it's drawn again

function drawEye(g, { open, kind, across, up, minds, sure }) {
  const [bright, deep] = COLORS[kind]
  g.clearRect(0, 0, WIDE, TALL)
  g.lineCap = g.lineJoin = 'round'
  // How far along they are, all around it.
  g.lineWidth = 26
  g.strokeStyle = INK
  g.beginPath()
  g.ellipse(128, 104, 104, 84, 0, 0, 7)
  g.stroke()
  g.lineWidth = 13
  g.strokeStyle = '#ffffff'
  g.stroke()
  if (open > 0.01) {
    g.strokeStyle = bright
    g.beginPath()
    g.ellipse(128, 104, 104, 84, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * open)
    g.stroke()
  }
  const lid = 8 + 52 * smooth(0, 0.85, open)
  const almond = () => {
    g.beginPath()
    g.moveTo(46, 106)
    g.quadraticCurveTo(128, 106 - lid * 1.75, 210, 106)
    g.quadraticCurveTo(128, 106 + lid * 1.35, 46, 106)
    g.closePath()
  }
  g.save()
  almond()
  g.fillStyle = '#ffffff'
  g.fill()
  g.clip()
  const [x, y, r] = [128 + across * 30, 104 + up * 12, 34]
  g.fillStyle = bright
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.fill()
  g.fillStyle = deep
  g.beginPath()
  if (minds) g.ellipse(x, y, sure ? 7 : 15, sure ? 26 : 17, 0, 0, 7)
  else { // a heart
    g.moveTo(x, y + 21)
    g.bezierCurveTo(x - 36, y - 4, x - 15, y - 26, x, y - 10)
    g.bezierCurveTo(x + 15, y - 26, x + 36, y - 4, x, y + 21)
  }
  g.fill()
  g.fillStyle = '#ffffff'
  g.beginPath()
  g.arc(x - 12, y - 13, 7, 0, 7)
  g.fill()
  g.restore()
  g.lineWidth = 11
  g.strokeStyle = INK
  almond()
  g.stroke()
  // Lashes, for the drama.
  for (const side of [-1, 0, 1]) {
    const [from, high] = [128 + side * 44, 106 - lid * (side ? 0.68 : 0.88)]
    g.beginPath()
    g.moveTo(from, high)
    g.lineTo(from + side * 12, high - 15)
    g.stroke()
  }
}

// id: whose house. who: how they talk. body: { center, radius, tall, yaw, lid(out), bump(hard) }.
export function createSpotted(game, { id, who, body, scene }) {
  const { camera, clean, particles, screen, sound } = game
  const session = () => game.session()
  const lines = GLANCES[id]
  const glance = createGlance()
  const canvas = document.createElement('canvas')
  canvas.width = WIDE
  canvas.height = TALL
  const g = canvas.getContext('2d')
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const sign = mesh(new THREE.PlaneGeometry(0.62, 0.504), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false, depthTest: false }), [0, 0, 0], [0, 0, 0], { cast: false, receive: false })
  sign.renderOrder = 9 // nobody's hair is in front of it
  sign.visible = false
  scene.add(sign)
  const pop = new Spring(0, 240, 13)
  const at = new THREE.Vector3()
  const turns = {}
  const next = (kind) => lines[kind][(turns[kind] = (turns[kind] ?? -1) + 1) % lines[kind].length]
  let drawn = 0
  let lasts = 0 // how long it stays after they're sure
  let minds = false
  let kind = 'evil'
  let tool = null
  let hidden = false // whether there's a wall in between

  // Never above the top of the screen, however close he is.
  function inView(spot) {
    spot.project(camera)
    if (spot.z < 1) spot.y = Math.min(spot.y, 0.66)
    spot.unproject(camera)
  }
  // What he's holding, if they could be looking at it now.
  function inSight(seen) {
    if (!seen || screen.talking || screen.asking || !lines) return null
    tool = game.tool()
    const what = session().kind(tool)
    if (what === 'plain' || !session().friend(id)) return null
    const { x, y, z } = body.center
    if (Math.abs(y - (clean.body.y + 0.9)) > 2.2 || !couldSee({ x, z, yaw: body.yaw }, clean.body)) return null
    return game.wallBetween(body.center, camera.position) ? null : what
  }
  function wonders() {
    minds = session().minds(id, kind)
    pop.speed += 7
    sound.huff()
    if (minds || !lines.keeps.length) screen.say(who, next('wonders')) // their own side only stares
    if (!minds) return
    const swaps = session().pockets().kept.includes(tool) ? `<kbd>${KEYS[tool]}</kbd> swaps it for the normal one, and any other number hides it` : 'any other number hides it'
    screen.hint(`${who.name} is looking at your <b>${kind}</b> tool! Quick: ${swaps}`, 6)
  }
  function sees() {
    const came = session().sees(id, tool)
    if (!came) return
    lasts = 1.6
    pop.speed += 13
    if (came.minds) {
      body.bump(3)
      sound.kettle()
      sound.thud(0.3)
      particles.steam(body.lid(at), 12, 1)
      screen.friend({ name: who.name, ...session().friend(id) }, came.feels, 'did not like that')
      screen.hint(`${who.name} lost a little respect for you, and keeps today's tips. Be nice, or do a job, and it comes back`, 8)
    } else {
      body.bump(1.4)
      sound.fond()
      particles.stars(body.lid(at), 14, 0.5)
    }
    if (!screen.talking) screen.say(who, next(kind))
    game.save()
  }
  return {
    glance, sign,
    // Whether they're looking at him like that right now, and would rather not.
    get staring() { return glance.open > 0 && minds },
    get on() { return sign.visible },
    // The line about the tip, on a day like that. Null on any other.
    keeps: () => (session().shocked(id) && lines?.keeps.length ? next('keeps') : null),
    // seen: whether anybody could see them at all.
    update(dt, { seen, calm }) {
      const held = screen.talking || screen.asking
      if (glance.open || lasts) hidden = game.wallBetween(body.center, camera.position)
      if (!held) {
        const what = lasts > 0 ? null : inSight(seen)
        // Nobody makes a face about the same thing twice a day.
        const fresh = what && !session().looked(id, what) ? what : null
        if (fresh) kind = fresh
        const news = glance.update(dt, fresh)
        if (news === 'wonders') wonders()
        if (news === 'sees') sees()
        if (news === 'forgets' && minds) (sound.ahh(), screen.say(who, next('forgets')))
      }
      lasts = Math.max(0, lasts - dt)
      pop.update(dt)
      sign.visible = seen && !held && !hidden && (glance.open > 0.02 || lasts > 0)
      if (!sign.visible) return
      const open = lasts > 0 ? 1 : glance.open
      sign.position.copy(body.center)
      sign.position.y += (body.tall ?? body.radius) + 0.4
      inView(sign.position)
      sign.quaternion.copy(camera.quaternion)
      const nervous = calm || !minds ? 0 : smooth(0.6, 1, open)
      sign.rotateZ(Math.sin(game.time() * 34) * 0.05 * nervous)
      sign.scale.setScalar(smooth(0, 0.12, open) * (1 + pop.value * 0.12 + (calm ? 0 : nervous * 0.12)) * (lasts > 0 ? smooth(0, 0.25, lasts) : 1))
      if ((drawn -= dt) > 0) return
      drawn = STEP
      at.copy(clean.body).sub(body.center)
      const [right] = [at.x * Math.cos(clean.look.yaw) - at.z * Math.sin(clean.look.yaw)]
      drawEye(g, { open, kind, minds, sure: lasts > 0, across: Math.max(-1, Math.min(1, right)) + (calm || open > 0.5 ? 0 : Math.sin(game.time() * 5) * 0.8), up: 0.5 })
      map.needsUpdate = true
    },
    showAll() {
      drawEye(g, { open: 1, kind: 'evil', across: 0, up: 0, minds: true })
      map.needsUpdate = true
      sign.visible = true
    },
    hide: () => (sign.visible = false),
    reset() {
      glance.reset()
      lasts = 0
      sign.visible = false
    },
  }
}
