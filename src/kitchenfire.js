// The kitchen fire: who is in it, what they say and what it leaves behind. Plain data, no rules.
import { CRUMBELINA, FRIDGET, KITCHEN } from './herhouse.js'
import { across, blobs, cloudy, distance, randomFrom, scratched, smooth, toSegment, writeInDust } from './messes.js'

// A corn on the cob who cooks. It's the bravest thing a corn can do.
export const CORNELIUS = {
  name: 'Corn-elius',
  pitch: 235,
  poked: [
    'I am ALL EARS. Well. One ear. I AM one ear.',
    'A real chef never burns the food. The food burns the CHEF.',
    'The secret ingredient is HEAT. Do not tell her.',
    'Kiss the cob. It is on the apron. I do not make the rules. I make SOUP.',
  ],
  invite: ['A GUEST! Watch and learn! First a LITTLE oil. Now a LITTLE heat...'],
  oops: ['Shuck. Shuck, shuck, SHUCK.'],
  // While it gets hotter: from how big a fire on.
  warm: [
    { at: 0.36, text: 'Is it warm in here? I know what happens to corn when it gets WARM!' },
    { at: 0.58, text: 'I felt a pop! That was my ELBOW!' },
    { at: 0.8, text: 'I can smell MYSELF! I smell DELICIOUS! This is BAD!' },
  ],
  popped: ['POP. ...Oh. OH. I feel LIGHT. I feel FREE. I feel... buttery.'],
  saved: ['You SAVED me! I am still CORN! I could kiss you! It says so on the apron!'],
  fluffy: ['You saved me! Most of me! Some of me is on the ceiling!'],
  // Scared, and pressed against a wall.
  scared: ['Do not mind me! I am WALL now!', 'I left it alone for ONE nine-year-old SECOND!', 'Corn does not SWEAT! What IS this?! Is this BUTTER?!'],
  popcorn: [
    'Do I look bigger? Be honest. I can take it. I am mostly AIR.',
    'I went to a movie once. I do NOT want to talk about it.',
    'Careful! I FLAKE!',
    'I will sleep it off. Tomorrow I am corn again. Tonight I am a PARTY.',
  ],
  visiting: [
    'From now on I only make SALAD. Nothing ever exploded in a salad.',
    'She let me stay! I have to wear a hairnet. OVER the hat.',
    'Aw, shucks. That is not modesty. That is what my jacket is called.',
    'I was popcorn once. You had to be there. You WERE there!',
  ],
  tomorrow: ['Tomorrow I cook something BIG! Today the pan is still in its wrapper.'],
  foamed: ['FOAM! In my SILK!', 'I am a CREAM corn! I swore I would NEVER be cream corn!'],
  wiped: ['Ooh. Do the kernels in the back. Nobody EVER does the back.'],
  sprayed: ['Is that BUTTER? Tell me that is not BUTTER!'],
  vacuumed: ['NOT THE VACUUM! I had a cousin who went that way!'],
  dusted: ['That tickles my silk!'],
  thrown: ['Is that an ingredient? It is NOW!'],
}

// The fire. He thinks he's a guest.
export const FLAMBERT = {
  name: 'Flambert',
  pitch: 150,
  hello: ['Good evening. I am Flambert. I am a very small fire. For NOW.'],
  poked: ['Do you have any curtains? Asking for me.', 'So much in here is UNBURNED. It is embarrassing.', 'Come closer. You look FLAMMABLE. That is a compliment.'],
  waiting: ['Take your time! I certainly am!', 'Nine years this stove was cold. I am not a fire. I am a CELEBRATION.', 'I ate a tea towel. It was DELICIOUS.', 'I am just going to have a little lie-down on the counter.'],
  // While he grows: from how big on.
  grows: [
    { at: 0.32, text: 'I ate a tea towel. It was DELICIOUS. Are there more?' },
    { at: 0.54, text: 'Look at me! I am a CAMPFIRE! Somebody SING!' },
    { at: 0.76, text: 'I can see over the FRIDGE! There is DUST up here! She does not KNOW!' },
  ],
  foamed: ['HEY! That is COLD!', 'Pfft! It is in my MOUTH!', 'You are putting me OUT! I just got IN!', 'Stop! I bruise like a CANDLE!'],
  small: ['Wait! Wait wait wait. Can we TALK about this?'],
  finished: ['Fine. FINE. I am a spark now. I hope you are HAPPY.'],
  spark: ['I am a pilot light now. It is honest work.', 'She calls me her little candle. I have never been so happy. Tell NO one.', 'I used to be BIG, you know. I was on the COUNTER.'],
  wiped: ['Ooh, a snack! ...It is WET. Yuck.'],
  sprayed: ['Is that all you have? That was a SNEEZE!'],
  vacuumed: ['Do not! I give vacuums INDIGESTION!'],
  dusted: ['FEATHERS! My favorite FOOD!'],
  thrown: ['Thank you! I was just getting HUNGRY!'],
}

