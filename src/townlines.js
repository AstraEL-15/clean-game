// What everybody in the streets of Muckingham says. Plain data, no rules.

const who = (name, pitch, poked, more = {}) => ({ name, pitch, poked, ...more })

export const LITTERALLY = who('Litterally', 190, [
  'I am literally full. Literally. Look at me.',
  'People say "do not talk trash". What ELSE would I talk?',
  'I literally died this morning. Then somebody took the bag out.',
  'One day I will be recycled. I hope I come back as a bench.',
], {
  calling: ['...recalculating... recalculating... HELP...', 'I am not the one shouting. It is IN me. Get it OUT.'],
  sprayed: ['Fresh! That is literally the first time.'], washed: ['I am literally being WASHED! I am literally CRYING!'], vacuumed: ['Careful, that is my lunch.'], dusted: ['Hehe! Literally ticklish!'],
})
export const HEIDI = who('Heidi Drant', 420, [
  'I am FINE. I am totally fine. I have been holding it in since the opening ceremony.',
  'Everybody parks in front of me. Nobody ever asks how my DAY was.',
  'Dogs. Do NOT get me started on dogs.',
  'I save lives! Potentially! Eventually! It is mostly standing!',
], { sprayed: ['Do not spray me with WATER. I am FULL of water. It is RUDE.'] })
export const AD_LIBBY = who('Ad Libby', 350, [
  'It says he is cleaner than Clean. I just HOLD it, honey. I do not write it.',
  'He pays me in compliments. About HIMSELF.',
  'I am supposed to say "Call Cleaner today". So. There. I mumbled it.',
  'Between you and me: he spelled "spotless" wrong. I said nothing.',
  'Before this I was an ad for soup. I miss the soup.',
], { sprayed: ['Oh, get his face. Get right in the teeth. Lovely.'], dusted: ['A bit higher. On his nose. Pretend it is an accident.'] })
export const STAN = who('Stan Still', 160, [
  'STOP. ...Go. ...STOP. I love this job.',
  'I have seen one car. ONE. It did not stop. I think about it every night.',
  'Red is stop. Green is go. Yellow is when I get emotional.',
  'You there! Walking! Do you have a license for those feet?',
], { sprayed: ['Now everything is blurry AND red.'] })
export const SIGNMUND = who('Signmund', 230, [
  'You are looking for a direction. But are you looking for the WAY?',
  'Uphill is home. Downhill is work. And how does that make you feel?',
  'Everybody wants to know where to go. Nobody asks where I have BEEN. I have been here.',
  'Your little gadget is lost. Not in town. In LIFE.',
])
export const BENCHAMIN = who('Benchamin', 140, [
  'Oof. Oh, it is only your hand. Go on, sit. Everybody else does.',
  'I have held up some of the biggest names in this town. Heavy names.',
  'You learn a lot about people from below.',
  'I do not have a back problem. I AM a back. It is a lifestyle.',
], { sprayed: ['Wet bench! WET BENCH! Now nobody will sit on me. ...Do it again.'] })
export const SUDSANNE = who('Sudsanne', 520, [
  'La la LAAA! Oh! An audience! LA LA LAAAAA!',
  'I was carved from one single bar of soap. Every rainy day I lose a little weight.',
  'Throw a coin in and make a wish! I keep the coin. The wish is your problem.',
  'I have been running since the day I was built and I have not gotten ANYWHERE.',
], { sprayed: ['Water? For ME? You should NOT have. I mean it. I have a lot.'] })
export const DRIP = who('Drip van Winkle', 95, [
  'Zzzz... huh? Is it... bath time?',
  'I only closed... one eye... a hundred years ago...',
  'Drip... drop... do not... turn me...',
  'Wake me... when they find... the plug...',
], { sprayed: ['Mmm... five more... decades...'] })
export const BOB = who('Bob', 300, [
  'Quack.',
  'I am the biggest duck in this town and nobody has ever asked me a single question.',
  'I bob. It is what I do. It is also what I am called. I got lucky.',
  'The small ones? Not mine. They just think I know where we are going.',
])
export const BUSTER = who('Buster', 260, [
  'The bus is late. The bus has ALWAYS been late. I am not sure there IS a bus.',
  'Next bus: soon. That is what I am allowed to say.',
  'One time somebody waited here so long that they got mail.',
])
export const CORKY = who('Corky', 330, [
  'FOR SALE: one trophy. Gold. Sponge-shaped. Never earned. Oh, that is an old one.',
  'LOST: one glass slipper. Found: everybody\'s OTHER socks.',
  'YARD SALE: selling the yard. Bring a shovel.',
  'Somebody pinned a pancake on me. It still talks at night.',
  'TOWN FAIR! That was years ago. I keep the poster up. There were two of them on the picture. They looked happy.',
], {
  dusted: ['Mind the pins! And the feelings!'],
  // While somebody's note is up.
  full: [
    'Fresh trouble! Hot off the PIN! Take one along! I am getting HEAVY!',
    'Somebody had a perfect house. HAD. It is all written down here.',
    'HELP WANTED! That is not me. I am FINE. It is the notes. ...I am mostly fine.',
    'Go on, pull one off. It only stings when I think about it.',
  ],
  // And while nobody's is.
  bare: [
    'No notes today! Everybody is happy! It is TERRIBLE for business.',
    'When a perfect house goes wrong again, they pin it on me. I have the holes to PROVE it.',
    'Quiet day. Sleep on it. Trouble likes to come in the NIGHT.',
  ],
  taken: ['OW. ...No, keep it! That was my favorite PIN.', 'And off it goes. They grow up so FAST.', 'Good choice! I read it out loud all morning. I do the VOICES.', 'Ooh. Drafty. That note was my SWEATER.'],
})
export const TREEVOR = who('Treevor', 120, [
  'I have been standing here for eighty years. In a bathtub. Nobody finds that strange.',
  'You want directions? Up. I only ever went up.',
  'I am rooting for you. That is a tree joke. I have ONE.',
  'Lovely weather. I say that every day. I do not have a way to go inside.',
])

