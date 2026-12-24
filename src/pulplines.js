// What gets said at the market stall, before, during and after the slicing. Plain data, no rules.

const who = (name, pitch, poked, more = {}) => ({ name, pitch, poked, ...more })

export const PULP = who('Pulp Friction', 175, [
  'Do not poke the ORANGE! I am mostly JUICE!',
  'Careful! I bruise! Emotionally!',
  'Hands off the fruit! I AM the fruit!',
], {
  // Before anybody stops him.
  waits: [
    'Tok tok tok. Morning! You want that sliced? It is sliced. It was ALREADY sliced.',
    'One slice, I said. ONE. That was on Tuesday.',
    'Fresh fruit! Thin fruit! VERY, VERY thin fruit!',
    'Everybody wants an apple. NOBODY wants four hundred apples.',
  ],
  again: ['Back for SECONDS?! Everybody comes back for SECONDS!', 'More? MORE! I have so much MORE!', 'You had JUICE behind your ears! It suited you!'],
  frenzy: [
    'SLICE! SLICE! SLICE! It goes ZIP! It goes ZING!',
    'You wipe it! I SLICE it! This could go on ALL DAY!',
    'Is that a clean SPOT? I can FIX that!',
    'Five a day, they said! FIVE! I am on five HUNDRED!',
    'FRUIT SALAD! FRUIT SALAD! Hold out your STREET!',
    'I do not even LIKE fruit! I just like the ZIP!',
  ],
  stunned: [
    'Ooooh. Look at all the little LEMONS. Going round and round.',
    'Mommy? I do not want to go in the fridge.',
    'Who put the sky down THERE?',
    'I can taste PURPLE.',
  ],
  recovers: ['WHERE was I? SLICING! I was SLICING!', 'That was a COCONUT! You can not SLICE a coconut! That is CHEATING!', 'I am FINE! I am FRESH! I am FURIOUS!'],
  panics: ['Stop CLEANING! I am running out of ME!', 'I am going RED! I am turning into a BLOOD ORANGE!', 'You are squeezing me DRY! Nobody squeezes ME!'],
  swamped: ['HA! Fruit from HERE to THERE! That is not a stall, that is a SMOOTHIE!', 'You are up to your knees in MANGO, my friend! Mango WINS!'],
  leaves: ['Where are you GOING? It was just getting JUICY!', 'Take some WITH you! Take ALL of it!'],
  washed: ['BRRR! I am being RINSED! I am not even in a BOWL!'],
  sprayed: ['SOAP? On FRUIT? You are a MONSTER!'],
  // Once he's himself again.
  after: [
    'I only peel now. Slowly. With my tongue out.',
    'I sold a WHOLE melon today. In ONE piece. I cried a little.',
    'My hands are so quiet. I can hear them NOT slicing.',
    'The plum and I are friends now. She made me sign something.',
  ],
})

// She has seen it all, from very close up.
export const PLUM = who('Prudence', 640, [
  'EEK! Oh. You are not a knife. Hello.',
  'I am a PLUM. I am one slip away from being a JAM.',
  'Do not squeeze! People always SQUEEZE!',
], {
  helps: ['Psst! He can not slice a COCONUT! They are in the CRATES!', 'Behind you! ...No. In FRONT of you. It is EVERYWHERE!', 'A COCONUT! On his HAT! Trust me, I am FRUIT!'],
  dizzy: ['CLEAN! NOW! It counts DOUBLE when he can not look!', 'He is out! Quick, before he RIPENS again!'],
  after: ['I am still WHOLE! I am the roundest plum in TOWN!', 'He says good morning to me now. With his hands BEHIND his back.', 'I used to shake all day. Now I only shake when I am HAPPY.'],
})
export const JUICE = who('Juice', 480, ['Freshly SQUEEZED! All over the STREET!', 'I am one hundred percent NATURAL! Natural is STICKY!', 'Do not wipe me! I am full of VITAMINS!'], {
  sprayed: ['Soap does not go with me. NOTHING goes with me.'], vacuumed: ['Slurp all you like! I am a DRINK!'],
})
export const BITS = who('Bits', 720, ['Some people LIKE us!', 'It says "with bits" on the bottle! We are the BITS!', 'We were nearly a jam! We had DREAMS!'], {
  washed: ['Too HARD! We are only little BITS!'], vacuumed: ['We go stringy! You will REGRET it!'],
})

// The first time they meet, and the last time he slices anything.
export const MEETS = [
  [PULP, 'You want me to STOP? I said ONE slice. That was on TUESDAY. My hands just kept GOING.'],
  [PLUM, 'Psst! You with the rag! He can not slice a COCONUT! There are some in the crates! BONK him!'],
  [PULP, 'Is that a CLEAN street? With NOTHING on it? HERE COMES THE FRUUUIT!'],
]
export const BEATEN = [
  [PULP, '...It is quiet. My hands are just... hands.'],
  [PULP, 'I always made MORE of it. Nobody ever made LESS of it. You squeezed it all right out of me.'],
  [PLUM, 'I am WHOLE! I am a whole PLUM! I am going to be SO round!'],
]
export const PAYS = [PULP, 'Here. That is everything in the till. It is a bit sticky. From now on, I only PEEL.']

export const STALL_WORDS = {
  rightTool: {
    'stall street': 'That is juice on the street. Press <kbd>5</kbd> and hose it away',
    'stall counter': 'Those are bits on the counter. Press <kbd>1</kbd> and wipe them off',
  },
  first: 'That is <b>Pulp Friction</b>. He can\'t stop slicing. Look at him and press <kbd>E</kbd>',
  begins: 'Clean up his fruit and his juice runs out! And look in the crates: <kbd>E</kbd> grabs a <b>coconut</b>',
  grabbed: 'Now look at him and press <kbd>E</kbd>. <b>Bonk!</b>',
  dizzy: 'He sees STARS! Clean fast, it counts <b>DOUBLE</b> now. <kbd>5</kbd> hoses the street, <kbd>1</kbd> wipes the counter',
  panics: 'His juice is nearly gone! Don\'t stop now!',
  swamped: 'Whoops. Fruit EVERYWHERE. You lost nothing at all: look at him and press <kbd>E</kbd> to go again',
  left: 'You walked off, so he calmed down a bit. He will be there when you want him',
  won: '<b>Pulp Friction</b> only peels from now on. The town is safe from fruit salad',
  leftovers: 'Look for the glow. Hose the street with <kbd>5</kbd>, wipe the counter with <kbd>1</kbd>',
}
