// What the neighbors get up to in the middle of town. Everything stands around 0 and faces +z, which is where Clean comes by.
import * as THREE from 'three'
import { ball, green, leaf, plain } from './cast.js'
import { box as rounded, clamp, group, lumpy, mesh, mix, smooth, toon } from './look.js'
import { eyes, mouth } from './folks.js'
import { melt, moving, still } from './melt.js'
import { createCrow, createDuckling, createSnail } from './oddfolk.js'
import { paint } from './townhouses.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const box = (w, h, d, radius = 0.03, lump) => rounded(w, h, d, radius, lump, 2)
const tube = (top, bottom, tall, sides = 18) => new THREE.CylinderGeometry(top, bottom, tall, sides)
const ring = (r, thick, sides = 28) => new THREE.TorusGeometry(r, thick, 8, sides)
const [WHITE, INK, WOOD, RED, GOLD, GREEN, STEEL] = [0xffffff, 0x3a2360, 0xc98a4b, 0xff4f5e, 0xffc21a, 0x4fc04a, 0xb9c6d6]
const FLAT = Math.PI / 2
const prop = (...parts) => melt(still(group(...parts)))
const bird = (color, beak, [x, y, z], turn) => {
  const made = createCrow(color, beak)
  made.root.position.set(x, y, z)
  made.root.rotation.y = turn
  moving(made.root)
  return made
}
// A stick with something at the end of it, from one spot to another.
const pole = (a, b, thick, color) => {
  const way = b.clone().sub(a)
  const made = mesh(tube(thick, thick, way.length(), 10), paint(color), a.clone().lerp(b, 0.5).toArray())
  made.quaternion.setFromUnitVectors(V(0, 1, 0), way.normalize())
  return made
}