// The fire extinguisher. He's been ready since before the house was.
export const HOSEPH = {
  name: 'Hoseph',
  pitch: 128,
  poked: [
    'Nine YEARS on the job. Not ONE spark. And then she washed me with the TOWELS.',
    'I smell of lavender. An extinguisher should smell of DANGER.',
    'Is something burning? Be honest. ...No. Be VAGUE. Let me dream.',
  ],
  ready: ['I smell SMOKE! It is HAPPENING! Pick ME! Pick me UP!', 'That is SMOKE! I would know it ANYWHERE! I have never MET it!'],
  taken: ['This is IT! This is what I was FILLED for! Aim me at the HOT thing!'],
  sprays: ['WOOOOOO! NINE! YEARS!'],
  friendly: ['Friendly foam! FRIENDLY FOAM!', 'Sorry! SORRY! I am just so HAPPY!'],
  dropped: ['NOOO! I was SO CLOSE! I will be on the LINE! Do NOT finish without me!'],
  over: ['Nine years of waiting. Nine SECONDS of work. WORTH IT. Back to the line!'],
  proud: ['Did you SEE me?! Tell the gloves. TELL the GLOVES.', 'I am a HERO now. I am also still damp.', 'I dream about it every night. And all day. I hang here. There is time.'],
  wiped: ['Get the nozzle! A clean nozzle is a FAST nozzle!'],
  sprayed: ['Is that supposed to be SPRAYING? Oh, that is CUTE.'],
  vacuumed: ['I am a hose guy too! We should TALK!'],
  thrown: ['Is it on FIRE? Throw me something that is on FIRE!'],
}

// The hook he used to hang on. She never got over it.
export const HOOKLYN = {
  name: 'Hooklyn',
  pitch: 330,
  poked: ['He used to hang RIGHT HERE. Big. Red. Handsome. Now I just hold the AIR.', 'Everybody asks where he is. Nobody asks how I AM.'],
  note: ['Hoseph? She said he was TOO RED. She put him in the WASH. He is hanging in the laundry room. Without ME.'],
  after: ['He is a HERO now. He says he will write. He does not have HANDS.'],
  wiped: ['Thank you. I have been collecting dust. For COMPANY.'],
  sprayed: ['It is fine. It hides the tears.'],
  vacuumed: ['Take me! What is LEFT for me here!'],
  thrown: ['Hang on. That is all I have ever wanted to say. HANG ON.'],
}

