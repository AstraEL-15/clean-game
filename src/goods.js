// The things Sir Plus sells, the way they look on his shelf and at home. Everybody stands on 0 and faces +z.
import * as THREE from 'three'
import { COLORS, box, clamp, ease, group, lumpy, mesh, painting, toon } from './look.js'
import { eyes, mouth } from './folks.js'
import { melt, moving } from './melt.js'
import { Heap, dice } from './stage.js'

const flat = { cast: false, receive: false }
const tube = (top, bottom, tall, sides = 22) => new THREE.CylinderGeometry(top, bottom, tall, sides)
const ball = (r, x = 1, y = 1, z = 1) => new THREE.SphereGeometry(r, 22, 16).scale(x, y, z)
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const bent = (points, thick) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((point) => V(...point))), 26, thick, 10)
const part = (at, ...children) => {
  const made = moving(group(...children))
  made.position.set(...at)
  return made
}

// Each gives: { body, look, say, high (the middle), radius, tall, onPoke(world, spot), onUpdate(dt, t, world, talking) }. spot: where its middle is.
const MADE = {
  // A French barrel on wheels, with a beret and a lot of opinions about dirt.
  'power washer'() {
    const [red, dark, gold] = [toon(0xe8324f, { rim: 0.8 }), toon(0x2b1745, { rim: 0.4 }), toon(0xffc21a, { rim: 0.9 })]
    const look = eyes(0.1, 0xe8324f, [[-0.1, 0.62, 0.21], [0.1, 0.62, 0.21]])
    const lips = mouth(0.045, [0, 0.4, 0.285])
    const needle = part([0.2, 0.36, 0.262], mesh(box(0.012, 0.055, 0.012, 0.003).translate(0, 0.02, 0), toon(0xe0345f)))
    const body = group(
      mesh(new THREE.CapsuleGeometry(0.26, 0.24, 10, 28), red, [0, 0.5, 0]), mesh(tube(0.268, 0.268, 0.07, 30), gold, [0, 0.32, 0]),
      ...[-1, 1].flatMap((side) => [mesh(tube(0.17, 0.17, 0.1, 26).rotateZ(Math.PI / 2), dark, [side * 0.27, 0.17, -0.06]), mesh(tube(0.08, 0.08, 0.12, 20).rotateZ(Math.PI / 2), gold, [side * 0.27, 0.17, -0.06]), mesh(new THREE.CapsuleGeometry(0.02, 0.6, 5, 10), dark, [side * 0.17, 0.82, -0.23], [-0.14, 0, 0])]),
      mesh(new THREE.CapsuleGeometry(0.026, 0.32, 5, 10).rotateZ(Math.PI / 2), dark, [0, 1.12, -0.27]),
      // The beret, and the moustache he is so proud of.
      mesh(lumpy(ball(0.2, 1.1, 0.36, 1.05), 0.008, 9), dark, [0.04, 0.88, 0.02], [0, 0, -0.16]), mesh(new THREE.CapsuleGeometry(0.012, 0.04, 4, 8), dark, [0.05, 0.965, 0.02]),
      ...[-1, 1].map((side) => mesh(bent([[0, 0, 0], [side * 0.07, -0.025, 0], [side * 0.14, 0.03, -0.03]], 0.018), dark, [0, 0.475, 0.275])),
      mesh(tube(0.062, 0.062, 0.03, 22).rotateX(Math.PI / 2), toon(0xffffff), [0.2, 0.36, 0.24], [0, 0.6, 0]),
      ...[0, 1, 2].map((i) => mesh(new THREE.TorusGeometry(0.13, 0.024, 8, 26), toon(0xffd21f, { rim: 0.5 }), [-0.3, 0.6, 0.02 + i * 0.045], [0, Math.PI / 2, 0])),
      mesh(new THREE.CapsuleGeometry(0.018, 0.62, 5, 10), toon(COLORS.chrome, { rim: 0.8 }), [0.31, 0.78, -0.05], [0.12, 0, 0]), mesh(box(0.05, 0.13, 0.07, 0.02), dark, [0.31, 0.6, -0.02]),
      ...look, moving(lips), needle,
    )
    let pressure = 0
    return {
      body, look, say: [lips], high: 0.55, radius: 0.46, tall: 1.2,
      onPoke(world, at) {
        pressure = 1
        world.sound.huff()
        for (let i = 0; i < 6; i++) world.particles.dust(V(at.x, at.y + 0.42, at.z), V((Math.random() - 0.5) * 1.6, 1.4, (Math.random() - 0.5) * 1.6), 1)
      },
      onUpdate(dt, t) {
        pressure = Math.max(0, pressure - dt * 0.5)
        needle.rotation.z = 0.9 - pressure * 2.4 + Math.sin(t * 31) * 0.06 * (0.3 + pressure)
      },
    }
  },
  'long duster'() {
    const fluff = [0xff5f93, 0x8c5bd6, 0xffd21f, 0x22a39f]
    const body = group(
      mesh(tube(0.022, 0.022, 1.3, 12), toon(COLORS.wood, { rim: 0.5 }), [0, 0.62, 0]), mesh(tube(0.03, 0.03, 0.34, 12), toon(0xffd21f), [0, 0.17, 0]),
      ...Array.from({ length: 34 }, (_, i) => {
        const [a, wide] = [i * 2.4, 0.5 + Math.sin((i / 33) * Math.PI) * 0.75]
        return mesh(new THREE.SphereGeometry(0.05, 8, 6).scale(0.62, 2.1, 0.62), toon(fluff[Math.floor(i / 3) % 4], { rim: 0.6, grain: 0.3 }), [Math.cos(a) * 0.09 * wide, 1.14 + i * 0.0145, Math.sin(a) * 0.09 * wide], [Math.sin(a) * 1.05, 0, -Math.cos(a) * 1.05])
      }),
    )
    return { body, high: 1, radius: 0.34, tall: 1.7, onPoke: (world, at) => (world.sound.whoosh(), world.particles.fluff(V(at.x, at.y + 0.4, at.z), V(0, 0.4, 0), 6)) }
  },
  mint() {
    const [white, pink] = [toon(0xffffff, { rim: 0.4 }), toon(0xff5f93, { rim: 0.6 })]
    const sweets = Array.from({ length: 13 }, (_, i) => {
      const [x, y, z] = [Math.cos(i * 2.4) * 0.034 * Math.sqrt(i), 0.075 + (13 - i) * 0.006, Math.sin(i * 2.4) * 0.034 * Math.sqrt(i)]
      return [mesh(ball(0.032), i % 2 ? white : pink, [x, y, z]), mesh(new THREE.TorusGeometry(0.026, 0.011, 6, 14), i % 2 ? pink : white, [x, y, z], [i, i * 2, 0])]
    })
    return { body: group(mesh(new THREE.LatheGeometry([[0, 0], [0.08, 0], [0.09, 0.015], [0.15, 0.09], [0.16, 0.1], [0.15, 0.1], [0.08, 0.03], [0, 0.03]].map(([x, y]) => new THREE.Vector2(x, y)), 32), toon(0x37b6ff, { rim: 0.7 })), ...sweets.flat()), high: 0.1, radius: 0.18, tall: 0.24, onPoke: (world) => world.sound.crinkle() }
  },
  'fresh rag'() {
    const pack = (i) => group(mesh(lumpy(box(0.26, 0.05, 0.2, 0.024), 0.004, 20), toon([0xdff6ff, 0xffe3ee, 0xfff6cc][i], { rim: 0.9 })), mesh(box(0.264, 0.054, 0.05, 0.02), toon([0xff5f93, 0x22a39f, 0x8c5bd6][i], { rim: 0.5 }), [0, 0, 0.06]))
    return { body: group(...[0, 1, 2].map((i) => {
      const made = pack(i)
      made.position.set(i * 0.008, 0.027 + i * 0.053, 0)
      made.rotation.y = [0.1, -0.16, 0.22][i]
      return made
    })), high: 0.09, radius: 0.17, tall: 0.24, onPoke: (world) => world.sound.crinkle() }
  },
  // A tin of plasters, and one that couldn't wait.
  plaster() {
    const [tin, red, skin, pad] = [toon(0xffffff, { rim: 0.8 }), toon(0xff4d6d, { rim: 0.5 }), toon(0xffc49b, { rim: 0.4 }), toon(0xfff1e0)]
    const strip = (at, turn) => group(mesh(new THREE.CapsuleGeometry(0.026, 0.09, 6, 14).scale(1, 1, 0.22), skin, at, turn), mesh(box(0.036, 0.036, 0.006, 0.004), pad, [at[0], at[1], at[2] + 0.005], turn))
    return {
      body: group(
        mesh(box(0.22, 0.15, 0.08, 0.018), tin, [0, 0.076, 0]), mesh(box(0.226, 0.03, 0.086, 0.01), red, [0, 0.142, 0]),
        mesh(box(0.075, 0.022, 0.006, 0.004), red, [0, 0.07, 0.04]), mesh(box(0.022, 0.075, 0.006, 0.004), red, [0, 0.07, 0.04]),
        strip([-0.05, 0.2, 0], [0, 0, 0.3]), strip([0.015, 0.205, -0.01], [0, 0, -0.1]), strip([0.07, 0.195, 0.004], [0, 0, -0.42]),
      ),
      high: 0.1, radius: 0.17, tall: 0.27, onPoke: (world) => world.sound.crinkle(),
    }
  },
  'whoopee cushion'() {
    const rubber = toon(0xff6f9f, { rim: 0.8 })
    const look = eyes(0.05, 0xff6f9f, [[-0.06, 0.13, 0.05, -0.5], [0.06, 0.13, 0.05, -0.5]])
    const lips = mouth(0.03, [0, 0.085, 0.15], 0x5a1238, 1.8)
    const body = group(mesh(lumpy(ball(0.19, 1, 0.42, 1), 0.006, 12), rubber, [0, 0.075, 0]), mesh(box(0.09, 0.02, 0.13, 0.009), rubber, [0, 0.07, 0.23]), mesh(box(0.14, 0.018, 0.04, 0.008), rubber, [0, 0.07, 0.3]), ...look, moving(lips))
    return {
      body, look, say: [lips], high: 0.1, radius: 0.26, tall: 0.3, bounce: 90,
      onPoke(world, at) {
        world.sound.toot()
        world.particles.dust(V(at.x, at.y, at.z + 0.3), V(0, 0.3, 1.4), 7)
      },
    }
  },
  // He never moves. Not while you're looking.
  'garden gnome'() {
    const [red, blue, beard, skin] = [toon(0xe8324f, { rim: 0.6 }), toon(0x2f7fe6, { rim: 0.6 }), toon(0xffffff, { rim: 0.4, grain: 0.4 }), toon(0xffc49a, { rim: 0.5 })]
    const look = eyes(0.042, 0xffc49a, [[-0.045, 0.47, 0.1], [0.045, 0.47, 0.1]], { sleepy: 0.3 })
    const lips = mouth(0.024, [0, 0.37, 0.152])
    const turning = moving(group(
      mesh(tube(0.1, 0.17, 0.3, 24), blue, [0, 0.2, 0]), mesh(new THREE.TorusGeometry(0.145, 0.022, 8, 26).rotateX(Math.PI / 2), toon(0x2b1745), [0, 0.18, 0]), mesh(box(0.05, 0.045, 0.02, 0.008), toon(0xffc21a, { rim: 0.8 }), [0, 0.18, 0.16]),
      ...[-0.08, 0.08].map((x) => mesh(ball(0.07, 0.9, 0.7, 1.4), toon(0x5a3a28), [x, 0.04, 0.05])), ...[-1, 1].map((side) => mesh(new THREE.CapsuleGeometry(0.035, 0.13, 6, 12), blue, [side * 0.15, 0.25, 0.04], [-0.5, 0, side * 0.5])),
      mesh(ball(0.115), skin, [0, 0.46, 0]), mesh(ball(0.035, 1, 0.9, 1), toon(0xff9d7a, { rim: 0.6 }), [0, 0.435, 0.12]),
      mesh(lumpy(new THREE.ConeGeometry(0.115, 0.24, 20), 0.014, 16), beard, [0, 0.31, 0.085], [Math.PI + 0.22, 0, 0]), mesh(lumpy(new THREE.ConeGeometry(0.135, 0.38, 24), 0.008, 9), red, [0, 0.72, -0.01], [-0.08, 0, 0.06]),
      // A tiny fishing rod. There is no pond.
      mesh(new THREE.CapsuleGeometry(0.009, 0.6, 4, 8), toon(COLORS.wood), [0.2, 0.42, 0.18], [0.5, 0, -0.2]), ...look, moving(lips),
    ))
    let facing = 0
    return {
      body: group(turning), look, say: [lips], high: 0.45, radius: 0.32, tall: 1.05,
      onPoke: (world) => (world.sound.boing(), world.sound.tick()),
      // seen: whether anybody is looking.
      onUpdate(dt, t, world, talking, at, turned) {
        const { x, z } = world.camera.position
        const away = V(at.x - x, 0, at.z - z)
        const seen = away.dot(world.gaze) > 0 && away.length() < 14
        if (!seen) facing = Math.atan2(-away.x, -away.z) - turned
        turning.rotation.y = facing
      },
    }
  },
  'lawn flamingo'() {
    const [pink, deep] = [toon(0xff7fb0, { rim: 0.7 }), toon(0xe0457f, { rim: 0.5 })]
    const look = eyes(0.045, 0xff7fb0, [[-0.05, 0, 0.03], [0.05, 0, 0.03]], { sleepy: 0.45 })
    const lips = mouth(0.024, [0, -0.12, 0.12])
    const head = part([0, 1.34, 0.2], mesh(ball(0.075), pink), mesh(bent([[0, -0.01, 0.05], [0, -0.03, 0.13], [0, -0.1, 0.16]], 0.026), toon(0xfff3d6), [0, 0, 0]), mesh(ball(0.028), toon(0x2b1745), [0, -0.11, 0.165]), ...look, moving(lips))
    const leg = (x) => part([x, 0.72, 0], mesh(tube(0.014, 0.014, 0.72, 8).translate(0, -0.36, 0), deep), mesh(ball(0.028), deep, [0, -0.36, 0]), mesh(box(0.08, 0.02, 0.12, 0.008), deep, [0, -0.71, 0.03]))
    const legs = [leg(-0.05), leg(0.05)]
    const body = group(
      mesh(ball(0.2, 0.8, 0.8, 1.25), pink, [0, 0.84, -0.04]), mesh(bent([[0, 0.9, 0.14], [0, 1.02, 0.28], [0, 1.18, 0.12], [0, 1.32, 0.17]], 0.034), pink), ...[-1, 1].map((side) => mesh(ball(0.14, 0.3, 0.6, 1.2), deep, [side * 0.15, 0.86, -0.08], [0.2, 0, 0])),
      ...[-0.05, 0.02, 0.07].map((x, i) => mesh(ball(0.07, 0.4, 0.5, 1.4), deep, [x, 0.9 + i * 0.02, -0.3], [0.5, 0, 0])), head, ...legs,
    )
    let standing = 0 // which leg
    const bend = [0, 1]
    return {
      body, look, say: [lips], high: 0.95, radius: 0.36, tall: 1.6,
      onPoke(world) {
        standing = 1 - standing
        world.sound.whoosh()
      },
      onUpdate(dt, t) {
        legs.forEach((each, i) => {
          bend[i] = ease(bend[i], i === standing ? 0 : 1, 7, dt)
          each.rotation.x = -bend[i] * 1.9
          each.scale.y = 1 - bend[i] * 0.45
        })
        body.rotation.z = Math.sin(t * 1.3) * 0.02 + (bend[0] - bend[1]) * 0.05
        head.rotation.y = Math.sin(t * 0.5) * 0.4
      },
    }
  },
  'magic plant'() {
    const [leaf, light] = [toon(0x3fae5a, { rim: 0.6 }), toon(0x8fd84a, { rim: 0.6 })]
    const look = eyes(0.05, 0x3fae5a, [[-0.06, 0, 0.09], [0.06, 0, 0.09]], { sleepy: 0.4 })
    const lips = mouth(0.03, [0, -0.085, 0.1])
    const cap = toon(0x2b1745, { rim: 0.4 })
    // She graduated.
    const head = part([0, 0.98, 0.02], mesh(lumpy(ball(0.13, 1, 1.05, 0.9), 0.008, 11), light), mesh(tube(0.09, 0.1, 0.05, 20), cap, [0, 0.13, 0]), mesh(box(0.27, 0.018, 0.27, 0.006), cap, [0, 0.162, 0], [0, 0.5, 0]), mesh(tube(0.006, 0.006, 0.12, 6), toon(0xffc21a), [0.13, 0.11, 0.05]), mesh(ball(0.016), toon(0xffc21a), [0.13, 0.05, 0.05]), ...look, moving(lips))
    const fronds = Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2 + 0.2
      const made = part([0, 0.36 + (i % 3) * 0.12, 0], mesh(bent([[0, 0, 0], [0, 0.12, 0.14], [0, 0.1, 0.3]], 0.012), leaf), mesh(ball(0.12, 0.55, 0.1, 1.1), i % 2 ? leaf : light, [0, 0.085, 0.33], [0.35, 0, 0]))
      made.rotation.y = a
      return made
    })
    const body = group(mesh(new THREE.LatheGeometry([[0, 0], [0.13, 0], [0.18, 0.24], [0.2, 0.25], [0.2, 0.3], [0.17, 0.3], [0.16, 0.26], [0, 0.26]].map(([x, y]) => new THREE.Vector2(x, y)), 30), toon(0xe0345f, { rim: 0.6 })), mesh(tube(0.16, 0.16, 0.02, 24), toon(0x5a3a28, { grain: 0.6 }), [0, 0.265, 0]), mesh(bent([[0, 0.26, 0], [0.04, 0.5, 0.01], [-0.03, 0.72, 0], [0, 0.92, 0.01]], 0.022), leaf), head, ...fronds)
    let party = 0
    return {
      body, look, say: [lips], high: 0.75, radius: 0.36, tall: 1.4,
      onPoke(world, at) {
        party = 1
        world.sound.swish()
        world.particles.stars(V(at.x, at.y + 0.3, at.z), 8, 0.3)
      },
      onUpdate(dt, t, world, talking) {
        party = Math.max(0, party - dt * 0.4)
        fronds.forEach((each, i) => (each.rotation.x = Math.sin(t * (1.1 + party * 7) + i * 1.7) * (0.05 + party * 0.3) - talking * 0.12))
        head.rotation.z = Math.sin(t * (0.9 + party * 7)) * (0.05 + party * 0.24)
      },
    }
  },
  toaster() {
    const chrome = toon(0xcfe6f2, { rim: 1 })
    const look = eyes(0.05, 0xcfe6f2, [[-0.075, 0.2, 0.115], [0.075, 0.2, 0.115]])
    const lips = mouth(0.032, [0, 0.11, 0.122])
    const slices = [-0.045, 0.045].map((z) => part([0, 0.16, z], mesh(box(0.2, 0.2, 0.032, 0.015, 0.004), toon(0xf0b765, { grain: 0.5 })), mesh(box(0.16, 0.16, 0.036, 0.015), toon(0xffdc9a, { grain: 0.4 }))))
    const lever = part([0.19, 0.2, 0], mesh(box(0.05, 0.03, 0.07, 0.012), toon(0xe0345f)))
    const body = group(mesh(box(0.34, 0.26, 0.24, 0.07), chrome, [0, 0.16, 0]), mesh(box(0.36, 0.05, 0.26, 0.02), toon(0xe0345f, { rim: 0.5 }), [0, 0.03, 0]), ...[-0.045, 0.045].map((z) => mesh(box(0.23, 0.012, 0.045, 0.004), toon(0x2b1745), [0, 0.288, z])), ...look, moving(lips), ...slices, lever)
    let popped = 0
    let speed = 0
    return {
      body, look, say: [lips], high: 0.18, radius: 0.27, tall: 0.6,
      onPoke(world, at) {
        speed = 3.4
        world.sound.bell()
        world.sound.boing()
        world.particles.dust(V(at.x, at.y + 0.2, at.z), V(0, 0.8, 0), 5)
      },
      onUpdate(dt, t) {
        speed -= dt * 9.5
        popped += speed * dt
        if (popped <= 0) [popped, speed] = [0, speed < -1 ? -speed * 0.25 : 0]
        slices.forEach((each, i) => {
          each.position.y = 0.17 + popped * (i ? 0.85 : 1)
          each.rotation.x = popped * (i ? 5 : -6)
        })
        lever.position.y = 0.12 + Math.min(0.1, popped)
      },
    }
  },
  'bubble lamp'() {
    const gold = toon(0xffc21a, { rim: 0.9 })
    const look = eyes(0.06, 0x8c5bd6, [[-0.07, 0.6, 0.13], [0.07, 0.6, 0.13]], { sleepy: 0.7 })
    const lips = mouth(0.032, [0, 0.47, 0.158])
    const glow = new THREE.MeshBasicMaterial({ color: 0xff9ad0 })
    const goo = Array.from({ length: 7 }, (_, i) => moving(mesh(ball(0.05 + (i % 3) * 0.016), glow, [0, 0.4, 0], [0, 0, 0], flat)))
    const glass = moving(mesh(new THREE.LatheGeometry([[0.13, 0], [0.165, 0.18], [0.14, 0.45], [0.085, 0.66]].map(([x, y]) => new THREE.Vector2(x, y)), 30), new THREE.MeshBasicMaterial({ color: 0x9a6bff, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide }), [0, 0.26, 0], [0, 0, 0], flat))
    const body = group(mesh(tube(0.13, 0.18, 0.24, 28), gold, [0, 0.13, 0]), mesh(tube(0.18, 0.18, 0.03, 28), gold, [0, 0.015, 0]), mesh(new THREE.ConeGeometry(0.095, 0.2, 26), gold, [0, 1.02, 0]), ...goo, glass, ...look, moving(lips))
    let stirred = 0
    return {
      body, look, say: [lips], high: 0.55, radius: 0.32, tall: 1.25, bounce: 60,
      onPoke(world, at) {
        stirred = 1
        world.sound.bloop()
        world.particles.bubbles(V(at.x, at.y + 0.5, at.z), 10, 0.4)
      },
      onUpdate(dt, t) {
        stirred = Math.max(0, stirred - dt * 0.25)
        goo.forEach((each, i) => {
          const rise = 0.5 + 0.5 * Math.sin(t * (0.22 + i * 0.045 + stirred * 1.2) + i * 2.1)
          each.position.set(Math.sin(i * 2.4 + t * 0.2) * 0.045, 0.32 + rise * 0.5, Math.cos(i * 2.4) * 0.045)
          each.scale.set(1, 1 + Math.sin(t * 0.9 + i) * 0.25, 1)
        })
      },
    }
  },
  // Hangs from the ceiling, so 0 is a bit below her. The ceiling is up to whoever puts her up.
  'mirror ball'() {
    const look = eyes(0.062, 0xff5f93, [[-0.075, 0.27, 0.19], [0.075, 0.27, 0.19]])
    const lips = mouth(0.036, [0, 0.16, 0.215])
    const tiles = new Heap(190, box(0.046, 0.046, 0.012, 0.004, 0, 1), toon(0xffffff, { rim: 1.2, grain: 0 }))
    const roll = dice(5)
    for (let i = 0; i < 190; i++) {
      const y = 1 - (2 * (i + 0.5)) / 190
      const a = i * 2.39996
      const r = Math.sqrt(1 - y * y)
      tiles.put(i, Math.cos(a) * r * 0.215, y * 0.215, Math.sin(a) * r * 0.215, 1, [-Math.asin(y), Math.atan2(Math.cos(a), Math.sin(a)), 0])
      tiles.tint(i, [0xffffff, 0xd8f6ff, 0xffd8ec, 0xfff4c4, 0xcfe6f2][Math.floor(roll(0, 5))])
    }
    const spin = part([0, 0.24, 0], mesh(ball(0.21), toon(0x9fb6cc, { rim: 0.8 })), tiles)
    spin.children[1].rotation.order = 'YXZ'
    const body = group(spin, mesh(tube(0.05, 0.06, 0.05, 16), toon(0xffc21a, { rim: 0.8 }), [0, 0.475, 0]), ...look, moving(lips))
    let party = 0
    return {
      body, look, say: [lips], high: 0.24, radius: 0.34, tall: 0.6,
      get party() { return party },
      stop: () => (party = 0),
      onPoke(world, at) {
        party = Math.min(16, party + 9)
        world.sound.fanfare()
        world.particles.stars(at, 18, 0.7)
      },
      onUpdate(dt, t, world) {
        party = Math.max(0, party - dt)
        spin.rotation.y += dt * (0.35 + Math.min(1, party) * 2.6)
      },
    }
  },
  trampoline() {
    const cloth = moving(mesh(tube(0.78, 0.78, 0.024, 40), toon(0x2b1745, { rim: 0.5 }), [0, 0.3, 0]))
    const look = eyes(0.085, 0x37b6ff, [[-0.12, 0.33, 1.0], [0.12, 0.33, 1.0]])
    const lips = mouth(0.045, [0, 0.2, 1.05])
    const body = group(
      mesh(new THREE.TorusGeometry(0.92, 0.095, 14, 48).rotateX(Math.PI / 2).scale(1, 0.62, 1), toon(0x37b6ff, { rim: 0.6 }), [0, 0.3, 0]),
      ...Array.from({ length: 8 }, (_, i) => mesh(tube(0.03, 0.03, 0.3, 10), toon(COLORS.chrome, { rim: 0.7 }), [Math.cos(i * 0.785 + 0.39) * 0.9, 0.14, Math.sin(i * 0.785 + 0.39) * 0.9])),
      ...[0, 1, 2, 3, 4].map((i) => mesh(box(0.2, 0.012, 0.2, 0.004), toon(0xffd21f), [Math.cos((i / 5) * 6.283) * 0.42, 0.316, Math.sin((i / 5) * 6.283) * 0.42], [0, i, 0])),
      ...look, moving(lips), cloth,
    )
    let sag = 0
    let speed = 0
    return {
      body, look, say: [lips], high: 0.35, radius: 0.75, tall: 0.75,
      press: () => (speed = -3.4),
      onPoke: (world) => ((speed = -2), world.sound.boing()),
      onUpdate(dt) {
        speed += (-sag * 190 - speed * 6) * Math.min(dt, 0.03)
        sag = clamp(sag + speed * dt, -0.2, 0.2)
        cloth.position.y = 0.302 + sag
      },
    }
  },
}
export const createGood = (id) => {
  const made = MADE[id]()
  melt(made.body)
  return made
}

