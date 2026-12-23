// The day she went to look at the pool: what everybody says, and what it leaves behind. Plain data, no rules.
import { OUTSIDE } from './herhouse.js'
import { POOLINA } from './herlines.js'
import { across, blobs, cloudy, randomFrom, scratched, smooth, writeInDust } from './messes.js'

// What Ms. Germaphobe says about it. She's a cotton swab, and cotton remembers.
export const HER_SWIM = {
  edge: ['I am only LOOKING at it. Looking is DRY.', 'It is WATER, Clean. Water is just soap that gave UP.', 'I brought no towel. I will not NEED a towel. I am STANDING here.'],
  slips: ['One finger. ONE. For SCIENCE. ...WHOA. WHOA WHOA WHOA!'],
  soaked: ['I am IN it! It is TOUCHING me! On ALL SIDES! That is how water WORKS!'],
  // While she gets bigger: from how big on.
  swells: [
    { at: 0.3, text: 'I am made of COTTON, Clean! Do you know what cotton DOES?!' },
    { at: 0.46, text: 'Is the pool getting smaller, or am I getting BIGGER? Do NOT answer that!' },
    { at: 0.64, text: 'I can feel a LEAF. It is IN me. We are ONE now.' },
    { at: 0.82, text: 'I can see over the FENCE! The neighbors have DUST!' },
  ],
  drank: ['BLUB. That was the last of it. The pool is EMPTY. I am the pool NOW.'],
  dip: ['Somebody get me OUT! Not with your HANDS! ...FINE! With your HANDS!', 'There is a frog in here! He asked me for RENT!', 'I said NO SWIMMING! It is on the SIGN! I WROTE the sign!', 'Do not pull the plug! ...There is a PLUG?!'],
  // From far away, all through the house.
  calls: ['I am IN the pool! The pool is IN ME! HURRY! But wipe your FEET!', 'HEEELP! POLITELY! HEEELP!', 'GLUG. That was not me. That was the POOL.'],
  gloves: ['NOT with THOSE gloves! Those gloves have touched a DOORKNOB! ...GLUG. Fine. FINE! TOUCH ME!'],
  pulled: ['I am being CARRIED! Like a BAGUETTE! Do NOT squeeze me! ...SQUEEZE ME!'],
  wrung: ['PFFFT! That was my MORNING TEA!', 'To the LEFT! Mind the tulips! ...We have TULIPS now?!', 'I am a FOUNTAIN! I am a very DIGNIFIED fountain!', 'TWIST me! I can feel my TOES! I do not HAVE toes!', 'There goes the LEAF! Goodbye, leaf! WRITE to me!'],
  indoors: ['NOT in the HOUSE! Those are DRY floors! They have been dry for NINE YEARS!', 'OUTSIDE! Wring me OUTSIDE! Like a CIVILIZED rag!'],
  nearly: ['One more! There is a SPOONFUL in my left ear!'],
  splashes: ['Sorry! SO sorry! That is POOL!', 'That was not me! That was SUMMER!'],
  back: ['NOT back IN there! I was nearly a PERSON again!'],
  dry: ['I was OUTSIDE. I was WET. And I am still HERE! Do not tell ANYBODY. Tell EVERYBODY!'],
  puffy: ['I am dry! I am... why do my ELBOWS touch? Oh no. I have gone FLUFFY!'],
  puffed: ['Do not look at me. Today I am a PILLOW.', 'It goes down overnight. Cotton REMEMBERS. But it also FORGIVES.', 'My bubble is TIGHT. I had to breathe out to get in.'],
  swim: ['I am SWIMMING! I am DRY! BOTH! At ONCE!', 'This is the BACKSTROKE. My back is in here WITH me.', 'The water can LOOK at me. It can not TOUCH me. We are in LOVE.', 'Lap FOUR! I have not moved! It STILL counts!'],
  // When he starts on something else in the meantime.
  firstWater: ['I am SOAKING! Do ME first! The dust can not even SWIM!', 'One disaster at a TIME! The WET one first!'],
}

// How Poolina takes it.
export const POOL_MOODS = {
  soaking: ['She is DRINKING me! With her HEAD!', 'My first swimmer in nine years, and she is taking me HOME with her!', 'I am down to my ankles, honey! I do not HAVE ankles!'],
  empty: ['Oh, I feel LIGHT. And a little slimy. Do not look at my BOTTOM, honey.', 'So this is what is under all that water. ME.'],
  proud: ['I have a SWIMMER! A regular! She never even gets WET!', 'She did four laps today. She did not move. I am so PROUD of her.', 'I took the NO WATER sign to heart for YEARS. Look at me NOW.'],
}

