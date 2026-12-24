// What Auntie Septic wants to talk about, everything Clean could say back, and what sets her off. Plain data. See herchats.js.

const small = [
  {
    id: 'sin', ask: 'Tell me, child. What is the worst thing you ever did with a TOWEL?',
    replies: [
      { say: 'I dried my hair. And then my feet.', back: 'In that ORDER? ...Then there is hope for you, dear. Have a mint.', feels: 1, gives: 'mint' },
      { say: 'I folded it while it was damp.', back: 'Oh, child. OH. We will light a candle for that towel. But you TOLD me. That is brave.', feels: 1 },
      { say: 'I put it back. It was only a LITTLE jam.', back: 'A little. JAM. ...I need to go and stand next to a window.', feels: -1 },
    ],
  },
  {
    id: 'halo', ask: 'My halo is off a mason jar, dear. Do you think anybody has NOTICED?',
    replies: [
      { say: 'It says "PEACHES" on the inside.', back: 'It says WHAT? ...How long have people been READING me?', feels: -1 },
      { say: 'I thought it was the moon.', back: 'The MOON. Oh, you sweet, soapy liar. Take this. Buy the moon a drink.', feels: 1, tip: 4 },
      { say: 'It fits you. You keep things fresh.', back: 'I DO. I do keep things fresh. ...Look at me. I am welling up. It is ninety percent alcohol.', feels: 1 },
    ],
  },
  {
    id: 'germs', ask: 'I forgive 99.9% of everything, child. What do you suppose is in the OTHER bit?',
    replies: [
      { say: 'People who leave one sip of milk.', back: 'With the lid ON. Oh, you KNOW. You know my heart, child. Here.', feels: 1, tip: 5 },
      { say: 'Me, probably.', back: 'Never you, dear. NEVER you. ...Unless it was you with the milk.', feels: 1 },
      { say: 'You should round it up.', back: 'ROUND it? Child, that nought point one is all I have for MYSELF.', feels: -1 },
    ],
  },
  {
    id: 'thought', ask: 'What do you think about, dear, when you scrub? I think about SOUP.',
    replies: [
      { say: 'Nothing. It is very quiet in there.', back: 'NOTHING! Eleven years I have been trying to think of nothing! And you just WALKED in there!', feels: 1 },
      { say: 'Money.', back: 'Hm. At least it is honest. Did you wash it, though? No? ...Then we are done here.', feels: -1 },
      { say: 'Soup, now.', back: 'It is CATCHING! Oh, how lovely! Here. It is not soup. It is what I had in my pocket.', feels: 1, gives: 'popcorn' },
    ],
  },
  {
    id: 'cat', ask: 'A sponge asked me: "Auntie, am I GOOD, or am I only ABSORBENT?" What would you have told it?',
    replies: [
      { say: 'Both. You soak it up, and then you let it go.', back: '...I told it to ask the mop. YOURS is better. I am writing that on a cushion.', feels: 1, tip: 3 },
      { say: 'That it should get out more.', back: 'It is a SPONGE, dear. It lives on the edge already. ...Hm. That is wise too.', feels: 1 },
      { say: 'I do not talk to sponges.', back: 'Then who do you talk to, child? The BUCKET? The bucket is EMPTY.', feels: -1 },
    ],
  },
  {
    id: 'old', ask: 'How old do I look, child? Think carefully. There is a DATE on my bottom.',
    replies: [
      { say: 'Best before a very long time from now.', back: 'BEST before! Oh, I am still in my BEST! Take this, and never change your eyes.', feels: 1, tip: 4 },
      { say: 'Let me check.', back: 'You will do NO such thing! That is between me and the SHELF!', feels: -1 },
      { say: 'Unopened.', back: 'UNOPENED! ...Child, I have not blushed since the cork days.', feels: 1 },
    ],
  },
]

