// What everybody says when they're not really there: asleep, or not quite awake yet. Plain data, no rules.

// mumbles: in their sleep. woken: with one eye open, and nobody is mad about it.
export const ASLEEP = {
  'Ms. Germaphobe': {
    mumbles: [
      'Zzz... no... not the doorknob... ANYTHING but the doorknob...',
      'Zzz... one germ... two germs... GET BACK HERE, three germs...',
      'Zzz... wash your hands, little sheep... all FOUR of them...',
      'Zzz... mmm... bleach...',
      'Zzz... who touched the moon... there are PRINTS on it...',
    ],
    woken: [
      'I was not ASLEEP! I was resting my eyes! In the DARK! With my MOUTH open!',
      'Is something dirty? ...No? Then why is it NIGHT and why are you HOLDING that?',
      'Oh! It is only you. I dreamed I shook somebody\'s hand. I need a minute.',
    ],
  },
  'Mr. Floorunder': {
    mumbles: [
      'Zzz... blub... five more tides...',
      'Zzz... no, officer... I have ALWAYS been this flat...',
      'Zzz... blub... mind the gap... I AM the gap...',
      'Zzz... taller... taller... I can see the TABLE...',
      'Zzz... do not wake the floor... it is me...',
    ],
    woken: [
      'AAAH! ...Oh. You. I scream when I wake up. I also scream when I do not.',
      'Is it morning? It is always so hard to tell. I only have a left and an UP.',
      'I was having the dream where I am a CARPET. ...It was wonderful, actually.',
    ],
  },
  'Auntie Septic': {
    mumbles: [
      'Zzz... om... nom... om...',
      'Zzz... breathe in, dear... now out... now rinse...',
      'Zzz... I have a very clean conscience... it is lemon scented...',
      'Zzz... gravy... no... GRAVITY... no... gravy...',
      'Zzz... child... you are standing in my dream... wipe your feet...',
    ],
    woken: [
      'I was not sleeping, dear. I was meditating very, very loudly.',
      'Ah. The night shift. Come in, child. Mind the silence, I just polished it.',
      'You woke me in the middle of a dumpling. I forgive you. The dumpling may not.',
    ],
  },
  'Mr. Slasher': {
    mumbles: [
      'Zzz... knit one... hug two...',
      'Zzz... no... YOU are a good tree...',
      'Zzz... mama duck... they are all here... I counted...',
      'Zzz... I am not scary... I am just TALL...',
      'Zzz... one more bedtime story... I will do the voices...',
    ],
    woken: [
      'EEK! ...Oh. It is you. Please do not sneak up on me in the dark. I scare so easily.',
      'Hm? Oh! I was not asleep. I was hugging the inside of my eyelids.',
      'You are up late, little friend. Do you want a blanket? I have forty.',
    ],
  },
  Lemom: {
    mumbles: ['Zzz... flip... flip... stay on the PAN, sweetheart...', 'Zzz... my little sponge... wear a scarf...', 'Zzz... who wants... seconds... everybody wants seconds...'],
    woken: ['Sweetheart! Is it morning? Are you HUNGRY? You are up. You must be hungry.', 'Mmh? Did you have a bad dream? Come here. No? Then go to BED, my zesty boy.'],
  },
  'Soda Pop': {
    mumbles: ['Zzz... pssssht... zzz... pssssht...', 'Zzz... I am not lost... it is a SHORTCUT...', 'Zzz... who touched the thermostat...'],
    woken: ['I was just resting my bubbles.', 'Wha? Who? I was WATCHING that! ...There is no telly in here. Right.'],
  },
}

// When he comes in, and somebody's snoring already.
export const SHH = [
  'Shh! <b>{who}</b> is asleep. Dirt never sleeps, so clean all you like. Or press <kbd>E</kbd> on them to wake them up',
  'Tiptoe! <b>{who}</b> is snoring. You can work anyway. Everything counts at night, too',
  'Lights out: <b>{who}</b> went to bed. The door is always open for you, though',
]

// From behind their doors, at an hour when nobody rings.
export const LATE = {
  teapot: ['It is MIDNIGHT! We are COLD! We do not get warm before EIGHT!', 'Shh! The cups are asleep! All SIX of them!'],
  carton: ['I am past my BEDTIME, not my DATE!', 'Close the door! You are letting the DARK in!'],
  boot: ['You woke the BABY! You woke ALL the babies! There are ELEVEN!', 'It is so late that my tongue is hanging out!'],
  jar: ['Zzz... crunch... zzz...', 'Go away! I am marinating!'],
  toaster: ['We are UNPLUGGED! Come back when it is TOAST time!', 'I dreamed I was a waffle iron! Do not RUIN it!'],
  cheese: ['I age at night, darling. You are WATCHING me AGE.', 'The moon and I are very close. Some say it is the same cheese.'],
  roll: ['We are folded for the night!', 'Quietly! Quietly! We are double-ply! We hear EVERYTHING!'],
  soap: ['It is SLIPPER time! I am wearing them! ...I SLIPPED!', 'Night bath! It is a thing! Do not look it up!'],
  book: ['One more chapter! I have been saying that since NINE!', 'Shh! It is the scary part! ...It was YOU ringing! I THREW the book!'],
  mug: ['No coffee after dark. I would be up all night. I would be up all WEEK.', 'I am cold, I am empty, and I am very happy like this. Good night.'],
  tin: ['Everybody was FINALLY lying down! In the SAME direction!', 'If ONE of us turns over, we ALL turn over! And now we did!'],
  anybody: ['Nobody is home! And everybody who is not home is ASLEEP!', 'Zzz... hello?... zzz... who is it?... zzz...', 'Do you know what TIME it is? No, really! My clock fell in the tub!'],
}
