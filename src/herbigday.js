// Her house is perfect: she comes out of her bubble on purpose, everybody dances, and a safe finally opens his mouth.
import * as THREE from 'three'
import { BIG_DAY, GOLDIE, VAULTAIRE } from './bigday.js'
import { HALLWAY, LIVING_ROOM, OUTSIDE } from './herhouse.js'
import { GERMAPHOBE, SOFIA } from './jobs.js'
import { clamp, group, lumpy, mesh, mix, smooth, toon } from './look.js'
import { BEAT, createParty } from './party.js'
import { sign } from './sterile.js'
import { createVaultaire } from './vaultaire.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const { minZ, height } = LIVING_ROOM.bounds
const FLOATS = 0.76 // how high the middle of her bubble is
const SPOTS = [[0.85, -0.25], [1.55, 0.75], [-0.1, 1.55]] // where there's room to dance
const LEAPS = 0.8 // seconds to get there
const BLOWS = 1.1 // seconds to blow a new bubble

// For the front of the house. She gave it to herself.
function star() {
  const gold = toon(0xffc21a, { rim: 1 })
  const shape = new THREE.Shape()
  for (let i = 0; i < 10; i++) shape[i ? 'lineTo' : 'moveTo'](Math.sin(i * 0.6283) * (i % 2 ? 0.14 : 0.29), Math.cos(i * 0.6283) * (i % 2 ? 0.14 : 0.29))
  shape.closePath()
  const made = group(
    mesh(lumpy(new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3 }), 0.003, 12), gold),
    mesh(new THREE.PlaneGeometry(0.62, 0.2), toon(0xffffff, { rim: 0, map: sign(620, 200, '#fffdf6', '#e0345f', [['PERFECT', 96], ['SAYS ME', 48]]) }), [0, -0.4, 0.03], [0, 0, 0.03], { cast: false }),
  )
  return made
}

