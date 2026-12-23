// Money in funny places: looks, grabs, and lets the owner have an opinion about it.

// Whether something is right in front of him, and how far. far: as far as he can see or reach.
export const inReach = (ray, { center, radius }, far = 2.95) => {
  const along = center.clone().sub(ray.origin).dot(ray.direction)
  return along > 0 && along < far && ray.distanceToPoint(center) < radius ? along : null
}

// nooks: { id, who, words, center, radius, from, open(), restless(full), ready() }. ready: some are behind something else first.
export function createNooks({ clean, particles, pocket, save, say, screen, session, sound }, nooks) {
  const hidden = new Set()
  const findable = ({ id, ready }) => hidden.has(id) && (ready?.() ?? true)
  let glint = 2
  function search(nook) {
    nook.open()
    const amount = session().find(nook.id)
    clean.reachFor(() => nook.center, 0.6)
    sound.fwump()
    if (!amount) return
    say(nook.who, 'found')
    pocket(nook.from, amount)
    particles.stars(nook.from, 16, 0.4)
    screen.hint(`You found <b>$${amount}</b>! Finders keepers`, 5)
    save()
  }
  return {
    // The hiding place he's looking at, if there's still something in it: { words, run }.
    at(ray, far, seen = () => true) {
      const [found] = nooks.filter((nook) => findable(nook) && seen(nook)).map((each) => ({ each, along: inReach(ray, each, Math.min(2.95, far + 0.2)) })).filter(({ along }) => along).sort((a, b) => a.along - b.along)
      return found ? { words: found.each.words, run: () => search(found.each) } : null
    },
    // They give themselves away, a little. near: which ones he could notice from here.
    update(dt, near = () => true) {
      hidden.clear()
      for (const id of session().hidden()) hidden.add(id)
      for (const { id, restless } of nooks) restless(hidden.has(id))
      const shy = nooks.filter((nook) => near(nook) && findable(nook))
      if (shy.length && (glint -= dt) < 0) {
        glint = 2.6 + Math.random() * 2
        particles.stars(shy[Math.floor(Math.random() * shy.length)].from, 2, 0.16)
      }
    },
  }
}
