// How Clean came to be and how he lost his best friend: the script, and what happens when.
import { sayingTakes } from './talk.js'

export const SPONGE = { name: 'Narrator', pitch: 118 }
export const GOLD_SPONGE = { name: 'The gold sponge', pitch: 118 } // the same one, once you know
export const LEMOM = { name: 'Lemom', pitch: 330 }
export const SODA_POP = { name: 'Soda Pop', pitch: 128 }
export const LITTLE_CLEAN = { name: 'Little Clean', pitch: 430 }
export const SMUDGE = { name: 'Smudge', pitch: 370 }
export const MAYOR = { name: 'The mayor', pitch: 160 }
export const CLEAN = { name: 'Clean', pitch: 290 }
export const CLEANER = { name: 'Cleaner', pitch: 150 }
export const FANS = { name: 'Fan club', pitch: 560 }

// Scenes, each with its beats. A beat is one thing happening, filmed its own way.
// before and after: seconds around the talking. card: what the suds say on the way in.
export const STORY = [
  { scene: 'kitchen', beats: [
    { beat: 'lemon', before: 1.1, after: 0.1, lines: [[SPONGE, 'This is the story of Clean. It starts with a lemon.']] },
    { beat: 'box', before: 0.3, after: 0.1, lines: [[SPONGE, 'She met some baking soda. Everyone said it would fizzle.']] },
    { beat: 'flirt', before: 0.2, after: 0.1, lines: [[SODA_POP, 'Is it me, or do we have chemistry?'], [LEMOM, 'Oh, squeeze me already!']] },
    { beat: 'hug', before: 2.3 },
    { beat: 'trip', before: 2.6, after: 2.2, lines: [[SPONGE, 'It did not fizzle.']] },
    { beat: 'born', before: 2.3, after: 1.4, lines: [[LEMOM, "Look at him. He's so..."], [SODA_POP, '...Clean.']] },
  ] },
  { scene: 'yard', card: ['Eight years later', 'He outgrew the bucket.'], beats: [
    { beat: 'friends', before: 0.4, after: 0.1, lines: [[SPONGE, 'Clean had a best friend. Everyone called him Smudge.']] },
    { beat: 'sign', before: 0.2, after: 0.1, lines: [[SPONGE, 'They had one bucket, one rag and one sign.']] },
    { beat: 'work', before: 0.3, after: 0.5, lines: [[SPONGE, 'Clean did the scrubbing. Smudge did the... supervising.']] },
    { beat: 'swear', before: 0.3, after: 1.9, lines: [[SMUDGE, 'Partners forever?'], [LITTLE_CLEAN, 'Squeaky swear!']] },
  ] },
  { scene: 'fair', card: ['The night before the town fair', 'Somebody had to clean up.'], beats: [
    { beat: 'night', before: 0.6, after: 0.2, lines: [[SPONGE, 'Clean scrubbed the whole fair. All night. Alone.']] },
    { beat: 'dawn', before: 2.2 },
    { beat: 'prize', before: 0.2, after: 0.4, lines: [[GOLD_SPONGE, "In the morning there was a prize: a gold sponge. That's me. Hi."]] },
    { beat: 'credit', before: 0.2, after: 0.3, lines: [[MAYOR, 'So! Who cleaned all this?'], [SMUDGE, '...I did.'], [LITTLE_CLEAN, 'WE did. Smudge?']] },
    { beat: 'snap', before: 1.5, after: 0.3, lines: [[SMUDGE, 'Smudge is gone. The name is CLEANER.'], [SMUDGE, "It's one better than Clean."]] },
    { beat: 'alone', before: 1.0, after: 0.9, lines: [[GOLD_SPONGE, "He held me so high. I've never felt so low."]] },
  ] },
  { scene: 'street', card: ['Eight more years later', 'Same rag.'], beats: [
    { beat: 'walk', before: 2.6 },
    { beat: 'splash', before: 2.6 },
    { beat: 'taunt', before: 0.3, after: 0.1, lines: [[CLEANER, 'Oh! Clean. I thought you were part of the puddle.'], [FANS, "HE'S SO SHINY!"], [CLEANER, 'Still just the one rag? Adorable.']] },
    { beat: 'leave', before: 1.7 },
    { beat: 'vow', before: 1.5, after: 2.2, lines: [[CLEAN, "I'll show you how clean I can be."]] },
  ] },
]
// What goes through his head on the way in, for somebody who just started playing.
export const DAYDREAM = ['Sniff... LEMON?', 'That smell. It all started with that smell.']
// What somebody new gets told, one at a time. home: in his own room. away: he came to help a friend.
const WALK = '<kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> walks, and the mouse looks around'
export const LESSONS = {
  home: { walk: WALK, rub: 'Walk up to the desk, <kbd>hold click</kbd> and rub. He\'s ticklish' },
  away: {
    walk: WALK,
    rub: 'Point at anything dirty, <kbd>hold click</kbd> and rub. It counts for both of you',
    hand: '<kbd>E</kbd> grabs, opens and talks. Everything in here talks. Sorry about that',
    wave: '<kbd>V</kbd> waves at <b>NAME</b>. If they wave back, stand REALLY close',
  },
}
export const INVITED = { title: 'You\'re invited!', blurb: 'A friend of yours has a terrible mess. Pick your soap, your foam and your smell, and slide right in.', go: 'Clean alone' }
export const THE_END = ['Behind the laundromat', 'The filthiest room in town.']

