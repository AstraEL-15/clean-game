// Dust bunnies: made of dust, and bunnies. When you clean the spot they sit on, they hop to a dirtier one.
import * as THREE from 'three'
import { COLORS, clamp, group, lumpy, mesh, mix, smooth, toon } from './look.js'
import { melt, moving } from './melt.js'

const white = new THREE.MeshBasicMaterial({ color: 0xffffff })
const dark = new THREE.MeshBasicMaterial({ color: 0x1a0d2b })
const DIRTY = 0.3 // less than this, and there's nothing to sit on
const FLUFF = [0xf1e6ff, 0xffe3f1, 0xe3dcff, 0xfff1dc, 0xdff0ff]

function createBunny({ hue, mayor }) {
  const fluff = toon(FLUFF[hue % FLUFF.length], { rim: 0.9, grain: 0.5 })
  const pink = toon(0xff9dbf, { rim: 0.4 })
  const ears = [-1, 1].map((side) => {
    const ear = group(
      mesh(lumpy(new THREE.CapsuleGeometry(0.018, 0.085, 5, 12).scale(1, 1, 0.6), 0.003, 80), fluff, [0, 0.055, 0]),
      mesh(new THREE.CapsuleGeometry(0.009, 0.06, 4, 8).scale(1, 1, 0.5), pink, [0, 0.055, 0.007], [0, 0, 0], { cast: false }),
    )
    ear.position.set(side * 0.03, 0.115, -0.005)
    ear.userData.side = side
    return ear
  })
  const mouth = moving(mesh(new THREE.SphereGeometry(0.011, 12, 8).scale(1.2, 0.8, 0.4), dark, [0, 0.05, 0.076], [0, 0, 0], { cast: false }))
  const body = group(
    mesh(lumpy(lumpy(new THREE.SphereGeometry(0.075, 30, 22).scale(1, 0.95, 1.02), 0.008, 55), 0.004, 130), fluff, [0, 0.072, 0]),
    mesh(lumpy(new THREE.SphereGeometry(0.03, 14, 10), 0.005, 90), toon(0xf4ecfb, { rim: 0.9 }), [0, 0.05, -0.078]),
    ...[-0.027, 0.027].flatMap((x) => [
      mesh(new THREE.SphereGeometry(0.019, 14, 10), white, [x, 0.09, 0.062], [0, 0, 0], { cast: false }),
      mesh(new THREE.SphereGeometry(0.011, 10, 8), dark, [x * 0.92, 0.09, 0.075], [0, 0, 0], { cast: false }),
    ]),
    mesh(new THREE.SphereGeometry(0.008, 10, 8).scale(1.3, 1, 1), pink, [0, 0.068, 0.08], [0, 0, 0], { cast: false }),
    ...[-0.035, 0.035].map((x) => mesh(new THREE.SphereGeometry(0.02, 12, 8).scale(1, 0.55, 1.5), fluff, [x, 0.01, 0.045])),
    ...ears, mouth,
  )
  if (mayor) {
    const felt = toon(0x3a2260, { rim: 0.6 })
    const gold = toon(0xffc21a, { rim: 0.9 })
    const hat = group(
      mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.008, 24), felt),
      mesh(new THREE.CylinderGeometry(0.041, 0.036, 0.075, 24), felt, [0, 0.038, 0]),
      mesh(new THREE.CylinderGeometry(0.0375, 0.037, 0.016, 24), toon(COLORS.pink), [0, 0.012, 0]),
    )
    hat.position.set(0, 0.142, 0.02)
    hat.rotation.set(-0.1, 0, 0.14)
    const sash = mesh(new THREE.TorusGeometry(0.076, 0.008, 6, 30).scale(1, 1, 1.5), toon(0xff3b5c), [0, 0.066, 0.002], [Math.PI / 2 - 0.5, 0.5, 0], { cast: false })
    body.add(hat, sash, mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.006, 16).rotateX(Math.PI / 2), gold, [0.03, 0.04, 0.084], [0, 0.3, 0], { cast: false }))
  }
  melt(body)
  return { body, ears, mouth }
}

