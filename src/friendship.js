// Who likes Clean how much, what there is to talk about, and who is boiling with rage. No graphics.

const MOST = 10 // the best friends there are
const CHARMED = 4 // that's as far as a song alone gets him

// What each side can't stand to look at.
const STAGES = [0.03, 0.4, 0.8] // how much it takes for everybody to see it, a little, more, and all of it
const HALFWAY = 0.2 // how much more one side has to like him than the other, before it shows
const MINDS = { kind: 'evil', weird: 'blessed' }

const plain = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {})
const count = (value, most = Infinity) => (Number.isInteger(value) && value > 0 ? Math.min(most, value) : 0)
const turnOf = (list, turn) => list[turn % list.length]

// folks: { id: { side, chats: { small, paid }, boils, words, power } }.
//   side: 'kind', 'neutral' or 'weird'.
//   chats: lists of { id, ask, replies: [{ say, back, feels, tip, gives }] }. feels: what that does to the friendship. Anything below 0 makes them boil.
//   small talk is there once a day, and paid talk once after every job.
//   boils: { from, every, over } on which days they wake up furious, and about what.
//   words: lists of { replies: [{ say, back, right }] } to calm them down with, one list after the other.
//   power: { name, lasts, slides } what they share with their best friend. lasts: how much longer that makes his energy last. slides: he can clean floors with his belly. blesses: he can bless a finished job.
// was: what save() gave last time.
export function createFriendship(folks, was) {
  const known = Object.fromEntries(Object.keys(folks).map((id) => {
    const { points, upset, turns, said, sang, owed, tried, best, saw } = plain(plain(was)[id])
    const { over, lost } = plain(upset)
    return [id, {
      points: count(points, MOST),
      upset: typeof over === 'string' ? { over, lost: count(lost, 1) } : null, // lost: the friendship that comes back once it's over
      turns: { small: count(plain(turns).small), paid: count(plain(turns).paid) },
      said: count(said), // the day of the last small talk
      sang: count(sang), // the day of the last song
      owed: owed === true, // whether there is a job to talk about
      tried: count(tried),
      saw: { evil: count(plain(saw).evil), blessed: count(plain(saw).blessed) }, // the days they last had something to say about his tools
      best: best === true, // whether they shared their power with him. Nothing he says takes that back.
    }]
  }))
  const like = (friend, more) => {
    const before = friend.points
    friend.points = Math.max(0, Math.min(MOST, before + more))
    return friend.points - before
  }
  // Whether they're best friends: 'yes' once they've shared their power, and 'ready' when they'd like to.
  const closeness = (id) => (known[id].best ? 'yes' : folks[id].power && known[id].points === MOST && !known[id].upset ? 'ready' : 'no')
  const powers = () => Object.keys(known).filter((id) => known[id].best && folks[id].power).map((id) => folks[id].power)
  const shockedOn = (id, day) => known[id].saw[MINDS[folks[id].side]] === day
  // How much one side likes him, all of them together, from 0 to 1.
  const likedBy = (side) => {
    const them = Object.keys(folks).filter((id) => folks[id].side === side)
    return them.reduce((sum, id) => sum + known[id].points, 0) / (MOST * Math.max(1, them.length))
  }
  function calm(friend) {
    like(friend, friend.upset.lost)
    friend.upset = null
  }

  return {
    look: (id) => (known[id] ? { points: known[id].points, most: MOST, upset: known[id].upset && { over: known[id].upset.over }, best: closeness(id) } : null),
    // They share their power with him. Says what it is, or null if they're not that close.
    befriend(id) {
      if (!known[id] || closeness(id) !== 'ready') return null
      known[id].best = true
      return folks[id].power
    },
    // What his best friends gave him, by name, and how much longer that makes his energy last.
    powers: () => powers().map(({ name }) => name),
    can: (what) => powers().some((power) => power[what] === true),
    lasts: () => powers().reduce((total, { lasts = 1 }) => total * lasts, 1),
    // What they'd like to talk about now, or null.
    chat(id, kind, day) {
      const friend = known[id]
      if (!friend || friend.upset || (kind === 'small' ? friend.said === day : !friend.owed)) return null
      return turnOf(folks[id].chats[kind], friend.turns[kind])
    },
    // Clean says something back.
    reply(id, kind, index, day) {
      const answer = this.chat(id, kind, day)?.replies[index]
      if (!answer) return null
      const friend = known[id]
      friend.turns[kind]++
      if (kind === 'small') friend.said = day
      else friend.owed = false
      const { back, feels, tip = 0, gives = null } = answer
      const shocked = shockedOn(id, day)
      const change = like(friend, feels)
      const upset = feels < 0
      if (upset) friend.upset = { over: 'words', lost: -change }
      return { back, feels: change, tip: shocked ? 0 : tip, kept: shocked ? tip : 0, gives, upset }
    },
    // What might help: [{ way, replies }], or nothing if nobody is upset.
    comforts: (id) => (known[id]?.upset ? [{ way: 'song' }, { way: 'snack' }, { way: 'words', replies: turnOf(folks[id].words, known[id].tried).replies }] : []),
    // Says whether that did it, and what they say about it: { calm, back }. A song or a snack always works.
    comfort(id, way, index) {
      const helps = this.comforts(id).find((each) => each.way === way)
      if (!helps) return null
      const friend = known[id]
      if (way !== 'words') return calm(friend), { calm: true, back: null }
      const answer = helps.replies[index]
      if (!answer) return null
      friend.tried++
      if (answer.right) calm(friend)
      return { calm: Boolean(answer.right), back: answer.back }
    },
    // Clean sings to them, just because. Says what that did: { calm, feels, again }, or null for a stranger.
    // calm: whether they were boiling until just now. again: whether he sang to them before, that day.
    // Once a day it also makes them like him a little more, as long as they don't know him well.
    serenade(id, day) {
      const friend = known[id]
      if (!friend) return null
      const before = friend.points
      const again = friend.sang === day
      friend.sang = day
      const upset = Boolean(friend.upset)
      if (upset) calm(friend)
      else if (!again && before < CHARMED) like(friend, 1)
      return { calm: upset, feels: friend.points - before, again }
    },
    // A job for them is done, and good work makes friends. Says whether they were still boiling until just now.
    worked(id) {
      const friend = known[id]
      if (!friend) return false
      friend.owed = true
      const boiling = Boolean(friend.upset)
      if (boiling) calm(friend)
      like(friend, 1)
      return boiling
    },
    // They get a good look at one of his special tools. Says how they take it: { kind, minds, feels }, or null if they've been through that today.
    sees(id, kind, day) {
      const friend = known[id]
      if (!friend || friend.upset || kind === 'plain') return null
      const minds = MINDS[folks[id].side] === kind
      if (friend.saw[kind] === day) return null
      friend.saw[kind] = day
      return { kind, minds, feels: minds ? like(friend, -1) : 0 }
    },
    // Whether a kind of tool would shock them, whether they've had a look at one like that today, and whether that was a shock.
    minds: (id, kind) => Boolean(known[id]) && MINDS[folks[id].side] === kind,
    looked: (id, kind, day) => known[id]?.saw[kind] === day,
    shocked: (id, day) => Boolean(known[id]) && shockedOn(id, day),
    // Who all of that makes him: { side: 'holy', 'weirdo' or 'balanced', much, stage }. much: from 0, nobody could tell, to 1. stage: 0 to 3.
    path() {
      const [kind, weird] = [likedBy('kind'), likedBy('weird')]
      const apart = Math.abs(kind - weird)
      const much = apart < HALFWAY ? Math.min(kind, weird) : (apart - HALFWAY) / (1 - HALFWAY)
      return { side: apart < HALFWAY ? 'balanced' : kind > weird ? 'holy' : 'weirdo', much, stage: STAGES.filter((step) => much >= step).length }
    },
    // A new morning. met: whether Clean has done anything for them yet, and isn't standing right there.
    wake(day, met) {
      for (const [id, friend] of Object.entries(known)) {
        const { from, every, over } = folks[id].boils ?? {}
        if (!over || !met(id) || friend.upset || day < from || (day - from) % every) continue
        friend.upset = { over: turnOf(over, (day - from) / every), lost: 1 }
      }
    },
    save: () => structuredClone(known),
  }
}
