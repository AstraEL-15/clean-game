// Somebody with a rag. Everything that belongs to one person and goes wherever they go: their soap, their tools and what sticks to them, their pockets, their money, their tricks and their friends. No graphics.
// What they share with everybody else, like the dirt and the time, is in session.js.
import { createBar } from './bar.js'
import { soak, wipe } from './dirt.js'
import { createFriendship } from './friendship.js'
import { errandIn } from './meetings.js'
import { TREATS, createPocket } from './pocket.js'
import { SPECIALS } from './specials.js'
import { createTrade } from './trade.js'

const WHEN_FULL = 0.2 // a full tool never stops cleaning, but it only works this well
const WHEN_FULL_ON_DAY_ONE = 0.5 // kinder to a beginner, who has little strength to lose
const GOLDEN = 1.5 // how much longer a piece of soap lasts if it's the golden one
const ROOMY = 1.5 // how much more every tool holds with the pearl
const FED = 1.25 // and after breakfast
const WHEN_TIRED = 0.55 // how well he works with next to no soap left. He never stops.
const FULL_ENOUGH = 0.65 // how dirty his rag must be before a clean one is the best thing in his pocket
const RINSES_IN = 9 // under water, a rag never stays dirty for long: seconds from filthy to clean

// Clean gets promoted after finishing this many chores, ever.
const PROMOTED_AT = [0, 3, 7, 12, 20] // a room is five chores

// Each tool suits one kind of mess and does nothing to the others.
// firstDay: how well it works in the hands of a total beginner, next to someone with the top rank.
// holds: how much it picks up before it's full, in square meters of ordinary dirt.
// crisp: how suddenly it stops working at its rim. Most tools are gentle there.
export const TOOLS = {
  // Rubbing in place cleans by time. Moving cleans by distance, so quick swipes count too.
  rag: { suits: 'dust', reachesUp: 2.2, radius: 0.115, perSecond: 2, perMeter: 6.6, touch: wipe, holds: 1, firstDay: 0.22 },
  spray: { suits: 'dust', reachesUp: 2.2, radius: 0.17, perSecond: 6, perMeter: 0, touch: soak },
  vacuum: { suits: 'crumbs', reachesUp: 1.2, radius: 0.15, perSecond: 5, perMeter: 10, touch: wipe, combs: true, holds: 2.6, firstDay: 0.12 },
  duster: { suits: 'cobwebs', reachesUp: 4, radius: 0.2, perSecond: 3, perMeter: 9, touch: wipe, holds: 3.4, firstDay: 0.12 },
  // Water leaves a stripe with sharp edges, and it never gets full.
  washer: { suits: 'grime', reachesUp: 5, radius: 0.27, crisp: 9, perSecond: 3, perMeter: 6.2, touch: wipe, firstDay: 0.5 },
}

// Anything that isn't a plain bag of values counts as an empty one.
export const plain = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {})
// A remembered number, or what it would be in a new game if the save makes no sense.
export const recall = (was, otherwise, most = Infinity) => (Number.isFinite(was) ? Math.min(most, Math.max(0, was)) : otherwise)
const among = (list, allowed) => (Array.isArray(list) ? list : []).filter(allowed)

