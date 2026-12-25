// Everything that's wrong at a house where more than one thing can be: which part comes next, and what it all looks like. No graphics.

// job: from JOBS, with its problems. Each has { id, tasks, patches, pick, picks }.
export function createTroubles({ session }, job) {
  const problem = (id) => job.problems.find((each) => each.id === id)
  // The one that came back, if any: { problem, round }.
  const again = () => session().trouble(job.id)
  const messes = Object.fromEntries(job.problems.flatMap(({ id, patches = [] }) => patches.map((mess) => [mess.id, { ...mess, problem: id }])))
  return {
    house: job.id,
    problem,
    again,
    messes, // by id, and each of them says what problem it's part of
    perMess: (tell) => Object.fromEntries(Object.values(messes).map((mess) => [mess.id, tell(mess)])),
    withTask: (task) => job.problems.find(({ tasks }) => tasks.some(({ id }) => id === task)),
    stillOpen: () => session().problems(job.id).filter(({ solved }) => !solved),
    // The next thing to do about the problem he picked, or undefined.
    next: () => problem(session().chosen())?.tasks.find(({ id }) => session().cleanliness(id) < 1)?.id,
    // What they say about a problem. If it's back, that's something else every time.
    pickLine: ({ id, pick, picks }) => (again()?.problem === id ? picks[(again().round - 1) % picks.length] : pick),
  }
}

// places: whatever can be dirty, by id. messes: from createTroubles(), if some of it is part of a problem.
export function createSoil({ session }, places, messes = {}) {
  let looks = {}
  let grown = {}
  // One mess, the way it is now. Cleaner leaves glitter, and an emergency that got as big as it gets leaves more than usual.
  function soil(id) {
    const more = session().emergency(messes[id]?.problem)?.grew && grown[id]
    places[id].soil(session().dirtPicture(id), session().ruined(id) ? looks.glitter : more || looks[id], session().cleanliness(id) === 1)
  }
  return {
    soil,
    // What everything looks like today: mess and grown, from open() in jobs.js.
    made: (mess, bigger = {}) => ([looks, grown] = [mess, bigger]),
    show() {
      for (const id of Object.keys(places)) session().has(id) ? soil(id) : places[id].clear()
    },
  }
}
