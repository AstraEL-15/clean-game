// The notes on Corky, the board on the square: whoever has a perfect house and new trouble pins one up, and Clean can take it along.
import * as THREE from 'three'
import { CORKY } from './townlines.js'
import { JOBS } from './jobs.js'
import { Spring, clamp, mesh, mix, toon } from './look.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const REACH = 3.7 // how close he has to be
const FLIES = 0.55 // seconds from the pin to his pocket
const [WIDE, TALL] = [1.06, 0.66] // one note
const [W, H] = [512, 320] // the same, in pixels
// One spot for everybody. at: where the pin goes. The colors are the ones their houses have.
const SPOTS = [
  { house: 'germaphobe', at: [-0.6, 2.13], tilt: 0.045, paper: '#ffd6e6', ink: '#c0185a' },
  { house: 'floorunder', at: [0.6, 2.11], tilt: -0.05, paper: '#c9ecf8', ink: '#0f5b77' },
  { house: 'septic', at: [-0.58, 1.4], tilt: -0.04, paper: '#d5f6df', ink: '#1b7558' },
  { house: 'slasher', at: [0.61, 1.42], tilt: 0.055, paper: '#e8dcf8', ink: '#4a3570' },
]

// Everybody draws themselves. The middle is at 0, 0, and it's about 100 wide.
const DOODLES = {
  // A cotton bud in a bubble.
  germaphobe(g) {
    g.beginPath(), g.arc(0, 0, 50, 0, 7), g.stroke()
    g.beginPath(), g.ellipse(0, -14, 19, 24, 0, 0, 7), g.stroke()
    g.beginPath(), g.moveTo(0, 10), g.lineTo(0, 40), g.stroke()
    g.beginPath(), g.arc(-7, -16, 4, 0, 7), g.arc(7, -16, 4, 0, 7), g.fill()
    g.beginPath(), g.arc(-22, -26, 12, 3.4, 4.6), g.stroke()
  },
  // Very flat, with both eyes on the same side.
  floorunder(g) {
    g.beginPath(), g.ellipse(-6, 6, 44, 21, 0, 0, 7), g.stroke()
    g.beginPath(), g.moveTo(36, 6), g.lineTo(56, -12), g.lineTo(56, 24), g.closePath(), g.stroke()
    g.beginPath(), g.arc(-28, -14, 11, 0, 7), g.moveTo(5, -16), g.arc(-6, -16, 11, 0, 7), g.stroke()
    g.beginPath(), g.arc(-28, -12, 4, 0, 7), g.arc(-6, -14, 4, 0, 7), g.fill()
    g.beginPath(), g.arc(-24, 16, 7, 3.4, 6), g.stroke()
  },
  // A bottle at peace with everything.
  septic(g) {
    g.beginPath(), g.roundRect(-26, -16, 52, 62, 14), g.stroke()
    g.beginPath(), g.roundRect(-12, -32, 24, 16, 4), g.stroke()
    g.beginPath(), g.ellipse(0, -44, 26, 7, 0, 0, 7), g.stroke()
    g.beginPath(), g.arc(-10, 8, 7, 0.2, 2.9), g.stroke()
    g.beginPath(), g.arc(10, 8, 7, 0.2, 2.9), g.stroke()
    g.beginPath(), g.arc(0, 22, 8, 0.3, 2.8), g.stroke()
  },
  // A big shy mop, with a sponge in front of his mouth.
  slasher(g) {
    for (const side of [-1, 1]) for (const [out, down] of [[48, 40], [32, 22]]) g.beginPath(), g.moveTo(side * 3, -44), g.quadraticCurveTo(side * out, -40, side * out, down), g.stroke()
    g.beginPath(), g.moveTo(0, -60), g.lineTo(0, -44), g.stroke()
    g.beginPath(), g.arc(-12, -6, 6, 0, 7), g.arc(12, -6, 6, 0, 7), g.fill()
    g.beginPath(), g.roundRect(-22, 12, 44, 24, 6), g.stroke()
    g.beginPath(), g.arc(-9, 22, 3, 0, 7), g.arc(8, 27, 3, 0, 7), g.fill()
  },
}
function wrap(g, text, most) {
  const lines = ['']
  for (const word of text.split(' ')) {
    const longer = `${lines.at(-1)} ${word}`.trim()
    if (lines.at(-1) && g.measureText(longer).width > most) lines.push(word)
    else lines[lines.length - 1] = longer
  }
  return lines
}
function write(g, { house, paper, ink }, { problem, pays }) {
  const font = (size) => (g.font = `400 ${size}px "Darumadrop One", "Comic Sans MS", sans-serif`)
  const { who, problems } = JOBS[house]
  g.fillStyle = paper
  g.fillRect(0, 0, W, H)
  Object.assign(g, { strokeStyle: ink, fillStyle: ink, lineWidth: 6, lineCap: 'round', lineJoin: 'round', textBaseline: 'middle', textAlign: 'left' })
  g.setLineDash([16, 13])
  g.strokeRect(14, 14, W - 28, H - 28)
  g.setLineDash([])
  g.save()
  g.translate(88, 96)
  DOODLES[house](g)
  g.restore()
  font(38)
  g.fillText(`${who.name}:`, 160, 68, 325)
  const words = problems.find(({ id }) => id === problem).words
  let size = 56
  let lines
  do {
    font((size -= 3))
    lines = wrap(g, words, 316)
  } while (lines.length > 3 && size > 30)
  lines.forEach((text, i) => g.fillText(text, 160, 160 + (i - (lines.length - 1) / 2) * size * 0.98 + (lines.length > 2 ? 6 : 0), 325))
  // What it pays, in a star.
  g.save()
  g.translate(92, 238)
  g.rotate(-0.14)
  g.beginPath()
  for (let i = 0; i < 24; i++) g.lineTo(Math.cos(i * 0.2618) * (i % 2 ? 48 : 64), Math.sin(i * 0.2618) * (i % 2 ? 40 : 54))
  g.closePath()
  g.fillStyle = '#ffd21f'
  g.fill()
  g.stroke()
  g.fillStyle = '#3a2360'
  g.textAlign = 'center'
  font(50)
  g.fillText(`$${pays}`, 0, 3)
  g.restore()
  font(27)
  g.fillText('take this along!', 238, 276, 240)
}