// Each of them gets { words, body } and says { root, wide, update(dt, t, w) }. body: who's in it, see encounters.js.
// w: { talking, calm, near, world }. wide: how much room they take up, to either side and to the front and back.
export const THINGS = {
  // --- Ms. Germaphobe ---
  // Head over heels, there and back again.
  bubble({ body: lady }) {
    const R = lady.radius
    return {
      root: group(lady.root), wide: [1.5, 0.9],
      update(dt, t, { calm }) {
        const x = calm ? 0 : Math.sin(t * 0.62) * 0.95 + Math.sin(t * 1.7) * 0.12
        lady.root.position.set(x, R + 0.01, 0)
        lady.root.rotation.set(0, 0, -x / R)
      },
    }
  },
  // Blade four.
  grass({ words, body: lady }) {
    const R = lady.radius
    const blades = [-0.84, -0.3, 0.24, 0.78].map((x, i) => {
      const tall = 0.5 + (i % 2) * 0.09
      const made = new THREE.ConeGeometry(0.05, tall, 7, 6).translate(0, tall / 2, 0).scale(1, 1, 0.35)
      const p = made.attributes.position
      for (let k = 0; k < p.count; k++) p.setX(k, p.getX(k) + (p.getY(k) / tall) ** 2 * 0.13 * (i % 2 ? 1 : -1))
      made.computeVertexNormals()
      return moving(mesh(made, green(), [x, 0, 0.92]))
    })
    const flags = [1, 2, 3].map((n, i) => group(mesh(tube(0.009, 0.009, 0.36, 6), paint(WHITE), [-1.02 + i * 0.54, 0.18, 1.04]), words.board(0.2, 0.15, [[`${n}`, 100]], '#ff5f93', '#ffffff').translateX(-0.92 + i * 0.54).translateY(0.29).translateZ(1.045)))
    const brush = moving(group(mesh(tube(0.012, 0.012, 0.62, 8), paint(0x6fd3ff), [0, 0, -0.26]), mesh(box(0.035, 0.03, 0.13, 0.01), paint(WHITE), [0, 0.01, 0.08]), mesh(box(0.03, 0.045, 0.1, 0.008), paint(0xff9dc2), [0, 0.04, 0.09])))
    return {
      root: group(lady.root, ...blades, brush, prop(...flags)), wide: [1.0, 1.0],
      update(dt, t, { calm, talking, near, world }) {
        lady.root.position.set(0.1, R + 0.01, -0.2)
        lady.root.rotation.set(0, 0, 0)
        const rub = calm || talking > 0.02 ? 0 : Math.sin(t * 9)
        brush.position.set(0.68, 0.3 + rub * 0.09, 0.88)
        brush.rotation.set(0.1, 0.55, 1.4)
        blades.forEach((blade, i) => (blade.rotation.z = (i === 3 ? rub * 0.1 : 0) + (calm ? 0 : Math.sin(t * 1.4 + i) * 0.04)))
        if (near && !calm && Math.random() < dt * 2.2) world.particles.bubbles(brush.getWorldPosition(V()), 1, 0.2)
      },
    }
  },

  // --- Corn-elius ---
  parasol({ body: corn }) {
    const cone = new THREE.ConeGeometry(0.56, 0.24, 8, 1, true)
    const paper = [0xff5f93, 0xffe45c].map((color) => toon(color, { rim: 0.3, side: THREE.DoubleSide }))
    const shade = moving(group(
      ...[0, 1].map((half) => {
        const part = cone.clone()
        part.setIndex([...cone.index.array].filter((_, i) => Math.floor((i / cone.index.count) * 8) % 2 === half))
        return mesh(part, paper[half], [0, 1.36, 0])
      }),
      mesh(tube(0.013, 0.013, 1.42, 8), paint(0xf2d9a8), [0, 0.76, 0]), mesh(ball(0.05), paint(0xe0345f, { rim: 0.8 }), [0, 1.52, 0]), mesh(ball(0.036), paint(GOLD, { rim: 0.8 }), [0, 1.59, 0]),
    ))
    // His fan club. It's one fan.
    const blades = moving(group(...[0, 1, 2].map((i) => mesh(ball(0.07, 0.45, 1, 0.12), paint(0x6fd3ff), [Math.sin(i * 2.09) * 0.075, Math.cos(i * 2.09) * 0.075, 0], [0, 0.3, -i * 2.09]))))
    blades.position.set(-0.58, 0.44, 0.2)
    const fan = prop(mesh(tube(0.11, 0.14, 0.05), paint(WHITE), [-0.58, 0.025, 0.14]), mesh(tube(0.017, 0.017, 0.4, 8), paint(WHITE), [-0.58, 0.22, 0.14]), mesh(ring(0.17, 0.012), paint(WHITE), [-0.58, 0.44, 0.2]))
    fan.rotation.y = 0.3
    return {
      root: group(corn.root, shade, fan, blades), wide: [0.8, 0.5],
      update(dt, t, { calm, near }) {
        corn.heat(near ? 0.16 : 0.05) // it's warmer with somebody looking
        shade.position.set(0.24, 0.02, 0.05)
        shade.rotation.set(0, calm ? 0 : t * 0.5, -0.09)
        if (!calm) blades.rotation.z = -t * 21
      },
    }
  },
  scarecrow({ body: corn }) {
    const gary = bird(0x2f2748, 0xffb020, [0.62, 0.79, -0.2], -0.35)
    const straw = (x, side) => Array.from({ length: 7 }, (_, i) => mesh(tube(0.008, 0.004, 0.24, 5), paint(0xffd98a), [x + side * 0.08, 0.76 + (i - 3) * 0.012, -0.2 + Math.cos(i * 2) * 0.02], [Math.cos(i) * 0.5, 0, side * (FLAT + (i - 3) * 0.14)]))
    const cross = prop(
      mesh(tube(0.035, 0.045, 1.12, 10), paint(WOOD), [0, 0.5, -0.24]), mesh(tube(0.03, 0.03, 1.5, 10), paint(WOOD), [0, 0.76, -0.2], [0, 0, FLAT]), ...straw(-0.75, -1), ...straw(0.75, 1),
      // Somebody has to be the field.
      ...Array.from({ length: 9 }, (_, i) => mesh(leaf(1.3 + (i % 3) * 0.4), green(), [Math.cos(i * 2.4) * (0.5 + (i % 3) * 0.13), 0, Math.sin(i * 2.4) * 0.45 - 0.1], [0, i * 1.7, 0])),
    )
    let hop = 0
    return {
      root: group(corn.root, cross, gary.root), wide: [0.8, 0.45], poke: () => (hop = 1),
      update(dt, t, { calm, world, talking }) {
        hop = Math.max(0, hop - dt * 1.6)
        gary.root.position.y = 0.79 + Math.sin(hop * Math.PI) * 0.25
        gary.root.rotation.set(talking > 0.05 && !calm ? Math.sin(t * 15) * 0.12 : 0, -0.35 + (calm ? 0 : Math.round(Math.sin(t * 0.7)) * 0.7), 0)
        gary.look.forEach((eye) => eye.update(dt, world.lookAt))
      },
    }
  },

  // --- Lemom ---
  lemonade({ words, body: mom }) {
    const sign = words.board(1.16, 0.3, [['LEMONADE', 66], ['(homemade) (home-bathed)', 34]], '#ffffff', '#e0457b')
    sign.position.set(0, 0.29, 0.345)
    const stripe = [0, 1, 2, 3, 4, 5].map((i) => mesh(box(0.232, 0.03, 0.9, 0.012), paint(i % 2 ? WHITE : 0xffe233), [-0.58 + i * 0.232, 1.72, 0], [0.2, 0, 0]))
    const fringe = [0, 1, 2, 3, 4, 5].map((i) => mesh(tube(0.115, 0.115, 0.025, 20), paint(i % 2 ? WHITE : 0xffe233), [-0.58 + i * 0.232, 1.59, 0.45], [FLAT, 0, 0]))
    const pitcher = moving(group(mesh(tube(0.095, 0.085, 0.25, 22), new THREE.MeshBasicMaterial({ color: 0xfff07a, transparent: true, opacity: 0.72 }), [0, 0.125, 0], [0, 0, 0], plain), mesh(ring(0.06, 0.014, 16), paint(WHITE), [0.12, 0.13, 0])))
    pitcher.position.set(0.36, 0.55, 0.06)
    const duck = createDuckling()
    duck.scale.setScalar(0.42)
    pitcher.add(moving(duck))
    const cups = [-0.5, -0.34, -0.42].map((x, i) => mesh(tube(0.045, 0.034, 0.1, 14), paint([0xff9dc2, 0x6fd3ff, 0x8fe3a8][i]), [x, 0.6, i === 2 ? 0.12 : -0.04]))
    const stand = prop(mesh(box(1.4, 0.05, 0.62), paint(WOOD), [0, 0.525, 0]), mesh(box(1.28, 0.48, 0.5), paint(0xffe233), [0, 0.25, 0.05]), ...[-1, 1].map((side) => mesh(tube(0.022, 0.022, 1.7, 8), paint(WHITE), [side * 0.64, 0.85, 0.24])), ...[-1, 1].map((side) => mesh(tube(0.022, 0.022, 1.72, 8), paint(WHITE), [side * 0.64, 0.86, -0.28])), ...stripe, ...fringe, ...cups, sign)
    return {
      root: group(mom, stand, pitcher), tall: 1.95, wide: [0.78, 0.75],
      update(dt, t, { calm, near, talking }) {
        mom.position.set(-0.05, 0, -0.5)
        const stir = calm ? 0 : t * 4.4
        duck.position.set(0, 0.17 + (calm ? 0 : Math.sin(t * 2.6) * 0.01), 0)
        duck.rotation.y = calm ? 0 : t * 0.9
        mom.hands[1].set(0.4 + Math.cos(stir) * 0.04, 0.86, 0.48 + Math.sin(stir) * 0.04)
        if (near && !calm) mom.hands[0].set(-0.42, 1.12 + Math.sin(t * 8) * 0.03, 0.25 + Math.cos(t * 8) * 0.04) // over here!
        else mom.hands[0].set(-0.3, 0.6, 0.35)
        mom.body.rotation.z = (calm ? 0 : Math.sin(t * 2.2) * 0.04) + talking * 0.03
      },
    }
  },
  yoga({ body: mom }) {
    const mat = prop(mesh(box(0.9, 0.025, 1.6, 0.01), paint(0x8f5bd6), [0, 0.013, 0]), mesh(tube(0.05, 0.05, 0.9, 18), paint(0x8f5bd6), [0, 0.05, -0.83], [0, 0, FLAT]), mesh(tube(0.07, 0.06, 0.13, 16), paint(WHITE), [0.62, 0.065, 0.42]), mesh(ring(0.03, 0.01, 14), paint(WHITE), [0.7, 0.07, 0.42]))
    return {
      root: group(mom, mat), wide: [0.55, 0.6],
      update(dt, t, { calm, talking }) {
        const wobble = calm ? 0 : Math.sin(t * 2.7) * 0.05 + Math.sin(t * 7.3) * 0.02 + talking * Math.sin(t * 12) * 0.05
        mom.position.set(0, 0.026, 0)
        mom.body.rotation.z = wobble
        mom.body.position.set(wobble * 0.5 - 0.06, mom.hip + 0.03, 0)
        mom.feet[0].set(-0.04, 0, 0)
        mom.feet[1].set(0.3 + wobble * 0.4, 0.36, 0.03)
        for (const [i, side] of [[0, -1], [1, 1]]) mom.hands[i].set(side * 0.06 + wobble * 1.4, 1.27, 0.06)
        mom.happy = talking < 0.02
        mom.brow = 0.3
      },
    }
  },

  // --- Soda Pop ---
  mower({ body: pop }) {
    const engine = moving(prop(
      mesh(box(0.46, 0.17, 0.56, 0.06), paint(RED, { rim: 0.6 }), [0, 0.2, 0]), mesh(tube(0.11, 0.13, 0.12, 20), paint(INK), [0, 0.34, 0.02]), mesh(tube(0.045, 0.045, 0.05, 12), paint(GOLD), [0, 0.42, 0.02]),
      ...[-1, 1].flatMap((x) => [-1, 1].map((z) => mesh(tube(0.095, 0.095, 0.06, 18), paint(INK), [x * 0.25, 0.095, z * 0.2], [0, 0, FLAT]))),
      ...[-1, 1].map((side) => pole(V(side * 0.17, 0.22, -0.24), V(side * 0.17, 0.72, -0.74), 0.016, STEEL)), pole(V(-0.21, 0.72, -0.74), V(0.21, 0.72, -0.74), 0.022, INK),
      mesh(lumpy(ball(0.15, 1, 0.9, 0.8), 0.01, 20), paint(0x8b86a0, { grain: 0.5 }), [0, 0.42, -0.34]),
    ))
    const eyesOn = eyes(0.05, RED, [[-0.09, 0.28, 0.27], [0.09, 0.28, 0.27]])
    engine.add(...eyesOn.map(moving))
    let far = 0
    return {
      root: group(pop, engine), wide: [1.25, 0.5],
      update(dt, t, { calm, talking, near, world }) {
        // There and back, with a pause to admire it.
        const going = !calm && talking < 0.02
        if (going) far += dt * 0.32
        const lap = far % 2
        const [x, dir] = lap < 1 ? [mix(-0.85, 0.85, smooth(0.06, 0.94, lap)), 1] : [mix(0.85, -0.85, smooth(1.06, 1.94, lap)), -1]
        const turn = lap < 1 ? mix(-FLAT, FLAT, smooth(0, 0.1, lap)) : mix(FLAT, FLAT * 3, smooth(1, 1.1, lap))
        const moves = going && Math.abs(lap % 1 - 0.5) < 0.42
        pop.position.set(x - dir * 0.36, 0, 0)
        pop.rotation.y = turn
        if (moves) pop.walk(far * 9, 0.75)
        engine.rotation.set(0, turn, 0)
        engine.position.set(pop.position.x + Math.sin(turn) * 1.14, going ? Math.abs(Math.sin(t * 37)) * 0.012 : 0, Math.cos(turn) * 1.14)
        for (const [i, side] of [[0, -1], [1, 1]]) pop.hands[i].set(side * 0.2, 0.74, 0.4)
        eyesOn.forEach((eye) => eye.update(dt, world.lookAt))
        if (near && moves && Math.random() < dt * 7) world.particles.dust(engine.getWorldPosition(V()).add(V(0, 0.2, 0)), V(-dir * 0.8, 1.1, 0), 1)
      },
    }
  },
  fishing({ body: pop }) {
    const drain = prop(
      mesh(tube(0.3, 0.3, 0.09, 30), paint(INK), [0, 0.035, 0.6]), mesh(ring(0.31, 0.035, 34), paint(STEEL, { rim: 0.8 }), [0, 0.075, 0.6], [FLAT, 0, 0]),
      mesh(tube(0.25, 0.2, 0.34, 24), paint(0x6fd3ff), [0, 0.17, -0.3]), mesh(ring(0.25, 0.018), paint(WHITE), [0, 0.03, -0.3], [FLAT, 0, 0]),
      mesh(tube(0.2, 0.16, 0.2, 20), paint(WOOD, { grain: 0.6 }), [0.72, 0.1, 0.1]), ...[[0.66, 0.25, 0.1, 0xff9dc2, 0.4], [0.78, 0.26, 0.05, WHITE, -0.5], [0.74, 0.25, 0.17, 0x8fe3a8, 1.2]].map(([x, y, z, color, turn]) => mesh(new THREE.CapsuleGeometry(0.042, 0.13, 4, 10), paint(color, { grain: 0.5 }), [x, y, z], [0.7, turn, 0.5])),
    )
    const [grip, tip] = [V(0.18, 0.62, 0.1), V(0.03, 1.32, 0.64)]
    const rod = moving(pole(grip, tip, 0.014, WOOD))
    const string = moving(mesh(tube(0.004, 0.004, 1, 5), paint(WHITE), [tip.x, 0, tip.z]))
    const sock = moving(group(mesh(new THREE.CapsuleGeometry(0.05, 0.16, 5, 12), paint(0xff5f93, { grain: 0.5 }), [0, -0.12, 0]), mesh(new THREE.CapsuleGeometry(0.048, 0.09, 5, 12), paint(0xff5f93, { grain: 0.5 }), [0, -0.23, 0.05], [1.25, 0, 0]), mesh(ring(0.05, 0.016, 16), paint(WHITE), [0, -0.02, 0], [FLAT, 0, 0])))
    const sight = eyes(0.026, 0xff5f93, [[-0.024, -0.09, 0.05], [0.024, -0.09, 0.05]])
    sock.add(...sight.map(moving))
    return {
      root: group(pop, drain, rod, string, sock), wide: [0.62, 0.85],
      update(dt, t, { calm, near, world, talking }) {
        pop.position.set(0, 0, -0.3)
        pop.body.position.y = 0.36
        pop.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.2, 0, 0.33))
        pop.hands[0].set(0.1, 0.62, 0.44)
        pop.hands[1].set(0.2, 0.52, 0.38)
        // It comes up, has a look around, and goes back down.
        const lap = calm ? 0.5 : (t * 0.13) % 1
        const up = smooth(0.3, 0.4, lap) * (1 - smooth(0.72, 0.78, lap))
        const y = mix(-0.3, 0.86, up) + (calm ? 0 : Math.sin(t * 3) * 0.02 * up)
        sock.position.set(tip.x, y, tip.z)
        sock.visible = up > 0.02
        sock.rotation.y = calm ? 0 : Math.sin(t * 1.3) * 0.9
        string.scale.y = tip.y - y
        string.position.y = (tip.y + y) / 2
        pop.brow = up > 0.5 ? 0.35 : 0
        pop.lift = up
        pop.body.rotation.x = -0.12 * up + talking * 0.03
        sight.forEach((eye) => eye.update(dt, world.lookAt))
        if (near && !calm && Math.abs(lap - 0.31) < dt * 0.07) world.sound.bloop()
      },
    }
  },

  // --- Sir Plus ---
  cart({ words, body: knight }) {
    const [X, Z, LOW, HIGH] = [0.62, 0.42, 0.36, 0.86]
    const wires = []
    for (const y of [LOW, 0.53, 0.7, HIGH]) for (const side of [-1, 1]) wires.push(pole(V(-X, y, side * Z), V(X, y, side * Z), y === HIGH ? 0.02 : 0.009, STEEL), pole(V(side * X, y, -Z), V(side * X, y, Z), y === HIGH ? 0.02 : 0.009, STEEL))
    for (const side of [-1, 1]) for (let i = 0; i < 8; i++) wires.push(pole(V(-X + (i / 7) * X * 2, LOW, side * Z), V(-X + (i / 7) * X * 2, HIGH, side * Z), 0.008, STEEL))
    const flag = words.board(0.62, 0.24, [['THE TRAVELING', 44], ['BRANCH', 60]], '#e0345f', '#ffffff')
    flag.position.set(-0.24, 2.36, -0.36)
    const wheels = [-1, 1].flatMap((x) => [-1, 1].map((z) => {
      const wheel = moving(group(mesh(tube(0.085, 0.085, 0.045, 18), paint(INK), [0, 0, 0], [FLAT, 0, 0]), mesh(tube(0.03, 0.03, 0.05, 10), paint(WHITE), [0, 0, 0], [FLAT, 0, 0])))
      wheel.position.set(x * 0.48, 0.085, z * 0.32)
      return wheel
    }))
    const basket = prop(
      ...wires, mesh(box(X * 2, 0.03, Z * 2, 0.01), paint(STEEL), [0, LOW, 0]), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => pole(V(x * 0.48, 0.1, z * 0.32), V(x * 0.52, LOW, z * 0.36), 0.018, STEEL))),
      pole(V(-X, HIGH, Z), V(-X - 0.2, 1.02, Z), 0.018, STEEL), pole(V(-X, HIGH, -Z), V(-X - 0.2, 1.02, -Z), 0.018, STEEL), pole(V(-X - 0.2, 1.02, -Z), V(-X - 0.2, 1.02, Z), 0.032, RED),
      pole(V(-0.54, LOW, -0.38), V(-0.54, 2.5, -0.38), 0.014, GOLD), flag,
      mesh(box(0.24, 0.3, 0.24), paint(0xff9dc2), [0.44, 0.53, 0.22], [0, 0.3, 0]), mesh(box(0.2, 0.22, 0.3), paint(0x6fd3ff), [0.46, 0.49, -0.2], [0, -0.2, 0]), mesh(tube(0.07, 0.07, 0.32), paint(0x8fe3a8), [0.42, 0.78, 0.2], [0, 0, 0.35]),
      mesh(box(0.3, 0.2, 0.22), paint(0xffe45c), [-0.45, 0.48, 0.24], [0, 0.5, 0]),
    )
    const all = moving(group(knight.body, basket, ...wheels))
    return {
      root: group(all), wide: [1.05, 0.55],
      update(dt, t, { calm, talking }) {
        const x = calm ? 0 : Math.sin(t * 0.8) * 0.42
        all.position.x = x
        knight.body.position.set(0, -0.02, 0)
        all.rotation.z = calm ? 0 : Math.sin(t * 0.8 + 1.1) * 0.02
        // One of them has plans of its own.
        wheels.forEach((wheel, i) => (wheel.rotation.set(0, i === 3 && !calm ? Math.sin(t * 5.3) * 0.9 : 0, -x / 0.085)))
        knight.update(dt, t, talking, talking > 0.02 || Math.sin(t * 0.5) > 0.3)
      },
    }
  },
  statue({ words, body: knight }) {
    const plaque = words.board(0.72, 0.3, [['SIR PLUS', 62], ['A LANDMARK. 10% OFF', 34]], '#ffc21a', '#2b1745')
    plaque.position.set(0, 0.36, 0.392)
    const pigeon = bird(0xb7bfd9, 0xffb020, [0.3, 0.74, 0.24], 0.5)
    const stone = prop(mesh(box(1.02, 0.14, 1.02, 0.03, 0.006), paint(0xd9d2e8), [0, 0.07, 0]), mesh(box(0.76, 0.52, 0.76, 0.03, 0.008), paint(0xe8e2f4), [0, 0.37, 0]), mesh(box(0.9, 0.12, 0.9, 0.03, 0.006), paint(0xd9d2e8), [0, 0.68, 0]), plaque)
    let clock = 0
    return {
      root: group(knight.body, stone, pigeon.root), wide: [0.55, 0.55],
      update(dt, t, { calm, talking, world }) {
        // Statues don't move while anybody's looking. They do sneak a breath now and then.
        const speaks = talking > 0.02
        knight.body.position.set(0, 0.11, 0)
        if (speaks || Math.sin(t * 0.9) > 0.94) clock += dt
        knight.update(speaks ? dt : dt * 0.25, clock, talking, speaks)
        pigeon.root.rotation.y = 0.5 + (calm ? 0 : Math.round(Math.sin(t * 0.9)) * 0.6)
        pigeon.root.rotation.x = calm ? 0 : Math.max(0, Math.sin(t * 2.2)) * 0.25
        pigeon.look.forEach((eye) => eye.update(dt, world.lookAt))
      },
    }
  },

  // --- Auntie Septic ---
  cloud({ body: aunt }) {
    const fleece = paint(0xffffff, { rim: 0.8, grain: 0.1 })
    const sooty = paint(0xa9a4bd, { rim: 0.4, grain: 0.4 })
    const sight = eyes(0.062, 0xe6f1ff, [[-0.1, 0.05, 0.27], [0.1, 0.05, 0.27]], { sleepy: 0.45 })
    const lips = mouth(0.03, [0, -0.05, 0.29], 0x7a6fa8, 1.2)
    const cloud = moving(group(prop(...[[0, 0, 0, 0.3], [0.28, -0.04, 0, 0.22], [-0.29, -0.03, 0, 0.23], [0.13, 0.17, -0.04, 0.2], [-0.14, 0.15, -0.02, 0.21], [0.47, -0.09, 0, 0.13], [-0.49, -0.08, 0, 0.14]].map(([x, y, z, r], i) => mesh(lumpy(ball(r, 1, 0.92, 0.9), 0.012, 12), i > 4 || i === 3 ? sooty : fleece, [x, y, z]))), ...sight.map(moving), lips))
    const string = moving(mesh(tube(0.006, 0.006, 1, 5), paint(0xff5f93)))
    const brush = moving(group(mesh(box(0.17, 0.035, 0.07, 0.014), paint(WOOD)), mesh(box(0.15, 0.04, 0.055, 0.01), paint(0xfff3d6, { grain: 0.7 }), [0, 0.035, 0])))
    const ground = prop(mesh(tube(0.19, 0.15, 0.24, 22), paint(0x6fd3ff), [-0.98, 0.12, 0.34]), ...[0, 1, 2, 3, 4].map((i) => mesh(ball(0.07 + (i % 2) * 0.025), paint(WHITE, { rim: 0.6 }), [-0.98 + Math.cos(i * 1.3) * 0.1, 0.25, 0.34 + Math.sin(i * 1.3) * 0.1])), mesh(tube(0.03, 0.012, 0.16, 8), paint(WOOD), [0.42, 0.06, 0.3]))
    const spot = V()
    return {
      root: group(aunt, cloud, string, brush, ground), wide: [0.95, 0.6],
      update(dt, t, { calm, talking, near, world }) {
        const float = calm ? 0 : Math.sin(t * 1.1) * 0.05
        cloud.position.set(0.42, 1.24 + float, 0.12)
        cloud.rotation.z = calm ? 0 : Math.sin(t * 0.8) * 0.06
        const low = cloud.position.y - 0.26
        string.position.set(0.42, (low + 0.12) / 2, 0.24)
        string.scale.y = low - 0.12
        aunt.position.set(-0.42, 0, 0)
        aunt.rotation.y = 0.5
        const rub = calm || talking > 0.02 ? 0 : Math.sin(t * 7)
        brush.position.set(0.02 + rub * 0.05, 1.12 + float + Math.abs(rub) * 0.03, 0.3)
        brush.rotation.set(0.2, -0.5, -FLAT + 0.3)
        aunt.updateMatrixWorld()
        aunt.touch(1, brush.getWorldPosition(spot).toArray())
        aunt.hands[0].set(-0.32, 0.62, 0.2)
        aunt.body.rotation.x = -0.05
        aunt.halo.position.y = 1.2 + (calm ? 0 : Math.sin(t * 2) * 0.02)
        sight.forEach((eye) => eye.update(dt, world.lookAt))
        lips.scale.y = 0.4 + (calm ? 0 : Math.max(0, Math.sin(t * 0.7)) * 0.5)
        if (near && !calm && Math.random() < dt * 3) world.particles.bubbles(spot, 1, 0.25)
      },
    }
  },
  snail({ body: aunt }) {
    const gent = createSnail()
    moving(gent.root)
    const tub = prop(mesh(new THREE.LatheGeometry([[0, 0.02], [0.44, 0.02], [0.52, 0.17], [0.55, 0.17], [0.47, 0], [0, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 34), toon(0xffffff, { rim: 0.6, side: THREE.DoubleSide }), [0.1, 0, 0.34]), mesh(tube(0.49, 0.49, 0.01, 30), paint(0x9fe6f5, { rim: 0.7 }), [0.1, 0.12, 0.34]),
      ...Array.from({ length: 13 }, (_, i) => mesh(ball(0.05 + (i % 3) * 0.018), paint(WHITE, { rim: 0.7 }), [0.1 + Math.cos(i * 0.5) * 0.4, 0.14, 0.34 + Math.sin(i * 0.5) * 0.4])), mesh(box(0.34, 0.03, 0.22, 0.01), paint(0xff9dc2, { grain: 0.5 }), [-0.72, 0.02, 0.28], [0, 0.3, 0]))
    const brush = moving(group(mesh(box(0.03, 0.02, 0.3, 0.008), paint(0x8f5bd6)), mesh(box(0.028, 0.045, 0.08, 0.008), paint(WHITE), [0, 0.03, 0.11])))
    const spot = V()
    return {
      root: group(aunt, gent.root, tub, brush), wide: [0.75, 0.8],
      update(dt, t, { calm, talking, near, world }) {
        gent.root.position.set(0.24, 0.08, 0.4)
        gent.root.scale.setScalar(0.96)
        gent.look.forEach((eye, i) => {
          eye.position.y = 0.43 + (calm ? 0 : Math.sin(t * 0.9 + i) * 0.015)
          eye.update(dt, world.lookAt)
        })
        aunt.position.set(-0.36, 0, -0.18)
        aunt.rotation.y = 0.35
        aunt.body.position.y = 0.1 // on her knees, if she has any
        aunt.body.rotation.x = 0.16
        aunt.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.2, 0, -0.1))
        const rub = calm || talking > 0.02 ? 0 : t * 8
        brush.position.set(0.08 + Math.cos(rub) * 0.07, 0.66 + Math.sin(rub) * 0.02, 0.36 + Math.sin(rub) * 0.05)
        brush.rotation.set(Math.PI - 0.5, 0.5, 0)
        aunt.updateMatrixWorld()
        aunt.touch(1, brush.getWorldPosition(spot).toArray())
        aunt.hands[0].set(-0.26, 0.42, 0.42)
        aunt.happy = talking < 0.02 && near
        if (near && !calm && Math.random() < dt * 3.4) world.particles.bubbles(spot, 1, 0.22)
      },
    }
  },

  // --- Mr. Slasher ---
  ducklings({ words, body: big }) {
    const face = words.board(0.46, 0.46, [['DUCKS', 60]], '#ff4f5e', '#ffffff')
    const sign = moving(group(mesh(tube(0.02, 0.02, 1.5, 10), paint(WHITE), [0, 0.1, 0]), mesh(tube(0.36, 0.36, 0.035, 8), paint(WHITE), [0, 0.98, 0], [FLAT, 0.39, 0]), mesh(tube(0.33, 0.33, 0.045, 8), paint(RED), [0, 0.98, 0], [FLAT, 0.39, 0])))
    face.position.set(0, 0.98, 0.026)
    sign.add(face)
    const brood = [0, 1, 2, 3].map(() => {
      const one = moving(melt(still(createDuckling())))
      one.scale.setScalar(1.55)
      return one
    })
    const spot = V()
    return {
      root: group(big, sign, ...brood), wide: [0.62, 0.5],
      update(dt, t, { calm, talking, ground, root }) {
        big.position.set(0, 0, 0)
        const wave = calm ? 0 : Math.sin(t * 1.6) * 0.05
        big.hands[1].set(0.82, 1.42 + wave, 0.42)
        sign.position.set(0.82, 1.44 + wave, 0.5)
        sign.rotation.z = calm ? -0.05 : -0.05 + Math.sin(t * 1.6) * 0.04
        big.hands[0].set(-0.86, 0.95 + (calm ? 0 : Math.sin(t * 3) * 0.05), 0.5) // this way, please
        big.curl = 0.05
        big.hair.rotation.x = 0.03 + talking * 0.08
        // Across the street, in a row. Then somebody changes their mind.
        brood.forEach((one, i) => {
          const lap = calm ? 0.2 + i * 0.02 : (t * 0.045 + 4 - i * 0.028) % 1
          const there = lap < 0.5
          const along = there ? smooth(0, 1, lap * 2) : smooth(0, 1, 2 - lap * 2)
          one.position.set(-0.7 + Math.sin(i * 3 + along * 9) * 0.06, 0, 0.75 + along * 4.6)
          root.localToWorld(spot.copy(one.position))
          const step = calm ? 0 : Math.abs(Math.sin(t * 9 + i))
          one.position.y = ground(spot.x, spot.z) - root.position.y + 0.075 + step * 0.04
          one.rotation.set(0, (there ? 0 : Math.PI) + (calm ? 0 : Math.sin(t * 9 + i) * 0.12), calm ? 0 : Math.sin(t * 9 + i) * 0.14)
        })
      },
    }
  },
  knitting({ body: big }) {
    // It started as a scarf.
    const colors = [0xff4f7b, 0x2c2146, 0xffe45c, 0x2c2146]
    const knots = Array.from({ length: 46 }, (_, i) => {
      const s = i * 0.115
      const down = clamp(s / 0.55)
      return V(0.02 + Math.max(0, s - 0.5) * 0.42 * Math.cos(s * 0.4) + Math.sin(s * 3) * 0.1 * down, mix(0.78, 0.028, smooth(0, 1, down)) + (s > 1.4 && i % 9 > 5 ? 0.02 : 0), 0.86 + Math.sin(s * 1.9) * 0.24 * down - Math.max(0, s - 2.6) * 0.25)
    })
    const scarf = prop(
      ...knots.slice(1).map((knot, i) => {
        const part = mesh(box(0.25, 0.022, 0.13, 0.008), paint(colors[Math.floor(i / 2) % 4], { grain: 0.7 }), knot.clone().lerp(knots[i], 0.5).toArray())
        part.lookAt(knots[i + 1].x, knots[i + 1].y, knots[i + 1].z)
        return part
      }),
      mesh(tube(0.44, 0.5, 0.5, 22), paint(0x8a5a34, { grain: 0.7 }), [0, 0.25, -0.25]), mesh(tube(0.43, 0.43, 0.02, 22), paint(0xe8c48c, { grain: 0.5 }), [0, 0.505, -0.25]), ...[0.14, 0.27].map((r) => mesh(ring(r, 0.012, 24), paint(WOOD), [0, 0.516, -0.25], [FLAT, 0, 0])),
      mesh(ball(0.17), paint(0xff4f7b, { grain: 0.9 }), [-0.82, 0.17, 0.42]), mesh(ball(0.14), paint(0xffe45c, { grain: 0.9 }), [-0.62, 0.14, 0.68]),
    )
    const needles = [-1, 1].map((side) => moving(group(mesh(tube(0.014, 0.008, 0.52, 8), paint(STEEL, { rim: 0.9 }), [0, 0, 0]), mesh(ball(0.03), paint(side > 0 ? GOLD : 0x55d6a0), [0, -0.27, 0]))))
    return {
      root: group(big, scarf, ...needles), wide: [0.85, 0.85],
      update(dt, t, { calm, talking, near, world }) {
        const knit = calm || talking > 0.02 ? 0 : Math.sin(t * 8)
        big.position.set(0, 0, -0.25)
        big.body.position.y = 0.5
        big.feet.forEach((foot, i) => foot.set((i ? 1 : -1) * 0.3, 0, 0.62))
        ;[[0, -1], [1, 1]].forEach(([i, side]) => {
          big.hands[i].set(side * (0.24 + knit * 0.02 * side), 0.86 + knit * 0.03 * side, 1.02)
          needles[i].position.set(side * (0.1 + knit * 0.02), 0.94 + knit * 0.03 * side, 0.83)
          needles[i].rotation.set(0.35, 0, side * (0.75 + knit * 0.12))
        })
        // Headbang three.
        const beat = calm || talking > 0.02 ? 0 : (t * 0.22) % 1
        big.body.rotation.x = 0.06 + (beat > 0.72 ? Math.max(0, Math.sin((beat - 0.72) * 67)) * 0.16 : 0)
        big.hair.rotation.x = big.body.rotation.x * 0.8 + talking * 0.08
        if (near && !calm && beat > 0.72 && Math.random() < dt * 4) world.particles.notes(big.getWorldPosition(V()).add(V(0, 2.2, 0)), V(0, 0.8, 0), 1)
      },
    }
  },
}
