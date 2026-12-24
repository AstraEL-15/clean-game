// What a house is like the morning after Cleaner was in it: his prints on the floor, what they say about it, and what's on the list.
import { AFTERMATH, LIST, NEXT } from './mischieflines.js'
import { JOBS } from './jobs.js'
import { worksFor } from './homes.js'
import { WARES } from './stolenlines.js'
import { SPOILS } from './glitter.js'
import { THANKS } from './rival.js'
import { createPrints, stepsAlong } from './starprints.js'

// line(voice, kind): the next thing out of a list of lines.
export function createAftermath(game, crew, line) {
  const { screen, session } = game
  const prints = createPrints(60)
  prints.root.visible = false
  crew.add(prints.root)
  const says = (house, kind) => line({ name: `glitter at ${house}`, ...AFTERMATH[house] }, kind)
  // What he's up to, if it's still there to see. at: the place Clean is in.
  const here = (at) => {
    const act = session().mischief()
    return act?.kind === 'dirties' && act.house === at ? act : null
  }
  const stolen = (house) => session().mischief()?.kind === 'steals' && session().mischief().house === house
  return {
    // Clean just got here.
    show(at) {
      const act = here(at)
      prints.root.visible = Boolean(act && !act.soaped)
      if (prints.root.visible) prints.lay(stepsAlong(SPOILS[at].steps), game.home().plan.ground)
    },
    showAll: () => (prints.root.visible = true),
    // The first thing anybody says about it. Says whether there was anything to say. from: where he came from.
    greets(at, from) {
      const act = here(at)
      if (from !== 'town' || !act || act.tidy || session().chosen() || session().friend(at)?.upset) return false
      screen.say(JOBS[at].who, says(at, 'found'))
      screen.hint(NEXT[SPOILS[at].surface], 14)
      return true
    },
    // What to do about it, or nothing if that isn't his work.
    next: (id) => (session().ruined(id) ? NEXT[id] : undefined),
    // It's all gone. house: whose it was.
    restored({ house, amount }) {
      const { center } = game.home().pokeables.find(({ who }) => who === JOBS[house].who) ?? {}
      screen.add(JOBS[house].who, says(house, 'thanks'))
      game.pocket((center ?? game.mouthSpot()).clone(), amount)
      game.sound.register()
      const act = here(house)
      screen.hint(act && !act.soaped ? LIST.chase : 'All gone! As if he was never here', 12)
    },
    // The same on the sticky note, one line for each half of it. house: whose note it is.
    list(house) {
      if (stolen(house)) return [{ words: WARES.win(JOBS[house].who.name), done: false, kind: 'picked' }]
      const act = here(house)
      return act ? [{ words: SPOILS[house].words, done: act.tidy, kind: 'picked' }, { words: LIST.car, done: act.soaped, kind: 'picked' }] : []
    },
    // A note that's only about this, or null.
    note(house) {
      if (stolen(house)) return { title: WARES.title, day: session().day(), tasks: this.list(house), pays: THANKS, note: session().doneForToday() || !worksFor(session()) ? '' : WARES.instead }
      const act = here(house)
      return act && { title: LIST.title, day: session().day(), tasks: this.list(house), ...(act.tidy ? { sum: LIST.sum } : { pays: THANKS }), note: session().doneForToday() || session().problems(house).every(({ solved }) => solved) ? '' : LIST.instead }
    },
  }
}
