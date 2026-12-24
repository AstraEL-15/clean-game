// What everybody says up in the tree house. Plain data, no rules.
const who = (name, pitch, poked, more = {}) => ({ name, pitch, poked, ...more })

// Everything Mr. Slasher only says at home.
export const SLASHER_AT_HOME = {
  // The first time.
  tour: [
    '...You came UP. ...Nobody ever came up. ...I dusted the ceiling. ...I dusted it with my HEAD.',
    '...That is the net. ...Her name is Annette. ...You will meet her. ...EVERYBODY meets her.',
    '...Four rooms. ...Knitting. ...Kitchen. ...Bed. ...Noise. ...Walk at a rope and you go up. ...Walk at nothing and you go down.',
  ],
  // Down in the yard, once there's somebody he'd like to have up there.
  ladder: ['...I let the ladder down. ...It is a rope ladder. ...I knitted the rope. ...Nobody ever came UP before.'],
  comeUp: ['...The ladder is down. ...It is not a trap. ...I put a sign on it that says it is not a trap.', '...You can come up. ...If you want to. ...I hid nothing. ...I hid ONE thing. ...It is a surprise.'],
  cameDown: ['...You came back down. ...On your FEET. ...I never do that.', '...Careful. ...The ground is right there.'],
  wheee: ['...Wheee.', '...Whee.', '...Excuse me.', '...Coming through. ...Slowly.', '...Wheeeee. ...Ow.'],
  rock: ['...I rock. ...Forward. ...Back. ...It is the most dangerous thing I do all day.', '...This one is a scarf. ...That one is a sock for the chair. ...He has four feet. ...It is a big job.'],
  sorry: ['...I am sorry, Prickolas. ...I am sorry I am late. ...I am sorry it is WET.', '...I talk to him every day. ...He never runs. ...He can not. ...But I think he WOULD not.'],
  bake: ['...They are bats. ...They are COOKIES. ...I cut them out very gently. ...I said a few words.', '...Do not open the oven. ...They get shy.'],
  tea: ['...One cup for me. ...One for you. ...One for the owl who thinks I did it.', '...I hold it with two fingers. ...It is the smallest thing I own. ...I have never broken it. ...I have never BREATHED near it.'],
  story: ['..."And then the little bunny went to bed." ...Keith? ...Are you asleep? ...He says ONE more.', '...It is a scary story. ...The bunny loses her mitten. ...Keith can not look.'],
  comb: ['...Ninety-eight. ...Ninety-nine. ...I lost count. ...One.', '...There is a bird in here. ...She pays rent. ...I brush AROUND her.'],
  ting: ['...Wait. ...Wait. ...Not yet. ...*ting*', '...I have been practicing this ting since MAY.'],
  hush: ['...This is a loud thing, so I whisper. ...Then it comes out normal.', '...One. ...Two. ...That is all of them.'],
  // The first time in every cabin.
  den: ['...This is where I knit. ...It is full of string. ...That board is not what it looks like. ...It is BIRTHDAYS.'],
  kitchen: ['...The kitchen. ...I bake when I am sad. ...And when I am happy. ...I am always baking.'],
  bedroom: ['...Shh. ...That is my bed. ...That is Keith. ...He lives UNDER it.'],
  stage: ['...The noise room. ...I only play at noon. ...For one second.'],
  // One a day.
  homeMorning: ['...Good morning. ...I heard you come up. ...I heard you go down. ...I heard you come up.', '...Every room has something. ...I made a list. ...It is a short scarf with words on it.', '...You came back. ...That makes TWO people who came back. ...The other one is Keith. ...He lives here.'],
  morningAgain: ['...It happened again. ...I was only standing near it.', '...There is a mess. ...It is small. ...It is as big as me.'],
  more: [
    '...There is more. ...You do not have to. ...I made a list. ...It has a flower on it.',
    '...Another one? ...Already? ...I will hold the ladder. ...With my FEET.',
    '...You can stay. ...Or you can go. ...I will wave either way. ...I am already waving.',
  ],
  nothingLeft: ['...There is nothing left to clean. ...I looked. ...I even looked at the back of the owls.'],
  nag: ['...Take your time. ...The tree has been here for 300 years.', '...I could help. ...Last time I helped, we needed a new wall.'],
  firstThings: ['...HELP. ...FIRST. ...PLEASE. ...PLUGS.'],
  greets: ['...My friend. ...My FRIEND is here. ...I am saying it to everybody. ...Keith. ...My FRIEND is here.', '...I saved you a cookie. ...It is a bat. ...He is smiling. ...I made him smile for you.'],
  // The encore.
  tests: ['...One. ...Two. ...One, two, thr—'],
  banging: ['...I. ...CAN. ...NOT. ...STOP.', '...IT. ...IS. ...A. ...LULLABY.', '...MY. ...NECK. ...IS. ...A. ...BROOM.', '...THE. ...PLUGS. ...ALL. ...FOUR.', '...KEITH. ...IS. ...SCARED. ...OF. ...ME.'],
  calls: ['...PLUGS! ...UP HERE! ...AND. ...DOWN. ...THERE!', '...IT. ...HAS. ...A. ...SOLO!'],
  biggest: ['...IT. ...WENT. ...TO. ...TWELVE.'],
  leftToday: ['...My head is still going. ...Only on the INSIDE.', '...I can not turn left. ...I will turn left tomorrow.'],
  done: {
    fluff: ['...There is a CARPET. ...I thought it was a sheep.'],
    string: ['...Now you can read it. ...Tuesday. ...The baker. ...He likes blue. ...I made blue.'],
    jam: ['...He was a good gingerbread man. ...You wiped off his outline. ...Now he is free.'],
    tiles: ['...They are white. ...They are so white. ...I am going to bake something BEIGE.'],
    nibbles: ['...Keith says it was not him. ...Keith says there was ANOTHER Keith.'],
    lace: ['...I can see the ceiling. ...I drew stars on it. ...They are all a bit like potatoes.'],
    encore: ['...It is quiet. ...Listen. ...That is my neck. ...It goes "tick".'],
    suds: ['...That was all from my HAIR. ...I am so light now. ...I feel like a duster.'],
    bill: ['...That is us. ...That is me, behind the plant. ...I was nervous.'],
  },
  // Once it has all been perfect.
  perfect: ['...Everything is perfect. ...I do not know where to put my HANDS.', '...People came up. ...PEOPLE. ...One of them sat in my chair. ...I did not wash the chair.', '...I wake up and it is clean. ...I lie there. ...I smile. ...Keith can hear me smile.'],
  callsAgain: ['...Hello. ...This is not a rock. ...This is a PHONE. ...I am holding it very gently.', '...It is me. ...I practiced this. ...I had a note. ...I ate the note. ...There is a mess.', '...Hi. ...Do not hang up. ...I am breathing like this because I am SHY.'],
  onTheBoard: ['...I pinned a note on the job board. ...On the square. ...I said sorry to the board.', '...There is a note. ...On the square. ...I drew a flower on it. ...In case you get scared.'],
  callEnds: ['...Fifteen dollars. ...And a cookie. ...The cookie has eyes. ...Bye. ...Bye. ...You hang up first.', '...It pays fifteen dollars. ...Thank you for not screaming. ...Bye.'],
  solvedAgain: [
    ['...It is gone. ...You make it look easy. ...I made it look like a CRIME.', 'pay', '...Fifteen dollars. ...I ironed it. ...With a waffle iron.'],
    ['...Clean again. ...I will try to stand still for a while.', 'pay', '...Fifteen dollars. ...And a wave. ...*waves* ...Small wave. ...Big smile. ...I am STAYING.'],
    ['...Thank you. ...I said that out loud. ...I am getting so good at it.', 'pay', '...Fifteen dollars. ...By hand.'],
  ],
}

