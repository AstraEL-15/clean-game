// What everybody says in the Temple of Ten Thousand Wipes. Plain data, no rules.

const who = (name, pitch, poked, more = {}) => ({ name, pitch, poked, ...more })

// What she says at home, on top of what she says in the street.
export const SEPTIC_AT_HOME = {
  meeting: [
    'Ah. The child with the yellow gloves. Come in, dear. Mind the step. It has feelings.',
    'Welcome to the Temple of Ten Thousand Wipes. We have done nine. It is a long road.',
    'Look at my poor hall. Dust on the Tablet. Ash on the runner. And the rafters... we do not look at the rafters.',
    'You cannot reach them, child. Nobody can, with a heavy heart. Or heavy boots. So go and ring Gong-rad.',
    'He makes everybody a little en-LIGHT-ened. You will weigh less than a sock.',
    'Sixty dollars for the hall, dear. And do NOT ask what Hennifer is sitting on.',
  ],
  hello: ['Is that you, child? Come closer. I can hear you THINKING about not wiping your feet.', 'There you are, dear. The dust and I were just talking about you.'],
  nag: ['Take your time, child. I have been waiting since the invention of soap.', 'I am over here, dear. I am the one who GLOWS.'],
  notYet: ['Hello first, child. Then the rag. We are not ANIMALS.'],
  running: ['We do not run in the temple, dear. We FLOW. Quickly, if we must.', 'Slowly, child. The dust is not going anywhere. That is what is WRONG with it.'],
  morning: ['A new day, dear. I have already forgiven it.', 'Good morning, child. I dreamed of you. You were a sponge. It was beautiful.'],
  tomorrow: ['Enough for one day, child. Even soap needs to lie down in a dish.', 'Go home and rest, dear. The dirt will still be wrong tomorrow.'],
  nothingLeft: ['Look at it SHINE, dear. I can see my own halo in the floor. It is crooked.', 'There is nothing left to forgive in here. I may have to start on the garden.'],
  greets: ['My favorite pair of gloves!', 'There is my blessed child. I kept you a cushion. And a bucket.'],
  done: {
    tablet: ['The Tablet! I can read it again! "Wipe." ...Oh, that is GOOD. That still holds up.'],
    mat: ['Not a crumb of ash. Oh, she could RUN now, child. If she were not a rug.'],
    rafters: ['You can see the RAFTERS! I had forgotten we had any. I thought the ceiling was just SHY.'],
    laundry: ['Every wish back in the well. The one about the pony was MINE, dear. We do not speak of it.'],
  },
  gonged: ['And up he goes. They grow up so fast, dear. Usually not to the CEILING.', 'Breathe out, child. Too much air and you will be with us until Thursday.', 'Flap, dear. FLAP. Dignity comes later.'],
  // What she does all day, when he walks in on it.
  tea: ['Tea, child? It is hot water with a rumor in it.', 'Do sit, dear. The cushion has been told.'],
  meditate: ['Ommmm. ...Nom. ...Ommmm. ...Pardon me, child. I was thinking about dumplings.', 'I am emptying my mind, dear. It goes in the green bin.'],
  polish: ['Master Watt is very wise, child. But he NEVER does his own toes.', 'Between the toes, dear. That is where the darkness LIVES.'],
  listen: ['Shh. Somebody is telling me about a lasagna.', 'I hear everything, dear. Mostly gravy.'],
  trim: ['One leaf a year, child. And then we both need to sit down.', 'He sighs because he is listening, dear. Or because he is a tree.'],
  incense: ['It is good for the skin, child. I am GLASS. But still.', 'Do not let her upset you, dear. She burns because she CARES.'],
  wish: ['I wish for the same thing every day, child. And every day, it is still MONDAY for somebody.', 'A coin for the well, dear. He has a small pension.'],
  payday: [
    'Oh, child. OH. Look at him. Master Watt is ON.',
    'He has not been this bright since I changed him. That was a very personal afternoon.',
    'pay',
    'Sixty dollars, and every one of them washed. Behind the presidents\' ears.',
  ],
  paidRest: ['There is more behind those walls, dear. But not today. Today you have done a good thing. Go and be INSUFFERABLE about it.'],
}

export const GONGRAD = who('Gong-rad', 92, ['GONG-RADULATIONS! ...For what? For COMING!', 'You rang? ...Well. I rang. You HIT me.', 'I am a very good listener. And then I tell EVERYBODY.'], {
  light: ['DONNNG! GONG-RADULATIONS! You have been en-LIGHT-ened!', 'DONNNG! There goes the weight on your shoulders! And the rest of you!', 'DONNNG! Up you go! Mind the hen!'],
  heavy: ['DONNNG! Welcome back to the GROUND! It missed you!', 'DONNNG! And your lunch is heavy AGAIN!'],
  wiped: ['Ooh, a SHINE! I will take every one of those!'], sprayed: ['A rust joke! VERY funny! I am BRASS!'], vacuumed: ['You can not vacuum up a SOUND! ...Try it!'], dusted: ['Hahaha-ONNNG! Stop! I am going to go OFF!'], thrown: ['Bing! GONG-RADULATIONS! You hit something!'], washed: ['DADADADADONG! That is a DRUM ROLL!'],
})

