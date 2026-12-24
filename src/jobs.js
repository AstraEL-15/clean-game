// The customers: who they are, what they say, what they want done and what it pays. Plain data, no rules.
// A new customer means a new entry here and a place to clean.
import { AFTER } from './bigday.js'
import { HER_HOUSE, NOSY, SOFIAS_TRIP } from './herhouse.js'
import { HER_FRIENDSHIP, HER_TEMPER } from './herchats.js'
import { HER_DAY } from './herlines.js'
import { HER_PROBLEMS } from './herproblems.js'
import { HER_SWIM } from './pooltrouble.js'
import { DRIVEWAY, GLASS, makeAlgae, makeGrime, makePapers } from './driveway.js'
import { AQUARIUM } from './aquariumhouse.js'
import { FLOUNDER_FRIENDSHIP } from './flounderchats.js'
import { CONNIE, FLOORUNDER, OPHELIA } from './flounderlines.js'
import { FLOUNDER_PROBLEMS } from './flounderproblems.js'
import { FLOUNDER_HOUSE } from './flounderhouse.js'
import { AUNTIE_SEPTIC, HALL_LINES } from './septiclines.js'
import { SEPTIC_FRIENDSHIP } from './septicchats.js'
import { SEPTIC_PROBLEMS } from './septicproblems.js'
import { RUNNER, TABLET as STONE, TEMPLE, WEBS } from './templehouse.js'
import { makeAsh, makeWax, makeWebs, makeWishes } from './templemess.js'
import { JUSTIN, MR_SLASHER, PATTY, SHEDRICK } from './slasherlines.js'
import { LID, PATIO, WALL, YARD } from './slasheryard.js'
import { SLASHER_FRIENDSHIP } from './slasherchats.js'
import { TREE_HOUSE } from './treehouse.js'
import { TREE_PROBLEMS } from './treeproblems.js'
import { makeCoffee, makeCry, makePieces, makePulp } from './tomatoes.js'
import { SPOILS, makeGlitter } from './glitter.js'
import { WHILE } from './mischieflines.js'
import { across, blobs, cloudy, randomFrom, scratched, smooth, writeInDust } from './messes.js'

// --- Ms. Germaphobe: a cotton swab who lives in a soap bubble ---

