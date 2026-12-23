// Gee P.S. himself: a cracked old GPS, stuck to Clean's palm by his suction cup. Follow the arrow. He's sensitive about it.
import * as THREE from 'three'
import { COLORS, Spring, box, ease, group, mesh, painting, toon } from './look.js'
import { melt, moving } from './melt.js'

const NONE = [0, 0, 0]
const PINK = 0xff2f7e
const [WIDE, TALL] = [192, 128]
const INK = '#17412b'

// His face, in the few pixels that still work.
function draw(g, { eyes, open, text }) {
  g.fillStyle = '#c4f59a'
  g.fillRect(0, 0, WIDE, TALL)
  g.fillStyle = 'rgba(23, 65, 43, .07)'
  for (let i = 0; i < TALL; i += 4) g.fillRect(0, i, WIDE, 2)
  g.fillStyle = g.strokeStyle = INK
  g.lineWidth = 7
  g.lineCap = 'round'
  for (const side of [-1, 1]) {
    const x = WIDE / 2 + side * 38
    if (eyes === 'shut') g.fillRect(x - 12, 36, 24, 6)
    else if (eyes === 'happy') (g.beginPath(), g.arc(x, 44, 13, Math.PI * 1.1, Math.PI * 1.9), g.stroke())
    else if (eyes === 'dizzy') (g.beginPath(), g.arc(x, 36, 12, 0.6, 5.6), g.stroke())
    else {
      g.beginPath()
      g.roundRect(x - 11, 18, 22, 36, 8)
      g.fill()
      g.fillStyle = '#c4f59a'
      g.fillRect(x - 5, 23, 8, 10)
      g.fillStyle = INK
      if (eyes === 'worried') (g.beginPath(), g.moveTo(x - side * -13, 14), g.lineTo(x - side * 11, 3), g.stroke())
    }
  }
  g.beginPath()
  if (open > 0.12) g.ellipse(WIDE / 2, 62, 15, 3 + open * 15, 0, 0, 7), g.fill()
  else if (eyes === 'worried') g.arc(WIDE / 2, 76, 13, Math.PI * 1.15, Math.PI * 1.85), g.stroke()
  else g.arc(WIDE / 2, 56, 13, 0.35, Math.PI - 0.35), g.stroke()
  g.font = '400 36px "Darumadrop One", "Comic Sans MS", sans-serif'
  g.textAlign = 'center'
  g.fillText(text, WIDE / 2, 116)
}

