// What the neighbors say about the odd tools in Clean's hands. By house. Plain data, no rules.
// wonders: they noticed something. evil and blessed: they're sure. keeps: they won't hand over a tip today. forgets: it was nothing after all.
export const GLANCES = {
  germaphobe: {
    wonders: ['What is THAT? On your BACK? Is it... DRIPPING?', 'Wait. Hold STILL. Turn AROUND.', 'Is that THING house-trained?'],
    evil: [
      'It is RED! It DRIPS! It WINKED at me! Take it AWAY!',
      'I scrubbed for NINE years, and you bring a FOUNTAIN of WHO-KNOWS-WHAT!',
      'She is LAUGHING at my FLOOR! I liked you better this MORNING!',
    ],
    blessed: ['Oh! It GLOWS! Even the DUST looks sorry!', 'Is that... HOLY? Do my curtains. Do my SOUL.', 'I feel two percent less FILTHY just LOOKING at it!'],
    keeps: ['There WAS a tip. It saw your washer and hid in my GLOVE.', 'No tip today. My hands are still SHAKING.'],
    forgets: ['Hm. Must have been a SMUDGE. In my EYE.', 'Nothing. I thought I saw... NOTHING.'],
  },
  floorunder: {
    wonders: ['Ooh. What have you got there, kid? Is it for SALE?', 'Hold on. That is not from a CATALOG.'],
    evil: ['I sold that woman a TIMESHARE once. She sold it BACK. With INTEREST.', 'Bloody Merry! We used to do BIRTHDAYS together. Never again.'],
    blessed: ['A holy duster! Forty bucks. Fifty if the ANGEL comes with it.', 'It glows! Kid, that is a night light AND a duster. Think of the MARGINS.'],
    keeps: [],
    forgets: ['Eh. I have seen odder. I have SOLD odder.'],
  },
  septic: {
    wonders: ['Child. What are you holding... behind that innocent face?', 'My candles just flickered. All of them. At YOU.'],
    evil: [
      'Oh, child. NOT in here. I have just done the floor. And the SOULS.',
      'That one was thrown out of my choir. She sang about PLUMBING.',
      'I forgive you. My left eyebrow needs a little longer.',
    ],
    blessed: ['Ahhh. She suits you. Hold her higher. The dust likes to see her coming.', 'Look how she glows. She never did that for the last boy.'],
    keeps: ['I had a coin for you. It rolled under the altar when it saw her.', 'No tip today, child. The bowl has closed itself.'],
    forgets: ['No. It was only a draft with bad manners.', 'Peace. It was nothing. It is so often nothing.'],
  },
  slasher: {
    wonders: ['...What is that? ...It is very BRIGHT. ...Is it looking at me?', '...Something glows. ...I do not like it when things glow.'],
    evil: ['...Merry! ...She waved. ...I think she waved. ...I miss her a little.', '...You brought her. ...She laughs nicely. ...From HERE.'],
    blessed: [
      '...It is HOLY. ...I am a MOP. ...Holy things make me feel so WET.',
      '...It judged me. ...I heard it. ...It went "tsk".',
      '...Could you not? ...My bats cannot sleep. ...It is like a lamp with OPINIONS.',
    ],
    keeps: ['...I had a coin. ...I dropped it. ...I am not going to look for it. ...That thing is still glowing.', '...No tip. ...I am a little sad. ...Tomorrow I am not.'],
    forgets: ['...It was nothing. ...It was the MOON. ...Good.', '...Gone. ...Good. ...I was going to hide in my bucket.'],
  },
}

// When the way people see him starts to show. By side: the first time, when there's more of it, and when it's all there.
export const BECOMES = {
  holy: ['Something tickles your forehead. Something ROUND. You are getting a little <b>holy</b>', 'Your back itches. It is feathers. You are getting <b>holier</b>', 'You GLOW. Moths are following you. It does not get much <b>holier</b>'],
  weirdo: ['Two little bumps on your head. They were not there yesterday. You are getting a little <b>weird</b>', 'Something is wagging behind you. It is YOURS. You are getting <b>weirder</b>', 'You have a TAIL and nobody is surprised. It does not get much <b>weirder</b>'],
  balanced: ['A bump on one side, a glow on the other. You are getting <b>balanced</b>', 'Your halo is hanging on your horn. That is what they call <b>balance</b>', 'Half holy, half weird, and everybody likes you. Perfectly <b>balanced</b>'],
}