export const GERMAPHOBE = {
  name: 'Ms. Germaphobe',
  pitch: 395,
  hello: [
    'STOP! Wipe your feet! Wipe your KNEES! Now come to the living room! Follow my VOICE!',
    "You're back! You went OUTSIDE, didn't you. I can smell the outside on you.",
  ],
  nag: ['Over here! No, HERE! In the bubble! Come talk to me!', 'Is somebody there? Everything is fog. Say something clean!'],
  running: [
    'WALK! Running makes WIND! Wind is just DUST with somewhere to be!',
    'No running in the house! No running in MY AIR!',
    'I can HEAR those knees! SLOW knees, please!',
  ],
  notYet: ["With your BARE RAG?! Talk to me first!", 'Not without protection! Come here, I have things for you!'],
  // While she gets to know Clean. Words in between are things that happen.
  meeting: [
    'Is that the cleaning kid? I would shake your hand, but... no. I would not.',
    'Now look at this room. FILTH. Germs EVERYWHERE. You see them, right?',
    "You DON'T? Everybody says that! Hold still. This is a little sprinkle of the TRUTH.",
    'reveal',
    'HA! I KNEW IT! I told the mailman! Through the mail slot! For NINE YEARS!',
    'lend',
    "Take my spray and my vacuum. And keep them. You've TOUCHED them now.",
  ],
  meetingAgain: ['The list is on the wall. The germs are on everything else.'],
  waiting: [
    'I can hear them multiplying. I can hear them doing FRACTIONS.',
    'I washed my hands. Then I washed the soap.',
    "Don't sit on the sofa. The sofa has never been sat on. She's so proud.",
    'I sneezed once. In 2004. We do not talk about it.',
    "Is it done? Don't look at me. I can't see you. I can't see ANYTHING.",
  ],
  chat: [
    'Nothing sticks to me now. Except feelings.',
    'I would hug you. I would. Picture it. From over there.',
    'I looked out of the window today. I waved at a pigeon. With GLOVES. But still!',
    "You're a very clean person, Clean. On the inside. The outside is a work in progress.",
  ],
  ...NOSY,
  ...HER_DAY,
  ...HER_SWIM,
  ...AFTER,
  ...HER_TEMPER,
  taskDone: {
    table: ['Tabletha! You are GLOWING! I could eat off you! I WON\'T! But I COULD!'],
    rug: ['The party is OVER. Nobody invited me anyway.'],
    laundry: ['Every tissue! In the bin! That is my whole love language! Now get that bin OUT of here!'],
    curb: ['He went OUT there? And he came BACK? Somebody hose him down! TWICE!'],
    bubble: ["I can SEE! Is that you? You're much shorter than your voice!"],
    bunnies: ['Are they GONE? All of them? Even the LIBRARIAN?'],
    prints: ['The wall! It is a WALL again! It was a DIARY!'],
    splats: ['She is TEAL! I forgot she was TEAL!'],
    dip: ['Look at my LAWN! It is BLOOMING! Everything is touching EVERYTHING!'],
    slime: ['She is BLUE again! I can see myself in her! From a DISTANCE!'],
    weed: ['You VACUUMED a LAWN. I have never been so proud of ANYBODY.'],
    fire: ['It is OUT? Is my kitchen still a ROOM? Does it still have WALLS?'],
    soot: ['The wall is YELLOW again! I thought I only DREAMED it was yellow!'],
    foam: ['I can see the TILES! I know them all by NAME!'],
    sock: ['It is going DOWN! The whole LAKE! Wave goodbye to the DUCKS!'],
    whirl: ['That is not LINT. That is what is left of my TOWELS. Goodbye, towels.'],
    tide: ['No more HIGH TIDE in my laundry room! It is a DRY county!'],
    skids: ['I can see the floor! Hello, floor! We are not leaving you alone with her again!'],
  },
  // A new day, and she has been listening to the walls all night.
  morning: [
    'Good morning! It is a TERRIBLE morning! Pick a disaster! I can not look!',
    "You're back! So are THEY! I made a list! I made it with GLOVES on!",
    'I did not sleep. I heard things. I made a list of the things. Pick one!',
  ],
  // Once something is solved, and there's more where that came from.
  more: [
    'There is MORE! I made a list! It is ALPHABETICAL! It starts with AAAH!',
    'One disaster down! The other ones are looking at me! Pick one! Or sit down! On the PLASTIC!',
    'You are on a ROLL! Not a bread roll! I do not allow CRUMBS!',
  ],
  // While something in her kitchen is on fire.
  fire: [
    'I smell WARM! WHY does the house smell WARM?!',
    'I am staying in the MIST! I am DAMP! I am READY!',
    'Something RED puts out fires! I forgot what! I think I WASHED it!',
    'Is it big? Do not tell me. TELL me. DO NOT TELL ME!',
  ],
  // When he starts on something else in the meantime.
  firstThings: ['The DUST can wait! The kitchen is on FIRE!', 'One disaster at a TIME! The WARM one first!'],
  // After the last thing on the list. Then she pays.
  paying: [
    "It's clean. It's REALLY clean. I would breathe in, but let's not rush things.",
    'pay',
    "Forty-five dollars. I washed it twice. That is NOT money laundering if you use real soap.",
    'That was ONE. There is MORE. I did not want to say so before. You would have RUN.',
    '...Did you hear that? Upstairs. Something HOPPED.',
  ],
  wiped: ["That's my BUBBLE! Well. All right. Since you're here."],
  sprayed: ['OOH! Pine! My favorite tree! From a distance!', 'More! I want to be MARINATED!'],
  washed: ['A HOSE! Oh, where have you BEEN all my life?!', 'HARDER! There is a germ on the left and he KNOWS who he is!', 'This is better than my BIRTHDAY!'],
  stuck: ["That's my nose print. It has been there since spring. Spray it!", 'It will not budge. That is the most loyal nose print I ever had.'],
  vacuumed: ['NOT MY BUBBLE! That is the only thing between me and OUTSIDE!'],
  dusted: ['That tickles my whole atmosphere!'],
  poked: ['You TOUCHED it! With a FINGER! Finger GERMS!', 'Boop?! Did you just BOOP my house?!'],
  thrown: ['INCOMING! A tissue! A USED one! This is how I GO!', 'It touched my bubble! I have to move! I have to move to SPAIN!'],
  messAgain: ['They came BACK?! They brought their COUSINS! This one is for free, right?'],
}

// The two tools she lends, who have opinions.
export const SPRITZ = { name: 'Spritz Charming', pitch: 300, hello: ['Your knight in shining plastic!'] }
export const VLAD = { name: 'Vlad the Inhaler', pitch: 105, hello: ['Good evening. I vant to suck your CRUMBS.'] }

export const TABLETHA = {
  name: 'Tabletha',
  pitch: 340,
  whileCleaning: [
    { at: 0.02, text: "Oh! Contact! I've never been a coffee table with CONTACT before!" },
    { at: 0.3, text: 'Careful there! That puddle is my roommate, Greg!', who: 'her' },
    { at: 0.6, text: "A coffee table who never met coffee. That's my whole story. That's the book." },
    { at: 1, text: "I'm so shiny I can see UP my own nose!" },
  ],
  waiting: ["I'd offer you a coaster, but the coaster has a coaster.", 'Nine years. Not one mug. Tell me about mugs.'],
  sprayed: ['Ooh! Is it raining? Is THIS weather?', 'Brrr! Minty legs!'],
  stuck: ['Greg is holding on! Spray Greg!', "That's a sneeze from 2004. It knows its rights."],
  vacuumed: ['My LEGS! He wants my LEGS! I only have the four!'],
  dusted: ['HEE HEE! Fancy! Do under my chin!'],
  thrown: ['A tissue! Bless me! I mean, bless YOU!'],
  poked: ['Knock knock! No wait. That is ME. I am the wood.', 'I have booties on. All four. We are not savages.'],
}

