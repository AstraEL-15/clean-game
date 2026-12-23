// A casting call: lines up the people in the story for a photo. Import this from the console on localhost.
import * as THREE from 'three'
import * as cast from '../src/cast.js'

const T = window.testing
export function lineup({ who, from = [0, 1, 4.6], to = [0, 0.7, 0], wide = 34, act = () => {}, seconds = 1.5 } = {}) {
  T.renderer.setAnimationLoop(null)
  for (const id of ['menu', 'story', 'trip']) if (document.getElementById(id)) document.getElementById(id).hidden = true
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x8fd8f2)
  scene.add(new THREE.HemisphereLight(0xf4fbff, 0xffc48a, 2.1))
  const sun = new THREE.DirectionalLight(0xffe2b0, 3.4)
  sun.position.set(3, 6, 5)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 })
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.02
  scene.add(sun)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color: 0x9adf7a }))
  floor.receiveShadow = true
  scene.add(floor)
  const camera = new THREE.PerspectiveCamera(wide, innerWidth / innerHeight, 0.05, 60)
  camera.position.set(...from)
  camera.lookAt(...to)
  const people = who(cast)
  people.forEach(([person, x, z = 0, turn = 0]) => {
    const root = person.root ?? person
    root.position.x = x
    root.position.z = z
    root.rotation.y = turn
    scene.add(root)
    person.look?.copy(camera.position)
  })
  scene.updateMatrixWorld()
  for (let i = 0; i < seconds * 60; i++) {
    act(people.map(([person]) => person), i / 60)
    people.forEach(([person]) => person.update(1 / 60, i / 60))
  }
  T.renderer.render(scene, camera)
  return people.length
}
