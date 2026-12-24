// What becomes of Clean when only one side likes him: a halo and wings, horns and a tail, or a bit of everything. In the mirror all of it, and on his gloves for everyday.
import * as THREE from 'three'
import { COLORS, box, ease, group, lumpy, mesh, smooth, toon } from './look.js'
import { moving } from './melt.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const plain = { cast: false, receive: false }
const GOLD = 0xffcf3f
const HORN = 0x7b3fc4

// What he looks like now, on the way to what he's becoming. path(): { side, much }, see friendship.js.
export function createLean(path) {
  const now = { holy: 0, weird: 0 }
  const goal = () => {
    const { side, much } = path()
    return { holy: side === 'weirdo' ? 0 : much, weird: side === 'holy' ? 0 : much }
  }
  return {
    now,
    jump: () => Object.assign(now, goal()),
    update(dt) {
      const { holy, weird } = goal()
      now.holy = ease(now.holy, holy, 1.1, dt)
      now.weird = ease(now.weird, weird, 1.1, dt)
    },
  }
}

const bright = (color) => new THREE.Color(color)
const RUBBER = { plain: bright(COLORS.glove), holy: bright(0xfff1b0), weird: bright(0x8b5be0) }
const SHADE = { plain: bright(COLORS.gloveDark), holy: bright(0xffc21f), weird: bright(0x3c1a63) }
const SKIN = { plain: bright(COLORS.soap), holy: bright(0xd6f8ff), weird: bright(0x9cc7f0) }
// He can pick another soap, for when there's more than one of him.
export const pickSoap = (color) => void SKIN.plain.setHex(color)
// Both at once stays yellow, with a cuff of each.
function dye(material, { plain: own, holy, weird }, now) {
  const [h, w] = [Math.max(0, now.holy - now.weird), Math.max(0, now.weird - now.holy)]
  material.color.copy(own).lerp(holy, h * 0.85)
  if (w <= 0) return
  // Around the color wheel, by pink. Straight across looks like somebody's real hands.
  const [a, b] = [own.getHSL({}), weird.getHSL({})]
  const way = ((b.h - a.h + 1.5) % 1) - 0.5
  const k = w * 0.95
  material.color.setHSL((a.h + way * k + 1) % 1, a.s + (b.s - a.s) * k, a.l + (b.l - a.l) * k)
}
export const dyeSkin = (material, now) => dye(material, SKIN, now)

// parts: from glove(). Gold on one, spikes on the other, or one of each.
export function dressGlove({ hand, rubber, shade }, side) {
  const gold = toon(GOLD, { rim: 1, grain: 0.05 })
  const dark = toon(HORN, { rim: 0.7, grain: 0.1 })
  const ring = mesh(new THREE.TorusGeometry(0.093, 0.0085, 8, 30), gold, [0, 0, 0.135], [0, 0, 0], plain)
  const charm = group(mesh(new THREE.OctahedronGeometry(0.018).scale(1, 1.5, 0.6), gold, [0, -0.024, 0], [0, 0, 0], plain))
  charm.position.set(side * -0.05, -0.078, 0.135)
  const spikes = group(...Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 + 0.3
    return mesh(new THREE.ConeGeometry(0.014, 0.046, 8).translate(0, 0.023, 0), dark, [Math.cos(a) * 0.074, Math.sin(a) * 0.074, 0.16], [0, 0, a - Math.PI / 2], plain)
  }))
  const holy = moving(group(ring, charm))
  const weird = moving(group(spikes))
  hand.add(holy, weird)
  return {
    showAll: () => (holy.visible = weird.visible = true),
    update(now, t, calm) {
      dye(rubber, RUBBER, now)
      dye(shade, SHADE, now)
      // One hand each, once he's halfway.
      const both = now.holy > 0.02 && now.weird > 0.02
      const [h, w] = [both && side > 0 ? 0 : now.holy, both && side < 0 ? 0 : now.weird]
      holy.visible = h > 0.03
      weird.visible = w > 0.03
      ring.scale.setScalar(0.94 + 0.12 * smooth(0, 0.5, h))
      ring.rotation.set(calm ? 0 : Math.sin(t * 1.7) * 0.1, calm ? 0 : Math.cos(t * 1.7) * 0.1, 0)
      charm.rotation.z = calm ? 0 : Math.sin(t * 2.6 + side) * 0.4
      weird.scale.set(1, 1, 1)
      spikes.children.forEach((spike) => spike.scale.setScalar(0.35 + 0.65 * smooth(0, 0.6, w)))
    },
  }
}

