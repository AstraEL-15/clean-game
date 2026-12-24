// What Clean's family house is made of: corrugated cardboard, tape, crayon and drinking straws.
import * as THREE from 'three'
import { box, group, mesh, painting, toon } from './look.js'
import { moving } from './melt.js'
import { Heap, dice } from './stage.js'
import { LOUD } from './sterile.js'

export const [LEMON, SODA, TURQUOISE, CARD, DEEP, CREAM] = [0xffe233, 0xf4516c, 0x2bbfb3, 0xdfa768, 0xb57f47, 0xfff3d6]
export const SUN = new THREE.Vector3(-0.34, -0.72, -0.6).normalize() // in through the front windows
const flat = { cast: false }
const none = [0, 0, 0]

const repeats = (texture) => {
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}
// Draws something wherever it has to be for the edges to match up. at(x, y): 512 wide and high.
export function seamless(g, x, y, draw) {
  for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) {
    g.save()
    g.translate(x + dx, y + dy)
    draw(g)
    g.restore()
  }
}
// Cardboard, painted over. You can still see the ribs.
export const corrugated = (paint, draw = () => {}, rib = 'rgba(120, 60, 20, .09)') => repeats(painting(512, 512, (g) => {
  g.fillStyle = paint
  g.fillRect(0, 0, 512, 512)
  draw(g)
  g.fillStyle = rib
  for (let i = 0; i < 32; i++) g.fillRect(i * 16, 0, 7, 512)
  g.fillStyle = 'rgba(255, 255, 255, .1)'
  for (let i = 0; i < 32; i++) g.fillRect(i * 16 + 9, 0, 3, 512)
}))
// A slice of lemon, around the middle.
export function slice(g, r, peel = '#ffc21a', flesh = '#fff6b0', pips = '#ffe45c') {
  g.fillStyle = peel
  g.beginPath()
  g.arc(0, 0, r, 0, 7)
  g.fill()
  g.fillStyle = '#ffffff'
  g.beginPath()
  g.arc(0, 0, r * 0.86, 0, 7)
  g.fill()
  for (let i = 0; i < 8; i++) {
    g.save()
    g.rotate((i * Math.PI) / 4)
    g.fillStyle = i % 2 ? pips : flesh
    g.beginPath()
    g.moveTo(0, -r * 0.1)
    g.arc(0, 0, r * 0.76, -Math.PI / 2 - 0.33, -Math.PI / 2 + 0.33)
    g.closePath()
    g.fill()
    g.restore()
  }
}
// Floors: popsicle sticks, side by side, and never the same length.
export const sticks = (colors) => repeats(painting(512, 512, (g) => {
  const roll = dice(31)
  g.fillStyle = '#9a6433'
  g.fillRect(0, 0, 512, 512)
  for (let row = 0; row < 8; row++) {
    let x = -roll(0, 200)
    while (x < 512) {
      const long = 210 + Math.floor(roll(0, 3)) * 34
      const color = colors[Math.floor(roll(0, colors.length))]
      for (const wrap of [0, 512]) {
        g.fillStyle = color
        g.beginPath()
        g.roundRect(x + wrap + 3, row * 64 + 3, long - 6, 58, 26)
        g.fill()
        g.fillStyle = 'rgba(255, 255, 255, .22)'
        g.beginPath()
        g.roundRect(x + wrap + 22, row * 64 + 11, long - 70, 7, 4)
        g.fill()
      }
      x += long
      if (x > 300) break
    }
  }
}))

