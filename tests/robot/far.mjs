// The real game over real networks. One robot invites, robots on other computers join, everybody wipes, one leaves, the inviter ends it.
// node tests/robot/far.mjs host|guest <code> [name] [seconds to wait for each other] [how many guests]. Never prints an internet address.
import { launch, serve, sitDown } from './player.mjs'
const [role, code, name = role, patience = '150', guests = '3'] = process.argv.slice(2)
const start = Date.now()
const log = (...a) => console.log(`${name} ${((Date.now() - start) / 1000).toFixed(1)}s`, ...a)
const wait = (seconds) => new Promise((go) => setTimeout(go, seconds * 1000))
const { url } = await serve()
const browser = await launch()
const pockets = { version: 1, at: 'room', story: true, practice: 5, money: role === 'host' ? 20 : 7, told: [['first night', 0]], jobs: {} }
// How every try for a direct line went: what kinds of ways each side had, and how it ended. Kinds only, never an address.
const watch = () => {
  window.tries = []
  const Real = RTCPeerConnection
  window.RTCPeerConnection = class extends Real {
    constructor(...about) {
      super(...about)
      const one = { made: Math.round(performance.now() / 100) / 10, mine: {}, theirs: {}, went: [] }
      const add = (to, line = '') => { for (const [, kind] of line.matchAll(/ typ (\w+)/g)) to[kind] = (to[kind] ?? 0) + 1 }
      this.addEventListener('icecandidate', ({ candidate }) => add(one.mine, candidate?.candidate))
      this.addEventListener('iceconnectionstatechange', () => one.went.push(`${this.iceConnectionState}@${Math.round(performance.now() / 100) / 10}`))
      const later = this.addIceCandidate.bind(this)
      this.addIceCandidate = (candidate) => (add(one.theirs, candidate?.candidate), later(candidate))
      const told = this.setRemoteDescription.bind(this)
      this.setRemoteDescription = (what) => (tries.includes(one) || tries.push(one), (one.as = what?.type === 'offer' ? 'answers' : 'offers'), add(one.theirs, what?.sdp), told(what))
    }
  }
}
const me = await sitDown(browser, url, name, { save: { pockets }, wide: 320, tall: 200, before: watch })
const tries = async () => { for (const each of await me.do(() => window.tries)) log('try', JSON.stringify(each)) }
await me.do(() => { testing.renderer.render = () => {} }) // these computers have no graphics chip
log('ready')
const dirt = () => me.do(() => JSON.stringify(Object.fromEntries(Object.keys(testing.home.chores).map((id) => [id, Number(testing.session().cleanliness(id).toFixed(4))]))))
const wipe = (id, from, to) => me.do(([id, from, to]) => {
  const { width } = testing.places[id].size
  for (let y = from; y < to; y += 0.04) testing.session().stroke({ surface: id, tool: 'rag', from: [0.05, y], to: [width - 0.05, y], dt: 0.05 })
}, [id, from, to])
const moves = (seconds) => me.do(async (time) => {
  const seen = {}
  const until = performance.now() + time * 1000
  while (performance.now() < until) {
    for (const { id, pose } of testing.together.friends) if (pose && seen[id]?.last !== pose) seen[id] = { last: pose, count: (seen[id]?.count ?? 0) + 1 }
    await new Promise((go) => setTimeout(go, 8))
  }
  return Object.values(seen).map(({ count }) => Number((count / time).toFixed(1)))
}, seconds)
const walk = () => me.do(() => { const turn = () => { testing.clean.look.yaw += 0.03; setTimeout(turn, 30) }; turn() })

if (role === 'host') {
  await me.do((agreed) => testing.together.invite(agreed), code)
  await me.play()
  await walk()
  await me.until((many) => testing.together.friends.length >= many, Number(guests), Number(patience) * 1000).catch(() => {})
  const came = await me.do(() => testing.together.friends.length)
  log('friends who came in:', came)
  await tries()
  if (!came) process.exit(1)
  await wipe('desk', 0.05, 0.3)
  log('looks at the others, times a second:', JSON.stringify(await moves(5)))
  await wait(30)
  log('the dirt', await dirt())
  await wait(8)
  log('still here after one of them left:', await me.do(() => testing.together.friends.length))
  await me.do(() => testing.together.leave())
  await wait(3)
} else {
  await me.do((agreed) => testing.together.join(agreed), code)
  const inside = await me.until(() => testing.together.friends.length > 0 && !testing.trip, null, Number(patience) * 1000).then(() => true, () => false)
  if (!inside) {
    log('NOT in. The game says:', await me.words())
    await tries()
    process.exit(0)
  }
  await tries()
  log('in, with', await me.do(() => testing.together.friends.length), 'friends')
  await walk()
  const nth = { linux: 1, windows: 2, second: 3 }[name] ?? 1
  await wipe('desk', nth * 0.3, nth * 0.3 + 0.2)
  log('looks at the others, times a second:', JSON.stringify(await moves(5)))
  // One of them goes for a walk on his own, and comes back.
  if (name === 'second') for (const to of ['town', 'room']) {
    await me.do((there) => testing.setOff(there), to)
    await me.until((there) => testing.at === there && !testing.trip, to, 60000).catch(() => {})
    await wait(2)
    log('went to', await me.do(() => testing.at), '- the others are in', JSON.stringify(await me.do(() => testing.together.friends.map(({ place }) => place))))
  }
  for (let i = 0; i < 4; i++) {
    await wait(4)
    log('the dirt', await dirt())
  }
  if (name === 'windows') await me.do(() => testing.together.leave())
  await me.until(() => !testing.together.on && !testing.together.guest && !testing.trip, null, 90000).catch(() => log('never got home'))
  log('home. The game says:', await me.words() || 'nothing', JSON.stringify(await me.do(() => ({ at: testing.at, money: testing.session().money() }))))
}
log('oops', JSON.stringify([...new Set(me.oops)].slice(0, 4)))
await browser.close()
process.exit(0)