// hand: the glove he sticks to. Fingers along -Z, palm facing down.
export function createGadget(hand) {
  const canvas = Object.assign(document.createElement('canvas'), { width: WIDE, height: TALL })
  const pen = canvas.getContext('2d')
  const screen = new THREE.CanvasTexture(canvas)
  screen.colorSpace = THREE.SRGBColorSpace
  const shell = toon(0xffb014, { rim: 0.5 })
  const dark = toon(0x3a2360, { rim: 0.5 })
  const rubber = toon(0x5cc9d6, { rim: 0.7 })
  const [w, h] = [0.2, 0.15]

  const crack = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: painting(192, 128, (g) => {
    g.clearRect(0, 0, 192, 128)
    g.strokeStyle = 'rgba(255, 255, 255, .85)'
    g.lineWidth = 2.5
    for (const [x, y] of [[192, 40], [150, 0], [192, 100], [120, 64], [176, 128]]) (g.beginPath(), g.moveTo(164, 34), g.lineTo((164 + x) / 2 + 6, (34 + y) / 2 - 5), g.lineTo(x, y), g.stroke())
  }) })
  const back = painting(256, 192, (g) => {
    g.fillStyle = '#fffaf0'
    g.fillRect(0, 0, 256, 192)
    g.fillStyle = '#d1286a'
    g.textAlign = 'center'
    g.font = '400 50px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.fillText('I AM NOT', 128, 62)
    g.fillText('TALKING', 128, 112)
    g.font = '400 27px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.fillStyle = '#3a2360'
    g.fillText('P.S. to you', 128, 158)
  })
  const body = moving(group(
    mesh(box(w, h, 0.045, 0.022), shell), mesh(box(w - 0.028, h - 0.028, 0.012, 0.006), dark, [0, 0, 0.02]),
    ...[-0.03, 0, 0.03].map((y, i) => mesh(new THREE.SphereGeometry(0.0075, 12, 8), toon([COLORS.pink, 0x37b6ff, 0x7fd957][i], { rim: 0.6 }), [w / 2 + 0.001, y, 0])),
    mesh(new THREE.CylinderGeometry(0.0035, 0.005, 0.1, 8), dark, [-w / 2 + 0.022, h / 2 + 0.045, 0], [0, 0, 0.22]), mesh(new THREE.SphereGeometry(0.011, 14, 10), toon(PINK, { rim: 0.7 }), [-w / 2 + 0.011, h / 2 + 0.096, 0]),
    // Somebody fixed him once, with what was in the first-aid kit.
    mesh(box(0.075, 0.021, 0.004, 0.002), toon(0xffc9a6), [w / 2 - 0.028, -h / 2 + 0.018, 0.0235], [0, 0, 0.75]), mesh(box(0.024, 0.0215, 0.005, 0.002), toon(0xffe9d6), [w / 2 - 0.028, -h / 2 + 0.018, 0.0238], [0, 0, 0.75]),
  ))
  const flat = { cast: false, receive: false }
  body.add(
    mesh(new THREE.PlaneGeometry(w - 0.036, h - 0.036), new THREE.MeshBasicMaterial({ map: screen }), [0, 0, 0.0268], NONE, flat), mesh(new THREE.PlaneGeometry(w - 0.036, h - 0.036), crack, [0, 0, 0.0274], NONE, flat),
    mesh(new THREE.PlaneGeometry(w - 0.05, h - 0.05), toon(0xffffff, { map: back, rim: 0 }), [0, 0, -0.0235], [0, Math.PI, 0], flat),
  )
  body.position.set(0, 0.012, 0.085)

  // The arrow stands on a spring, on a little dial on top of him.
  const long = 0.075
  const shape = new THREE.Shape([[-0.3, -1], [0.3, -1], [0.3, 0.05], [0.72, 0.05], [0, 1.05], [-0.72, 0.05], [-0.3, 0.05]].map(([x, y]) => new THREE.Vector2(x * long, y * long)))
  const arrow = mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.018, bevelSize: 0.007, bevelThickness: 0.007, bevelSegments: 3 }).translate(0, 0, -0.009), toon(PINK, { rim: 0.9, emissive: PINK, emissiveIntensity: 0.25 }))
  const needle = moving(group(arrow))
  const dial = group(
    mesh(new THREE.CylinderGeometry(0.066, 0.07, 0.014, 32).rotateX(Math.PI / 2), toon(0xffffff, { rim: 0.6 })), mesh(new THREE.TorusGeometry(0.066, 0.006, 8, 32), shell, [0, 0, 0.006]),
    ...[0, 1, 2, 3].map((i) => mesh(new THREE.SphereGeometry(0.0055, 8, 6), dark, [Math.sin(i * Math.PI / 2) * 0.054, Math.cos(i * Math.PI / 2) * 0.054, 0.008])), needle,
  )
  needle.position.z = 0.034
  dial.position.set(0, h / 2 + 0.05, 0.07)
  dial.rotation.x = -0.82 // tipped back, so forward is forward
  const cup = group(
    mesh(new THREE.SphereGeometry(0.04, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.62, 1).rotateX(Math.PI / 2), rubber), ...[0.028, 0.038, 0.048, 0.058].map((z) => mesh(new THREE.TorusGeometry(0.014, 0.004, 8, 20), dark, [0, 0, z])),
    mesh(new THREE.CylinderGeometry(0.01, 0.013, 0.07, 12), shell, [0, h / 2 + 0.02, 0.066], [-0.25, 0, 0]),
  )
  const root = group(cup, body, dial)
  melt(root)
  root.traverse((part) => (part.castShadow = false))
  // His front toward whoever owns the hand.
  root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, -1, 0)))
  root.position.set(0, -0.03, -0.045)
  root.visible = false
  hand.add(root)

  const turn = new Spring(0, 70, 9) // which way he faces
  const aim = new Spring(0, 95, 9)
  const nod = new Spring(0, 160, 7)
  let want = 0
  let was = ''
  let blink = 2
  let droop = 0
  return {
    root,
    nudge: (push = 5) => (nod.speed += push),
    // The arrow leaps before it settles.
    jump: () => (aim.speed += 14),
    // way: which way to go, as an angle to the right of straight ahead. Null: nowhere. meters: how far. mood: happy, worried or sulking. open: his mouth.
    update(dt, { way, meters, mood, open, calm, time, pace }) {
      if (!root.visible) return
      if (way === null) want = calm ? 0 : want + dt * 5
      else want += Math.atan2(Math.sin(way - want), Math.cos(way - want)) // always the short way round
      aim.target = want
      droop = ease(droop, mood === 'sulking' ? 1 : 0, 6, dt)
      needle.rotation.z = -(calm && way !== null ? want : aim.update(dt))
      arrow.rotation.x = -0.42 * droop
      needle.scale.setScalar(1 + (calm ? 0 : Math.sin(time * 5) * 0.045))
      turn.target = mood === 'sulking' ? Math.PI : 0
      body.rotation.y = turn.update(dt)
      const bounce = nod.update(dt) * 0.02
      body.rotation.x = -0.08 + bounce + 0.12 * droop
      body.rotation.z = calm ? 0 : Math.sin(time * 7.4) * 0.035 * pace
      body.position.y = 0.012 + (calm ? 0 : Math.sin(time * 2.1) * 0.002)
      if ((blink -= dt) < -0.13) blink = 1.6 + Math.random() * 3.2
      const eyes = way === null ? 'dizzy' : blink < 0 ? 'shut' : mood === 'worried' ? 'worried' : open > 0.5 && time % 3 > 1.4 ? 'happy' : 'open'
      const text = meters === null ? '? ? ?' : `${meters < 100 ? Math.ceil(meters) : Math.round(meters / 5) * 5} m`
      const face = { eyes, open: Math.round(open * 3) / 3, text }
      const key = `${eyes} ${face.open} ${text}`
      if (key === was) return
      was = key
      draw(pen, face)
      screen.needsUpdate = true
    },
  }
}
