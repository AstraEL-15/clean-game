// Ms. Germaphobe's house: where every room, door and piece of furniture is, and what they all say. Plain data, no rules.
import { createHouse } from './house.js'
import { opens } from './sofa.js'

// Her living room, in meters. The rest of the house is built onto it.
export const LIVING_ROOM = {
  bounds: { minX: -3, maxX: 3, minZ: -2.7, maxZ: 2.7, height: 2.9 },
  basket: { x: 2.55, z: 0.35, radius: 0.26, rim: 0.6, swallows: true }, // Dustin Bin
  table: { x: -1, z: -1, top: 0.5 },
  rug: { x: -0.35, z: 0.85 },
  bubble: { x: 1.72, y: 0.76, z: -1.5, yaw: -0.34 },
  vaultaire: { z: -0.9 }, // with his back to the west wall
  solids: [
    { minX: -2.1, maxX: 0.1, minZ: -2.7, maxZ: -1.8, top: 0.48 }, // Sofia
    { minX: -2.1, maxX: 0.1, minZ: -2.7, maxZ: -2.4, top: 1.02 }, // and her back
    { minX: -1.65, maxX: -0.35, minZ: -1.35, maxZ: -0.65, top: 0.5 }, // Tabletha
    { minX: -3, maxX: -2.32, minZ: -0.52, maxZ: 0.12, top: 1.1 }, // Pump-ernickel
    { minX: -3, maxX: -2.42, minZ: 1.1, maxZ: 1.86, top: 0.56 }, // the shoe jail
    { minX: -3, maxX: -2.44, minZ: -1.22, maxZ: -0.52, top: 0.94 }, // Vaultaire
    { minX: 2.36, maxX: 3, minZ: 2, maxZ: 2.7, top: 0.42 }, // Planthony
  ],
}

export const HALLWAY = {
  minX: -3, maxX: 3, minZ: 2.9, maxZ: 5.1,
  arch: { x: 2.08, wide: 0.24 },
  clock: { x: -0.4, z: 4.88 },
  rack: { x: -0.95, z: 3.18 },
  stairs: { from: 2.97, to: 3.95 }, // where they start, along z
}
export const KITCHEN = {
  minX: -1, maxX: 3, minZ: 5.3, maxZ: 9.7,
  counter: 0.92,
  fridge: { x: -0.5, z: 9.34 },
  stove: { x: 0.62, z: 9.36 },
  sink: { x: 2.66, z: 7.5 },
  toaster: { x: 1.75, z: 9.4 },
  jar: { x: 2.72, z: 8.72 },
  table: { x: -0.32, z: 7.35, radius: 0.5, top: 0.74 },
}
export const LAUNDRY = {
  minX: -4.6, maxX: -1.2, minZ: 5.3, maxZ: 8.5,
  washer: { x: -3.92, z: 8.14 },
  dryer: { x: -3.08, z: 8.14 },
  board: { x: -4.3, z: 6.42 },
  line: { z: 7.05, y: 2.12 },
  suit: { x: -1.42, z: 7.5 },
  drain: { x: -2.45, z: 6.75 },
}


// Upstairs is on top of the living room, the hallway and the kitchen.
export const UPSTAIRS = 3.1
const HALFWAY = UPSTAIRS / 2
const [WEST, EAST, TURN] = [-6.6, -3.2, -5.44]
// Up along one wall, turn around, and up along the other.
export const STAIRWELL = {
  minX: WEST, maxX: EAST, minZ: 2.9, maxZ: 5.1, tall: 6,
  flights: [
    { minX: TURN, maxX: EAST, minZ: 2.9, maxZ: 3.96, low: 0, high: HALFWAY, rises: '-x', steps: 8 },
    { minX: WEST, maxX: TURN, minZ: 2.9, maxZ: 5.1, low: HALFWAY, high: HALFWAY },
    { minX: TURN, maxX: EAST, minZ: 4.04, maxZ: 5.1, low: HALFWAY, high: UPSTAIRS, rises: '+x', steps: 8 },
  ],
  railing: { minX: TURN, maxX: EAST, minZ: 3.96, maxZ: 4.04, top: 4 },
}
export const LANDING = { minX: -3, maxX: 3, minZ: 2.9, maxZ: 5.1, floor: UPSTAIRS, table: { x: 2.72, z: 4 } }
export const BEDROOM = {
  minX: -3, maxX: 3, minZ: -2.7, maxZ: 2.7, floor: UPSTAIRS,
  bed: { x: 0, z: -1.6 },
  nightstand: { x: 1.4, z: -2.42 },
  wardrobe: { x: -2.7, z: -1.1 },
  mirror: { x: 2.72, z: -0.2 },
}
export const BATHROOM = {
  minX: -1, maxX: 3, minZ: 5.3, maxZ: 9.7, floor: UPSTAIRS,
  tub: { x: 2.35, z: 8.45 },
  toilet: { x: 0.5, z: 9.32 },
  sinks: { x: -0.73, z: 7.6 },
}