// A light bulb the size of a truck, sitting with his legs crossed. He has the answer. It's his name.
export const WATT = who('Master Watt', 84, ['Watt.', 'You ask who I am. Watt. You ask what my name is. YES.', 'The student asks: Watt is the meaning of life? The student is correct.', 'I am not dim, child. I am DUSTY. There is a difference of forty watts.'], {
  lit: ['I have seen the light. It was me.', 'Sixty watts. Sixty dollars. Everything is connected. By a WIRE.', 'I am ON. I have never been so ON. Do not touch the switch.', 'You are the bright one, child. I am only screwed in.'],
  wiped: ['Clockwise, please. The other way, I come LOOSE.'], sprayed: ['Water. On a light bulb. A bold path, child.'], vacuumed: ['You can not take what I have already let go of. ...Give me back my DUST.'], dusted: ['Hm. Hmhm. ...A wise man does not GIGGLE. Hmhmhm.'], thrown: ['I felt that. I forgive that. I will REMEMBER that.'], washed: ['BZZT. ...That was a lesson. For both of us.'],
})

export const TABLET = who('The Tablet', 168, ['Take me once a day. With water.', 'I am a very important tablet. Do NOT chew.', 'I am carved in stone. So is my OPINION.'], {
  whileCleaning: [
    { at: 0.06, text: 'Side effects may include: READING.' },
    { at: 0.35, text: 'I can feel my first commandment! It tickles!' },
    { at: 0.7, text: 'Careful around number four. It is a bit PERSONAL.' },
    { at: 1, text: 'Five rules. That is all it ever took. Well. Five rules and a RAG.' },
  ],
  finished: ['Read me aloud, child. I sound WONDERFUL.'],
  wiped: ['With the grain. I am STONE. Find it.'], sprayed: ['Finally! Something to take me WITH!'], vacuumed: ['Not without a prescription!'], dusted: ['That is for the rafters. I am down HERE.'], thrown: ['Do not litter on the LAW.'], stuck: ['That is candle wax. It has been there since the candle had HOPES. Spray it.'], washed: ['A tablet dissolves, you know! ...Not me. But you SHOULD have asked.'],
})

export const RUNNER = who('The Runner', 332, ['I am a runner. I have not finished one race.', 'I go all the way to the door. And then I go BACK. That is called TRAINING.', 'Everybody walks on me. I am the only one here who is a RUNNER.'], {
  whileCleaning: [
    { at: 0.06, text: 'On your marks!' },
    { at: 0.4, text: 'I can feel the wind in my FRINGE!' },
    { at: 0.75, text: 'The last lap! Do not stop for WATER!' },
    { at: 1, text: 'FIRST PLACE! ...Nobody else ran. It still COUNTS.' },
  ],
  wiped: ['A sweat towel! At LAST!'], sprayed: ['It is not raining at the FINISH, is it?'], vacuumed: ['Faster! I want to feel my LANES!'], dusted: ['Tickling is a FOUL!'], thrown: ['Is that the BATON?!'], washed: ['Water station! WATER STATION!'],
})

export const RAFFERTY = who('Rafferty', 128, ['I am a rafter. I am BEAMING.', 'It is lonely at the top. And DUSTY.', 'Do not look down! I never do! I am SCARED of down!'], {
  whileCleaning: [
    { at: 0.06, text: 'Is that a FEATHER? On my BELLY? Hihi! Do NOT let go of anything!' },
    { at: 0.4, text: 'I can breathe! I did not know I could BREATHE! I am WOOD!' },
    { at: 0.8, text: 'I hold up the whole ROOF, you know. Nobody ever asks who holds up ME.' },
    { at: 1, text: 'Look at me! I am BEAMING! I am ALWAYS beaming! But now you can SEE it!' },
  ],
  wiped: ['Too short, little one. Come UP here.'], sprayed: ['Rain? INDOORS? That is what I am here to STOP!'], vacuumed: ['That thing does not reach! And I do not LEAN!'], dusted: ['Ooh. Left. LEFT. ...No, that was the roof.'], thrown: ['Something came UP! Things only ever fall DOWN!'], washed: ['Not the belly! I will WARP!'],
})

