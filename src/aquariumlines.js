// What everybody says inside Mr. Floorunder's house. Plain data, no rules.
import { ANNE, OCTAVIA, REMY } from './flounderlines.js'

const who = (name, pitch, poked, more = {}) => ({ name, pitch, poked, ...more })

// --- The guests. They came for a weekend ---

export const REMY_AT_HOME = { ...REMY,
  poked: ['Hi! I am Remy! Have we met?', 'Look! A CASTLE! Who LIVES there?!', 'Hi! I am Remy! I only just got here! FOUR YEARS ago!', 'I was on my way somewhere! It was... a CASTLE! LOOK!'],
  laps: ['A CASTLE!', 'Oh! A CASTLE!', 'Look at THAT! A CASTLE!', 'What a lovely... CASTLE!', 'Hi! I am Remy! Is that a CASTLE?!'],
  greets: ['Hi! I am Remy! Have we met?'],
  sprayed: ['It is RAINING! In the WATER! Hi! I am Remy!'], vacuumed: ['WHOOSH! What was THAT?! ...What was WHAT?'], washed: ['Wheee! ...Who said that?'],
  thrown: ['A PRESENT! From WHO? ...Hi! I am Remy!'], wiped: ['That tickles! WHAT tickles? Hi!'], dusted: ['A bird! ...A CASTLE!'],
}
export const ANNE_AT_HOME = { ...ANNE,
  poked: ['OCCUPIED! ...I mean. HELLO. I am just very ROUND right now.', 'I count to ten when I am nervous. I got to four HUNDRED.', 'Do I look CALM? This is me being CALM. The spikes are DECORATION.', 'You came up BEHIND me. Everything is behind me. I am a BALL.'],
  startled: ['EEP! ...Sorry. I heard a BUBBLE.', 'WHO is there?! ...It is YOU. That is what I was AFRAID of.', 'I am FINE! This is just more ROOM for my FEELINGS!'],
  sprayed: ['It is a CHEMICAL! I can feel it being LEMONY!'], vacuumed: ['I will not FIT! I will NOT FIT!'], washed: ['TOO much weather! TOO MUCH!'],
  wiped: ['Careful of the POINTS! They are mostly for SHOW!'], dusted: ['A feather is just a SPIKE that gave UP!'], thrown: ['INCOMING! I have BUDGETED for this!'],
}
export const OCTAVIA_AT_HOME = { ...OCTAVIA,
  poked: ['One arm stirs. One arm salts. One arm holds the phone. The other three are GOSSIPING.', 'I would shake your hand, dear, but then we would be here ALL DAY.', 'Soup! It is mostly AMBITION at this point.', 'I sneeze ONE time and suddenly I am a "suspect".'],
  cooks: ['Who took my ladle? ...I did. With the OTHER one.', 'A pinch of salt. In the SEA. What was I THINKING.', 'Stir, stir, WAVE, stir!'],
  sprayed: ['Not in the SOUP, dear!'], vacuumed: ['Ooh! It took one! I have SPARES!'], washed: ['That is one way to do the DISHES!'],
  wiped: ['Do all of them! Start on the LEFT!'], dusted: ['Hee! Now do the other FIVE!'], thrown: ['CAUGHT it! And it! And IT!'],
}

// --- The furniture ---