// kid: from createCleanKid(). Everything other people can see.
export function createAura(kid) {
  const gold = new THREE.MeshBasicMaterial({ color: 0xffe07a })
  const down = toon(0xffffff, { rim: 0.9, grain: 0.25 })
  const dark = toon(HORN, { rim: 0.8, grain: 0.3 })
  const tip = toon(0xff7ad0, { rim: 0.8, grain: 0.3 })
  const halo = moving(group(mesh(new THREE.TorusGeometry(0.215, 0.028, 12, 48).rotateX(Math.PI / 2), gold, [0, 0, 0], [0, 0, 0], plain)))
  // Feathers from a duster, tied on with great care.
  const wings = [-1, 1].map((side) => {
    const wing = moving(group(...Array.from({ length: 5 }, (_, i) => mesh(lumpy(new THREE.SphereGeometry(0.1, 14, 10).scale(1.95 - i * 0.24, 0.72, 0.36).translate(0.17 - i * 0.02, 0, 0), 0.008, 18), down, [0, 0.08 - i * 0.05, -i * 0.012], [0, 0, 0.72 - i * 0.29]))))
    wing.position.set(side * 0.2, 0.36, -0.2)
    wing.scale.x = side
    return wing
  })
  const horns = [-1, 1].map((side) => {
    const horn = moving(group(
      mesh(lumpy(new THREE.ConeGeometry(0.066, 0.25, 16).translate(0, 0.125, 0), 0.006, 18), dark),
      ...[0.07, 0.115, 0.16].map((y) => mesh(new THREE.TorusGeometry(0.063 - y * 0.25, 0.011, 7, 20).rotateX(Math.PI / 2), tip, [0, y, 0], [0, 0, 0], plain)),
    ))
    horn.position.set(side * 0.2, 0.62, 0.07)
    horn.rotation.z = side * -0.5
    return horn
  })
  // A tail with a bottle brush on the end. He's still a cleaner.
  const LINKS = 9
  const links = Array.from({ length: LINKS }, () => moving(group(mesh(new THREE.SphereGeometry(0.036, 12, 9), dark))))
  const brush = moving(group(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.2, 8).translate(0, 0.1, 0), dark), ...Array.from({ length: 5 }, (_, i) => mesh(lumpy(new THREE.SphereGeometry(0.056 - Math.abs(i - 1.6) * 0.009, 12, 8).scale(1, 0.42, 1), 0.009, 60), tip, [0, 0.04 + i * 0.036, 0]))))
  const tail = moving(group(...links, brush))
  const tongue = moving(group(mesh(box(0.05, 0.05, 0.018, 0.009), toon(0xff5f93, { rim: 0.4 }), [0.028, -0.034, 0.012], [0.25, 0, 0], plain)))
  kid.body.add(halo, ...wings, ...horns, tail)
  kid.mouth.add(tongue)
  const cuffs = kid.arms.map((arm) => dressGlove(arm, arm.side))
  const spot = V()
  const ahead = V()

  return {
    // now: from createLean().
    update(now, t, calm) {
      const beat = calm ? 0 : t
      const { holy, weird } = now
      const both = holy > 0.02 && weird > 0.02
      cuffs.forEach((cuff) => cuff.update(now, t, calm))
      dye(kid.skin, SKIN, now)
      const [h1, h2, h3] = [smooth(0.01, 0.2, holy), smooth(0.32, 0.6, holy), smooth(0.75, 1, holy)]
      const [w1, w2, w3] = [smooth(0.01, 0.2, weird), smooth(0.32, 0.6, weird), smooth(0.75, 1, weird)]
      halo.visible = h1 > 0.02
      halo.scale.setScalar(Math.max(0.01, h1 * (0.8 + 0.3 * h2)))
      // With nothing to hang on, it hovers. With a horn around, it hangs.
      if (both) {
        halo.position.set(0.31, 0.8, 0.09)
        halo.rotation.set(0.75, 0, -0.5 + Math.sin(beat * 2.3) * 0.1)
      } else {
        halo.position.set(0, 1.04 + 0.04 * h3 + Math.sin(beat * 1.9) * 0.016, -0.02)
        halo.rotation.set(0.72 + Math.sin(beat * 1.3) * 0.06, 0, Math.cos(beat * 1.6) * 0.08)
      }
      gold.color.setHSL(0.128, 1, 0.68 + h3 * 0.12 + Math.sin(beat * 3) * 0.03)
      wings.forEach((wing, i) => {
        const side = i ? 1 : -1
        const show = both ? (i ? 0 : h2) : h2
        wing.visible = show > 0.02
        const flap = Math.sin(beat * (2.2 + h3 * 5)) * (0.12 + h3 * 0.16)
        wing.scale.set(side * Math.max(0.01, show * (0.85 + h3 * 0.45)), Math.max(0.01, show * (0.9 + h3 * 0.4)), Math.max(0.01, show))
        wing.rotation.set(0, side * (0.12 + flap), side * flap * 0.8)
      })
      horns.forEach((horn, i) => {
        const show = both && !i ? 0 : w1
        horn.visible = show > 0.02
        horn.scale.setScalar(Math.max(0.01, show * (0.8 + 0.35 * w2 + 0.2 * w3)))
      })
      tail.visible = w2 > 0.02
      tongue.visible = w3 > 0.02 && !both && kid.open < 0.2 && Math.sin(beat * 0.7) > 0.1
      if (tail.visible) {
        const long = 0.42 * w2
        const place = (k, out) => {
          const wag = Math.sin(beat * 3.4 - k * 2.1) * 0.13 * k * (1 + w3 * 0.6)
          return out.set(0.1 + (wag + 1.42 * k) * long, 0.12 + (k * k * 0.95 - k * 0.55) * long, -0.27 - Math.sin(k * 2.6) * 0.3 * long)
        }
        links.forEach((link, i) => {
          place(i / (LINKS - 1), link.position)
          link.scale.setScalar((1.25 - i * 0.06) * w2)
        })
        place(1, spot)
        place(1.08, ahead).sub(spot).normalize()
        brush.position.copy(spot)
        brush.quaternion.setFromUnitVectors(V(0, 1, 0), ahead)
        brush.scale.setScalar(1.15 * w2)
      }
    },
  }
}
