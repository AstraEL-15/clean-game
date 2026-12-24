// What Mr. Floorunder wants to talk about, everything Clean could say back, and what sets him off. Plain data. See herchats.js.

const small = [
  {
    id: 'feet', ask: 'How BIG are your feet? Be HONEST. I have to PLAN around them.',
    replies: [
      { say: 'Tiny. I tiptoe everywhere.', back: 'TINY! I would let you walk on me! ...That was a figure of SPEECH! Stay THERE!', feels: 1 },
      { say: 'Big enough to leave a mark.', back: 'A MARK?! I HAVE a mark! It says SIZE TWELVE!', feels: -1 },
      { say: 'I am thinking of getting slippers.', back: 'SLIPPERS! Soft, QUIET slippers! Take this! Get the ones with BUNNIES!', feels: 1, tip: 4 },
    ],
  },
  {
    id: 'sides', ask: 'Both my eyes are on ONE side. What do you think is on the OTHER side?',
    replies: [
      { say: 'Gum. A lot of gum.', back: 'GUM?! How LONG has it been there?! WHY did nobody SAY anything?!', feels: -1 },
      { say: 'Your good side.', back: 'I have a GOOD side?! Has anybody TOLD it?!', feels: 1 },
      { say: 'A surprise party.', back: 'That explains the NOISE! Here! Somebody left this on my BACK!', feels: 1, gives: 'popcorn' },
    ],
  },
  {
    id: 'stand', ask: 'Somebody told me to STAND UP for myself. Do you have any idea how far UP that is?',
    replies: [
      { say: 'You could lie down for yourself.', back: 'LIE DOWN for myself! I have been doing it for YEARS! I am an EXPERT! Take this!', feels: 1, tip: 3 },
      { say: "I'll hold you up from behind.", back: 'You would do THAT? Like a COATHANGER? ...That is the nicest thing anybody has HUNG on me.', feels: 1 },
      { say: 'Just grow a spine.', back: 'I HAVE a spine! It is SIDEWAYS!', feels: -1 },
    ],
  },
  {
    id: 'guests', ask: 'My guests came for a WEEKEND. That was four YEARS ago. How do I ask them to LEAVE?',
    replies: [
      { say: 'Yawn. Loudly. Look at the clock.', back: 'I TRIED! Remy yawned BACK! Then he introduced HIMSELF! ...It was a good idea, though.', feels: 1 },
      { say: 'Tell them the cat is coming.', back: 'WHAT cat?! WHEN?! HOW BIG IS THE CAT?!', feels: -1 },
      { say: 'Charge them rent.', back: 'RENT! Remy would pay it EVERY DAY! He would FORGET he paid! Here! Take your SHARE!', feels: 1, tip: 5 },
    ],
  },
  {
    id: 'rain', ask: 'When it RAINS out there, do you get wet from the TOP? All at ONCE?',
    replies: [
      { say: 'We go soggy. Like your newspapers.', back: 'We do NOT talk about the NEWSPAPERS!', feels: -1 },
      { say: "Yes. It's a shower you didn't order.", back: 'And you do not even get to choose the TEMPERATURE! You are so BRAVE! Have a mint!', feels: 1, gives: 'mint' },
      { say: 'We have little roofs on sticks.', back: 'A ROOF! On a STICK! I could hold one over ME! Then they would all walk on the ROOF!', feels: 1 },
    ],
  },
  {
    id: 'hall', ask: 'A man in a shop ROLLED ME UP. He said I would look nice in his HALL. Should I be FLATTERED?',
    replies: [
      { say: 'You already are. Flat-tered.', back: '...FLAT. TERED. I have to lie down. I AM lying down. Take this and GO, before I laugh and get a WRINKLE.', feels: 1, tip: 5 },
      { say: 'Did he measure you first?', back: 'TWICE! And then he said "HMM"! What does "HMM" MEAN?! ...Thank you for asking. NOBODY asked.', feels: 1 },
      { say: 'What color was the hall?', back: 'WHOSE side are you ON?!', feels: -1 },
    ],
  },
  {
    id: 'tall', ask: 'I had a dream that I was TALL. I could see over a CURB. What does it MEAN?',
    replies: [
      { say: "Curbs aren't even that tall.", back: 'To YOU! To me it is a CLIFF! It has a VIEW!', feels: -1 },
      { say: "You're going up in the world.", back: 'UP! It is all BIRDS up there! ...But thank you! I will bring a HAT!', feels: 1 },
      { say: "I'll carry you to one. We'll look together.", back: 'You would LIFT me? Up to a CURB? ...I need a moment. Here. It is SEALED. I did not cry on it.', feels: 1, gives: 'fresh rag' },
    ],
  },
]