export const WELLINGTON = who('Wellington', 118, ['Well, well, WELL.', 'I grant one wish a year. I am still working on 1974. She wanted a LAMP.', 'I am very deep. Ask me anything. ...Too deep. I did not hear you.'], {
  swallowed: ['PLIP. A wish for a pony. We have a LIST for that.', 'PLIP. Oh, this one is spelled wrong. He gets a FROG.', 'PLIP. Somebody wished for wind. This is what we GOT.', 'PLIP. World peace. And a sandwich. I can do ONE of those.', 'PLIP. That was the last one. I feel so FULL of hope. And paper.'],
  vacuumCleaned: ['ASH! Dry, with a hint of prayer!'], dusterCleaned: ['Cobweb! It goes straight to my BOTTOM! I do not have a bottom!'], ragCleaned: ['Dunk it! There! Good as new! That is what a well is FOR!'],
  spat: ['PTOOEY! I do coins! I do NOT do teenagers!', 'PTOOEY! You did not even make a WISH!'],
  wiped: ['Round the rim, please. Drink responsibly.'], sprayed: ['You are bringing water to a WELL.'], vacuumed: ['Good luck. I go all the way to Belgium.'], dusted: ['Heehee! ECHO! ...Echo! ...echo.'], thrown: ['Is that a wish, or are you just RUDE?'], washed: ['Refill! I accept!'],
})

// She lives on Master Watt's head. She has been sitting on the same thing for eleven years.
export const HENNIFER = who('Hennifer', 402, ['Bok! Do you MIND? I am in the middle of a SIT!', 'Eleven years I have been sitting on this. It already has FEATHERS. It takes after ME.', 'Bok. I am a very good listener. I am simply busy listening to my BOTTOM.'], {
  heavy: ['Bok! You are standing on my LEARNER! Get DOWN!'],
  hatch: [
    ['her', 'BOK! Do not come any closer! It is almost READY!'],
    ['clean', 'What is it?'],
    ['her', 'My EGG. It is long. It is thin. It has a handle. I do not judge.'],
    'hatch',
    ['her', 'It HATCHED! It is a... it is a DUSTER! Oh, it has my EYES!'],
    ['her', 'Take good care of it, child. It eats cobwebs. It NEVER gets full. Teenagers!'],
  ],
  after: ['Bok. The nest is so quiet now.', 'Does it write? ...No. It is a duster. Tell it I ASKED.', 'I am sitting on a doorknob now. I have a very good FEELING about it.'],
  wiped: ['Behind the wings, dear. Bok.'], sprayed: ['BOK! I am a hen! Not a FERN!'], vacuumed: ['BOK! My FLUFF! That is STRUCTURAL!'], dusted: ['Is that... are you a RELATIVE?'], thrown: ['BOK! That is not how you deliver a baby!'], washed: ['BOK! Do I look like a DUCK?!'],
})

export const BURNADETTE = who('Burnadette', 226, ['I am an incense burner. I do BURNS. Is that your FACE, or did somebody sit on it?', 'Nice gloves. Did they run out of the SECOND color?', 'You smell like lemons. And not the ones that made it.', 'I am only joking, sweetie. It is called a slow burn. You will get it on Friday.'], {
  found: ['Take it. You need it more than I do. That was ANOTHER burn.'],
  wiped: ['Missed a spot. I mean your FACE.'], sprayed: ['Ooh, a cold shower. I hear you get a lot of those.'], vacuumed: ['That thing sucks. So does the vacuum.'], dusted: ['A feather duster. Did your GRANDMOTHER pick that out?'], thrown: ['Nice arm. Shame about the rest.'], washed: ['Psssssht. ...You put me OUT. In front of PEOPLE.'],
})

export const BONSIGH = who('Bon-sigh', 158, ['*Siiiiigh.*', 'I am two hundred years old. I am forty centimeters. *Siiiigh.*', 'I had such big plans. I was going to be SHADE. *Siiigh.*'], {
  found: ['It was for a bigger pot. *Siiiiigh.* Go on.'],
  wiped: ['One leaf down. *Sigh.* Ninety-one to go.'], sprayed: ['A drizzle. How fitting. *Siiigh.*'], vacuumed: ['Take the leaves. They never call anyway. *Sigh.*'], dusted: ['That is the most anybody has touched me since spring. *Siiigh.*'], thrown: ['Of course. *Siiiigh.*'], washed: ['And now I am WET. *Siiiiiigh.*'],
})

// A dishwasher with a curtain. Everybody comes out with one.
export const SLATE = who('Clean Slate', 142, ['Step inside. Everybody leaves with a clean slate. And a warm bottom.', 'What is said in the rinse STAYS in the rinse.', 'I have heard it all. Gravy, mostly.'], {
  found: ['Left behind by a gravy boat. A very GUILTY gravy boat.'],
  wiped: ['I do the wiping here, thank you.'], sprayed: ['That is YOUR confession.'], vacuumed: ['Those crumbs are confidential!'], dusted: ['Hm! Hmhm! ...That stays between US.'], thrown: ['No walk-ins!'], washed: ['Pre-rinse! How THOUGHTFUL!'],
})

