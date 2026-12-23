// The only dry room in Mr. Floorunder's house. Part of it. The part in the tub.
import * as THREE from 'three'
import { BASIN, BATHROOM, HIGH, LEAK, PUMP, SCALE, TUB } from './aquariumhouse.js'
import { BATHILDA, BUBBA, WAYNE } from './aquariumlines.js'
import { SEA, V, flat, gravel, seaweed, tube, waterRoom } from './aquariumlook.js'
import { eyes, mouth } from './folks.js'
import { Spring, box, ease, group, lumpy, mesh, painting, toon } from './look.js'
import { moving } from './melt.js'
import { NoodleArm } from './noodle.js'
import { sign } from './sterile.js'
import { tiles } from './walls.js'

export function createAquariumBathroom(root) {
  const { add, home, hang, each, bubbles, done } = waterRoom(root, 'bathroom', {
    thin: ['south', 'west'], spouts: [[PUMP.x + 0.1, PUMP.high, PUMP.z, 2.4]],
    wall: tiles(['#9ff0d8', '#d8fff0'], '#5fd0bd'), floor: gravel(['#ffd6ea', '#ff9dc8', '#fff0f8', '#ffe28a', '#ffb8d8'], '#b0508a', 17), ceiling: 0xd8fff6, board: 0xffffff, rail: SEA.pink, post: SEA.teal,
  })
  const [orange, cream, pink] = [toon(SEA.orange, { rim: 0.6 }), toon(SEA.cream, { rim: 0.7 }), toon(SEA.pink, { rim: 0.5 })]
  const gold = toon(0xffc93f, { rim: 0.9 })

  // --- Bathilda, upside down, or all the air would fall out ---
  {
    const glass = moving(mesh(lumpy(new THREE.CapsuleGeometry(0.45, 1.02, 10, 40).rotateZ(Math.PI / 2).scale(1, 1.16, 1), 0.004, 5), new THREE.MeshPhongMaterial({ color: 0xffc9e4, transparent: true, opacity: 0.3, shininess: 140, specular: 0xffffff, depthWrite: false, side: THREE.DoubleSide }), [0, 0.03, 0], [0, 0, 0], flat))
    const p = glass.geometry.attributes.position
    for (let i = 0; i < p.count; i++) p.setY(i, Math.max(0, p.getY(i)) * 1.42 - 0.42) // only the half that holds something
    glass.geometry.computeVertexNormals()
    glass.renderOrder = 2
    // Where the air stops. From down here it's a mirror.
    const surface = moving(mesh(new THREE.CapsuleGeometry(0.43, 1.02, 4, 34).rotateZ(Math.PI / 2).scale(1, 0.012, 1), new THREE.MeshBasicMaterial({ color: 0xf2ffff, transparent: true, opacity: 0.42, depthWrite: false }), [0, -0.4, 0], [0, 0, 0], flat))
    surface.renderOrder = 3
    const rim = new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => {
      const a = (i / 40) * 6.283
      const [c, s] = [Math.cos(a), Math.sin(a)]
      return V(c * 0.45 + Math.sign(c) * 0.51 * Math.min(1, Math.abs(c) * 4), -0.42, s * 0.46)
    }), true)
    const look = eyes(0.085, SEA.pink, [[-0.16, -0.3, 0.5], [0.16, -0.3, 0.5]])
    const lips = mouth(0.038, [0, -0.43, 0.515], 0x8a1f4c)
    const body = group(
      glass, surface, mesh(new THREE.TubeGeometry(rim, 90, 0.05, 10, true), pink),
      ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => group(mesh(lumpy(tube(0.03, 0.055, 0.2, 14), 0.004, 20), gold, [sx * 0.62, 0.3, sz * 0.27], [sz * -0.3, 0, sx * 0.3]), mesh(new THREE.SphereGeometry(0.055, 16, 10), gold, [sx * 0.68, 0.38, sz * 0.33])))),
      // The taps. Hot, cold, and out.
      group(mesh(tube(0.03, 0.03, 0.16, 12).rotateZ(Math.PI / 2), gold, [0.99, -0.2, 0]), ...[-0.1, 0.1].map((z, i) => mesh(new THREE.TorusGeometry(0.045, 0.014, 8, 5), i ? toon(0x4f9df0) : toon(0xe0345f), [1.03, -0.2, z], [0, Math.PI / 2, 0]))),
      // A duck, floating the only way it can in there.
      group(mesh(new THREE.SphereGeometry(0.075, 18, 12).scale(1, 0.8, 1.2), toon(0xffe14d, { rim: 0.6 })), mesh(new THREE.SphereGeometry(0.05, 16, 12), toon(0xffe14d, { rim: 0.6 }), [0, 0.08, 0.06]), mesh(new THREE.ConeGeometry(0.02, 0.05, 10).rotateX(Math.PI / 2), orange, [0, 0.075, 0.12])), ...look, lips,
    )
    body.children.at(-4).position.set(0.62, -0.32, 0.1)
    body.position.set(TUB.x, HIGH - 0.42, TUB.z)
    home.add({ who: BATHILDA, body, look, say: [lips], center: V(TUB.x, HIGH - 0.5, TUB.z + 0.1), radius: 0.62, bounce: 150, onPoke: (world) => (world.sound.bloop(), world.sound.drip()) })
  }
  hang(sign(560, 330, '#fffaf0', '#e0345f', [['DRY YOURSELF', 82], ['before AND after', 54]]), 0.72, 0.424, [2.2, 2.35, BATHROOM.minZ + 0.03], 0, 0.03, SEA.pink)

  // --- Bubba Blower, who has one button, and it's on ---
  const hole = V(LEAK.x, LEAK.y, LEAK.z)
  const rubber = toon(0xff8c33, { rim: 0.6 })
  const hose = moving(new NoodleArm(rubber, 0.045))
  const tail = moving(new NoodleArm(rubber, 0.045))
  const gum = moving(mesh(lumpy(new THREE.SphereGeometry(0.075, 16, 12).scale(1, 0.7, 1), 0.012, 20), toon(0xff7db0, { rim: 0.6 }), hole.toArray()))
  const hiss = moving(mesh(new THREE.ConeGeometry(0.03, 0.09, 12, 1, true), toon(0x2b1745, { side: THREE.DoubleSide }), hole.toArray()))
  add(hose, tail, gum, hiss)
  const kick = new Spring(0, 90, 5)
  // from: which way the loose end points. It's pulled about when somebody is on it.
  function lay(at) {
    hose.stretch(V(PUMP.x + 0.2, 0.55, PUMP.z + 0.3), V(PUMP.x + 0.75, 0.1, PUMP.z + 0.45), at)
    tail.stretch(at, V(at.x + 0.24, at.y + 0.34, at.z - 0.1), V(TUB.x - 0.92, HIGH - 0.72, TUB.z + 0.05))
  }
  let leaking = 0 // from 0 to 1
  {
    const tin = toon(0x4f7fd0, { rim: 0.6 })
    const look = eyes(0.08, 0x4f7fd0, [[-0.11, 0.6, 0.29], [0.11, 0.6, 0.29]], { sleepy: 0.12 })
    const lips = mouth(0.045, [0, 0.42, 0.315], 0x14275a)
    const piston = moving(mesh(tube(0.09, 0.09, 0.2, 22), cream, [0, 0.76, 0]))
    const body = group(
      mesh(lumpy(tube(0.3, 0.33, 0.62, 32), 0.006, 9), tin, [0, 0.36, 0]), ...[0.1, 0.62].map((y) => mesh(new THREE.TorusGeometry(0.315, 0.026, 8, 36).rotateX(Math.PI / 2), orange, [0, y, 0])), piston,
      mesh(tube(0.07, 0.07, 0.05, 20).rotateX(Math.PI / 2), toon(0xe0345f, { rim: 0.6 }), [0, 0.2, 0.325]), mesh(new THREE.PlaneGeometry(0.13, 0.045), toon(0xffffff, { rim: 0, map: sign(260, 90, '#fffaf0', '#2b1745', [['ON', 76]]) }), [0, 0.285, 0.335], [0, 0, 0], flat), ...look, lips,
    )
    body.position.set(PUMP.x, 0, PUMP.z)
    body.rotation.y = 0.35
    home.add({
      who: BUBBA, body, look, say: [lips], center: V(PUMP.x, 0.45, PUMP.z), radius: 0.45, onPoke: (world) => (world.sound.toot?.(), bubbles.burst(V(PUMP.x, 0.95, PUMP.z), 8)),
      onUpdate(dt, t, { calm }) {
        piston.position.y = 0.76 + (calm ? 0 : Math.abs(Math.sin(t * (2.4 + leaking * 3))) * 0.08)
      },
    })
  }

  // --- The basin, for washing off the water ---
  add(
    mesh(lumpy(tube(0.09, 0.15, 0.76, 22), 0.006, 9), toon(0xffffff, { rim: 0.5 }), [BASIN.x + 0.04, 0.38, BASIN.z]), mesh(lumpy(new THREE.SphereGeometry(0.3, 32, 14, 0, 6.3, 1.57, 1.57).scale(0.86, 0.62, 1.35), 0.004, 9), toon(0xffffff, { rim: 0.5, side: THREE.DoubleSide }), [BASIN.x, BASIN.high, BASIN.z]), mesh(new THREE.TorusGeometry(0.3, 0.032, 10, 44).rotateX(Math.PI / 2).scale(0.86, 1, 1.35), pink, [BASIN.x, BASIN.high, BASIN.z]),
    mesh(new THREE.TorusGeometry(0.09, 0.02, 8, 20, Math.PI).rotateY(Math.PI), gold, [BASIN.x + 0.12, BASIN.high + 0.1, BASIN.z]),
    // A towel, on its way up.
    mesh(tube(0.018, 0.018, 0.7, 10).rotateX(Math.PI / 2), gold, [BATHROOM.maxX - 0.07, 1.25, -3.05]),
  )
  const towel = moving(mesh(box(0.03, 0.62, 0.5, 0.012, 0).translate(0, 0.31, 0), toon(0xffe14d, { rim: 0.4 }), [BATHROOM.maxX - 0.09, 1.25, -3.05]))
  add(towel)
  hang(sign(330, 120, '#fffaf0', '#12707c', [['TOWELS (WET)', 48]]), 0.44, 0.16, [BATHROOM.maxX - 0.03, 1.08, -3.05], -Math.PI / 2, 0.02, SEA.cream)
  const mirror = painting(256, 320, (g) => {
    const shine = g.createLinearGradient(0, 0, 256, 320)
    shine.addColorStop(0, '#d8fff8')
    shine.addColorStop(0.5, '#8fe3e0')
    shine.addColorStop(1, '#c6fff2')
    g.fillStyle = shine
    g.fillRect(0, 0, 256, 320)
    g.fillStyle = '#e0345f'
    g.font = '400 42px "Darumadrop One", sans-serif'
    g.textAlign = 'center'
    g.rotate(-0.06)
    ;['YOU ARE', 'NOT', 'A RUG'].forEach((text, i) => g.fillText(text, 120, 118 + i * 52))
  })
  hang(mirror, 0.62, 0.78, [BATHROOM.maxX - 0.03, 1.72, BASIN.z], -Math.PI / 2, 0, SEA.orange)

  // --- Wayne Scales ---
  {
    const look = eyes(0.045, 0x37b3b0, [[-0.07, 0.085, -0.115, -0.8], [0.07, 0.085, -0.115, -0.8]])
    const dial = painting(256, 128, (g) => {
      g.fillStyle = '#fffaf0'
      g.fillRect(0, 0, 256, 128)
      g.fillStyle = '#e0345f'
      g.font = '400 104px "Darumadrop One", sans-serif'
      g.textAlign = 'center'
      g.fillText('0.0', 128, 100)
    })
    const lid = moving(group(mesh(box(0.42, 0.05, 0.36, 0.024, 0.002), toon(0x37b3b0, { rim: 0.6 })), mesh(new THREE.PlaneGeometry(0.2, 0.1).rotateX(-Math.PI / 2), toon(0xffffff, { rim: 0, map: dial }), [0, 0.0262, 0.05], [0, 0, 0], flat), ...look))
    look.forEach((eye) => (eye.position.y -= 0.04))
    lid.position.y = 0.065
    const loot = moving(mesh(tube(0.04, 0.04, 0.012, 18), toon(0xffc21a, { rim: 1 }), [0.13, 0.012, 0.17]))
    const body = group(mesh(box(0.38, 0.04, 0.32, 0.015), cream, [0, 0.02, 0]), lid, loot)
    body.position.set(SCALE.x, 0, SCALE.z)
    body.rotation.y = -0.4
    const tip = new Spring(0, 150, 8)
    let there = false
    home.add({
      who: WAYNE, body, look, center: V(SCALE.x, 0.1, SCALE.z), radius: 0.3, onPoke: (world) => ((tip.speed += 4), world.sound.boing()),
      hides: { id: 'under Wayne', words: 'look under the scale', radius: 0.3, center: V(SCALE.x, 0.1, SCALE.z), from: V(SCALE.x, 0.2, SCALE.z), open: () => (tip.speed += 13), restless: (is) => (there = is) },
      onUpdate(dt) {
        const up = Math.max(0, tip.update(dt))
        lid.rotation.x = -up * 0.5
        lid.position.y = 0.065 + up * 0.08
        loot.visible = there
      },
    })
  }
  const weed = seaweed([1.68, 0, -0.5], 6, [0xff9dc8, 0xe0518c, 0xffb52e])
  add(weed.root)
  const spot = V()
  const pulled = hole.clone()
  let to = hole
  each((dt, t, { calm }) => {
    weed.sway(t, calm)
    towel.rotation.set(calm ? 0 : Math.sin(t * 1.1) * 0.12, 0, calm ? 0.05 : 0.08 + Math.sin(t * 0.8) * 0.08)
    kick.speed += leaking && !calm ? (Math.random() - 0.5) * 30 * dt * leaking : 0
    const off = kick.update(dt)
    pulled.x = ease(pulled.x, to.x, 9, dt)
    pulled.y = ease(pulled.y, to.y, 9, dt)
    pulled.z = ease(pulled.z, to.z, 9, dt)
    spot.set(pulled.x + off * 0.05, pulled.y + (calm ? 0 : Math.sin(t * 1.3) * 0.02), pulled.z + off * 0.03)
    lay(spot)
    gum.position.copy(spot)
    hiss.position.copy(spot)
    hiss.rotation.set(1.2, 0, off * 0.3)
    if (leaking && Math.random() < dt * (calm ? 5 : 26) * leaking) bubbles.burst(spot, 1, 0.026)
  })
  lay(hole)
  return done({
    hole: spot.copy(hole),
    // Whether there's a hole in the hose, and whether there's gum on it. at: where somebody has pulled it, if anybody has.
    leak(amount, patched, at = null) {
      leaking = amount
      gum.visible = patched
      hiss.visible = !patched
      to = at ?? hole
    },
  })
}
