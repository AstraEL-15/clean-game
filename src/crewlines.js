// Everything the game says about the people you play with. NAME is whoever it's about.
export const JOINED = ['<b>NAME</b> slid in, and already smells better than this place', '<b>NAME</b> is here! That\'s twice the soap', 'Squeak, squeak. <b>NAME</b> just walked in', '<b>NAME</b> showed up with their own rag. That\'s how you know they\'re serious']
export const LEFT = { home: ['<b>NAME</b> went home. The floor is still wet where they stood', '<b>NAME</b> had to go. Somebody left a bath running'], lost: ['<b>NAME</b> slipped down the drain. Their line broke, and nothing they did is lost'], 'sent home': ['<b>NAME</b> is on their way home'] }
export const WOBBLES = ['<b>NAME</b>\'s line is all bubbles right now. Hang on']
export const BACK = ['<b>NAME</b> is back, a bit foamy around the ears']
// place: what somewhere is called. Null: he's between two doors.
export const whereIs = (at, place, here) => (!at ? 'on the way' : at === here ? 'right here' : at === 'town' ? 'in town' : at === 'family' ? 'at home' : `at ${place}`)
export const goesTo = (to, place) => (to === 'town' ? 'went out into town' : to === 'family' ? 'went home for a bit' : `is off to ${place}`)
export const ELSEWHERE = { paid: ['Ka-ching! <b>$AMOUNT</b>, and you weren\'t even there'], solved: ['Another problem solved without you. <b>$AMOUNT</b> anyway!'] }
// Two of them wave at each other at the same moment, close by.
export const FIVES = ['HIGH FIVE! <b>SQUEAK.</b>', 'High five with <b>NAME</b>! It sounded like a wet duck', 'High five! Now you\'re stuck. ...No, wait. There you go', 'High five! You both smell like <b>NAME</b> now']
export const HOME_TOO = 'That counts in your own town, too. You\'re welcome, you'
export const DREAMS = ['<b>NAME</b> smelled a lemon and is having a FLASHBACK. Keep rubbing', '<b>NAME</b> is staring into the distance. There\'s a whole film going on in there']
export const ANSWERED = '<b>NAME</b> picked up the phone'
export const BED = ['<b>NAME</b> is in bed. As soon as everybody is, it\'s morning', '<b>NAME</b> is up again']
export const WAITING = ['Good night', 'Waiting until everybody is in bed. Press <kbd>E</kbd> to get up again']
// How it ends, for whoever came along. Everything they earned is already in their own pocket.
export const OVER = {
  home: 'Whoever invited you went home, so you did too. Everything you earned came along',
  lost: 'The line broke, and it didn\'t come back. You\'re home again, with everything you earned',
  'sent home': 'You were sent home. It happens to the best soap. Everything you earned is still yours',
  full: 'That crew is full. Four pieces of soap is all that fits on one dish',
  version: 'You two have different versions of the game. Reload the page, both of you, and try again',
}
export const TROUBLE = {
  offline: 'The meeting points can\'t be reached from here, so nobody can find you. Playing alone works like always',
  nobody: 'Nobody answers to that code. Is it spelled right, and is their game still open? I\'ll keep knocking',
  blocked: 'You found each other, but one of your networks won\'t let you talk directly. I\'ll keep trying, but another network is a better idea, like the internet from a phone. Playing alone works like always',
  code: 'That isn\'t a code. It looks like this: soapy-pink-duck-123',
}
