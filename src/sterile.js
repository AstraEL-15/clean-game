// What Ms. Germaphobe puts on everything: bubble wrap, plastic, soap and stern little signs.
import * as THREE from 'three'
import { COLORS, box, group, lumpy, mesh, painting, toon } from './look.js'
import { glowing } from './walls.js'

export const LOUD = '"Darumadrop One", "Comic Sans MS", sans-serif'

// Bubble wrap, on the walls, from the floor up. Popping it is not allowed.
export function bubbleWrap() {
  const texture = painting(512, 512, (g) => {
    g.fillStyle = '#cbb2ff'
    g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 64; i++) {
      const row = Math.floor(i / 8)
      const x = (i % 8) * 64 + (row % 2 ? 48 : 16)
      const y = row * 64 + 32
      const dome = g.createRadialGradient(x - 8, y - 9, 2, x, y, 27)
      dome.addColorStop(0, '#f3eaff')
      dome.addColorStop(0.55, '#d6c2ff')
      dome.addColorStop(1, '#b497f2')
      for (const wrap of [0, -512, 512]) { // so nothing is cut off at the seam
        g.save()
        g.translate(wrap, 0)
        g.fillStyle = dome
        g.beginPath()
        g.arc(x, y, 26, 0, 7)
        g.fill()
        g.fillStyle = 'rgba(255, 255, 255, .85)'
        g.beginPath()
        g.ellipse(x - 9, y - 11, 7, 4, -0.7, 0, 7)
        g.fill()
        g.restore()
      }
    }
  })
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}

// Clear plastic you can only see by its shine.
export const plastic = () => new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main() { vec4 at = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -at.xyz; vP = position; gl_Position = projectionMatrix * at; }',
  fragmentShader: /* glsl */ `
    varying vec3 vN; varying vec3 vV; varying vec3 vP;
    void main() {
      vec3 n = normalize(vN), v = normalize(vV);
      float rim = pow(1. - abs(dot(n, v)), 2.2);
      float crinkle = sin(vP.x * 23. + sin(vP.y * 17. + vP.z * 9.) * 2.4) * sin(vP.y * 19. + sin(vP.x * 13.) * 2.);
      float shine = smoothstep(.82, .97, crinkle * .5 + .5 + dot(n, normalize(vec3(.3, .7, .5))) * .16);
      gl_FragColor = vec4(vec3(1.), clamp(rim * .5 + shine * .42 + .05, 0., .8));
      #include <colorspace_fragment>
    }`,
})

// Stitched by hand, in gloves. lines: [[text, size]].
export const sign = (width, high, paper, ink, lines) => painting(width, high, (g) => {
  g.fillStyle = paper
  g.fillRect(0, 0, width, high)
  g.strokeStyle = ink
  g.lineWidth = 8
  g.setLineDash([16, 11])
  g.strokeRect(16, 16, width - 32, high - 32)
  g.fillStyle = ink
  g.textAlign = 'center'
  lines.forEach(([text, size], i) => {
    g.font = `400 ${size}px ${LOUD}`
    g.fillText(text, width / 2, (high * (i + 1)) / (lines.length + 1) + size * 0.34, width - 60)
  })
})

// Something flat in a frame, ready to hang. It faces +Z.
export function framed(texture, w, h, edge = 0xffffff) {
  return group(
    mesh(box(w + 0.09, h + 0.09, 0.05, 0.022, 0.003), toon(edge, { rim: 0.5 })),
    mesh(new THREE.PlaneGeometry(w, h), toon(0xffffff, { map: texture, grain: 0.05, rim: 0 }), [0, 0, 0.03], [0, 0, 0], { cast: false }),
  )
}

// Every soap in town, on a shelf. In order of trust. It hangs on whatever is behind it.
export function soapShelf(count, wide = 1.5) {
  const colors = [0xff5f93, 0x37b6ff, 0xffd21f, 0x7ed957, 0x8c5bd6, 0xff8c33, 0x22a39f]
  const white = toon(0xffffff, { rim: 0.4 })
  const shelf = group(mesh(box(wide, 0.055, 0.24, 0.024, 0.004), white, [0, 0, 0.14]))
  const gap = (wide - 0.26) / (count - 1)
  for (let i = 0; i < count; i++) {
    const tall = 0.13 + 0.075 * Math.abs(Math.sin(i * 2.7))
    const fat = 0.04 + 0.016 * Math.abs(Math.cos(i * 1.9))
    const soap = toon(colors[i % 7], { rim: 0.7 })
    const bottle = group(
      mesh(new THREE.CylinderGeometry(fat, fat * 1.08, tall, 18), soap, [0, tall / 2, 0]),
      mesh(new THREE.SphereGeometry(fat, 18, 8, 0, 6.3, 0, 1.6).scale(1, 0.55, 1), soap, [0, tall, 0]),
      mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 10), white, [0, tall + fat * 0.55 + 0.018, 0]),
      mesh(box(0.06, 0.016, 0.022, 0.007), white, [0.014, tall + fat * 0.55 + 0.046, 0]),
    )
    bottle.position.set(0.13 - wide / 2 + i * gap, 0.027, 0.13 + Math.sin(i * 5) * 0.02)
    bottle.rotation.y = Math.sin(i * 3.3) * 0.8
    shelf.add(bottle)
  }
  return shelf
}

// A lamp with its own shower cap. It hangs from its origin and swings a little.
export function cappedLamp(cap = 0x8fe3cf, long = 0.5) {
  const lamp = group(
    mesh(new THREE.CylinderGeometry(0.009, 0.009, long, 6), toon(0xffffff), [0, -long / 2, 0]),
    mesh(new THREE.SphereGeometry(0.13, 24, 18), new THREE.MeshBasicMaterial({ color: 0xfff6dc }), [0, -long - 0.1, 0], [0, 0, 0], { cast: false }),
    mesh(new THREE.SphereGeometry(0.17, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon(cap, { rim: 0.6 }), [0, -long - 0.09, 0]),
    mesh(lumpy(new THREE.TorusGeometry(0.17, 0.022, 8, 34).rotateX(Math.PI / 2), 0.007, 40), toon(0xffffff), [0, -long - 0.09, 0]),
  )
  const halo = glowing()
  halo.position.y = -long - 0.14
  halo.scale.setScalar(0.7)
  lamp.add(halo)
  return { lamp, sway: (t) => lamp.rotation.set(Math.sin(t * 0.8) * 0.04, 0, Math.sin(t * 1.05) * 0.05) }
}