// A crayon. It never goes over the same line the same way twice.
export function crayon(g, points, color, wide = 7) {
  g.lineCap = g.lineJoin = 'round'
  for (const [shift, alpha] of [[0, 0.95], [1.6, 0.6], [-1.8, 0.4]]) {
    g.globalAlpha = alpha
    g.strokeStyle = color
    g.lineWidth = wide * (1 - Math.abs(shift) * 0.16)
    g.beginPath()
    points.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x + shift * Math.sin(i * 2.1), y + shift * Math.cos(i * 1.7)))
    g.stroke()
  }
  g.globalAlpha = 1
}
export const loop = (x, y, r, squash = 1, from = 0, to = 6.5) => Array.from({ length: 22 }, (_, i) => {
  const a = from + ((to - from) * i) / 21
  return [x + Math.cos(a) * r, y + Math.sin(a) * r * squash]
})
export function lettering(g, text, x, y, size, color = '#2b1745', tilt = 0, wide) {
  g.save()
  g.translate(x, y)
  g.rotate(tilt)
  g.textAlign = 'center'
  g.fillStyle = color
  g.font = `400 ${size}px ${LOUD}`
  g.fillText(text, 0, 0, wide)
  g.restore()
}
// The two of them, the way a six-year-old would draw them.
export function kids(g, x, y, size) {
  const s = size / 100
  crayon(g, [[x - 40 * s, y - 66 * s], [x - 66 * s, y - 20 * s], [x - 40 * s, y], [x - 14 * s, y - 20 * s], [x - 40 * s, y - 66 * s]], '#22a39f', 6 * s)
  crayon(g, [[x + 22 * s, y], [x + 22 * s, y - 50 * s], [x + 62 * s, y - 50 * s], [x + 62 * s, y], [x + 22 * s, y]], '#2f7fe6', 6 * s)
  crayon(g, [[x + 42 * s, y - 50 * s], [x + 42 * s, y - 66 * s], [x + 66 * s, y - 66 * s]], '#ffb300', 7 * s)
  crayon(g, [[x - 20 * s, y - 22 * s], [x, y - 14 * s], [x + 22 * s, y - 24 * s]], '#2b1745', 5 * s) // holding hands
  for (const [cx, cy] of [[-48, -26], [-32, -26], [34, -32], [50, -32]]) {
    g.fillStyle = '#2b1745'
    g.beginPath()
    g.arc(x + cx * s, y + cy * s, 3.6 * s, 0, 7)
    g.fill()
  }
  crayon(g, loop(x - 40 * s, y - 18 * s, 9 * s, 0.8, 0.3, 2.8), '#d1286a', 4 * s)
  crayon(g, loop(x + 42 * s, y - 24 * s, 9 * s, 0.8, 0.3, 2.8), '#d1286a', 4 * s)
}

// A drawing on paper, held up by two bits of tape. It faces +Z.
export function taped(texture, w, h, tilt = 0) {
  const sheet = group(
    mesh(new THREE.PlaneGeometry(w, h), toon(0xffffff, { map: texture, rim: 0, grain: 0.05 }), [0, 0, 0.006], none, flat),
    ...[-1, 1].map((side) => tape(0.13, [side * (w / 2 - 0.02), h / 2 - 0.01, 0.012], side * -0.7)),
  )
  sheet.rotation.z = tilt
  return sheet
}
const sticky = new THREE.MeshToonMaterial({ color: 0xf3dfa4, transparent: true, opacity: 0.86 })
// One strip, lying on whatever is behind it.
export const tape = (long, at, tilt = 0, wide = 0.055) => mesh(new THREE.PlaneGeometry(long, wide), sticky, at, [0, 0, tilt], flat)

// Drinking straws, for railings and anything else that needs to look sturdy. spots: [x, y, z, long].
let candy
export function straws(spots, thick = 0.022) {
  candy ??= repeats(painting(64, 64, (g) => {
    g.fillStyle = '#ffffff'
    g.fillRect(0, 0, 64, 64)
    g.fillStyle = '#f4516c'
    for (const x of [-64, 0, 64]) {
      g.beginPath()
      g.moveTo(x, 64)
      g.lineTo(x + 32, 64)
      g.lineTo(x + 96, 0)
      g.lineTo(x + 64, 0)
      g.fill()
    }
  }))
  const map = candy.clone()
  map.repeat.set(2, 9)
  const made = new Heap(spots.length, new THREE.CylinderGeometry(thick, thick, 1, 12), toon(0xffffff, { map, rim: 0.4, grain: 0 }))
  spots.forEach(([x, y, z, long], i) => {
    made.put(i, x, y, z, 1)
    const at = new THREE.Matrix4()
    made.getMatrixAt(i, at)
    made.setMatrixAt(i, at.scale(new THREE.Vector3(1, long, 1)))
  })
  return made
}