// home: what they live on, with its x and z along the picture and its y away from the surface.
export function createBunnies(home, { width, height }) {
  let bunnies = []
  let picture = null
  let time = 0
  const here = new THREE.Vector3()
  const dirtAt = ({ x, y }) => picture.cells[Math.min(picture.rows - 1, Math.floor((y / height) * picture.rows)) * picture.cols + Math.min(picture.cols - 1, Math.floor((x / width) * picture.cols))]
  const seat = (bunny, x, y, lift = 0) => bunny.seat.position.set(x - width / 2, lift, y - height / 2)

  // The nicest dirty spot that isn't right here, and that nobody else is on.
  function somewhereDirty(bunny) {
    let best = null
    for (let i = 0; i < 40; i++) {
      const spot = { x: 0.2 + Math.random() * (width - 0.4), y: 0.2 + Math.random() * (height - 0.4) }
      const away = Math.hypot(spot.x - bunny.x, spot.y - bunny.y)
      if (dirtAt(spot) < DIRTY || away < 0.6 || bunnies.some((other) => other !== bunny && !other.gone && Math.hypot(other.x - spot.x, other.y - spot.y) < 0.3)) continue
      if (!best || away < best.away) best = { ...spot, away }
    }
    return best
  }
  function leave(bunny) {
    const to = bunny.hops > 0 && somewhereDirty(bunny)
    if (!to) return (bunny.gone = 0.001)
    bunny.hops--
    bunny.trip = { x: bunny.x, y: bunny.y, time: 0, lasts: 0.35 + to.away * 0.34, hops: Math.max(2, Math.round(to.away / 0.24)) }
    bunny.x = to.x
    bunny.y = to.y
  }

  return {
    onGone: null, // one was vacuumed up
    onScared: null, // one is on the run
    settleIn(list, now) {
      for (const { seat: old } of bunnies) {
        old.removeFromParent()
        old.traverse((part) => part.geometry?.dispose())
      }
      picture = now
      bunnies = list.map((bunny, i) => {
        const made = createBunny(bunny)
        const place = group(made.body)
        home.add(place)
        return { ...bunny, ...made, seat: place, hops: bunny.mayor ? 4 : 1 + (i % 2), trip: null, gone: 0, phase: i * 1.7, scared: 0, flat: 0, yaw: 0, nextHop: 1 + i * 0.7, hop: 0 }
      })
      for (const bunny of bunnies) {
        if (dirtAt(bunny) < DIRTY) { // that spot was cleaned last time
          const spot = somewhereDirty(bunny)
          if (spot) Object.assign(bunny, { x: spot.x, y: spot.y })
          else bunny.gone = 1
        }
        bunny.seat.visible = !bunny.gone
        seat(bunny, bunny.x, bunny.y)
      }
    },
    notice(now) {
      picture = now
      for (const bunny of bunnies) {
        if (bunny.gone || bunny.trip || dirtAt(bunny) >= DIRTY) continue
        leave(bunny)
        this[bunny.gone ? 'onGone' : 'onScared']?.(home.localToWorld(here.set(bunny.x - width / 2, 0.08, bunny.y - height / 2)))
      }
    },
    // The last of the dust is gone, so everyone goes along.
    sweep() {
      for (const bunny of bunnies) if (!bunny.gone) bunny.gone = 0.001
    },
    jeer() {},
    hide() {},
    reveal: () => bunnies.length,
    poke() {
      for (const bunny of bunnies) bunny.scared = 1
    },
    // mouth: where the vacuum is, seen from home, or null. talking: how open the mayor's mouth is.
    update(dt, { camera, calm, mouth, talking = 0 }) {
      time += dt
      for (const bunny of bunnies) {
        const { body, ears, size, phase, mayor } = bunny
        const big = size * (mayor ? 2.1 : 1.6)
        if (bunny.gone) {
          if (bunny.gone >= 1) {
            bunny.seat.visible = false
            continue
          }
          // Up the hose, ears last.
          bunny.gone = Math.min(1, bunny.gone + dt * 3.4)
          const t = bunny.gone
          const from = seat(bunny, bunny.x, bunny.y, Math.sin(t * Math.PI) * 0.12)
          if (mouth) from.lerp(mouth, t * t)
          body.rotation.y += dt * (calm ? 0 : 22)
          body.scale.set(big * (1 - 0.75 * t), big * (1 + 0.8 * Math.sin(t * Math.PI)) * (1 - smooth(0.6, 1, t)) + 0.001, big * (1 - 0.75 * t))
          continue
        }
        const { trip } = bunny
        let lift = 0
        let [x, y] = [bunny.x, bunny.y]
        const near = mouth ? 1 - clamp(Math.hypot(mouth.x + width / 2 - x, mouth.z + height / 2 - y) / 0.6) : 0
        bunny.scared = Math.max(near, bunny.scared - dt * 1.2)
        if (trip) {
          trip.time += dt
          const t = Math.min(1, trip.time / trip.lasts)
          ;[x, y] = [mix(trip.x, bunny.x, t), mix(trip.y, bunny.y, t)]
          lift = Math.abs(Math.sin(t * Math.PI * trip.hops)) * (calm ? 0.05 : 0.17)
          bunny.yaw = Math.atan2(bunny.x - trip.x, bunny.y - trip.y)
          bunny.scared = 1
          if (t >= 1) bunny.trip = null
        } else {
          home.worldToLocal(here.copy(camera.position))
          bunny.yaw = Math.atan2(here.x - (x - width / 2), here.z - (y - height / 2))
          if ((bunny.nextHop -= dt * (1 + bunny.scared * 5)) < 0) {
            bunny.nextHop = 1.5 + Math.random() * 3
            bunny.hop = 1
          }
          bunny.hop = Math.max(0, bunny.hop - dt * 3.4)
          lift = calm ? 0 : Math.sin(bunny.hop * Math.PI) * (0.05 + 0.03 * bunny.scared)
        }
        seat(bunny, x, y, lift)
        const turn = Math.atan2(Math.sin(bunny.yaw - body.rotation.y), Math.cos(bunny.yaw - body.rotation.y))
        body.rotation.y += turn * Math.min(1, dt * 12)
        body.rotation.z = calm ? 0 : Math.sin(time * 38 + phase) * 0.05 * bunny.scared * (trip ? 0 : 1)
        const breath = 1 + Math.sin(time * 3.2 + phase) * 0.04 + lift * 1.6
        body.scale.set(big * (2 - breath), big * breath, big * (2 - breath))
        for (const ear of ears) {
          const { side } = ear.userData
          ear.rotation.z = -side * (0.16 + 0.07 * Math.sin(time * 2.4 + phase + side) + 0.35 * (trip ? 1 : 0))
          ear.rotation.x = trip ? -0.9 : -0.12 + (calm ? 0 : 0.5 * bunny.scared * Math.sin(time * 31 + side))
        }
        bunny.mouth.scale.setScalar(mayor && talking ? 0.6 + talking * 2.2 : 0.7 + bunny.scared * 1.3)
      }
    },
  }
}
