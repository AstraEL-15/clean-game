// The novel Smidge is writing. He makes a note of everything, and every night the notes become a page. No graphics.
import { NOVEL } from './smidgelines.js'

const MOST = 3 // things on one page, or nobody would listen to the end
const IMPORTANT = ['boss', 'sofa', 'job', 'solved', 'rank', 'tipped', 'crash', 'flop', 'wrung', 'night'] // what goes in first
const plain = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {})
const isPage = (it) => Number.isInteger(it?.chapter) && typeof it.title === 'string' && Array.isArray(it.lines) && it.lines.every((line) => typeof line === 'string')
const listed = (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0])

// saved: what save() gave.
export function createNovel(saved) {
  const was = plain(saved)
  let last = isPage(was.last) ? was.last : null
  let pages = last ? last.chapter : 0
  let night = last && Number.isFinite(was.night) ? was.night : null
  let unread = Boolean(last) && was.unread === true
  let notes = (Array.isArray(was.notes) ? was.notes : []).filter((each) => Array.isArray(each) && IMPORTANT.includes(each[0]))
  // Another one every time, in turns, so nothing comes back soon.
  const pick = (list, more = 0) => list[(pages * 7 + more) % list.length]

  return {
    // what: see NOVEL. it: who or what it was about.
    note(what, it = '') {
      if (!IMPORTANT.includes(what) || notes.some(([a, b]) => a === what && b === it)) return
      notes.push([what, it])
    },
    // The page about the day that's over. friends: who was there instead of him.
    write({ day, friends = [] }) {
      if (day === night) return last
      const best = [...notes].sort((a, b) => IMPORTANT.indexOf(a[0]) - IMPORTANT.indexOf(b[0])).slice(0, friends.length ? MOST - 1 : MOST)
      const middle = best.map(([what, it], i) => pick(NOVEL[what], i).replaceAll('{it}', it))
      if (friends.length) middle.push(pick(friends.length > 1 ? NOVEL.friends : NOVEL.friends.slice(0, 1)).replaceAll('{it}', listed(friends)))
      if (!middle.length) middle.push(pick(NOVEL.nothing))
      last = { chapter: pages + 1, title: pick(NOVEL.titles), lines: [...(middle.length < MOST ? [pick(NOVEL.opens)] : []), ...middle, pick(NOVEL.ends)] }
      pages++
      night = day
      unread = true
      notes = []
      return last
    },
    read() {
      unread = false
      return last
    },
    get unread() { return unread },
    get last() { return last },
    get pages() { return pages },
    save: () => ({ last, night, unread, notes }),
  }
}
