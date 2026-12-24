// What happens to a house once everything in it is solved: one party, one treasure, and after that a note on the board now and then. No graphics.

const plain = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {})
const among = (list, allowed) => (Array.isArray(list) ? list.filter((id) => allowed.includes(id)) : [])

// houses: { house: { bonus, treasure } }. problems: [{ id, house }]. jobs, solved: how far Clean is, as it changes.
// today(): which day it is. was: what save() gave last time.
export function createPerfection({ houses, problems, jobs, solved, today }, was) {
  const { parties, treasures, again } = plain(was)
  const partied = new Set(among(parties, Object.keys(houses)))
  const owned = new Set(among(treasures, Object.values(houses).map(({ treasure }) => treasure)))
  const inside = (house) => problems.filter((problem) => problem.house === house).map(({ id }) => id)
  // By house: which of its problems was last on a note, how many notes that makes, and whether he's still busy with that one.
  const notes = new Map()
  // And the day the party was, or the day he solved the last one. Older saves don't know that, only whether he was done for the day.
  const rested = new Map()
  for (const house of partied) {
    const { problem, round, open, day } = plain(plain(again)[house])
    if (inside(house).includes(problem) && Number.isInteger(round) && round > 0) notes.set(house, { problem, round, open: open === true })
    rested.set(house, Number.isInteger(day) ? Math.min(day, today()) : plain(plain(was).today).over === true ? today() : 0)
  }
  const perfect = (house) => Object.hasOwn(houses, house) && jobs[house] === 'done' && inside(house).length > 0 && inside(house).every((id) => solved.has(id))
  const open = (house) => (notes.get(house)?.open ? notes.get(house) : null)
  const next = (house) => inside(house)[(inside(house).indexOf(notes.get(house)?.problem) + 1) % inside(house).length]

  return {
    perfect,
    celebrated: (house) => partied.has(house),
    // Says what the bonus is, the one time there is one.
    celebrate(house) {
      if (!perfect(house) || partied.has(house)) return 0
      partied.add(house)
      rested.set(house, today())
      return houses[house].bonus
    },
    // 'locked' until the party, then 'open', and 'taken' once Clean has it.
    treasure: (house) => (!partied.has(house) ? 'locked' : owned.has(houses[house].treasure) ? 'taken' : 'open'),
    claim(house) {
      if (this.treasure(house) !== 'open') return null
      owned.add(houses[house].treasure)
      return houses[house].treasure
    },
    treasures: () => [...owned],
    owns: (treasure) => owned.has(treasure),

    // Which problem it says on their note on the board, or null if there is none: a new one only comes on a new day, and never while he's busy with the last one.
    note: (house) => (partied.has(house) && perfect(house) && !open(house) && rested.get(house) < today() ? next(house) : null),
    // He takes that note, and then it's back. It's the next one's turn every time.
    reopen(house) {
      const problem = this.note(house)
      if (problem) notes.set(house, { problem, round: (notes.get(house)?.round ?? 0) + 1, open: true })
      return problem
    },
    // { problem, round } if there's new trouble there, or null.
    trouble: (house) => open(house) && { problem: open(house).problem, round: open(house).round },
    isBack: (problem) => [...notes.values()].some((note) => note.open && note.problem === problem),
    settle(problem) {
      for (const [house, note] of notes) {
        if (!note.open || note.problem !== problem) continue
        note.open = false
        rested.set(house, today())
      }
    },
    // Whether something that was written down is about the trouble there is now, and not about some earlier time.
    sameAs(before, house) {
      const then = plain(plain(plain(before).again)[house])
      return then.open === true && then.round === open(house)?.round
    },
    save: () => ({ parties: [...partied], treasures: [...owned], again: Object.fromEntries([...rested].map(([house, day]) => [house, { ...notes.get(house), day }])) }),
  }
}
