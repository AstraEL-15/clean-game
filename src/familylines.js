// What everybody in Clean's family house says. Plain data, no rules.
import { LEMOM as MOM, SODA_POP as POP } from './story.js'

// --- The parents. They fizzle for nobody. ---

export const LEMOM = {
  ...MOM,
  // The day he brings home his first pay. 'hug' is something that happens.
  welcome: [
    [POP, 'Is that him? Is that my BOY? Stand still! Your mother wants to look at you!'],
    [MOM, 'LOOK at him. He went out with a rag and came back with a JOB.'],
    [POP, 'FORTY-FIVE dollars! When I was your age I cost NINETY-NINE CENTS!'],
    'hug',
    [MOM, "Don't mind us. Chemistry."],
    [POP, 'Your room is up the stairs. Same as you left it. We only cried in it a LITTLE.'],
  ],
  // When he comes home from work.
  home: ['There he is! Wipe your feet! ...With what? You ARE the rag!', 'You smell like somebody else\'s house. Come here.', 'How was work? Did you eat? Did you SQUEAK?', "Clean! Your father made dinner. I'm so sorry."],
  back: ['Forget something, sweetie?', "That was quick! Did the town close?"],
  bedtime: ['Look at those eyes. BED. Up the stairs. March.', 'You did good today. Now go be horizontal.', 'Bed! And no scrubbing under the blanket. I can HEAR it.'],
  morning: ['Good morning, my little drop! Pancakes are on the table. They know you are coming.', 'Up already? There is breakfast! It is round! It is looking at the DOOR!', 'Eat something first. Nobody ever saved the world on an empty suds.'],
  fed: ['All THREE? That is my boy. They would have wanted it that way.', 'Look at that plate! I do not even have to wash it! ...I am going to wash it.'],
  chat: [
    'I named you Clean because it was the first thing I said. Your father wanted "Fizzbert".',
    'When life gives you lemons, that is my SISTER. Be polite.',
    'You have my leaf and your father\'s freckles. The noodle arms are from the bucket.',
    'Everybody said it would fizzle. It has been sixteen years. I am STILL fizzing.',
    "People pay money to smell like me. YOU get it for free.",
    'That Smudge boy used to eat here every Sunday. I still set out a cup. Then I put it back.',
    'If somebody is mean to you, go sour. If they are nice, go sweet. That is the whole recipe.',
    'You do not have to fix the roof, honey. The roof and I have an understanding.',
  ],
  flip: ['Watch this. High one. HIGH one. ...That one lives on the ceiling now.', 'The secret is lemon. The secret is ALWAYS lemon.', 'Your father says I flip out. I say I flip UP.'],
  serve: ['Napkins to the left. Manners to the right. Pancakes RUN if you stare at them.', 'I set the table. The table sat down. We need a new table.'],
  stretch: ['And SQUEEZE, two, three! ...Not too hard. I have done that. It stings.', 'The lady on the telly says to feel the burn. I AM the burn.', 'Down, up! Down, up! I am getting PEEL-ates!'],
  fold: ['Socks come in pairs, sweetie. Except here. Here they come in rumors.', 'I folded all your rags. I folded your father too. He was napping.'],
  dust: ['I was not snooping! I was dusting! NEAR your diary!', 'I kept your room just the way it was. Damp.'],
  going: ['Coming through! Fresh squeezed!', 'Mind the zest!'],
  floating: ['Up and OVER! Still got it!', "Hop! Don't move! Lemon crossing!"],
  hug: ['Come here, you big powdery thing.', 'You look STRESSED. Want to react?', 'Is it me, or is it getting fizzy in here?'],
  poked: ['Careful! I am FULL of juice!', 'Hee! That is my ticklish side! I am round! It is ALL that side!', 'Squeeze gently, sweetie.'],
  wiped: ['A POLISH? For your mother? Now that is a boy I raised.'],
  sprayed: ['Is that citrus scent?! FAKE citrus?! In MY house?!'],
  washed: ['I am being JUICED! In my OWN HOUSE!', 'You wait until your FATHER hears about this! ...He is WET too? GOOD!'],
  vacuumed: ['He sucks lemons! Ha! Usually it is the other way around!'],
  dusted: ['Ooh! Get the stem!'],
  thrown: ['No throwing indoors! ...Nice arm, though.'],
}
export const SODA_POP = {
  ...POP,
  home: ['THERE he is! The working man! Shake my hand! Careful! It comes off!', 'How was it? Was it dirty? Was it REALLY dirty? Tell me about the grout.', 'He is HOME! Somebody pour a glass of water! NOT near me!'],
  back: ['Back so soon? Did you forget your lunch? We forgot your lunch.'],
  bedtime: ['Hit the hay, champ. Real hay. We could not afford a mattress. KIDDING. ...Mostly.', "Bedtime! That's not a rule, that's a REWARD."],
  morning: ['Morning, champ! I did the dishes! We have FEWER dishes now!', 'You are up! Good! Hold this. ...Never mind, it fell.'],
  chat: [
    'I may be a box, son, but I am not SQUARE.',
    'This house is leaning because it is LISTENING. To your mother. We all do.',
    'You want a fancy car? I had a fancy car once. It rained.',
    'Know what they put in every fridge in town? ME. An open box of ME. I am basically famous.',
    'Best before March. Which March? Nobody knows. I live every March like it is my last.',
    'Your friend Smudge... good kid. He just wanted to shine. Nobody told him you have to get DIRTY first.',
    'Hard work never hurt anybody. Water, though. Water hurts me EVERY time.',
    'Keep your money, son. Buy that car. The house is fine. It is only leaning on the GOOD side.',
  ],
  paper: ['Says here it might rain. In here. Again.', 'Six letters, "gets rid of stains". ...That is ME! I am in the PUZZLE!', 'The Daily Suds! All the news that is fit to rinse!'],
  tinker: ['I put a new engine in Boxwell. It is a bigger BOX.', 'Hand me the wrench. No, the paper one. No, the OTHER paper one.', 'One day there is going to be a REAL car in here. I drew it on the floor. So the floor knows.'],
  tape: ['Tape holds this family together. Also love. But mostly TAPE.', "Do not touch that wall. Do not LOOK at that wall.", 'A little here, a little there. Eighty percent of this house is TAPE.'],
  peek: ['I am not eating! I am DEODORIZING! It is my CULTURE!', 'I like it in here. Some of my best friends live in fridges.'],
  nap: ['Zzz... best before... zzz...', 'I am not sleeping. I am settling. Contents may settle.'],
  going: ['Wide load! Wide load coming through!', 'Beep. Beep. Beep. That is my reversing sound.'],
  floating: ['UPSY-DAISY! Contents under PRESSURE!', 'Jumping BOX! Watch your suds!'],
  hug: ['Hello, gorgeous. Got a minute? It will take one.', 'Say, is that a new leaf?', 'Permission to neutralize you, ma\'am?'],
  poked: ['Hey! This side UP!', 'Do not shake me! I go EVERYWHERE!', 'Poke the box, get the powder. That is the LAW.'],
  wiped: ['Not the label! That is my FACE!'],
  sprayed: ['WATER?! Do you want ANOTHER brother?!'],
  washed: ['That is a LOT of water, son! I am going to FIZZ! I am FIZZING!', 'PFFFSSSSHHH! ...Excuse me. That was my KNEE.'],
  vacuumed: ['My INSIDES! Those are my INSIDES!'],
  dusted: ['You are dusting POWDER, son. You will be here all year.'],
  thrown: ['Return to sender!'],
  // As the house gets nicer.
  lights: 'See the new lights? A happy customer sends work, work sends money, and money sends BULBS!',
  roof: 'I fixed the ROOF! Phil has nothing to do now. He took up reading.',
  flowers: 'Your mother planted FLOWERS! And Bill stands up straight! We look like people with a LAWN!',
  rug: 'A RUG, son! With EDGES! We are practically royalty!',
  telly: 'The telly has a PICTURE now! It used to be a window with a hat!',
  paint: 'We painted the door GOLD! Well. Yellow. In the evening it is GOLD.',
}