// Where a corn stood, with his hat on, both arms in the air and a spoon in one of them. From 0 to 1.
// middle, floor: where he stood, in the picture.
function cornShape(middle, floor) {
  const round = [[0, 1.2, 0.12], [0.135, 1.17, 0.092], [-0.135, 1.17, 0.092], [0.08, 0.05, 0.08], [-0.08, 0.05, 0.08], [0.33, 0.9, 0.062], [-0.33, 0.9, 0.062], [0.385, 1.17, 0.038]]
  const long = [[[0, 0.3], [0, 0.78], 0.18], [[-0.045, 0.98], [0.045, 0.98], 0.06], [[-0.04, 1.06], [0.04, 1.06], 0.06], [[0.15, 0.5], [0.33, 0.9], 0.036], [[-0.15, 0.5], [-0.33, 0.9], 0.036], [[0.33, 0.9], [0.385, 1.15], 0.016]]
  return (x, y) => {
    const [across, up] = [x - middle, floor - y]
    let away = 1
    for (const [cx, cy, r] of round) away = Math.min(away, distance(across - cx, up - cy) - r)
    for (const [from, to, r] of long) away = Math.min(away, toSegment(across, up, from, to) - r)
    return 1 - smooth(-0.012, 0.012, away)
  }
}
// Black, all over the wall, except where somebody was standing. grew: there was butter involved.
export function makeSoot(seed, size, grew) {
  const random = randomFrom(seed * 31 + 7)
  const { width, height } = size
  const stood = cornShape(width * 0.53, height + 0.12)
  const inWriting = scratched(writeInDust('NOT ME', width / 2 - 0.36, 0.06, 0.13, random), 0.017)
  const tar = blobs([[0.1, 0.5, 0.075], [0.14, 0.86, 0.09], [width - 0.1, 0.62, 0.06], [0.24, 0.3, 0.05]].map(([x, y, radius], i) => ({ x, y, radius, wobble: i * 2 })))
  const butter = grew ? blobs([[0.26, 0.62, 0.085], [width - 0.17, 0.36, 0.07], [width - 0.12, 0.98, 0.1], [0.36, 1.08, 0.07], [width * 0.62, 0.32, 0.05]].map(([x, y, radius], i) => ({ x, y, radius, wobble: i * 3 + 1 }))) : () => 0
  const crumbs = grew ? Array.from({ length: 26 }, () => ({ kind: 'popcorn', x: 0.06 + random() * (width - 0.12), y: 0.3 + random() * (height - 0.36), turn: random() * 6.28, size: 0.7 + random() * 0.5, hue: 0 })).filter(({ x, y }) => stood(x, y) < 0.1) : []
  return {
    critters: [], crumbs,
    sticky: (x, y) => stood(x, y) < 0.3 && Math.max(tar(x, y), butter(x, y)) > 0.34,
    dirt(x, y) {
      const edge = Math.min(x, y, width - x, height - y) + (cloudy(x * 5, y * 5 + seed) - 0.62) * 0.2
      // Thickest where the stove is.
      const film = smooth(0, 0.12, edge) * (0.62 + 0.3 * cloudy(x * 5 + seed, y * 5) + 0.12 * cloudy(x * 23, y * 23)) * (1 - 0.35 * (x / width))
      return Math.max(film * (1 - 0.95 * inWriting(x, y)), Math.max(tar(x, y), butter(x, y)) * 2.2) * (1 - 0.97 * stood(x, y))
    },
    color(x, y) {
      const shade = 0.78 + 0.5 * cloudy(x * 9, y * 9 + seed)
      if (butter(x, y) > 0.26) return [255 * shade, 206 * shade, 54 * shade]
      const wet = smooth(0.2, 0.4, tar(x, y))
      return [(82 - 40 * wet) * shade, (66 - 36 * wet) * shade, (96 - 44 * wet) * shade]
    },
  }
}
// Foam, everywhere he aimed. And everywhere he didn't.
export function makeFoam(seed, size, grew) {
  const random = randomFrom(seed * 37 + 11)
  const { width, height } = size
  const puddles = blobs(Array.from({ length: 11 }, (_, i) => ({ x: ((i * 0.381) % 1) * (width - 0.5) + 0.25, y: ((i * 0.618) % 1) * (height - 0.5) + 0.25, radius: 0.18 + random() * 0.17, wobble: random() * 6 })))
  const butter = grew ? blobs(Array.from({ length: 6 }, (_, i) => ({ x: ((i * 0.27 + 0.12) % 1) * width, y: ((i * 0.43 + 0.2) % 1) * height, radius: 0.1 + random() * 0.07, wobble: i }))) : () => 0
  const kinds = grew ? ['popcorn', 'popcorn', 'foam', 'popcorn', 'kernel'] : ['foam', 'foam', 'kernel', 'foam']
  const crumbs = []
  while (crumbs.length < (grew ? 250 : 190)) {
    const [x, y] = [random() * width, random() * height]
    if (across(size, x, y) < 1.12) crumbs.push({ kind: kinds[crumbs.length % kinds.length], x, y, turn: random() * 6.28, size: 0.7 + random() * 0.8, hue: Math.floor(random() * 5) })
  }
  return {
    critters: [], crumbs,
    sticky: () => false,
    dirt(x, y) {
      const edge = Math.min(x, y, width - x, height - y) + (cloudy(x * 3.4, y * 3.4 + seed) - 0.6) * 0.34
      return smooth(0, 0.14, edge) * Math.max(0.34 + 0.24 * cloudy(x * 4 + seed, y * 4), smooth(0.05, 0.5, puddles(x, y)) * 0.95, butter(x, y) * 0.9)
    },
    color(x, y) {
      const shade = 0.92 + 0.14 * cloudy(x * 14, y * 14 + seed)
      if (butter(x, y) > 0.2) return [255 * shade, 214 * shade, 70 * shade]
      const thick = smooth(0.1, 0.5, puddles(x, y))
      return [(150 + 66 * thick) * shade, (206 + 34 * thick) * shade, (232 + 18 * thick) * shade]
    },
  }
}

