// What somebody says when something in their house is done: his pay somewhere in the middle, and then they want to know everything. No graphics.

// who: they have solvedAgain, more and cooled. talk: see smalltalk.js. troubles: see troubles.js.
// best: what happens once everything is perfect: { news, invited(), invite() }. pays(): hands over his pay, and says how long that takes.
// after(): back to business.
export function createThanks({ screen, session }, { who, troubles, talk, best, pays, after }) {
  const { problem, stillOpen } = troubles
  let cooled = false // whether his good work just calmed them down
  let repeats = 0 // how often he has solved something twice

  // steps: lines, 'pay', and anything else that happens in between.
  function says(steps, pay = pays) {
    const all = steps.map((step) => (step === 'pay' ? pay : typeof step === 'string' ? { speaker: who, text: step } : step))
    all.splice(steps.indexOf('pay') + 2, 0, ...talk.asking('paid'))
    if (cooled) all.unshift({ speaker: who, text: who.cooled[0] })
    cooled = false
    return all
  }
  // first: what happens before anybody says anything.
  function thank(steps, first = [() => 0.8]) {
    screen.converse([...first, ...says(steps)], { now: false, onEnd: () => (best.invited() ? best.invite() : after()) })
  }
  return {
    says,
    thank,
    // His good work did what no song could.
    calmed: (on = true) => (cooled = on),
    solved(id, first) {
      const { solved, solvedLate = solved } = problem(id)
      if (session().celebrated(troubles.house)) return thank(who.solvedAgain[repeats++ % who.solvedAgain.length], first)
      const lines = session().emergency(id)?.turned ? solvedLate : solved
      thank([...lines, ...(stillOpen().length ? [who.more[session().doneToday() % who.more.length]] : best.news)], first)
    },
  }
}
