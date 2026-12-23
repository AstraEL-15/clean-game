// What goes wrong inside Mr. Floorunder's house, up close. By the name of the patch. See flounderproblems.js.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { lumpy } from './look.js'

const each = (colors) => ({ hue }) => colors[hue % colors.length]
const star = () => {
  const shape = new THREE.Shape()
  for (let i = 0; i <= 30; i++) {
    const a = (i / 30) * 6.283
    const r = 0.036 * (0.6 + 0.4 * Math.cos(a * 5))
    shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)
  }
  return new THREE.ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }).rotateX(-Math.PI / 2)
}
const noodle = () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.06, 0], [-0.03, 0.02], [0, -0.012], [0.03, 0.016], [0.06, -0.006]].map(([x, z]) => new THREE.Vector3(x, 0.011, z))), 16, 0.009, 6)

export const TROUBLE = {
  ink: () => ({ giggle: 300 }),
  flakes: () => ({
    bits: {
      flake: [lumpy(new THREE.CircleGeometry(0.028, 7).scale(1, 0.8, 1).rotateX(-Math.PI / 2).translate(0, 0.006, 0), 0.005, 60), 120, each([0xff8c4a, 0xffc93f, 0xe0603c, 0x9fd05a, 0xffe0a8])],
      pellet: [new THREE.SphereGeometry(0.0125, 10, 8).translate(0, 0.008, 0), 260, each([0x9a5a30, 0xb8703a, 0x7f4522])],
      shrimp: [new THREE.TorusGeometry(0.02, 0.008, 7, 14, 4).rotateX(Math.PI / 2).translate(0, 0.008, 0), 44, each([0xff9d8a, 0xffb8a0])],
    },
  }),
  sand: () => ({
    bits: {
      grain: [new THREE.IcosahedronGeometry(0.015, 0).translate(0, 0.006, 0), 130, each([0xffdc9a, 0xf2c274, 0xfff0cc])],
      shell: [new THREE.SphereGeometry(0.034, 14, 8, 0, 6.3, 0, 1.6).scale(1, 0.6, 1.25), 34, each([0xffc9d8, 0xfff3d6, 0xffb48a, 0xd8c0ff])],
      star: [star(), 34, each([0xff8c5a, 0xffc93f, 0xff6f8f])],
      sock: [mergeGeometries([new THREE.CapsuleGeometry(0.02, 0.055, 4, 10).rotateX(Math.PI / 2).scale(1, 0.6, 1), new THREE.CapsuleGeometry(0.019, 0.03, 4, 10).rotateZ(Math.PI / 2).scale(1, 0.6, 1).translate(0.02, 0, 0.033)]).translate(0, 0.01, 0), 34, each([0x4f9df0, 0xff5f93, 0x37c8a8])],
    },
  }),
  notes: () => ({ giggle: 520 }),
  soup: () => ({
    bits: {
      noodle: [noodle(), 64, each([0xffeab0, 0xffdf90])],
      pea: [new THREE.SphereGeometry(0.018, 12, 9).translate(0, 0.012, 0), 64, each([0x7ed04a, 0x64b838])],
      carrot: [new THREE.CylinderGeometry(0.026, 0.026, 0.013, 14).translate(0, 0.007, 0), 34, each([0xff8c33, 0xff7a1a])],
      bean: [new THREE.CapsuleGeometry(0.013, 0.022, 4, 9).rotateZ(Math.PI / 2).translate(0, 0.012, 0), 34, each([0xc9443a, 0xa83428])],
    },
  }),
  splash: () => ({ giggle: 260 }),
  froth: () => ({ giggle: 560 }),
  meadow: () => ({
    bits: {
      frond: [new THREE.ConeGeometry(0.022, 0.2, 5).scale(1, 1, 0.4).translate(0, 0.09, 0), 60, each([0x58c04c, 0x35a05a, 0x7ed957])],
      bloom: [mergeGeometries([new THREE.SphereGeometry(0.03, 10, 8).scale(1, 0.7, 1).translate(0, 0.1, 0), new THREE.CylinderGeometry(0.006, 0.006, 0.1, 5).translate(0, 0.05, 0)]), 30, each([0xff9dc8, 0xffe14d, 0xffffff])],
    },
  }),
}
