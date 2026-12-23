// Mr. Floorunder's kitchen: a small volcano, some nervous soup cans, and a kettle that got away.
import * as THREE from 'three'
import { COUNTER, HIGH, KITCHEN, SHELF, TABLE, VOLCANO, WEEDS } from './aquariumhouse.js'
import { ASHLEY, CANS } from './aquariumlines.js'
import { SEA, V, flat, gravel, scattered, seaweed, tube, waterRoom } from './aquariumlook.js'
import { eyes, mouth } from './folks.js'
import { Spring, box, group, lumpy, mesh, painting, toon } from './look.js'
import { moving } from './melt.js'
import { sign } from './sterile.js'
import { glowing } from './walls.js'

// Shrimp, on the wallpaper. They're only decoration, they keep saying.
const shrimp = () => scattered('#ffd98a', 4, (g, n) => {
  g.rotate((n % 4) * 1.4)
  g.lineCap = 'round'
  g.strokeStyle = n % 2 ? '#ff7a4d' : '#f2a03c'
  g.lineWidth = 17
  g.beginPath()
  g.arc(0, 0, 23, 0.5, 4.3)
  g.stroke()
  g.lineWidth = 4
  g.strokeStyle = '#fff3d6'
  for (const a of [1.2, 1.9, 2.6, 3.3]) {
    g.beginPath()
    g.moveTo(Math.cos(a) * 16, Math.sin(a) * 16)
    g.lineTo(Math.cos(a) * 31, Math.sin(a) * 31)
    g.stroke()
  }
})
const can = (color, word) => toon(0xffffff, { rim: 0.5, map: painting(256, 128, (g) => {
  g.fillStyle = color
  g.fillRect(0, 0, 256, 128)
  g.fillStyle = '#fffaf0'
  g.fillRect(0, 44, 256, 46)
  g.fillStyle = '#2b1745'
  g.font = '400 36px "Darumadrop One", sans-serif'
  g.textAlign = 'center'
  for (const x of [64, 192]) g.fillText(word, x, 80)
}) })