// --- Living room ---
export const TATERTOT = {
  name: 'Couch Tater', pitch: 104,
  poked: ['I used to be a regular potato. Then I sat down.', 'Somebody sat on my eye. I have twelve. Take a guess which one.', 'Mashed? No thank you. I have a FAMILY.'],
  wiped: ['Peel free to keep going.'], sprayed: ['Are you BOILING me?!'], vacuumed: ['There is a whole cookie down there. That is MY cookie.'], dusted: ['Heh. Heh heh. Spud got ticklish.'],
  thrown: ['Two points. I am not getting up to give it back.'],
  found: ['That dollar has been itching me since SPRING.'],
}
export const TELLY = {
  name: 'Tellulah', pitch: 335,
  poked: ['And NOW, the weather! ...It is leaking.', 'I am a box with a hole in it. So is EVERYTHING on television.', 'Do not touch that dial! It is drawn on! It SMUDGES!', 'Tonight on Tellulah: a wall! Part NINE!'],
  wiped: ['Ooh! High definition!'], sprayed: ['Is it raining on the CHANNEL?'], vacuumed: ['We are losing the SIGNAL!'], dusted: ['Snow! We have SNOW on every channel!'], thrown: ['We interrupt this program for a SOCK.'],
}
export const PHIL = {
  name: 'Phil', pitch: 140,
  poked: ["I'm Phil. Under the hole. That's my whole LIFE story. It rains, I Phil.", 'Drip. Drip. I am either half empty or half Phil.', 'Do not kick me. It is a very bad time to kick a bucket.'],
  dry: ['The roof is FIXED? Then who AM I? ...I might take up knitting.', 'Nothing dripped on me all day. I am so happy. I am so EMPTY.'],
  wiped: ['Now the outside is dry and the inside is not. Story of my life.'], sprayed: ['MORE? From the SIDE now?!'], vacuumed: ['Easy! That is a full shift of rain in there!'], dusted: ['Achoo! ...Splash.'], thrown: ['Bloop.'],
}
export const UPTON = {
  name: 'Upton Downs', pitch: 122,
  poked: ['I am Upton. I have had my ups. I have had my downs. Today I am both.', 'Thirteen steps. Twelve are fine. I will not say which one.', 'I used to be thirteen drawers. We all took steps to better ourselves.'],
  found: ['You found my SAVINGS! ...Our savings. I was only the thirteenth step. I mean the bank.'],
  wiped: ['Up. Up. Little to the left. UP.'], sprayed: ['SLIPPERY! Do you want me to be a SLIDE?!'], vacuumed: ['One step at a time!'], dusted: ['Heehee! You tickled number SEVEN!'], thrown: ['Thump, thump, thump. I love that one.'],
}

