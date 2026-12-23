// Buying things. Sir Plus never sells anything that would cost Clean his next tool. No graphics.
import { WARES } from './wares.js'

// was: what save() gave last time. covered(tool): whether he has something else that does the same.
export function createTrade(was, covered = () => false) {
  const mine = new Set(WARES.filter(({ id, gives }) => !gives && Array.isArray(was) && was.includes(id)).map(({ id }) => id))
  const find = (id) => WARES.find((ware) => ware.id === id)
  // The next tool he'll need, and hasn't got.
  const next = () => WARES.find(({ id, tool }) => tool && !mine.has(id) && !covered(tool))
  // Whether he can have it: { id, price, state }. state: 'yours to buy', 'sold', 'short' of some dollars, or 'saving' for something he needs more.
  function offer(id, money) {
    const { price, tool } = find(id) ?? {}
    if (!price) return null
    if (mine.has(id)) return { id, price, state: 'sold' }
    if (money < price) return { id, price, state: 'short', short: price - money }
    const first = next()
    if (first && first.id !== id && money - price < first.price) return { id, price, state: 'saving', for: first.id, short: first.price + price - money }
    return { id, price, state: 'yours to buy', ...(tool && { tool }) }
  }
  return {
    offer, next: () => next()?.id ?? null,
    // Says what it was, or null.
    buy(id, money) {
      if (offer(id, money)?.state !== 'yours to buy') return null
      const ware = find(id)
      if (!ware.gives) mine.add(id)
      return ware
    },
    tools: () => WARES.filter(({ id, tool }) => tool && mine.has(id)).map(({ tool }) => tool),
    save: () => [...mine],
  }
}
