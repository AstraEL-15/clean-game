// Money that flies into your pocket, and presents that arrive in a bubble.
import * as THREE from 'three'
import { GooglyEye, clamp, group, mesh, painting, smooth, toon } from './look.js'
import { film } from './bubble.js'

function bill() {
  return painting(256, 116, (g) => {
    g.fillStyle = '#8fe08a'
    g.fillRect(0, 0, 256, 116)
    g.strokeStyle = '#2f8f55'
    g.lineWidth = 7
    g.strokeRect(9, 9, 238, 98)
    g.fillStyle = '#d9ffd0'
    g.beginPath()
    g.arc(128, 58, 38, 0, 7)
    g.fill()
    g.fillStyle = '#2f8f55'
    g.font = '400 58px "Darumadrop One", "Comic Sans MS", sans-serif'
    g.textAlign = 'center'
    g.fillText('5', 128, 79)
    g.font = '400 26px "Darumadrop One", "Comic Sans MS", sans-serif'
    for (const x of [42, 214]) g.fillText('$', x, 66)
  })
}

// onArrive(worth): one bill or coin reached Clean's pocket.
export function createCash(crew, onArrive) {
  const paper = new THREE.MeshBasicMaterial({ map: bill(), side: THREE.DoubleSide })
  const shape = new THREE.PlaneGeometry(0.17, 0.077, 6, 1)
  const curl = shape.attributes.position
  for (let i = 0; i < curl.count; i++) curl.setZ(i, Math.sin(curl.getX(i) * 26) * 0.012)
  const coin = new THREE.CylinderGeometry(0.034, 0.034, 0.011, 22).rotateX(Math.PI / 2)
  const gold = toon(0xffc21a, { rim: 0.9, emissive: 0xffa500, emissiveIntensity: 0.25 })
  const flying = []
  const gifts = []
  const to = new THREE.Vector3()
  const skin = film()
  const shell = new THREE.SphereGeometry(0.27, 32, 24)

  return {
    // How much of it is still in the air.
    get owed() { return flying.reduce((sum, { worth }) => sum + worth, 0) },
    // Showers money out of a spot. Fives are bills, ones are coins.
    pay(from, amount) {
      const worths = [...Array(Math.floor(amount / 5)).fill(5), ...Array(amount % 5).fill(1)]
      worths.forEach((worth, i) => {
        const piece = worth === 5 ? mesh(shape, paper, [0, 0, 0], [0, 0, 0], { receive: false }) : mesh(coin, gold)
        piece.visible = false
        crew.add(piece)
        const a = i * 2.4
        flying.push({ piece, worth, age: -i * 0.09, from: from.clone(), up: new THREE.Vector3(Math.cos(a) * 0.34, 0.5 + 0.16 * Math.sin(i * 1.9), Math.sin(a) * 0.3), spin: 3 + (i % 4), last: 1.25 + (i % 3) * 0.08 })
      })
      return worths.length * 0.09 + 1.4 // seconds until all of it has landed
    },
    // Floats something over in a bubble. onPop(): it's his now.
    gift(thing, from, onPop) {
      const present = group(thing, mesh(shell, skin, [0, 0, 0], [0, 0, 0], { cast: false, receive: false }))
      present.children[1].renderOrder = 3
      crew.add(present)
      gifts.push({ present, from: from.clone(), age: 0, onPop })
      return 2.1
    },
    // Everything still in the air counts as caught, for when Clean walks out.
    catchAll() {
      for (const { piece } of flying.splice(0)) crew.remove(piece)
      for (const { present, onPop } of gifts.splice(0)) {
        crew.remove(present)
        onPop(present.position)
      }
    },
    update(dt, camera, calm) {
      skin.uniforms.uTime.value += calm ? 0 : dt
      for (const bit of [...flying]) {
        bit.age += dt
        if (bit.age < 0) continue
        const { piece, from, up, spin, last, worth } = bit
        piece.visible = true
        const t = clamp(bit.age / last)
        camera.localToWorld(to.set(0.42, 0.2, -0.62)) // up to the money badge
        // Bursts out, hangs for a moment, then swoops over.
        const out = 1 - (1 - clamp(t / 0.45)) ** 3
        piece.position.copy(from).addScaledVector(up, out).lerp(to, smooth(0.42, 1, t) ** 1.4)
        if (calm) piece.quaternion.copy(camera.quaternion)
        else piece.rotation.set(Math.sin(bit.age * spin) * 0.7, bit.age * spin * 1.6, Math.cos(bit.age * spin * 0.8) * 0.5)
        piece.scale.setScalar(smooth(0, 0.12, t) * (1 - 0.72 * smooth(0.8, 1, t)))
        if (t >= 1) {
          crew.remove(piece)
          flying.splice(flying.indexOf(bit), 1)
          onArrive(worth)
        }
      }
      for (const gift of [...gifts]) {
        gift.age += dt
        const { present, from } = gift
        const t = clamp(gift.age / 1.9)
        camera.localToWorld(to.set(0.06, -0.06, -0.86))
        present.position.copy(from).lerp(to, smooth(0, 1, t))
        present.position.y += Math.sin(t * Math.PI) * 0.22
        // Twirls once, then looks Clean in the eye.
        const facing = Math.atan2(camera.position.x - present.position.x, camera.position.z - present.position.z)
        present.rotation.y = facing + (calm ? 0 : (1 - smooth(0, 0.5, t)) * -6.28 + Math.sin(gift.age * 5) * 0.16)
        present.scale.setScalar(smooth(0, 0.16, t))
        present.traverse((part) => part instanceof GooglyEye && part.update(dt, camera.position))
        if (t >= 1) {
          crew.remove(present)
          gifts.splice(gifts.indexOf(gift), 1)
          gift.onPop(present.position)
        }
      }
    },
  }
}