export const RUGBERT = {
  name: 'Rugbert',
  pitch: 140,
  whileCleaning: [
    { at: 0.02, text: 'They threw a PARTY on me. Tiny music. Tiny punch bowl.' },
    { at: 0.35, text: 'Faster! They are doing the CONGA!', who: 'her' },
    { at: 0.65, text: 'Mmm. I felt a breeze on my backing. Is that legal?' },
    { at: 1, text: "Clean lines, no limbo. I'm a changed rug." },
  ],
  waiting: ['They spelled something on me. In CONFETTI. I thought it was my birthday.', "I'm still finding streamers in my shag."],
  wiped: ['A rag? On a rug? We are one letter away from being family.'],
  sprayed: ["Now it's confetti SOUP."],
  dusted: ["Ooh. That's nice. That does nothing. But it's nice."],
  poked: ['Watch the pile. The PILE.', 'You can walk on me. She floats over me. It hurts more.'],
}

// The bin. Three lids, two of them for show.
export const DUSTIN = {
  name: 'Dustin Bin',
  pitch: 165,
  swallowed: ['Swish! Nothing but bin!', 'Used once. By NOBODY. Delicious.', 'This tissue is cleaner than my kitchen. And I AM the kitchen.', 'Thank you! Finally! Some RUBBISH in here!', "And that's the last one! I'm stuffed. With stuffing."],
  full: ["I'm FULL! ME! Nine years, and I'm finally FULL! Take a PICTURE! ...And then take me OUT!", 'So THIS is what full feels like! It feels like tiny PANTS!'],
  lifted: ['Am I FLYING? Is this the CURB? Are we THERE?', 'My first trip! I packed NOTHING! I am ALREADY full!'],
  carried: [
    "What if there's a RACCOON? I have never MET a raccoon! Do they SHAKE HANDS?",
    'Careful with me! These tissues are VINTAGE!',
    'Are we there yet? ...Are we there yet? I have always wanted to say that.',
    'She TOLD me about outside! She said it has a SKY! With NO LID on it!',
    "Don't tilt me! I'm a FIRST-TIME full!",
    'The sun is LOOKING at me. Why is it LOOKING at me?',
  ],
  rushed: ['Too fast! TOO FAST! I am a BIN, not a RACE CAR!', 'My hats! Hold on to my HATS!'],
  dropped: ['But the CURB! I was going to see the CURB! ...I will hop home. Sadly.', 'Is it over? That was the longest walk of my LIFE!'],
  emptied: ['I went to the CURB! I am a bin of the WORLD! Race you home!', 'Wait until the TOASTER hears about this!'],
  vacuumCleaned: ['PARTY in my TUMMY! Literally! There is a tiny hat in here!', 'Confetti! It tastes like regret and birthdays!'],
  waiting: ["Five tissues on the loose. She calls it 'the incident'.", 'I have never been full. I have barely been introduced.'],
  poked: ['She washes me DAILY. I squeak when I burp.', 'My cousin Bin-jamin works at the laundromat. Big appetite. Small talk.'],
  wiped: ["Go on, behind the ears. I'm a bin with ears."],
  sprayed: ['Again? I had a bath at NINE.'],
  vacuumed: ['Hey! I JUST got that!'],
  dusted: ['Ooh, a spa! A spa for GARBAGE!'],
}

// A giant bottle of hand gel. He only does hands.
export const PUMP = {
  name: 'Pump-ernickel',
  pitch: 205,
  dirtyRag: ['EW! I only do HANDS! Rags go to Lord Rinseworth, down the hall! He does the DIRTY work!', 'Not on my NOZZLE! The laundry room! Blue door! GO!'],
  poked: ['SPLOORT. That was for free.', "I'm under a LOT of pressure.", "Go on, press my head. Everybody does. I've stopped asking why."],
  sprayed: ['Oh, an amateur.'],
  vacuumed: ['Careful, I am mostly gel and nerves.'],
  dusted: ['I am a PROFESSIONAL. Do the shoulders.'],
  thrown: ['Paper? On MY head? I am not a HAT STAND.'],
}

