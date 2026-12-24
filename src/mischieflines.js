// Everything people say about what Cleaner gets up to at night. Plain data, no rules.
import * as STORY from './story.js'

// Him, in a car, being a bush.
export const BUSH = {
  ...STORY.CLEANER,
  hides: [
    'There is NOBODY in this bush! Keep WALKING!',
    'RUSTLE! RUSTLE RUSTLE! ...That is what bushes SAY!',
    'I am a BUSH! I grew here! VERY FAST!',
    'Do not look at the footprints! They are... BUSH prints!',
  ],
  poked: ['OW! That was my best TWIG!', 'Do not WATER me! I mean it!', 'Bushes do not like being POKED! I READ that! Somebody read it TO me!'],
  // By how many bars of soap there are on his car.
  hit1: ['HEY! Is that SOAP? On my CAR?! It was already SHINY!', 'NOT the paint! It is a hundred and ten percent PAINT!'],
  hit2: ['Ha! MISSED! ...It hit the car. The car is what I meant to... HEY!', 'STOP! I am a BUSH! You are washing a BUSH!'],
  hit3: ['WIPERS! ON! ...Why do they make it WORSE?!', 'WIPERS! FASTER! ...How does anybody get this stuff OFF?!'],
  hit4: ['It is EVERYWHERE! Where does it GO when you wipe it?! It just goes to the SIDE!', 'I am rubbing it and there is MORE of it! That is not how CLEANING... is it?!'],
  floats: ['WHY is the road getting SMALLER?!', 'I MEANT to do this! This is how winners LEAVE!'],
  away: ['I will be BAAAACK! In THREE DAYS! It is a very SLOW bubble!', 'This is NOT over! It is only very HIGH UP!'],
}
export const BUSH_FANS = {
  ...STORY.FANS,
  hides: ['WE ARE BERRIES!', 'RUSTLE! ...Did I do it right, boss?', 'HE IS THE BEST BUSH I HAVE EVER SEEN!'],
  swoons: ['HE IS SO FOAMY! I CANNOT LOOK! I AM LOOKING!', 'IT IS LIKE A BATH WITH A CELEBRITY!', 'WE ARE IN A BUBBLE! WITH HIM! FOREVER!'],
  poked: ['I am a BERRY. Berries do not talk. ...EEEE!', 'Shhh! He is being SHRUBBY!'],
}

// By house. found: when Clean walks in and there's glitter. next: what to do about it. thanks: once it's gone again.
export const AFTERMATH = {
  germaphobe: {
    found: ['GLITTER! In my RUG! Do you know what glitter IS? It is germs that went to ART SCHOOL!', 'He was here AGAIN! It is TWINKLING at me! Make it STOP!'],
    thanks: ['It is OFF! Every last twinkle! Here, take this. It has been BOILED.', 'No sparkles. No swirls. I can hear my own CARPET again. Here!'],
  },
  floorunder: {
    found: ['AAAH! The driveway is WINKING at me! There are THOUSANDS of them!', 'He walked right OVER me! In STAR shoes! I have a star on my CHEEK!'],
    thanks: ['It stopped winking! Oh, thank you! I had started winking BACK!', 'My driveway! It is GRAY again! GLORIOUS, FLAT gray!'],
  },
  septic: {
    found: ['A very loud bottle came by last night, dear. He asked for a mop. He held it like a SPEAR. And now... we have a DISCO.', 'I am at peace with the glitter, dear. The glitter is not at peace with the VACUUM.'],
    thanks: ['Ahh. Bare and humble again. Unlike SOME bottles. Bless you, dear, and take this.', 'Spotless! I will say a small rinse for you. And a bigger one for him.'],
  },
  slasher: {
    found: ['...Somebody glittered my patio. ...In the DARK. ...Who DOES that? ...It is so CREEPY.', '...I sat in it. ...Now the ducks can see me coming.'],
    thanks: ['...It is gone. ...I can sneak up on my tomatoes again. ...Thank you.', '...No more sparkles. ...I kept one. ...It is in my hair. ...I like it.'],
  },
}
// What it says itself, while it's getting clean again.
export const WHILE = {
  rug: [{ at: 0.12, text: 'He said he was a PROFESSIONAL. He used a HAIRBRUSH.' }, { at: 0.6, text: 'Am I still twinkling? Tell my tassels I LOVE them.' }],
  drive: [{ at: 0.12, text: 'Honey, I woke up as a DANCE FLOOR. Nobody even asked me to DANCE.' }, { at: 0.6, text: 'Leave ONE star. On the left. ...No. Take it. I am a GROWN driveway.' }],
  mat: [{ at: 0.12, text: 'He walked on me in BOOTS. With STARS. In a TEMPLE.' }, { at: 0.6, text: 'I was one color for nine hundred years. It was a GOOD color.' }],
  slabs: [{ at: 0.12, text: 'I am an elegant PATIO, darling. Not a BIRTHDAY CARD!' }, { at: 0.6, text: 'It is in my GROUT! I am going to sparkle until the end of TIME!' }],
}
export const NEXT = {
  rug: '<b>Cleaner</b> was here and did it "cleaner". Press <kbd>3</kbd> and vacuum his glitter off the rug',
  drive: '<b>Cleaner</b> was here and did it "cleaner". Press <kbd>5</kbd> and wash his glitter off the driveway',
  mat: '<b>Cleaner</b> was here and did it "cleaner". Press <kbd>3</kbd> and vacuum his glitter off the runner',
  slabs: '<b>Cleaner</b> was here and did it "cleaner". Press <kbd>5</kbd> and wash his glitter off the patio',
}
export const LIST = {
  title: 'Cleaner was here!',
  sum: 'Pays in peace and quiet',
  instead: '<kbd>Tab</kbd> do something else',
  car: 'Follow his footprints and soap his car',
  chase: 'His <b>footprints</b> go out of the door. Follow them to his car, and throw soap at it',
}
