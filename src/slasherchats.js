// What Mr. Slasher wants to talk about, once he dares, everything Clean could say back, and what gets under his bucket. Plain data. See herchats.js.

const small = [
  {
    id: 'scary', ask: '...Am I scary? ...You can say it. ...I have a cushion to hold.',
    replies: [
      { say: 'A bit. It is the scissors.', back: '...The scissors. ...They were a birthday present. ...From my MOTHER.', feels: -1 },
      { say: 'Only until you say hello.', back: '...Then I will say hello FIRST. ...From far away. ...With a sign.', feels: 1 },
      { say: 'You are a mop with a kind face.', back: '...Kind. ...Nobody ever said kind. ...Hold my cushion. ...I need both hands for my eyes.', feels: 1, tip: 4 },
    ],
  },
  {
    id: 'cactus', ask: '...I watered the cactus. ...Then I said sorry for the water. ...Was that too much?',
    replies: [
      { say: 'He looked thirsty for a sorry.', back: '...He DID. ...You see things. ...Most people only see me.', feels: 1, tip: 3 },
      { say: 'It is a plant.', back: '...He can HEAR you.', feels: -1 },
      { say: 'You could knit him a hat.', back: '...He has eleven hats. ...They all have holes now. ...But a TWELFTH one...', feels: 1 },
    ],
  },
  {
    id: 'hello', ask: '...How do you say hello to people? ...I practice in the mirror. ...The mirror left.',
    replies: [
      { say: 'Small wave. Big smile. Stay put.', back: '...Small wave. ...Big smile. ...Stay... ...I always forgot the staying. ...Here. ...For the lesson.', feels: 1, tip: 5 },
      { say: 'Bring cookies. Then talk.', back: '...COOKIES. ...The cookies go first. ...I am behind the cookies. ...That is very safe.', feels: 1, gives: 'popcorn' },
      { say: 'Maybe do not say it at all.', back: '...Oh. ...That is what I did for eleven years.', feels: -1 },
    ],
  },
  {
    id: 'band', ask: '...My old band was called Mop Top Doom. ...I played the triangle. ...Do you know what is hard about the triangle?',
    replies: [
      { say: 'Waiting.', back: '...WAITING. ...Three hours. ...Then ONE ting. ...You are the first person who knows.', feels: 1, tip: 4 },
      { say: 'Nothing. It is a triangle.', back: '...I am going to go and stand next to it. ...It heard that.', feels: -1 },
      { say: 'All three corners?', back: '...Heh. ...Heh heh. ...That was my laugh. ...I am sorry. ...It sounds like a door.', feels: 1 },
    ],
  },
  {
    id: 'monster', ask: '...There is a monster under my bed. ...I leave a night light on. ...For him. ...Is that strange?',
    replies: [
      { say: 'No. Monsters get scared too.', back: '...He says thank you. ...He is crying a little. ...It is making the floor wet.', feels: 1 },
      { say: 'Does he have a pillow?', back: '...He does now. ...He has mine. ...I will sleep on the scarf. ...You are good at this.', feels: 1, gives: 'mint' },
      { say: 'You should charge him rent.', back: '...He pays in SCREAMS. ...I do not know what to do with them. ...I have a jar.', feels: -1 },
    ],
  },
  {
    id: 'hair', ask: '...I brushed my hair. ...It took nine hours. ...Something fell out. ...It was a spoon. ...Is it yours?',
    replies: [
      { say: 'Have you tried a haircut?', back: '...That is not hair. ...That is ME.', feels: -1 },
      { say: 'It suits you. The hair.', back: '...It is only hair. ...It is only a LOT of hair. ...I am blushing. ...You can not see it. ...Hair.', feels: 1, tip: 3 },
      { say: 'Keep it. You may find soup.', back: '...There was ALSO soup.', feels: 1 },
    ],
  },
]

