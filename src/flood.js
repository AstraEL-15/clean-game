// The day the laundry room became a lake: who floats in it, what they say and what it leaves behind. Plain data, no rules.
import { DWAIN, HAZEL, LAUNDRY } from './herhouse.js'
import { cloudy, blobs, randomFrom, scratched, smooth, writeInDust } from './messes.js'

// Tumbelina's other sock. He has been down there for four years, and he has been thinking.
export const SOCKRATES = {
  name: 'Sockrates',
  pitch: 172,
  grabbed: ['Finally! An END! ...It is only the ONE end. Keep walking.'],
  // While he's being pulled out: from how far on.
  stretches: [
    { at: 0.2, text: 'How long is a sock? As long as it NEEDS to be.' },
    { at: 0.42, text: 'I have seen the bottom of the drain. There is ANOTHER drain.' },
    { at: 0.62, text: 'If a sock stretches in a hallway and nobody WEARS it, is it still a sock?' },
    { at: 0.82, text: 'I can feel my HEEL! I had forgotten I had a HEEL!' },
  ],
  letGo: ['...And so we return to where we began. That is called LIFE.', 'SPROING. I expected as much.'],
  out: ['I am OUT! I am... mostly KNEE!'],
  carried: ['Take me to my dryer. I have had four YEARS to think about what to say.', 'Do not fold me. I have been bent ENOUGH.', 'I know that I know NOTHING. I was in a DRAIN.'],
  home: ['Warm. Dry. TURNING. This is all I ever thought about.'],
  poked: ['I went in as a SOCK. I came out as a PHILOSOPHER. Also as a scarf.', 'Every sock is one half of a question.', 'What is a foot? I have never been told.', 'I think, therefore I am DAMP.'],
  wiped: ['You can not wipe away an IDEA.'],
  sprayed: ['Wet again. Everything flows. I should know. I was in the PIPE.'],
  vacuumed: ['Another TUBE?! I have only JUST come out of one!'],
  thrown: ['It came. It hit me. It left. Beautiful.'],
}

export const SOCK_LENGTH = 10.5 // meters, from the drain to wherever Clean is once all of him is out

// The captain of everything that floats. He's on a lake, so he must be an admiral.
export const ADMIRAL = {
  name: 'Admiral Bill',
  pitch: 385,
  poked: ['SQUEAK! That was the ship\'s HORN! Carry on!', 'LAND HO! ...It is a dryer. I have named it Dryland.', 'My name is Bill. My nose is a bill. When I eat out, they bring me MYSELF.', 'My crew is two socks and a bar of soap. The soap is SLIPPERY. I do not TRUST him.'],
  sinks: ['An admiral goes down WITH his... WHEEEEE!'],
  retired: ['I have retired. This washing machine is my ISLAND.', 'Some days the island SHAKES. That is called NATURE.', 'I miss the sea. It was four meters wide.'],
  wiped: ['Polish the bow! And the stern! And the BILL!'],
  sprayed: ['A STORM! ALL HANDS ON DUCK!'],
  vacuumed: ['A WATERSPOUT! TURN THE SHIP!'],
  thrown: ['MAN OVERBOARD! ...No. Paper. Paper overboard!'],
}

