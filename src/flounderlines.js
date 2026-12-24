// What everybody says at Mr. Floorunder's. Plain data, no rules.
import { FLOUNDER_TEMPER } from './flounderchats.js'
import { FLOORUNDER_AT_HOME } from './flounderhome.js'

const who = (name, pitch, poked, more = {}) => ({ name, pitch, poked, ...more })

// He's flat, he matches whatever he lies on, and he can only look up.
export const FLOORUNDER = who('Mr. Floorunder', 285, [
  'That is my cheek. Or my back. It is a whole THING.',
  'Please do not roll me up. People have TRIED.',
  'Do I look like a DOORMAT to you? ...Do not answer that.',
  'Both my eyes are on the SAME side. The other side is just a SURPRISE.',
], {
  // The first time, right under Clean's boot.
  meeting: [
    'AAAAAAAAAAH! My FACE! You nearly stepped on my FACE!',
    'Nobody SEES me! I match the ground! It is a GIFT! It is a TERRIBLE gift!',
    'The mailman. The milkman. An entire MARCHING BAND. Everybody walks all over me!',
    'So I painted a PARKING SPOT. Just for me. Right here. Then came the GUNK. Now I can not FIND it!',
    'You clean things, yes? Find my spot. PLEASE. Seventy dollars. And watch your STEP!',
    'accept',
  ],
  unready: ['You will need WATER. ANGRY water. The knight at the shop sells some. He screams too. We get along.'],
  // When Cleaner shows off next to him.
  oldDays: [
    'Wait. I KNOW that voice. I never forget a FOOT either.',
    'Two little KIDS used to run across my FACE. Every DAY! With a BUCKET! One of them was CLEAN!',
    'And the other one was called... SMUDGE! That was YOU, was it not?',
  ],
  afterwards: ['...Was it something I SAID?', 'He went all QUIET. I did not know he HAD a quiet.'],
  crowd: ['FEET! So MANY feet! And they are all FAMOUS!', 'AAH! A FAN CLUB! They are the WORST kind of feet! They JUMP!'],
  messAgain: ['My SPOT! Where did it GO? I was JUST lying on it!'],
  'behind the gate': ['AAAH! That was my NOSE! ...Come BACK here! ...No! Do not come back! LOOK where you are GOING!'],
  // Whenever Clean gets too close.
  scream: ['AAH! FEET!', 'BOOTS! BIG BOOTS!', 'EEEEP! That is my TAIL! It is ATTACHED!', 'LEFT foot! Mind the LEFT foot!', 'AAAH! ...Oh. It is you. AAAH!', 'I am DOWN here! I am ALWAYS down here!'],
  hiding: [
    'I am not here. This is DRIVEWAY. Say hello to the driveway.',
    'Ooh. This bit is CLEAN. For once I am matching something NICE.',
    'You can not see me. ...You CAN see me? It is the TIE, is it not.',
  ],
  washed: [
    'WHEEEEEE! ...I mean. STOP that. Stop it at once. ...Again?',
    'I am SLIDING! On my BELLY! Nobody look! ...Do it AGAIN!',
    'I did NOT go "whee". You have no PROOF.',
    'Faster! I mean SLOWER! I mean FASTER!',
  ],
  waiting: [
    'I am not stressed. This is just my FACE. All of it is on ONE side.',
    'I tried standing up once. People asked me for DIRECTIONS.',
    'They call me a flat fish. I prefer "efficiently stored".',
    'I count footsteps to fall asleep. Then I stay awake FOREVER.',
    'Is the gunk gone yet? I can not look. I can only look UP.',
  ],
  // While he still has nothing to wash with.
  noWater: ['With THAT? You would be here until I am a FOSSIL!', 'You need the washer! From the KNIGHT! It costs forty dollars and it has a MUSTACHE!'],
  chat: [
    'I have a SPOT now. People walk AROUND it. I cried a little. It dried up very fast. I am FLAT.',
    'A pigeon read my sign today. It said "coo" and went around. That is RESPECT.',
    'I lie here and think about the ceiling. Then I remember there is no ceiling. Then I think about THAT.',
    'Watch your step! ...Sorry. HABIT.',
  ],
  // Something went wrong indoors, and Clean is still standing in the yard.
  inside: [
    'It is INSIDE! Something went wrong INSIDE! The red HATCH is open! Hold your BREATH!',
    'Go on IN! I will take the LETTERBOX! It is much faster, if you are a LETTER!',
    'Do not stand there being DRY! It is through the RED hatch!',
  ],
  sawOut: ['You are DRIPPING! On the CLEAN driveway! ...It is fine. It is only WATER. I am mostly WATER.', 'I came up through the LETTERBOX to wave at you! I am VERY fast when I am MAIL!'],
  taskDone: {
    drive: ['My SPOT! There it IS! It has my SHAPE! It has my WHOLE shape!'],
    glass: ['They can see OUT! Oh no. That means everybody can see IN.'],
    laundry: ['Three years of news. Did I miss anything? ...No. Do not tell me.'],
  },
  // After the last thing on the list. In between, things happen.
  paying: [
    'Look at it. It is so YELLOW. Nobody could miss THAT. Hold on. I want to try it.',
    'park',
    'It FITS. It fits like a... like a ME.',
    'pay',
    'Seventy dollars. It is damp. Everything I own is damp.',
    'Now I can finally relax. Nothing will EVER land on my face ag...',
    'splat',
    '...That was tomorrow\'s paper. TOMORROW is already here. I am not READY.',
    'One day I will show you the INSIDE, too. You will have to hold your BREATH. ...Not today. I need to lie down. I AM lying down.',
  ],
  wiped: ['Mmm. Nobody ever dusts me. They just vacuum AROUND me.'],
  sprayed: ['Is it raining? I LOVE rain. For once, everybody ELSE is wet.'],
  vacuumed: ['NO! I am not a RUG! I am NOT a RUG!'],
  dusted: ['HEE! That tickles BOTH my sides! There is only the ONE!'],
  thrown: ['A newspaper! On my FACE! At least READ it to me!'],
  ...FLOORUNDER_AT_HOME, ...FLOUNDER_TEMPER,
})