const CARD = 2.3 // seconds a card stays up
const SUDS = 0.55 // seconds for the suds to open or close

// Works out what is going on at any moment. at() always gives the same answer for the same second, so skipping ahead is easy.
export function tell(story) {
  const beats = []
  let clock = 0
  story.forEach(({ scene, card, beats: parts }) => {
    if (card) clock += CARD
    const from = clock
    const mine = parts.map(({ beat, before = 0, after = 0, lines = [] }, i) => {
      const start = clock
      clock += before + (card && !i ? SUDS : 0) // nobody talks behind the suds
      const said = lines.map(([who, text]) => {
        const line = { who, text, from: clock, takes: sayingTakes(text) }
        clock += line.takes
        return line
      })
      clock += after + (i === parts.length - 1 ? SUDS : 0)
      return { scene, beat, start, length: clock - start, lines: said, card, from: card ? from - CARD : from, opens: from }
    })
    for (const beat of mine) beats.push({ ...beat, closes: clock })
  })
  const length = clock
  // Each beat, each line that isn't right on its heels, and each card.
  const stops = [...new Set([...beats.flatMap(({ start, from, lines }) => [from, start, ...lines.map((line) => line.from).filter((when) => when > start + 0.7)]), length])].sort((a, b) => a - b)
  return {
    length,
    // Where to go for the next line, or the next thing that happens.
    next: (seconds) => stops.find((stop) => stop > seconds + 0.001) ?? length,
    at(seconds) {
      const now = beats.findLast(({ start }) => seconds >= start) ?? beats[0]
      const line = now.lines.find(({ from, takes }) => seconds >= from && seconds < from + takes) ?? null
      const step = now.lines.findLastIndex(({ from }) => seconds >= from) // which line was last to start, or -1
      // The suds close over the end of a scene, hold a card, and open on the next.
      const closing = 1 - (now.closes - seconds) / SUDS
      const opening = now.card ? 1 - (seconds - now.opens) / SUDS : 0
      const suds = Math.min(1, Math.max(0, closing, opening))
      const next = closing > 0 ? beats.find(({ from }) => from >= now.closes - 0.001) : null
      return { scene: now.scene, beat: now.beat, time: seconds - now.start, length: now.length, line, step, since: seconds - (now.lines[step]?.from ?? now.start), suds, card: (closing > 0 ? next : now)?.card ?? null }
    },
  }
}
