// What Ms. Germaphobe wants to talk about, everything Clean could say back, and what sets her off. Plain data.
// feels: what an answer does to the friendship. Below 0 and she boils over. tip and gives come on top of his pay, which nobody can talk away.

const small = [
  {
    id: 'hands', ask: 'If I had to shake ONE hand in this town, whose is the LEAST terrible?',
    replies: [
      { say: 'Mine. I wash between the fingers AND the thoughts.', back: 'Even the THOUGHTS! Have a mint! It is wrapped. TWICE.', feels: 1, gives: 'mint' },
      { say: "Nobody's. Elbows only.", back: "ELBOWS! The hand's clean COUSIN! I am writing that DOWN!", feels: 1 },
      { say: 'This one. I just used it to pick my nose.', back: 'You WAVED at me with that! I waved BACK!', feels: -1 },
    ],
  },
  {
    id: 'spoon', ask: 'Is it true that there are people OUTSIDE who share a SPOON?',
    replies: [
      { say: 'I share mine with a pigeon.', back: 'A PIGEON?! That is a SNEEZE with WINGS!', feels: -1 },
      { say: 'Only in horror movies.', back: 'I KNEW it! Here! Buy yourself your OWN spoon!', feels: 1, tip: 3 },
      { say: "It's called soup night. It's nice.", back: 'Is the soup HOT? Hot is good. Tell me more. No. DO NOT. ...More.', feels: 1 },
    ],
  },
  {
    id: 'names', ask: 'I have given every germ in here a NAME. Do you want to hear the list? It takes four hours.',
    replies: [
      { say: 'Shh. Can they hear us?', back: '...They can NOW. Act NATURAL. Take a mint. Chew it like nothing is WRONG.', feels: 1, gives: 'mint' },
      { say: "Mine have names too. Want to swap?", back: 'SWAP?! These are not football CARDS! These are my NEMESES!', feels: -1 },
      { say: "Start with A. I'll get comfy.", back: 'Abraham. Abigail. ACHOO-bert. Nobody EVER gets past Abigail! Take this! It is SEALED!', feels: 1, gives: 'fresh rag' },
    ],
  },
  {
    id: 'sneeze', ask: 'What do you do when you have to SNEEZE? Think CAREFULLY.',
    replies: [
      { say: 'I go to another town first.', back: 'ANOTHER TOWN! What MANNERS! Here! For the BUS!', feels: 1, tip: 4 },
      { say: 'I save them up for my birthday.', back: 'That can not be good for your EARS. I am so PROUD of you.', feels: 1 },
      { say: 'I aim for the curtains.', back: 'The CURTAINS?! They have little CURTAINS at HOME!', feels: -1 },
    ],
  },
  {
    id: 'doorknob', ask: 'I dreamed that I touched a DOORKNOB. With my BARE COTTON. What does it MEAN?',
    replies: [
      { say: 'It means the doorknob won.', back: 'It is a CONTEST?! Since WHEN?! What is the SCORE?!', feels: -1 },
      { say: "It means you're braver than you think.", back: 'BRAVE? Me? I have to go and lie down about that. Take a mint. Take TWO. No. One. I COUNTED them.', feels: 1, gives: 'mint' },
      { say: 'He probably dreamed about you too.', back: 'Is he all RIGHT?! Should I send him a WIPE?!', feels: 1 },
    ],
  },
  {
    id: 'hobby', ask: 'People say I need a HOBBY. I have one! It is WORRYING! I am very GOOD at it!',
    replies: [
      { say: 'Sounds boring.', back: 'BORING?! I worried about SEVEN things while you said that! One of them was YOU!', feels: -1 },
      { say: 'Try bubble baths. You are halfway there.', back: 'I have had the BUBBLE this whole TIME. ...I need a moment.', feels: 1 },
      { say: 'You should teach a class.', back: 'What if nobody COMES?! What if they DO?! Here! You are my first STUDENT! I pay YOU!', feels: 1, tip: 5 },
    ],
  },
  {
    id: 'pet', ask: 'Should I get a PET? Something QUIET. Something that does not LICK.',
    replies: [
      { say: 'A rock. Boil it first.', back: 'You GET me! I will call him STERLING! Take this! I bought it for his BATH, but he has MOSS to take care of!', feels: 1, gives: 'fresh rag' },
      { say: 'A dog with a cold.', back: 'The TONGUE! The NOSE! On a dog that is all ONE THING!', feels: -1 },
      { say: "A fish. It's always in the bath.", back: 'Always in the BATH? That is not a PET! That is a ROLE MODEL!', feels: 1 },
    ],
  },
  {
    id: 'round', ask: 'Be HONEST. Does this bubble make me look ROUND?',
    replies: [
      { say: 'Everybody looks round from a safe distance.', back: 'A SAFE DISTANCE! My three favorite WORDS!', feels: 1 },
      { say: 'You look like a hamster with a mortgage.', back: 'A HAMSTER?! Do you know where they keep their FOOD?! In their FACE!', feels: -1 },
      { say: 'You look like a snow globe of somebody nice.', back: 'It is fogging up in here. That is not CRYING. That is WEATHER. Here. Take it.', feels: 1, tip: 4 },
    ],
  },
]