const paid = [
  {
    id: 'step', ask: 'Now the TRUTH. Did you step on me while you were cleaning? Even a LITTLE?',
    replies: [
      { say: 'I was swimming. The whole time.', back: 'He SWIMS! He does not even use the FLOOR! Take this! You are the best kind of FEET!', feels: 1, tip: 5 },
      { say: 'I checked the floor for eyes first.', back: 'EVERYBODY should check for eyes! It should be on a SIGN! Here! Print me a SIGN!', feels: 1, tip: 3 },
      { say: 'Only twice.', back: 'TWICE?! I only felt ONE! Where is the OTHER one?!', feels: -1 },
    ],
  },
  {
    id: 'tell', ask: 'What will you tell people about my HOUSE? They ASK, you know. Through the GLASS.',
    replies: [
      { say: 'That it is a bit damp.', back: 'DAMP?! It is MOIST! It is LUXURY moist!', feels: -1 },
      { say: 'That the view is amazing.', back: 'The view! That is ME! I am the VIEW! ...And the driveway. Take this. You have an EYE. You have TWO!', feels: 1, tip: 4 },
      { say: "That I'd move in tomorrow.", back: 'NO! ...I mean, that is very KIND! But NO! I already have THREE! Take a rag! Go HOME!', feels: 1, gives: 'fresh rag' },
    ],
  },
  {
    id: 'breath', ask: 'How do you hold your BREATH for so long? I can only do forty-one SECONDS.',
    replies: [
      { say: 'I think about soap.', back: 'SOAP! Of COURSE! It is already a BUBBLE! Have a mint! It is nearly AIR!', feels: 1, gives: 'mint' },
      { say: 'You should try having lungs.', back: 'I did not get a CHOICE! Nobody gave me a LIST!', feels: -1 },
      { say: 'What breath? ...Oh no.', back: 'Do NOT think about it! KEEP not thinking about it! LOOK! MONEY!', feels: 1, tip: 6 },
    ],
  },
  {
    id: 'scared', ask: 'Be honest. Did I look SCARED today? At any POINT?',
    replies: [
      { say: 'You screamed at a sponge.', back: 'It was BEHIND me! EVERYTHING is behind me!', feels: -1 },
      { say: 'You looked brave. Brave and beige.', back: 'BEIGE! That is my bravest COLOR! You NOTICED!', feels: 1, tip: 5 },
      { say: 'Only when you blinked.', back: 'I blink a LOT. But they were very SHORT. ...I will take it!', feels: 1 },
    ],
  },
  {
    id: 'rug', ask: 'If I was a RUG, and I am NOT a rug, would you VACUUM me?',
    replies: [
      { say: "Never. I'd ask you to dance.", back: 'With WHAT feet?! ...YES. The answer is YES. Take this. It is for the BAND.', feels: 1, tip: 4 },
      { say: "I'd hang you up so nobody steps on you.", back: 'On a WALL? Like ART? ...I have to go and practice my SMILE. Here! It is clean! Do my GOOD side!', feels: 1, gives: 'fresh rag' },
      { say: 'On the low setting.', back: 'There is a SETTING?! You have THOUGHT about this!', feels: -1 },
    ],
  },
]

export const FLOUNDER_FRIENDSHIP = {
  side: 'neutral',
  power: { name: 'Belly Slide', slides: true }, // what he teaches once they're best friends
  chats: { small, paid },
  boils: {
    from: 3, every: 4,
    over: [
      'Somebody put a WELCOME sign next to me! WELCOME! With an ARROW! To my FACE!',
      'I got a CATALOG in the mail! For RUGS! I am on page SEVEN!',
      'The weatherman said it would be FLAT CALM! What does HE know about being flat AND calm?!',
    ],
  },
  words: [
    { replies: [
      { say: "It's not the end of the world.", back: 'It is the BOTTOM of the world! I LIVE there!' },
      { say: 'Next time I will walk around you. Twice.', back: '...TWICE? Even if you are in a HURRY? ...Oh. Oh, my stripes are going DOWN.', right: true },
      { say: 'You look tense.', back: 'I am as LOOSE as I GET! This is me LOOSE!' },
    ] },
    { replies: [
      { say: 'Look on the bright side.', back: 'I have ONE side! It is looking at the CEILING!' },
      { say: 'Take a deep breath.', back: 'Of WHAT?! We are under WATER!' },
      { say: 'You have every right to lie there.', back: '...I DO. I have the RIGHT. And the LEFT. And the bit in the MIDDLE. ...Thank you.', right: true },
    ] },
    { replies: [
      { say: 'I can scream with you, if you like.', back: 'AAAAAAAAH! ...Oh, that is much better with TWO.', right: true },
      { say: "Let's take it one step at a time.", back: 'STEP?! Did you say STEP?!' },
      { say: 'Everybody gets stepped on sometimes.', back: 'EVERYBODY?! Is there a SCHEDULE?!' },
    ] },
  ],
}

// What he says around all that.
export const FLOUNDER_TEMPER = {
  boiling: [
    'I am NOT talking to you! I am talking to the FLOOR! The FLOOR understands!',
    'I am a CHESSBOARD! That is how UPSET I am! I am a whole BOARD GAME!',
    'Do NOT look at me! ...You are looking at me! STOP having EYES!',
    'I am seeing RED! And BLACK! In SQUARES!',
  ],
  wasRude: ['You said a RUDE thing! And I was lying DOWN! I had nowhere to GO!', 'I have been walked on by EXPERTS, and THAT one hurt!'],
  dares: ['And I will NOT get up! That is a THREAT! Go on! TRY me!', 'NOTHING can cheer me up! I am at the BOTTOM! There is no more DOWN!'],
  dareAgain: ['Is that ALL?! I have been comforted by PUDDLES that were better!', 'NEXT! And watch your FEET while you say it!'],
  well: ['WELL?! I am all EARS! I do not HAVE ears! I am all... SIDE!'],
  sungTo: [
    'It is so FLAT. Like ME. ...It is beautiful. It is about ME, is it not?',
    'Under water it sounds like SOUP. ...I LIKE soup. Do it AGAIN.',
    'My squares are fading. Look. I am almost BEIGE. ...Keep HUMMING.',
  ],
  minted: ['It FIZZES! There is a tiny STORM in my mouth! I forgot what I was MAD about!', 'You are giving me YOUR mint? Off YOUR person? ...I am going to keep the WRAPPER.'],
  closer: ['Come DOWN here. No, LOWER. I want to show you something. It is about FLOORS.'],
  greets: ['It is YOU! I would know those FEET anywhere!', 'My BEST friend! You went AROUND me again! I SAW it!', 'You are HERE! I was just lying about you! ...I mean AROUND. Thinking.'],
  cooled: ['I was going to stay upset ALL WEEK. But you made it so NICE down here. My squares are GONE.'],
}
