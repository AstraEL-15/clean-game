// What everybody in Sir Plus's shop says, including the things you can take home. Plain data, no rules.

const who = (name, pitch, poked, more = {}) => ({ name, pitch, poked, ...more })

export const SIR_PLUS = who('Sir Plus', 205, [
  'Mind the armor! It is mostly COLANDER!',
  'Everything MUST go! It is not going! WHY is it not going?',
  'I ordered ten of everything. They sent ten THOUSAND of everything. I live here now.',
  'Buy ONE thing, get ANOTHER thing, whether you want it or not!',
  'A knight never haggles. PLUS I do not know how.',
], {
  about: [
    'Tools on YOUR right. Treasure on your left. Regret in the back.',
    'Take your time! I have eleven thousand clocks! One of them is right!',
    'The umbrellas? It has never rained here. We live in a TUB.',
    'Need a duck? I have more ducks. I have SO many ducks.',
  ],
  back: ['A customer! A REPEAT customer! There is no word for that! There has never been a NEED!', 'Welcome back! Nothing has sold! PLUS it had babies!', 'Clean! My best customer! My ONLY customer! My HERO!', 'HALT! Who goes th... oh, it is you! Come in! Step over the ducks!'],
  short: ['Not quite enough! Go scrub something! I will guard it with my LIFE!', 'So close! PLUS so far! Come back richer!', 'I would give it away, but then I would be Sir MINUS.', 'Your pocket is brave, but it is LIGHT.'],
  saving: ['A knight buys his SWORD before his garden ornaments!', 'NO! You will need that money for a tool! I am a TERRIBLE salesman!', 'On MY watch? Tools first! Toys second! I have a CODE!'],
  sold: ['SOLD! Did you hear that? I said SOLD! I have never SAID it before!', 'KA-CHING! PLUS you get a mint! PLUS my friendship! No returns on the friendship!', 'It is GONE! An actual gap on my shelf! I am going to stand in it!', 'Take it! TAKE it! Before it multiplies!'],
  'power washer': ['The WASHER! Careful! He cleans driveways, walls and small regrets!'],
  'long duster': ['The long duster! For cobwebs, ceilings and people who are too tall!'],
  mint: ['One mint! PLUS the wrapper! That is TWO things!'],
  car: ['Ah. HER. I have too much of everything. But I only have ONE of those.', 'She is not surplus. She is the opposite. She is JUST ENOUGH.'],
  thrown: ['My VISOR!'], sprayed: ['I will RUST! ...Do it again. It tickles my rivets.'], washed: ['That is a power washer! I SOLD you that! PLUS I REGRET it!', 'My ARMOR is filling UP! I am a BUCKET!'], wiped: ['You are polishing me! PLUS you are strong!'], vacuumed: ['Not the PLUME! It is a duster! It was expensive!'], dusted: ['Plume to plume! We are BROTHERS now!'],
})
export const WELCOME = [
  [SIR_PLUS, 'HALT! Who goes th... wait. Are you a CUSTOMER?'],
  [SIR_PLUS, 'You ARE! Reggie! REGGIE! Wake up! It is HAPPENING!'],
  ['Reggie Ster', 'Ka... chi... is this a dream?'],
  [SIR_PLUS, 'I am SIR PLUS! I ordered ten of everything. They sent ten THOUSAND. Please. Help me.'],
  [SIR_PLUS, 'Tools hang on the RIGHT. You will NEED those. The rest is for a house you love.'],
  [SIR_PLUS, 'And behind the glass... no. Do not look. You LOOKED.'],
  ['Miss Fortune', 'Hello, darling. I cost a hundred thousand dollars. I will wait.'],
  [SIR_PLUS, 'One level better than CLEANER\'S car. The little road shows how far you are. PLUS it is adorable.'],
]
export const REGGIE = who('Reggie Ster', 330, ['Ka-CHING! ...Sorry. Reflex.', 'I have never been opened by somebody with MONEY.', 'My drawer is full of buttons. He counts them every night.', 'Do I hear coins? ...No. It was a spoon again.'],
  { sold: ['KA-CHING! I STILL GOT IT!', 'KA-CHING! Oh! Oh, that felt GOOD!', 'Ka-CHING-a-ling-a-LING!'] })
