// Which key does what. The whole game thinks in the keys it was written with, and this translates: what he pressed, into what it means. No graphics.

// The key it was written with, what that's called, what it does, and whether another key does the same as long as nobody changed it.
export const KEYS = [
  ['KeyW', 'W', 'walk forward'], ['KeyS', 'S', 'walk back'], ['KeyA', 'A', 'walk left'], ['KeyD', 'D', 'walk right'],
  ['ShiftLeft', 'Shift', 'run', 'ShiftRight'], ['Space', 'Space', 'jump, swim up'], ['KeyC', 'C', 'belly-slide, swim down'],
  ['KeyE', 'E', 'talk, grab, throw, doors'], ['KeyF', 'F', 'eat or use something'], ['Tab', 'Tab', 'pick a problem'], ['KeyQ', 'Q', 'find dirt'], ['KeyP', 'P', 'phone'],
  ['Digit1', '1', 'rag'], ['Digit2', '2', 'spray'], ['Digit3', '3', 'vacuum'], ['Digit4', '4', 'duster'], ['Digit5', '5', 'power washer'],
  ['KeyV', 'V', 'wave'], ['KeyX', 'X', 'point'], ['KeyM', 'M', 'microphone'], ['KeyZ', 'Z', 'call Smidge'], ['KeyL', 'L', 'go limp'],
  ['KeyH', 'H', 'high note'], ['KeyG', 'G', 'sing'], ['KeyT', 'T', 'tickle your nose'], ['KeyB', 'B', 'bless a finished job'], ['KeyR', 'R', 'new mess'],
].map(([id, name, words, also]) => ({ id, name, words, also }))

// Those belong to the browser, or to the menu.
const taken = (code) => typeof code !== 'string' || !code || /^(Escape|Meta|Control|Alt|OS|F\d|ContextMenu|Unidentified)/.test(code)
const ARROWS = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' }
const called = (code, label) => ARROWS[code] ?? KEYS.find(({ id, also }) => (id === code || also === code) && id.length > 4 && !/^Digit/.test(id))?.name ?? (String(label ?? '').trim().slice(0, 12) || code)
const nice = (name) => (name.length === 1 ? name.toUpperCase() : name)

export function createKeys(saved) {
  const now = new Map() // by id: { code, label }
  const reset = () => KEYS.forEach(({ id, name }) => now.set(id, { code: id, label: name }))
  reset()
  const moved = (id) => now.get(id).code !== id
  const doing = (code) => KEYS.find(({ id }) => now.get(id).code === code)?.id ?? null

  function load(was) {
    if (!was || typeof was !== 'object' || Array.isArray(was)) return
    for (const { id } of KEYS) {
      const { code, label } = was[id] ?? {}
      if (!taken(code) && typeof label === 'string') now.set(id, { code, label: nice(called(code, label)) })
    }
    // Two jobs for one key, or none for another: then it's nobody's settings.
    if (new Set([...now.values()].map(({ code }) => code)).size < KEYS.length) reset()
  }
  load(saved)

  return {
    // What this key means, as the one the game was written with. Null: nothing, now.
    means(code) {
      const does = doing(code)
      if (does) return does
      const was = KEYS.find(({ id, also }) => id === code || also === code)
      return !was || (was.also === code && !moved(was.id)) ? code : null
    },
    // What a hint should call a key: 'E', or 'hold E'. Anything that isn't a key stays what it is.
    says(text) {
      const [, hold = '', name] = /^(hold )?(.*)$/i.exec(text)
      const key = KEYS.find((each) => each.name === name)
      return key ? hold + now.get(key.id).label : text
    },
    // Another key for this. If that one already did something, they swap: { swapped }. False if it can't be used.
    set(id, code, label) {
      if (!now.has(id) || taken(code)) return false
      const was = now.get(id)
      const other = doing(code)
      now.set(id, { code, label: nice(called(code, label)) })
      if (!other || other === id) return { swapped: null }
      now.set(other, was)
      return { swapped: other }
    },
    list: () => KEYS.map(({ id, words }) => ({ id, words, label: now.get(id).label })),
    get changed() { return KEYS.some(({ id }) => moved(id)) },
    reset,
    save: () => Object.fromEntries(KEYS.filter(({ id }) => moved(id)).map(({ id }) => [id, { ...now.get(id) }])),
  }
}
