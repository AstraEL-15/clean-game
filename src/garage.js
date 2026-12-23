// Ms. Germaphobe's garage: a car that has never been anywhere, and a lifetime supply of soap.
import * as THREE from 'three'
import { COLORS, box, group, mesh, painting, toon } from './look.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { GARAGE, HER_HOUSE } from './herhouse.js'
import { CARLOTTA } from './herlines.js'
import { melt } from './melt.js'
import { LOUD, cappedLamp, framed, plastic, sign } from './sterile.js'
import { shell, tiles } from './walls.js'

export function createGarage(root) {
  const home = createHousehold(root)
  const add = (...things) => (root.add(...things), things[0])
  const { car, shelf, minZ, minX } = GARAGE
  add(shell(GARAGE, HER_HOUSE.height, {
    house: HER_HOUSE, wall: tiles(['#ffe08a', '#ffd15c'], '#fff3cf'), floor: tiles(['#d9dcf2', '#c3c8ea'], '#eef0ff'), tile: 2.6, ceiling: 0xfff8ec, rail: 0xff8c33, post: 0xffc93f,
  }))
  const { lamp, sway } = cappedLamp(0xff8c33, 0.24)
  lamp.position.set(car.x, HER_HOUSE.height, car.z)
  add(lamp)
  const note = add(framed(sign(560, 340, '#fffdf6', '#e0345f', [['WASH HANDS', 78], ['BEFORE HONKING', 62]]), 0.8, 0.48, 0x37b6ff))
  note.position.set(minX + 0.04, 1.75, -4.2)
  note.rotation.y = Math.PI / 2

  // Soap, by the crate.
  const label = painting(256, 192, (g) => {
    g.fillStyle = '#fff3d6'
    g.fillRect(0, 0, 256, 192)
    g.fillStyle = '#22a39f'
    g.font = `400 76px ${LOUD}`
    g.textAlign = 'center'
    g.fillText('SOAP', 128, 92)
    g.font = `400 34px ${LOUD}`
    g.fillText('(for the soap)', 128, 146)
  })
  const metal = toon(0x8c5bd6, { rim: 0.5 })
  const crates = new THREE.InstancedMesh(box(0.44, 0.34, 0.32, 0.03, 0.003), toon(0xffffff, { map: label, rim: 0.4 }), 12)
  const at = new THREE.Matrix4()
  for (let i = 0; i < 12; i++) crates.setMatrixAt(i, at.makeRotationY(Math.sin(i * 7) * 0.08).setPosition(-0.72 + (i % 4) * 0.48, 0.31 + Math.floor(i / 4) * 0.62, 0))
  crates.castShadow = crates.receiveShadow = true
  crates.frustumCulled = false
  const rack = add(group(
    ...[0.1, 0.72, 1.34, 1.86].map((y) => mesh(box(2, 0.05, 0.4, 0.02, 0.003), metal, [0, y, 0])),
    ...[-0.96, 0.96].flatMap((x) => [-0.17, 0.17].map((z) => mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.88, 10), metal, [x, 0.94, z]))),
    crates,
  ))
  rack.position.set(shelf.x, 0, shelf.z)

  // --- Carlotta. She faces the door, always ready ---
  const paint = toon(0x37c8a8, { rim: 0.8, grain: 0.05 })
  const rubber = toon(0x2b1745, { rim: 0.3 })
  const glass = new THREE.MeshBasicMaterial({ color: 0xd8f6ff })
  const look = eyes(0.17, 0x37c8a8, [[-0.42, 0.72, 1.2], [0.42, 0.72, 1.2]])
  const lips = mouth(0.09, [0, 0.42, 1.31], 0x0d4a4c, 2.6)
  const body = group(
    mesh(box(1.44, 0.52, 2.6, 0.2, 0.006), paint, [0, 0.52, 0]),
    mesh(box(1.2, 0.56, 1.3, 0.22, 0.006), paint, [0, 1.0, -0.2]),
    mesh(box(1.04, 0.36, 0.06, 0.03), glass, [0, 1.02, 0.44], [-0.12, 0, 0], { cast: false }),
    ...[-1, 1].map((side) => mesh(box(0.04, 0.34, 0.96, 0.018), glass, [side * 0.595, 1.02, -0.2], [0, 0, 0], { cast: false })),
    // Wheels in shoe covers.
    ...[[-0.66, 0.82], [0.66, 0.82], [-0.66, -0.82], [0.66, -0.82]].flatMap(([x, z]) => [
      mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.22, 26).rotateZ(Math.PI / 2), rubber, [x, 0.27, z]),
      mesh(new THREE.SphereGeometry(0.3, 20, 10, 0, 6.3, Math.PI / 2, Math.PI / 2).scale(0.62, 0.9, 1), toon(0x7fd0f7, { rim: 0.6, side: THREE.DoubleSide }), [x, 0.28, z]),
    ]),
    mesh(box(1.3, 0.1, 0.1, 0.045), toon(COLORS.chrome, { rim: 0.8 }), [0, 0.3, 1.32]),
    mesh(new THREE.PlaneGeometry(0.5, 0.16), toon(0xffffff, { rim: 0, map: sign(400, 128, '#fff3d6', '#2b1745', [['0 MILES', 84]]) }), [0, 0.3, 1.385], [0, 0, 0], { cast: false }),
    mesh(box(1.62, 1.36, 2.76, 0.24, 0.03), plastic(), [0, 0.7, 0], [0, 0, 0], { cast: false, receive: false }),
    ...look, lips,
  )
  body.position.set(car.x, 0, car.z)
  body.rotation.y = Math.PI / 2
  // What she wore to the beach.
  const shades = toon(0x2b1745, { rim: 0.9, grain: 0 })
  const ring = painting(256, 16, (g) => {
    for (let i = 0; i < 16; i++) {
      g.fillStyle = i % 2 ? '#ffffff' : '#ff5f93'
      g.fillRect(i * 16, 0, 16, 16)
    }
  })
  const outfit = group(
    ...[-0.42, 0.42].map((x) => mesh(box(0.42, 0.28, 0.07, 0.034), shades, [x, 0.74, 1.4], [-0.08, 0, 0])),
    mesh(new THREE.CapsuleGeometry(0.022, 0.4, 4, 10).rotateZ(Math.PI / 2), shades, [0, 0.8, 1.42]),
    mesh(new THREE.TorusGeometry(0.42, 0.115, 16, 44).rotateX(Math.PI / 2), toon(0xffffff, { map: ring, rim: 0.6 }), [0, 1.5, -0.2], [0.09, 0, 0.12]),
    mesh(new THREE.PlaneGeometry(0.5, 0.16), toon(0xffffff, { rim: 0, map: sign(400, 128, '#fff3d6', '#e0345f', [['3 MILES', 84]]) }), [0, 0.3, 1.4], [0, 0, 0], { cast: false }),
  )
  outfit.visible = false
  body.add(outfit)
  let revving = 0
  home.add({
    who: CARLOTTA, body, look, say: [lips], bounce: 160, center: new THREE.Vector3(car.x + 0.9, 0.7, car.z), radius: 0.8,
    onPoke(world) {
      revving = 1.2
      world.sound.tumble()
    },
    onUpdate(dt, t, world) {
      revving = Math.max(0, revving - dt)
      body.position.y = revving && !world.calm ? Math.abs(Math.sin(t * 34)) * 0.018 : 0
      sway(t)
    },
  })
  melt(root)
  return { ...home, beach: (on) => (outfit.visible = on) }
}