// What everybody in there says instead of the usual, while something is going on. The names are who they are.
export const LAUNDRY_MOODS = {
  flooded: {
    'Dwain': ['I asked for a FLOOD. I got one. I can not SWALLOW. Something is... STRIPY.', 'There is a SOCK in my THROAT. A LONG one. I think it is THINKING.', 'Glug? No. NO glug. That is the PROBLEM.'],
    'Lord Rinseworth': ['For the LAST time! It was not ME! I am FULL to the brim on the INSIDE!', 'One half of me is a gentleman. The other half is a SUBMARINE.', 'I did NOT leak. A lord does not LEAK. He OVERFLOWS.'],
    'Tumbelina': ['I am a DRYER! In a LAKE! Do you see the IRONY? No, not HER. The OTHER kind!', 'He says I lost it. I say HE never gave it to me. And now it RAINS indoors!', 'My knees are wet. I did not know I HAD knees.'],
    'Irony': ['Water, water everywhere. And I only do STEAM.', 'My board has a waterline now. Very nautical. Very flat.', 'I would flatten the waves, if somebody lent me a longer cord.'],
    'The gloves': ['We can touch the WATER! If we STRETCH! ...NOPE! Nearly!', 'We are for WASHING UP! This is our MOMENT! Why are we UP here?!', 'Wave! Wave! ...Get it? WAVE!'],
    'Hazel': ['CODE BLUE! It is a real CODE! It is really BLUE!', 'Twice OUTSIDE, and the disaster comes to MY room. I did not even need my BOOTS. I AM boots.', 'I am watertight! I am watertight! I am... SLIGHTLY damp!'],
    'Julius Creaser': ['I came. I saw. I FLOATED. ...I did not float. I am on the DRYER. But I SAW.', 'Beware the tides of LAUNDRY!', 'I have crossed the river! It came to ME!'],
    'Dorian': ['I SAID I would be a WALL! Did anybody LISTEN?! I am holding back a LAKE! With my FACE!', 'I am swollen. I am stuck. I have never felt so USEFUL.', 'Go on through. Hold your breath. Hold MY breath, too.'],
  },
  pulling: {
    'Dwain': ['HHHNNNGGG. Keep GOING. It TICKLES.', 'Is that still the SAME sock?!'],
    'Tumbelina': ['Are those... STRIPES?! I know those STRIPES!', 'PULL! Not for me! For LOVE! And for ME!'],
    'Lord Rinseworth': ['Good heavens. How LONG is it?', 'I gave her a perfectly ORDINARY sock. In MY day they stayed that size.'],
    'Dorian': ['There is a sock in my HINGES! It is SMOOTH! I do not MIND it!'],
  },
  carrying: {
    'Tumbelina': ['GIVE him to me! Give him give him GIVE HIM!'],
    'Lord Rinseworth': ['It is for my WIFE, boy. She will want to say something LOUD.'],
    'Dwain': ['Aaaah. I can taste the SEWER again. Beautiful.'],
  },
  after: {
    'Dwain': ['Glug. Oh, that is GOOD. Glug. I missed you, glug.', 'I had a flood. It was all I ever wanted. I would like a NAP now.', 'We talked, that sock and I. Four years. He asked. I went glug.'],
    'Lord Rinseworth': ['TWO socks. I SAID two. Nobody apologized. She KISSED me. I shall allow it.', 'We have not argued since Tuesday. I hardly know what to SAY.', 'There is a duck on my head. I am told he is an ADMIRAL.'],
    'Tumbelina': ['I am wearing BOTH my socks! Well. ONE of them. TWICE.', 'He gave me two socks. He DID. I said sorry. INSIDE. Very quietly.', 'We are a PAIR again. The socks, too!'],
    'Hazel': ['I survived. Put that on my LABEL.', 'Next time, take ME off the hook FIRST.'],
    'Dorian': ['I am back to my old size. I miss it. I was IMPORTANT.'],
  },
}

// Said once, when he hands over the sock.
export const REUNION = [
  { who: 'wife', text: 'My SOCK! You are so LONG! What did they FEED you down there?!' },
  { who: 'sock', text: 'Questions.' },
  { who: 'lord', text: 'Two. TWO socks. I TOLD you I gave you two!' },
  { who: 'wife', text: 'You DID give me two. Oh, come HERE, you big wet man.' },
  { who: 'lord', text: 'Not in front of the SOAP, dear.' },
]

// The next time, it's the other one.
export const REUNION_AGAIN = [
  { who: 'wife', text: 'The OTHER one?! How did HE get down there?!' },
  { who: 'sock', text: 'I jumped. Everyone was talking about it.' },
  { who: 'lord', text: 'I am going to buy that woman SANDALS.' },
]

