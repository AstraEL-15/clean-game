// What a guest brings home. Whatever gets finished while he's in somebody else's town also counts in his own, if he had got that far there. Plain data, no graphics.

// own: { records, at }, the way he left his own town. event: 'paid' or 'solved', see session.js. place, record: where he is, and what it looks like by now.
// Gives his own town back, the way it is from now on.
export function bringsHome(own, event, { place, record }) {
  const { pockets } = own.records
  const { jobs = {}, solved = [] } = pockets
  if (event.type === 'solved') {
    if (jobs[event.house] !== 'done' || solved.includes(event.problem)) return own
    return town(own, { ...pockets, solved: [...solved, event.problem] }) // whatever is solved is clean, so nothing else has to change
  }
  if (event.type !== 'paid' || jobs[event.job] !== 'accepted') return own
  const { surfaces, loose, bin } = record.room
  const was = own.records[place]
  const room = { ...was?.room, surfaces, loose, bin }
  return town(own, { ...pockets, jobs: { ...jobs, [event.job]: 'done' } }, { [place]: { ...was, version: 1, mess: record.mess, done: record.done, room } })
}
const town = (own, pockets, places) => ({ ...own, records: { ...own.records, ...places, pockets } })

// Of everything he got told in a friend's town, he keeps how things work. Who he met there still has to introduce themselves at home.
// before: what he had been told at home, the way a save has it. now: a Map with everything since.
const KNOW_HOW = /^(learned .+|bothered by .+|sneezed|sneezed on something|feathers tickle|first night|flopped|sang by himself)$/
export function knowsNow(before, now) {
  const mine = Array.isArray(before) ? before.filter(Array.isArray) : []
  const had = new Set(mine.map(([what]) => what))
  return [...mine, ...[...now].filter(([what]) => !had.has(what) && KNOW_HOW.test(what))]
}
