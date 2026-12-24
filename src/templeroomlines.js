// What everybody says behind the four doors of the temple. Plain data, no rules.

const who = (name, pitch, poked, more = {}) => ({ name, pitch, poked, ...more })

// --- The garden ---
export const SANDRA = who('Sandra Dune', 205, ['I am sand. I am CALM. Please do not SNEEZE.', 'Every line in me took her an hour. Somebody did a CARTWHEEL.', 'I used to be a beach. It was too LOUD.'], {
  whileCleaning: [
    { at: 0.04, text: 'Leaves. All over my LINES. I am breathing THROUGH it.' },
    { at: 0.35, text: 'Somebody walked across me in SANDALS. Sand in sandals is LITTERING.' },
    { at: 0.7, text: 'Oh, I can feel my curves. I HAVE curves!' },
    { at: 1, text: 'Smooth. Nobody MOVE. Nobody even LOOK at me too hard.' },
  ],
  waiting: ['I am a garden. I am not a NOTEBOOK.', 'There is a leaf on me. There are ninety leaves on me. I am not COUNTING.'],
  wiped: ['A rag, on SAND? You will be here until you are a FOSSIL, dear.'], sprayed: ['And now I am a CASTLE. Thank you SO much.'], vacuumed: ['Only the leaves! Only the LEAVES! That was my ELBOW!'], dusted: ['Oh. OH. That is almost a RAKE.'], washed: ['TIDE! The TIDE is in!'], thrown: ['And there goes a CRATER.'],
})
export const WALTER = who('Walter Wall', 118, ['I go from corner to corner. Walter Wall.', 'It is not moss. It is a BEARD.', 'I hold back the whole town. It is mostly a goose.'], {
  whileCleaning: [
    { at: 0.05, text: 'Careful! I have been growing that since the INVENTION of rain!' },
    { at: 0.35, text: 'A little off the sides. And the front. And the BACK. I do not have a back.' },
    { at: 0.7, text: 'Is that my CHIN? I have a chin! It is BRICK!' },
    { at: 1, text: 'I look forty years YOUNGER. I look like a FENCE!' },
  ],
  waiting: ['A snail moved into my mustache. We SHARE it.', 'I have not seen my own chin since the last goose.'],
  wiped: ['That tickles. It does not HELP, but it tickles.'], sprayed: ['Is that beard oil?'], vacuumed: ['Do not PULL on it! It is ATTACHED!'], dusted: ['A little feather boa! With THIS beard?'], washed: ['Ahhh! A SHAVE! With a FIRE hose!'], thrown: ['Right in the bricks.'],
})
export const STONY = who('Stony Baloney', 96, ['Do NOT breathe near me.', 'Five stones. One balance. NO sudden news.', 'I am very relaxed. I am ONE goose away from being gravel.', 'She stacked me in a day. I have been terrified for eleven YEARS.'], {
  wiped: ['STOP! ...You are going to wipe out my MIDDLE!'], sprayed: ['SLIPPERY! WHY would you make me SLIPPERY?!'], vacuumed: ['Not the little one on TOP! He is all we HAVE up there!'], dusted: ['Hoo... hoo... if I laugh, I am a PATH.'], washed: ['AAAH! ...We are still up. How are we still UP?'], thrown: ['You THREW something? At a PILE?!'],
})
export const ROY = who('Coy Roy', 520, ['Oh! You LOOKED at me. ...Do it again.', 'I am a koi. I am very shy. I have been practicing all WEEK to say this.', 'Do not tell anybody I said "blub". It was PRIVATE.', '...Hi. ...Bye.'], {
  wiped: ['You want to dry me OFF? ...We hardly KNOW each other.'], sprayed: ['Bubbles? For ME? You should not have.'], vacuumed: ['EEP!'], dusted: ['Hihihi. ...I mean. Blub.'], washed: ['More WATER? How did you KNOW?'], thrown: ['Is this a GIFT?'],
})
export const RAKELLA = who('Rake-ella', 262, ['I draw one line, all day, and it is PERFECT.', 'Step on me and I hit you in the face. That is not anger. That is PHYSICS.', 'Once upon a time I was in a shed. Then the clock struck CLEAN.'], {
  wiped: ['Between the teeth, please.'], sprayed: ['I RUST, you know.'], vacuumed: ['We are COLLEAGUES! Let go!'], dusted: ['Now THAT is a soft rake.'], washed: ['Rinse. And SPIT.'], thrown: ['Missed. I never do.'],
})