// --- Kitchen ---
export const STOVEPHEN = {
  name: 'Stovephen', pitch: 176,
  poked: ['Four burners, one dream, no gas. She cooks on ENTHUSIASM.', 'It is getting hot in here. That is ME. I am doing that.', 'My clock says it is ten past nine. It has been a LONG ten past nine.'],
  wiped: ['Under the burners! Nobody EVER goes under the burners!'], sprayed: ['TSSSSS! ...Sorry. Reflex.'], vacuumed: ['Do NOT eat the crumbs! They are LOAD-BEARING!'], dusted: ['Ah-ah-ah... TOAST!'], thrown: ['Medium or well done?'],
}
export const FROSTOPHER = {
  name: 'Frostopher', pitch: 92,
  poked: ['I am a cardboard box. Somebody wrote FRIDGE on me. I believed in myself.', 'Is my light on? When you close me? Please. I have to KNOW.', "I am not plugged in. I just stay very, very calm."],
  wiped: ['Cool. Cool cool cool.'], sprayed: ['Ice! ...Give it a minute.'], vacuumed: ['The CHEESE! He has got the CHEESE!'], dusted: ['Brrr-hee-hee.'], thrown: ['I will keep that fresh for you.'],
}
export const WOBERT = {
  name: 'Wobert', pitch: 215,
  poked: ['W-w-wobble. Three legs and a phone book. The phone book is getting IDEAS.', 'Elbows off! I am serious! I will go DOWN!', 'I wobble, but I do not fall down. Usually. Ask the soup.'],
  wiped: ['L-l-lovely.'], sprayed: ['S-s-soggy cardboard! That is how we lost my BROTHER!'], vacuumed: ['The PHONE BOOK! Not the PHONE BOOK!'], dusted: ['St-st-stop! You will tip me over!'], thrown: ['Dinner is s-s-served.'],
}
export const PANCAKES = {
  name: 'The Short Stack', pitch: 365,
  poked: ['We are a SHORT stack. Do not bring up the height.', 'Pick me! No, pick HIM! He is on TOP!', 'We were flipped once. It changed our whole outlook.'],
  eaten: ['Goodbye, boys! I am going to BREAKFAST!', 'Tell the syrup I LOVED her!', 'And THEN there were none!'],
  wiped: ['That is our BUTTER, you animal!'], sprayed: ['That is not SYRUP! That is NOT SYRUP!'], vacuumed: ['FLAT! We are ALREADY flat!'], dusted: ['Powdered sugar! ...No. No, that is dust.'], thrown: ['You are supposed to throw it at your MOUTH!'],
}

