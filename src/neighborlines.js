// What the neighbors say when Clean runs into them in the middle of town, and what the ones behind the doors say about a parcel.
import { GERMAPHOBE } from './jobs.js'
import { CORNELIUS } from './kitchenfire.js'
import { LEMOM, SODA_POP } from './story.js'
import { SIR_PLUS } from './shoplines.js'

// The kindest bottle in town. Nothing on her has ever been dirty, and she has forgiven everything that is.
export const AUNTIE_SEPTIC = { name: 'Auntie Septic', pitch: 262, poked: ['Oh! A blessing on that little finger. It is FILTHY, dear.', 'Gently, child. I am ninety percent alcohol and ten percent love.', 'Poke away. I forgive you. I forgave you before you did it.'] }
// The biggest mop there is. He has never hurt anybody, and nobody ever waits long enough to find that out.
export const MR_SLASHER = { name: 'Mr. Slasher', pitch: 74, poked: ['...That was my belly. ...It is okay. ...Do it again?', 'Careful. My hair is a mop. I mean it. I AM a mop.', '...Everybody runs. You poke. ...You are nice.'] }

export const SPEAKERS = { germaphobe: GERMAPHOBE, cornelius: CORNELIUS, lemom: LEMOM, soda: SODA_POP, sirplus: SIR_PLUS, septic: AUNTIE_SEPTIC, slasher: MR_SLASHER }

