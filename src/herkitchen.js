// Ms. Germaphobe's kitchen, where nothing has ever been cooked. Everybody in it has dreams.
import * as THREE from 'three'
import { COLORS, Spring, box, clamp, group, lumpy, mesh, painting, toon } from './look.js'
import { createHousehold, eyes, mouth } from './folks.js'
import { BURNADETTE, CRUMBELINA, FRIDGET, HER_HOUSE, JAROLD, KITCHEN, QUARANTINE, SINCLAIR } from './herhouse.js'
import { bananaSkin } from './snacks.js'
import { cappedLamp, framed, plastic, sign } from './sterile.js'
import { porthole, repeat, shell, sunbeam, tiles, townView } from './walls.js'

const { minX, maxX, minZ, maxZ, counter } = KITCHEN
const { height } = HER_HOUSE
export const WINDOW = new THREE.Vector3(maxX, 1.74, 7.5)

export function createHerKitchen(root, sun) {
  const home = createHousehold(root)
  const updates = []
  const add = (...things) => (root.add(...things), things[0])
  const white = toon(0xffffff, { rim: 0.4 })
  const gold = toon(0xffc21a, { rim: 0.8 })
  const chrome = toon(COLORS.chrome, { rim: 0.8 })
  const steel = toon(0x9fb4c9, { rim: 0.7 })
  const sheet = plastic()

  add(shell(KITCHEN, height, {
    house: HER_HOUSE, thin: ['north'], windows: { east: [{ at: WINDOW.z, up: WINDOW.y }] },
    wall: tiles(['#ffdf6b', '#ffe993'], '#fff8dc'), floor: tiles(['#ffffff', '#ff9d5c'], '#ffd9b8'), tile: 2, ceiling: 0xfffbe8, rail: 0xff8c33, post: 0xffe9a8,
  }))
  add(porthole([maxX, WINDOW.y, WINDOW.z], -Math.PI / 2, townView(), 0xff8c33))
  const daylight = sunbeam({ from: WINDOW, toward: sun, length: 3.4 })
  add(...daylight.parts)
  updates.push((dt, t) => daylight.update(t))
  const { lamp, sway } = cappedLamp(0xff8c33, 0.42)
  lamp.position.set(0.7, height, 7.3)
  add(lamp)
  updates.push((dt, t) => sway(t))

  // --- The counter, wrapped for her protection. Or its own ---
  {
    const cupboard = toon(0x37b8c4, { rim: 0.4 })
    const panel = toon(0x57d3d6, { rim: 0.4 })
    const top = toon(0xfffaf0, { rim: 0.5 })
    const back = { from: 1.02, z: 9.05 }
    const side = { x: 2.35, from: 6.7 }
    add(
      mesh(box(maxX - back.from, counter - 0.1, maxZ - back.z - 0.06, 0.03, 0.003), cupboard, [(back.from + maxX) / 2, (counter - 0.1) / 2 + 0.04, (back.z + maxZ) / 2 + 0.03]),
      mesh(box(maxX - side.x - 0.06, counter - 0.1, back.z - side.from, 0.03, 0.003), cupboard, [(side.x + maxX) / 2 + 0.03, (counter - 0.1) / 2 + 0.04, (side.from + back.z) / 2]),
      mesh(box(maxX - back.from, 0.07, maxZ - back.z + 0.03, 0.03, 0.003), top, [(back.from + maxX) / 2, counter - 0.035, (back.z + maxZ) / 2 - 0.015]),
      mesh(box(maxX - side.x + 0.03, 0.07, back.z - side.from + 0.04, 0.03, 0.003), top, [(side.x + maxX) / 2 - 0.015, counter - 0.035, (side.from + back.z) / 2 - 0.02]),
      // Cupboard doors, each with its own tiny padlock.
      ...[1.36, 2.0].flatMap((x) => [
        mesh(box(0.56, 0.62, 0.03, 0.05, 0.004), panel, [x, 0.46, back.z + 0.012]),
        mesh(box(0.07, 0.06, 0.03, 0.014), gold, [x + 0.2, 0.62, back.z - 0.02]),
        mesh(new THREE.TorusGeometry(0.021, 0.006, 6, 14, Math.PI), chrome, [x + 0.2, 0.65, back.z - 0.02]),
      ]),
      ...[7.02, 7.98, 8.6].flatMap((z) => [
        mesh(box(0.03, 0.62, 0.54, 0.05, 0.004), panel, [side.x + 0.045, 0.46, z]),
        mesh(box(0.03, 0.06, 0.07, 0.014), gold, [side.x + 0.012, 0.62, z + 0.2]),
        mesh(new THREE.TorusGeometry(0.021, 0.006, 6, 14, Math.PI), chrome, [side.x + 0.012, 0.65, z + 0.2], [0, Math.PI / 2, 0]),
      ]),
    )
  }

  // --- Things on the walls ---
  const hang = (texture, w, h, [x, y, z], turn, tilt, edge) => {
    const picture = add(framed(texture, w, h, edge))
    picture.position.set(x, y, z)
    picture.rotation.set(0, turn, tilt)
  }
  hang(sign(560, 330, '#ffffff', '#e0345f', [['NO COOKING', 82], ['IN THE KITCHEN', 66]]), 0.76, 0.448, [minX + 0.04, 1.9, 7.35], Math.PI / 2, 0.03, 0x37b8c4)
  hang(sign(420, 420, '#37b8c4', '#ffffff', [['SPOONS', 84], ['COUNTED:', 62], ['12', 104]]), 0.4, 0.4, [minX + 0.04, 1.86, 8.32], Math.PI / 2, -0.04, 0xffffff)
  // Twelve spoons, each in its own bag, each with its own hook.
  {
    const bag = mesh(box(0.085, 0.27, 0.03, 0.014), sheet, [0, -0.15, 0], [0, 0, 0], { cast: false, receive: false })
    const rail = mesh(box(0.04, 0.05, 1.14, 0.018), white, [minX + 0.03, 1.52, 6.18])
    add(rail)
    const handle = new THREE.CapsuleGeometry(0.009, 0.14, 4, 8)
    const bowl = new THREE.SphereGeometry(0.03, 16, 10).scale(1, 1.3, 0.35)
    const count = 12
    const [handles, bowls] = [handle, bowl].map((geometry) => {
      const many = new THREE.InstancedMesh(geometry, chrome, count)
      many.castShadow = true
      return add(many)
    })
    const bags = add(new THREE.InstancedMesh(bag.geometry, sheet, count))
    const place = new THREE.Object3D()
    const settle = (t) => {
      for (let i = 0; i < count; i++) {
        const lean = Math.sin(t * 1.2 + i * 0.6) * 0.05
        const put = (many, down) => {
          place.position.set(minX + 0.07, 1.5 - Math.cos(lean) * down, 5.7 + i * 0.088 + Math.sin(lean) * down)
          place.rotation.set(-lean, Math.PI / 2, 0, 'XYZ')
          place.updateMatrix()
          many.setMatrixAt(i, place.matrix)
        }
        put(handles, 0.1)
        put(bowls, 0.21)
        put(bags, 0.15)
      }
      for (const many of [handles, bowls, bags]) many.instanceMatrix.needsUpdate = true
    }
    settle(0)
    updates.push((dt, t, world) => world.calm || settle(t))
  }
  // Jars of things in order of size, over the counter.
  {
    const shelf = add(group(mesh(box(1.5, 0.055, 0.26, 0.024, 0.004), white, [0, 0, 0.13])))
    ;[[0xff5f93, 0.16, 'BEANS (3)'], [0xffd21f, 0.2, 'RICE (4,012)'], [0x8c5bd6, 0.24, 'RAISINS (EW)'], [0x7ed957, 0.28, 'PEAS (IN PAIRS)']].forEach(([color, tall, words], i) => {
      const jar = group(
        mesh(new THREE.CylinderGeometry(0.105, 0.105, tall, 26), toon(color, { rim: 0.6, grain: 0.7 }), [0, tall / 2, 0]),
        mesh(new THREE.CylinderGeometry(0.118, 0.118, tall + 0.05, 26, 1, true), sheet, [0, tall / 2 + 0.02, 0], [0, 0, 0], { cast: false, receive: false }),
        mesh(new THREE.CylinderGeometry(0.122, 0.122, 0.045, 26), gold, [0, tall + 0.06, 0]),
        mesh(new THREE.PlaneGeometry(0.17, 0.07), toon(0xffffff, { rim: 0, map: sign(384, 158, '#ffffff', '#2b1745', [[words, 50]]) }), [0, tall * 0.45, 0.121], [0, 0, 0], { cast: false }),
      )
      jar.position.set(-0.54 + i * 0.36, 0.028, 0.13)
      jar.rotation.y = Math.sin(i * 4) * 0.12
      shelf.add(jar)
    })
    shelf.position.set(1.95, 1.72, maxZ)
    shelf.rotation.y = Math.PI
  }

  // --- Fridget, a fridge who isn't dressed ---
  {
    const mint = toon(0x9fe8f2, { rim: 0.6 })
    const dark = toon(0x4fb9cc, { rim: 0.4 })
    const ice = toon(0xf2fdff, { rim: 0.3 })
    const [W, H, D] = [0.82, 1.92, 0.66]
    const front = D / 2 - 0.05
    const lips = mouth(0.075, [0, 1.42, front + 0.075], 0x0b4a63)
    const look = eyes(0.115, 0x9fe8f2, [[-0.16, 1.66, front + 0.06], [0.16, 1.66, front + 0.06]])
    // Leftovers, bagged. The bags are in bags.
    const food = [[0xff5f93, -0.22, 0.36], [0x7ed957, 0.02, 0.34], [0xff8c33, 0.24, 0.37], [0xffd21f, -0.18, 0.81], [0x8c5bd6, 0.16, 0.79]].flatMap(([color, x, y], i) => {
      const lump = mesh(lumpy(new THREE.SphereGeometry(0.085, 18, 12), 0.012, 30), toon(color, { rim: 0.5 }), [x, y, 0.06])
      const bag = mesh(lumpy(box(0.23, 0.22, 0.18, 0.07), 0.012, 24), sheet, [x, y + 0.012, 0.06], [0, i, 0], { cast: false, receive: false })
      return [lump, bag]
    })
    const inside = group(...food, mesh(new THREE.SphereGeometry(0.04, 14, 10), new THREE.MeshBasicMaterial({ color: 0xfffbe0 }), [0, 1.14, 0.1], [0, 0, 0], { cast: false }))
    const magnets = [[0xff5f93, -0.2, 0.52], [0xffd21f, 0.18, 0.72], [0x7ed957, -0.06, 0.88], [0x8c5bd6, 0.24, 0.3]].map(([color, x, y], i) => mesh(i % 2 ? new THREE.CylinderGeometry(0.036, 0.036, 0.02, 18).rotateX(Math.PI / 2) : box(0.07, 0.07, 0.02, 0.009), toon(color, { rim: 0.6 }), [x + W / 2, y, 0.045], [0, 0, i]))
    const door = group(
      mesh(box(W - 0.02, 1.12, 0.09, 0.045, 0.004), mint, [W / 2, 0.58, 0]),
      mesh(box(0.05, 0.46, 0.06, 0.024), chrome, [W - 0.1, 0.78, 0.07]),
      ...magnets,
      mesh(new THREE.PlaneGeometry(0.3, 0.2), toon(0xffffff, { rim: 0, map: sign(384, 256, '#fff3a8', '#2b1745', [['BUY SOAP', 62], ['EAT SOAP?', 52]]) }), [W / 2 + 0.04, 0.52, 0.047], [0, 0, 0.08], { cast: false }),
    )
    door.position.set(-W / 2, 0.1, front)
    const fridge = group(
      mesh(box(0.08, H, D - 0.1, 0.035, 0.004), mint, [-W / 2 + 0.04, H / 2, -0.05]),
      mesh(box(0.08, H, D - 0.1, 0.035, 0.004), mint, [W / 2 - 0.04, H / 2, -0.05]),
      mesh(box(W, 0.1, D - 0.1, 0.045, 0.004), mint, [0, H - 0.05, -0.05]),
      mesh(box(W, 0.12, D - 0.1, 0.045, 0.004), dark, [0, 0.06, -0.05]),
      mesh(box(W - 0.06, H - 0.1, 0.05, 0.02), ice, [0, H / 2, -D / 2 + 0.05]),
      ...[0.25, 0.69, 1.24].map((y) => mesh(box(W - 0.1, 0.025, D - 0.2, 0.01), ice, [0, y, -0.04])),
      mesh(box(W - 0.02, 0.64, 0.09, 0.045, 0.004), mint, [0, 1.57, front]),
      mesh(box(0.05, 0.26, 0.06, 0.024), chrome, [W / 2 - 0.1, 1.42, front + 0.07]),
      // Earmuffs. She runs cold.
      ...[-1, 1].map((side) => mesh(lumpy(new THREE.SphereGeometry(0.1, 18, 14), 0.01, 50), toon(COLORS.pink, { rim: 0.8 }), [side * (W / 2 + 0.03), 1.68, 0.05])),
      mesh(new THREE.TorusGeometry(W / 2 + 0.03, 0.022, 8, 36, Math.PI).scale(1, 0.62, 1), toon(COLORS.pink), [0, 1.72, 0.05]),
      inside, door, ...look, lips,
    )
    fridge.position.set(KITCHEN.fridge.x, 0, KITCHEN.fridge.z)
    fridge.rotation.y = Math.PI
    const swing = new Spring(0, 60, 8)
    let open = 0
    home.fridge = (on) => (held = on) // for whoever lives here
    let held = false
    home.add({
      who: FRIDGET, body: fridge, look, say: [lips], bounce: 260, center: new THREE.Vector3(KITCHEN.fridge.x, 1.35, KITCHEN.fridge.z - 0.1), radius: 0.46,
      onPoke(world) {
        open = 1.9
        world.sound.fwump()
        world.particles.mist(new THREE.Vector3(KITCHEN.fridge.x, 0.9, KITCHEN.fridge.z - 0.2), new THREE.Vector3(KITCHEN.fridge.x, 0.3, KITCHEN.fridge.z - 0.9), 30)
      },
      onUpdate(dt, t, world) {
        const before = open
        open = Math.max(held ? 0.05 : 0, open - dt)
        if (before && !open) world.sound.thud(0.2)
        swing.target = held ? 2.05 : open ? 1.45 : 0 // out of the way of a bubble
        door.rotation.y = -clamp(swing.update(dt), 0, 2.2)
        inside.visible = Math.abs(door.rotation.y) > 0.01
        fridge.rotation.z = open && !world.calm ? Math.sin(t * 55) * 0.006 : 0 // brrr
      },
    })
  }

  // --- Burnadette, a stove with stage fright. The other way round: she never got a stage ---
  {
    const red = toon(0xff5a4d, { rim: 0.5 })
    const cream = toon(0xfff3d6, { rim: 0.4 })
    const black = toon(0x3a2a52, { rim: 0.5 })
    const [W, D] = [0.72, 0.64]
    const front = D / 2
    const hot = new THREE.MeshBasicMaterial({ color: 0x6b5684 })
    const [cold, warm] = [new THREE.Color(0x6b5684), new THREE.Color(0xff5a2e)]
    const coils = [[-0.17, -0.12], [0.17, -0.12], [-0.17, 0.14], [0.17, 0.14]].flatMap(([x, z]) => [0.05, 0.095].map((r) => mesh(new THREE.TorusGeometry(r, 0.012, 8, 26).rotateX(Math.PI / 2), hot, [x, 0.945, z], [0, 0, 0], { cast: false })))
    const knobs = [-0.24, -0.08, 0.08, 0.24].map((x) => {
      const knob = group(mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.04, 20).rotateX(Math.PI / 2), cream), mesh(box(0.012, 0.05, 0.02, 0.005), red, [0, 0.006, 0.022]))
      knob.position.set(x, 0.835, front + 0.03)
      return knob
    })
    const look = eyes(0.105, 0xff5a4d, [[-0.14, 1.13, -D / 2 + 0.11], [0.14, 1.13, -D / 2 + 0.11]])
    // The oven is her mouth, and it's full of soap.
    const lips = mouth(0.12, [0, 0.47, front + 0.02], 0x5a0f1e, 1.9)
    const soaps = [-0.14, 0, 0.14].map((x, i) => mesh(box(0.11, 0.07, 0.05, 0.028, 0.004), toon([0xff9ec4, 0x8fe3cf, 0xffe27a][i], { rim: 0.6 }), [x, 0.25, front + 0.045], [0, 0, (i - 1) * 0.12]))
    // A pan. Still in its wrapping.
    const pan = group(
      mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.055, 28), black, [0, 0.03, 0]),
      mesh(new THREE.CapsuleGeometry(0.016, 0.2, 4, 10).rotateX(Math.PI / 2), black, [0, 0.045, 0.24]),
      mesh(lumpy(box(0.32, 0.11, 0.6, 0.05), 0.008, 20), sheet, [0, 0.05, 0.1], [0, 0, 0], { cast: false, receive: false }),
    )
    pan.position.set(-0.17, 0.955, 0.1)
    pan.rotation.y = -0.5
    const stove = group(
      mesh(box(W, 0.9, D, 0.05, 0.005), red, [0, 0.47, 0]),
      mesh(box(W + 0.02, 0.04, D + 0.02, 0.018), cream, [0, 0.925, 0]),
      mesh(box(W, 0.36, 0.08, 0.05, 0.005), red, [0, 1.1, -D / 2 + 0.05]),
      mesh(box(W - 0.1, 0.46, 0.04, 0.05, 0.004), cream, [0, 0.46, front]),
      mesh(box(W - 0.2, 0.045, 0.05, 0.02), chrome, [0, 0.74, front + 0.035]),
      ...soaps, ...coils, ...knobs, pan, ...look, lips,
    )
    stove.position.set(KITCHEN.stove.x, 0, KITCHEN.stove.z)
    stove.rotation.y = Math.PI
    // The hood has never met any smoke.
    const hood = group(
      mesh(new THREE.CylinderGeometry(0.2, 0.52, 0.34, 4, 1).rotateY(Math.PI / 4), chrome, [0, 0, 0]),
      mesh(box(0.28, 0.72, 0.28, 0.05), chrome, [0, 0.5, 0]),
      mesh(new THREE.PlaneGeometry(0.52, 0.12), toon(0xffffff, { rim: 0, map: sign(620, 146, '#ffd21f', '#2b1745', [['NEVER USED!', 92]]) }), [0, -0.02, 0.345], [-0.62, 0, -0.03], { cast: false }),
    )
    hood.position.set(KITCHEN.stove.x, 2.07, maxZ - 0.38)
    hood.rotation.y = Math.PI
    add(hood)
    let passion = 0
    let heated = 0 // while something really is cooking
    home.heat = (amount) => (heated = amount)
    home.add({
      who: BURNADETTE, body: stove, look, say: [lips], center: new THREE.Vector3(KITCHEN.stove.x, 0.95, KITCHEN.stove.z - 0.1), radius: 0.42,
      onPoke(world) {
        passion = 1
        world.sound.steam()
        world.sound.rattle()
      },
      onUpdate(dt, t, world, talking) {
        passion = Math.max(heated, passion - dt * 0.45)
        hot.color.lerpColors(cold, warm, passion)
        knobs.forEach((knob, i) => (knob.rotation.z = passion * passion * 7 * (i % 2 ? 1 : -1)))
        pan.position.y = 0.955 + (world.calm ? 0 : Math.abs(Math.sin(t * 21)) * 0.035 * passion)
        soaps.forEach((soap, i) => (soap.position.y = 0.25 + talking * 0.02 * Math.sin(t * 24 + i * 2)))
      },
    })
  }

  // --- Sinclair, a sink ---
  {
    const { x, z } = KITCHEN.sink
    const water = new THREE.MeshBasicMaterial({ color: 0x7fdcff, transparent: true, opacity: 0.75, depthWrite: false })
    const arch = new THREE.CatmullRomCurve3([[0, 0, 0], [0, 0.2, 0], [0, 0.34, 0.05], [0, 0.36, 0.14], [0, 0.29, 0.2]].map((p) => new THREE.Vector3(...p)))
    const stream = mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.3, 12).translate(0, -0.15, 0), water, [0, 0.28, 0.02], [0, 0, 0], { cast: false, receive: false })
    const look = eyes(0.07, COLORS.chrome, [[-0.075, 0.3, -0.11], [0.075, 0.3, -0.11]])
    const lips = mouth(0.03, [0, 0.19, -0.135], 0x35506b)
    const taps = [-1, 1].map((side) => {
      const tap = group(
        mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.08, 16), chrome, [0, 0.04, 0]),
        mesh(new THREE.SphereGeometry(0.036, 16, 12), toon(side < 0 ? 0xff4f5e : 0x37b6ff, { rim: 0.6 }), [0, 0.1, 0]),
        ...[0, Math.PI / 2].map((turn) => mesh(new THREE.CapsuleGeometry(0.014, 0.1, 4, 8).rotateZ(Math.PI / 2), chrome, [0, 0.1, 0], [0, turn, 0])),
      )
      tap.position.set(side * 0.2, 0, -0.18)
      return tap
    })
    const sink = group(
      mesh(box(0.6, 0.05, 0.42, 0.024), chrome, [0, 0.008, 0.02]),
      mesh(box(0.5, 0.02, 0.32, 0.009), toon(0x4a5f78, { rim: 0.2 }), [0, 0.028, 0.03], [0, 0, 0], { cast: false }),
      mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 20), steel, [0, 0.036, 0.04]),
      mesh(new THREE.TubeGeometry(arch, 24, 0.034, 14).translate(0, 0, -0.18), chrome),
      ...taps, ...look, lips, stream,
      // One plate. It's clean. It's always been clean.
      mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.018, 28), white, [0.42, 0.12, 0], [0, 0, 1.25]),
      mesh(box(0.1, 0.03, 0.24, 0.012), toon(0xff8c33), [0.42, 0.018, 0]),
    )
    sink.position.set(x, counter, z)
    sink.rotation.y = -Math.PI / 2
    let running = 0
    home.add({
      who: SINCLAIR, body: sink, look, say: [lips], bounce: 240, center: new THREE.Vector3(x, counter + 0.24, z), radius: 0.36,
      onPoke(world) {
        running = 1.3
        world.sound.trickle(1.2)
      },
      onUpdate(dt, t, world) {
        running = Math.max(0, running - dt)
        stream.visible = running > 0
        stream.scale.set(1 + 0.12 * Math.sin(t * 40), 1, 1)
        taps.forEach((tap, i) => (tap.rotation.y += ((running ? (i ? 2.4 : -2.4) : 0) - tap.rotation.y) * (1 - Math.exp(-9 * dt))))
        if (running && Math.random() < dt * 16) world.particles.bubbles(new THREE.Vector3(x - 0.04, counter + 0.05, z), 1, 0.4)
      },
    })
  }

  // --- Crumbelina, a toaster who pops for no reason ---
  {
    const { x, z } = KITCHEN.toaster
    const shell = toon(0xff9ec4, { rim: 0.8 })
    const look = eyes(0.062, 0xff9ec4, [[-0.075, 0.2, 0.105], [0.075, 0.2, 0.105]])
    const lips = mouth(0.028, [0, 0.1, 0.115], 0x7a1240)
    const lever = mesh(box(0.03, 0.03, 0.05, 0.012), gold, [0.2, 0.18, 0.02])
    const toaster = group(
      mesh(box(0.38, 0.25, 0.22, 0.09, 0.004), shell, [0, 0.14, 0]),
      ...[-0.045, 0.045].map((back) => mesh(box(0.27, 0.012, 0.035, 0.005), toon(0x5a2340), [0, 0.263, back])),
      mesh(box(0.4, 0.035, 0.24, 0.016), chrome, [0, 0.025, 0]),
      lever, ...look, lips,
    )
    toaster.position.set(x, counter, z)
    toaster.rotation.y = Math.PI + 0.2
    let up = 0
    let speed = 0
    home.add({
      who: CRUMBELINA, body: toaster, look, say: [lips], bounce: 320, center: new THREE.Vector3(x, counter + 0.16, z), radius: 0.27,
      onPoke(world) {
        speed = 2.1
        world.sound.boing()
        world.sound.pop()
        world.particles.dust(new THREE.Vector3(x, counter + 0.3, z), new THREE.Vector3(0, 1.2, 0), 5)
      },
      onUpdate(dt, t, world) {
        if (speed || up) {
          speed -= 9 * dt
          up += speed * dt
          if (up <= 0) {
            up = 0
            speed = speed < -0.8 ? -speed * 0.35 : 0
            world.sound.thud(0.08)
          }
        }
        toaster.position.y = counter + (world.calm ? up * 0.3 : up)
        toaster.rotation.z = world.calm ? 0 : Math.sin(up * 9) * 0.25
        lever.position.y = 0.18 - Math.min(0.09, up * 0.4)
      },
    })
  }

  // --- Jarold, who has nothing to hide ---
  {
    const { x, z } = KITCHEN.jar
    const clay = toon(0x8fe3cf, { rim: 0.6 })
    const lid = group(
      mesh(new THREE.SphereGeometry(0.135, 26, 10, 0, 6.3, 0, 1.57).scale(1, 0.45, 1), clay),
      mesh(new THREE.CylinderGeometry(0.142, 0.142, 0.022, 28), gold, [0, 0.004, 0]),
      mesh(new THREE.SphereGeometry(0.032, 16, 12), gold, [0, 0.082, 0]),
    )
    const look = eyes(0.062, 0x8fe3cf, [[-0.07, 0.24, 0.13], [0.07, 0.24, 0.13]])
    const lips = mouth(0.026, [0, 0.165, 0.158], 0x0d4a4c)
    const jar = group(
      mesh(lumpy(new THREE.SphereGeometry(0.17, 30, 20).scale(1, 0.95, 1), 0.004), clay, [0, 0.155, 0]),
      mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.06, 28), clay, [0, 0.29, 0]),
      mesh(new THREE.PlaneGeometry(0.27, 0.1), toon(0xffffff, { rim: 0, map: sign(560, 208, '#ffffff', '#e0345f', [['DEFINITELY', 66], ['NOT MONEY', 66]]) }), [0, 0.078, 0.172], [0.2, 0, -0.04], { cast: false }),
      lid, ...look, lips,
    )
    jar.position.set(x, counter, z)
    jar.rotation.y = -Math.PI / 2 - 0.35
    const pop = new Spring(0, 90, 7)
    let open = 0
    let nervous = false
    home.add({
      who: JAROLD, body: jar, look, say: [lips], bounce: 260, center: new THREE.Vector3(x, counter + 0.18, z), radius: 0.26,
      onPoke: (world) => world.sound.rattle(),
      hides: {
        id: 'in the cookie jar', words: 'look in the jar anyway', center: new THREE.Vector3(...HER_HOUSE.nooks['in the cookie jar']), radius: 0.3,
        from: new THREE.Vector3(x - 0.06, counter + 0.4, z), open: () => (open = 1.7), restless: (on) => (nervous = on),
      },
      onUpdate(dt, t, world) {
        open = Math.max(0, open - dt)
        pop.target = open ? 1 : 0
        const up = clamp(pop.update(dt), 0, 1.3)
        // Sweating. Rattling. Not suspicious at all.
        const shake = nervous && !world.calm ? Math.max(0, Math.sin(t * 1.3) - 0.8) * 5 * Math.abs(Math.sin(t * 34)) : 0
        lid.position.set(up * 0.1, 0.325 + up * 0.16 + shake * 0.012, 0)
        lid.rotation.z = -up * 0.9 + shake * 0.05
      },
    })
  }

  // --- The Bananos. It's been forty minutes ---
  {
    const { x, z, top } = KITCHEN.table
    const cloth = painting(256, 256, (g) => {
      g.fillStyle = '#ffffff'
      g.fillRect(0, 0, 256, 256)
      g.fillStyle = 'rgba(255, 95, 147, .55)'
      for (let i = 0; i < 4; i++) {
        g.fillRect(i * 64, 0, 32, 256)
        g.fillRect(0, i * 64, 256, 32)
      }
    })
    cloth.wrapS = cloth.wrapT = THREE.RepeatWrapping
    const checks = toon(0xffffff, { map: repeat(cloth, 2, 2), rim: 0.2 })
    const drape = lumpy(new THREE.CylinderGeometry(0.505, 0.545, 0.17, 44, 2, true), 0.009, 16)
    add(
      mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 44), checks, [x, top - 0.025, z]),
      mesh(drape, toon(0xffffff, { map: repeat(cloth, 6, 0.7), side: THREE.DoubleSide, rim: 0.2 }), [x, top - 0.09, z]),
      mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.68, 18), white, [x, 0.36, z]),
      mesh(lumpy(new THREE.CylinderGeometry(0.2, 0.27, 0.05, 28), 0.004), white, [x, 0.028, z]),
    )
    const yellow = toon(0xffd93b, { rim: 0.5 })
    const skin = bananaSkin()
    const mask = toon(0xbfeaf5, { rim: 0.4 })
    const look = []
    const say = []
    const bunch = [-1, 0, 1].map((i) => {
      const pair = eyes(0.034, 0xe0a91f, [[-0.0, 0.2, 0.046], [0.062, 0.2, 0.046]])
      const cover = mesh(box(0.1, 0.055, 0.05, 0.022), mask, [0.036, 0.145, 0.035])
      look.push(...pair)
      say.push(cover)
      const banana = group(mesh(skin, yellow), mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.045, 10), toon(0x7a4a1e), [0.022, 0.32, 0], [0, 0, 0.7]), ...pair, cover)
      banana.position.set(i * 0.115 - 0.03, 0.03, Math.abs(i) * -0.05 + 0.03)
      banana.rotation.y = i * 0.3
      return banana
    })
    const dome = group(
      ...bunch,
      mesh(new THREE.CylinderGeometry(0.265, 0.285, 0.03, 40), gold, [0, 0.015, 0]),
      mesh(new THREE.SphereGeometry(0.25, 36, 18, 0, 6.3, 0, 1.57).scale(1, 0.75, 1), sheet, [0, 0.24, 0], [0, 0, 0], { cast: false, receive: false }),
      mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.21, 36, 1, true), sheet, [0, 0.135, 0], [0, 0, 0], { cast: false, receive: false }),
      mesh(new THREE.SphereGeometry(0.03, 16, 12), gold, [0, 0.445, 0]),
      mesh(new THREE.PlaneGeometry(0.26, 0.075), toon(0xffffff, { rim: 0, map: sign(512, 148, '#ffd21f', '#2b1745', [['QUARANTINE', 78]]) }), [0, 0.035, 0.31], [-0.5, 0, 0], { cast: false }),
    )
    dome.position.set(x, top, z)
    dome.rotation.y = 0.75 // toward the door, where the visitors are
    let panic = 0
    home.missing = (on) => {
      panic = 1
      bunch[1].visible = !on
    }
    home.add({
      who: QUARANTINE, body: dome, look, bounce: 240, center: new THREE.Vector3(x, top + 0.2, z), radius: 0.32,
      onPoke(world) {
        panic = 1
        world.sound.eek()
        world.sound.rattle()
      },
      onUpdate(dt, t, world, talking) {
        panic = Math.max(0, panic - dt * 0.5)
        bunch.forEach((banana, i) => {
          const hop = world.calm ? 0 : Math.abs(Math.sin(t * 9 + i * 1.1)) * 0.05 * panic + Math.max(0, Math.sin(t * 13 + i * 2.1)) * 0.025 * talking
          banana.position.y = 0.03 + hop
          banana.rotation.z = world.calm ? 0 : Math.sin(t * 1.4 + i * 2) * 0.05
          say[i].scale.y = 1 + (Math.floor(t * 3) % 3 === i ? talking * 0.6 : 0)
        })
      },
    })
  }

  add(mesh(box(0.8, 0.03, 0.5, 0.014, 0.004), toon(0xff8c33, { rim: 0.4 }), [1.25, 0.012, minZ + 0.36]))

  return {
    ...home,
    update(dt, t, world) {
      home.update(dt, t, world)
      updates.forEach((update) => update(dt, t, world))
    },
  }
}