const paid = [
  {
    id: 'touched', ask: 'Now tell me the TRUTH. Did you touch it with your HANDS?',
    replies: [
      { say: 'Only with the rag. My hands and I just watched.', back: 'A gentle WATCHER! Here! That is for your hands! Tell them they did WELL!', feels: 1, tip: 5 },
      { say: 'Hands, elbows, and a little bit of chin.', back: 'CHIN?! Nobody ASKED for chin! There was no chin in the DEAL!', feels: -1 },
      { say: 'Yes. Then I apologized to my hands.', back: 'Did they FORGIVE you? You are a good person. Here. Buy them SOAP.', feels: 1, tip: 3 },
    ],
  },
  {
    id: 'stars', ask: 'How many STARS would you give that mess? Out of a HUNDRED?',
    replies: [
      { say: 'Ninety. I felt right at home.', back: 'At HOME?! What does your HOME look like?! Do NOT tell me!', feels: -1 },
      { say: 'Two. One for effort, one for the smell.', back: 'It DID try very hard. Have a mint. Your NOSE has been through enough.', feels: 1, gives: 'mint' },
      { say: 'Zero stars. Would scrub again.', back: 'I am putting that on a PILLOW! Here! You are a POET with a RAG!', feels: 1, tip: 6 },
    ],
  },
  {
    id: 'last words', ask: 'Did the germs say anything? At the END? Any last WORDS?',
    replies: [
      { say: "One of them said: 'Tell my wife.'", back: 'He has a WIFE?! Where IS she?! Take a clean rag! FIND her!', feels: 1, gives: 'fresh rag' },
      { say: 'They said you have lovely walls.', back: 'They DO have taste. HAD. They HAD taste. Here. In their MEMORY.', feels: 1, tip: 5 },
      { say: "They said: 'See you tomorrow.'", back: 'You gave them my SCHEDULE?!', feels: -1 },
    ],
  },
  {
    id: 'friend', ask: 'Would you recommend my house to a FRIEND?',
    replies: [
      { say: 'To my very best one. Shoes off.', back: 'Shoes OFF! Socks BOILED! Here! Share it with the FRIEND! At arm\'s LENGTH!', feels: 1, tip: 4 },
      { say: 'To a raccoon.', back: 'They wash their FOOD, Clean! They are cleaner than YOU! ...Wait. WAIT.', feels: -1 },
      { say: 'Only if the friend is a mop.', back: 'A mop is welcome any TIME! A mop has MANNERS! Take a mint! Take one for the MOP!', feels: 1, gives: 'mint' },
    ],
  },
  {
    id: 'face', ask: 'Is there something on my FACE? There IS, is there not. Be GENTLE.',
    replies: [
      { say: 'A tiny mustache. It just waved.', back: 'It has ARMS?! Get it OFF! GET IT OFF ME!', feels: -1 },
      { say: 'Just a smile. It suits you.', back: 'A SMILE?! How long has THAT been there?! ...Leave it. Here. LEAVE it, I said.', feels: 1, tip: 5 },
      { say: 'Only your face. You are cleared for landing.', back: 'CLEARED! I have never been CLEARED before! I feel like an AIRPLANE!', feels: 1 },
    ],
  },
  {
    id: 'tired', ask: 'You look TIRED. Is that CATCHING?',
    replies: [
      { say: 'Only if you stand still.', back: 'Then I will WOBBLE! Take a mint! KEEP MOVING!', feels: 1, gives: 'mint' },
      { say: "It's honest sweat. It stays on my side.", back: 'A sweat with BORDERS! Here! That deserves a REWARD!', feels: 1, tip: 4 },
      { say: 'Want to feel my forehead?', back: 'NOT the forehead! That is a FOUNTAIN! You are a whole FOUNTAIN!', feels: -1 },
    ],
  },
]