// Hazel hangs right next to it. It's what she's for.
const LIFEGUARD = {
  ...HAZEL,
  whileCleaning: [
    { at: 0.02, text: 'That is soap SCUM. Do not touch it. ...You are touching it. You are BRAVE.' },
    { at: 0.5, text: 'This is EXACTLY what I am for! And I was on the HOOK! The whole TIME!' },
    { at: 1, text: 'Area secure! I helped! I helped by being NEARBY!' },
  ],
  waiting: ['There is a RING around the room. Like a bathtub. We were the BATH.'],
  stuck: ['That is soap that has given UP on itself. SPRAY it!'],
}
// He'd rather it went down him. All of it.
const PLUGGED = {
  ...DWAIN,
  whileCleaning: [
    { at: 0.02, text: 'That is what was IN me. I am not ashamed. We have all got something IN us.' },
    { at: 0.5, text: 'Leave me ONE button. For the winter.' },
    { at: 1, text: 'Clear floor. Clear pipe. Clear conscience. Glug.' },
  ],
  waiting: ['It went around and around and AROUND. Then it stopped. HERE. On my FOREHEAD.'],
}

// The ring around the bathtub, if the bathtub were a room.
function makeTide(seed, { width, height }) {
  const random = randomFrom(seed * 47 + 7)
  const between = (a, b) => a + random() * (b - a)
  const lines = Array.from({ length: 4 }, (_, i) => ({ y: 0.2 + i * 0.2 + between(-0.03, 0.03), wave: between(5, 9), lag: random() * 6 }))
  const words = ['GLUG GLUG', 'I WAS HERE', 'NO FISHING', 'WET PAINT'][seed % 4]
  const inWriting = scratched(writeInDust(words, width / 2 - words.length * 0.075, 0.44, 0.18, random), 0.024)
  // Soap that slid down and stayed where it was.
  const soap = blobs(Array.from({ length: 6 }, (_, i) => ({ x: ((i + 0.5) / 6) * width + between(-0.08, 0.08), y: between(0.12, 0.24), radius: between(0.06, 0.09), wobble: random() * 6 }))
    .flatMap((blob) => [blob, { ...blob, y: blob.y + 0.12, radius: blob.radius * 0.6 }, { ...blob, y: blob.y + 0.21, radius: blob.radius * 0.45 }]))
  const line = (x, y) => Math.max(...lines.map(({ y: at, wave, lag }) => smooth(0.045, 0.01, Math.abs(y - at - 0.02 * Math.sin(x * wave + lag)))))
  return {
    critters: [], crumbs: [],
    sticky: (x, y) => soap(x, y) > 0.36,
    dirt(x, y) {
      const edge = Math.min(x, width - x, height - y, y - 0.04 + 0.03 * Math.sin(x * 7 + seed)) + (cloudy(x * 5, y * 5 + seed) - 0.6) * 0.12
      const film = smooth(0, 0.08, edge) * (0.36 + 0.24 * cloudy(x * 5 + seed, y * 5) + 0.42 * line(x, y))
      return Math.max(film * (1 - 0.95 * inWriting(x, y)), soap(x, y) * 2.2)
    },
    color(x, y) {
      const shade = 0.88 + 0.22 * cloudy(x * 10, y * 10 + seed)
      if (soap(x, y) > 0.24) return [255 * shade, 150 * shade, 190 * shade]
      const dark = line(x, y)
      return [(176 - 40 * dark) * shade, (178 - 34 * dark) * shade, (166 - 18 * dark) * shade]
    },
  }
}