export const QUACKSTOCK = who('The Quackstock', 880, ['SQUEAK! Squeak. Squeak? SQUEAK!', 'We are four hundred. We are ONE. Squeak.', 'Pick me! No, me! No, ME! Squeak!', 'One of us is real. We will not say WHO.'])
export const FORTUNE = who('Miss Fortune', 265, [
  'You may look, darling. Looking is free. It is the only thing about me that is.',
  'Zero to spotless in three seconds.',
  'I do not need gas. I run on compliments.',
  'His spoiler holds TWO liters. Mine holds six. I am not bragging. I am PARKED.',
  'Every dollar you keep is one step closer, darling. I counted. I have time.',
], {
  car: ['You are staring, darling. Good. Keep going.', 'Close your eyes. Hear that? That is me, NOT being driven. Yet.', 'One day you walk in here with a very heavy pocket. I will act surprised.'], sprayed: ['A wash? Through GLASS? Bold. I like bold.'], wiped: ['You missed a spot. Lower. There. Now look at me through it.'] })

// Everything he can take home, by what it's called on the price tag. offer: how the button says it. moves: where it's going. pitch: what Sir Plus says about it.
export const PIERRE = who('Pierre Pressure', 240, ['Do it. Press the trigger. EVERYBODY is doing it.', 'You see that driveway? It is LAUGHING at us.', 'No pressure. ...Hah! ALL the pressure!', 'I do not wash things. I CONVINCE them.'], {
  // On Clean's back, with an opinion about every stain.
  start: ['Stand BACK, little stain. This is between HIM and ME.', 'Ahh. Wet concrete. The perfume of my YOUTH.', 'Point me at it. Then look away. It will not be PRETTY. Then it will be VERY pretty.'],
  working: [
    'Straight LINES! We are not ANIMALS!',
    'Overlap a little! A good stripe LEANS on its neighbor!',
    'You see that? It was brown. Now it is NOT. That is called ART.',
    'I am not angry. I am PRESSURIZED.',
    'Slowly! SLOWLY! You do not rush a SOUFFLE!',
    'Resist all you want, little moss. It only makes me LOUDER.',
  ],
  done: ['VOILA! I am weeping. It is only water. It is ALWAYS only water.', 'FINI! Somebody frame it! Frame the whole DRIVEWAY!'],
})
export const TOOTS = who('Toots', 460, ['PFFFFRT. ...That was the SOFA.', 'Pardon me! Pardon YOU! Pardon EVERYBODY!', 'I was silent once. That was WORSE.', 'It is not rude. It is AIR. With opinions.'])
export const GNELSON = who('Gnelson', 150, ['I did NOT move. I have never moved. Stop blinking so much.', 'I guard this garden. Mostly from YOU.', 'The G is silent. So am I. Until midnight.', 'You turned your back on me. Interesting choice.'])
export const FLO = who('Flo Mingo', 520, ['I have been on this leg since TUESDAY.', 'Which leg? THIS leg! ...Oh no. I forgot which one is mine.', 'I am not pink. I am RAW GLAMOUR.', 'Yoga is just standing, honey. But EXPENSIVE.'])
export const IVY = who('Ivy League', 390, ['I went to Hortivard. I graduated top of my GRASS.', 'Water me. No, not like that. With RESPECT.', 'I photosynthesize. What do YOU do?', 'Whisper to me. I only take compliments in Latin.'])
export const CRISPIN = who('Crispin', 480, ['DING! Ooh! I scared MYSELF!', 'Light brown? Dark brown? I only do SURPRISE.', 'I have crumbs in places I cannot reach.', 'Bread goes in SCARED and comes out TOUGH. Like us.'])
export const BLOBERT = who('Blobert', 120, ['Bloooop. ...That was a thought.', 'I had an idea... it floated... up... and now it is... two ideas.', 'Time is a bubble... it goes up... and then it is wet...', 'Do not rush me... I have been awake... since the seventies...'])
export const SHIMMY = who('Shimmy', 640, ['Hit me! HIT ME AGAIN! Everybody DANCE!', 'I am eighty percent mirror and twenty percent PARTY!', 'Do not look at me! Look at YOU! In ME! Two hundred times!', 'The floor is LAVA! The good kind! The DANCING kind!'])
export const POLINA = who('Trampolina', 440, ['Boing? Boing. BOING!', 'Everybody walks all over me, and I LOVE it!', 'I always bounce back. ALWAYS. It is all I have.', 'You are heavier than you look! That was a COMPLIMENT!'])

