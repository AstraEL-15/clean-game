// What goes wrong behind the four doors of the temple, up close. By the name of the patch. See septicproblems.js.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { lumpy } from './look.js'

const each = (colors) => ({ hue }) => colors[hue % colors.length]
const flat = (shape) => new THREE.ShapeGeometry(shape, 6).rotateX(-Math.PI / 2).translate(0, 0.008, 0)
function leaf() {
  const shape = new THREE.Shape()
  for (let i = 0; i <= 30; i++) {
    const a = (i / 30) * 6.283
    const r = 0.052 * (0.62 + 0.38 * Math.cos(a * 5))
    shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)
  }
  return new THREE.ExtrudeGeometry(shape, { depth: 0.004, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, 0.006, 0)
}
const puffed = () => lumpy(mergeGeometries([[0, 0.02, 0, 0.022], [0.018, 0.026, 0.008, 0.017], [-0.016, 0.024, 0.012, 0.018], [0.002, 0.034, -0.014, 0.016]].map(([x, y, z, r]) => new THREE.SphereGeometry(r, 9, 7).translate(x, y, z))), 0.004, 60)
function glasses() {
  const lens = new THREE.Shape()
  lens.moveTo(-0.05, -0.018)
  for (const [x, y] of [[-0.05, 0.018], [0.05, 0.018], [0.05, -0.018], [0.01, -0.018], [0, 0], [-0.01, -0.018]]) lens.lineTo(x, y)
  return flat(lens)
}

export const TROUBLE = {
  leaves: () => ({
    bits: {
      leaf: [leaf(), 116, each([0xf2683c, 0xffa13d, 0xe84f3a, 0xffcf4d, 0xc9683a])],
      petal: [new THREE.SphereGeometry(0.024, 9, 6).scale(1, 0.2, 0.66).translate(0, 0.008, 0), 60, each([0xffb8d2, 0xffd9e8])],
      twig: [new THREE.CapsuleGeometry(0.006, 0.13, 3, 6).rotateZ(Math.PI / 2).translate(0, 0.008, 0), 32, each([0x8a5636, 0x74462c])],
      acorn: [mergeGeometries([new THREE.SphereGeometry(0.02, 10, 8).scale(1, 1, 1.3).translate(0, 0.02, 0), new THREE.SphereGeometry(0.023, 10, 8).scale(1, 1, 0.55).translate(0, 0.02, 0.018)]), 30, each([0xc98a4a, 0xa96b34])],
    },
  }),
  moss: () => ({ giggle: 180, leans: 0.6 }),
  steam: () => ({ giggle: 620 }),
  fizz: () => ({ giggle: 480 }),
  popcorn: () => ({
    bits: {
      pop: [puffed(), 230, each([0xfffbe8, 0xfff0c2, 0xffffff, 0xffe8a0])],
      ticket: [new THREE.BoxGeometry(0.075, 0.004, 0.036).translate(0, 0.008, 0), 24, each([0xff7db0, 0x7fd6ff, 0xffd21f])],
      glasses: [glasses(), 18, each([0xff5f6f, 0x4f8bff])],
    },
  }),
  balcony: () => ({ leans: 0.9 }),
  rice: () => ({
    bits: {
      rice: [new THREE.CapsuleGeometry(0.008, 0.026, 3, 7).rotateZ(Math.PI / 2).translate(0, 0.009, 0), 300, each([0xffffff, 0xfffbe6, 0xfff2d0])],
      pea: [new THREE.SphereGeometry(0.018, 12, 9).translate(0, 0.014, 0), 34, each([0x7ed04a, 0x64b838])],
      carrot: [new THREE.CylinderGeometry(0.024, 0.024, 0.012, 14).translate(0, 0.008, 0), 24, each([0xff8c33, 0xff7a1a])],
    },
  }),
  tea: () => ({ giggle: 200 }),
}