// The day the whole house is perfect.
export const CONCERT = {
  news: ['...That was the last one. ...Knitting. ...Kitchen. ...Bed. ...Noise. ...They are all CLEAN.', '...I want to do something. ...I have wanted to for eleven years. ...Go and stand in the NET.'],
  still: '...I am ready. ...I am so nervous that my bucket is ringing. ...Go down to the net. ...I will be right above you.',
  hello: '...Hello. ...I am Mop Top Doom. ...ALL of him. ...This song is called "Sorry".',
  waits: '...',
  owl: 'WAIT for it! He is a triangle player! It is ALL in the waiting!',
  ting: '...*ting*',
  crowd: 'AAAAAAH! He played the HIT!',
  jump: '...JUMP. ...Please. ...If you want to.',
  sorry: '...Excuse me. ...Sorry. ...Was that your foot? ...I LOVE this.',
  marks: 'Ten! Ten! And... all right. TEN. But I am still WATCHING him.',
  arm: '...This is for you. ...I knitted it. ...It is an ARM. ...You only have two.',
  waves: '...It waves. ...I did not teach it that. ...I think it LIKES you.',
  bonus: '...And fifty dollars. ...It was in my hair.',
}

// The day he shows him how.
export const HIS_NOTE = {
  counted: ['...I have a friend. ...I counted twice. ...It is you, both times.', '...Friends know the worst thing about each other. ...Mine is LOUD. ...So I will show you.'],
  asks: '...The high note. ...It makes everything let go. ...What do you think of, right before?',
  ways: [
    { say: 'Stepping on a wet sock.', back: '...In the DARK. ...With the good foot. ...Oh. ...Oh, that is a VERY high note.' },
    { say: 'Somebody closing a door on my thumb.', back: '...I felt that. ...I felt it in the HAIR. ...Yes. ...Use that one.' },
    { say: 'Nothing. I just open my mouth.', back: '...That is what the great ones do. ...I met a great one once. ...It was a KETTLE.' },
  ],
  show: '...Breathe in. ...All the way down to your boots. ...Now let it out through the TOP.',
  after: '...It is still ringing. ...Did you see the dirt? ...It let go. ...It got SCARED.',
  yours: '...Aim it at the sticky things. ...Never at tomatoes.',
}