// Nobody ever sees them, but they're home. ring: what comes out from behind the door.
const door = (name, pitch, ring) => ({ name, pitch, ring })
export const NEIGHBORS = {
  teapot: door('The Spouts', 480, ['WE ARE NOT HOME! ...Who said that?', 'One moment! I am STEEPING!', 'If you are selling biscuits: YES. If not: we are at work.']),
  carton: door('Mrs. Lactaine', 360, ['Not today! I turn on Thursday!', 'Is that the fridge man? It is getting WARM in here!', 'Shake before opening! That is a THREAT!']),
  boot: door('The Sole family', 200, ['Quiet! The kids are finally ASLEEP! ...KIDS! There is somebody at the DOOR!', 'We are a bit tied up!', 'Come back tomorrow! Bring the OTHER boot!']),
  jar: door('Mr. Pickleton', 150, ['It is stuck! It is ALWAYS stuck! Run it under hot water!', 'Who is it? Speak up! I have a lid on!', 'I have not opened since summer!']),
  toaster: door('Pop and Crisp', 540, ['Two minutes! We are not DONE yet!', '...DING! Hello! ...Too late. Going back down.', 'Which one of you set it to SEVEN?']),
  cheese: door('Madame Gouda', 280, ['I see you through the hole. And the other hole. And that hole.', 'Darling, I do not come out. I MATURE.', 'If you are a mouse, use the mouse door!']),
  roll: door('The Plys', 440, ['We are out! No, really, we are OUT!', 'There are two of us! We are very close!', 'Can it wait? ...It never can, can it?']),
  soap: door('Lady Lather', 390, ['Coming! Coming! I SLIPPED! ...Coming!', 'Do not ring twice! It makes me foam!', 'I am in the tub! WE ARE ALL IN THE TUB!']),
  book: door('Paige Turner', 340, ['Shh! I am at the good part!', 'Do not tell me who it is! I want to find out at the END!', 'Come back in two chapters!']),
  mug: door('Joe', 170, ['Not before my... I AM my coffee. Hold on.', 'It is open! At the top!', 'Careful. Contents may be grumpy.']),
  tin: door('The Sardinis', 310, ['Come in! No, wait. Somebody has to go OUT first!', 'ALL of us are home! ALL of us are ALWAYS home!', 'Whose elbow is this? WHOSE ELBOW IS THIS?']),
}
// Everybody who didn't give a name.
export const SOMEBODY = door('Somebody', 300, ['Nobody is home! Nobody says hello!', '...Shh. Turn the TV down. ...It stopped knocking.', 'Leave it by the door! Whatever it is! Even if it is you!', 'We gave at the office! We ARE the office!'])
// Nobody lives here yet.
export const EMPTY = {
  shop: 'The shutter is down. A note says: <b>BACK IN 5 MINUTES</b>. It has moss on it',
  market: 'Empty crates and one very nervous plum. Nobody is selling anything today',
  floorunder: 'You hear bubbling behind the gate, and a very small, very flat scream. Nobody opens',
  septic: 'A soft gong, far away. Nobody opens',
  slasher: 'Something with very big boots is humming a lullaby in there. Nobody opens',
  germaphobe: 'The doorbell is wrapped in plastic. Nobody opens',
  family: 'You know this gate. You are not ready to knock on it yet. First, a job',
}