// A square window, cut out with a kitchen knife. The flaps became shutters. at: the middle of the hole, on the inside of the wall.
export function cutout([x, y, z], turn, view, [w, h] = [1, 0.9], paint = CARD) {
  const edge = toon(DEEP, { rim: 0.2 })
  const card = toon(paint, { rim: 0.4 })
  const made = group(
    ...[-1, 1].map((side) => mesh(box(w + 0.08, 0.05, 0.24, 0.012), edge, [0, side * (h / 2 + 0.01), -0.09])),
    ...[-1, 1].map((side) => mesh(box(0.05, h + 0.08, 0.24, 0.012), edge, [side * (w / 2 + 0.01), 0, -0.09])),
    mesh(box(0.035, h, 0.035, 0.01), card, [0, 0, -0.08]), mesh(box(w, 0.035, 0.035, 0.01), card, [0, 0.05, -0.08]),
    mesh(new THREE.PlaneGeometry(4.2, 4.2), view.isMaterial ? view : new THREE.MeshBasicMaterial({ map: view }), [0, 0.1, -1.5], none, { cast: false, receive: false }),
  )
  moving(made.children.at(-1)).name = 'view' // only a picture, for when the real outside isn't there
  for (const side of [-1, 1]) {
    const hinge = group(mesh(box(w / 2 - 0.02, h - 0.02, 0.03, 0.01, 0.004), card, [side * (w / 4), 0, 0]), tape(h * 0.4, [side * (w / 4), 0.02, 0.018], 1.3))
    hinge.position.set(side * (w / 2 + 0.03), 0, 0.04)
    hinge.rotation.y = side * -0.42
    made.add(hinge)
  }
  made.position.set(x, y, z)
  made.rotation.y = turn
  return made
}
// Two curtains that used to be tablecloths, for in front of a cutout().
export function curtains([x, y, z], turn, [w, h], color = 0xff8fb5) {
  const cloth = new THREE.PlaneGeometry(w * 0.34, h + 0.26, 12, 1)
  const p = cloth.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 62) * 0.022)
  cloth.computeVertexNormals()
  const paint = toon(color, { side: THREE.DoubleSide, rim: 0.3 })
  const made = group(
    mesh(new THREE.CylinderGeometry(0.014, 0.014, w + 0.5, 10).rotateZ(Math.PI / 2), toon(LEMON, { rim: 0.6 }), [0, h / 2 + 0.16, 0.1]),
    ...[-1, 1].map((side) => mesh(cloth, paint, [side * (w / 2 + 0.02), 0.02, 0.1])),
  )
  made.position.set(x, y, z)
  made.rotation.y = turn
  return made
}

// The top of a lemon squeezer: ridges all around, and a point. The bottom is at y = 0.
export function squeezer(radius, high, ridges = 14, detail = 84) {
  const made = new THREE.SphereGeometry(1, detail, 26, 0, Math.PI * 2, 0, Math.PI / 2)
  const p = made.attributes.position
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]
    const ridge = 0.86 + 0.14 * Math.abs(Math.cos((Math.atan2(z, x) * ridges) / 2))
    const slim = 1 - 0.32 * y * y // more of a point than a ball
    p.setXYZ(i, x * radius * ridge * slim, y * high, z * radius * ridge * slim)
  }
  made.computeVertexNormals()
  return made
}