export const SOFIA = {
  name: 'Sofia',
  pitch: 250,
  poked: ["SQUEAK! That was the plastic. It's always the plastic.", 'Nine years a sofa. Zero bottoms. I have a dream.', "There's something under my cushion, and it is NOT a pea."],
  found: ['AAH! My CUSHION! ...Oh, the two dollars. Take it. It pinches.'],
  wants: ["Nine years I've been looking at that carpet. There's a POOL out there. I have HEARD it.", "Psst. Take me by the arm. Take me to the POOL. I want to see something bluer than her rules."],
  tanned: ["I've had SUN. I've had WIND. I've had a DUCK. Take me home before I like it.", "Something is nesting in my left arm. Home, please."],
  lifted: ["WHEEE! I'm off the FLOOR! ...Half of me is off the floor!", "Lift with your knees! ...Where ARE your knees?", 'Gentle! I have never been held!'],
  together: ["Both ends! I'm a BRIDGE!", "Two of you! I feel like ROYALTY. Royalty with legs like bottle caps.", "Don't look down. ...I looked down. It's CARPET."],
  halfway: ['One of you let GO! I felt that! In my LEFT!', "Hello? My other end? Come BACK!"],
  alone: ['My other half is meeting every single crumb.', "It's fine. Drag me. I'm sure the floor is lovely. It TICKLES.", 'You know who carries sofas alone? NOBODY. You are doing GREAT.'],
  ride: ["Is this what LEGS are like?", 'Left! No, YOUR left! No, the OTHER your left!', "I can see the TOP of things!", 'Nobody sneeze.'],
  carried: ['HEE! Not while I am in the AIR!', 'SQUEAK! That was ME this time.'],
  door: ["It's a door! Breathe in! EVERYBODY breathe in!", "I'm thin. I'm a bench. I'm a very thin BENCH."],
  tugged: ["I'm a SOFA! Not an ACCORDION!", 'One of you is fast and one of you is WRONG!', "I'm getting LONGER! Is that ALLOWED?"],
  tipped: ["And now I'm a BED.", "I'm fine! I've always wanted to see the ceiling!", 'TIMBERRR! ...Do sofas say that?'],
  dropped: ['Oof. Here? Here is fine. I live HERE now.', 'My feet! All four of them!'],
  squashed: ['SOMEBODY SAT ON ME! ...Oh. You walked. It still COUNTS.', 'A bottom?! No. A foot. Close ENOUGH!'],
  pool: ["It's so BLUE. Is it always this blue? I'm going to cry. I'm wrapped in plastic, nobody will know.", 'The POOL! Put me down. Leave me. Tell Pump-ernickel he was RIGHT.'],
  home: ['Home! Did anybody miss me? ...Grandpa? ...He nodded. I saw it.', "I've got a tan line. It's shaped like Clean's hands."],
  wiped: ["Ooh. Do my arms. I've got two."],
  sprayed: ["It just rolls right off me. Like compliments."],
  vacuumed: ["Careful! That's my OUTFIT!"],
  dusted: ['HEE! SQUEAK! HEE! SQUEAK!'],
  thrown: ['Is that a guest?! ...No. It is a tissue. Still! Welcome!'],
}

export const GRANDPA = {
  name: 'Portrait of Grandpa',
  pitch: 120,
  poked: ['I was the bar of soap in this family. I slipped away in the shower.', "I'm not crooked. I'm hiding something. Forget I said that.", 'She has my bubbles.'],
  found: ['My emergency fund! Well. It is an emergency. You look hungry.'],
  wiped: ['Careful! I dissolve!'],
  sprayed: ['NO! Water! My one weakness! ...Hm. Lavender.'],
  vacuumed: ["Young people. Always in a hurry to inhale somebody."],
  dusted: ['Ah, that takes me back. To the box I came in.'],
  thrown: ['A tissue. Finally, somebody cries for me.'],
}

export const PLANTHONY = {
  name: 'Planthony',
  pitch: 275,
  poked: ["I'm plastic. She still waters me. I've drowned TWICE.", 'I am growing as a person. Not as a plant.', "Don't dig in my pot. I said DON'T. Why are you looking at my pot?"],
  found: ['My college fund! I was going to study SOIL!'],
  wiped: ['Leaf me alone! Ha! I practiced that!'],
  sprayed: ['OH COME ON! Not you TOO!'],
  vacuumed: ["Take a leaf. It's glued."],
  dusted: ['Finally. Somebody who treats me like the ORNAMENT I am.'],
  thrown: ['I asked for sunlight. I got a TISSUE.'],
}

export const SHOES = {
  name: 'The shoes',
  pitch: 450,
  poked: ["We touched GRASS. ONCE. That's a life sentence in here.", 'Psst. Got a file? Or a shoelace? We have shoelaces. Forget it.', "What are you in for? ...Oh. You're a VISITOR. Fancy."],
  wiped: ['Is this a bribe? We accept.'],
  sprayed: ['Prison shower! PRISON SHOWER!'],
  vacuumed: ['Tunnel! Dig a TUNNEL! Follow the hose!'],
  dusted: ['Tickle torture! The guards have CHANGED!'],
  thrown: ['A letter! From the OUTSIDE!', "It's a tissue. It says nothing. It says EVERYTHING."],
}

export const TABLE = { width: 1.3, height: 0.7 }
export const PARTY_RUG = { width: 2.7, height: 1.7 }
export const BUBBLE = { radius: 0.72, width: 1.6, height: 1.02 } // the part of it you can wipe

// Tissues she only ever looked at. Now they are evidence.
const HIDEOUTS = [
  [-1.6, 0.48, -2.1], [-0.4, 0.48, -2.1], // on Sofia
  [0.6, 0, -0.45], [1.7, 0, 0.35], [-2.35, 0, 0.6], [0.25, 0, 2.15], [2, 0, 1.45], [-1.85, 0, 2.1], [0.55, 0, -1.6],
]
function makeTissues(seed) {
  const random = randomFrom(seed * 13 + 7)
  const free = [...HIDEOUTS]
  return Array.from({ length: 5 }, (_, i) => {
    const [x, y, z] = free.splice(Math.floor(random() * free.length), 1)[0]
    return { id: `suspicious tissue ${i + 1}`, goes: 'basket', at: [x + (random() - 0.5) * 0.18, y, z + (random() - 0.5) * 0.18] }
  })
}

