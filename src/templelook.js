// What the temple is made of: honey-colored planks, white plaster, red pillars, and foam that holds you up.
import * as THREE from 'three'
import { outdoors } from './daylight.js'
import { LOUD } from './sterile.js'
import { Spring, box, clamp, ease, group, lumpy, mesh, painting, toon } from './look.js'
import { eyes, mouth } from './folks.js'
import { melt } from './melt.js'

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
export const RED = 0xe0523c
export const GOLD = 0xffc93f
export const JADE = 0x2fae8f
export const WOOD = 0xb8703a
export const paint = (color, rim = 0.5, grain = 0.2) => toon(color, { rim, grain })
export const plain = { cast: false, receive: false }

const wrap = (texture) => {
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}
// Long planks, rubbed by eleven years of slippers.
export const planks = (tones = ['#e8b06c', '#e2a660', '#edb877', '#dd9f58'], line = '#b87a3c') => wrap(painting(1024, 1024, (g) => {
  g.fillStyle = line
  g.fillRect(0, 0, 1024, 1024)
  for (let row = 0; row < 8; row++) {
    const shift = [0, 380, 700, 190, 560, 60, 820, 450][row]
    for (const start of [shift - 1024, shift - 512, shift, shift + 512]) {
      const tone = tones[(row * 3 + (((start - shift) / 512) & 1) * 2) % tones.length]
      g.fillStyle = tone
      g.beginPath()
      g.roundRect(start + 2.5, row * 128 + 2.5, 507, 123, 9)
      g.fill()
      g.save()
      g.clip()
      g.strokeStyle = 'rgba(150, 88, 34, .17)'
      g.lineWidth = 3
      for (let i = 0; i < 5; i++) {
        g.beginPath()
        const y = row * 128 + 16 + i * 24
        g.moveTo(start, y)
        for (let x = 0; x <= 512; x += 32) g.lineTo(start + x, y + Math.sin((x + row * 90 + i * 40) * 0.012) * 6)
        g.stroke()
      }
      g.restore()
    }
  }
}))
// White plaster with clouds in it, if you look for them.
export const plaster = (base = '#fff4e0', cloud = 'rgba(255, 224, 176, .5)') => wrap(painting(512, 512, (g) => {
  g.fillStyle = base
  g.fillRect(0, 0, 512, 512)
  g.strokeStyle = cloud
  g.lineWidth = 7
  g.lineCap = 'round'
  for (const [x, y, size] of [[120, 130, 1], [360, 330, 1.15]]) {
    g.beginPath()
    for (const [dx, dy, r, from, to] of [[-44, 8, 24, 1.6, 5.2], [-6, -10, 34, 3.5, 6], [40, 6, 26, 4.3, 7.9]]) {
      g.moveTo(x + (dx + Math.cos(from) * r) * size, y + (dy + Math.sin(from) * r) * size)
      g.arc(x + dx * size, y + dy * size, r * size, from, to)
    }
    g.moveTo(x - 46 * size, y + 33 * size)
    g.lineTo(x + 40 * size, y + 33 * size)
    g.stroke()
  }
}))

// Paper windows, with the light on behind them.
export function screens(wide, tall, across = 3, up = 4) {
  const wood = paint(0x8a4b26, 0.4)
  const made = group(mesh(new THREE.PlaneGeometry(wide, tall), outdoors(new THREE.MeshBasicMaterial({ color: 0xffedc2 }), 0x5a66c8), [0, 0, 0.03], [0, 0, 0], plain))
  for (let i = 0; i <= across; i++) made.add(mesh(box(i % across ? 0.035 : 0.08, tall + 0.08, 0.05, 0.012), wood, [(i / across - 0.5) * wide, 0, 0.045]))
  for (let i = 0; i <= up; i++) made.add(mesh(box(wide + 0.08, i % up ? 0.035 : 0.08, 0.052, 0.012), wood, [0, (i / up - 0.5) * tall, 0.046]))
  return melt(made)
}

export function pillar(tall) {
  const [red, gold, stone] = [paint(RED, 0.6), paint(GOLD, 0.8, 0.1), paint(0xd9cfe0, 0.4, 0.3)]
  return group(
    mesh(new THREE.CylinderGeometry(0.17, 0.185, tall, 22), red, [0, tall / 2, 0]),
    mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.22, 22), stone, [0, 0.11, 0]),
    ...[0.27, tall - 1.02].map((y) => mesh(new THREE.TorusGeometry(0.187, 0.024, 9, 26).rotateX(Math.PI / 2), gold, [0, y, 0])),
    mesh(box(0.5, 0.16, 0.5, 0.05), gold, [0, tall - 0.9, 0]),
  )
}

