// What everybody says at Mr. Slasher's. He leaves a lot of room between his words, in case somebody wants to run. Plain data, no rules.
import { SLASHER_AT_HOME } from './treelines.js'
import { SLASHER_TEMPER } from './slasherchats.js'

const who = (name, pitch, poked, more = {}) => ({ name, pitch, poked, ...more })

// The biggest mop in town, and the quietest.
export const MR_SLASHER = who('Mr. Slasher', 74, [
  '...That was my belly. ...It is okay. ...Do it again?',
  'Careful. My hair is a mop. I mean it. I AM a mop.',
  '...Everybody runs. You poke. ...You are nice.',
], {
  // The first time. He comes out from behind the tree with something big in his hands.
  meeting: [
    '...You came.',
    'steps out',
    '...Do not run. ...These are for the thread. ...I am knitting.',
    '...I know what it looks like. ...The red. ...The arms. ...The legs.',
    '...It is TOMATO. ...I was singing to them. ...I hit the high note. ...They hit the shed.',
    '...And those are SLEEVES. ...I dropped my knitting. ...I got scared of the note too.',
    '...Eighty dollars. ...And you may stay for coffee. ...The coffin makes it.',
  ],
  // By what he's in the middle of.
  knit: ['...Knit one. ...Purl two. ...Scream. ...No. That is the other hobby.', '...It is a hat for the chimney. ...It gets cold when it is not working.', '...I tried knitting with spaghetti once. ...It was a good scarf. ...Then it was a good lunch.'],
  sing: ['...I sing them LOW songs now. ...About soup. ...No. Not about soup.', '...That one is shy. ...I only hum to her.', '...They are ripe when they flinch.'],
  ducks: ['...Shh. ...Bread first. ...Then names.', '...That one is called Doom. ...That one is called Little Doom. ...That one is Susan.', '...They are not scared of me. ...They think I am weather.'],
  hug: ['...He is 300 years old. ...Nobody ever asks him how he slept.', '...My arms go all the way around. ...Almost. ...We are both working on it.', '...I hug him so he does not have to fall over to get attention.'],
  coffee: ['...Black. ...With eleven sugars. ...Do not tell the band.', '...He says I should drink less. ...He is a COFFIN. ...I listen to him.'],
  hello: ['...Oh. ...Hello. ...I was going to say it louder. ...Then I did not.', '...You are still here. ...That is already a record.'],
  waiting: ['...Take your time. ...The tomatoes did not.', '...I would help. ...When I help, things come off.', '...A lady walked past before. ...She saw the shed. ...She is a very good runner.'],
  noWater: ['...That needs water. ...Angry water. ...The knight sells some.'],
  chat: ['...It is so clean. ...People will think nobody lives here. ...They might come IN.', '...The postman waved today. ...He was far away. ...But it was a wave.', '...I left the shed the way it is. ...HELP YOURSELF. ...Somebody took a tomato. ...I cried.', '...If you hear singing tonight, that is me. ...If you hear screaming, that is also me. ...I am happy.'],
  messAgain: ['...Oh no. ...I hummed.'],
  taskDone: {
    slabs: ['...There is the heart. ...I laid every stone. ...I named them. ...I forgot the names.'],
    shed: ['...HELP YOURSELF. ...To the tomatoes. ...It ALWAYS said that.'],
    lid: ['...Now you can read his buttons. ...Push one. ...He likes it.'],
    laundry: ['...All of the arms. ...All of the legs. ...Now it is only a yard.'],
  },
  // After the last thing on the list. In between, things happen.
  paying: [
    '...I can see my yard. ...I can see my stones. ...Nobody will run now.',
    '...I made you something. ...It is money. ...I also knitted the envelope.',
    'pay',
    '...I feel so good. ...I feel like singing. ...Only one note. ...A small one.',
    'high note',
    '...That one was still ripe.',
    'wipes',
    '...It only hit me. ...The yard is fine. ...That is what friends are for.',
  ],
  // Once she's out of the ground. He knew. Everybody knew.
  dugUp: ['...You found her. ...I buried her so I could SLEEP. ...She laughs all night. ...She is yours now. ...I am so sorry.'],
  digging: ['...Not there. ...There is nobody there. ...Nobody is laughing.'],
  ...SLASHER_TEMPER, ...SLASHER_AT_HOME,
  washed: ['...That is cold. ...I am a mop. ...Now I am a WET mop. ...I feel useful.', '...Do behind the ears. ...I have ears. ...Somewhere.'],
})

