// A pretend network between a few computers: slow, forgetful, or cut off. Time only goes by in pass().
export function createNetwork({ delay = 0.05, jitter = 0, loses = 0, seed = 1 } = {}) {
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const ends = new Map() // by name: who gets it
  const cut = new Set()
  let air = []
  let now = 0
  const network = {
    delay, jitter, loses,
    sent: 0, bytes: 0,
    plug: (name, hears) => ends.set(name, hears),
    unplug: (name) => ends.delete(name),
    cut: (name, on = true) => (on ? cut.add(name) : cut.delete(name)),
    send(from, to, raw) {
      const text = JSON.stringify(raw)
      network.sent++
      network.bytes += text.length
      if (random() < network.loses) return
      air.push({ at: now + network.delay + random() * network.jitter, from, to, text })
    },
    pass(dt) {
      now += dt
      const due = air.filter(({ at }) => at <= now).sort((a, b) => a.at - b.at)
      air = air.filter(({ at }) => at > now)
      for (const { from, to, text } of due) if (!cut.has(from) && !cut.has(to)) ends.get(to)?.(from, JSON.parse(text))
    },
  }
  return network
}