// The wagon. As far as she knows, she's a puppy.
export const WAGGLES = who('Waggles', 520, [
  'HONK! That means hello! It also means goodbye! It means HONK!',
  'Is it a hill? Are we going to a HILL? WHERE is the HILL?',
  'I can sit! I can ONLY sit! Look how GOOD I am at it!',
  'Scratch my axle! Lower. LOWER! Oh, now my wheel is going by itself!',
  'I used to carry soap. Then the soap got a van. Now I carry HOPE! It weighs NOTHING!',
  'I chased a car once. I caught it! Now I do not know what to do with my life!',
], {
  wags: ['Psst! PSST! Person! I have WHEELS!', 'HONK! Over HERE! I am FREE! Free is my favorite price!'],
  on: ['Are we GOING? We are GOING!', 'Everybody IN! It is just you! EVERYBODY IN!', 'Hold on to the plunger! It is STUCK! It is FINE!', 'You sat! I SIT TOO! We are both so GOOD at it!'],
  fast: ['WHEEEEEEE!', 'All my wheels are SCREAMING! Me TOO!', 'FASTER! No! YES! FASTER!', 'My ears are BEHIND me! We left my EARS!'],
  bonk: ['FOUND it! With my FACE!', 'That was not there YESTERDAY! It was. It WAS there!', 'HONK! I mean OW! I mean AGAIN!', 'I hit it and it did not even say SORRY!'],
  lands: ['I was a BIRD!', 'Did you SEE that? We were UP! Now we are DOWN! BOTH were good!', 'Again! Again again AGAIN!'],
  splash: ['I am a BOAT! Nobody TOLD me I am a BOAT!', 'A bath! IN the bath! We are in a bath in a BATH!'],
  off: ['Good SIT! Who is a good sitter? YOU are!', 'Are we THERE? I love there!', 'I will be right behind you! I will ALWAYS be right behind you!'],
  skips: ['Coming! COMING! There was a THING!', 'Wait for MEEE! ...Hi!'],
  waited: ['You came BACK! You were gone for a HUNDRED YEARS!', 'I did not move! I moved a LITTLE! I did not move FAR!', 'I waited and I WAITED and I bit a leaf!'],
  sprayed: ['BATH! I love a BATH! I hate it! I LOVE it!'], washed: ['BIG bath! BIG BIG bath! AGAIN! No! YES!'], vacuumed: ['It is EATING me! HA! It TICKLES!'], dusted: ['Belly! I mean BOTTOM! Do my BOTTOM!'],
})