// She eats everything, and she has very good manners about it. Mostly.
export const ENID = who('Enid Mone', 185, ['With me, you do not need ENEMIES.', 'I am an animal, darling. I only LOOK like a hairdo.', 'I sting a LITTLE. It is how I say hello.'], {
  vacuumCleaned: ['Mmmm! Crunchy! Is that SAND? I am having it with a side of SAND!', 'Oh, you should not have! ...Is there MORE?', 'Delicious! Notes of RUG!'],
  dusterCleaned: ['Cobweb! From ABOVE the water! How EXOTIC!'],
  burped: ['*BLOOOOORP*. ...That was the CASTLE.', '*BWORP*. Excuse me. I went EMPTY.', '*BLUB*. And now I have room for DESSERT.'],
  waiting: ['I could EAT.', 'Is there anything on the floor? Point me at the FLOOR.'],
  wiped: ['Not the tentacles, darling. They are SET.'], sprayed: ['Ooh! A DRESSING!'], vacuumed: ['It wants to eat ME? How the TABLES turn!'], dusted: ['A cousin! From the DRY side of the family!'], washed: ['My HAIR!'], thrown: ['For ME? You SHOULD have!'],
})
export const GLORIA = who('Glo-ria', 540, ['I am the light of this room. Somebody HAS to be.', 'Do not touch my cords, darling. One of them is ON.', 'I am a lamp from here UP. From here down I am mostly SPAGHETTI.'], {
  wiped: ['Buff me. BUFF me!'], sprayed: ['You will give me SPOTS!'], vacuumed: ['My TASSELS!'], dusted: ['Finally! A feather BOA!'], washed: ['I am FLICKERING!'], thrown: ['I am a CHANDELIER, not a BASKET!'],
})
// A treasure chest that blows a bubble every ten seconds. Nobody has ever asked him why.
export const CHESTER = who('Treasure Chester', 125, ['Every ten seconds, I open. Every ten seconds, people HOPE.', 'I have a skull on my front. He is called KEITH.'], {
  locked: ['There is something in me. I am not ALLOWED to say what. It SNORES.', 'I open for a PERFECT house. The rest of the time I only open for BUBBLES.', 'Every ten seconds, I open. Every ten seconds, people HOPE.', 'X marks the spot. I moved the X. It was getting CROWDED.'],
  opens: 'Eleven years of bubbles, and nobody ever asked where they came FROM. They come from HER. She SNORES.',
  aah: 'Wake up, sweetheart. Somebody did the DISHES.',
  offers: ['Take her, lad. And watch out. She has ADVICE.', 'Go on. My jaw is getting TIRED.'],
  empty: ['It is quiet in here now. I blow the bubbles MYSELF.', 'She left me one last piece of advice. It was "CLOSE THE LID".'],
  wiped: ['Mind my HINGES. They are older than ME.'], sprayed: ['Shiver my TIMBERS! That is COLD!'], vacuumed: ['ARR! PIRATES!'], dusted: ['That is Keith you are tickling. He can not LAUGH. No LUNGS.'], washed: ['Now THAT is a storm!'], thrown: ['Treasure! ...No. LITTER.'],
})
export const FINN = who('Finn Finch', 690, ['I am a BIRD. In a BOWL. In a TANK. Do not ask.', 'Everybody thinks I am a fish. It is the NAME.', 'He changes my air once a WEEK. I tweet when it gets STALE.', 'Out there I could fly ANYWHERE. In here I have a little SWING. It is a very good swing.'], {
  wiped: ['A bit to the left! I have a VIEW now!'], sprayed: ['Is it raining on the OUTSIDE of the OUTSIDE?'], vacuumed: ['NOT the bowl! The bowl is the only DRY part!'], dusted: ['MOTHER?!'], washed: ['EARTHQUAKE! WATERQUAKE!'], thrown: ['Something hit the SKY!'],
})
export const ARM_CHAIR = who('Arm Chair', 150, ['I am screwed to the floor. It is the only way we could STAY together.', 'He sits on me like a BLANKET. It is quite nice, actually.', 'I have two arms. SHE has eight. I try not to think about it.'], {
  wiped: ['Do the armrests. That is where the SNACKS go.'], sprayed: ['I was ALREADY wet, thank you.'], vacuumed: ['Under the cushion! There is a PEA in there from the EIGHTIES!'], dusted: ['Dust? Down HERE? You are an OPTIMIST.'], washed: ['I am screwed DOWN! Do your WORST!'], thrown: ['Pull up a... well. ME.'],
})
export const SIR_TOWER = who('Sir Tower', 105, ['A CASTLE, he says. EVERY time he comes round. It never gets OLD.', 'I was built for a KING. I got a GOLDFISH.', 'My drawbridge is a TONGUE DEPRESSOR. We do not discuss it.'], {
  found: ['The royal TREASURY! ...Fine. It was four dollars. It was a SMALL kingdom.'],
  wiped: ['Polish the battlements, squire.'], sprayed: ['Boiling OIL! ...No. Lemon.'], vacuumed: ['We are under SIEGE!'], dusted: ['Tickle the towers! For the KINGDOM!'], washed: ['The moat has gone UP!'], thrown: ['CATAPULT!'],
})
export const ASHLEY = who('Ash-ley', 95, ['I am a small volcano. I do EGGS.', 'I have two settings. OFF, and HISTORY.', 'Low heat. LOW heat. I am TRYING.'], {
  wiped: ['Careful. I am hot. That is not a COMPLIMENT.'], sprayed: ['Pssssh. You made me STEAM. I needed that.'], vacuumed: ['Do NOT inhale me. You will taste it for a MILLION years.'], dusted: ['I am ALL dust, honey. Dust and ANGER.'], washed: ['You are making a new ISLAND!'], thrown: ['It is GONE. Things that go in me are GONE.'],
})
export const CANS = who('The soup cans', 470, ['We are canned SOUP! We are the only soup in here that STAYED!', 'Keep us SHUT! We saw what happened to MINNIE!', 'We expire in 2041! We have PLANS!'], {
  found: ['Our bus money! Well. We were never going to REACH the bus.'],
  wiped: ['Ooh! Read our LABELS!'], sprayed: ['Rust is how it STARTS!'], vacuumed: ['It wants us for our NOODLES!'], dusted: ['Hee! Hee! Hee! Hee!'], washed: ['Hold on to each OTHER!'], thrown: ['STRIKE!'],
})
export const TY = who('Ty Rack', 215, ['Forty ties. One neck. And he does not even HAVE the neck.', 'Monday is the pink one. Tuesday is also the pink one.', 'I am very well CONNECTED. At the top. With KNOTS.'], {
  found: ['Hey! That was up his SLEEVE! He does not HAVE sleeves! It was up MINE!'],
  wiped: ['Not on the SILK!'], sprayed: ['Now they are all WET ties! ...They were always wet ties.'], vacuumed: ['It got the PAISLEY! Pull! PULL!'], dusted: ['Brush me DOWN, sir. Very good, sir.'], washed: ['A tie-dal WAVE!'], thrown: ['Would you like that in a WINDSOR?'],
})
export const ANGELA = who('Angela Light', 385, ['Look at the pretty light! Come CLOSER! ...I am kidding. I am a reading LAMP.', 'I am a deep-sea fish. We are very DEEP.', 'He sleeps under the sand and I leave the light ON. We do not talk about WHY.'], {
  wiped: ['Mind the teeth, love. They are REAL.'], sprayed: ['Lemon in my GILLS!'], vacuumed: ['Do not take the BULB! I GREW that!'], dusted: ['Ooh. Behind the lamp. YES.'], washed: ['Lights OUT!'], thrown: ['Tasty! ...No. Paper.'],
})
export const BATHILDA = who('Bathilda', 235, ['I am a bathtub full of AIR. Down here, that is a LUXURY.', 'He hangs in me for forty-one SECONDS. Then he tells everybody he "had a bath".', 'I am upside DOWN, dear. Otherwise it all falls OUT.', 'Dry, dry, dry! It is my favorite THREE words!'], {
  wiped: ['Do the rim! Nobody EVER does the rim!'], sprayed: ['Careful! You will get my air WET!'], vacuumed: ['NOT the AIR! I had it just RIGHT!'], dusted: ['Dust! Oh, how DRY of you!'], washed: ['A FLOOD! In the ONE dry place!'], thrown: ['It is STAYING up here! It is DRY now! It is MINE!'],
})
export const BUBBA = who('Bubba Blower', 82, ['I pump. That is IT. That is the JOB.', 'Blup. Blup. Blup. I have been stuck on that song since MARCH.', 'All the air in this house comes out of ME. You are WELCOME.'], {
  leaks: ['I got a HOLE in me! Do not put your FINGER on it! ...He put his whole SELF on it.', 'I can not STOP! I only have ONE button, and it is ON!'],
  wiped: ['Oil would be NICE. No? Just the rag. Fine.'], sprayed: ['Pine. In my INTAKE.'], vacuumed: ['A SUCKER! We should not TOUCH. We would make a TORNADO.'], dusted: ['Hee. Blup. Hee. Blup.'], washed: ['Water? On a PUMP? How very ORIGINAL.'], thrown: ['It will come out again. EVERYTHING comes out again.'],
})
export const WAYNE = who('Wayne Scales', 165, ['Step on me! Please! I weigh FISH! They all FLOAT! My whole life is ZERO!', 'Zero. ...Zero. ...Zero. I am starting to take it PERSONALLY.', 'You weigh NOTHING. That is not a compliment. It is just my JOB.'], {
  found: ['Three dollars! And I STILL said zero! I need a VACATION!'],
  wiped: ['Do my numbers! There is only the ONE!'], sprayed: ['I felt that! It was ZERO!'], vacuumed: ['A pull! UP! That is a MINUS! I have never DONE a minus!'], dusted: ['Even the FEATHER says zero.'], washed: ['ELEVEN! That was ELEVEN! Do it AGAIN!'], thrown: ['NOUGHT point NOUGHT!'],
})

