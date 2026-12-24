// What goes wrong up in the tree house, up close. By the name of the patch. See treeproblems.js.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { lumpy } from './look.js'

const each = (colors) => ({ hue }) => colors[hue % colors.length]
export const WOOL = [0xff6fa5, 0xfff0d2, 0x9a72e0, 0x62d3c2, 0xffcf4d]
const curl = () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => new THREE.Vector3((i - 4) * 0.022, 0.01 + Math.sin(i * 1.3) * 0.004, Math.sin(i * 1.55) * 0.026))), 18, 0.0065, 5)
// A small bat with a bite out of it.
export function bat(size = 1, bitten = false) {
  const shape = new THREE.Shape()
  const wing = [[0, 0.018], [0.012, 0.034], [0.022, 0.018], [0.05, 0.03], [0.072, 0.002], [0.05, 0.004], [0.036, -0.014], [0.02, -0.006], [0, -0.03]]
  const all = [...wing, ...wing.slice(1, -1).reverse().map(([x, y]) => [-x, y])]
  all.forEach(([x, y], i) => shape[i ? 'lineTo' : 'moveTo']((bitten && x > 0.04 ? 0.04 : x) * size, y * size))
  return new THREE.ExtrudeGeometry(shape, { depth: 0.01 * size, bevelSize: 0.003 * size, bevelThickness: 0.003 * size, bevelSegments: 1 }).rotateX(-Math.PI / 2).translate(0, 0.004, 0)
}
const sock = () => mergeGeometries([new THREE.CapsuleGeometry(0.014, 0.04, 3, 8).rotateX(Math.PI / 2).translate(0, 0.012, 0), new THREE.CapsuleGeometry(0.014, 0.026, 3, 8).rotateZ(Math.PI / 2).translate(0.016, 0.012, 0.026)])

export const TROUBLE = {
  fluff: () => ({
    bits: {
      puff: [lumpy(new THREE.SphereGeometry(0.034, 9, 7).scale(1, 0.75, 1).translate(0, 0.02, 0), 0.006, 60), 120, each(WOOL)],
      thread: [curl(), 90, each(WOOL)],
      button: [new THREE.CylinderGeometry(0.02, 0.02, 0.007, 14).translate(0, 0.008, 0), 34, each([0xff5f5f, 0x4f9df0, 0xffd21f, 0x57c465, 0xffffff])],
    },
  }),
  string: () => ({ giggle: 260 }),
  jam: () => ({ giggle: 200 }),
  tiles: () => ({ giggle: 420 }),
  nibbles: () => ({
    bits: {
      crumb: [new THREE.IcosahedronGeometry(0.012, 0).scale(1, 0.7, 1).translate(0, 0.007, 0), 190, each([0xc98a4a, 0xa8682e, 0xe0ab68])],
      bat: [bat(1, true), 34, each([0xb87a3e, 0xa8682e])],
      sock: [sock(), 16, each(WOOL)],
    },
  }),
  lace: () => ({ leans: 0.5 }),
  suds: () => ({ giggle: 320 }),
  bill: () => ({ giggle: 240 }),
}