// What a mirror ball does to a room: spots that wander over its walls, floor and ceiling. bounds: { minX, maxX, minZ, maxZ, low, high }.
export function createDisco({ minX, maxX, minZ, maxZ, low, high }, from) {
  const many = 54
  const round = painting(64, 64, (g) => {
    const soft = g.createRadialGradient(32, 32, 6, 32, 32, 30)
    soft.addColorStop(0, 'rgba(255, 255, 255, 1)')
    soft.addColorStop(0.7, 'rgba(255, 255, 255, .75)')
    soft.addColorStop(1, 'rgba(255, 255, 255, 0)')
    g.fillStyle = soft
    g.fillRect(0, 0, 64, 64)
  })
  const light = new THREE.MeshBasicMaterial({ map: round, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
  const spots = new Heap(many, new THREE.PlaneGeometry(0.34, 0.34), light, flat)
  for (let i = 0; i < many; i++) spots.tint(i, [0xff7fc0, 0x7fd9ff, 0xffe27a, 0xa8ff9a, 0xc9a2ff][i % 5])
  spots.visible = false
  let turned = 0
  return {
    root: spots,
    // strength: 0 to 1.
    update(dt, strength, calm) {
      light.opacity = ease(light.opacity, strength * 0.55, 5, dt)
      spots.visible = light.opacity > 0.01
      if (!spots.visible) return
      turned += dt * (calm ? 0.12 : 0.5)
      for (let i = 0; i < many; i++) {
        const up = 1 - (2 * (i + 0.5)) / many
        const around = i * 2.39996 + turned * (i % 2 ? 1 : -0.7)
        const flatness = Math.sqrt(1 - up * up)
        const [dx, dy, dz] = [Math.cos(around) * flatness, up, Math.sin(around) * flatness]
        // How far that way until there's something to shine on.
        const until = [dx > 0 ? (maxX - from.x) / dx : (minX - from.x) / dx, dy > 0 ? (high - from.y) / dy : (low - from.y) / dy, dz > 0 ? (maxZ - from.z) / dz : (minZ - from.z) / dz]
        const far = Math.min(...until) - 0.02
        const side = until.indexOf(Math.min(...until))
        spots.put(i, from.x + dx * far, from.y + dy * far, from.z + dz * far, 0.7 + (i % 3) * 0.3, side === 0 ? [0, dx > 0 ? -Math.PI / 2 : Math.PI / 2, 0] : side === 1 ? [dy > 0 ? Math.PI / 2 : -Math.PI / 2, 0, 0] : [0, dz > 0 ? Math.PI : 0, 0])
      }
    },
  }
}