// The two who have known him the longest.
export const TRUNKY = who('Trunky Dory', 70, ['Hmmmm. That is my KNEE, small soap. ...Do the other one.', 'Three hundred years. Four cabins. One hug every morning. I am DOING fine.', 'My bark is much worse than my bite. I do not HAVE a bite. I am a TREE.', 'He knitted me a scarf. It goes around four times. I am warm in places I did not know I HAD.'])
export const BERT = who('Bert Bath', 205, ['Mind the ducks! They have a very tight SCHEDULE.', 'I am a bird bath. No bird has EVER come. I got ducks. I am not complaining.', 'He feeds them every day at four. And at five. And at six.'], {
  ragCleaned: ['In you go! ...Lovely. The ducks say it needs SALT.', 'Rinsed! Do not look at the water. I am not looking at the water.'],
  washed: ['More water! In a BATH! What a BOLD idea!'],
})

// Air mail. He never asked for it.
export const IGGY = who('Iggy Neous', 128, ['Ow! ...No. I am a ROCK. Force of habit.', 'Do not pet me. I have been places. Mostly DOWN.', 'I used to be a mountain, you know. It is a long story. It ends with a sneeze.'], {
  lands: ['...Ow. AIR MAIL, they said. Lovely VIEWS, they said.', 'Read me, please. I would like to stop being a LETTER.'],
  again: ['HE THREW ME AGAIN. Read it this time! I am begging you, and I have no KNEES!'],
  after: ['That is it. That is the whole note. He practiced it on eleven other rocks. They are all in the pond.', 'I will wait by his gate. It is downhill. I am VERY good at downhill.'],
  home: ['I am a doorstop now. Nobody throws a doorstop. It is the best job in the world.', 'Every morning he says "sorry" to me. Then he waters me. I let him.'],
})
export const NOTE = [
  'I KNOW WHERE YOU CLEAN.',
  '...That came out wrong. I mean I heard you are good at it.',
  'THERE IS RED ON EVERYTHING. BRING WATER. COME ALONE. Or with a friend. I have biscuits.',
  'EIGHTY DOLLARS. The end of the street. Sorry about the rock. I did not have a STAMP. Mr. S.',
]