export const SLIPPERS = who('The guest slippers', 372, ['One size fits NOBODY!', 'Take us off! Put us on! Make up your MIND!', 'We are not a pair. We are just FRIENDS.'], {
  found: ['We were saving up for LACES!'],
  wiped: ['Not the soles! We are TICKLISH! And DEEP!'], sprayed: ['Now we are GALOSHES!'], vacuumed: ['Our FLUFF!'], dusted: ['Heeheehee! TOES! We have no TOES!'], thrown: ['Is that a FOOT?!'], washed: ['We are DRY-SHOES ONLY!'],
})

// Three clouds that got in through the chimney. They're numbered.
export const CLOUDS = [
  who('Cloud Seven', 298, ['Everybody waves at me on their way to NINE.', 'You can sit here. If you WANT. Nobody ever stays.'], { stood: ['Oh! Company! Did you want Nine? ...You want Nine.', 'You are standing on me! That is the nicest thing that happened all WEEK!'] }),
  who('Cloud Eight', 254, ['I am the middle cloud. I once rained for a WEEK. Nobody noticed.', 'Almost Nine. It says so on my MUG.'], { stood: ['Just passing through? Of course you are.', 'I am a very good step, they tell me.'], found: ['Somebody left that on me. I thought it was a FRIEND.'] }),
  who('Cloud Nine', 212, ['Yes. THAT cloud. No autographs.', 'You must be so HAPPY right now. Everybody is. It is exhausting.'], { stood: ['Welcome to Cloud Nine. Please feel OVERJOYED on the left.', 'And THERE it is. That face. I get that face all day.'] }),
].map((cloud) => ({ ...cloud, wiped: ['Careful! I am mostly WATER and self-esteem!'], sprayed: ['Is that my COUSIN in there?'], vacuumed: ['No! I will be a very small STORM!'], dusted: ['Heehee! I am going to DRIZZLE!'], thrown: ['It went right THROUGH me. Everything does.'], washed: ['More! I am going to be a FRONT!'] }))

// Whoever dropped by to get something off their chest. Another one every day.
export const DISHES = [
  who('Dish Grace', 314, ['I am a Dish Grace. A complete and utter Dish Grace.', 'Do not look at me! I have EGG on my face! It is REAL egg!'], {
    waits: ['I am next. I have been a very bad PLATE.'], tea: ['I only came for the forgiveness. And the biscuits.'],
    confess: ['I told the soup bowl he was SHALLOW. ...He IS shallow.', 'It was me. I let the peas touch the potatoes.', 'I have been under a CAKE, Auntie. And I LIKED it.'],
    clean: ['I am SPOTLESS! I can see my whole LIFE in me!'],
  }),
  who('Mug Shot', 176, ['I was framed. By a coffee ring.', 'It is not MY lipstick.', 'They got me from the front. They got me from the handle side.'], {
    waits: ['I will talk. But only to the lady with the HALO.'], tea: ['Tea. In a mug like me. It is a new start.'],
    confess: ['It says WORLD\'S BEST DAD on me. I never even met the man.', 'I was the last mug in the office sink. For a YEAR. I saw things GROW.', 'I chipped a tooth, Auntie. It was not mine.'],
    clean: ['A clean record! Somebody pour something INNOCENT in me!'],
  }),
  who('Pan Demonium', 108, ['I burned an egg. On PURPOSE.', 'Non-stick! That is what they called me! Now EVERYTHING sticks!', 'Too hot to handle! It is my handle! It is HOT!'], {
    waits: ['There is something STUCK to me, and it is GUILT. And also cheese.'], tea: ['I should not be near a flame, Auntie. You KNOW how I get.'],
    confess: ['The smoke alarm, Auntie. We were SO close once.', 'I said I would only simmer. I LIED.', 'It was supposed to be a pancake. It was supposed to be ROUND.'],
    clean: ['I am a changed pan! From now on, only SALAD!'],
  }),
].map((dish) => ({ ...dish, wiped: ['You are not a PRIEST! You are not even a DISHCLOTH!'], sprayed: ['I am not READY to be clean!'], vacuumed: ['That crumb is EVIDENCE!'], dusted: ['Hihihi! CLINK!'], thrown: ['CLANG! I deserved that!'], washed: ['Oh, it is COLD! It is what I deserve!'] }))

// The five rules, as they are carved on the Tablet.
export const RULES = ['1. WIPE.', '2. RINSE.', '3. WIPE AGAIN.', '4. NOBODY LICKS THE SPOON', 'AND PUTS IT BACK.', '5. FORGIVE. (SEE 4.)']
