// What's in front of the crosshair, in a small room: a table, a wall with a door in it, and somebody behind that. Needs three.js, so it
// runs in a browser: node tests/robot/aim.mjs
import * as THREE from 'three'
import { createAim } from '../src/aim.js'

const checks = []
const test = (words, run) => checks.push({ words, run })
const same = (value, wanted, words = '') => { if (JSON.stringify(value) !== JSON.stringify(wanted)) throw new Error(`${words} ${JSON.stringify(value)} instead of ${JSON.stringify(wanted)}`) }
const assert = { ok: (value, words = '') => same(Boolean(value), true, words), equal: (value, wanted, words = '') => { if (value !== wanted) throw new Error(`${words} ${value} instead of ${wanted}`) }, deepEqual: same }
// Says what's wrong, if anything is.
export const check = () => checks.map(({ words, run }) => {
  try {
    run()
    return { words }
  } catch (error) {
    return { words, wrong: error.message }
  }
})

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const near = (value, wanted, words) => assert.ok(Math.abs(value - wanted) < 0.02, `${words ?? ''} ${value} instead of ${wanted}`)

// He stands in the middle with his eyes at 1.5 meters. North is -z. The wall is at z = -3, with a door in it from x = -0.5 to 0.5.
function room({ tool = 'rag', further = 0, shut = true, places = {}, people = [], others = [], solids = [], plan = {} } = {}) {
  const door = new THREE.Box3(V(-0.5, 0, -3.1), V(0.5, 2.2, -3))
  const wall = (minX, maxX) => ({ minX, maxX, minZ: -3.1, maxZ: -3, top: 3 })
  const home = {
    places, pokeables: people, colliders: [{ minX: -1, maxX: 1, minZ: 1, maxZ: 2 }], shut: () => (shut ? [door] : []),
    plan: { bounds: { minX: -5, maxX: 5, minZ: -6, maxZ: 5, height: 3 }, height: 3, basket: { x: 3, z: 0, radius: 0.4, rim: 0.7 }, solids, partitions: [wall(-5, -0.5), wall(0.5, 5)], ...plan },
  }
  const holds = { tool }
  const game = { camera: new THREE.PerspectiveCamera(), clean: { body: V(0, 0, 0), look: { yaw: 0, pitch: 0 } }, home: () => home, tool: () => holds.tool }
  game.camera.position.set(0, 1.5, 0)
  const aim = createAim(game, { further: () => further, others: () => others })
  aim.enter()
  return { aim, home, game, holds }
}
const looks = (x, y, z) => new THREE.Ray(V(0, 1.5, 0), V(x, y, z).normalize())
const north = looks(0, 0, -1)
// Something flat to clean that hangs at z, facing him. reach: as far as he may be from it.
const mess = (z, about = {}) => ({ mess: 'dust', aim: (ray, reach = 3) => (-z <= reach ? [0, 0] : null), toWorld: () => V(0, 1.5, z), ...about })
const someone = (z, about = {}) => ({ who: { name: 'Somebody' }, center: V(0, 1.4, z), radius: 0.4, ...about })

test('he sees as far as the wall, and through a door only while it is open', () => {
  near(room().aim.sight(looks(1, 0, -1)), 3 * Math.SQRT2)
  near(room().aim.sight(north), 3)
  assert.equal(room({ shut: false }).aim.sight(north), Infinity)
  const { aim } = room()
  assert.equal(aim.wallBetween(V(0, 1, 0), V(0, 1, -4)), true)
  assert.equal(aim.wallBetween(V(0, 1, 0), V(0, 1, -2)), false)
  assert.equal(aim.wallsTo(V(0, 1.5, -4)), 1)
  assert.equal(room({ shut: false }).aim.wallsTo(V(0, 1.5, -4)), 0)
})

test('he points at whatever is closest, and never at something behind a wall', () => {
  const { aim } = room({ places: { far: mess(-2.5), close: mess(-1.5) } })
  assert.equal(aim.lookedAt(north).id, 'close')
  near(aim.lookedAt(north).along, 1.5)
  const behind = { places: { hidden: mess(-3.5) }, tool: 'duster' }
  assert.equal(room(behind).aim.lookedAt(north, 9), null)
  assert.equal(room({ ...behind, shut: false }).aim.lookedAt(north, 9).id, 'hidden')
})

test('furniture hides a stain on the floor behind it, and water hides nothing', () => {
  const table = { minX: -1, maxX: 1, minZ: -1.2, maxZ: -1, top: 2 }
  const stain = { places: { stain: mess(-2, { patch: true }) } }
  assert.equal(room({ ...stain, solids: [table] }).aim.lookedAt(north), null)
  assert.equal(room({ ...stain, solids: [{ ...table, water: true }] }).aim.lookedAt(north).id, 'stain')
  assert.equal(room({ places: { shelf: mess(-2) }, solids: [table] }).aim.lookedAt(north).id, 'shelf', 'only patches are that shy')
})

test('how far he gets depends on what he holds, and on his spare arm', () => {
  const dust = { places: { dust: mess(-2.8) } }
  assert.equal(room(dust).aim.lookedAt(north), null, 'a rag is only as long as his arm')
  assert.equal(room({ ...dust, further: 0.5 }).aim.lookedAt(north).id, 'dust')
  assert.equal(room({ ...dust, tool: 'spray' }).aim.lookedAt(north).id, 'dust')
  assert.equal(room(dust).aim.lookedAt(north, 2.9).id, 'dust', 'or as far as somebody asks')
  const grime = { places: { grime: mess(-5, { mess: 'grime' }) }, shut: false }
  assert.equal(room(grime).aim.lookedAt(north), null)
  assert.equal(room({ ...grime, tool: 'washer' }).aim.lookedAt(north).id, 'grime')
})