// --- The bath house ---
export const GLASSANDRA = who('Glass-andra', 300, ['I see the FUTURE! It is... foggy.', 'I see a tall, yellow stranger. No. WAIT. That is you. That is just how mirrors WORK.', 'Tomorrow it will rain. Or not. I am never wrong.'], {
  whileCleaning: [
    { at: 0.05, text: 'I see... I see... a RAG! It is getting CLOSER!' },
    { at: 0.35, text: 'It is clearing! I see a treasure! It is... no. It is a TOWEL.' },
    { at: 0.7, text: 'You will meet somebody loud with a CAPE. Oh, that is not good. Keep WIPING.' },
    { at: 1, text: 'I can see EVERYTHING! Buy a HAT, child. I can not say why.' },
  ],
  waiting: ['I see... steam. A great deal of steam. For the NINTH year.', 'Somebody writes his fortune on me every day. It is always SPELLED wrong.'],
  wiped: ['I KNEW you would do that!'], sprayed: ['I predict... suds.'], stuck: ['That is soap scum, child. I see a SPRAY in your future.'], vacuumed: ['You will regret that. I have SEEN it.'], dusted: ['I foresee a SNEEZE.'], washed: ['A great WAVE! I warned them ALL!'], thrown: ['I saw that coming. And I still did not DUCK.'],
})
export const TILDA = who('Tilda Floor', 245, ['Wash everything, dear. Tilda Floor.', 'Somebody dropped a bath bomb. It went OFF.', 'I am all tile. Between the tiles, I am all REGRET.'], {
  whileCleaning: [
    { at: 0.05, text: 'It said "relaxing" on the box. I have not relaxed since the BANG.' },
    { at: 0.35, text: 'I am still FIZZING. Do you hear that? That is ME.' },
    { at: 0.7, text: 'Get in between! That is where the lavender is HIDING!' },
    { at: 1, text: 'Clean, wet, and a LITTLE bit scented. That is all I ever wanted to be.' },
  ],
  waiting: ['I am pink. I was not BORN pink.', 'Mind your step. I am slippery, and I ENJOY it.'],
  wiped: ['One rag? For ALL of me? That is adorable.'], sprayed: ['It FIZZES BACK! Watch out!'], vacuumed: ['It is STICKY, dear. You will lose that vacuum.'], dusted: ['You are just making it into a PATTERN.'], washed: ['YES! PRESSURE! THAT is a spa!'], thrown: ['Ooh. It SLID.'],
})
export const TUBBY = who('Tubby Continued', 128, ['Once, a long time ago, a man climbed into me, and he said...', 'The secret of the temple? It is very simple. All you have to do is...', 'And THAT is how I lost my plug! But the best part was when...', 'I have only one weakness, and it is...'], {
  wiped: ['Ahh. That reminds me of the time when...'], sprayed: ['Bubbles! They always make me think of...'], vacuumed: ['Whatever you do, do NOT pull my...'], dusted: ['Hahaha! That is almost as funny as the one about the...'], washed: ['Fill me up! All the way to the...'], thrown: ['Somebody left something in me once. It was a...'],
})

// --- The kitchen ---
export const JASMINE = who('Jas-mine', 330, ['One cup of rice. TWO cups of water. ONE hiccup.', 'I am a pot. I have a lid. I LIKE my lid. I miss it every time she hics.', 'Do not lift it. I am STEAMING.'], {
  whileCleaning: [
    { at: 0.04, text: 'That was DINNER. It was dinner for ELEVEN.' },
    { at: 0.35, text: 'I had it all in ONE place! It was going so WELL!' },
    { at: 0.7, text: 'There is some behind the leg of the table. He KNOWS he is there.' },
    { at: 1, text: 'Every grain! I counted them IN and I counted them OUT!' },
  ],
  waiting: ['It went UP. And then it came down on EVERYTHING.', 'It looks like a wedding in here. Nobody even PROPOSED.'],
  wiped: ['Careful. I am on the BOIL.'], sprayed: ['That is not a SEASONING!'], vacuumed: ['Only what is on the FLOOR! The rest is still COOKING!'], dusted: ['Feathers? In the RICE?'], washed: ['TWO cups! I said TWO cups of water!'], thrown: ['Is that an INGREDIENT?'],
})
export const EARL = who('Earl Drips', 134, ['I am a tea. I am running down a WALL. One keeps one\'s dignity.', 'She hicced. I flew. It was rather a good FLIGHT, actually.', 'Do say it was milk FIRST.'], {
  whileCleaning: [
    { at: 0.05, text: 'I say. One was about to be DRUNK.' },
    { at: 0.35, text: 'Do mind the drips. They are the YOUNGER side of the family.' },
    { at: 0.7, text: 'Wrung out. Into a BUCKET. My mother was a DARJEELING.' },
    { at: 1, text: 'Farewell. It has been a very nice wall. Terribly WHITE.' },
  ],
  waiting: ['I have been a stain for hours. One gets used to the VIEW.', 'Technically, I am now ART.'],
  wiped: ['Do you MIND? I am STEEPING.'], sprayed: ['SOAP? In EARL? You BRUTE.'], stuck: ['The honey is holding on, I am afraid. SPRAY it, there is a good chap.'], vacuumed: ['One does not vacuum a LIQUID. One was at SCHOOL with people like you.'], dusted: ['Ha. HA. ...I beg your pardon.'], washed: ['A trifle WEAK, now.'], thrown: ['A biscuit? ...No. PITY.'],
})
export const SPOONERELLA = who('Spoonerella', 410, ['I am a hilver spoon! A SILVER spoon! I am a spery vecial VERY SPECIAL spoon!', 'Do the wish dashing! The DISH WASHING!', 'She has the hiccy pups! She has a bad HIC of the case-ups!', 'I am rule number FOUR! Do not spick the loon! LICK the SPOON!'], {
  wiped: ['Ooh, she nines! I mean, SHINES! NICE!'], sprayed: ['It is saining roap!'], vacuumed: ['Hut me GO! LET! LET me go!'], dusted: ['Hat tickles! THAT! Tat hickles!'], washed: ['A shold cower!'], thrown: ['Food matching! I mean, GOOD CATCHING!'],
})