export const GOODS_WHO = {
  'power washer': PIERRE, 'whoopee cushion': TOOTS, 'garden gnome': GNELSON, 'lawn flamingo': FLO, 'magic plant': IVY, toaster: CRISPIN, 'bubble lamp': BLOBERT, 'mirror ball': SHIMMY, trampoline: POLINA,
}
// What he says about each thing, and where it ends up.
export const ABOUT = {
  'power washer': { pitch: 'Pierre Pressure! He takes a driveway PERSONALLY!', moves: 'He is <b>yours to keep</b>, and rides along on your back. Press <kbd>5</kbd> to hold him, wherever you are' },
  'long duster': { pitch: 'The long duster! It is a stick PLUS a cloud!', moves: 'It is <b>yours to keep</b>. Press <kbd>4</kbd> to hold it, wherever you are' },
  mint: { pitch: 'Mints! For when you are pooped! I eat them for the CRINKLE!', moves: 'It is in your pocket. Press <kbd>F</kbd> when you get tired, or hold it to choose' },
  'fresh rag': { pitch: 'A clean rag, sealed for freshness! It has never seen ANYTHING!', moves: 'It is in your pocket. Press <kbd>F</kbd> when yours is filthy' },
  plaster: { pitch: 'Plasters! For when life hits BACK! Plus one spare, for your FEELINGS!', moves: 'It is in your pocket. Press <kbd>F</kbd> when your soap has a bruise' },
  'whoopee cushion': { pitch: 'Classic comedy! I have nine hundred. It was a long winter.', moves: 'Toots is on her way to the <b>sofa</b> at home. Say nothing to your mother' },
  'garden gnome': { pitch: 'A garden gnome! He is under WARRANTY! He is also under SUSPICION!', moves: 'Gnelson is on his way to your <b>front garden</b>. He says he will walk' },
  'lawn flamingo': { pitch: 'One flamingo! One leg! The other is EXTRA! ...It is a joke! Both legs included!', moves: 'Flo Mingo is on her way to your <b>front lawn</b>. She already looks bored' },
  'magic plant': { pitch: 'She went to a very good school. She will tell you. She will NOT stop telling you.', moves: 'Ivy League is on her way to your <b>living room</b>, by the front door' },
  toaster: { pitch: 'It toasts BOTH sides! PLUS the kitchen!', moves: 'Crispin is on his way to your <b>kitchen counter</b>. Your father is thrilled' },
  'bubble lamp': { pitch: 'A lamp full of slow bubbles. I looked into it on Monday. It is Thursday.', moves: 'Blobert is on his way to <b>your bedroom</b>, upstairs. He will be... a... while' },
  'mirror ball': { pitch: 'Two hundred tiny mirrors! Two hundred tiny MES!', moves: 'Shimmy is going to hang in your <b>living room</b>. Click on her for a party' },
  trampoline: { pitch: 'A trampoline! What goes up must come DOWN! We tested it on a cat! The cat asked for MORE!', moves: 'Trampolina is on her way to your <b>backyard</b>. Hop on' },
}
// What his parents say the first time they see it at home.
export const AT_HOME = {
  'whoopee cushion': { who: 'Lemom', text: 'Sweetie, your father sat down and made a noise. He is VERY proud of himself.' },
  'garden gnome': { who: 'Lemom', text: 'That gnome was by the flowers this morning. And by the window. And by my BED.' },
  'lawn flamingo': { who: 'Soda Pop', text: 'I stood next to the flamingo. On one leg. She won.' },
  'magic plant': { who: 'Lemom', text: 'The plant corrected my GRAMMAR, honey. I like her. We are having tea.' },
  toaster: { who: 'Soda Pop', text: 'TOAST, son! We have TOAST now! We are toast PEOPLE!' },
  'bubble lamp': { who: 'Lemom', text: 'There is a lamp in your room that says bloop. I said bloop back. We have an understanding.' },
  'mirror ball': { who: 'Soda Pop', text: 'Click on the shiny one, son. Click on her. Dad has been PRACTICING.' },
  trampoline: { who: 'Lemom', text: 'I had ONE go on the trampoline. I saw the neighbors. The neighbors saw ME.' },
}
// Sir Plus opens his shutter one day, and Gee P.S. can't keep quiet about it.
export const PLACE = "Sir Plus's shop"