const paid = [
  {
    id: 'fell', ask: '...You fell out of my house. ...The owls clapped. ...Did it hurt?',
    replies: [
      { say: 'Only my pride. It bounced too.', back: '...Pride bounces. ...I did not know that. ...I will put mine back in.', feels: 1, tip: 4 },
      { say: 'No. I did it again on purpose.', back: '...I do that on Sundays. ...In my good boots. ...Do not tell the owls it is on purpose.', feels: 1 },
      { say: 'Build some stairs.', back: '...I built stairs once. ...Everybody ran DOWN them.', feels: -1 },
    ],
  },
  {
    id: 'quiet', ask: '...It is so clean now. ...I can hear my own socks. ...Do you like the quiet?',
    replies: [
      { say: 'It is a good quiet. It has room.', back: '...Room. ...Yes. ...You can put things in it. ...Like a ting.', feels: 1, tip: 5 },
      { say: 'No, it is creepy in here.', back: '...Oh. ...I will hum. ...I will hum from the other room.', feels: -1 },
      { say: 'Quiet is just loud, resting.', back: '...That is a SONG. ...That is my next song. ...It will be very short. ...Here, for the words.', feels: 1, gives: 'fresh rag' },
    ],
  },
  {
    id: 'neighbors', ask: '...Do they talk about me? ...Down there? ...What do they say?',
    replies: [
      { say: 'They mostly scream.', back: '...I KNOW what they do. ...I hoped it was singing.', feels: -1 },
      { say: 'That your scarves are very long.', back: '...They noticed the SCARVES. ...Not the... ...The SCARVES. ...This is a good day.', feels: 1, tip: 4 },
      { say: 'They have not met you yet.', back: '...Not YET. ...That is a small word. ...It is my favorite now.', feels: 1 },
    ],
  },
  {
    id: 'thanks', ask: '...I want to say thank you. ...I am better at throwing. ...How do you like your thank you?',
    replies: [
      { say: 'Not on a rock, please.', back: '...Iggy says thank you TOO. ...Here. ...By hand. ...This is me, by HAND.', feels: 1, tip: 6 },
      { say: 'A quiet nod is plenty.', back: '*nods* ...That was the nod. ...Did you hear my hair? ...Take this. ...It has ANGELS on it.', feels: 1, gives: 'fresh rag' },
      { say: 'In cash.', back: '...I gave you cash. ...I also wanted to give you the OTHER thing.', feels: -1 },
    ],
  },
]

export const SLASHER_FRIENDSHIP = {
  side: 'weird',
  power: { name: 'High Note', loosens: true }, // one note, and everything sticky lets go
  chats: { small, paid },
  boils: {
    from: 6, every: 6,
    over: [
      '...Somebody wrote CREEPY on my gate. ...They spelled it with one E. ...I can not decide which part hurts.',
      '...They drew me in the paper. ...They gave me an AXE. ...I asked for a triangle.',
      '...A child waved. ...Its mother pulled down the hand. ...It was a very good wave.',
    ],
  },
  words: [
    { replies: [
      { say: 'Want me to go and yell at them?', back: '...No yelling. ...I do not want them to feel like ME.' },
      { say: 'I would wave at you.', back: '...You would. ...You DO. ...Every time you come in. ...I counted.', right: true },
      { say: 'Just ignore it.', back: '...I did. ...It is still THERE. ...It ignores me back.' },
    ] },
    { replies: [
      { say: 'Hit a drum about it.', back: '...The drum did not DO anything.' },
      { say: 'You are bigger than this.', back: '...I am bigger than EVERYTHING. ...That is the whole problem.' },
      { say: 'Sit down. I will hold the wool.', back: '...You hold it. ...I wind it. ...Oh. ...It is going away. ...It is going into the ball.', right: true },
    ] },
    { replies: [
      { say: 'Whoever knits a tree a scarf is no monster.', back: '...He was COLD. ...Anybody would have. ...Nobody did. ...I did. ...Okay. ...Okay.', right: true },
      { say: 'Smile more.', back: '...I smiled. ...That is when they started RUNNING.' },
      { say: 'Move house?', back: '...The house is a TREE. ...He does not like to move.' },
    ] },
  ],
}

// What he says around all that. He gets quieter. It's a bit like weather.
export const SLASHER_TEMPER = {
  boiling: [
    '...I am a little bit upset. ...I have unraveled a sweater. ...It was a good sweater.',
    '...I went to scream into a pillow. ...The pillow left.',
    '...I am fine. ...I am going to sweep the same spot until Thursday.',
    '...I am not angry. ...This is my angry hair. ...It does it by itself.',
  ],
  wasRude: ['...That one went in. ...I am going to need a minute. ...And a cushion.', '...I heard you. ...I hear everything. ...It is very quiet up here.'],
  dares: ['...You can say something. ...I will hold on to the railing.', '...Go on. ...I have tissues. ...They are knitted. ...They do not work.'],
  dareAgain: ['...No. ...But you are still standing there. ...That already helps.', '...Almost. ...Once more. ...Slower.'],
  well: ['...I am listening. ...With the hair out of my ears.'],
  sungTo: ['...That was a LOW note. ...You did it for me. ...Nothing fell down.', '...Again. ...The part where it does not scream.', '...I know that song. ...I used to know the ting in it. ...*ting*'],
  minted: ['...For me? ...People throw things AT me. ...Not TO me.', '...It is so fresh. ...I can feel my whole hair.'],
  closer: ['...Can you come here? ...Closer. ...I will not move. ...I have something. ...It is small and very LOUD.'],
  cooled: ['...I was upset this morning. ...Then you came up the ladder, and fell off, and came up AGAIN. ...Nobody does that.'],
}