// Sofia wants to see the pool, and the next day she wants to go home. Her two ends, and how close is close enough.
const trip = (x, z, radius) => ({ x, z, radius, lies: { a: [x - 0.95, z], b: [x + 0.95, z] } })
const HOME = trip(-1, -2.24, 1.9)
const AT_THE_POOL = trip(-11.2, 0.2, 2.4)

export const GARAGE = {
  minX: -1, maxX: 3, minZ: -7.3, maxZ: -2.9,
  car: { x: 0.85, z: -5.1 },
  shelf: { x: 0.2, z: -7.1 },
}
// The front is on the right, where the street is.
export const OUTSIDE = {
  minX: -16, maxX: 13, minZ: -12, maxZ: 14,
  gate: { x: 12.9, z: 4 },
  path: { z: 4, wide: 1.3 },
  drive: { z: -5.1, wide: 3 },
  pool: { x: -11.2, z: 3, wide: 4.6, deep: 3.2, water: 0.42 },
  lounger: { x: -11, z: 6.5 },
  mailbox: { x: 12.2, z: 5.3 },
  dumpster: { x: 12.35, z: 2.3 }, // at the curb
  gnome: { x: 6.3, z: 6.2 },
  trees: [{ x: 8.2, z: -9.4 }, { x: 9, z: 10.8 }, { x: -12.8, z: -7.8 }, { x: -8, z: 11.4 }, { x: 7.4, z: -0.4 }],
}

const around = ({ x, z }, wide, deep, top) => ({ minX: x - wide / 2, maxX: x + wide / 2, minZ: z - deep / 2, maxZ: z + deep / 2, top })