// scenes: what they're up to. calls: from a distance. says: when he stops, with Clean's own words after a >. bye: for whoever comes back.
// snack, tip, gossip, job: what they have for him. {to}: whoever gets the parcel.
export const CHATTER = {
  germaphobe: {
    scenes: {
      bubble: {
        calls: 'WATCH OUT! I have no BRAKES! I have never had BRAKES!',
        says: ['I only wanted to get my MAIL! That was on TUESDAY!', '>Do you need help?', 'Do NOT touch the bubble! ...Which way is it leaning? Is it LEANING?!'],
        bye: 'It is fine! It is going downhill! EVERYTHING is going downhill!',
      },
      grass: {
        calls: 'Shh! Do not BREATHE on it! I just finished that one!',
        says: ['I am disinfecting the lawn. One blade at a time. This is blade FOUR.', '>How many are there?', '...I counted the ones I can SEE and then I had to lie down.'],
        bye: 'Blade FIVE is looking at me funny.',
      },
    },
    snack: ['Take this mint! It has been boiled TWICE! It has never met ANYBODY!'],
    tip: ['Advice! Wash the rag BEFORE it is grey, not after! And take this money away. Do you know where money has BEEN?!', 'Always clean from the TOP down! Dirt falls! Dirt is LAZY! Here, for listening!', 'If the vacuum coughs, it is FULL! Empty it! I sleep with mine empty! Here!'],
    gossip: ['Somebody in this town licks the lampposts. I have seen the lampposts. They look LICKED.', 'Mr. Floorunder lies on his driveway all day. On the GROUND! With his BODY!', 'I found money in my clock once! MONEY! In a CLOCK! I put it back and washed the hour.'],
    job: ['Could you take this to {to}? It is a jar of clean AIR. Do not SHAKE it! It took me all WEEK!', 'This is for {to}! It is soap for their soap! They will know what they DID!'],
  },
  cornelius: {
    scenes: {
      parasol: {
        calls: 'You there! Is it hot? Be HONEST! Is it getting HOT?!',
        says: ['It is twenty-four degrees. At twenty-five I am a SNACK.', '>That is a very small umbrella.', 'It came with a DRINK! Everything I own came with a drink!'],
        bye: 'Do not look at me! You are making me WARM!',
      },
      scarecrow: {
        calls: 'Psst! Act natural! I am WORKING!',
        says: ['I am a scarecrow. It is a FIELD job. I come from fields.', '>There is a crow on your arm.', 'That is GARY. He is my supervisor.'],
        bye: 'Gary says I am doing GREAT. Gary says you should LEAVE.',
      },
    },
    snack: ['Popcorn? It is... from a FRIEND. Do not ask which part of the friend.', 'I sneezed near the toaster. Here. It is still warm. Please never mention it.'],
    tip: ['A tip from the KITCHEN: if something is on fire, do it FIRST. Here, for the road!', 'Never stand under a lamp with butter on. That is all I will SAY. Take this!', 'Fresh breakfast, long breath! You clean better FED! Here, buy an egg!'],
    gossip: ['The Sardinis have a spare room! It is where they keep the REST of the Sardinis!', 'Ms. Germaphobe keeps something in her cookie jar. It is NOT cookies. I have CHECKED.', 'I went to school with a cornflake. FLAKED on me. Every single time.'],
    job: ['This has to go to {to}! It is a recipe! For SOUP! With NO corn in it! NONE!', 'Bring this to {to}, please! It is a photo of my family. We are on a PLATE.'],
  },
  lemom: {
    scenes: {
      lemonade: {
        calls: 'Lemonade! Fresh lemonade! Oh, it is MY one! Hello, sugar!',
        says: ['Fifty cents a cup. Nobody asks how I make it.', '>How do you make it?', 'I had a bath, sweetheart.'],
        bye: 'Drink something! Not THIS. But something!',
      },
      yoga: {
        calls: 'Do not make me laugh, sugar! I am on ONE leg!',
        says: ['This one is called the Upside-down Teabag. Breathe in...', '>Mom, everybody can see you.', '...and breathe out all the ones who are LOOKING.'],
        bye: 'Go on, my squeeze! I will be here until somebody unlocks my knee.',
      },
    },
    snack: ['You look pale. Take a mint. Do not argue. It is a mint, not a DISCUSSION.'],
    tip: ['Never clean angry, sugar. You will scrub the paint off. I did. Twice. Here, for the bus.', 'Clean rags hang in every house. Swap, do not suffer! And this is from me, not your father.', 'A tired boy cleans crooked. Sit down, breathe, THEN scrub. Here, little squeeze.'],
    gossip: ['That Smudge used to eat at our table. Two plates! Now he does not even wave.', 'Your father hides money under my lemon tree. He thinks I do not know. I am a LEMON.', 'Auntie Septic never raises her voice. She did once. It RAINED for a week.'],
    job: ['Take this to {to}, would you? It is a pie. Do not smell it. You will want to KEEP it.', 'Would you drop this off at {to}? It is a sweater. For their CHIMNEY. They look cold.'],
  },
  soda: {
    scenes: {
      mower: {
        calls: 'CANNOT HEAR YOU! I AM MOWING THE STREET!',
        says: ['Your mother said: mow the lawn. She did not say WHICH part was the lawn.', '>Dad, that is a road.', 'Not a SINGLE weed on it, son. You are welcome, town.'],
        bye: 'Two more streets and then I do the SKY.',
      },
      fishing: {
        calls: 'Shh. You will scare the socks.',
        says: ['Best fishing spot in town, this drain. Caught a left one this morning.', '>What do you do with them?', 'Throw them back. They are only BABIES, son.'],
        bye: 'Got a nibble! ...No. That was my own foot.',
      },
    },
    snack: ['Take some popcorn, son. I brought it for the fish. The fish are socks. Socks do not eat.'],
    tip: ['Fatherly advice: lift with the KNEES. I do not have any. Look at me. I am a box. Here.', 'A full bin is not a finished job. Take it to the curb, son. My father told me that. He was a bag. Here.', 'Save some of your pay and spend some of your pay. That is all of the pay. I did the math. Here.'],
    gossip: ['I once fizzed at a wedding. Nobody ate the cake. Nobody COULD.', 'The big fellow at the end of the street hums. Lullabies. LOUD ones, with drums in them.', 'Do not tell your mother: there is something in our sofa. It is money. It used to be MORE money.'],
    job: ['Do me a favor, son. This goes to {to}. It ticks. That is normal. I THINK.', 'Take this to {to}. I borrowed it in the spring. I do not remember what it DOES.'],
  },
  sirplus: {
    scenes: {
      cart: {
        calls: 'MAKE WAY! It is the TRAVELING branch! It travels by ITSELF!',
        says: ['Behold! A shop with WHEELS! One of them even goes the right way!', '>Who is watching the real shop?', '...I shall be back in five MINUTES!'],
        bye: 'Push me, good customer! Only a LITTLE! No REFUNDS on pushing!',
      },
      statue: {
        calls: '(Do not look. I am a STATUE. Statues do not have to pay for advertising.)',
        says: ['I stand here for the GLORY of commerce! And because I climbed up and there is no ladder!', '>Shall I get you one?', 'I SELL ladders! I shall not be seen BUYING one!'],
        bye: 'I am a landmark now! Tell people to turn LEFT at me!',
      },
    },
    snack: ['A free sample! Popcorn! Vintage! From a year with an EIGHT in it!'],
    tip: ['A secret of the trade: the best tool is the one you PAY for! And here is a coin, so you can START!', 'Every tool gets tired when it is dirty! Rinse it! Then come and buy ANOTHER one! Here!', 'Hot tip! I own one! It is this coin! It has been in the SUN!'],
    gossip: ['Two gentlemen came for ladders. Then they came back for a SMALLER tree.', 'The dream car whispers at night! It says "vroom"! Very quietly! I say it BACK!', 'A certain Cleaner tried to pay me with an AUTOGRAPH! I gave him a drawing of CHANGE!'],
    job: ['An express DELIVERY! To {to}! It was due in the SPRING! I did not say WHICH spring!', 'This belongs at {to}! They paid for it! They were very CLEAR about that part!'],
  },
  septic: {
    scenes: {
      cloud: {
        calls: 'Good day, child. Would you hold the string? No? That is all right too.',
        says: ['This one drifted over the chimney of the toasters. Look at the poor thing. Soot.', '>You are washing a cloud?', 'Somebody has to, dear. Where did you think RAIN came from? That is the rinse.'],
        bye: 'Behind the ears too, little cloud. Yes. I know. Nearly done.',
      },
      snail: {
        calls: 'Mind your step, child. There is a gentleman down here.',
        says: ['He came to me with a heavy heart and a filthy shell. We are doing the shell first.', '>Does he like it?', 'He started smiling on Monday, dear. He should be finished by the weekend.'],
        bye: 'Go in peace. He would wave, but we do not have all DAY.',
      },
    },
    snack: ['Take this mint, child. I said a few kind words to it. It is a very confident mint now.'],
    tip: ['Small circles, dear. Not because it is faster. Because it is KINDER. And here, for your savings.', 'Do not hate the dirt, child. It only wanted to be held. Then wipe it off. Here you are.', 'One room at a time. Nobody ever cleaned a whole house, dear. Only the next corner. Take this.'],
    gossip: ['Mr. Slasher knits, you know. I have the mittens. They have SKULLS on them. Very snug.', 'I do not gossip, dear. But if I did, it would be about the Spouts. And it would be HOT.', 'Mr. Floorunder worries himself flat. He was ROUND once. I have seen the pictures.'],
    job: ['Would you carry this to {to}, child? It is a candle. It smells of nothing. That took me years.', 'This is for {to}, dear. Bubble bath, blessed at both ends. Walk gently.'],
  },
  slasher: {
    scenes: {
      ducklings: {
        calls: 'STOP. ...Sorry. That was loud. ...Small ones are crossing.',
        says: ['There are four. ...I counted. ...Then I counted again, because they are nice.', '>Do they always walk back again?', '...They forgot why they crossed. ...Me too, sometimes.'],
        bye: '...One of them looked at me today. ...It was a good look.',
      },
      knitting: {
        calls: 'Do not RUN. ...People run. ...It is only knitting.',
        says: ['It is a scarf for the tree. ...It gets windy up there.', '>It is a very long scarf.', '...It is a very long TREE. ...Also I do not know how to stop.'],
        bye: '...Knit one. ...Purl two. ...Headbang three.',
      },
    },
    snack: ['...I had this in my beard. ...It is wrapped. ...I promise it is wrapped.'],
    tip: ['...Loud music. Quiet hands. ...That is how you clean glass. ...Here.', '...If it does not come off, do not get mad. Get WET. ...Then it comes off. ...Here.', '...Be nice to your knees. ...They are the first thing in the puddle. ...Take this.'],
    gossip: ['...They say something is buried in my yard. ...They are right. ...It is a SURPRISE.', '...Cleaner came to my door once. ...I said hello. ...He is a very fast runner.', '...I had a band. ...We were called Mop Top Doom. ...We broke up over a broom.'],
    job: ['...Can you bring this to {to}? ...They hide when I ring. ...It is cookies. ...With little bats on.', '...This is for {to}. ...It is a sweater. ...Tell them it is not from a monster.'],
  },
}

// When a parcel arrives. They put the money through the mail slot, because opening the door is a whole thing.
export const PARCELS = {
  teapot: 'For US? Push it through the SPOUT! Ooh, it fits! Here is something for you!',
  carton: 'Is it cold? Leave it in the SHADE! Here, for your trouble! It is only a LITTLE sticky!',
  boot: 'KIDS! It is a PARCEL! NOT the box! Do not eat the BOX! ...Here you go. Run.',
  jar: 'Oh, good! ...I cannot open it. I cannot open ANYTHING. Keep the change!',
  toaster: 'It arrived in under TWO MINUTES? We are IMPRESSED! *ding* Here!',
  cheese: 'Darling! Leave it with the mouse. He signs for me. This is for you.',
  roll: 'A parcel! We will TEAR into it! Along the LINE! Here, dear!',
  soap: 'Slide it under the door! Everything slides, here! WHOOPS! There goes your money! Catch!',
  book: 'Do not tell me what is in it! ...Oh, it says so on the side. RUINED. Here, for the walk.',
  mug: 'Mmh. Parcel. Fine. Good. ...That was the nicest I get before noon. Here.',
  tin: 'Pass it along! Pass it ALONG! ...It is at the back now! We will NEVER see it again! Here!',
}