// What the germs wrote while she wasn't looking. (She was always looking.)
const GRAFFITI = ['RENT FREE', 'GERMS RULE', 'NO SOAP', 'COUGH']
export function makeGermPuddles(seed) {
  const random = randomFrom(seed * 3 + 17)
  const between = (a, b) => a + random() * (b - a)
  const { width, height } = TABLE
  const text = GRAFFITI[seed % GRAFFITI.length]
  const size = Math.min(0.17, (width - 0.16) / (text.length * 0.86))
  const inWriting = scratched(writeInDust(text, (width - text.length * size * 0.86) / 2, (height - size) / 2, size, random), 0.018)
  const blob = (x, y, radius) => ({ x, y, radius, wobble: between(0, 6) })
  const green = [blob(between(0.16, 0.26), between(0.14, 0.2), 0.11), blob(between(0.95, 1.05), between(0.54, 0.6), 0.09)]
  const purple = [blob(between(1.05, 1.16), between(0.13, 0.19), 0.1), blob(between(0.3, 0.42), between(0.56, 0.61), 0.07)]
  const inGreen = blobs(green)
  const inPurple = blobs(purple)
  const germ = (home, reach, color) => {
    const angle = between(0, 6.28)
    return { x: home.x + Math.cos(angle) * home.radius * reach, y: home.y + Math.sin(angle) * home.radius * reach, size: between(0.8, 1.3), color }
  }
  const [GREEN, PURPLE, ORANGE] = [0x49a812, 0x8a35c9, 0xf47b2a]
  return {
    germs: [germ(green[0], 0.1, GREEN), germ(green[0], 0.44, ORANGE), germ(purple[0], 0.1, PURPLE), germ(purple[0], 0.44, PURPLE), germ(green[1], 0.1, GREEN), germ(purple[1], 0.1, ORANGE)],
    sticky: (x, y) => inGreen(x, y) > 0.34 || inPurple(x, y) > 0.34,
    dirt(x, y) {
      const film = 0.5 + 0.36 * cloudy(x * 10 + seed, y * 10) + 0.1 * cloudy(x * 38, y * 38)
      return Math.max(film * (1 - 0.94 * inWriting(x, y)), inGreen(x, y) * 2.6, inPurple(x, y) * 2.6)
    },
    color(x, y) {
      const shade = 0.84 + 0.3 * cloudy(x * 15, y * 15 + seed)
      let color = [150 * shade, 186 * shade, 108 * shade]
      const over = (paint, amount) => amount && (color = color.map((c, i) => c + (paint[i] - c) * amount))
      over([118, 226, 40], smooth(0.24, 0.36, inGreen(x, y)))
      over([176, 84, 236], smooth(0.24, 0.36, inPurple(x, y)))
      return color
    },
  }
}

// The germs had a party on the rug. They spelled something in confetti.
const CONFETTI = ['ACHOO', 'PARTY', 'WOOHOO']
export function makeConfetti(seed) {
  const random = randomFrom(seed * 9 + 31)
  const { width, height } = PARTY_RUG
  const crumbs = []
  const drop = (kind, x, y) => across(PARTY_RUG, x, y) < 0.93 && crumbs.push({ kind, x, y, turn: random() * 6.28, size: 0.8 + random() * 0.5, hue: Math.floor(random() * 5) })
  const word = CONFETTI[seed % CONFETTI.length]
  const size = 0.36
  for (const [a, b] of writeInDust(word, (width - word.length * size * 0.86) / 2 + 0.04, 0.8, size, random)) {
    const count = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.045))
    for (let i = 0; i < count; i++) drop('ring', a[0] + ((b[0] - a[0]) * i) / count, a[1] + ((b[1] - a[1]) * i) / count)
  }
  for (let i = 0; i < 170; i++) drop(['popcorn', 'crumb', 'ring', 'crumb'][i % 4], random() * width, random() * height)
  return {
    crumbs,
    dirt: (x, y) => (across(PARTY_RUG, x, y) > 0.985 ? 0 : 0.34 + 0.4 * cloudy(x * 5 + seed, y * 5) + 0.12 * cloudy(x * 26, y * 26)),
  }
}

// Nine years of breathing on the inside of a bubble. She wrote for help, but from her side.
export function makeFog(seed) {
  const random = randomFrom(seed * 17 + 5)
  const between = (a, b) => a + random() * (b - a)
  const { width, height } = BUBBLE
  const mirrored = writeInDust('HELP', 0.44, 0.12, 0.22, random).map((stroke) => stroke.map(([x, y]) => [width - x, y]))
  const inWriting = scratched(mirrored, 0.026)
  const nose = [{ x: width / 2 + between(-0.05, 0.05), y: 0.56, radius: 0.085, wobble: between(0, 6) }]
  const kisses = [{ x: between(0.3, 0.42), y: between(0.6, 0.72), radius: 0.06, wobble: 1 }, { x: between(1.15, 1.3), y: between(0.52, 0.66), radius: 0.06, wobble: 4 }]
  const inNose = blobs(nose)
  const inKiss = blobs(kisses)
  return {
    germs: [{ x: kisses[1].x, y: kisses[1].y, size: 0.9, color: 0x49a812 }],
    sticky: (x, y) => inNose(x, y) > 0.34 || inKiss(x, y) > 0.34,
    dirt(x, y) {
      const edge = Math.min(x, y, width - x, height - y)
      const fog = smooth(0, 0.16, edge) * (0.5 + 0.3 * cloudy(x * 4 + seed, y * 4) + 0.08 * cloudy(x * 22, y * 22))
      return Math.max(fog * (1 - 0.96 * inWriting(x, y)), inNose(x, y) * 2.2, inKiss(x, y) * 2.2)
    },
    color(x, y) {
      const shade = 0.93 + 0.1 * cloudy(x * 9, y * 9 + seed)
      let color = [232 * shade, 236 * shade, 252 * shade]
      const over = (paint, amount) => amount && (color = color.map((c, i) => c + (paint[i] - c) * amount))
      over([255, 176, 196], smooth(0.22, 0.4, inNose(x, y)))
      over([240, 52, 110], smooth(0.22, 0.4, inKiss(x, y)))
      return color
    },
  }
}