// --- Around the trunk ---
export const ANNETTE = who('Annette Below', 300, ['Boing! ...Sorry. I say it by myself now.', 'I am a safety net, honey. I have a LOT of holes. They have never been the problem.', 'He knitted me. It took two winters and one sheep. The sheep is FINE.'], {
  caught: ['GOTCHA!', 'I have got you, honey! I have got ALL of you!', 'Hello again!', 'Ooh, that was a deep one!', 'Back so SOON?'],
  hint: ['Hold the space bar when you land, honey. I will throw you all the way up to the KITCHEN!'],
})
export const RHONDA = who('Rhonda Rung', 250, ['One foot, then the other. It is not a DANCE. ...It could be a dance.', 'I go up. I go down. I never go OUT.', 'Third rung squeaks. That is not the rung. That is ME.'])
export const SCARF = who('Scarf Ace', 180, ['I am nine meters long. I was supposed to be a MITTEN.', 'Climb me, wear me, wash me at thirty. In that order.', 'I tie up the kitchen. It is a very SOFT kind of crime.'])
export const LINEN = who('Knotty Linen', 340, ['Bed sheets, tied together! Everybody else uses us to get OUT.', 'Six knots! I know a joke about a seventh, but it is TOO long.', 'I smell of lavender and ESCAPE.'])
export const ABEL = who('Abel Cable', 110, ['I am plugged in. Do not worry. I am only a LITTLE bit tingly.', 'Hold on tight. I go all the way to the NOISE.', 'I am not tangled. I am THINKING.'])
export const ETTA = who('Buck Etta', 360, ['I go up, I go down, I go up. My therapist calls it "a PATTERN".', 'I hang around with everybody! Get it? I HANG! ...It is a rope joke.', 'I am a bucket. HE has a bucket. We do not talk about whose is BIGGER.'], {
  ragCleaned: ['Rinsed! And it only smells of TREE now!', 'Dunk, dunk, squeeze! Next FLOOR, please!'],
  swallowed: ['Down the hatch! And there IS a hatch!'],
})
// The jury. They have been sitting there since the first person fell.
export const OWLBERT = who('Owlbert', 200, ['I count everything. You have poked me ONE time.', 'A good fall has a beginning, a middle and a BOING.', 'I give marks. It is not a hobby. It is a CALLING.'], {
  best: ['Ten! TEN! I have not given a ten since the PIANO fell out!'],
  good: ['Lovely height! A little stiff in the KNEES.', 'I have seen worse. I have seen it from HIM.'],
  small: ['That was not a fall. That was a STEP with ambition.', 'Too low! My grandmother falls further than that in her SLEEP!'],
})
export const OWLIVIA = who('Owlivia', 420, ['You are ALL winners! That is my whole system!', 'I knitted my own cardigan! He helped! He did ALL of it!', 'I always give a bit extra. For the FACE you make.'], {
  best: ['PERFECT! I am CRYING! Owls can not cry! LOOK at me!'],
  good: ['Oh, the way you SCREAMED! So natural!', 'Beautiful! You looked like a dropped SANDWICH!'],
  small: ['Aww! A little one! Do it again from the BEDROOM!'],
})
export const HOO = who('Hoo Dunnit', 90, ['A poke. At this hour. Where were you on the night of the JAM?', 'Everybody says he is harmless. That is exactly what a HARMLESS person would want.', 'Somebody pushed you. Or did you FALL? Hm. HMMM.'], {
  best: ['Too perfect. SUSPICIOUSLY perfect. ...Fine. Ten.'],
  good: ['He fell. Or was he... no. He fell. I SAW it.', 'I am writing this down. "Gloves. Fell. Smiled." It does not add UP.'],
  small: ['Nobody falls that badly by ACCIDENT.'],
})

