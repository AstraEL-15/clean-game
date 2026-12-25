// The sticky note: what there is to do, for whom, and what it pays. No graphics.
import { houseOf, placesOf, worksFor } from './homes.js'
import { JOBS } from './jobs.js'

// aftermath: what Cleaner left behind, see aftermath.js. remembers(place): the chores that were done there when he left, if he ever was there.
export function createJobList(game, { aftermath, remembers }) {
  const { screen, session } = game
  let settling = false // whether they're still talking about the job he just did

  // The board on the square, when that's all there is to do.
  function board() {
    const notes = session().board()
    return {
      title: 'The job board', day: session().day(), sum: notes.length > 1 ? `$${notes[0].pays} each` : `Pays $${notes[0].pays}`, note: 'On the square in town',
      tasks: notes.map(({ house, problem }) => ({ words: JOBS[house].problems.find(({ id }) => id === problem).words, done: false, kind: 'problem' })),
    }
  }
  // Everything wrong in a house, with the one he picked opened up. extra: what Cleaner did there.
  function troubles(job, problems, extra, did) {
    const left = problems.filter(({ solved }) => !solved)
    return {
      title: job.list, day: session().day(),
      tasks: [
        { words: job.words, done: true, kind: 'problem' },
        ...extra,
        ...problems.flatMap(({ id, solved, chosen, again }) => {
          const { words, tasks } = job.problems.find((problem) => problem.id === id)
          return [{ words: again ? `${words}. ${job.perfect.back}` : words, done: solved, kind: chosen ? 'picked' : 'problem' }, ...(chosen ? tasks.map((task) => ({ words: task.words, done: did(task.id), kind: 'task' })) : [])]
        }),
      ],
      pays: left[0].pays,
      note: left.length > 1 ? `<kbd>Tab</kbd> ${session().chosen() ? 'pick another' : 'pick one'}` : session().chosen() ? '' : '<kbd>Tab</kbd> pick it',
    }
  }
  // Nothing is wrong there any more. First there's a party, then a prize, and then only Clean himself wants to read about it. here: whether he's in that house.
  function perfect(job, problems, here) {
    const { party, prize, all } = job.perfect
    const todo = !session().celebrated(job.id) ? party : session().treasure(job.id) === 'open' ? prize : null
    if (!todo && !here) return null
    const solved = [job, ...problems.map(({ id }) => job.problems.find((problem) => problem.id === id))].map(({ words }) => ({ words, done: true, kind: 'problem' }))
    return {
      title: job.list, day: session().day(), tasks: [...solved, ...(todo ? [{ words: todo, done: false, kind: 'picked' }] : [])],
      sum: todo ? 'Pays a surprise' : all, paid: !todo,
      note: todo ? '' : session().board().length ? 'Somebody left a note on the job board, on the square' : 'If something breaks again, it hangs on the job board',
    }
  }

  return {
    // He just finished a job, and they'd like to talk about that first.
    settles: () => void (settling = true),
    // What it says now, or null if there's no note. onCall: the job somebody is on the phone about. wages, owed: money for the last one that
    // isn't in his pocket yet. mess: how many times he messed this place up again.
    note({ onCall, wages, owed, mess }) {
      const at = game.at()
      const jobs = session().jobs()
      // The house he's in. Anywhere else, the one that needs him most.
      const hit = !session().chosen() && !Object.values(jobs).includes('accepted') && session().mischief()?.house
      const needy = jobs[houseOf(at)] ? houseOf(at) : hit || worksFor(session(), game.equipped)
      if (!needy && !onCall && session().board().length) return board()
      const id = needy ?? Object.keys(jobs).at(-1)
      const job = JOBS[id]
      if (!job || onCall) return null
      const here = houseOf(at) === id
      const { chores } = game.home()
      const did = (task) => (here && Object.hasOwn(chores, task) ? session().cleanliness(task) === 1 : placesOf(id).some((place) => remembers(place)?.includes?.(task)))
      const paid = jobs[id] === 'done'
      if (!screen.talking) settling = false
      if (paid && !wages && !owed && !(here && settling)) {
        const problems = session().problems(id)
        const wrong = problems.some(({ solved }) => !solved)
        // Something else comes first.
        const extra = aftermath.list(id).filter(({ done }) => !done)
        const partying = here && !wrong && !session().celebrated(id)
        const chasing = here && wrong && extra.length === 1 // that part is out in town
        if (extra.length && !session().chosen() && !partying && !chasing) return aftermath.note(id)
        if (wrong) return troubles(job, problems, extra, did)
        if (session().perfect(id)) return perfect(job, problems, here)
      }
      if (paid && (at !== id || mess || !job.tasks.every((task) => did(task.id)))) return null
      return { title: job.list, pays: job.pays, paid: paid && !wages, tasks: job.tasks.map(({ id: task, words }) => ({ words, done: did(task) })), note: game.equipped(id) ? '' : job.lacking }
    },
  }
}