// What the rules need to know about a job.
const terms = ({ id, pays, lends, tasks, cash }) => ({
  tools: [], // Clean brings only his rag, and whatever he was given to keep
  job: { id, pays, lends, tasks: tasks.map((task) => task.id) },
  cash,
})

// Everything else that's wrong there, with a mess on each surface. The same every time, so half a job is still half a job tomorrow.
// grown: the same, after an emergency that got as big as it gets.
const trouble = ({ problems }) => problems.flatMap(({ id: problem, patches }) => patches.map((patch) => ({ ...patch, problem, made: patch.make(0, patch.size), grown: patch.after && patch.make(0, patch.size, true) })))
const surfaceOf = ({ id, size, mess, up, fine, problem, after, who, made: { dirt, sticky }, grown }) => ({
  id, ...size, mess, up, fine, problem, after, dirt, sticky, lines: who.whileCleaning, turned: grown && { dirt: grown.dirt, sticky: grown.sticky },
})

// The first job, with what it looks like after Cleaner did it "cleaner".
const spoilable = (house, glitter, surfaces) => surfaces.map((surface) => (surface.id === SPOILS[house].surface ? { ...surface, spoiled: { dirt: glitter.dirt, sticky: glitter.sticky, lines: WHILE[surface.id] } } : surface))