// --- Everything that went wrong ---

export const WALLY = who('Wally Paper', 260, ['I am mostly WAVES. It is a very restful PATTERN.', 'I go all the way AROUND. I have seen every side of this ROOM.'], {
  whileCleaning: [
    { at: 0.02, text: 'She went ah... ah... AH... and then I went DARK.' },
    { at: 0.3, text: 'It was a very SMALL sneeze, dear. It just had a lot of REACH.', who: 'octavia' },
    { at: 0.6, text: 'Eight handprints! She tried to WIPE it! With ALL of them!' },
    { at: 1, text: 'I can see my WAVES again! Hello, waves!' },
  ],
  waiting: ['I used to be a pattern. Now I am a CRIME SCENE.', 'It is INK. It is how she says "bless me".'],
  sprayed: ['It is running! UPWARD! Ink is so DRAMATIC!'], stuck: ['That is ink, sweetheart. Ink is for KEEPS. SPRAY it.'], vacuumed: ['You will pull me off in STRIPS!'], dusted: ['You just drew a MUSTACHE on me. In INK.'], washed: ['Not so HARD! I am only held on by HOPE!'],
})
export const MANTA = who('Manta Rug', 130, ['I am NOT a rug. I just lay down once and nobody SAID anything.', 'He told me "do not let them walk on you". Then he sat in his CHAIR.'], {
  whileCleaning: [
    { at: 0.02, text: 'Fish flakes. ALL over me. I am a RAY. I am at the wrong end of this FOOD CHAIN.' },
    { at: 0.35, text: 'FOOD! Hi! I am Remy! Is that FOOD?!', who: 'remy' },
    { at: 0.65, text: 'Ooh. Down the middle. That is my SPINE. I think. It might be a SEAM.' },
    { at: 1, text: 'I feel light! I could FLY! ...No. I am very comfortable. Forget it.' },
  ],
  waiting: ['It snows on me every SUNDAY. It tastes like cardboard and HOPE.', 'They eat like ANIMALS. ...Right. Fair.'],
  wiped: ['Stroke me the RIGHT way, and nobody gets STUNG.'], sprayed: ['Now it is PORRIDGE.'], dusted: ['Mmmm. Stop that. Do NOT stop that.'], washed: ['You are washing it INTO me!'],
})
export const SANDY = who('Sandy Bottoms', 290, ['I am his bed. I am ALSO a beach. I contain MULTITUDES.', 'I got up on the wrong side of MYSELF.'], {
  whileCleaning: [
    { at: 0.02, text: 'I only went for a WALK! I got as far as the RUG!' },
    { at: 0.35, text: 'That bit is his PILLOW. And that bit is his other PILLOW.' },
    { at: 0.7, text: 'Do you know how hard it is to sneak out when you are ALL SAND?' },
    { at: 1, text: 'All right, all RIGHT. I will go back to being a BED.' },
  ],
  waiting: ['I am a FREE beach. Come on in. Bring a TOWEL.', 'He tosses and he turns and one night I just... LEFT.'],
  wiped: ['A rag, on a BEACH? Do you iron the OCEAN, too?'], sprayed: ['High TIDE!'], dusted: ['You are RAKING me! How very ZEN!'], washed: ['Now I am in FIVE places!'],
})
export const NOTES = { ...REMY,
  poked: ['Oh! There is WRITING on the wall! Who IS this Remy? He sounds NICE!'],
  whileCleaning: [
    { at: 0.02, text: 'Look! Somebody wrote on the WALL! "I AM REMY"! ...That is MY name!' },
    { at: 0.3, text: 'What lovely HANDWRITING! I wonder who it WAS!' },
    { at: 0.6, text: 'He writes them so he will not FORGET. Then he forgets to READ them.', who: 'him' },
    { at: 1, text: 'What a nice EMPTY wall! I should write something on it!' },
  ],
  waiting: ['There are NOTES! On the WALL! They are all to ME!', 'It says "LOOK BEHIND YOU"! ...It is a CASTLE! No. It is a BED.'],
  sprayed: ['The letters are SWIMMING! Hello, letters!'], stuck: ['That one is written in GLUE! Somebody REALLY wanted to remember it!'], vacuumed: ['It ate the letter E! We NEED that! It is in REMY!'], dusted: ['Now it says REMMMMY!'], washed: ['Whoosh! There goes MONDAY!'],
}
export const MINNIE = who('Minnie Strone', 310, ['I am SOUP, darling. I go where I PLEASE.', 'Nobody puts Minnie in a BOWL.'], {
  whileCleaning: [
    { at: 0.02, text: 'You can not put soup in a BOWL down here! I just KEPT GOING!' },
    { at: 0.3, text: 'I told him, dear. I said "put a LID on it". Nobody listens to eight ARMS.', who: 'octavia' },
    { at: 0.65, text: 'I like it up here! I can see EVERYTHING! Mostly HEADS!' },
    { at: 1, text: 'Fine! I will go! But I was a very good CEILING!' },
  ],
  waiting: ['Up HERE! Look UP! It is me! LUNCH!', 'I am not a spill. I am a FRESCO.'],
  wiped: ['A rag? You would need a STRAW.'], sprayed: ['Lemon! I was MISSING lemon!'], dusted: ['There is a feather in my SOUP! Waiter!'], washed: ['You are STIRRING me!'],
})
export const AL_DENTE = who('Al Dente', 155, ['Threw me at the wall. I STUCK. That means I am READY.', 'I am a noodle of my WORD.'], {
  whileCleaning: [
    { at: 0.02, text: 'You throw a noodle at the wall. If he sticks, he is DONE. Look at me. I am DONE.' },
    { at: 0.5, text: 'I am losing my GRIP. Tell the meatballs... I never liked them.' },
    { at: 1, text: 'You peeled me clean off. RESPECT.' },
  ],
  waiting: ['I am holding this wall UP. Do not let the wall TELL you different.', 'Nice kitchen. Shame if somebody... SPRINKLED something on it.'],
  sprayed: ['Now I am slippery. I LIKE it.'], stuck: ['That is sauce, kid. Sauce has LOYALTY. Spray it.'], vacuumed: ['Not the straw treatment! NOT the straw treatment!'], dusted: ['Is that PARSLEY?'], washed: ['Overdone! You are making me OVERDONE!'],
})
export const FOAM_ALONE = who('Foam Alone', 505, ['We are BUBBLES! There is NOBODY else home!', 'We came out of HIM! We are MADE of him!'], {
  whileCleaning: [
    { at: 0.02, text: 'We came out of the FISH! All at ONCE! It was a very good RIDE!' },
    { at: 0.45, text: 'That was NOT a noise I made on PURPOSE. I want that WRITTEN DOWN.', who: 'him' },
    { at: 0.75, text: 'Pop! Pop! Tell our STORY! Pop!' },
    { at: 1, text: '...pop.' },
  ],
  waiting: ['Froth party! On the WALL! Everybody CLING!', 'We are ninety percent FISH and ten percent FUN!'],
  sprayed: ['MORE bubbles! You brought FRIENDS!'], stuck: ['The thick ones are holding HANDS! Spray them!'], vacuumed: ['Wheee! ...Pop.'], dusted: ['HEE HEE HEE pop!'], washed: ['Too FAST! Too WET! Too FUN!'],
})
export const ALGIE = who('Algie', 200, ['I am not DIRT, sir. I am a MEADOW.', 'I grow an inch an hour in good AIR. And that was VERY good air.'], {
  whileCleaning: [
    { at: 0.02, text: 'All that lovely AIR, and I just thought: GO ON, Algie. EXPAND.' },
    { at: 0.4, text: 'You are mowing me! With a RIVER!' },
    { at: 0.75, text: 'I had PLANS for that corner. There was going to be a BENCH.' },
    { at: 1, text: 'Very well! Back to the WINDOW! They LIKE me on the window!' },
  ],
  waiting: ['Mind the lawn. I have only just come UP.', 'I was one small spot this morning. Now I have a POSTCODE.'],
  wiped: ['A cloth? I have ROOTS, sir.'], sprayed: ['Lovely weather for ME.'], vacuumed: ['I do not go UP, I go OUT!'], dusted: ['A little HOEING. Splendid.'],
})

// Eleven years in a chest. She has had time to think, and it did not help.
export const PEARL = who('Pearl of Wisdom', 455, ['Never put all your eggs in one WASHING MACHINE.', 'A rolling stone gathers no BREAKFAST.', 'If at first you do not succeed, blame the FISH.', 'You can lead a horse to water, but WHY is there a horse in the HOUSE?'], {
  out: ['Darling! ADVICE! Always look before you LEAP. Unless you are already in the AIR. Then look WORRIED.', 'I will sit with your tools and tell them they are never FULL. Only very INTERESTED. They will BELIEVE me.'],
})
