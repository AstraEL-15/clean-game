// Who likes Clean how much, what there is to talk about, and who is boiling with rage. No graphics.

const MOST = 10 // the best friends there are

const plain = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {})
const count = (value, most = Infinity) => (Number.isInteger(value) && value > 0 ? Math.min(most, value) : 0)
const turnOf = (list, turn) => list[turn % list.length]

// folks: { id: { chats: { small, paid }, boils, words, power } }.
//   chats: lists of { id, ask, replies: [{ say, back, feels, tip, gives }] }. feels: what that does to the friendship. Anything below 0 makes them boil.
//   small talk is there once a day, and paid talk once after every job.
//   boils: { from, every, over } on which days they wake up furious, and about what.
//   words: lists of { replies: [{ say, back, right }] } to calm them down with, one list after the other.
//   power: { name, lasts, slides } what they share with their best friend. lasts: how much longer that makes his energy last. slides: he can clean floors with his belly. blesses: he can bless a finished job.
// was: what save() gave last time.
export function createFriendship(folks, was) {
  const known = Object.fromEntries(Object.keys(folks).map((id) => {
    const { points, upset, turns, said, owed, tried, best } = plain(plain(was)[id])
    const { over, lost } = plain(upset)
    return [id, {
      points: count(points, MOST),
      upset: typeof over === 'string' ? { over, lost: count(lost, 1) } : null, // lost: the friendship that comes back once it's over
      turns: { small: count(plain(turns).small), paid: count(plain(turns).paid) },
      said: count(said), // the day of the last small talk
      owed: owed === true, // whether there is a job to talk about
      tried: count(tried),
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
      const change = like(friend, feels)
      const upset = feels < 0
      if (upset) friend.upset = { over: 'words', lost: -change }
      return { back, feels: change, tip, gives, upset }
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
    // A new morning. met: whether Clean has done anything for them yet.
    wake(day, met) {
      for (const [id, friend] of Object.entries(known)) {
        friend.owed = false
        const { from, every, over } = folks[id].boils ?? {}
        if (!over || !met(id) || friend.upset || day < from || (day - from) % every) continue
        friend.upset = { over: turnOf(over, (day - from) / every), lost: 1 }
      }
    },
    save: () => structuredClone(known),
  }
}