// Every job there is. problems: what else is wrong in that house. after: how many chores Clean has finished before they dare to call.
// needs: a tool of his own that he can't do it without. perfect: what the list says once the whole house is.
// inside: a second place, if everything else that's wrong is somewhere else than the first job. It has its own cash.
export const JOBS = {
  germaphobe: {
    id: 'germaphobe',
    who: GERMAPHOBE,
    after: 3,
    place: "Ms. Germaphobe's",
    list: "Ms. Germaphobe's list",
    pays: 45,
    lends: ['spray', 'vacuum'],
    tasks: [
      { id: 'table', words: 'Disinfect the coffee table' },
      { id: 'rug', words: 'Vacuum the rug' },
      { id: 'laundry', words: 'Bin the suspicious tissues' },
      { id: 'curb', words: 'Take Dustin Bin to the curb' },
      { id: 'bubble', words: "Wipe my bubble. I can't see OUT" },
    ],
    words: 'Germs in the living room', // what the first job is called, once it's one of many
    problems: HER_PROBLEMS,
    friendship: HER_FRIENDSHIP,
    house: { bonus: 50, treasure: 'golden soap', snack: 'safe cracker' }, // for the day all of it is solved
    perfect: { party: 'Go to the living room. NOW', prize: 'See what Vaultaire is hiding', back: 'AGAIN', all: 'PERFECT' }, // what the list says from then on
    cash: [
      { id: 'under Sofia', amount: 2 }, { id: 'behind Grandpa', amount: 5 }, { id: 'in Planthony', amount: 3 },
      { id: 'in the clock', amount: 3 }, { id: 'in the cookie jar', amount: 4 }, { id: 'in the lint', amount: 5 },
    ],
    call: [
      "HELLO?! Is this the cleaning kid? Don't breathe into the phone!",
      "This is Ms. Germaphobe. My living room is SPOTLESS. That's how I know they're HIDING.",
      "Forty-five dollars. I'll lend you a spray AND a vacuum. Bring your own lungs.",
      'Come in through the door. Do NOT touch the door.',
    ],
    walk: ["Ms. Germaphobe's", 'You washed your hands on the way. In a puddle.'],
    open(seed) {
      const more = trouble(this)
      const mess = { table: makeGermPuddles(seed), rug: makeConfetti(seed), bubble: makeFog(seed), glitter: makeGlitter(seed, PARTY_RUG), ...Object.fromEntries(more.map(({ id, made }) => [id, made])) }
      return {
        ...terms(this),
        mess,
        grown: Object.fromEntries(more.filter(({ grown }) => grown).map(({ id, grown }) => [id, grown])),
        room: HER_HOUSE,
        sofa: SOFIAS_TRIP,
        things: makeTissues(seed),
        surfaces: spoilable(this.id, mess.glitter, [
          { id: 'table', ...TABLE, dirt: mess.table.dirt, sticky: mess.table.sticky, lines: TABLETHA.whileCleaning },
          { id: 'rug', ...PARTY_RUG, mess: 'crumbs', dirt: mess.rug.dirt, lines: RUGBERT.whileCleaning },
          { id: 'bubble', width: BUBBLE.width, height: BUBBLE.height, up: 1, dirt: mess.bubble.dirt, sticky: mess.bubble.sticky, lines: [
            { at: 0.03, text: 'What is that? A shape! A SHAPE! In YELLOW!' },
            { at: 0.4, text: "I drew that! It says HELP! ...You could have READ it!" },
            { at: 0.75, text: 'There is a whole ROOM out here! Has it always been this... room?' },
          ] },
          ...more.map(surfaceOf),
        ]),
      }
    },
  },
  floorunder: {
    id: 'floorunder',
    who: FLOORUNDER,
    after: Infinity, // he never calls. He screams, when somebody nearly steps on him
    place: "Mr. Floorunder's",
    list: "Mr. Floorunder's list",
    pays: 70,
    lends: [],
    needs: 'washer',
    lacking: 'You need a power washer',
    tasks: [
      { id: 'drive', words: 'Wash the driveway. My spot is under there' },
      { id: 'glass', words: 'Hose down the front window' },
      { id: 'laundry', words: 'Recycle the soggy newspapers' },
    ],
    words: 'Gunk on the driveway',
    problems: FLOUNDER_PROBLEMS,
    friendship: FLOUNDER_FRIENDSHIP,
    house: { bonus: 50, treasure: 'pearl', snack: 'kelp crisps' },
    perfect: { party: 'Go to the parlor. Bring your knees', prize: 'See who is snoring in Treasure Chester', back: 'AGAIN', all: 'PERFECT' },
    inside: {
      place: 'aquarium', goIn: 'swim inside', goOut: 'swim out',
      cash: [{ id: 'in the castle', amount: 4 }, { id: 'behind the soup cans', amount: 3 }, { id: 'up his sleeve', amount: 5 }, { id: 'under Wayne', amount: 3 }],
      open() {
        const { floorunder } = JOBS
        const more = trouble(floorunder)
        return {
          ...terms({ ...floorunder, cash: this.cash, tasks: [] }),
          mess: Object.fromEntries(more.map(({ id, made }) => [id, made])),
          grown: Object.fromEntries(more.filter(({ grown }) => grown).map(({ id, grown }) => [id, grown])),
          room: AQUARIUM,
          things: [],
          surfaces: more.map(surfaceOf),
        }
      },
    },
    cash: [{ id: 'in Clam-entine', amount: 4 }, { id: 'under Matt', amount: 2 }, { id: 'in Barry', amount: 3 }],
    walk: ["Mr. Floorunder's", 'Watch your step. No, really. Watch it.'],
    open(seed) {
      const mess = { drive: makeGrime(seed, DRIVEWAY), glass: makeAlgae(seed, GLASS), glitter: makeGlitter(seed, DRIVEWAY) }
      return {
        ...terms(this),
        mess,
        grown: {},
        room: FLOUNDER_HOUSE,
        things: makePapers(seed),
        surfaces: spoilable(this.id, mess.glitter, [
          { id: 'drive', width: DRIVEWAY.width, height: DRIVEWAY.height, mess: 'grime', fine: 40, dirt: mess.drive.dirt, lines: CONNIE.whileCleaning },
          { id: 'glass', width: GLASS.width, height: GLASS.height, mess: 'grime', fine: 50, up: 0.6, dirt: mess.glass.dirt, lines: OPHELIA.whileCleaning },
        ]),
      }
    },
  },
  septic: {
    id: 'septic',
    who: AUNTIE_SEPTIC,
    after: Infinity, // she writes. See homes.js
    place: "Auntie Septic's temple",
    list: "Auntie Septic's list",
    pays: 60,
    lends: [],
    hides: 'blessed duster', // somewhere in there, for whoever looks. See specials.js
    tasks: [
      { id: 'tablet', words: 'Wipe the Tablet. It has RULES on it' },
      { id: 'mat', words: 'Vacuum the runner' },
      { id: 'laundry', words: 'Throw the wishes back in the well' },
      { id: 'rafters', words: 'Dust the rafters. Ring the gong first' },
    ],
    words: 'Dust in the main hall',
    problems: SEPTIC_PROBLEMS,
    friendship: SEPTIC_FRIENDSHIP,
    house: { bonus: 50, treasure: 'spare halo', snack: 'holey donut' },
    perfect: { party: 'Go to the main hall. Leave your weight at the door', prize: 'See what is hanging over Master Watt', back: 'AGAIN', all: 'PERFECT' },
    cash: [{ id: 'in the slippers', amount: 2 }, { id: 'under Frankie', amount: 4 }, { id: 'behind Bon-sigh', amount: 3 }, { id: 'on Cloud Eight', amount: 6 }],
    walk: ["Auntie Septic's temple", 'Breathe in. Breathe out. Wipe your feet.'],
    open(seed) {
      const more = trouble(this)
      const mess = { tablet: makeWax(seed), mat: makeAsh(seed), rafters: makeWebs(seed), glitter: makeGlitter(seed, RUNNER), ...Object.fromEntries(more.map(({ id, made }) => [id, made])) }
      return {
        ...terms(this),
        mess,
        grown: Object.fromEntries(more.filter(({ grown }) => grown).map(({ id, grown }) => [id, grown])),
        room: TEMPLE,
        things: makeWishes(seed),
        surfaces: spoilable(this.id, mess.glitter, [
          { id: 'tablet', width: STONE.width, height: STONE.height, up: 0.6, fine: 120, dirt: mess.tablet.dirt, sticky: mess.tablet.sticky, lines: HALL_LINES.tablet },
          { id: 'mat', width: RUNNER.width, height: RUNNER.height, mess: 'crumbs', fine: 70, dirt: mess.mat.dirt, lines: HALL_LINES.mat },
          { id: 'rafters', width: WEBS.width, height: WEBS.height, mess: 'cobwebs', up: 3.9, fine: 60, dirt: mess.rafters.dirt, lines: HALL_LINES.rafters }, // up: from a cloud
          ...more.map(surfaceOf),
        ]),
      }
    },
  },
  slasher: {
    id: 'slasher',
    who: MR_SLASHER,
    after: Infinity, // he throws a rock. See homes.js
    place: "Mr. Slasher's",
    list: "Mr. Slasher's list",
    pays: 80,
    lends: [],
    needs: 'washer',
    lacking: 'You need a power washer',
    hides: 'bloody washer', // somewhere out there, for whoever digs. See specials.js
    tasks: [
      { id: 'slabs', words: 'Wash the red off the patio. It is TOMATO' },
      { id: 'shed', words: 'Wash the shed. Then read it AGAIN' },
      { id: 'lid', words: 'Wipe the coffin. He makes coffee' },
      { id: 'laundry', words: 'Pick up the arms and legs. They are WOOL' },
    ],
    words: 'Red, all over the yard',
    problems: TREE_PROBLEMS,
    friendship: SLASHER_FRIENDSHIP,
    house: { bonus: 50, treasure: 'spare arm', snack: 'finger food' },
    perfect: { party: 'Go up to the net. Wear your good boots', prize: 'Shake the spare arm on the trunk', back: 'AGAIN', all: 'PERFECT' },
    inside: {
      place: 'treehouse', goIn: 'climb up into the tree', goOut: 'climb down to the yard', out: ['Down you go', 'One hand, one foot, one hand. ...That was not a foot.'],
      cash: [{ id: 'in the jar of left socks', amount: 3 }, { id: 'in the tooth mug', amount: 4 }, { id: 'inside the gingerbread house', amount: 5 }, { id: 'in the drum', amount: 6 }],
      open() {
        const { slasher } = JOBS
        const more = trouble(slasher)
        return {
          ...terms({ ...slasher, cash: this.cash, tasks: [] }),
          mess: Object.fromEntries(more.map(({ id, made }) => [id, made])),
          grown: Object.fromEntries(more.filter(({ grown }) => grown).map(({ id, grown }) => [id, grown])),
          room: TREE_HOUSE,
          things: [],
          surfaces: more.map(surfaceOf),
        }
      },
    },
    cash: [{ id: 'in the coin slot', amount: 4 }, { id: 'under Graham', amount: 3 }, { id: "under Hayden's hat", amount: 5 }],
    walk: ["Mr. Slasher's", 'Do not scream. He will think it is a song.'],
    open(seed) {
      const mess = { slabs: makePulp(seed, PATIO), shed: makeCry(seed, WALL), lid: makeCoffee(seed, LID), glitter: makeGlitter(seed, PATIO) }
      return {
        ...terms(this),
        mess,
        grown: {},
        room: YARD,
        things: makePieces(seed),
        surfaces: spoilable(this.id, mess.glitter, [
          { id: 'slabs', width: PATIO.width, height: PATIO.height, mess: 'grime', fine: 40, dirt: mess.slabs.dirt, lines: PATTY.whileCleaning },
          { id: 'shed', width: WALL.width, height: WALL.height, mess: 'grime', fine: 50, up: 0.3, dirt: mess.shed.dirt, lines: SHEDRICK.whileCleaning },
          { id: 'lid', width: LID.width, height: LID.height, up: 0.4, fine: 120, dirt: mess.lid.dirt, sticky: mess.lid.sticky, lines: JUSTIN.whileCleaning },
        ]),
      }
    },
  },
}

// Every other problem in town, for the rules.
export const PROBLEMS = Object.values(JOBS).flatMap(({ id: house, problems }) => problems.map(({ id, pays, again, tasks, emergency }) => ({ id, house, pays, again, tasks: tasks.map((task) => task.id), emergency })))
// Who might phone, and after how many chores ever.
export const CALLS = Object.values(JOBS).map(({ id, after }) => ({ id, after }))
// What everything in a house being solved is good for.
export const HOUSES = Object.fromEntries(Object.values(JOBS).filter(({ house }) => house).map(({ id, house }) => [id, house]))
// Who might become a friend, what they like to talk about, and what sets them off.
export const FOLKS = Object.fromEntries(Object.values(JOBS).filter(({ friendship }) => friendship).map(({ id, friendship }) => [id, friendship]))