// He lives in the wet bit. He thinks he owns the wet bit.
export const CROAKLEY = {
  name: 'Croakley',
  pitch: 112,
  whileCleaning: [
    { at: 0.02, text: 'Excuse me. This is my PUDDLE. I have had it for ten MINUTES.' },
    { at: 0.5, text: 'You are vacuuming up my LIVING ROOM. That was a good lily. It had a VIEW.' },
    { at: 1, text: 'Fine. I will move back into the BATHTUB. Do NOT tell her. Ribbit.' },
  ],
  waiting: ['Take your time. I am waiting for a kiss. Or a FLY. A fly would be better.'],
}
// The lawn waited nine years for a drink, and then she came up.
export const FLORA = {
  name: 'Flora Carpet',
  pitch: 345,
  poked: ['I was a SEED for nine YEARS! It was very DARK and I had nobody to TALK to!', 'Wall to wall! That is how I grow! Wall! To! WALL!', 'We all came up at ONCE! It is very CROWDED! I LOVE it!', 'She watered us with her HAIR. I am going to tell my petals about it.'],
  wiped: ['Ooh! You did my LEAVES! They are like my ARMPITS!'],
  sprayed: ['YES! MORE! I am going to be a TREE!'],
  vacuumed: ['My POLLEN! That took me all MORNING!'],
  thrown: ['A PRESENT! Is it a BEE? It is never a BEE.'],
  dusted: ['ACHOO! That was MY pollen! In MY nose!'],
}
const LINER = {
  ...POOLINA,
  whileCleaning: [
    { at: 0.02, text: 'Ooh, that is COLD! Do the corners, honey! Nobody ever does my CORNERS!' },
    { at: 0.5, text: 'Did she write that on me? In SLIME? She has such LOVELY handwriting.' },
    { at: 1, text: 'Look at me! I have not been this blue since the STORE! Turn on the HOSE!' },
  ],
  waiting: ['Down here, honey. At the bottom. We have all been at the bottom.'],
  stuck: ['That is ALGAE, sweetie. It gets attached. SPRAY it!'],
}

// Green, everywhere she wasn't sitting. grew: she sat there for a long time, and somebody's chewing gum came loose.
export function makeSlime(seed, size, grew) {
  const random = randomFrom(seed * 41 + 5)
  const { width, height } = size
  const seat = { x: width / 2, y: height * 0.63, r: grew ? 0.45 : 0.33 }
  const text = grew ? 'MORE HELP' : 'HELP'
  const tall = grew ? 0.25 : 0.3
  const inWriting = scratched(writeInDust(text, width / 2 - (text.length * tall * 0.86) / 2, 0.13, tall, random), 0.036)
  // Two hands, on their way out.
  const hands = scratched([-1, 1].flatMap((side) => [-0.2, 0, 0.2].map((lean) => [[seat.x + side * (seat.r + 0.2), seat.y + 0.12], [seat.x + side * (seat.r + 0.2) + lean * 0.5, seat.y - 0.1]])), 0.032)
  const algae = blobs(Array.from({ length: 9 }, (_, i) => ({ x: 0.2 + ((i * 0.618) % 1) * (width - 0.4), y: i % 3 ? height - 0.16 - random() * 0.24 : 0.56 + random() * 0.4, radius: 0.09 + random() * 0.09, wobble: random() * 6 })).filter(({ x, y }) => Math.hypot(x - seat.x, y - seat.y) > seat.r + 0.12))
  const gum = grew ? blobs([[0.3, 0.8, 0.11], [width - 0.34, 0.72, 0.13], [width * 0.24, height - 0.2, 0.1], [width - 0.5, height - 0.26, 0.09]].map(([x, y, radius], i) => ({ x, y, radius, wobble: i * 2 }))) : () => 0
  const sat = (x, y) => smooth(seat.r + 0.05, seat.r - 0.05, Math.hypot(x - seat.x, y - seat.y) + 0.035 * Math.sin(Math.atan2(y - seat.y, x - seat.x) * 11))
  return {
    critters: [], crumbs: [],
    sticky: (x, y) => sat(x, y) < 0.3 && Math.max(algae(x, y), gum(x, y)) > 0.34,
    dirt(x, y) {
      const edge = Math.min(x, y, width - x, height - y) + (cloudy(x * 4, y * 4 + seed) - 0.6) * 0.2
      const film = smooth(0, 0.12, edge) * (0.55 + 0.34 * cloudy(x * 4 + seed, y * 4) + 0.14 * cloudy(x * 17, y * 17))
      return Math.max(film * (1 - 0.95 * Math.max(inWriting(x, y), hands(x, y))), Math.max(algae(x, y), gum(x, y)) * 2.2) * (1 - 0.96 * sat(x, y))
    },
    color(x, y) {
      const shade = 0.78 + 0.46 * cloudy(x * 8, y * 8 + seed)
      if (gum(x, y) > 0.24) return [255 * shade, 142 * shade, 192 * shade]
      const thick = smooth(0.18, 0.42, algae(x, y))
      return [(128 - 72 * thick) * shade, (196 - 58 * thick) * shade, (72 - 14 * thick) * shade]
    },
  }
}
// Everything that was in the pool and is now in the grass. grew: also everything that was in HER.
export function makeWeed(seed, size, grew) {
  const random = randomFrom(seed * 43 + 3)
  const { width, height } = size
  const puddles = blobs(Array.from({ length: grew ? 13 : 9 }, (_, i) => ({ x: ((i * 0.381) % 1) * (width - 0.6) + 0.3, y: ((i * 0.618) % 1) * (height - 0.6) + 0.3, radius: 0.24 + random() * 0.24, wobble: random() * 6 })))
  const kinds = grew ? ['weed', 'puff', 'lily', 'weed', 'duck', 'puff', 'snail'] : ['weed', 'lily', 'weed', 'snail']
  const crumbs = []
  while (crumbs.length < (grew ? 210 : 150)) {
    const [x, y] = [random() * width, random() * height]
    if (across(size, x, y) < 1.1) crumbs.push({ kind: kinds[crumbs.length % kinds.length], x, y, turn: random() * 6.28, size: 0.75 + random() * 0.7, hue: Math.floor(random() * 5) })
  }
  return {
    critters: [], crumbs,
    sticky: () => false,
    dirt(x, y) {
      const edge = Math.min(x, y, width - x, height - y) + (cloudy(x * 2.8, y * 2.8 + seed) - 0.6) * 0.4
      return smooth(0, 0.16, edge) * Math.max(0.3 + 0.24 * cloudy(x * 3.4 + seed, y * 3.4), smooth(0.05, 0.5, puddles(x, y)) * 0.95)
    },
    color(x, y) {
      const shade = 0.84 + 0.3 * cloudy(x * 11, y * 11 + seed)
      const wet = smooth(0.12, 0.5, puddles(x, y))
      return [(104 - 26 * wet) * shade, (142 + 14 * wet) * shade, (62 + 92 * wet) * shade]
    },
  }
}