export const HER_HOUSE = createHouse({
  height: LIVING_ROOM.bounds.height,
  basket: LIVING_ROOM.basket,
  rooms: { living: LIVING_ROOM.bounds, hallway: HALLWAY, kitchen: KITCHEN, laundry: LAUNDRY, stairwell: STAIRWELL, landing: LANDING, bedroom: BEDROOM, bathroom: BATHROOM, garage: GARAGE },
  outside: OUTSIDE,
  doors: [
    { id: 'Doris', between: ['living', 'hallway'], at: 0.9, width: 1, height: 2.1 },
    { id: 'Isadora', between: ['hallway', 'kitchen'], at: 1.25, width: 1, height: 2.1 },
    { id: 'Dorian', between: ['hallway', 'laundry'], at: -2.05, width: 1, height: 2.1 },
    { id: 'stairs', between: ['hallway', 'stairwell'], at: 3.46, width: 0.98, height: 2.5, arch: true },
    { id: 'top', between: ['stairwell', 'landing'], at: 4.57, width: 0.98, height: 2.3, arch: true },
    { id: 'Snoreen', between: ['landing', 'bedroom'], at: -0.6, width: 1, height: 2.1 },
    { id: 'Lucinda', between: ['landing', 'bathroom'], at: 0.5, width: 1, height: 2.1 },
    { id: 'Knox', between: ['hallway', 'outside'], side: 'east', at: 4, width: 1, height: 2.1 },
    { id: 'Rolanda', between: ['garage', 'outside'], side: 'east', at: -5.1, width: 2.7, height: 2.2, rolls: true },
  ],
  solids: [
    ...LIVING_ROOM.solids,
    { minX: 1.96, maxX: 2.2, minZ: 2.9, maxZ: 3.12, top: 9 }, // Misty's two legs
    { minX: 1.96, maxX: 2.2, minZ: 4.88, maxZ: 5.1, top: 9 },
    { minX: 1.96, maxX: 2.2, minZ: 3.12, maxZ: 4.88, top: 9, bottom: 2.12 }, // and her middle
    around(HALLWAY.clock, 0.56, 0.44, 2),
    around(HALLWAY.rack, 0.44, 0.44, 1.75),
    around(KITCHEN.fridge, 0.86, 0.72, 1.95),
    around(KITCHEN.stove, 0.76, 0.68, 0.94),
    { minX: 1.05, maxX: 3, minZ: 9.05, maxZ: 9.7, top: 0.92 }, // the counter along the back
    { minX: 2.35, maxX: 3, minZ: 6.7, maxZ: 9.05, top: 0.92 }, // and under the window
    around(KITCHEN.table, 0.96, 0.96, 0.74),
    around(LAUNDRY.washer, 0.8, 0.72, 0.98),
    around(LAUNDRY.dryer, 0.8, 0.72, 0.98),
    around(LAUNDRY.board, 0.42, 1.3, 0.9),
    around(LAUNDRY.suit, 0.44, 0.56, 1.8),
    STAIRWELL.railing,
    ...[
      around(LANDING.table, 0.5, 1.1, 0.8),
      around(BEDROOM.bed, 1.9, 2.2, 0.62),
      around(BEDROOM.nightstand, 0.5, 0.5, 0.56),
      around(BEDROOM.wardrobe, 0.6, 1.7, 2.1),
      around(BEDROOM.mirror, 0.5, 1.3, 0.78),
      around(BATHROOM.tub, 1.3, 2.5, 0.62),
      around(BATHROOM.toilet, 0.56, 0.72, 0.8),
      around(BATHROOM.sinks, 0.52, 2.2, 0.88),
    ].map((it) => ({ ...it, bottom: UPSTAIRS, top: UPSTAIRS + it.top })),
    around(GARAGE.car, 2.7, 1.6, 1.35),
    around(GARAGE.shelf, 2, 0.4, 1.9),
    { ...around(OUTSIDE.pool, OUTSIDE.pool.wide, OUTSIDE.pool.deep, OUTSIDE.pool.water), water: true },
    around(OUTSIDE.lounger, 1.8, 0.7, 0.4),
    around(OUTSIDE.mailbox, 0.3, 0.3, 1.15),
    around(OUTSIDE.gnome, 0.4, 0.4, 0.75),
    around(OUTSIDE.dumpster, 0.95, 1.5, 1.15),
    ...OUTSIDE.trees.map((tree) => around(tree, 0.5, 0.5, 2.2)),
  ],
  // Where money is hidden, by the names it's saved under: [x, y, z].
  nooks: {
    'under Sofia': [-0.57, 0.46, -2.1],
    'behind Grandpa': [-1, 1.98, -2.65],
    'in Planthony': [2.68, 0.36, 2.36],
    'in the clock': [-0.4, 0.62, 4.68],
    'in the cookie jar': [2.72, 1.12, 8.72],
    'in the lint': [-3.08, 0.2, 7.76],
  },
})

export const SOFIAS_TRIP = { lies: HOME.lies, pays: 20, goals: { pool: AT_THE_POOL, home: HOME }, open: opens(HER_HOUSE) }

// --- The doors. They open by themselves, so nobody has to touch a knob. ---