// bodies: whoever else dances, as functions to call on every beat.
export function createBigDay(game, { house, count, roots, her, life, day, bodies, here, onTaken }) {
  const { camera, clean, particles, screen, sound, session, say, world } = game
  const { soaked, root } = her
  const party = createParty({
    bounds: LIVING_ROOM.bounds, height, ball: [0.85, 0.35],
    sign: { words: 'PERFECT', at: [0, 2.6, minZ + 0.07], width: 2.9 },
  })
  const { vaultaire: at } = LIVING_ROOM
  const vault = createVaultaire({ at: [LIVING_ROOM.bounds.minX + 0.03, at.z], turn: Math.PI / 2, lamps: count })
  const medal = star()
  medal.position.set(HALLWAY.maxX + 0.24, 1.72, OUTSIDE.path.z + 1.12)
  medal.rotation.y = Math.PI / 2
  roots.living.add(party.root, vault.body)
  roots.outside.add(medal)

  const invited = () => session().perfect(house) && !session().celebrated(house)
  const treasure = () => session().treasure(house)
  const solved = () => (session().jobs()[house] === 'done' ? 1 : 0) + session().problems(house).filter((problem) => problem.solved).length
  const safe = Object.defineProperty({ ...VAULTAIRE }, 'poked', { enumerable: true, get: () => VAULTAIRE[{ locked: 'locked', open: 'offers', taken: 'empty' }[treasure()]] })
  vault.pokeable.who = safe
  const { react } = vault.pokeable
  vault.pokeable.react = (now) => {
    react(now)
    if (treasure() === 'locked') screen.hint(`Vaultaire opens when every problem in the house is solved. <b>${solved()} of ${count}</b> lamps are on`, 7)
  }

  let stage = 'rests' // or 'talks', 'leaps', 'dances', 'returns', 'blows'
  let since = 0
  let dancing = 0 // seconds
  let home = V()
  let yaw = 0
  const from = V()
  const to = V()
  const act = { left: V(), right: V(), leftTurn: new THREE.Euler(), rightTurn: new THREE.Euler(), look: null, sleepy: 0, bigEye: 1, nod: 0 }
  const go = (next) => {
    stage = next
    since = 0
  }
  const words = {
    invited: 'Every problem is solved! Follow the arrow to the <b>living room</b>',
    opened: 'Look what <b>Vaultaire</b> was hiding! Press <kbd>E</kbd> on the golden soap',
  }
  const line = (text, speaker = GERMAPHOBE) => ({ speaker, text })

  function begin() {
    day.rest()
    home.set(life.at.x, FLOATS, life.at.z)
    yaw = life.yaw
    root.position.copy(home)
    go('talks')
    screen.dismissHint()
    screen.converse([
      line(BIG_DAY.zero),
      () => {
        party.dim()
        sound.winch()
        return 1.7
      },
      line(BIG_DAY.ball),
      line(BIG_DAY.dare),
      () => {
        her.bump(-4)
        her.bloop()
        sound.stretch(0.6)
        return 0.7
      },
      () => {
        burst()
        return 0.9
      },
      line(BIG_DAY.out),
      line(BIG_DAY.dance),
      () => 3,
      line(BIG_DAY.sofa, SOFIA),
      () => 1,
      line(BIG_DAY.snow),
      () => {
        clean.cheer()
        return 4
      },
      line(BIG_DAY.enough),
      () => {
        party.end()
        sound.mood('home')
        sound.ahh()
        from.copy(root.position)
        go('returns')
        return LEAPS + BLOWS + 0.3
      },
      line(BIG_DAY.back),
      line(BIG_DAY.bonus),
      pay,
      line(BIG_DAY.him),
      line(VAULTAIRE.opens, safe),
      () => {
        vault.open()
        sound.creak()
        sound.reveal()
        return 1.1
      },
      line(VAULTAIRE.aah, safe),
    ], {
      onEnd() {
        rest()
        screen.hint(words.opened, 14)
      },
    })
  }
  function burst() {
    sound.pop()
    sound.uncork()
    sound.mood('party')
    party.begin()
    soaked.film = 0
    particles.bubbles(her.center, 60, 1.7)
    particles.stars(her.center, 40, 1.3)
    clean.cheer()
    from.copy(root.position)
    // Wherever he isn't.
    const [x, z] = SPOTS.toSorted((a, b) => Math.hypot(b[0] - clean.body.x, b[1] - clean.body.z) - Math.hypot(a[0] - clean.body.x, a[1] - clean.body.z)).find(([x, z]) => Math.hypot(x - clean.body.x, z - clean.body.z) > 1.1 && x > 0.5) ?? SPOTS[0]
    to.set(x, FLOATS, z)
    dancing = 0
    go('leaps')
  }
  function pay() {
    const bonus = session().celebrate(house)
    game.save()
    sound.bloop()
    sound.register()
    her.bloop()
    return bonus ? game.pocket(her.center.add(V(-0.35, 0.3, 0.4)), bonus) : 0.5
  }
  // Back to an ordinary, perfect day.
  function rest() {
    if (stage === 'rests') return
    go('rests')
    soaked.film = 1
    her.act(null)
    root.rotation.set(0, life.yaw, 0)
    day.jump()
  }
  function take() {
    if (!session().claim(house)) return
    clean.reachFor(() => vault.soap.getWorldPosition(V()), 0.5)
    sound.reveal()
    screen.dismissHint()
    vault.release(() => camera.localToWorld(V(-0.42, -0.3, -0.75)), () => {
      sound.fanfare()
      screen.golden(true)
      screen.award('Golden Soap', 'You found the')
      clean.cheer()
      const near = camera.localToWorld(V(0, -0.05, -1.1))
      particles.stars(near, 40, 1.2)
      particles.bubbles(near, 26, 1.2)
      for (const text of GOLDIE.out) screen.add(GOLDIE, text)
      screen.hint('The <b>Golden Soap</b> is yours! From now on, your energy lasts half as long again', 14)
    })
    game.save()
    onTaken()
  }

  return {
    words, news: BIG_DAY.news, still: BIG_DAY.still,
    pokeable: vault.pokeable,
    invited,
    // Whether she has better things to do than her usual rounds.
    get busy() { return stage !== 'rests' },
    // She waits in her corner until he comes.
    get stay() { return invited() ? 'count' : undefined },
    get dark() { return party.dark },
    tint: party.tint,
    show() {
      party.hang(session().celebrated(house))
      vault.set(treasure() === 'open', treasure() !== 'taken')
      vault.light(solved())
      medal.visible = session().celebrated(house)
      this.reset()
    },
    showAll() {
      party.showAll()
      vault.showAll()
      medal.visible = true
    },
    // He's leaving, in the middle of it. Then it's still to come.
    reset() {
      if (stage === 'rests') return
      sound.mood('home')
      party.end()
      rest()
    },
    invite() {
      screen.hint(words.invited, 14)
    },
    hand(ray) {
      if (!vault.waiting || treasure() !== 'open' || screen.talking || here() !== 'living') return null
      const spot = vault.soap.getWorldPosition(V())
      const along = spot.clone().sub(ray.origin).dot(ray.direction)
      return along > 0 && along < 2.9 && ray.distanceToPoint(spot) < 0.3 ? { words: 'take the Golden Soap', run: take } : null
    },
    guide() {
      if (stage !== 'rests' || screen.talking) return null
      if (invited()) return here() === 'living' ? her.center.setY(1.56) : V(0.9, 1.5, 1.2)
      return treasure() === 'open' ? vault.mouth.clone().setY(1.55) : null
    },
    // Says whether there was a beat, so everybody else can jump.
    update(dt, t, { mouth, drawn }) {
      since += dt
      const beat = party.update(dt, t, world)
      if (beat) for (const body of bodies) body(party.beats)
      if (stage === 'rests') {
        if (invited() && !screen.talking && here() === 'living' && life.doing === 'count' && life.there) begin()
      } else dance(dt, t)
      vault.light(solved())
      vault.talking = mouth.speaker === safe ? mouth.open : 0
      vault.chatter = mouth.speaker === GOLDIE ? mouth.open : 0
      if (drawn.includes('living')) vault.update(dt, t, { calm: world.calm, lookAt: world.lookAt, hop: beat, particles })
      if (session().celebrated(house)) medal.visible = true
      return beat
    },
    parts: { party, vault, medal, get stage() { return stage } },
  }

  function dance(dt, t) {
    const face = Math.atan2(camera.position.x - root.position.x, camera.position.z - root.position.z)
    act.look = world.lookAt
    if (stage === 'talks') {
      root.rotation.set(0, yaw += Math.atan2(Math.sin(face - yaw), Math.cos(face - yaw)) * Math.min(1, dt * 3), 0)
      return
    }
    if (stage === 'leaps') {
      const k = clamp(since / LEAPS)
      root.position.lerpVectors(from, to, smooth(0, 1, k))
      root.position.y += Math.sin(k * Math.PI) * 0.5
      root.rotation.y = yaw + k * (world.calm ? 0 : Math.PI * 4)
      if (k === 1) go('dances')
    }
    if (stage === 'dances') {
      // One arm up, one arm down, and round on every fourth bar.
      dancing += dt
      const beat = dancing / BEAT
      const lively = world.calm ? 0.3 : 1
      root.position.set(to.x + Math.sin((beat * Math.PI) / 2) * 0.12 * lively, FLOATS + Math.abs(Math.sin(beat * Math.PI)) * 0.13 * lively, to.z)
      const whirl = world.calm ? 0 : smooth(6, 8, beat % 8) * Math.PI * 2
      yaw += Math.atan2(Math.sin(face - yaw), Math.cos(face - yaw)) * Math.min(1, dt * 3)
      root.rotation.set(0, yaw + Math.sin(beat * Math.PI) * 0.35 * lively + whirl, Math.sin((beat * Math.PI) / 2) * 0.12 * lively)
      const up = smooth(-0.3, 0.3, Math.sin((beat * Math.PI) / 2))
      act.right.set(mix(0.24, 0.36, up), mix(-0.14, 0.5, up), mix(0.3, 0.12, up))
      act.left.set(-mix(0.36, 0.24, up), mix(0.5, -0.14, up), mix(0.12, 0.3, up))
      act.rightTurn.set(0, 0, -0.5 * up)
      act.leftTurn.set(0, 0, 0.5 * (1 - up))
      her.act(act)
    }
    if (stage === 'returns') {
      const k = clamp(since / LEAPS)
      root.position.lerpVectors(from, home, smooth(0, 1, k))
      root.position.y += Math.sin(k * Math.PI) * 0.35
      root.rotation.set(0, yaw += Math.atan2(Math.sin(face - yaw), Math.cos(face - yaw)) * Math.min(1, dt * 4), 0)
      if (k === 1) {
        her.act(null)
        sound.bloop()
        her.bloop()
        go('blows')
      }
    }
    if (stage === 'blows' && soaked.film < 1) {
      soaked.film = Math.min(1, soaked.film + dt / BLOWS)
      if (soaked.film === 1) {
        sound.pop()
        particles.bubbles(her.center, 20, 0.8)
      }
    }
    if (stage === 'blows') root.rotation.y = yaw += Math.atan2(Math.sin(face - yaw), Math.cos(face - yaw)) * Math.min(1, dt * 3)
  }
}
