// What happens to a house once everything in it is solved: one party, one treasure, and after that the odd call about new trouble. No graphics.

const plain = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {})
const among = (list, allowed) => (Array.isArray(list) ? list.filter((id) => allowed.includes(id)) : [])

// houses: { house: { bonus, treasure } }. problems: [{ id, house }]. jobs, solved: how far Clean is, as it changes.
// was: what save() gave last time.
export function createPerfection({ houses, problems, jobs, solved }, was) {
  const { parties, treasures, again } = plain(was)
  const partied = new Set(among(parties, Object.keys(houses)))
  const owned = new Set(among(treasures, Object.values(houses).map(({ treasure }) => treasure)))
  const inside = (house) => problems.filter((problem) => problem.house === house).map(({ id }) => id)
  // By house: which of its problems she last called about, how many calls that makes, and whether that one is still open.
  const calls = new Map()
  for (const house of partied) {
    const { problem, round, open } = plain(plain(again)[house])
    if (inside(house).includes(problem) && Number.isInteger(round) && round > 0) calls.set(house, { problem, round, open: open === true })
  }
  const perfect = (house) => Object.hasOwn(houses, house) && jobs[house] === 'done' && inside(house).length > 0 && inside(house).every((id) => solved.has(id))
  const open = (house) => (calls.get(house)?.open ? calls.get(house) : null)

  return {
    perfect,
    celebrated: (house) => partied.has(house),
    // Says what the bonus is, the one time there is one.
    celebrate(house) {
      if (!perfect(house) || partied.has(house)) return 0
      partied.add(house)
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

    // Whoever would call about new trouble now: the one who has waited the longest. Nobody does while there still is some.
    caller(phones) {
      if ([...calls.values()].some((call) => call.open)) return null
      return phones.filter((house) => partied.has(house)).sort((a, b) => (calls.get(a)?.round ?? 0) - (calls.get(b)?.round ?? 0))[0] ?? null
    },
    // One of the problems there is back, and it's the next one's turn every time.
    reopen(house) {
      const all = inside(house)
      const last = calls.get(house)
      const problem = all[(all.indexOf(last?.problem) + 1) % all.length]
      calls.set(house, { problem, round: (last?.round ?? 0) + 1, open: true })
      return problem
    },
    // { problem, round } if there's new trouble there, or null.
    trouble: (house) => open(house) && { problem: open(house).problem, round: open(house).round },
    isBack: (problem) => [...calls.values()].some((call) => call.open && call.problem === problem),
    settle(problem) {
      for (const call of calls.values()) if (call.problem === problem) call.open = false
    },
    // Whether something that was written down is about the trouble there is now, and not about some earlier time.
    sameAs(before, house) {
      const then = plain(plain(plain(before).again)[house])
      return then.open === true && then.round === open(house)?.round
    },
    save: () => ({ parties: [...partied], treasures: [...owned], again: Object.fromEntries([...calls].map(([house, call]) => [house, { ...call }])) }),
  }
}
