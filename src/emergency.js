// Trouble that gets bigger while nobody does anything about it. It can't be failed: it only gets sillier. No graphics.

const plain = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {})

// task: what is finished once it's over. starts: how big it is when it begins, up to 1. grows: seconds from there to as big as it gets, if it does.
// was: what save() gave last time, on whichever day that was.
export function createEmergency({ task, starts, grows = Infinity }, was) {
  const { size: before, underway: on, over: done, turned: since } = plain(was)
  let over = done === true
  let underway = on === true && !over
  let size = underway ? Math.min(1, Math.max(0.01, Number.isFinite(before) ? before : starts)) : 0
  let held = false
  let turned = Number.isInteger(since) && since > 0 ? since : 0 // the last day it got as big as it gets
  return {
    task,
    // grew: whether it ever got that big, which leaves a bigger mess behind. turned: whether that was today.
    look: (day) => ({ size, underway, over, turned: turned === day, grew: turned > 0 }),
    begin() {
      if (underway || over) return false
      size = starts
      held = false
      return (underway = true)
    },
    // While somebody has got hold of it, it can't get any bigger.
    hold: (on) => (held = on),
    held: () => held,
    // How big it is by now, according to somebody else. today: it got that big today. Says whether that's news.
    now(amount, today) {
      if (!underway) return false
      size = Math.min(1, Math.max(0.001, amount))
      const news = Boolean(today) && turned !== today
      if (news) turned = today
      return news
    },
    // Says whether that was the moment it got as big as it gets.
    grow(dt, day) {
      if (!underway || held || size === 1) return false
      size = Math.min(1, size + (dt * (1 - starts)) / grows)
      if (size < 1) return false
      const news = turned !== day
      turned = day
      return news
    },
    // Says whether that was the end of it.
    soothe(amount) {
      if (!underway) return false
      size = Math.max(0, size - amount)
      if (size > 0) return false
      underway = false
      return (over = true)
    },
    // Nobody lets it burn all night. In the morning, it starts from the beginning.
    rest() {
      held = false
      underway = false
      size = 0
    },
    save: () => ({ size, underway, over, turned }),
  }
}