// body: Corky. onTake(house): he has one more thing to do.
export function createJobBoard(game, { body, root, onTake }) {
  const { clean, particles, screen, session, sound, world } = game
  const canvas = Object.assign(document.createElement('canvas'), { width: W * 2, height: H * 2 })
  const g = canvas.getContext('2d')
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  const paper = toon(0xffffff, { map, rim: 0, side: THREE.DoubleSide })
  const pin = new THREE.SphereGeometry(0.034, 14, 10)
  const notes = SPOTS.map((spot, i) => {
    const [col, row] = [i % 2, Math.floor(i / 2)]
    const sheet = new THREE.PlaneGeometry(WIDE, TALL, 1, 6).translate(0, -TALL / 2 + 0.06, 0)
    const { position, uv } = sheet.attributes
    for (let j = 0; j < uv.count; j++) {
      position.setZ(j, (1 - uv.getY(j)) ** 2 * 0.07) // it curls up a little at the bottom
      uv.setXY(j, (col + mix(0.004, 0.996, uv.getX(j))) / 2, 1 - (row + 1 - mix(0.004, 0.996, uv.getY(j))) / 2)
    }
    sheet.computeVertexNormals()
    const part = mesh(sheet, paper, [0, 0, 0], [0, 0, 0], { cast: false })
    part.add(mesh(pin, toon([0xffd21f, 0xff4f5e, 0xff8c33, 0x57d46a][i], { rim: 0.7 }), [0, 0.03, 0.02], [0, 0, 0], { cast: false }))
    part.visible = false
    body.add(part)
    const note = { ...spot, i, part, says: null, flies: null, size: new Spring(1, 170, 13), flaps: new Spring(0, 60, 5) }
    rest(note)
    return note
  })
  function rest({ at: [x, y], tilt, i, part }) {
    body.add(part)
    part.position.set(x, y, 0.1 + i * 0.004)
    part.rotation.set(0, 0, tilt)
    part.scale.setScalar(1)
  }
  let aimed = null
  let aimedFor = 0
  const up = () => notes.filter(({ says, flies }) => says && !flies)

  // Puts up what's new, and takes down what's gone.
  function refresh() {
    const board = session().board()
    let drawn = false
    for (const note of notes) {
      if (note.flies) continue
      const says = board.find(({ house }) => house === note.house) ?? null
      if (says && `${says.problem} ${says.pays}` !== `${note.says?.problem} ${note.says?.pays}`) {
        g.save()
        g.translate((note.i % 2) * W, Math.floor(note.i / 2) * H)
        g.beginPath()
        g.rect(0, 0, W, H)
        g.clip()
        write(g, note, says)
        g.restore()
        drawn = true
      }
      note.says = says
      note.part.visible = Boolean(says)
    }
    if (drawn) map.needsUpdate = true
  }
  function take(note) {
    const { house, says } = note
    if (!session().takeNote(house)) return
    const { who, problems } = JOBS[house]
    const { picks } = problems.find(({ id }) => id === says.problem)
    const from = note.part.getWorldPosition(V())
    clean.reachFor(() => from, 0.5)
    note.flies = { t: 0, from, turn: note.part.getWorldQuaternion(new THREE.Quaternion()) }
    root.add(note.part)
    note.part.position.copy(from)
    note.part.quaternion.copy(note.flies.turn)
    sound.schlup()
    sound.crinkle()
    particles.stars(from, 12, 0.5)
    screen.say(who, picks[(session().trouble(house).round - 1) % picks.length], true)
    game.add(CORKY, 'taken')
    onTake(house)
    game.save()
  }

  // Where on the board he's looking.
  const local = new THREE.Ray()
  const back = new THREE.Matrix4()
  const flat = new THREE.Plane(V(0, 0, 1), -0.1)
  const spot = V()
  function lookedAt(ray) {
    if (body.position.distanceTo(clean.body) > REACH) return null
    local.copy(ray).applyMatrix4(back.copy(body.matrixWorld).invert())
    if (local.origin.z < 0.1 || !local.intersectPlane(flat, spot) || Math.abs(spot.x) > 1.3 || spot.y < 0.6 || spot.y > 2.5) return null
    const far = ({ at: [x, y] }) => Math.hypot(spot.x - x, (spot.y - y + TALL / 2) * 1.5)
    return up().sort((a, b) => far(a) - far(b))[0] ?? null
  }

  const goal = V()
  const toward = new THREE.Quaternion()
  return {
    refresh,
    get full() { return up().length },
    hand(ray) {
      const note = lookedAt(ray)
      if (!note) return null
      if (note !== aimed) note.flaps.speed = 5
      aimed = note
      aimedFor = 0.15
      return { words: `take ${JOBS[note.house].who.name}'s note: $${note.says.pays}`, run: () => take(note) }
    },
    update(dt, time) {
      if ((aimedFor -= dt) <= 0) aimed = null
      for (const note of notes) {
        const { part, flies, tilt, i } = note
        if (flies) {
          flies.t += dt / FLIES
          const t = clamp(flies.t)
          const ease = t * t * (3 - 2 * t)
          world.camera.localToWorld(goal.set(0.16, -0.3, -0.45))
          part.position.lerpVectors(flies.from, goal, ease)
          part.position.y += Math.sin(t * Math.PI) * 0.22
          part.quaternion.slerpQuaternions(flies.turn, toward.copy(world.camera.quaternion), ease)
          part.scale.setScalar(mix(1, 0.12, ease))
          if (t < 1) continue
          note.flies = note.says = null
          part.visible = false
          rest(note)
          continue
        }
        if (!part.visible) continue
        note.size.target = note === aimed ? 1.09 : 1
        part.scale.setScalar(note.size.update(dt))
        // A bit of a breeze.
        const breeze = world.calm ? 0 : (Math.sin(time * 1.7 + i * 1.9) * 0.5 + 0.5) * 0.09
        part.rotation.set(-breeze - Math.abs(note.flaps.update(dt)) * 0.5, 0, tilt + (note === aimed ? -tilt * 0.6 : 0))
      }
    },
    showAll() {
      for (const { part } of notes) part.visible = true
    },
    notes,
  }
}
