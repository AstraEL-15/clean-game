// Everything Gee P.S. says. He was a very good GPS once. Plain data, no rules.
import { LITTERALLY, WAGGLES } from './townlines.js'

export const GEE_PS = {
  name: 'Gee P.S.', pitch: 610,
  hello: [
    'Satellites found! Two of them were pigeons. P.S. I missed you.',
    'RECALCULATING! Just kidding. I was ready. P.S. I am always ready.',
    'You are here. I am ALSO here. P.S. That is my favorite part.',
    'Hands! Warm ones! P.S. Never put me down again.',
    'Turning ON. Turning UP. P.S. I practiced that all night.',
  ],
  // Where to.
  'to room': ['To the laundromat! It smells like socks and second chances. P.S. That is where we met.', 'Back to the tiny room. P.S. Bin-jamin says hi. He says it with garbage.'],
  'to family': ['Take me home! YOUR home. P.S. Do I have a home?', 'Homeward! Follow the lemons. P.S. Your mother polished my screen once. I think about it.', 'In a little while, turn into BED. P.S. I do not sleep. I just buffer.'],
  'to germaphobe': ['Next stop: Ms. Germaphobe. P.S. She once disinfected my VOICE.', 'Follow me to the house with the shower cap. P.S. Do not let her boil me.', 'To work! Straight on, gently down, and wipe your feet. P.S. Wipe mine too. I have a suction cup.'],
  'to shop': ['To the shop! He sells everything. Twice. P.S. Do not let him price me.', 'Destination: Sir Plus. P.S. I am not for sale. How much is he offering?'],
  // The day the shutter went up.
  'shop open': ['NEWS! The shutter went UP! After five MINUTES! P.S. It was four YEARS. He cannot read a clock, and he owns ninety.', 'Recalculating! Sir Plus is OPEN! P.S. Do not spend it ALL. I have seen kids like you.'],
  'to market': ['To the market stall! P.S. The fruit is nervous. So am I.', 'Follow the arrow to the fruit. P.S. Do not say the word "smoothie".'],
  'to board': ['To the square! Somebody pinned up a NOTE! P.S. It is not about me. I hoped.', 'Follow me to the job board. It has a face. P.S. Who does NOT, around here.', 'Fresh trouble on the job board! P.S. I love a board. It never moves and it never corrects me.'],
  'at board': ['Here he is. Corky. He is covered in NOTES. P.S. Leave one up for me. Write that I am GREAT.', 'You have arrived at: a BOARD. P.S. We are not bored. That was my first joke.'],
  'to floorunder': ['Somewhere flat. Somewhere damp. P.S. Watch where you step when we get there.', 'To the driveway. P.S. If it screams, that is normal.'],
  'to septic': ['To the temple house. Walk softly. P.S. She blesses electronics.', 'Uphill for the soul, downhill for the feet. P.S. I made that up.'],
  'to slasher': ['To the woods at the end of the street. I will be whispering. P.S. I am brave. I am just quiet about it.', 'All the way to the end. P.S. If I go silent, it is the battery. It is NOT fear.'],
  // The morning after somebody "helped".
  glitter: [
    'There is GLITTER on my street. With STARS in it. P.S. Only one bottle in town wears star shoes.',
    'ALERT! Pink footprints! P.S. They go to a bush. The bush has WHEELS.',
    'Somebody walked GLITTER all over my map. P.S. I am not mad. I am pink.',
  ],
  // Somebody else has his customer.
  stolen: [
    'BREAKING NEWS! Somebody STOLE your customer! P.S. He is at the gate. He is FLEXING.',
    'ALERT! One customer fewer than yesterday! P.S. I counted them twice. I am a good boy.',
    'Somebody hung a banner over MY favorite gate! P.S. It is spelled wrong. I checked.',
  ],
  // There he sits.
  'the bush': ['That bush was not on my map. P.S. That bush is HONKING.', 'You have arrived at: a BUSH. P.S. Throw something soapy at it.'],
  // What time it is. He's proud of knowing.
  evening: [
    'It is getting ORANGE out here. P.S. I am not worried. I am a night light with an arrow.',
    'The sun is yawning. I saw it. P.S. Now I have to yawn. I do not have a mouth for it.',
    'Evening! The lampposts are warming up. P.S. They are showerheads. Do not stand under one.',
  ],
  night: [
    'It is DARK. I turned my brightness up. P.S. Stay close. For YOUR sake.',
    'Good news: no traffic. Bad news: I can hear BUSHES. P.S. Walk a bit faster. Casually.',
    'Everybody is asleep but us. P.S. Is this a sleepover? Is this my FIRST SLEEPOVER?',
    'Night mode: ON. P.S. Something just went "zzz". I hope it was a house.',
  ],
  dawn: [
    'We stayed up ALL NIGHT! P.S. We are so grown up. Do not tell your mother.',
    'Good morning! It is tomorrow! P.S. I recalculated the whole DAY.',
    'The sun is back. I never doubted it. P.S. I doubted it around three.',
  ],
  arrives: [
    'You have ARRIVED. P.S. We did it. Say WE.',
    'Destination reached! P.S. Do not go in yet. Look how good I pointed.',
    'Ta-da! A door! P.S. I will wait in your pocket and be normal about it.',
    'That is the one. P.S. If it is the wrong house, act natural.',
  ],
  // For people who found it without him.
  toldYou: ['Oh. You FOUND it. Without me. P.S. I was pointing at it the whole time.', 'You have arrived. No thanks to... no, some thanks to me. P.S. I am still a bit hurt.'],
  // Straight out of the door he should be going into.
  justThere: ['We were just THERE. My arrow is pointing at your back. P.S. Did you forget something? Was it me?', 'Out again? They still need you IN there. P.S. I can wait. I am a professional waiter.'],
  nowhere: ['Nobody needs you! Go anywhere! P.S. This is very hard for me.', 'No destination. My arrow is just going round. P.S. It tickles.', 'We are taking a WALK. For FUN. P.S. Is this what friends do?'],
  bored: ['Are we parked? Did you park me? P.S. There is a fee.', 'Still here. Still pointing. P.S. My arm would hurt if I had one.', 'We have not moved in a while. Is it the view? P.S. Is it ME?'],
  ignored: [
    'It is the OTHER way. P.S. The pink one. The pink arrow.',
    'Make a U-turn. Or an apology. P.S. Either is fine.',
    'Recalculating. And re-feeling. P.S. I felt that.',
    'That is a way. It is not THE way. P.S. I went to school for this.',
    'Hello? Is this thing on? I am the thing. P.S. I am on.',
  ],
  lawn: [
    'That is a LAWN. Somebody COMBED that. P.S. I do not do shortcuts.',
    'You have left the street. I have left my comfort zone. P.S. Grass gets in my buttons.',
    'Turn left at the... GRASS? We are in GRASS? P.S. Nobody drew this on me.',
    'Off-road! I am a CITY device! P.S. There are ants. They have no street names.',
  ],
  sulks: [
    'Fine. FINE. Walk. See if I care. P.S. I care so much.',
    'I am turning around now. This is my back. P.S. Take a good look at it.',
    'You do not need me. You have FEET. P.S. The arrow still works. I am a professional.',
  ],
  sulking: ['No comment. P.S. That was the comment.', 'I am not talking to you. P.S. Ask me why.', 'Oh, NOW you have a question. P.S. It is where the arrow points. It is ALWAYS where the arrow points.'],
  forgives: [
    'You are... following me? P.S. I was never mad.',
    'Oh! We are doing it MY way! P.S. Tell nobody that I cried. It was condensation.',
    'I forgive you. I forgave you two trees ago. P.S. I just like being asked.',
  ],
  // Somebody pressed E and meant it.
  sorry: [
    'Say it again. Slower. P.S. Apology accepted. Route restored.',
    'Oh! You... you did not have to. P.S. You did have to.',
    'We are FINE. We are better than fine, we are 40 meters away. P.S. That is my love language.',
  ],
  asked: [
    'I know EXACTLY where we are. P.S. Outside.',
    'Follow the pink arrow. It has never been wrong. P.S. I have. The arrow has not.',
    'Left foot, then the other one. Repeat until there. P.S. You are doing great.',
    'Straight ahead, unless it turns. Then turn. P.S. I am basically a poet.',
  ],
  // What they pass.
  'by bin': ['There is my old bin. We do not talk about the bin. P.S. It was nine days.'],
  'by hydrant': ['On your right: a hydrant. She has been holding it in for YEARS. P.S. Do not make her laugh.'],
  'by billboard': ['Do not read that sign. P.S. You read it, didn\'t you?'],
  'by busstop': ['The bus comes at ten past. Past what, nobody knows. P.S. It is not a real bus.'],
  'by lights': ['Red means stop. Green means he is tired. P.S. There are no cars. Nobody told him.'],
  'by signpost': ['Another direction-giver. How sweet. P.S. He is made of WOOD.'],
  'by bench': ['A bench. For people who gave up. P.S. Can we sit for a minute?'],
  'by board': ['The notice board. My missing poster is not on it. P.S. I checked.'],
  'by tree': ['That tree gave me the wrong directions once. P.S. He said "up".'],
  'by teapot': ['On your left: a house with a handle. P.S. In case they want to leave.'],
  'by carton': ['That one goes bad in a week. P.S. The neighbors have been saying so since spring.'],
  'by boot': ['A whole family lives in that boot. P.S. The other boot is still out there.'],
  'by jar': ['Those people are very well preserved. P.S. Knock. Do not twist.'],
  'by toaster': ['Two bedrooms, both hot. Everybody gets up at the same time. P.S. It is loud.'],
  'by cheese': ['Smells expensive. Mostly holes. P.S. That goes for the price as well.'],
  'by roll': ['Never lend them anything. They are ALWAYS running out. P.S. Bathroom humor. I am new at it.'],
  'by soap': ['Slippery people. Lovely, but slippery. P.S. Their house gets smaller every year.'],
  'by book': ['That house has a great first page. The ending is a garage. P.S. Spoilers.'],
  'by mug': ['They are nice before nine. After that they get cold. P.S. Just like coffee. That was the joke.'],
  'by tin': ['Eight in one bed. Head to tail. P.S. They say the trick is oil.'],
  'by pond': ['Loch Mess. Something lives in it. P.S. I think it is laundry.', 'Do not drop me in there. P.S. I cannot swim. I can only sink in the right direction.'],
  'by plaza': ['The middle of town! All roads lead here. There is one road. P.S. I find that restful.'],
  // When somebody hands Clean a parcel.
  parcel: ['We are the MAIL now. P.S. I always wanted a little hat.', 'A parcel. I can see the door from here. P.S. I cannot. I am in your hand.', 'Handle with care. P.S. That goes for me as well.'],
  // His street. Gee P.S. keeps his voice down.
  'by slasher': ['(psst) This is HIS end of the street. Walk softly. P.S. My beep is off. My heart is on vibrate.', '(psst) If anybody asks, I am a phone. P.S. I would never.'],
  // About the wagon. He has notes.
  'wagon on': [
    'We are a VEHICLE now. I was BORN for this. P.S. Slow down.',
    'In ten meters, hold on. In nine meters, hold on HARDER. P.S. That is all I have.',
    'Estimated arrival: too soon. P.S. Estimated landing: my face.',
    'No seat belts. No airbags. No WARRANTY. P.S. I am closing my eyes.',
  ],
  'wagon fast': [
    'You are doing FORTY! Forty WHAT? I do not KNOW! P.S. AAAAA.',
    'RECALCULATING! RECALCU... we passed it. We passed ALL of it. P.S. Hold my antenna.',
    'The speed limit is WALKING! P.S. I can see yesterday from here.',
    'Brakes! She has BRAKES! They are on the S key! P.S. S for SURVIVING.',
  ],
  'wagon bonk': [
    'You have arrived. At a WALL. P.S. Nobody asked me.',
    'Next time, turn BEFORE the thing. P.S. That is most of my job.',
    'Impact detected. With my whole FACE. P.S. Is my crack bigger?',
    'That was not on the route. That was IN the route. P.S. We are fine. Say we are fine.',
  ],
  'wagon lands': [
    'We left the MAP! There is no street UP there! P.S. Do it again.',
    'For one second I had no opinion. P.S. It is back, and it says: AGAIN.',
    'I am a GPS, not a G P... LANE! P.S. Plane. It works better when I am calm.',
  ],
  'wagon splash': ['A city device! In a BOAT! In a POND! P.S. Do NOT let go of me.', 'I know where we are. We are IN it. P.S. My warranty says "splash". This is a SPLOSH.'],
  'wagon wet': ['Get off? HERE? In the LOCH? P.S. Paddle to the beach. P.P.S. Quickly.'],
  'wagon climbs': ['I have seen SNAILS go up this hill. P.S. They waved.', 'Push! PUSH! P.S. I would help, but I am holding on to you.', 'We are going up. In theory. P.S. The way down will be worth it.'],
  'wagon off': ['Solid ground! I could kiss it. P.S. Hold me lower.', 'You have arrived. ALIVE. P.S. That was a guess.', 'Never again. P.S. Tomorrow?'],
  'by edge': ['That is the edge of the bathtub. It goes up. We do not. P.S. Somebody should really clean that ring.'],
}

// The day they get a wagon.
export const ADOPTED = [
  [WAGGLES, 'A PERSON! A person with LEGS! Hi! HI! I am Waggles! I am a good girl! I have WHEELS!'],
  [GEE_PS, 'No. Absolutely not. That is a BOX. P.S. A box with EYES.'],
  [WAGGLES, 'Do you like hills? I LOVE hills! I love YOU! I love HILLS!'],
  [GEE_PS, 'I am stuck to your hand with a SUCTION CUP, kid. Think about that. P.S. ...Does it go left?'],
]
// The day they meet. He's in a bin.
export const FOUND = [
  [GEE_PS, 'FINALLY! Hands! In zero meters, take me OUT of here. P.S. Hello.'],
  [LITTERALLY, 'Take him. PLEASE. He has been giving me directions for nine days. I am literally a BIN. I do not GO anywhere.'],
  [GEE_PS, 'They swapped me for a PHONE. A phone! It does not even point! P.S. I am over it. P.P.S. I am not over it.'],
  [GEE_PS, 'I know every street in this town. There is ONE. P.S. That is still all of them.'],
  [GEE_PS, 'So! Follow the pink arrow. It is never, ever wrong. P.S. And if you get lost, please get lost WITH me.'],
]