// Fridget and Crumbelina were there the whole time. Where would they go?
const BYSTANDER = {
  ...FRIDGET,
  whileCleaning: [
    { at: 0.02, text: 'I saw EVERYTHING. I had my light on. It is INSIDE me, but still.' },
    { at: 0.45, text: 'He stood right THERE. You can see his hat. You can see his FEAR.' },
    { at: 1, text: 'Now the wall is so clean that I look DIRTY. I am MINT. This is upsetting.' },
  ],
  waiting: ['That is a very good likeness of him. Shame it has to go.'],
  stuck: ['That bit is baked on. It is the best thing anybody ever cooked in here. SPRAY it!'],
}
const DANCER = {
  ...CRUMBELINA,
  whileCleaning: [
    { at: 0.02, text: 'Foam! On the FLOOR! It is a bubble bath for FEET!' },
    { at: 0.5, text: 'Something landed in my slot! It was NOT bread! I am SO confused!' },
    { at: 1, text: 'Squeaky! I would dance on it! If I had ANY feet!' },
  ],
  waiting: ['Everybody keeps stepping AROUND it. Nobody is stepping UP.'],
}

export const KITCHEN_FIRE = {
  id: 'her kitchen', room: 'kitchen', pays: 25, again: 15,
  words: 'Corn-elius is cooking. With HEAT',
  tasks: [
    { id: 'fire', words: 'Put out the fire', next: 'The kitchen is on FIRE! Something red puts out fires. His hook is by the stove. It is empty, but there is a note', legend: '<b style="color:#ff6a3d">Hoseph</b>: he is red, and he is hanging in the laundry room.' },
    { id: 'soot', words: 'Wipe the soot off the wall' },
    { id: 'foam', words: 'Vacuum up the foam' },
  ],
  // It grows by itself, but it can't be lost: a big fire only makes a sillier mess. grows: in seconds.
  emergency: { task: 'fire', starts: 0.16, grows: 80, gossip: 'popcorn' },
  patches: [
    {
      id: 'soot', after: 'fire', who: BYSTANDER, at: [KITCHEN.minX + 0.012, 0.84, 8.28], faces: Math.PI / 2, size: { width: 1.28, height: 1.44 }, mess: 'dust', up: 0.12, fine: 120, make: makeSoot,
      next: 'Look at that wall! Press <kbd>2</kbd> to spray it, then <kbd>1</kbd> to wipe',
    },
    {
      id: 'foam', after: 'fire', who: DANCER, at: [1.02, 0.012, 8.17], faces: 'up', size: { width: 2.5, height: 1.5 }, mess: 'crumbs', fine: 90, make: makeFoam,
      next: 'The floor is having a bubble bath. Press <kbd>3</kbd> and vacuum it up',
    },
  ],
  pick: 'Corn-elius is COOKING. In my KITCHEN. With HEAT. Go LOOK. I will wait in the MIST.',
  picks: [
    'Corn-elius bought a COOKBOOK. It is called FLAMES. It is not about COOKING.',
    'He is making SOUP. How do you set fire to SOUP?! He is about to SHOW me!',
    'He says today he will use the BIG burner. He has put on a CAPE.',
  ],
  solved: ['No smoke. No foam. One corn. That is ONE more than I asked for.', 'pay', 'Twenty-five dollars. It is a little damp. SO AM I.'],
  // If it got as big as it gets. It pays the same.
  solvedLate: ['The fire is out. My lunch is FLUFFY. I do not know how to feel.', 'pay', 'Twenty-five dollars. There is butter on it. Do NOT tell me how.'],
}