export const DORIS = {
  name: 'Doris',
  pitch: 265,
  poked: ['Knock knock! ...No, wait. That is YOUR line.', "I open by myself. She trained me with treats. I don't know what the treats were.", "I'm a people door. She's not a people."],
  wiped: ['Lower. Lower. Hinge. HINGE! Aaah.'],
  sprayed: ['Hey! I have a WAX appointment on Thursday!'],
  vacuumed: ['Hold the DOOR! No! LET GO of the door!'],
  thrown: ['Mail goes in the FRONT door!'],
}
export const ISADORA = {
  name: 'Isadora',
  pitch: 345,
  poked: ['Yes! I IS a door-a! Everybody laughs. Go on. Laugh.', 'Behind me: the kitchen. Nobody has ever cooked in it. It has BOUNDARIES.', 'I swing both ways. Most doors in this house do. We talked about it.'],
  wiped: ['Ooh, you found my good side. I have two.'],
  sprayed: ['Now I smell like a LEMON. Do you know what that does to a door? Nothing. But still.'],
  vacuumed: ['That is not how you get through a door!'],
  thrown: ['I would have OPENED for that!'],
}
export const DORIAN = {
  name: 'Dorian',
  pitch: 135,
  poked: ['I never get a day older. The other doors do it for me.', "I'm a little unhinged. Ha. Laundry room humor.", 'Mind the gloves in there. They are very... friendly.'],
  wiped: ['Mmm. With the grain. WITH the grain.'],
  sprayed: ['Moisture! In a DOOR! I will swell! I will stick! I will be a WALL!'],
  vacuumed: ['Unhand my keyhole.'],
  thrown: ['Is that a knock? That was a very soft knock.'],
}

// --- The hallway ---

export const KNOX = {
  name: 'Knox',
  pitch: 110,
  poked: ["Who's there? ...No, I mean it. Nobody EVER says who.", 'Five locks. Four of them are painted on. Do not tell her.', 'I open by myself, and I STILL say do not touch. It is the principle.'],
  wiped: ['Not the peephole! ...Okay. The peephole.'],
  sprayed: ["I'm the front door. I've seen RAIN. Is that all you've got?"],
  vacuumed: ['Is that thing registered?'],
  thrown: ['No soliciting.'],
}
export const MISTY = {
  name: 'Misty',
  pitch: 405,
  passed: [
    'Hold still! Arms up! Think CLEAN thoughts!',
    'Pshhh! Now you smell like a dentist!',
    'And again! You were gone for a WHOLE SECOND!',
    'Scanning! You contain... one boy. Pshhh!',
    'I could do this all day. I DO do this all day.',
  ],
  poked: ['No touching the MACHINE! ...Pshhh. Now it is fine.', 'I was a car wash once. Small cars. Tiny trunks.', "It's just water. Do NOT tell her it's just water."],
  wiped: ['You are wiping ME? Who sprays the sprayer?! Finally!'],
  sprayed: ['OH, so it is a DUEL!'],
  vacuumed: ['Hey! That was my BREATH!'],
  thrown: ['Unidentified paper! PSHHH!'],
}
export const CLOCK = {
  name: 'Grandfather Clock',
  pitch: 95,
  poked: ["I'm nobody's grandfather. I'm not even MARRIED.", 'It is ten past... wash your hands.', "She set me to 'spotless'. That's not a TIME."],
  found: ['My savings! Well. They do say time is money.'],
  wiped: ['Ah. Wiping my face. Like mother used to. She was a sundial.'],
  sprayed: ['Now I am a WATER clock. That is a step BACK, young man.'],
  vacuumed: ['You cannot turn back time with THAT.'],
  thrown: ['Time flies. Apparently so do you.'],
}
export const RACKEL = {
  name: 'Rackel',
  pitch: 310,
  poked: ['I hold everything together. Mostly raincoats.', "That coat went OUTSIDE once. It doesn't like to talk about it.", 'Hang in there! ...That was for you. I say it to coats.'],
  wiped: ['Watch the hat! The hat is VINTAGE!'],
  sprayed: ["Good thing I'm wearing a RAINCOAT!"],
  vacuumed: ['My SLEEVE! He has my SLEEVE!'],
  thrown: ['I can hang that up for you. I can hang ANYTHING up for you.'],
}
export const STAIRLENE = {
  name: 'Stairlene',
  pitch: 225,
  poked: ["I'm finally DRY! It took since MARCH! Come up, come up!", 'I only go UP. For down, you want my sister.', 'Step four is ticklish. Tell nobody. ...You are going to step on it now.'],
  wiped: ['Now the next one! And the next one! There are only sixteen!'],
  sprayed: ['NO! I JUST dried! Do you know how long March WAS?'],
  vacuumed: ['Get the edges! Nobody EVER gets the edges!'],
  thrown: ['It went up a step! All by itself! I am so proud.'],
}
export const FLIGHTNEY = {
  name: 'Flightney',
  pitch: 185,
  poked: ['I only go DOWN. For up, you want my sister. ...You came UP me? We tell no one.', "Stairlene gets all the carpet compliments. It's the SAME carpet.", "Everything goes downhill with me. That's not sad. That's my job."],
  wiped: ['Ooh. Lower. No, LOWER. I said I only go down.'],
  sprayed: ['Slippery! Now I go down FAST!'],
  vacuumed: ['That dust was holding me together!'],
  thrown: ['And down it goes! Textbook!'],
}