// --- Laundry room ---
export const WISHY = {
  name: 'Wishy Washy', pitch: 268,
  poked: ['Hot? Or cold? Or warm? Warm is just both. Can I do both? Should I?', 'I was going to say something. Or maybe not. What do YOU think I was going to say?', 'Whites? Colors? I like them all the SAME. That is how everything got PINK.'],
  ragCleaned: ['Yes! I will do it! ...Or should I? Yes! ...It is already spinning. Phew.', 'Gentle cycle? Or NOT gentle? Let us find out TOGETHER!', 'I decided! I DECIDED something! Did you SEE that?!'],
  wiped: ['Is that nice? I think that is nice. Is it?'], sprayed: ['Am I IN the wash now? Who is washing WHO?'], vacuumed: ['Stop! Go! No, stop! ...Go?'], dusted: ['Maybe ticklish! Maybe not! YES ticklish!'], thrown: ['Do I wash this? Do I keep it? Is it MINE?'],
}
export const RAGNAR = {
  name: 'Ragnar the Folded', pitch: 98,
  given: ['TAKE THIS RAG! It has sailed the seven SINKS!', 'Go! WIPE! Return with your rag, or ON it!', 'FOR THE FOLD!'],
  poked: ['I pillaged this shelf. It was mostly socks.', 'My horns are clothespins. Say NOTHING.', 'We rags fear no STAIN!'],
  wiped: ['You DARE wipe a rag with a RAG?! ...That was brotherly.'], sprayed: ['At last! The SEA!'], vacuumed: ['A SEA MONSTER! TO THE OARS!'], dusted: ['Is that a FEATHER? From a RAVEN?'], thrown: ['An offering! ACCEPTED!'],
}
export const BINDERELLA = {
  name: 'Binderella', pitch: 312,
  poked: ['At midnight I turn back into a cardboard box! ...I AM a cardboard box! It came TRUE!', 'My fairy godmother is a roll of tape. She does what she CAN.', 'Somewhere out there is a prince. With a BANANA PEEL.'],
  full: ['I am STUFFED! The ball is OVER! Somebody carry me OUT!', 'I cannot dance like THIS! I am FULL!'],
  lifted: ['Swept off my FEET! Is this it? Is this the BALL?!', 'My CARRIAGE! It has arms!'],
  carried: ['Faster! It is almost MIDNIGHT!', 'Do I look all right? Do I SMELL all right? Do not answer that.', 'The stars! The gravel! The ROMANCE!', 'If I lose a slipper, leave it. That is the whole PLAN.'],
  rushed: ['My TIARA! Mind my TIARA!', 'A lady does not JOG!'],
  dropped: ['Dropped! At my own BALL!', 'I shall walk home. Dramatically.'],
  emptied: ['Empty again! Like it was all a DREAM!', 'He took my trash and left without my NUMBER!'],
  vacuumCleaned: ['Dust! For ME? You SHOULDN\'T have!', 'Oh, crumbs! A whole BOUQUET of crumbs!'], dusterCleaned: ['A veil! Of COBWEBS! I am a BRIDE!'],
  swallowed: ['A glass slipper! ...No. A sock. I will TAKE it.', 'Delicious AND charming!'],
  wiped: ['Scrub me shiny! The prince might be a RACCOON, but he has STANDARDS!'], sprayed: ['Perfume! ...Bleach. Perfume to ME.'], vacuumed: ['My DOWRY!'], dusted: ['Oh, you TICKLE, sir!'],
}