// --- The den ---
export const ROCKY = who('Rocky Chair', 130, ['Forward and back. Forward and back. I have been traveling for YEARS.', 'He weighs as much as a wet Tuesday. I love him.', 'If I creak at night, it is a compliment.'])
export const PRICKOLAS = who('Prickolas', 480, ['Ow! YOU poke ME? That is not how this WORKS!', 'He says sorry to me eleven times a day. I am a CACTUS. I have started saying it BACK.', 'I wanted a hug once. We have both learned from it.'], {
  thanks: ['He thinks I do not hear him. I HEAR him. I have flowered for less.'],
})
export const DIEM = who('Carpet Diem', 230, ['Seize the day! Or the FLUFF! Whichever is closer!', 'Lie down on me. Look at the ceiling. That is my whole PHILOSOPHY.'], {
  waiting: ['I have something on me. I have EVERYTHING on me.', 'A sheep would be embarrassed to look like this.'],
  whileCleaning: [
    { at: 0.15, text: 'He started a sweater, a sock and a sail. On ME. All at ONCE!' },
    { at: 0.45, text: 'There is a button in there somewhere. It is from a coat he never FINISHED.' },
    { at: 0.8, text: 'I can breathe! I can feel the DAY! I am going to SEIZE it!' },
  ],
})
export const CORKY = who('Corky Board', 170, ['Everything is connected! With STRING! ...It is all birthdays. That is the twist.', 'Pin me. I do not mind. I am mostly HOLES by now.'], {
  waiting: ['Is anybody going to wipe the hands off me? They are not even HOLDING anything.', 'It is Tuesday! Somebody has a birthday, and nobody can READ it!'],
  whileCleaning: [
    { at: 0.15, text: 'Everybody sees red string and thinks MURDER. It is a BIRTHDAY calendar!' },
    { at: 0.45, text: 'He had a jam sandwich while he was planning. He plans with his WHOLE hand.' },
    { at: 0.8, text: 'See? "Tuesday, the baker, SOCKS." That is not a threat. That is a PRESENT!' },
  ],
})
// --- The kitchen ---
export const EVAN = who('Evan Oven', 100, ['Do not open me! They are RISING! It is a private MOMENT!', 'It gets quite hot in here. I am not saying it is me. It is ME.', 'He talks to the dough. The dough is a very good LISTENER.'])
export const JARVIS = who('Cookie Jarred', 310, ['I am empty. Do not look at me. I was FULL this morning.', 'Someone eats out of me at night. I never see the face. I see FUR.', 'One cookie. ONE. ...Fine. You have a kind glove.'])
export const LINO = who('Lino Leum', 150, ['A gingerbread man fell here. They drew around him with ICING.', 'Step on me. That is what I am FOR.'], {
  waiting: ['I am sticky. People come in, and they STAY.', 'He fell at noon. It is a cold case now. It is a cold COOKIE.'],
  whileCleaning: [
    { at: 0.15, text: 'It is raspberry. RASPBERRY! I keep telling people. They keep LEAVING.' },
    { at: 0.45, text: 'The gingerbread man tripped over a raisin. There were no witnesses. Only CRUMBS.' },
    { at: 0.8, text: 'Nearly clean! Case CLOSED! ...Do not tell the owl.' },
  ],
})
export const VERSA = who('Versa Tile', 370, ['I am a wall! I am a shelf! I am a very cold PILLOW!', 'He sneezed while he was whisking. I was RIGHT there.'], {
  waiting: ['There is batter in my grout, darling. In my GROUT.', 'I used to be white. I used to be a lot of THINGS.'],
  whileCleaning: [
    { at: 0.15, text: 'Batter! Jam! Something with a LEG! Oh no, that is a BAT. It is a cookie bat.' },
    { at: 0.45, text: 'He whisks like he drums. I have been a DRUM for years, darling.' },
    { at: 0.8, text: 'I can do white! I can do shiny! Is there anything I can NOT do?' },
  ],
})
// --- The bedroom ---
export const KEITH = who('Underneath Keith', 80, ['Boo. ...Sorry. It is my JOB. Did it help?', 'I am the monster under the bed. The pay is bad, but there are STORIES.', 'Do not let your foot hang over the edge. I am very TICKLISH about feet.'], {
  shy: ['Is it dark out there? I do not come out when it is DARK.'],
  waiting: ['Crunch. ...That was not me. ...Crunch.', 'I would clean it up, but I am under a BED. I am very busy being under it.'],
  whileCleaning: [
    { at: 0.15, text: 'Those are not my crumbs. Those are... BED crumbs. Beds MAKE them.' },
    { at: 0.45, text: 'Fine. It was me. I ate all the bats. I ate them HEAD first, so they would not see it coming.' },
    { at: 0.8, text: 'Could you leave me ONE? For the night shift? ...No? No. Okay.' },
  ],
})
export const QUILTY = who('Not Quilty', 270, ['I did NOT take the other sock! I was on the BED all night! Ask ANYONE!', 'I am made of 48 squares, and every single one has an ALIBI.', 'I want to speak to my PILLOW.'])
export const TEDDY = who('Teddy Bare', 440, ['He hugged all my fur off. Worth it. WORTH it.', 'I used to be fluffy. Now I am SMOOTH. Like jazz.'])
export const LACEY = who('Lacey Webb', 460, ['I spin. He knits. We are thinking about opening a SHOP.', 'Mind your hair, sweetie. I LOVE hair. I will just start on it.'], {
  waiting: ['Take your time, sweetie. I will just add another ROOM.', 'Somebody up here is catching flies. Guess who. It is ME.'],
  whileCleaning: [
    { at: 0.15, text: 'That took me a WEEK! ...No, no, go on. I was not happy with the corner.' },
    { at: 0.45, text: 'He asked me to make a canopy. He did not say how MANY.' },
    { at: 0.8, text: 'There are STARS under there! He drew them! They look like POTATOES!' },
  ],
})
// --- The stage ---
export const AMPHONY = who('Ampthony', 65, ['I go to ELEVEN. He keeps me on ONE. I dream of two.', 'Hmmmmmmmmm. That is not a word. That is just how I SIT.', 'I have four plugs. I am a lot of WORK, emotionally.'], {
  loud: ['FINALLY! THIS IS WHAT I WAS MADE FOR!'],
  unplugged: ['Aww. The DRUMS went.', 'Hey! That was my BASS!', 'No! Not the GUITAR!', 'I was SO loud. Did you hear me? I was SO loud.'],
  after: ['I went to eleven today. I am going to think about that for the rest of my LIFE.'],
})
export const TOMTOM = who('Tom Tom', 140, ['Knock knock! ...That is it. That is all I DO.', 'He plays me with a feather. I have never been so OFFENDED or so relaxed.', 'Ba-dum. ...I was waiting for a joke.'])
export const MIKE_S = who('Mike Stand', 220, ['Is this ON? ...I am asking for ME.', 'He whispers into me. All I ever hear is "sorry" and "excuse me".', 'Stand by. That is my NAME and my whole PLAN.'])
export const ANGELA = who('Tri Angela', 620, ['*ting* ...Oh! That was EARLY! Do not tell him!', 'I have three sides, sweetie. And today I am showing you the NICE one.', 'He waits so BEAUTIFULLY.'])
export const FLO = who('Flo Boards', 190, ['I am a stage. I have been stamped on by PROFESSIONALS.', 'Break a leg! Not on ME, though. I just got WAXED.'], {
  whileCleaning: [
    { at: 0.15, text: 'He banged his head, and it RAINED. It came out of his HAIR!' },
    { at: 0.45, text: 'I have had rock on me. I have had metal. I have never had SHAMPOO!' },
    { at: 0.8, text: 'Encore? NO! No encore! We are CLOSED!' },
  ],
})
export const BILL_P = who('Bill Poster', 160, ['It says "BILL POSTER WILL BE PROSECUTED". That is ME! What did I DO?', 'Mop Top Doom, one night only! It was a TUESDAY. Four people came. Three were OWLS.'], {
  whileCleaning: [
    { at: 0.15, text: 'Suds! In my GLUE! I am going to come off the WALL!' },
    { at: 0.45, text: 'Careful with the drummer! He was a BROOM. We do not talk about how it ended.' },
    { at: 0.8, text: 'There he is! Behind the PLANT! With the triangle! That is our STAR!' },
  ],
})
