// What everybody thinks of being sneezed at, and of being sung to.

export const CLEAN_SNEEZING = { name: 'Clean, sneezing', pitch: 0, pace: 0.4 } // the sneeze itself is in sound.js
export const SNEEZE = { builds: 'Ah... aaah... AAAAAH...', tickled: 'Hihi! Ah... aaah... AAAAAH...', out: 'CHOO!' }

// Whoever gets it right in the face, if they have nothing special to say.
export const ANYBODY = {
  sneezed: [
    'Bless you! ...Do I say thank you too?',
    'I have been SNEEZED. It smells like lemons.',
    'GESUNDHEIT! ...Was that a WASH? Do I owe you anything?',
    'That was the nicest sneeze I have ever been under.',
    'Again! AGAIN! You missed my BACK!',
    'Bubbles in my EYES! ...They are very pretty from in here.',
  ],
  sung: [
    'A song! For ME? ...No? Just NEAR me? I will take it.',
    'That daisy sang HIGHER than you did.',
    'I smell flowers. Is that YOU? What do you EAT?',
    'La la LAAA! ...Sorry. I thought that was my part.',
    'Oh, that goes right through a person. And I am not even a person.',
  ],
}

// sneezed: he sneezed close by. sung: a song while they were fine. again: and one more that same day.
export const NEIGHBORS = {
  'Ms. Germaphobe': {
    sneezed: [
      'You SNEEZED! In my HOUSE! ...That is SOAP. Your germs are made of SOAP?! Do the KITCHEN!',
      'Bless you! I have a LIST of everybody who sneezes. You are the first one with a STAR.',
      'Cover your-- NO! UNCOVER it! MORE! Over by the DOORKNOB!',
    ],
    sung: [
      'A DAISY? In a GLOVE? That is the most HYGIENIC flower I have ever seen.',
      'My bubble is HUMMING along. It has never done that for ANYBODY.',
      'Sing it to the SINK next. The sink has had a very hard WEEK.',
    ],
    again: ['ANOTHER one? I am already in a good mood! There is no more ROOM!', 'That flower needs a mint. Its voice is going.'],
  },
  'Mr. Floorunder': {
    sneezed: [
      'AAAH! A WAVE! ...Oh. It is SOAP. It went over my GOOD side!',
      'Bless you! I was right UNDER that! I am always right UNDER that!',
      'I thought it was a STORM! It was only a NOSE!',
    ],
    sung: [
      'You sang DOWN to me! Nobody ever sings DOWN! They only sing OUT!',
      'A flower! At the bottom! I have not been a MEADOW since SPRING!',
      'I am blushing! ...On the side you can not SEE!',
    ],
    again: ['Two songs! In ONE day! I will have to lie DOWN! ...I AM lying down!', 'If you go on like this, I will turn into a DANCE floor!'],
  },
  'Auntie Septic': {
    sneezed: [
      'Bless you, child. ...That one was free. I do not usually do them without a gong.',
      'Oh! The whole room smells like a clean conscience.',
      'Do not hold it in, dear. My uncle held one in. He is a SPRAY can now.',
    ],
    sung: [
      'Oh, child. That went straight past my label and into the good part.',
      'The daisy is a little flat, dear. So was my sister. We loved her very much.',
      'I have not hummed since they put the cap on. ...Hmmm. Still got it.',
    ],
    again: ['Again? Dear, I am ninety percent alcohol. Too much music and I EVAPORATE.', 'You keep a little of that for tomorrow, child.'],
  },
  'Mr. Slasher': {
    sneezed: [
      '...Bless you. ...I jumped. ...You did not see it. ...It was inside.',
      '...It is warm. ...It is snowing and it is WARM.',
      '...My mop is clean now. ...The one on my head. ...Thank you.',
    ],
    sung: [
      '...For me? ...People mostly scream at me. ...This has a tune.',
      '...I held the tomatoes up to hear it. ...In my mind. ...They blushed.',
      '...The flower is not scared of me. ...Can it stay for coffee?',
    ],
    again: ['...Two. ...I will have to knit you something. ...It will have three sleeves.', '...Save some. ...I am not used to it. ...My chest is doing a thing.'],
  },
}