// --- Garage ---
export const BOXWELL = {
  name: 'Boxwell', pitch: 128,
  poked: ['Vroom. I say it myself. Budget reasons.', 'Zero to recycling in SIX SECONDS.', 'I have four wheels! They are drawn on! But there are FOUR!', 'I corner like I am on rails. Because I do not corner. Or move.'],
  wiped: ['Not the headlights! They are CRAYON!'], sprayed: ['CAR WASH! ...NO! NO CAR WASH! I AM PAPER!'], vacuumed: ['Get the back seat! There is no back seat! Get it ANYWAY!'], dusted: ['Buff me, baby! I am a CLASSIC!'], thrown: ['Air bag! ...That was not an air bag.'],
  found: ['Gas money! We do not take gas! Take it!'],
}
export const CHALK = {
  name: 'The chalk line', pitch: 420,
  poked: ['I am holding this spot for somebody FAST.', 'It is parked right HERE. You just cannot see it YET.', 'Do not step on me. You will SMUDGE me. ...Sorry. Bad word around here.'],
}

// --- Upstairs ---
export const AL = {
  name: 'Al Arm', pitch: 250,
  poked: ['BRRRING! ...Sorry. Sorry! That is just how I LAUGH.', 'My name is Al. Al Arm. I am ALWAYS like this.', 'Do you know what time it is? I do NOT! My hands are GLUED!'],
  wiped: ['Tick. Tickle. Tock.'], sprayed: ['I am not WATERPROOF! It says so on my BACK!'], vacuumed: ['TIME FLIES!'], dusted: ['The hands of TIME are TICKLISH!'], thrown: ['SNOOZE! That was the snooze! FIVE MORE MINUTES!'],
}
export const VROOMHILDA = {
  name: 'Vroomhilda', pitch: 196,
  poked: ['Zero to ASLEEP in four seconds, sugar.', 'Hop in. I do a hundred miles an hour. In your DREAMS.', 'Your dad built me from two boxes and a movie poster. I have never lost a RACE.'],
  bedtime: ['Seat belt on, eyes OFF. Let us ride.', 'Back in the driver\'s seat! I kept it warm. I am CARDBOARD. I keep EVERYTHING warm.', 'Long day? I got a full tank of NIGHT.'],
  morning: ['And we are PARKED. Good morning, champ.', 'You steered in your sleep. We went to the BEACH.', 'Smooth ride. You only honked twice.', 'Checkered flag, sugar. Go get breakfast.'],
  sleepy: ['It is daytime, sugar. This road is CLOSED until you have done some work.', 'You just got UP. I am still cooling DOWN.'],
  wiped: ['Watch the flames! They are hand-colored!'], sprayed: ['PIT STOP! ...Too much pit stop!'], vacuumed: ['That is not how you check the OIL!'], dusted: ['Heh! Vroom! Heh heh! VROOM!'], thrown: ['Bug on the windshield!'],
}
export const MIRABELLE = {
  name: 'Mirabelle', pitch: 288,
  poked: ['You AGAIN. Every single time I look up, it is YOU.', 'I have your eyes. I have your nose. I will need them back by six.', 'He waves when you are not looking. I did not say anything.'],
  wiped: ['Oh, now I see BOTH of you!'], sprayed: ['You look foggy, dear. Are you getting enough sleep?'], vacuumed: ['Careful! That one has a vacuum TOO!'], dusted: ['Left. Your other left. THEIR left.'], thrown: ['SEVEN YEARS! ...Oh. It bounced. As you were.'],
}
export const TOYBIAS = {
  name: 'Toybias', pitch: 232,
  poked: ['I am full of your childhood. And one sandwich.', 'Do you still play? ...No? I will just sit here, then. Full. Of. TOYS.', 'You and that little bottle hid something once. I am a chest. I keep things CLOSE to me.'],
  wiped: ['Ooh, the lid. Do the LID.'], sprayed: ['The bears cannot SWIM!'], vacuumed: ['He got a marble! Keep it! It was my LEAST favorite!'], dusted: ['Hee! You used to do that when you were FOUR!'], thrown: ['Finally! A NEW toy!'],
}

