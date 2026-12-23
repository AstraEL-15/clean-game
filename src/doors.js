// Doors that open by themselves for anyone, and anything, that comes flying. Each has a face on both sides.
import * as THREE from 'three'
import { COLORS, Spring, box, clamp, group, mesh, toon } from './look.js'
import { eyes, mouth } from './folks.js'
import { melt } from './melt.js'
import { sign } from './sterile.js'

const NOTICES = 1.4 // meters
const WIDE_OPEN = 1.72 // radians
const GARAGE_NOTICES = 2.6

// house: where they are. looks: { id: { who, paint, panel, says: [front, back] } }. front is the side with the lower x or z.
// style: { frame, top, knob, gloves, gap }: what's around them, and how much daylight there is between the two.
export function createDoors(house, looks, { frame: around = 0xffffff, top = COLORS.pink, knob = 0xffc21a, gloves = true, gap = 0.05 } = {}) {
  const root = group()
  const gold = toon(knob, { rim: 0.8 })
  const rubber = toon(top, { rim: 0.6 })
  const white = toon(around, { rim: 0.4 })
  const doors = house.doors.filter(({ arch }) => !arch).map(({ id, between, x, z, across, width, height, floor, rolls }) => {
    const { who, paint, panel, says } = looks[id]
    const slab = group(mesh(box(width - gap, height - gap, 0.07, gloves ? 0.034 : 0.012, 0.004), toon(paint, { rim: 0.4 }), [width / 2, height / 2, 0]))
    const look = []
    const say = []
    for (const side of [-1, 1]) {
      const face = group(
        mesh(box(width * 0.68, 0.6, 0.04, 0.018, 0.004), toon(panel, { rim: 0.3 }), [0, 0.52, 0.03]),
        mesh(new THREE.PlaneGeometry(0.66, 0.26), toon(0xffffff, { rim: 0, map: sign(512, 202, '#ffffff', '#2b1745', says[side < 0 ? 0 : 1]) }), [0, 1.85, 0.043], [0, 0, side * 0.03], { cast: false }),
        mesh(new THREE.SphereGeometry(0.05, 18, 14), gold, [width / 2 - 0.12, 1, 0.085]),
        // A knob in a glove. You can't be too careful.
        ...(gloves ? [-0.5, 0, 0.5] : []).map((lean) => mesh(new THREE.CapsuleGeometry(0.016, 0.045, 4, 10), rubber, [width / 2 - 0.12 + Math.sin(lean) * 0.062, 1 + Math.cos(lean) * 0.062, 0.095], [0, 0, -lean])),
      )
      const pair = eyes(0.1, paint, [[-0.15, 1.5, 0.03], [0.15, 1.5, 0.03]])
      const lips = mouth(0.055, [0, 1.27, 0.035])
      face.add(...pair, lips)
      face.position.x = width / 2
      face.rotation.y = side < 0 ? Math.PI : 0
      if (side < 0) face.children[2].position.x = 0.12 - width / 2 // both knobs belong on the same edge
      if (side < 0 && gloves) face.children.slice(3, 6).forEach((finger, i) => (finger.position.x = 0.12 - width / 2 + Math.sin((i - 1) * 0.5) * 0.062))
      look.push(...pair)
      say.push(lips)
      slab.add(face)
    }
    slab.position.x = -width / 2
    const frame = group(
      slab,
      ...[-1, 1].map((side) => mesh(box(0.1, height + 0.1, 0.34, 0.035, 0.004), white, [side * (width / 2 + 0.03), height / 2 + 0.05, 0])),
      mesh(box(width + 0.22, 0.12, 0.36, 0.045, 0.005), rubber, [0, height + 0.05, 0]),
      mesh(box(width, 0.02, 0.24, 0.009), white, [0, 0.004, 0]),
    )
    frame.position.set(x, floor, z)
    if (across === 'x') frame.rotation.y = Math.PI / 2
    root.add(frame)

    const swing = new Spring(0, 95, 9)
    const middle = new THREE.Vector3(x, floor + 1.2, z)
    const center = new THREE.Vector3()
    const shut = new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x, floor + height / 2, z), across === 'x' ? new THREE.Vector3(0.1, height, width) : new THREE.Vector3(width, height, 0.1))
    return {
      id, between, frame, slab, look, say, swing, middle, shut, height, rolls, notices: rolls ? GARAGE_NOTICES : NOTICES,
      side: 1, // which way it swings now
      away: (at) => (at.y > floor - 0.5 && at.y < floor + 2.8 ? Math.hypot(at.x - x, at.z - z) : Infinity),
      from: (at) => (across === 'x' ? at.x - x : at.z - z),
      pokeable: {
        who, radius: 0.45,
        get center() { return slab.localToWorld(center.set(width / 2, 1.25, 0)) },
        react(world) {
          swing.speed += 4
          look.forEach((eye) => eye.kick(5 - Math.random() * 10, 7))
          world.sound.creak()
        },
      },
    }
  })

  melt(root)

  return {
    root,
    // A door only needs drawing if one of its rooms does.
    show: (rooms) => doors.forEach(({ between, frame }) => (frame.visible = between.some((room) => rooms.includes(room)))),
    pokeables: doors.map((door) => door.pokeable),
    // The ones you can see past.
    open: () => doors.filter((door) => Math.abs(door.swing.value) > 0.02 || door.swing.target).map((door) => door.id),
    // The ones you can't, as boxes.
    shut: () => doors.filter((door) => Math.abs(door.swing.value) < 0.5).map((door) => door.shut),
    // The part of it that swings, for hanging things on.
    leaf: (id) => doors.find((door) => door.id === id).slab,
    // Where a door is, for pointing at it.
    spot: (id) => doors.find((door) => door.id === id).middle,
    // body: where Clean is. flying: things in the air. residents: whoever lives here and is on the move. outdoors: whether that's out, or back in. The front door doesn't bother otherwise.
    update(dt, world, { body, flying, residents, speaker, open }) {
      for (const door of doors) {
        const { swing, slab, look, say, away, from } = door
        const comer = away(body) < door.notices ? body : flying.find((thing) => away(thing) < 1) ?? residents.find((one) => (one.outdoors || !door.between.includes('outside')) && away(one) < 1.25)
        // It swings away from whoever is coming, and stays that way until it's shut again.
        if (comer && !swing.target && Math.abs(swing.value) < 0.25) door.side = from(comer) < 0 ? 1 : -1
        const wanted = comer ? WIDE_OPEN * door.side : 0
        if (wanted !== swing.target) {
          swing.target = wanted
          if (away(body) < 7) world.sound.swing(Boolean(wanted)) // any further and it's somebody else's business
        }
        const turned = clamp(swing.update(dt), -2, 2)
        if (door.rolls) {
          // Rolls up into the top of its frame, face and all.
          slab.scale.y = clamp(1 - (Math.abs(turned) / WIDE_OPEN) * 0.95, 0.05, 1.02)
          slab.position.y = door.height * (1 - slab.scale.y)
        } else slab.rotation.y = -turned
        const talking = speaker === door.pokeable.who ? open : 0
        say.forEach((lips) => (lips.scale.y = 0.28 + talking * 0.95))
        look.forEach((eye) => eye.update(dt, world.lookAt))
      }
    },
  }
}