export const PATTY = who("Patty O'Stone", 210, ['Mind the grout! That is my good SIDE!', 'I have been walked on by better boots than those, darling.', 'Forty-one stones, and every single one of us is TICKLISH.'], {
  washed: ['Oh, that is COLD! Do the left corner! There is a pip in it!', 'WHEE! Rinse and REPEAT, darling!'],
  whileCleaning: [
    { at: 0.15, text: 'It is in my CRACKS, darling. I have been a SALAD for a week!' },
    { at: 0.45, text: 'He stood right HERE when he hit that note. I felt it in my GRAVEL.' },
    { at: 0.8, text: 'Do you see it? He laid me out as a HEART. He told everybody it was a KIDNEY.' },
  ],
})
export const SHEDRICK = who('Shedrick', 118, ['*sniff* You touched me. Nobody touches a SHED. I am so happy.', 'Do not mind me. I shed a tear. It is in the NAME.', 'I am all creaky today. It is my hinges. And my FEELINGS.'], {
  washed: ['WAAAH! ...No, no, go on. These are CLEAN tears.', 'It is running down my FACE! I can not tell which bit is ME!'],
  whileCleaning: [
    { at: 0.15, text: 'Everybody reads me and RUNS. Do you know what that does to a shed?' },
    { at: 0.45, text: 'There is more of the sentence! There was ALWAYS more of the sentence! *sob*' },
    { at: 0.8, text: 'YOURSELF! It says YOURSELF! I am not a crime, I am a SNACK BAR!' },
  ],
})
export const JUSTIN = who('Justin Case', 96, ['Nobody is in here. I make COFFEE. ...Milk?', 'Everybody gets to me in the end. I would rather they came for the CAPPUCCINO.', 'I am open eight to eight. After that I am SHUT. Very shut.'], {
  found: ['Take it. That was the last customer\'s change. He left in a HURRY.'],
  serves: ['One COFFIN BREAK, coming up! Mind the lid. It is the only part I am SENSITIVE about.', 'Black, blacker or cocoa? You look like a cocoa. Do not be ashamed.'],
  whileCleaning: [
    { at: 0.15, text: 'Rings! Everybody puts their MUG on me. I am a COFFIN. Not a COASTER.' },
    { at: 0.45, text: 'Is that espresso? Do not wipe that off dry. It has been there since the DECAF incident.' },
    { at: 0.8, text: 'I can feel my BUTTONS again! Try the middle one! It is only a little bit haunted!' },
  ],
})
export const BASKET = who('Basket Case', 260, ['AH! Oh. A finger. I thought you were a NEEDLE.', 'I am fine! I am FINE! I am holding it all TOGETHER! I am a BASKET!', 'Do you hear a cat? Tell me if you see a CAT.'], {
  swallowed: ['A LEG! It is a LEG! ...It is wool. It is WOOL. I knew that.', 'An ARM waved at me! ...It was the wind. It was only the wind.', 'Got it! I have got it! What HAVE I got?! ...Oh. A sock.'],
  full: ['I can not fit one more LIMB!'],
})
export const HAYDEN = who('Hayden Seek', 320, ['You FOUND me! ...I was standing in the open. I know. I am still learning.', 'Boo. ...Too much? The crows said it was too much.', 'I would shake your hand, but look around. My hands are all OVER the place.'], {
  found: ['My lunch money! ...Keep it. I eat HAY. It is right here.'],
  arms: ['I have ARMS! He knitted me ARMS! Look, I can point at EVERYTHING! I can COVER MY EYES! ...Where did you go?', 'I hid today. All day. Nobody looked for me. I think I WON.'],
})
export const AUNTIE_OX = who('Auntie Oxidant', 390, ['Do not SQUEEZE, sweetie! That is how we lost Uncle Paste!', 'No relation to that Septic woman. None. We are the RIPE side.', 'Shh! He is going to sing. EVERYBODY hold on to your SEEDS!'], {
  scared: ['He is taking a BREATH! HOLD ON, GIRLS!', 'It is a LOW one! It is a low one. We live another day.'],
})
export const GRAHAM = who('Graham Stone', 88, ['I am a grave stone. There is nobody under me. I just like the QUIET.', 'Here lies his lawn mower. It RAN. Then it did not.', 'I have been standing here for years. People tell me I am very DOWN to earth.'], {
  found: ['I was sitting on that. For a rainy day. It rained TUESDAY. I forgot.'],
  gossip: ['There is one more of us. Behind the TREE. We do not talk about her. SHE does the talking.', 'Listen. At night. Something behind the tree goes HEE HEE. That is not a ghost. Ghosts have MANNERS.'],
})
export const TAFFY = who('Epi Taff', 150, ['Here lies a broom. She swept him off his feet. Then she was SWEPT away.', 'It is spelled wrong. I KNOW it is spelled wrong. I am carved in STONE.', 'Read me again! With FEELING!'])
export const HEAD_STONE = who('Ed Stone', 104, ['Here lies a sandwich. 2 minutes old. It was DELICIOUS.', 'I am Ed. Ed Stone. I am the brains of the row.', 'You are standing on the lawn mower. It is fine. It is OFF.'])
export const DOUG = who('Doug Graves', 122, ['I am a shovel. I dug everything here. I dig MUSIC too.', 'I buried something for him. I can not say what. It GIGGLES.', 'You did not hear it from me. But if I were digging, and I am ALWAYS digging, I would dig right THERE.'], {
  digs: ['ONE!', 'TWO! She is TICKLISH!', 'THREE! COVER your EARS!'],
})
// She has been down there since Tuesday, laughing.
export const MERRY = who('Bloody Merry', 440, ['HA HA HA! That TICKLES! Do it AGAIN! HA HA!', 'It is TOMATO JUICE, sweetie! It is ALWAYS tomato juice! HEE HEE!'], {
  under: ['...hee hee hee...', '...psst! Down HERE! ...hee hee!', '...I can hear your BOOTS! They squeak! HA!'],
  freed: [
    ['her', 'HA HA HA HA! AIR! I LOVE AIR! It is like WATER, but LAZY!'],
    ['clean', 'You are red. You are ALL red.'],
    ['her', 'Tomato juice, sweetie! With a celery stick! I am BLOODY MERRY! I wash TWICE as wide and I never, EVER stop!'],
    ['clean', 'Never stop washing?'],
    ['her', 'Never stop LAUGHING! HEE HEE! People say I look EVIL. I say I look like a PARTY!'],
  ],
  start: ['HERE WE GO! HA HA HA! RUN, dirt, RUN!'],
  working: ['WHEEE! Look at it GO! Bye bye! BYE BYE!', 'I could do this ALL NIGHT! I have DONE this all night!', 'Is somebody staring? WAVE at them! HA HA!', 'That spot looked at me FUNNY! And now it does not look at ALL!', 'MORE! WIDER! FASTER! ...Sorry. I had a very quiet week.'],
  done: ['ALL GONE! What is next? The STREET? The MOON?'],
})