const LINT = { at: [-2.85, 0.008, 6.85], size: { width: 2.3, height: 1.75 } }
// Everything that was in the water goes round and round the drain, and most of it never gets there.
function makeWhirl(seed, { width, height }) {
  const random = randomFrom(seed * 53 + 11)
  const hole = { x: LAUNDRY.drain.x - LINT.at[0] + width / 2, y: LAUNDRY.drain.z - LINT.at[2] + height / 2 }
  const turned = random() * 6.28
  const arms = 2 + (seed % 2)
  const arm = (x, y) => {
    const [dx, dy] = [x - hole.x, y - hole.y]
    const far = Math.hypot(dx, dy)
    return 0.5 + 0.5 * Math.cos(arms * (Math.atan2(dy, dx) + 2.6 * Math.log(far + 0.12) + turned))
  }
  const crumbs = []
  for (let i = 0; i < 4000 && crumbs.length < 210; i++) {
    const [x, y] = [0.05 + random() * (width - 0.1), 0.05 + random() * (height - 0.1)]
    if (Math.hypot(x - hole.x, y - hole.y) < 0.2 || arm(x, y) < 0.45 + random() * 0.4) continue
    crumbs.push({ kind: ['lint', 'button', 'lint', 'suds', 'sock', 'lint', 'suds'][crumbs.length % 7], x, y, turn: random() * 6.28, size: 0.7 + random() * 0.7, hue: Math.floor(random() * 5) })
  }
  return {
    critters: [], crumbs,
    sticky: () => false,
    dirt(x, y) {
      const edge = Math.min(x, y, width - x, height - y) + (cloudy(x * 4, y * 4 + seed) - 0.6) * 0.2
      return smooth(0, 0.12, edge) * smooth(0.13, 0.2, Math.hypot(x - hole.x, y - hole.y)) * (0.24 + 0.7 * smooth(0.25, 0.7, arm(x, y)) * (0.75 + 0.25 * cloudy(x * 14, y * 14)))
    },
    color(x, y) {
      const shade = 0.86 + 0.26 * cloudy(x * 11, y * 11 + seed)
      const thick = smooth(0.3, 0.7, arm(x, y))
      return [(140 + 44 * thick) * shade, (178 - 8 * thick) * shade, (214 - 6 * thick) * shade]
    },
  }
}

export const LAUNDRY_FLOOD = {
  id: 'her laundry', room: 'laundry', pays: 25, again: 15,
  words: 'The laundry room is a lake',
  tasks: [
    {
      id: 'sock', words: 'Unplug Dwain',
      next: 'The laundry room is a LAKE! Something stripy is stuck in <b>Dwain</b>, the drain. Press <kbd>E</kbd> on it',
      legend: '<b style="color:#ff5f93">The stripy thing</b>: it sticks out of the drain, in the laundry room. Press <kbd>E</kbd>.',
    },
    { id: 'whirl', words: 'Vacuum up the lint' },
    { id: 'tide', words: 'Scrub off the tide mark' },
  ],
  // Nothing about it is in a hurry, so it doesn't grow.
  emergency: { task: 'sock', starts: 1 },
  patches: [
    {
      id: 'whirl', after: 'sock', who: PLUGGED, at: LINT.at, faces: 'up', size: LINT.size, mess: 'crumbs', fine: 80, make: makeWhirl,
      next: 'The lake left its lint behind. Press <kbd>3</kbd> and vacuum all around Dwain',
    },
    {
      id: 'tide', after: 'sock', who: LIFEGUARD, at: [LAUNDRY.maxX - 0.012, 0.76, 6.32], faces: -Math.PI / 2, size: { width: 1.5, height: 1.1 }, mess: 'dust', up: 0.35, fine: 110, make: makeTide,
      next: 'Soap scum, all along the wall by Hazel. Press <kbd>2</kbd> to spray it, then <kbd>1</kbd> to wipe',
    },
  ],
  pick: 'The laundry room has WAVES. I heard a DUCK. Give orders to a CREW. Go and LOOK. Wear... legs.',
  picks: [
    'The laundry room is a lake. AGAIN. The ducks brought FRIENDS.',
    'My slippers just floated past. On a SOCK. It was WAVING.',
    'I went to do the laundry. The laundry is SWIMMING.',
  ],
  solved: ['It is DRY in there. The machines are HOLDING HOSES. I had to look away.', 'pay', 'Twenty-five dollars. I dried every bill. Twice.'],
}