export const HER_FRIENDSHIP = {
  side: 'kind',
  power: { name: 'Second Wind', lasts: 1.5 }, // what she shares once they're best friends
  chats: { small, paid },
  // Some mornings the world gets to her before Clean does.
  boils: {
    from: 3, every: 4,
    over: [
      'Somebody LICKED a STAMP and sent it to me! It was a BILL! With SPIT on it!',
      'A PIGEON looked at my house! With its WHOLE FACE!',
      'The mailman waved at me! With his INSIDE hand!',
    ],
  },
  words: [
    { replies: [
      { say: 'Calm down.', back: 'CALM?! I AM calm! THIS is calm! You should see me UPSET!' },
      { say: 'You were right. It WAS a germ.', back: '...Say that AGAIN. Slowly. ...Oh, that is NICE. Oh, I am COOLING.', right: true },
      { say: "It's only a little dirt.", back: 'LITTLE?! They all START little! So did WHALES!' },
    ] },
    { replies: [
      { say: 'Before I say sorry, I washed my hands.', back: 'BETWEEN the fingers? ...Then I accept. Your sorry is very CLEAN.', right: true },
      { say: 'Have you tried going outside?', back: 'OUTSIDE is where it all COMES from!' },
      { say: "You're overreacting. Slightly.", back: 'SLIGHTLY?! I have never done ANYTHING slightly!' },
    ] },
    { replies: [
      { say: "Let's hug it out.", back: 'With ARMS?! With the OUTSIDE of your ARMS?!' },
      { say: "You're so red. It's kind of cute.", back: 'I am BOILING and I am CUTE?! Pick ONE!' },
      { say: 'Nobody touches your bubble while I am here.', back: '...NOBODY? Not even with a STICK? ...All right. The kettle is OFF.', right: true },
    ] },
  ],
}