// --- The kitchen ---

export const FRIDGET = {
  name: 'Fridget',
  pitch: 235,
  poked: ['BRRR! Close the door! I am not DRESSED!', "Everything in me is in a bag. The bags are in a bag. I'm basically a suitcase.", 'The light DOES go out. I checked. It is very dark. Please do not close me.'],
  wiped: ['Your hands are so WARM! Marry me!'],
  sprayed: ['That is going to be FROST by Tuesday.'],
  vacuumed: ['The ice maker! Not the ICE MAKER!'],
  thrown: ['Is that food? I will put it in a bag.'],
}
export const BURNADETTE = {
  name: 'Burnadette',
  pitch: 185,
  poked: ["Nine years. Not ONE pancake. I'm a cold woman in a hot job.", 'One day. One day she will turn me on, and it will be DINNER THEATER.', 'She stores hand soap in my oven. At 350 degrees. It is off. I just like the number.'],
  wiped: ['Do the burners. They have never burned. Say hello to them.'],
  sprayed: ["Sizzle! ...I did that with my mouth. That's how lonely it is."],
  vacuumed: ['Take the smoke! There IS no smoke! There could BE smoke!'],
  thrown: ['Paper? Near a STOVE? I like you. You have IDEAS.'],
}
export const SINCLAIR = {
  name: 'Sinclair',
  pitch: 155,
  poked: ['Everybody brings everything BUT me. I am RIGHT HERE.', 'Hot. Cold. Those are my two moods.', 'I would love to wash your rag. I am strictly a PLATES guy. Union rules.'],
  wiped: ['A rag in the sink. How... rustic.'],
  sprayed: ['Water? In a SINK? Groundbreaking.'],
  vacuumed: ['The PLUG! Who touched the PLUG!'],
  thrown: ['That WILL clog. I am telling you now. As a friend.'],
}
export const CRUMBELINA = {
  name: 'Crumbelina',
  pitch: 385,
  poked: ['POP! ...Nobody ever puts bread in. I do it for the CARDIO.', 'POP! Did I scare you? I scared ME!', "I'm very warm once you get to know me. Setting four. Don't go to six."],
  wiped: ['You are getting CLEANER crumbs on me than I had!'],
  sprayed: ['I am ELECTRIC! That is not a compliment! It is a WARNING!'],
  vacuumed: ['MY CRUMB! That was my ONLY CRUMB! His name was Crumbert!'],
  thrown: ["That's not bread. I'd still toast it."],
}
export const JAROLD = {
  name: 'Jarold',
  pitch: 290,
  poked: ["There's nothing in me. Read the label. READ THE LABEL.", 'Cookies? What cookies? She does not EAT cookies. Cookies have CRUMBS.', 'Why would a jar say NOT MONEY if there was money in it? Think about it. No. Stop thinking about it.'],
  found: ['...The label was a lie. I have been living a LIE. I feel so much lighter.'],
  wiped: ['Careful with the label! It is legally binding!'],
  sprayed: ['Is this an interrogation?! I know NOTHING!'],
  vacuumed: ['Get that away from my LID!'],
  thrown: ['You missed. Not that there is anything to hit. IN here. Which there is not.'],
}
export const QUARANTINE = {
  name: 'The Bananos',
  pitch: 470,
  poked: ["We're in QUARANTINE! It's been forty MINUTES!", 'Tell our bunch we LOVE them!', 'Do NOT lift the dome! ...Unless you want to. Do you want to?'],
  wiped: ['Ooh! We can see the KITCHEN! It is so BIG!'],
  sprayed: ['RAIN! We are SAVED! ...It is on the OUTSIDE!'],
  vacuumed: ['He wants our PEELS!'],
  thrown: ['INCOMING! ...Bless the dome.'],
}