export const CONNIE = who('Connie Crete', 135, [
  'I am the driveway, honey. I have been LAID here since 1974.',
  'Solid. Dependable. A little cracked. Like all the GREAT ones.',
  'You can not hurt me. A TRUCK lived on me once.',
], {
  whileCleaning: [
    { at: 0.02, text: 'Ooooh! COLD! Cold, cold, COLD! ...Do not you DARE stop.' },
    { at: 0.24, text: 'I can feel my CRACKS again! Hello, cracks!' },
    { at: 0.5, text: 'Half of me is a MODEL. Half of me is a SWAMP. Take a picture. Of the good half.' },
    { at: 0.76, text: 'Honey, is there something painted on my BELLY? I do not remember a TATTOO.' },
    { at: 1, text: 'Look at me! I am CONCRETE evidence!' },
  ],
  waiting: ['There is moss in places I did not know I had PLACES.', 'Somebody wrote on me with a STICK. I could not even READ it. I am FACE DOWN.'],
  wiped: ['With a RAG? Honey. I am twenty feet LONG.'],
  sprayed: ['A squirt? That is not a wash. That is a SNEEZE.'],
  vacuumed: ['That thing will choke on me, honey. EVERYBODY does.'],
  dusted: ['Tickle, tickle. I weigh nine TONS.'],
  thrown: ['Oh, just drop it anywhere. EVERYBODY does.'],
})

export const OPHELIA = who('Ophelia Pane', 430, [
  'Do not tap on me. There is a sign. I AM the sign.',
  'I keep forty thousand gallons in. What did YOU do today?',
  'People look right THROUGH me. It is my job, but still.',
], {
  whileCleaning: [
    { at: 0.03, text: 'I felt a pane! Oh! It was ME!' },
    { at: 0.4, text: 'Somebody wrote on me from the INSIDE. In GREEN. I am not even ANGRY. I am just foggy.' },
    { at: 1, text: 'You can see right THROUGH me! Finally! Somebody GETS me!' },
  ],
  waiting: ['There are three faces stuck to my back. I can FEEL them. They are SQUISHY.', 'I used to be a WINDOW. Now I am a SALAD.'],
  wiped: ['That rag would need a LADDER, dear. And a whole WEEK.'],
  sprayed: ['Pine! Behind all this green, nobody will ever KNOW.'],
  vacuumed: ['Careful! If I pop, so does the LIVING ROOM!'],
  dusted: ['It is not DUST, dear. It is ALIVE.'],
  thrown: ['NOT the GLASS! There is a SIGN about the glass!'],
})

