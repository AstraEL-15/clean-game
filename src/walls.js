// What every room in town is built from: tiles, a round window with the town behind it, and sunshine.
import * as THREE from 'three'
import { painting } from './look.js'

export function tiles(colors, line) {
  const texture = painting(512, 512, (g) => {
    g.fillStyle = line
    g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 16; i++) {
      const col = i % 4
      const row = Math.floor(i / 4)
      g.fillStyle = colors[(col + row) % 2 ? 1 : 0]
      g.save()
      g.translate(col * 128 + 64, row * 128 + 64)
      g.rotate(Math.sin(i * 12.9) * 0.035)
      g.beginPath()
      g.roundRect(-58, -58, 116, 116, 16)
      g.fill()
      g.fillStyle = 'rgba(255, 255, 255, .16)'
      g.beginPath()
      g.roundRect(-46, -48, 60, 12, 6)
      g.fill()
      g.restore()
    }
  })
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}

export const repeat = (texture, x, y) => {
  const copy = texture.clone()
  copy.repeat.set(x, y)
  copy.needsUpdate = true
  return copy
}

export function townView() {
  return painting(512, 512, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 512)
    sky.addColorStop(0, '#55c8f5')
    sky.addColorStop(0.6, '#ffe9a8')
    g.fillStyle = sky
    g.fillRect(0, 0, 512, 512)
    g.fillStyle = '#fff8d6'
    g.beginPath()
    g.arc(150, 150, 46, 0, 7)
    g.fill()
    g.fillStyle = '#7ed957'
    g.beginPath()
    g.ellipse(120, 470, 260, 130, 0, 0, 7)
    g.ellipse(430, 480, 220, 150, 0, 0, 7)
    g.fill()
    // A teapot house, a boot house and a fish-bowl house.
    g.fillStyle = '#ff5f93'
    g.beginPath()
    g.ellipse(130, 330, 66, 52, 0, 0, 7)
    g.fill()
    g.lineWidth = 14
    g.strokeStyle = '#ff5f93'
    g.beginPath()
    g.arc(62, 326, 26, 1.2, 5)
    g.moveTo(188, 335)
    g.lineTo(226, 296)
    g.stroke()
    g.fillRect(118, 262, 24, 20)
    g.fillStyle = '#8c5bd6'
    g.beginPath()
    g.roundRect(268, 232, 58, 130, 18)
    g.roundRect(268, 312, 116, 50, 24)
    g.fill()
    g.fillStyle = 'rgba(190, 240, 255, .9)'
    g.beginPath()
    g.arc(442, 318, 46, 0, 7)
    g.fill()
    g.fillStyle = '#ff8c33'
    g.beginPath()
    g.ellipse(440, 326, 18, 11, 0, 0, 7)
    g.fill()
    g.fillStyle = '#fff2a0'
    for (const [x, y] of [[104, 322], [150, 322], [286, 262], [286, 318], [346, 330]]) g.fillRect(x, y, 18, 22)
  })
}

// A thick wall lying along x, from the floor up, with a round hole for a window.
export function wallWithHole(length, height, along, up, radius = 0.5) {
  const wall = new THREE.Shape()
  wall.moveTo(-length / 2, 0)
  wall.lineTo(length / 2, 0)
  wall.lineTo(length / 2, height)
  wall.lineTo(-length / 2, height)
  const hole = new THREE.Path()
  hole.absarc(along, up, radius, 0, Math.PI * 2)
  wall.holes.push(hole)
  return new THREE.ExtrudeGeometry(wall, { depth: 0.2, bevelEnabled: false, curveSegments: 40 })
}

// The soft glow around a lamp.
export function glowing() {
  return new THREE.Sprite(new THREE.SpriteMaterial({
    map: painting(128, 128, (g) => {
      const soft = g.createRadialGradient(64, 64, 6, 64, 64, 62)
      soft.addColorStop(0, 'rgba(255, 226, 140, .9)')
      soft.addColorStop(0.3, 'rgba(255, 200, 90, .35)')
      soft.addColorStop(1, 'rgba(255, 180, 60, 0)')
      g.fillStyle = soft
      g.fillRect(0, 0, 128, 128)
    }),
    blending: THREE.AdditiveBlending, depthWrite: false,
  }))
}

// Sun through a round window, with a beam you can see and dust drifting in it.
export function sunlight({ from, toward, length: beamLength }) {
  const sun = new THREE.DirectionalLight(0xffdd9c, 4.2)
  sun.position.copy(from).addScaledVector(toward, -7)
  sun.target.position.copy(from).addScaledVector(toward, 2)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5, near: 0.1, far: 16 })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.02
  sun.shadow.radius = 5

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.56, beamLength, 40, 1, true),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main() { vUv = uv; vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -p.xyz; gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main() { float soft = pow(abs(dot(normalize(vN), normalize(vV))), 1.6); gl_FragColor = vec4(1., .86, .55, soft * smoothstep(0., .75, vUv.y) * .13); }',
    }),
  )
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), toward)
  beam.position.copy(from).addScaledVector(toward, beamLength / 2 + 0.05)
  beam.renderOrder = 2

  const speck = painting(32, 32, (g) => {
    const soft = g.createRadialGradient(16, 16, 2, 16, 16, 15)
    soft.addColorStop(0, '#fff')
    soft.addColorStop(1, 'rgba(255, 255, 255, 0)')
    g.fillStyle = soft
    g.fillRect(0, 0, 32, 32)
  })
  const motes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xfff0c0, size: 0.013, map: speck, transparent: true, opacity: 0.75, depthWrite: false }))
  const spots = Array.from({ length: 90 }, () => [Math.random() * beamLength, Math.random() * 6.28, Math.sqrt(Math.random()) * 0.45, Math.random() * 9])
  motes.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(270), 3))
  motes.frustumCulled = false
  const side = new THREE.Vector3().crossVectors(toward, new THREE.Vector3(0, 1, 0)).normalize()
  const up = new THREE.Vector3().crossVectors(side, toward)
  return {
    parts: [sun, sun.target, beam, motes],
    update(t) {
      const p = motes.geometry.attributes.position
      spots.forEach(([along, angle, r, phase], i) => {
        const a = angle + t * 0.07
        const s = Math.cos(a) * r + Math.sin(t * 0.3 + phase) * 0.05
        const u = Math.sin(a) * r + Math.sin(t * 0.21 + phase * 2) * 0.06
        const l = along + Math.sin(t * 0.13 + phase) * 0.1
        p.setXYZ(i, from.x + toward.x * l + side.x * s + up.x * u, from.y + toward.y * l + side.y * s + up.y * u, from.z + toward.z * l + side.z * s + up.z * u)
      })
      p.needsUpdate = true
    },
  }
}