test('somebody in front of the mess comes first, and somebody behind it does not', () => {
  const places = { desk: mess(-2) }
  const { aim, home } = room({ places, people: [someone(-1.5)] })
  const hit = aim.lookedAt(north)
  assert.equal(aim.someoneBefore(hit, north).thing, home.pokeables[0])
  home.pokeables[0].center.z = -2.5
  assert.equal(aim.someoneBefore(hit, north), null)
  assert.equal(aim.someoneBefore(null, north).thing, home.pokeables[0])
})

test('nobody gets poked through a wall, from too far away or after they left', () => {
  const pokes = (about) => room(about).aim.pokeTarget(north)?.thing.who.name
  assert.equal(pokes({ people: [someone(-2)] }), 'Somebody')
  assert.equal(pokes({ people: [someone(-2, { gone: true })] }), undefined)
  assert.equal(pokes({ people: [someone(-3.2)] }), undefined)
  assert.equal(pokes({ people: [someone(-3.2)], further: 0.5 }), 'Somebody', 'right up against the door')
  assert.equal(pokes({ people: [someone(-3.6)], further: 2 }), undefined)
  assert.equal(pokes({ people: [someone(-2)], others: [someone(-1, { who: { name: 'Smidge' } })] }), 'Smidge', 'whoever came along counts too')
})

test('what he throws lands in the basket, on the table or against the wall', () => {
  const { aim } = room({ solids: [{ minX: -4, maxX: -2, minZ: -1, maxZ: 1, top: 0.8 }], plan: { bed: { minX: -1, maxX: 1, minZ: 2, maxZ: 4, top: 0.5 } } })
  const basket = aim.landing(looks(3, -1, 0))
  assert.equal(basket.on, 'basket')
  assert.equal(aim.landing(looks(0, -1, 2.5)).on, 'bed')
  const table = aim.landing(looks(-3, -0.9, 0))
  assert.equal(table.on, null)
  assert.ok(table.at.x < -1.9 && table.at.y < 0.95)
  near(aim.landing(looks(0, 0, 1)).at.z, 5, 'the wall behind him')
  near(aim.landing(north).at.z, -3, 'a shut door')
})

test('he grabs the loose thing closest to the crosshair, if nobody has it', () => {
  const { aim } = room()
  const [sock, shirt] = [{ id: 'sock', x: 0.05, y: 1.5, z: -2, state: 'lying' }, { id: 'shirt', x: 0.2, y: 1.5, z: -2, state: 'lying' }]
  assert.equal(aim.thingBefore(north, [shirt, sock]).id, 'sock')
  assert.equal(aim.thingBefore(north, [{ ...sock, state: 'held' }, shirt]).id, 'shirt')
  assert.equal(aim.thingBefore(north, [{ ...sock, z: -3.5 }]), null, 'not through the door')
  assert.equal(aim.thingBefore(north, [sock], 1), null)
})

test('in a house, the walls around him are those of the room he is in', () => {
  const rooms = { attic: { minX: -2, maxX: 2, minZ: -2, maxZ: 2, floor: 3, tall: 2 } }
  assert.deepEqual(room().aim.roomBounds(), room().home.plan.bounds)
  const { floor, height } = room({ plan: { rooms, roomAt: () => 'attic' } }).aim.roomBounds()
  assert.deepEqual([floor, height], [3, 5])
})

test('he knows how much room there is right ahead of him', () => {
  const { aim, game } = room()
  assert.equal(aim.roomAhead(), 1)
  game.clean.look.yaw = Math.PI // the counter behind him starts at one meter
  game.clean.body.z = 0.5
  near(aim.roomAhead(), 0.55)
})

test('the water hits the wall, the floor, somebody or the mess, and knows which way that faces', () => {
  const { aim, home } = room({ tool: 'washer', places: { deck: mess(-2, { mess: 'grime', normal: () => V(0, 0, 1) }) } })
  const { water } = aim
  aim.hose(north, null, null)
  assert.ok(water.hits)
  near(water.to.z, -3)
  assert.deepEqual(water.normal.toArray(), [0, 0, 1])
  aim.hose(looks(0, -1, -1), null, null)
  near(water.to.y, 0)
  assert.deepEqual(water.normal.toArray(), [0, 1, 0])
  aim.hose(north, { id: 'deck', spot: [0, 0] }, null)
  near(water.to.z, -2)
  const wet = { thing: someone(-1), along: 1 }
  aim.hose(north, { id: 'deck', spot: [0, 0] }, wet)
  assert.equal(water.someone, wet)
  near(water.to.z, -0.92)
  home.shut = () => []
  aim.hose(looks(0, 0.2, -1), null, null)
  assert.equal(water.hits, false, 'out of the open door, it just stops somewhere')
})

test('a vacuum that has nothing to do rolls along the floor, and stops at the counter', () => {
  const { aim, game, holds } = room({ tool: 'vacuum' })
  const rests = () => aim.restingReach(new THREE.Ray(V(0, 1.5, 0), V(-Math.sin(game.clean.look.yaw), -0.6, -Math.cos(game.clean.look.yaw)).normalize()), null, false, false)
  assert.ok(rests().grounded)
  near(rests().at.y, 0.01)
  near(rests().at.z, -1.9)
  game.clean.look.yaw = Math.PI
  assert.ok(rests().at.z < 0.9)
  holds.tool = 'duster'
  assert.equal(rests().grounded, false)
  assert.ok(rests().at.y > 0.8, 'a duster waits in the air')
})