// --- The laundry room ---

export const RINSEWORTH = {
  name: 'Lord Rinseworth',
  pitch: 125,
  poked: ['I say! One does not simply PRESS a lord!', 'She washes the soap in me. Then she washes me. With the soap.', 'I gave my wife TWO socks. Two! Ask her how many came back.'],
  ragCleaned: ['A RAG? In MY drum? ...Very well. Commoners must also be clean.', 'I shall use the GOOD bubbles. Do not get used to it.', 'Swirl. Rinse. Repeat. That is called BREEDING.'],
  wiped: ['Ah. A servant. Splendid. Do the porthole.'],
  sprayed: ['How dare you make me wet on the OUTSIDE!'],
  vacuumed: ['Release my hose, you scoundrel!'],
  thrown: ['Paper in the wash? What are we, SAVAGES?'],
}
export const TUMBELINA = {
  name: 'Tumbelina',
  pitch: 295,
  poked: ['WHEEE! Again! AGAIN! ...Is the room still moving?', 'He gives me two socks, I give back one. That is what marriage IS.', "Don't look in my lint trap. A lady has her SECRETS."],
  found: ['My lint money! I was saving up for a WINDOW!'],
  wiped: ['Ooh! That gives me static!'],
  sprayed: ['I spend my WHOLE LIFE getting things dry! WHY!'],
  vacuumed: ['He is after the LINT! That is my LIFE\'S WORK!'],
  thrown: ['Throw it in! It will come out as confetti! Nobody has to know!'],
}
export const IRONY = {
  name: 'Irony',
  pitch: 215,
  poked: ["I'm an iron who's afraid of wrinkles. Yes. That's the name. That's the joke.", 'I am under a lot of pressure. No wait. I AM a lot of pressure.', 'She irons her gloves. While wearing them. I stay out of it.'],
  wiped: ['Smooth. Very smooth. I should know.'],
  sprayed: ['STEAM! ...No. Just wet. Embarrassing for both of us.'],
  vacuumed: ['Well, that SUCKS. Ha! ...I have no friends.'],
  thrown: ['A crumpled tissue. You brought me a CRUMPLED TISSUE.'],
}
export const GLOVES = {
  name: 'The gloves',
  pitch: 430,
  poked: ['HIGH FIVE! And another! And ANOTHER! We have FORTY of these!', 'HI! Hi! Hi! Hi! Hi! ...Sorry. It comes with the hands.', 'Give us a hand! No? Then take one of OURS!'],
  wiped: ['Glove on GLOVE! Is this ALLOWED?!'],
  sprayed: ['We were almost DRY!'],
  vacuumed: ['He is pulling our FINGER! NOBODY pull the finger!'],
  thrown: ['CATCH! ...We have no arms. We always forget that.'],
}
export const DWAIN = {
  name: 'Dwain',
  pitch: 90,
  poked: ['Everything ends up with me. Except socks. Ask the wife over there.', "I'm a very deep person.", 'Glug. That is it. That is the whole joke. Glug.'],
  wiped: ['You are blocking my view.'],
  sprayed: ['Glug glug. More. MORE. One day I would like a FLOOD.'],
  vacuumed: ['Two holes, trying to suck each other up. Think about THAT tonight.'],
  thrown: ["Won't fit. Believe me. I've seen things try."],
}
export const HAZEL = {
  name: 'Hazel',
  pitch: 255,
  poked: ['I have been OUTSIDE. Twice. Ask me about the MAILBOX.', 'I am her going-out suit. She has never gone out. So I am her suit.', "Pfff. That's my air. I only have the ONE bag of it."],
  wiped: ['Get the visor! I want to see the LAUNDRY better!'],
  sprayed: ['Ha! Bounces right off! TRY SOMETHING ELSE!'],
  vacuumed: ['LEAK! We have a LEAK! This is NOT a drill!'],
  thrown: ['Contact! We have CONTACT! ...It is a tissue. Stand down.'],
}