const { pool } = OUTSIDE
export const POOL_TROUBLE = {
  id: 'her pool', room: 'outside', pays: 25, again: 15,
  words: 'She went to LOOK at the pool',
  // The garden is big, so this is where to go.
  spot: [pool.x + pool.wide / 2 + 0.4, 1.5, pool.z],
  tasks: [
    {
      id: 'dip', words: 'Get her out of the pool',
      before: 'She went to look at the pool, behind the house. Somebody should keep an eye on her. Follow the arrow',
      next: 'She fell IN! Go up to the edge of the pool and press <kbd>E</kbd> to pull her out',
      legend: '<b style="color:#5fd4f7">Ms. Germaphobe</b>: she is the big wet one, in the pool behind the house.',
    },
    { id: 'slime', words: 'Scrub the slimy pool' },
    { id: 'weed', words: 'Vacuum the lawn' },
  ],
  emergency: { task: 'dip', starts: 0.14, grows: 80, gossip: 'sponge' },
  patches: [
    {
      id: 'slime', after: 'dip', who: LINER, at: [pool.x, 0.034, pool.z], faces: 'up', size: { width: 2.4, height: 1.42 }, mess: 'dust', fine: 70, leans: 0.9, make: makeSlime,
      next: 'The pool is EMPTY, and green. Lean over the edge: <kbd>2</kbd> to spray it, then <kbd>1</kbd> to wipe',
    },
    {
      id: 'weed', after: 'dip', who: CROAKLEY, at: [pool.x + 3.6, 0.006, pool.z + 3.7], faces: 'up', size: { width: 3, height: 2 }, mess: 'crumbs', fine: 75, make: makeWeed,
      next: 'Half the pool is on the lawn. Press <kbd>3</kbd> and vacuum the LAWN. She has always wanted this',
    },
  ],
  pick: 'I am going OUT there. To LOOK at the pool. Only LOOK. What could possibly get WET?!',
  picks: [
    'I am going to look at the pool again. It is only POLITE. I will hold on to the FENCE.',
    'Poolina says the water is LOVELY. I am going to stand NEAR it. With one TOE of courage.',
    'I left my cap in the pool. I am going to ask for it back. From the EDGE.',
  ],
  solved: ['The pool is clean. The lawn is VACUUMED. I have gone OUTSIDE and I would do it AGAIN. In a bubble.', 'pay', 'Twenty-five dollars. It was in my cap. It is a bit damp.'],
  // If she got as big as she gets. It pays the same.
  solvedLate: ['I drank a POOL today. And I would like it back IN there, please. Every DROP.', 'pay', 'Twenty-five dollars. I found it while you were WRINGING me.'],
}
