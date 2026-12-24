// What everybody says when Cleaner has stolen a customer, and what they say when Clean wins them back. Plain data, no rules.
import { CLEANER, FANS } from './cleanerlines.js'

export const CHAMPION = {
  ...CLEANER,
  // Before it starts.
  brags: [
    'THIS customer is MINE now! I told them I am CLEANER! It is my NAME! That is PROOF!',
    'You want them BACK? Then beat me in a CLEAN-OFF! It has CLEAN in it! AND OFF!',
    'I have never LOST a Clean-Off! I have never BEEN in a Clean-Off!',
    'The left one is YOURS! The right one is mine! RIGHT means I am RIGHT!',
  ],
  // By how far Clean is.
  wipes1: ['WATCH and LEARN! You rub it until there is MORE of it!', 'Stand BACK! I am about to be VERY good at this!'],
  wipes2: ['It is supposed to SWIRL! It is called MODERN!', 'It has MOVED! That means it is WORKING!'],
  wipes3: ['Where does the mud GO?! Yours goes AWAY! Mine only goes AROUND!', 'Why is yours getting SMALLER?! What are you DOING to it?!'],
  done: ['DONE! I WIN! ...Why is mine LOOKING at me like that?', 'FINISHED! It has a STAR on it! ...It did not have a CHIN before, did it?'],
  begs: ['Pick ME! Look at the STAR! The star is how you KNOW!', 'It is ME, right? RIGHT? I will just stand on this friendly little MAT!'],
  launched: ['I was just about to LEEEEEEAVE!', 'I am not FIRED! I am going UUUUUP!', 'I QUIIIIIIT! CLEANEEEEER!'],
  poked: ['Do not touch the CHAMPION! I might get CHAMPION on you!', 'Hey! No warming UP on me!', 'Hands OFF! These arms are for WINNING!'],
}
export const JURY = {
  ...FANS,
  brags: ['TEN! TEN! TEN! He has not STARTED yet! TEN!', 'WE ARE VERY FAIR! HE ALREADY WON!', 'LOOK AT HIM NOT CLEANING! NOBODY DOES NOT CLEAN LIKE HIM!'],
  wipes: ['HE IS MAKING SO MUCH MORE OF IT!', 'IT HAS TWO NOSES NOW! BONUS NOSE!', 'I DO NOT KNOW WHAT IT IS! TEN!'],
  slips: ['I gave the other one a ten! IT SLIPPED OUT! It was so SHINY!'],
  follows: ['BOSS! WAIT! WE CAN FLY TOO! ...WE CANNOT!', 'WE ARE COMING, BOSS! AIM FOR SOMETHING SOFT! AIM FOR US!'],
  poked: ['No talking to the JURY! Unless it is about HIM!', 'I am a JUDGE! I judge that you are in the WAY!'],
}

// By house. ring: through the gate. smears: what the painting says while it gets clean. back: when they see both of them. thanks: once it's quiet.
export const STOLEN = {
  germaphobe: {
    ring: ['I have a NEW cleaner! He is very LOUD! He says germs are AFRAID of loud!', 'He gave me a BALLOON! With his BREATH in it! I had to have it BOILED!'],
    smears: ['I can SEE! Is that my eye? It is so CLEAN! Do the OTHER one!', 'That is mud from a SHOE! From OUTSIDE! Do not breathe IN! I am paint and I am not breathing IN!'],
    back: ['THAT one is me! I can see my PORES! They are EMPTY! And that one is a SMOOTHIE with my HAT on! Blue bottle! OUT!'],
    thanks: ['You are MY cleaner! I am having that written down! In BLEACH!'],
  },
  floorunder: {
    ring: ['I signed something! It was on the FLOOR! I thought it was a BLANKET!', 'I have a new cleaner! He stood on me TWICE! I think that means he is THOROUGH!'],
    smears: ['Ooh! Air! Light! I look so... VERTICAL!', 'Is that what I look like from the FRONT? I only ever see CEILINGS!'],
    back: ['The left one is ME! The right one looks like somebody STEPPED on me! ...That is ALSO me! But LEFT! I pick LEFT!'],
    thanks: ['Never let me sign anything on the floor again! ...That is where I sign EVERYTHING!'],
  },
  septic: {
    ring: ['He says he is a hundred and ten percent, dear. I forgive ninety-nine point nine. That leaves rather a LOT.', 'He bowed so low that he got STUCK, dear. I felt sorry for him. So now he works here.'],
    smears: ['Ahh. That tickles in my halo, dear.', 'Behind the ears too, dear. Paint has ears. EVERYTHING has ears.'],
    back: ['Look at that, dear. One is a portrait. One is a SOUP. I forgive the soup. I do not HIRE it.'],
    thanks: ['Welcome back, dear. The doormat is new. I am VERY pleased with the doormat.'],
  },
  slasher: {
    ring: ['...He was so loud. ...I said yes to make it STOP.', '...He called me "buddy". ...I have never been so scared.'],
    smears: ['...That tickles. ...I do not giggle. ...Hee.', '...They painted my good side. ...I did not know I HAD one.'],
    back: ['...Left one is me. ...Right one gave me a NIGHTMARE. ...And I LIVE in one. ...Out.'],
    thanks: ['...You came back for me. ...Usually people run the OTHER way. ...Thank you.'],
  },
}
export const WARES = {
  banner: ['UNDER NEW', 'CLEANAGEMENT'],
  title: 'Customer STOLEN!',
  win: (name) => `Win ${name} back in a Clean-Off at the gate`,
  next: 'Press <kbd>1</kbd> and wipe the mud off the <b>left</b> painting. That one is yours',
  starts: 'A <b>CLEAN-OFF!</b> The left painting is yours. Press <kbd>1</kbd> and wipe it clean. Take all the time you want',
  news: (place, others) => `Oh no! <b>Cleaner</b> hung a banner on the gate at <b>${place}</b>. Go there and win your customer back${others ? '. Or work somewhere else first' : ''}`,
  done: '<b>SPOTLESS!</b> Now look at <b>his</b>',
  won: (name) => `<b>${name} is yours again!</b> Cleaner will leave you alone for a few days`,
  wrong: 'It is only mud on paint. Press <kbd>1</kbd>: your rag is all you need',
  leftovers: 'The mud that is left <b>glows</b>. Wipe it with your rag (<kbd>1</kbd>)',
  instead: 'Or work somewhere else first',
}