// own: what save() gave last time, or a whole save with this in it.
// practice: how many chores they have ever finished, if that doesn't say. around: the tools anybody can use here.
// shared(): the everyday tools of whoever he works with.
// folks: who might become a friend. loot: the best things hidden in people's houses.
export function createWorker(own, { practice = 0, around = [], shared = () => [], folks = {}, loot = [] } = {}) {
  const bar = createBar(own.bar ?? { left: own.energy }) // older saves only knew how much energy he had
  // Square meters of dirt in each tool.
  const carried = Object.fromEntries(Object.entries(TOOLS).map(([tool, { holds }]) => [tool, recall(own.carried?.[tool], 0, holds && holds * ROOMY)]))
  // The tools there's only one of. out: which of them he's using, if he has a normal one as well.
  const specials = new Set(among(plain(own.specials).owned, (name) => Object.hasOwn(SPECIALS, name)))
  const out = new Set(among(plain(own.specials).out, (name) => specials.has(name)))
  const specialFor = (tool) => [...specials].find((name) => SPECIALS[name].tool === tool) ?? null
  const trade = createTrade(own.bought, (tool) => Boolean(specialFor(tool)))
  const kept = new Set(Object.keys(TOOLS).filter((tool) => (Array.isArray(own.kept) && own.kept.includes(tool)) || trade.tools().includes(tool)))
  const treasures = new Set(among(own.treasures, (treasure) => loot.includes(treasure)))
  const pocket = createPocket(own.pocket)
  const friendship = createFriendship(folks, own.friends)
  let events = []

  const hasPlain = (tool) => tool === 'rag' || around.includes(tool) || kept.has(tool) || shared().includes(tool)
  // The one there's only one of, if that's the one he's holding: its name, and what it does.
  const using = (tool) => { const name = specialFor(tool); return name && (out.has(name) || !hasPlain(tool)) ? name : null }
  const inUse = (tool) => SPECIALS[using(tool)] ?? null
  const fullness = (tool) => Math.min(1, (inUse(tool)?.holds === Infinity ? 0 : carried[tool]) / ((TOOLS[tool].holds ?? Infinity) * (treasures.has('pearl') ? ROOMY : 1)))
  const rank = () => PROMOTED_AT.findLastIndex((chores) => me.practice >= chores)
  // How far he has come, from 0 on his first day to 1.
  const knowHow = () => rank() / (PROMOTED_AT.length - 1)
  const skill = (tool) => (inUse(tool)?.firstDay ?? TOOLS[tool].firstDay ?? 1) ** (1 - knowHow())
  // How well he works: 1 until he runs low, then gently less.
  const vigor = () => 1 - (1 - WHEN_TIRED) * bar.weariness()
  const tell = (event) => events.push(event)

  const me = {
    bar, carried, specials, trade, kept, treasures, pocket, friendship,
    practice: Math.floor(recall(own.practice, practice)),
    money: Math.floor(recall(own.money, 0, 1e9)),
    bare: false, // his rag is in the wash. Never written down, so nobody ends up without one.
    // Anyone with an older save has been here before, even if that save never heard of the story.
    knowsStory: typeof own.story === 'boolean' ? own.story : Object.keys(own).length > 0,
    fed: (own.fed ?? plain(own.today).fed) === true, // whether he had breakfast today. Older saves kept that with the day.
    blessedOn: recall(own.blessedOn ?? plain(own.blessings).day, 0), // the day he last blessed a finished job
    errand: errandIn(own.errand ?? plain(own.out).errand), // the parcel he's carrying for somebody

    // What he notices. learn: every finished chore is practice, and enough practice means a promotion.
    tell,
    takeEvents() {
      const taken = events
      events = []
      return taken
    },
    learn() {
      const before = rank()
      me.practice++
      if (rank() > before) tell({ type: 'promoted', rank: rank() })
    },
    rank,
    untilPromoted: () => (PROMOTED_AT[rank() + 1] ?? me.practice) - me.practice,

    has: (tool) => hasPlain(tool) || Boolean(specialFor(tool)),
    using, inUse, fullness,
    // How hard he can press with it. Full or tired: whichever is worse, never both.
    strength: (tool) => skill(tool) * Math.min(fullness(tool) === 1 ? WHEN_FULL_ON_DAY_ONE + (WHEN_FULL - WHEN_FULL_ON_DAY_ONE) * knowHow() : 1, vigor()),
    // How much longer his soap lasts, thanks to everybody who helps with that.
    longer: () => (treasures.has('golden soap') ? GOLDEN : 1) * friendship.lasts() * (me.fed ? FED : 1),
    kind: (tool) => inUse(tool)?.kind ?? 'plain',
    uncover(name) {
      if (!Object.hasOwn(SPECIALS, name) || specials.has(name)) return false
      specials.add(name)
      out.add(name)
      return true
    },
    swap(tool) {
      const name = specialFor(tool)
      if (!name || !hasPlain(tool)) return null
      out.has(name) ? out.delete(name) : out.add(name)
      return me.kind(tool)
    },

    // Whether something from his pocket would do him any good, and which of them would do the most. busy: his arms are full.
    needs: (thing, busy) => (thing === 'fresh rag' ? !busy && (me.bare || carried.rag > 0) : bar.helps(TREATS[thing])),
    fits(tool, busy) {
      const inside = Object.keys(pocket.save())
      if (inside.includes('fresh rag') && me.needs('fresh rag', busy) && (me.bare || (tool === 'rag' && fullness('rag') > FULL_ENOUGH))) return 'fresh rag'
      return inside.filter((kind) => kind !== 'fresh rag').map((kind) => ({ kind, good: bar.suits(TREATS[kind]) })).filter(({ good }) => good > 0).sort((a, b) => b.good - a.good)[0]?.kind ?? null
    },

    // He gets his breath back, or he doesn't. See bar.js.
    pass(dt, { paused, load, wet }) {
      if (wet && bar.rested() > 0.4) carried.rag = Math.max(0, carried.rag - (TOOLS.rag.holds * dt) / RINSES_IN)
      bar.pass(dt, { paused, load, wet })
      for (const of of bar.news()) tell({ type: 'trouble', of })
    },

    // What's his. It goes along to every place, and to every town.
    save: () => ({
      practice: me.practice, bar: bar.save(), carried: { ...carried }, money: me.money, kept: [...kept], specials: { owned: [...specials], out: [...out] }, story: me.knowsStory, fed: me.fed,
      blessedOn: me.blessedOn, friends: friendship.save(), pocket: pocket.save(), bought: trade.save(), errand: me.errand && { ...me.errand }, treasures: [...treasures],
    }),
  }
  return me
}