// What she shouts from her bubble the first time he wanders into a room.
export const NOSY = {
  living: ['There you are! Stay on the MAT! Okay. Come closer. Slowly. Like a nurse.'],
  kitchen: ["Is that the KITCHEN door?! Don't breathe on the SPOONS! I can HEAR you breathing on the spoons!"],
  laundry: ['Are you in the LAUNDRY room?! Say hello to the gloves! But do NOT shake hands!'],
  stairwell: ['Are those FEET on my STAIRS?! Use the MIDDLE of the step! The edges are for LOOKING at!'],
  bedroom: ['Is somebody in my BEDROOM?! Do not sit! Do not lean! Do not even be TIRED near it!'],
  bathroom: ["You found the BATHROOM! Four sinks! FOUR! Use them ALL! I'll wait!"],
  garage: ['The GARAGE?! Do not start the car! She has never been OUT!'],
}

// --- What she does all day. ---

// How much room her bubble likes, and how thin it gets when it has to. She'd rather not go outside.
export const HER_SIZE = { from: { ...LIVING_ROOM.bubble, y: 0 }, wide: 0.72, least: 0.34, keepOut: ['outside', 'garage'] }

const [HERE, LEFT, RIGHT] = [0, -Math.PI / 2, Math.PI / 2]
// The way to the pool, from where she stands to be brave at the front door. The house is in the middle, so she goes all the way around it.
const AROUND_THE_HOUSE = [[2.52, 4], [4.7, 4], [4.7, 10.5], [-7.3, 10.5], [-7.7, 4.6]]
// at: where she stops. perch: where she ends up floating, if that's over something, and leap: how high she jumps to get there. turn: which way she looks.
// by: the way there, if it's outside. It starts at a spot she can get to by herself.
export const HER_HABITS = [
  { id: 'count', at: [LIVING_ROOM.bubble.x, LIVING_ROOM.bubble.z], turn: LIVING_ROOM.bubble.yaw, lasts: [14, 20] },
  { id: 'platter', at: [0.98, KITCHEN.table.z], turn: LEFT, lasts: [15, 18] },
  { id: 'fridge', at: [-0.26, 8.36], turn: HERE - 0.2, lasts: [15, 18] },
  { id: 'cook', at: [KITCHEN.stove.x + 0.12, 8.14], turn: HERE, lasts: [18, 26] },
  { id: 'soap', at: [-3.25, 6.9], turn: -0.49, lasts: [14, 18] },
  { id: 'mist', at: [HALLWAY.arch.x, 4], turn: LEFT, lasts: [9, 12] },
  { id: 'brave', at: [2.52, 4], turn: RIGHT, lasts: [10, 13] },
  { id: 'nap', at: [0, 0.35], floor: UPSTAIRS, turn: HERE, perch: [0, UPSTAIRS + 0.72, -1.35], lasts: [20, 30] },
  { id: 'mirror', at: [1.45, BEDROOM.mirror.z], floor: UPSTAIRS, turn: RIGHT, lasts: [12, 16] },
  { id: 'wash', at: [0.36, BATHROOM.sinks.z], floor: UPSTAIRS, turn: LEFT, lasts: [14, 20] },
  // Not that she'd ever do these by herself. Something has to happen first.
  { id: 'edge', at: [OUTSIDE.pool.x + 3.1, OUTSIDE.pool.z], turn: LEFT, by: AROUND_THE_HOUSE, lasts: [30, 40] },
  { id: 'lawn', at: [OUTSIDE.pool.x + 3.5, OUTSIDE.pool.z - 2.6], turn: LEFT + 0.5, by: AROUND_THE_HOUSE, lasts: [20, 30] },
  { id: 'swim', at: [OUTSIDE.pool.x + 3.1, OUTSIDE.pool.z], turn: RIGHT, by: AROUND_THE_HOUSE, perch: [OUTSIDE.pool.x, 0.1, OUTSIDE.pool.z], leap: 0.75, lasts: [50, 70] },
]