// --- The bell tower ---
export const ISABELL = who('Isabell', 122, ['People ask what I am. Isabell.', 'BONG. Sorry. That was a SIGH.', 'I am a big girl with one long thought. It goes from side to SIDE.'], {
  whileCleaning: [
    { at: 0.04, text: 'Is somebody up there? I can feel it in my ROPE.' },
    { at: 0.35, text: 'I have not swung in YEARS. I was afraid of the drapes. They are COBWEBS.' },
    { at: 0.7, text: 'I can feel a draft! A real one! On my YOKE!' },
    { at: 1, text: 'I have so much ROOM! BONG! Oh, I am going to be UNBEARABLE!' },
  ],
  waiting: ['Bats. They hang about. That is ALL they do.', 'It is six o\'clock. It has been six o\'clock since MARCH.'],
  rung: ['BONNNNG! It is... LUNCH! Somewhere!', 'BONNNNG! That one was for ME!', 'BONNNNG! Did you FEEL that? That was my whole PERSONALITY!'],
  wiped: ['Round and round. Ooh. I am going to HUM.'], sprayed: ['A bell in the rain. It is a very good SONG, actually.'], vacuumed: ['You can not take my BONG!'], dusted: ['Hihi-BONG! Do not DO that!'], washed: ['BONNNG! With WATER!'], thrown: ['BING! ...That was a very small opinion.'],
})
export const BATRICK = who('Batrick', 560, ['Shh! The movie is ON!', 'We only watch the ones with a TWIST. We are already upside down.', 'We dropped our popcorn. We drop it EVERY time. We never find out WHY.', 'Is it night? Do NOT turn on the sun.'], {
  whileCleaning: [
    { at: 0.04, text: 'Hey! We were going to EAT that! Eventually! From UP here!' },
    { at: 0.35, text: 'Every single time. You open the bag, and it all falls UP.' },
    { at: 0.7, text: 'You missed one. By the wall. Can you THROW it?' },
    { at: 1, text: 'Wow. There is a FLOOR down there. We thought it was a CEILING.' },
  ],
  waiting: ['It is not a mess. It is a FLOOR SNACK.', 'Down in front! I mean, UP in front!'],
  webs: ['Do not dust the BALCONY! It is the best row in the HOUSE!', 'That is not a cobweb. That is a RESERVED seat.'],
})
export const TOWER_FOLKS = [
  who('Cloud Ten', 470, ['Everybody knows my little brother. NOBODY knows me.', 'I am one BETTER.'], { stood: ['On me? You are standing on ME? Not on NINE?', 'I am going to tell Nine about this. He will rain for a WEEK.'] }),
  who('Cloud Eleven', 505, ['I am one LOUDER.', 'Nine is for beginners.'], { stood: ['Up here nobody says "soft". We say FIRM.', 'Hold on. I go one HIGHER.'] }),
  who('Cloud Twelve', 540, ['I am NOON. At midnight it gets CONFUSING.', 'The top of the pile. The cream of the PUFF.'], { stood: ['A dozen! You collected the DOZEN!', 'There is nobody above me. I LOOKED. There were only bats.'] }),
]

// --- The doors ---
export const ADOORA = who('A-Doora', 250, ['I adore a guest. It is right there in the NAME.', 'Outside is inside, on the other side of me. Think about THAT.'])
export const THEODOOR = who('Theo Door', 120, ['Slippers off. Robe on. Whistle first.', 'It is steamy behind me. I am all WARPED.'])
export const MATADOOR = who('Matador', 170, ['Ole! ...You are supposed to CHARGE at me.', 'I swing. They miss. I am UNDEFEATED.'])
export const SALVADOOR = who('Salva Door', 200, ['I melt a little in the summer.', 'Up there: bats. Down here: ART.'])
