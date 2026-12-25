// What somebody can do with what's only theirs: their soap, their friends, their pocket and their tools. No graphics.
// What belongs to them is in worker.js, and what they can do with everything that's shared is in session.js.
import { TREATS } from './pocket.js'
import { TOOLS } from './worker.js'

const KISSED_BETTER = 0.5 // how much of a bruise a friend takes away

// me: from createWorker(). day(): which day it is. knows(id): whether he ever worked for somebody. busy(): his arms are full.
export const createOwn = (me, { day, knows, busy }) => ({
  // How full of dirt a tool is, from 0 to 1.
  fullness: me.fullness,

  // The rag goes in the wash, and he takes a clean one off the pile. In between, his hand is empty.
  bare: () => me.bare,
  washRag() {
    if (me.bare || busy()) return false
    me.carried.rag = 0
    me.bar.rinse() // he's up to his elbows in it
    return (me.bare = true)
  },
  takeRag() {
    if (!me.bare) return false
    me.bare = false
    return true
  },

  // How good Clean is: 0 on his first day, up to 4. practice counts the chores he has ever finished.
  rank: me.rank,
  practice: () => me.practice,
  // Chores until the next promotion, or 0 at the top.
  untilPromoted: me.untilPromoted,

  // His piece of soap: { left, most, hungry, dirty, cold, bruised, loaded }, all from 0 to 1. See bar.js.
  soap: me.bar.look,
  // 0 until he runs low, then up to 1.
  weariness: me.bar.weariness,
  // Water, weather, falls, and what helps with them. Each says how much that changed.
  rinse: me.bar.rinse,
  chill: me.bar.chill,
  warm: me.bar.warm,
  bruise: me.bar.bruise,
  foam: me.bar.foam,
  heal: me.bar.heal,
  // Whether he had breakfast today.
  fed: () => me.fed,

  money: () => me.money,
  // The best things out of people's houses.
  treasures: () => [...me.treasures],

  // How somebody feels about Clean: { points, most, upset: { over }, best }, or null for a stranger. upset: null if they're fine.
  // best: 'ready' when they'd like to share their power with him, and 'yes' once they have.
  friend: me.friendship.look,
  // They see what he's holding. Says how they take it: { kind, minds, feels }, or null if it's nothing special.
  sees(id, tool) {
    return knows(id) ? me.friendship.sees(id, me.kind(tool), day()) : null
  },
  // Whether a kind of tool would shock them, whether they've had a look at one like that today, and whether that was a shock.
  minds: me.friendship.minds,
  looked: (id, kind) => me.friendship.looked(id, kind, day()),
  shocked: (id) => me.friendship.shocked(id, day()),
  // Who he's becoming: { side: 'holy', 'weirdo' or 'balanced', much }. See friendship.js.
  path: me.friendship.path,
  // They share it: { name, lasts }, or null if they're not that close. Clean keeps it, whatever he says next.
  befriend: me.friendship.befriend,
  powers: me.friendship.powers,

  // What they'd like to hear from him: { id, ask, replies }, or null. kind: 'small' talk once a day, or 'paid' once after a job.
  chat: (id, kind) => (knows(id) ? me.friendship.chat(id, kind, day()) : null),
  // He says one of those things. Says what came of it: { back, feels, tip, kept, gives, upset }. kept: the tip they won't give him today, after what they saw. Whatever it is, he keeps his pay.
  reply(id, kind, index) {
    const came = knows(id) ? me.friendship.reply(id, kind, index, day()) : null
    if (!came) return null
    me.money += came.tip
    if (came.gives) me.pocket.put(came.gives)
    if (came.feels > 0) me.bar.heal(KISSED_BETTER)
    return came
  },
  // What would calm somebody down: a 'song', a 'snack' if he has one ready, or the right one of a few 'words'.
  comforts: (id) => me.friendship.comforts(id).map((each) => (each.way === 'snack' ? { ...each, ready: me.pocket.has('mint') } : each)),
  comfort: (id, way, index) => (way === 'snack' && !(me.friendship.look(id)?.upset && me.pocket.take('mint')) ? null : me.friendship.comfort(id, way, index)),

  // He sings to somebody, just because: { calm, feels, again }, or null if they don't know him yet. See friendship.js.
  serenade(id) {
    const came = knows(id) ? me.friendship.serenade(id, day()) : null
    if (came && !came.again) me.bar.heal(KISSED_BETTER)
    return came
  },
  // The little things in his pocket: { mint: 2 }.
  pocket: me.pocket.save,
  // Everything in there, for choosing: [{ kind, amount, helps, food, pep, heals, after }]. after: what his soap would be like, { left, most }. best: the one that fits.
  choices(tool) {
    const inside = me.pocket.save()
    const best = me.fits(tool, busy())
    return Object.keys(TREATS).filter((kind) => inside[kind]).map((kind) => ({ kind, amount: inside[kind], helps: me.needs(kind, busy()), best: kind === best, ...TREATS[kind], after: me.bar.after(TREATS[kind]) }))
  },
  // The one that would help most right now with the least waste, or null if nothing would. tool: what he's holding.
  fits: (tool) => me.fits(tool, busy()),
  // Uses one up, if he needs it now: something to eat, or a fresh rag instead of the one he has.
  use(thing) {
    if (!me.needs(thing, busy()) || !me.pocket.take(thing)) return false
    if (thing !== 'fresh rag') me.bar.eat(TREATS[thing])
    else {
      me.carried.rag = 0
      me.bare = false
    }
    return true
  },

  // The parcel he's carrying for somebody: { from, to, pays }, or null.
  errand: () => me.errand && { ...me.errand },
  deliver(to) {
    if (me.errand?.to !== to) return 0
    const { pays } = me.errand
    me.errand = null
    me.money += pays
    return pays
  },

  // The tools Clean can use here.
  tools: () => Object.keys(TOOLS).filter(me.has),
  // The ones there's only one of. uncover: he found it. Says whether that's news.
  specials: () => [...me.specials],
  uncover: me.uncover,
  // What people see when he holds a tool: 'plain', 'blessed' or 'evil'. swap: puts one away and gets the other. Says which one that is, or null if there's only one.
  kind: me.kind,
  swap: me.swap,

  // What Sir Plus says about one of his things, for the money Clean has: { price, state }. See trade.js.
  offer: (ware) => me.trade.offer(ware, me.money),
  // Buys it. Says what it cost, or 0.
  buy(what) {
    const ware = me.trade.buy(what, me.money)
    if (!ware) return 0
    me.money -= ware.price
    for (const treat of [ware.gives, ware.plus]) if (treat) me.pocket.put(treat)
    if (TOOLS[ware.tool]) me.kept.add(ware.tool)
    return ware.price
  },
  bought: me.trade.save,
  // The tool he'll need next and hasn't got, or null.
  needs: me.trade.next,

  // Whether the player has met Clean already. If not, the game opens with his story.
  knowsStory: () => me.knowsStory,
  hearStory: () => (me.knowsStory = true),

  // What goes along to every place, and every town.
  theirs: me.save,

  takeEvents: me.takeEvents,
})