// The recycling bin. He thinks everything deserves another go.
export const RICKY = who('Ricky Cycle', 200, [
  'I believe in second chances! And THIRD ones! I was a MILK JUG once!',
  'In my last life I was a lawn chair. BEFORE that, I was a different lawn chair.',
  'Paper on the left! Hope on the right!',
], {
  swallowed: ['This one will be a CEREAL BOX! I can FEEL it!', 'Soggy! But full of POTENTIAL!', 'Come on in! What do you want to be when you grow up?', 'And that makes a full set! Somebody is going to be a very nice ENVELOPE!'],
  waiting: ['There are newspapers out there with no FUTURE. Bring them to ME.', 'I hear paper crying. It sounds like "flop".'],
  thrown: ['Not a THING! I do paper!'], washed: ['A bath! I feel like NEW! I nearly always do!'],
  wiped: ['Ooh. Now I am a GIFT.'], sprayed: ['Fresh! Do the lid!'], vacuumed: ['Hey! That was somebody\'s FUTURE!'], dusted: ['Hee! Careful with the arrows!'],
})
export const CLEMENTINE = who('Clam-entine', 520, ['Mail? For ME? No. Never for me.', 'I open for NOBODY. Fine. I open for EVERYBODY. I am a MAILBOX.', 'I had a pearl once. I MAILED it. By accident.'], {
  found: ['FOUR DOLLARS? In MY mouth? I thought that was a TOOTH!'], washed: ['BLUB! Finally, some decent WEATHER!'],
})
// The real doormat. He's a little jealous.
export const MATT = who('Matt Finish', 175, ['Step on ME! Please! HE gets all the attention!', 'I say WELCOME. It is written right on me. And everybody wipes their feet on a FISH.', 'Go on. Both feet. I have been so LONELY.'], {
  found: ['Oh, THAT. I was saving it for a second mat. For COMPANY.'], washed: ['My LETTERS! Do not wash off my LETTERS!'],
})
export const BARRY = who('Barry Reef', 155, ['I am a whole ecosystem, thank you. I have a crab. He pays rent.', 'I grow one inch a year. This year was a BIG year.', 'Do not call me a bush.'], {
  found: ['That was the crab\'s RENT! ...Take it. He is always late.'], washed: ['Ahhh. High tide. FINALLY.'],
})
// He cleans all the water in the house, all day long. He knows things.
export const PHIL = who('Phil Ter', 92, ['Hmmmmmmm. ...That is not a thought. That is my MOTOR.', 'Everything in that house goes through ME. I know what EVERYBODY ate.', 'Forty thousand gallons. Twice a day. Nobody ever says "nice hum, Phil".', 'I found a sock in there. Fish do not HAVE feet. I think about that a LOT.'], {
  washed: ['You are washing the WASHER. That is either very kind or very RUDE.'],
})
// Three guests with their faces against the window. They came for a weekend, some time ago.
export const REMY = who('Remy Ember', 610, ['Hi! I am Remy! Have we met?', 'Hi! I am Remy! Have we met?', 'Look! A CASTLE! ...Look! A CASTLE!', 'I had something to tell you! It was... hi! I am Remy!'], {
  waiting: ['It is so GREEN out there today! It is ALWAYS so green out there!'],
})
export const ANNE = who('Anne Xious', 365, ['Do not tap. Do NOT tap. I will get BIG. ...See? Now I am BIG.', 'Is that a STRANGER? With a HOSE? I am fine. I am FINE. I am ROUND.', 'I am breathing in. I forgot how to do the other one.'])
export const OCTAVIA = who('Octavia Arms', 240, ['I am waving! Guess with WHICH one!', 'I am knitting six socks at once. Do not ask who they are FOR.', 'Hold on, my other hand is on the phone. And my OTHER other hand.'])