// --- Outside ---
export const BILL = {
  name: 'Bill', pitch: 152,
  poked: ['Hi. I am Bill. So is everything I deliver.', 'You got mail! It says OVERDUE! That is a FUN word!', 'I lean because of the STRESS.'],
  straight: ['Look at my POST-ure! Get it? POST? ...I waited years to say that.', 'I had a love letter today! It was for next door. I read it TWICE.'],
  wiped: ['Get the flag. The flag is my good side.'], sprayed: ['The BILLS are running! ...Keep going.'], vacuumed: ['Take the bills! TAKE THEM! You are doing us a FAVOR!'], dusted: ['Heehee! Is that junk mail?'], thrown: ['No stamp. I will allow it.'],
}
export const IN_LAWS = {
  name: 'The in-laws', pitch: 318,
  poked: ['We TOLD her. "Marry a lime," we said. "Limes are STEADY."', 'She could have been a MERINGUE. She could have been a TART.', 'Is he eating enough? He looks see-through. Is that the BOX\'s side?', 'We hang around. That is what family is FOR.'],
  wiped: ['Now HIM we like.'], sprayed: ['Is that RAIN or is that your FATHER crying again?'], vacuumed: ['Not yet! We are not RIPE!'], dusted: ['Stop! We will all DROP!'], thrown: ['Is that how the BOX raised you?!'],
  found: ['That is for a haircut. Do not tell the BOX.'],
}
export const DASH = {
  name: 'Dash', pitch: 78,
  poked: ['Eight... years ago... I was over... THERE. Do not... rush me.', 'You were... this big. With the... bottle. You two... SHOOK on something.', 'I saw... it all. It took... a while.', 'I am in... training.'],
  wiped: ['Whoa... whoa. Too... FAST.'], sprayed: ['Ahhh... slime... two point... oh.'], vacuumed: ['Is this... what running... feels like?!'], dusted: ['Ha. ... Ha. ... HA.'], thrown: ['I... ducked. ... ...Did I... duck?'],
}
export const HUMPTY = {
  name: 'Humpty Dumpster', pitch: 104,
  fed: ['CRUNCH. My compliments to the wall.', 'All the king\'s horses could not finish THAT.', 'I had a great FALL menu.'],
  waiting: ['I am not on the wall. I am NEXT to the wall. I LEARNED something.'],
  finished: ['CRUNCH! Put THAT back together again!'],
  poked: ['I sat on a wall. ONCE. Everybody has an OPINION about it.', 'Do not lean on me. I have been through a lot. In PIECES.', 'I used to be an egg. Long story. Good glue.'],
  wiped: ['Mind the cracks.'], sprayed: ['Poached! I am being POACHED!'], vacuumed: ['Those are MY pieces!'], dusted: ['Tee hee! Do NOT crack me up!'], thrown: ['Over easy!'],
}

// --- Doors. All cut out with a kitchen knife. ---
const door = (name, pitch, poked, more = {}) => ({ name, pitch, poked, wiped: ['I am CARDBOARD! Dry rag ONLY! ...Ooh. That IS a dry rag.'], sprayed: ['I am going SOFT! In the MIDDLE!'], vacuumed: ['Knock like a NORMAL person!'], dusted: ['Hee! Corrugated TICKLES!'], thrown: ['Knock KNOCK!'], ...more })
export const DOORBELLA = door('Doorbella', 340, ['DING DONG! The bell broke. I do it by MOUTH now.', 'Ding! ...I ran out of dong.', 'Come in, come in! You live here! I KNOW that!'])
export const EUDOORA = door('Eudoora', 262, ['The laundry is behind me. All of it. Since MARCH.', 'I am Eudoora. YOU knock. THEY fold.', 'It is humid back there. I used to be FLAT.'])
export const MATADOOR = door('Matadoor', 156, ['OLÉ!', 'You charge, I swing. It is an old and beautiful DANCE.', 'I have faced the vacuum cleaner. I did not BLINK.'])
export const ROLF = door('Rolf', 88, ['I roll. I am Rolf. I was BORN for this.', 'Up. Down. Up. That is my whole workout.', 'One day a REAL car will come through me. I practice every night.'])
export const BACH = door('Bach', 142, ['I will be Bach.', 'Going out the back? That is me. The Bach door.', 'I have been composed. By a man with a box cutter.'])
export const THEODOOR = door('Theodoor', 118, ['This is the parents\' room. KNOCK. I mean it. For YOUR sake.', 'They fizz in there. That is all I will say.', 'I have seen the wedding photo four thousand times. It is a VOLCANO.'])
export const KNOCKOLAS = door('Knock-olas', 236, ['Knock first! It is literally my NAME!', 'It says KEEP OUT. But YOU made the sign, so.', 'He drew a face on me when he was SIX. I grew INTO it.'])