// What she says around all that.
export const HER_TEMPER = {
  // To herself, and anyone within a mile, for as long as she's boiling.
  boiling: [
    'I am not TALKING to you! This is me! NOT TALKING! LOUDLY!',
    'Do you hear that whistle? Those are my FEELINGS!',
    'I am at NINETY DEGREES! In cotton that is a LOT!',
    'I am FINE! This is just how FINE looks when it is ON FIRE!',
  ],
  wasRude: ['You said a RUDE thing! To my BUBBLE! The one place where I LIVE!', 'I heard what you said! I heard it TWICE! It BOUNCES in here!'],
  dares: ['And I will NOT calm down! Go on! TRY me!', 'NOTHING can help me now! What have you GOT?!'],
  dareAgain: ['Got anything BETTER?!', 'NEXT! And make it CLEANER!'],
  well: ['WELL?! I am LISTENING! With BOTH ears! I am MOSTLY ears!'],
  sungTo: [
    'Is that about ME? ...Nobody ever put me in a SONG. ...Does it have a second VERSE?',
    'You are so FLAT. It is WONDERFUL. Flat things are easy to WIPE.',
    'I felt that in my STEM. ...Fine. FINE. I am not mad. I am HUMMING.',
  ],
  minted: ['Is it WRAPPED? It IS wrapped! It is one of MINE! It came HOME!', 'A mint? For ME? I have only ever been on the GIVING side of mints!'],
  // Once they're that close.
  closer: ['Come HERE. No, CLOSER. I have something for you, and it is NOT contagious.'],
  greets: ['It is YOU! My favorite RISK!', 'My BEST friend! You are winning by a LOT!', 'I waved at the DOOR for practice! And then you came THROUGH it!'],
  cooled: ['I was going to stay mad until THURSDAY. I had it in my CALENDAR. But LOOK at this place!'],
}
// The day she has only one name on her list, and it's his.
export const HER_BEST = {
  counted: ['Clean. I counted all my FRIENDS today. It took ONE second.', 'It is YOU. You are the whole LIST.'],
  washed: 'So I washed my HAND. Then I washed the SOAP. I am READY. We are going to TOUCH. Be GENTLE.',
  vow: 'I will not wash this hand until SIX. ...FIVE THIRTY.',
  shoo: 'That was my BREATH. I made it MYSELF. Now SHOO, before I get used to HANDS!',
}
// The ways to do it. high: how far above the middle of what he sees. gap: how much air is between them. tilt: how far her fingers lean over.
export const FIVES = [
  { say: 'High five!', back: 'It was WARM! It was SOFT! It is just a FOOT that says HELLO!', high: 0.1, gap: 0.03, tilt: 0 },
  { say: 'Low five. Nice and easy.', back: 'So LOW! So BRAVE! I felt that all the way down my STICK!', high: -0.17, gap: 0.03, tilt: 0.7 },
  { say: 'Air five. Safety first.', back: 'We did not even TOUCH! And I felt EVERYTHING! It was PERFECT!', high: 0.1, gap: 0.16, tilt: 0 },
]
export const SECOND_WIND = {
  name: 'Second Wind',
  pitch: 520,
  given: ['Hhhello! I am her breath! She brushed me TWICE!', 'I will be hhhanging around in your lungs. Do you hhhave a window?'],
  puffs: ['Hhhuff! Hhhuff! I am hhhelping!', 'Hhhurry up and sit down! I am only ONE breath!', 'We are out of puff! I counted! I AM the puff!'],
}

export const SONGS = ['♪ Scrubby-dub-dub, no germs in the tub! ♪', '♪ You are the shine in my dishwater! ♪', '♪ Nobody dusts it like you do! ♪']
export const CLEAN_SINGING = { name: 'Clean, singing', pitch: 0, pace: 0.45 } // the song itself is in sound.js

// The little things she gives away, and what they think of that.
export const WRAP_STAR = {
  name: 'Wrap Star',
  pitch: 330,
  given: ['Yo! Fresh out the bowl! Keep me in your POCKET, I am a BIG DEAL!'],
  eaten: ['Yo! I am a mint, I got the glow! Unwrap me slow, and there I g-- *crunch*', "They call me a wrapper 'cause I'm-- *crunch*", 'One mic! One mint! One-- *crunch*'],
}
// A bag of popcorn who knows people.
export const DON_POPPERONI = {
  name: 'Don Popperoni',
  pitch: 118,
  given: ['Somebody did you a favor today, kid. One day I will come and ask for one back. It will be about BUTTER.'],
  eaten: ['Listen to me, kid. Nobody eats the Don and-- *crunch*', 'My whole family is in this bag. Show some resp-- *crunch*', 'It was nothing personal. It was only sal-- *crunch*'],
}
export const SEALED_RAG = {
  name: 'Sealed rag',
  pitch: 250,
  given: ['Mmmf! Mmf mmmf MMF! (He is vacuum-packed.)'],
  opened: ['*gasp* AIR! Sweet AIR! What YEAR is it?!', '*gasp* I have been holding my breath since the FACTORY!', '*gasp* FREEDOM! Oh. It is a JOB. Hello, job!'],
}
