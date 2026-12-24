// What Cleaner shouts over other people's fences, and what his fan club makes of it. Plain data, no rules.
import * as STORY from './story.js'

export const CLEANER = {
  ...STORY.CLEANER,
  // What he's famous for.
  yells: [
    'HEY, I CAN DO THIS JOB CLEANER!',
    'HEY, I CAN DO THIS JOB CLEANER! ...Yes, AGAIN! It is a very good line!',
    'HEY, I CAN DO THIS JOB CLEANER! They put it on a MUG!',
  ],
  // The work was over before he ever heard about it.
  late: ['HEY, I CAN DO THIS JOB CLEANER! ...Oh. It is DONE already? ...Then I would have done it EARLIER!'],
  working: [
    'You call that a STRIPE? I have seen better stripes on a BEE!',
    'You missed a spot! THERE! ...No. There? ...What does a spot LOOK like?',
    'Is that WATER? I use only the tears of happy CUSTOMERS!',
    'I would be done by now! I would have been done YESTERDAY! I would have been done before it got DIRTY!',
    'Wrong! All wrong! You are holding the... the THING! The squirty THING!',
    'My arms are bigger than your WHOLE BODY! That is just MATH!',
  ],
  resting: [
    'Taking a BREAK? I take breaks too! I call them WEEKDAYS!',
    'Look, everybody! A STATUE of somebody not cleaning! Very REALISTIC!',
    'Do not stop on MY account! I came ALL this way to say you are too SLOW!',
  ],
  // Quietly, when he thinks nobody is listening.
  quiet: ['...It was a good bucket.', '...Squeaky swear. Huh. ...I have not said that in years.', '...Who told you I still know the handshake?'],
  leaves: ['Fans! We are LEAVING! I have a... a THING. A shiny one. Somewhere ELSE.', 'Is it dusty out here? My eyes are... it is DUSTY. We are LEAVING!'],
  poked: ['Hands OFF the label! It says a hundred and TEN percent!', 'Careful! I was polished this MORNING! By a man named GLENN!', 'Was that a RAG? On ME? I am ALREADY clean! I am clean-ER!'],
  washed: ['Not the STAR! Anything but the STAR! ...I mean. HA! That tickled!', 'I am WATERPROOF! I am just screaming for FUN!', 'STOP! I am FULL! I do not need a REFILL!'],
  sprayed: ['BLUH! Is that SOAP? How do people LIVE like this?'],
  // When Clean walks up to him. oldDays: that's the one that gets him.
  asks: [
    { ask: 'Well, well! Little CLEAN! Came for my AUTOGRAPH?', replies: [
      { say: 'Nice car.', back: 'I KNOW! It has a horn at the front AND a horn at the back! In case I am ignored from BEHIND!' },
      { say: 'Want to hold the washer?', back: 'HA! ...Which end does the water... I mean NO! These are my GOOD arms!' },
      { say: 'Remember our bucket?', oldDays: true },
    ] },
    { ask: 'Do you know what they call me now? The BEST! I asked them to!', replies: [
      { say: 'They called you Smudge once.', oldDays: true },
      { say: 'Who are "they"?', back: 'THEM! The three over THERE! ...That is a LOT of people if they stand CLOSE!' },
      { say: 'Good for you.', back: 'THANK you! ...Wait. Say it MEANER. I had a whole ANSWER ready!' },
    ] },
    { ask: 'I bet you wish you had MY life! I have a sponge made of GOLD! It does NOTHING!', replies: [
      { say: 'Then why keep it?', back: 'Because it... it LOOKS at me. Next QUESTION!' },
      { say: 'Do you still know the handshake?', oldDays: true },
      { say: 'What did you clean today?', back: 'My SCHEDULE! There is NOTHING on it! SPOTLESS!' },
    ] },
  ],
}
// While he's far away in his head.
export const FAR_AWAY = { ...STORY.CLEANER, pitch: 135, pace: 0.55, quiet: CLEANER.quiet, poked: ['...Hm? Oh. It is you.', '...'] }

export const FANS = {
  ...STORY.FANS,
  arrives: ['HE GOT OUT OF THE CAR! WITH HIS LEGS!'],
  swoons: [
    'HE POINTED! I SAW THE FINGER!',
    'HIS VOICE WENT RIGHT THROUGH MY FLUFF!',
    'HE LOOKED IN MY GENERAL DIRECTION!',
    'I STOOD IN HIS SHADOW! I AM NEVER LEAVING THE SHADE!',
    'I AM NEVER WASHING AGAIN! ...I AM A BATH PUFF! THIS IS A PROBLEM!',
    'HE BREATHED! DID YOU HEAR HIM BREATHE?',
  ],
  worried: ['...Boss? You stopped being LOUD.'],
  leaves: ['WAIT FOR ME! I ONLY JUST WOKE UP!', 'COME BACK! I FAINTED ON THE WRONG SIDE!'],
  poked: ['ARE YOU SOMEBODY? ...NO? THEN MOVE! YOU ARE IN FRONT OF HIM!', 'EEEE! ...Oh. It was only YOU.', 'I have fainted eleven times today. It is a PERSONAL BEST.'],
  washed: ['OOOH! I am SOAKING it up! I am TWICE the fan I was!', 'BUBBLES! They are coming out of ME!'],
}