// Written with a very big brush. words: [[text, size, y]].
export const banner = (wide, tall, paper, ink, words) => painting(wide, tall, (g) => {
  g.fillStyle = paper
  g.fillRect(0, 0, wide, tall)
  g.strokeStyle = ink
  g.lineWidth = 6
  g.strokeRect(14, 14, wide - 28, tall - 28)
  g.fillStyle = ink
  g.textAlign = 'center'
  for (const [text, size, y] of words) {
    g.font = `400 ${size}px ${LOUD}`
    g.fillText(text, wide / 2, y, wide - 50)
  }
})

// A cloud that lets you through from below, and holds you from above. at: the middle of its top.
export function createCloud(who, { x, y, z, wide, deep }, size, { hides } = {}) {
  const foam = toon(0xffffff, { rim: 0.35, grain: 0.05, emissive: 0xd9e6ff, emissiveIntensity: 0.46 })
  const blob = (bx, by, bz, r, flat = 0.72) => mesh(new THREE.SphereGeometry(r, 26, 18).scale(1, flat, 1), foam, [bx, by, bz])
  const [w, d] = [wide / 2, deep / 2]
  const look = eyes(0.085, 0xf3dcee, [[-0.13, -0.13, d * 0.98], [0.13, -0.13, d * 0.98]], { sleepy: size === 9 ? 0.45 : 0.15 })
  const lips = mouth(0.034, [0, -0.255, d * 0.99], 0x8a4a78, 1.5)
  const blush = toon(0xffb3cf, { rim: 0 })
  const puffs = group(
    blob(0, -0.24, 0, Math.min(w, d) * 0.98, 0.34),
    ...Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * 6.283 + 0.35
      const r = 0.36 + 0.07 * Math.sin(i * 2.6)
      return blob(Math.cos(a) * (w - 0.26), -0.27 + 0.03 * Math.sin(i * 3.7), Math.sin(a) * (d - 0.26), r, 0.62)
    }),
    // What you walk on is a little flatter than it looks.
    mesh(lumpy(new THREE.CylinderGeometry(0.94, 0.98, 0.12, 34, 1).scale(w, 1, d), 0.012, 6), foam, [0, -0.07, 0]),
    ...[-1, 1].map((side) => mesh(new THREE.SphereGeometry(0.045, 14, 10).scale(1.3, 0.7, 0.35), blush, [side * 0.27, -0.22, d * 0.95], [0, side * 0.3, 0], plain)),
  )
  melt(puffs)
  const root = group(puffs, ...look, lips)
  root.position.set(x, y, z)
  const squash = new Spring(1, 130, 8)
  let there = 1 // 0 while somebody's head is in it
  let stood = false
  return {
    root, who, hides,
    pokeable: { who, center: V(x, y - 0.22, z + d * 0.55), radius: 0.5, react(world) { squash.speed = -4; look.forEach((eye) => eye.kick(4 - Math.random() * 8, 6)); world.sound.fwump() } },
    get stood() { return stood },
    // body: where his feet are. head: his eyes. Says 'on' the moment he lands on it.
    update(dt, t, { body, head, calm, lookAt, talking, particles, sound }) {
      const over = Math.abs(body.x - x) < w && Math.abs(body.z - z) < d
      const inside = Math.abs(head.x - x) < w + 0.35 && Math.abs(head.z - z) < d + 0.35 && head.y > y - 0.68 && body.y < y - 0.06
      if (inside && there > 0.9) {
        particles.bubbles(V(x, y - 0.2, z), 26, 1.2)
        sound.fwump()
      }
      there = ease(there, inside ? 0 : 1, inside ? 26 : 9, dt)
      const now = over && Math.abs(body.y - y) < 0.05
      const news = now && !stood
      if (news) squash.speed = -3.4
      stood = now
      const tall = clamp(squash.update(dt), 0.6, 1.4)
      const breath = calm ? 0 : Math.sin(t * 1.1 + size) * 0.012
      const size3 = Math.max(0.001, there)
      root.scale.set((1 + (1 - tall) * 0.3) * size3, (tall + breath) * size3, (1 + (1 - tall) * 0.3) * size3)
      root.visible = there > 0.02
      lips.scale.y = 0.28 + talking * 0.95
      look.forEach((eye) => eye.update(dt, lookAt))
      return news ? 'on' : null
    },
  }
}