const paid = [
  {
    id: 'light', ask: 'And how was it, dear, to weigh NOTHING? What did you leave behind?',
    replies: [
      { say: 'My lunch, nearly.', back: 'It happens to the best of us. Mostly to the ones BELOW us. Here, for a new one.', feels: 1, tip: 4 },
      { say: 'All my worries. And one shoe.', back: 'The shoe will come down on Thursday. The worries stay up. That is what the RAFTERS are for.', feels: 1 },
      { say: 'Nothing. I kept everything.', back: 'Then you were only FLOATING, child. Any balloon can do that.', feels: -1 },
    ],
  },
  {
    id: 'price', ask: 'Would you have done it for LESS, child? Be honest. I can smell a fib. It smells like ham.',
    replies: [
      { say: 'For you? Yes.', back: 'No ham at ALL. ...Then you shall have MORE. That is how it works, dear. Nobody knows WHY.', feels: 1, tip: 6 },
      { say: 'No. I have a car to buy.', back: 'A dream with WHEELS. I like a boy who knows where he is going. Take a mint for the road.', feels: 1, gives: 'mint' },
      { say: 'I would have asked for double.', back: 'HAM. So MUCH ham.', feels: -1 },
    ],
  },
  {
    id: 'hen', ask: 'Did Hennifer say anything about ME? Up there? She has been giving me LOOKS.',
    replies: [
      { say: 'She says you hum too loud.', back: 'I hum at the CORRECT volume! It is the ROOM that is quiet!', feels: -1 },
      { say: 'She thinks you hung the moon.', back: 'I did not HANG it, dear. I only polished it. ...She said that? Oh, that good, round bird.', feels: 1 },
      { say: 'Bok.', back: 'BOK? Those were her exact words? ...Then all is forgiven. Here. For the translator.', feels: 1, tip: 3 },
    ],
  },
  {
    id: 'clean', ask: 'When everything is clean, child. EVERYTHING. What will you do then?',
    replies: [
      { say: 'Make a sandwich. Slowly.', back: 'And there will be CRUMBS. And it will all begin AGAIN. ...Oh, that is beautiful. Have a rag.', feels: 1, gives: 'fresh rag' },
      { say: 'Sit next to you and look at it.', back: 'There is room on the cushion, dear. There always was.', feels: 1, tip: 3 },
      { say: 'Retire.', back: 'From WHAT, dear? From SOAP? You ARE soap.', feels: -1 },
    ],
  },
]

export const SEPTIC_FRIENDSHIP = {
  side: 'kind',
  power: { name: 'Blessing', blesses: true }, // a finished job he blesses stays finished, whoever comes by
  chats: { small, paid },
  boils: {
    from: 4, every: 5,
    over: [
      'Somebody rinsed a cup, dear. RINSED it. And put it BACK.',
      'I found a hair in the holy water. It was CURLY. I know who has curls, child. I know ALL their names.',
      'They sell a new bottle at the market. It says "NOW WITH LEMON". I have never needed LEMON.',
    ],
  },
  words: [
    { replies: [
      { say: 'At least they rinsed.', back: 'At LEAST? Child, at LEAST is how it STARTS.' },
      { say: 'They know not what they do. They have no sponge.', back: '...No sponge. No SPONGE. Oh, the poor things. How can one be angry at the SPONGELESS.', right: true },
      { say: 'Count to ten.', back: 'I have counted to TEN THOUSAND, dear. It is on the SIGN.' },
    ] },
    { replies: [
      { say: 'Let it go. Down the drain. Glug glug.', back: 'Glug... glug. ...Oh. There it goes. There was a whole WEEK in there, child.', right: true },
      { say: 'You are the nice one, remember?', back: 'I AM nice. I am so nice that my cap is RATTLING.' },
      { say: 'It could have been worse.', back: 'It could have been GRAVY. Do not even SAY it.' },
    ] },
    { replies: [
      { say: 'Shall I fetch the mop?', back: 'The mop can NOT fix what is in people\'s HEARTS. I have tried. With the mop.' },
      { say: 'Shake it off.', back: 'I am a BOTTLE, dear. If I shake, we ALL regret it.' },
      { say: 'Tell me all of it. I will hold the bucket.', back: '...You would hold the bucket. In all these years, nobody ever held the bucket.', right: true },
    ] },
  ],
}

// What she says around all that. She doesn't shout. It's much worse.
export const SEPTIC_TEMPER = {
  boiling: [
    'I am not angry, dear. I am DISAPPOINTED. Look how my cap is steaming with disappointment.',
    'I am at PEACE. This is what peace SOUNDS like when it is grinding its TEETH.',
    'Do not mind me, child. I am only going to breathe. Through my LID.',
    'I have forgiven them. I have forgiven them TWICE. I am on my way to forgive them in PERSON.',
  ],
  wasRude: ['That was not a kind thing to say, child. I have put it in a little jar. The jar is SHAKING.', 'I turn the other cheek, dear. It is the same cheek. I am ROUND.'],
  dares: ['Go on, dear. Say something nice. I will wait. I am VERY good at waiting.', 'There is one drop of patience left in this bottle, child. Do not SPILL it.'],
  dareAgain: ['Hm. No. Try again, dear. From the heart, this time. Not from the elbow.', 'That was very nearly a comfort. Once more.'],
  well: ['I am listening, child. With my WHOLE label.'],
  sungTo: ['...Again. The part with the bubbles. ...Oh, it goes right through the glass.', 'You sing like a kettle that has found LOVE, dear. I feel better already.', 'Hm. Hmmm. ...I was angry about something. Was it a cup?'],
  minted: ['For me? Off your OWN person? ...Fresh. Everything is suddenly so FRESH.', 'Peppermint. The holiest of the mints. ...There. It is gone, dear. All gone.'],
  closer: ['Come here, child. Closer. I have something for you, and it does not fit through a letterbox.'],
  cooled: ['I was angry this morning, dear. Then you came in and just... WIPED it. Look. My cap has stopped rattling.'],
}
