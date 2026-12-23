// Germs: small, rude and terrified of soap.
import * as THREE from 'three'
import { group, lumpy, mesh, smooth, toon } from './look.js'

const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff })
const eyeDark = new THREE.MeshBasicMaterial({ color: 0x1a0d2b })

// settle(seat, [x, y]): puts a germ's seat on the surface, with its up pointing away from it.
export function createGerms(home, { width, height }, settle) {
  let germs = []
  let time = 0
  const here = new THREE.Vector3()

  function addGerm({ x, y, size, color }, index) {
    const skin = toon(color, { rim: 0.8 })
    const legs = [-1, 1].map((side) => mesh(new THREE.CapsuleGeometry(0.006, 0.018, 3, 6), skin, [side * 0.018, 0.012, 0]))
    const eyeCount = [2, 1, 3, 2][index % 4]
    const eyeballs = Array.from({ length: eyeCount }, (_, i) => {
      const r = eyeCount === 1 ? 0.024 : 0.015
      const spread = (i - (eyeCount - 1) / 2) * 0.027
      return group(
        mesh(new THREE.SphereGeometry(r, 14, 10), eyeWhite, [spread, 0.066 - Math.abs(spread) * 0.25, 0.031], [0, 0, 0], { cast: false }),
        mesh(new THREE.SphereGeometry(r * 0.55, 10, 8), eyeDark, [spread, 0.066 - Math.abs(spread) * 0.25, 0.031 + r * 0.62], [0, 0, 0], { cast: false }),
      )
    })
    const mouthHole = mesh(new THREE.SphereGeometry(0.012, 12, 8).scale(1.2, 0.8, 0.4), eyeDark, [0, 0.037, 0.04], [0, 0, 0], { cast: false })
    const germBody = group(mesh(lumpy(new THREE.SphereGeometry(0.042, 26, 18), 0.005, 60), skin, [0, 0.05, 0]), ...legs, ...eyeballs, mouthHole)
    germBody.scale.setScalar(size)
    const seat = group(germBody)
    settle(seat, [x, y])
    home.add(seat)
    // late: seconds until it can be seen, if it has been hiding.
    germs.push({ x, y, size, seat, body: germBody, mouth: mouthHole, scared: false, phase: index * 1.9, gone: 0, rude: 0, late: 0, grown: 1 })
  }
  const cellUnder = ({ x, y }, { cols, rows }) => Math.floor((y / height) * rows) * cols + Math.floor((x / width) * cols)

  return {
    onGone: null,
    onScared: null,
    settleIn(list, picture) {
      for (const { seat } of germs) {
        seat.removeFromParent()
        seat.traverse((part) => part.geometry?.dispose())
      }
      germs = []
      list.forEach(addGerm)
      for (const germ of germs) if (picture.cells[cellUnder(germ, picture)] < 0.5) germ.gone = 1 // popped last time
    },
    // Looks at the dirt again: no filth, no germ. Foam is terrifying.
    notice({ cells, foam, cols, rows }, toWorld) {
      for (const germ of germs) {
        if (germ.gone) continue
        const i = cellUnder(germ, { cols, rows })
        const at = toWorld([germ.x, germ.y], 0.05)
        if (cells[i] < 0.5) {
          germ.gone = 0.001
          this.onGone?.(at)
        } else if (foam[i] > 0.3 && !germ.scared) {
          germ.scared = true
          this.onScared?.(at)
        }
      }
    },
    // A dry rag got stuck on the slime. The germs find this hilarious.
    jeer() {
      for (const germ of germs) if (!germ.scared) germ.rude = 1.4
    },
    hide() {
      for (const germ of germs) germ.late = Infinity
    },
    // Out they come, one after another. Returns how many there are.
    reveal() {
      germs.forEach((germ, i) => {
        germ.late = 0.35 + i * 0.16
        germ.grown = 0
        germ.rude = 2 + i * 0.16
      })
      return germs.length
    },
    update(dt, { camera, calm }) {
      time += dt
      for (const germ of germs) {
        const { seat, body, size, phase } = germ
        seat.visible = germ.late <= 0
        if (germ.late > 0) {
          germ.late -= dt
          continue
        }
        if (germ.gone) {
          germ.gone += dt * 6
          body.scale.setScalar(Math.max(0.001, size * (1 + germ.gone * 0.9) * (1 - smooth(0.4, 1, germ.gone))))
          body.visible = germ.gone < 1
          continue
        }
        germ.grown = Math.min(1, germ.grown + dt * 4)
        germ.rude = Math.max(0, germ.rude - dt)
        const full = size * germ.grown * (1 + 0.5 * Math.sin(germ.grown * Math.PI))
        const fear = germ.scared ? 1 : 0
        const bounce = calm ? 0 : germ.rude > 0 ? Math.abs(Math.sin(time * 17 + phase)) : fear ? Math.abs(Math.sin(time * 23 + phase)) * 0.5 : 0
        const breathe = 1 + Math.sin(time * 3 + phase) * 0.05 + bounce * 0.12
        body.scale.set(full * (2 - breathe), full * breathe, full * (2 - breathe))
        body.position.set(calm ? 0 : Math.sin(time * 41 + phase) * 0.003 * fear, 0.012 + bounce * 0.03, 0)
        seat.worldToLocal(here.copy(camera.position))
        body.rotation.y = Math.atan2(here.x, here.z)
        body.rotation.z = Math.sin(time * 2.2 + phase) * 0.12
        germ.mouth.scale.setScalar(fear ? 1.7 : germ.rude > 0 ? 1 + bounce * 0.6 : 0.7)
      }
    },
  }
}