export function createAquariumKitchen(root) {
  const { add, home, hang, each, bubbles, done } = waterRoom(root, 'kitchen', {
    thin: ['west', 'north'], spouts: [[WEEDS.x, 0.5, WEEDS.z, 1], [8.3, 1, 4.4, 0.8]],
    wall: shrimp(), floor: gravel(['#8ff0de', '#5fd0bd', '#fff0d8', '#bfeaff', '#37b3b0'], '#256f7c', 7), ceiling: 0xc6fff2, board: SEA.cream, rail: SEA.red, post: SEA.orange,
  })
  const [orange, cream, teal, red] = [toon(SEA.orange, { rim: 0.6 }), toon(SEA.cream, { rim: 0.7 }), toon(SEA.teal, { rim: 0.5 }), toon(SEA.red, { rim: 0.5 })]
  const steel = toon(0xb9d4e8, { rim: 0.8 })

  // --- Ash-ley, on low ---
  {
    const rock = toon(0x6b3b4a, { rim: 0.4, grain: 0.7 })
    const lava = new THREE.MeshBasicMaterial({ color: 0xff8a2a })
    const look = eyes(0.1, 0x6b3b4a, [[-0.15, 0.52, 0.46], [0.15, 0.52, 0.46]], { sleepy: 0.14 })
    const lips = mouth(0.06, [0, 0.3, 0.545], 0xff7a1a)
    const shape = lumpy(new THREE.CylinderGeometry(0.27, 0.62, 0.92, 34, 8, true), 0.035, 8)
    const runs = [[-0.5, 0.42], [1.9, 0.3], [2.9, 0.5], [4.1, 0.36]].map(([a, long]) => mesh(new THREE.CapsuleGeometry(0.035, long, 4, 10).rotateX(-0.36).rotateY(a), lava, [Math.sin(a) * (0.33 + long * 0.13), 0.88 - long * 0.52, Math.cos(a) * (0.33 + long * 0.13)], [0, 0, 0], flat))
    const pot = moving(group(
      mesh(tube(0.29, 0.25, 0.27, 34), red, [0, 0.135, 0]), mesh(new THREE.TorusGeometry(0.29, 0.02, 8, 34).rotateX(Math.PI / 2), cream, [0, 0.27, 0]), mesh(new THREE.CircleGeometry(0.27, 30).rotateX(-Math.PI / 2), toon(0xffa53a, { rim: 0.3 }), [0, 0.255, 0]),
      ...[-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.055, 0.017, 8, 18), cream, [side * 0.32, 0.17, 0])),
    ))
    pot.position.y = 0.95
    const glow = moving(glowing())
    glow.position.y = 0.95
    const body = group(mesh(shape, rock, [0, 0.46, 0]), mesh(new THREE.CircleGeometry(0.27, 26).rotateX(-Math.PI / 2), lava, [0, 0.9, 0], [0, 0, 0], flat), ...runs, pot, glow, ...look, lips, ...[-1, 1].map((side) => mesh(tube(0.045, 0.045, 0.05, 18).rotateX(1.2), cream, [side * 0.24, 0.12, 0.6])))
    body.position.set(VOLCANO.x, 0, VOLCANO.z)
    body.rotation.y = -0.75
    let hot = 0
    home.add({
      who: ASHLEY, body, look, say: [lips], center: V(VOLCANO.x, 0.55, VOLCANO.z), radius: 0.6, onPoke: (world) => ((hot = 1), world.sound.thud(0.5), bubbles.burst(V(VOLCANO.x, 1.2, VOLCANO.z), 12, 0.04)),
      onUpdate(dt, t, { calm }) {
        hot = Math.max(0, hot - dt * 0.7)
        const pulse = calm ? 0.5 : 0.5 + 0.5 * Math.sin(t * 2.3)
        lava.color.setRGB(1, 0.32 + 0.2 * pulse + 0.2 * hot, 0.06)
        glow.scale.setScalar(1 + 0.2 * pulse + hot)
        pot.position.y = 0.95 + (calm ? 0 : Math.abs(Math.sin(t * 13)) * 0.03 * hot)
      },
    })
  }

  // --- The counter, where he does his ironing. On himself ---
  const steam = moving(group(
    mesh(lumpy(new THREE.SphereGeometry(0.14, 22, 14, 0, 6.3, 0, 1.57).scale(0.72, 0.62, 1.25), 0.003, 20), red), mesh(box(0.2, 0.022, 0.35, 0.01), steel, [0, -0.008, 0]), mesh(new THREE.TorusGeometry(0.075, 0.018, 8, 20, Math.PI).rotateY(Math.PI / 2), cream, [0, 0.075, 0]),
    ...[-0.034, 0.034].map((x) => mesh(new THREE.SphereGeometry(0.018, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), [x, 0.045, 0.145], [0, 0, 0], flat)), ...[-0.034, 0.034].map((x) => mesh(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: 0x2b1745 }), [x, 0.045, 0.161], [0, 0, 0], flat)),
  ))
  steam.position.set(COUNTER.x + 0.06, COUNTER.high + 0.03, 3.9)
  add(
    mesh(box(0.6, 0.84, 2.36, 0.04, 0.004), teal, [COUNTER.x + 0.02, 0.42, COUNTER.z]), mesh(box(0.68, 0.08, 2.46, 0.035, 0.004), cream, [COUNTER.x, COUNTER.high - 0.04, COUNTER.z]),
    ...[-0.78, 0, 0.78].flatMap((z) => [mesh(box(0.03, 0.6, 0.66, 0.012), toon(0x4fd0bd, { rim: 0.4 }), [COUNTER.x - 0.29, 0.43, COUNTER.z + z]), mesh(new THREE.SphereGeometry(0.03, 12, 8), orange, [COUNTER.x - 0.325, 0.5, COUNTER.z + z + 0.22])]),
    // A cover for ironing on, with a burn the shape of a flatfish.
    mesh(box(0.52, 0.02, 1.35, 0.01), toon(0xffd6ea, { rim: 0.3 }), [COUNTER.x - 0.02, COUNTER.high + 0.006, 2.72]), mesh(new THREE.CircleGeometry(0.17, 26).rotateX(-Math.PI / 2).scale(0.9, 1, 1.25), toon(0xc98f6b, { rim: 0 }), [COUNTER.x, COUNTER.high + 0.018, 2.95], [0, 0, 0], { cast: false }), steam,
  )
  hang(sign(560, 300, '#fffaf0', '#12707c', [['IRON ON LOW', 84], ['this means YOU', 54]]), 0.72, 0.386, [KITCHEN.maxX - 0.03, 1.85, 2.7], -Math.PI / 2, 0.03, SEA.orange)

  // --- What floats, unless you tie it down ---
  const floats = [
    [8.35, 0.92, 2.0, 0.85, group(mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 26).rotateX(Math.PI / 2), steel), mesh(new THREE.SphereGeometry(0.1, 20, 10, 0, 6.3, 1.57, 1.57), steel), mesh(tube(0.011, 0.011, 0.28, 8).rotateZ(Math.PI / 2), steel, [0.23, 0, 0]))],
    [8.4, 0.92, 2.22, 1.15, group(mesh(tube(0.012, 0.016, 0.34, 8), orange), mesh(new THREE.SphereGeometry(0.045, 14, 10).scale(1, 1.3, 0.35), orange, [0, 0.21, 0]))],
    [8.3, 0.92, 4.1, 0.7, group(mesh(tube(0.075, 0.06, 0.14, 20), toon(0xff5f93, { rim: 0.6 })), mesh(new THREE.TorusGeometry(0.04, 0.012, 8, 16), toon(0xff5f93), [0.09, 0, 0]))],
    [6.32, TABLE.high, 2.95, 0.62, group(mesh(tube(0.009, 0.009, 0.24, 8), steel), mesh(new THREE.SphereGeometry(0.035, 14, 10).scale(1, 1.35, 0.4), steel, [0, 0.15, 0]))],
  ].map(([x, y, z, long, thing], i) => {
    const kite = moving(group(mesh(tube(0.004, 0.004, long, 5).translate(0, long / 2, 0), cream, [0, 0, 0], [0, 0, 0], flat), thing))
    thing.position.y = long + 0.05
    thing.rotation.set(0.3, i, 0.5)
    kite.position.set(x, y, z)
    return add(kite)
  })
  const kettle = moving(group(
    mesh(lumpy(new THREE.SphereGeometry(0.19, 28, 20).scale(1, 0.82, 1), 0.004, 14), orange), mesh(tube(0.03, 0.045, 0.2, 14).rotateZ(0.9), orange, [-0.21, 0.03, 0]), mesh(new THREE.TorusGeometry(0.13, 0.016, 8, 24, Math.PI), toon(0x2b1745), [0, 0.12, 0]), mesh(new THREE.SphereGeometry(0.03, 12, 8), red, [0, 0.17, 0]),
  ))
  kettle.position.set(7.75, HIGH - 0.31, 3.9)
  add(kettle)
  hang(sign(480, 200, '#fff6cc', '#d1286a', [['LOST: KETTLE', 74], ['last seen going UP', 46]]), 0.52, 0.217, [KITCHEN.maxX - 0.03, 1.6, 3.85], -Math.PI / 2, -0.05, SEA.teal)

  // --- The table, and a bowl that couldn't hold on to it ---
  add(
    mesh(tube(0.52, 0.5, 0.07, 44), toon(0xff94aa, { rim: 0.5 }), [TABLE.x, TABLE.high - 0.035, TABLE.z]), mesh(lumpy(tube(0.07, 0.1, 0.68, 18), 0.012, 9), cream, [TABLE.x, 0.37, TABLE.z]), mesh(tube(0.26, 0.32, 0.06, 30), cream, [TABLE.x, 0.03, TABLE.z]),
    mesh(new THREE.SphereGeometry(0.2, 30, 12, 0, 6.3, 1.7, 1.45).scale(1, 0.75, 1), toon(0x8fe3ff, { rim: 0.6, side: THREE.DoubleSide }), [TABLE.x - 0.08, TABLE.high + 0.15, TABLE.z]), mesh(new THREE.TorusGeometry(0.198, 0.013, 8, 34).rotateX(Math.PI / 2), cream, [TABLE.x - 0.08, TABLE.high + 0.132, TABLE.z]),
    ...[0.9, 2.6, 4.2].map((a) => mesh(tube(0.17, 0.14, 0.42, 24), toon([0x37b3b0, 0xffb52e, 0xb86fe0][Math.floor(a) % 3], { rim: 0.5 }), [TABLE.x + Math.sin(a) * 0.78, 0.21, TABLE.z + Math.cos(a) * 0.78])),
  )
  hang(sign(620, 300, '#fffaf0', '#e0603c', [['SOUP OF THE DAY', 76], ['gone', 60]]), 0.86, 0.416, [7.75, 2.45, KITCHEN.maxZ - 0.03], Math.PI, -0.03, SEA.pink)

  // --- The soup cans. They're the ones that stayed ---
  {
    const cans = [['#ff5f93', 'PEA'], ['#4f9df0', 'BEAN'], ['#ffb52e', 'KELP'], ['#8c5bd6', '???']].map(([color, word], i) => {
      const [x, y] = i === 3 ? [-0.02, 0.3] : [(i - 1) * 0.17, 0.09]
      const made = moving(group(mesh(tube(0.072, 0.072, 0.17, 26).rotateY(Math.PI), can(color, word)), ...[-1, 1].map((side) => mesh(new THREE.TorusGeometry(0.07, 0.008, 6, 26).rotateX(Math.PI / 2), steel, [0, side * 0.085, 0]))))
      const look = eyes(0.026, new THREE.Color(color).getHex(), [[-0.026, 0.052, 0.066], [0.026, 0.052, 0.066]])
      made.add(...look)
      made.position.set(x, y, i === 3 ? 0 : (i % 2) * 0.03)
      return { made, look, y }
    })
    const coins = moving(group(...[0, 1, 2].map((i) => mesh(tube(0.03, 0.03, 0.01, 16), toon(0xffc21a, { rim: 1 }), [i * 0.02, i * 0.012, 0]))))
    coins.position.set(0.24, 0.02, 0.02)
    const body = group(...cans.map(({ made }) => made), coins)
    body.position.set(SHELF.x + 0.02, SHELF.y, SHELF.z + 0.1)
    body.rotation.y = Math.PI
    add(mesh(box(0.72, 0.05, 0.3, 0.02, 0.003), orange, [SHELF.x + 0.02, SHELF.y - 0.025, KITCHEN.maxZ - 0.16]), ...[-0.26, 0.26].map((x) => mesh(new THREE.TorusGeometry(0.09, 0.016, 8, 16, 1.57).rotateY(Math.PI / 2), cream, [SHELF.x + x, SHELF.y - 0.14, KITCHEN.maxZ - 0.12], [0, 0, 0])))
    let there = false
    const jump = new Spring(0, 260, 9)
    home.add({
      who: CANS, body, look: cans.flatMap(({ look }) => look), center: V(SHELF.x, SHELF.y + 0.18, SHELF.z + 0.1), radius: 0.32, onPoke: (world) => ((jump.speed += 3), world.sound.rattle(), world.sound.rattle()),
      hides: { id: 'behind the soup cans', words: 'look behind the cans', radius: 0.3, center: V(SHELF.x, SHELF.y + 0.14, SHELF.z), from: V(SHELF.x - 0.1, SHELF.y + 0.2, SHELF.z), open: () => (jump.speed += 6), restless: (is) => (there = is) },
      onUpdate(dt, t, { calm }) {
        const up = jump.update(dt)
        coins.visible = there
        cans.forEach(({ made, y }, i) => {
          made.position.y = y + Math.max(0, up) * (0.12 + i * 0.04)
          made.rotation.z = (calm ? 0 : Math.sin(t * 21 + i * 2) * 0.12 * Math.min(1, Math.abs(up) * 6)) + (there && !calm ? Math.max(0, Math.sin(t * 1.3 + i)) ** 12 * 0.1 : 0)
        })
      },
    })
  }

  // --- The seaweed. He gives it a little air every day ---
  const pot = group(mesh(lumpy(tube(0.24, 0.18, 0.4, 28), 0.006, 10), red, [0, 0.2, 0]), mesh(new THREE.TorusGeometry(0.235, 0.035, 10, 32).rotateX(Math.PI / 2), red, [0, 0.4, 0]), mesh(new THREE.CircleGeometry(0.22, 26).rotateX(-Math.PI / 2), toon(0xffe0a8, { rim: 0 }), [0, 0.4, 0]), mesh(new THREE.PlaneGeometry(0.3, 0.1), toon(0xffffff, { rim: 0, map: sign(330, 110, '#fffaf0', '#1f7a3a', [['THIRSTY', 76]]) }), [0.12, 0.23, 0.2], [-0.1, 0.52, 0], flat))
  pot.position.set(WEEDS.x, 0, WEEDS.z)
  add(pot)
  const weed = seaweed([WEEDS.x, 0.38, WEEDS.z], 9, undefined, 0.95)
  add(weed.root)
  // A watering can that pours the wrong way up.
  const pourer = moving(group(
    mesh(tube(0.09, 0.105, 0.16, 24), toon(0x4f9df0, { rim: 0.6 })), mesh(tube(0.016, 0.022, 0.26, 10).rotateZ(-0.85), toon(0x4f9df0, { rim: 0.6 }), [0.17, 0.045, 0]), mesh(new THREE.ConeGeometry(0.045, 0.05, 16).rotateZ(2.3), cream, [0.275, 0.135, 0]), mesh(new THREE.TorusGeometry(0.075, 0.013, 8, 20), cream, [-0.09, 0.03, 0]),
  ))
  pourer.position.set(WEEDS.x + 0.52, 0.09, WEEDS.z - 0.1)
  add(pourer)

  each((dt, t, { calm }) => {
    weed.sway(t, calm)
    floats.forEach((kite, i) => kite.rotation.set(calm ? 0 : Math.sin(t * 0.8 + i * 2) * 0.12, 0, calm ? 0 : Math.cos(t * 0.65 + i) * 0.14))
    kettle.position.y = HIGH - 0.31 + (calm ? 0 : Math.sin(t * 1.1) * 0.02)
    kettle.rotation.set(0, calm ? 0 : t * 0.12, calm ? 0 : Math.sin(t * 0.9) * 0.1)
  })
  return done({
    iron: steam, pourer,
    ironAt: steam.position.clone(), pourerAt: pourer.position.clone(),
  })
}
