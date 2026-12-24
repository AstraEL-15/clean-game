// What the snacks in his pocket have to say, and what is wrong with his soap. Plain data, no rules.
import { DON_POPPERONI, SEALED_RAG, WRAP_STAR } from './herchats.js'
import { BANANO, CANDICE } from './content.js'

const who = (name, pitch, given, eaten) => ({ name, pitch, given: [given], eaten })

export const CRACKER = who('Safe Cracker', 410, 'Shh. I am the safest cracker in town. I can open ANY safe. I can also be eaten.', [
  'Left... left... right... *crunch* ...I am IN!', 'You will never get me to tal-- *crunch*', 'I did it for the CRUMBS, officer-- *crunch*',
])
export const KELP = who('Kelp Yourself', 205, 'STOP. Breathe. You are ENOUGH. You are also a bit hungry. KELP YOURSELF.', [
  'Every ending is a new begin-- *crunch*', 'Believe in your SALT-- *crunch*', 'I am not being eaten. I am being CHOSEN-- *crunch*',
])
export const DONUT = who('Holey Donut', 365, 'Bless you, child. I am very holey. It is right there in the middle.', [
  'I forgive you, child. You have jam on y-- *chomp*', 'There is a great emptiness in me. It is SUPPOSED to be th-- *chomp*', 'I am going to a better place. It is your BELLY-- *chomp*',
])
export const FINGERS = who('Finger Food', 150, 'Need a hand? We are three fingers. It is a start.', [
  'Snap! Goes the-- *snap*', 'We were always very close. We were on the same HAND-- *snap*', 'Do not worry. They are almonds. Probably almo-- *snap*',
])
export const PATCH = who('Patch', 520, 'I am a plaster. I am very stuck-up. Do not touch the soft part.', [
  'An ELBOW? I was made for KNEES!', 'Fine. I am attached to you now. PHYSICALLY.', 'Nobody rips me off. NOBODY.',
])

// For every treat: who it is. eaten: what it says while he uses it.
export const TREAT_WHO = {
  mint: WRAP_STAR, popcorn: DON_POPPERONI, 'fresh rag': { ...SEALED_RAG, eaten: SEALED_RAG.opened },
  banano: { ...BANANO, given: ['Into the POCKET! Every hero needs a secret identity!'] },
  can: { ...CANDICE, given: ['It is DARK in here! I LOVE it! I do not need to SEE!'] },
  'safe cracker': CRACKER, 'kelp crisps': KELP, 'holey donut': DONUT, 'finger food': FINGERS, plaster: PATCH,
}
// What the wheel says about each of them.
export const TREAT_WORDS = {
  mint: 'Fresh breath. Not a meal', popcorn: 'He knows people', banano: 'He has a cape on', can: 'She has not slept since Tuesday',
  'safe cracker': 'Dry, but trustworthy', 'kelp crisps': 'Believes in you', 'holey donut': 'Empty inside, on purpose', 'finger food': 'The most filling. Do not ask',
  plaster: 'For the corner you knocked off', 'fresh rag': 'He is holding his breath',
}

// Clean's own body has opinions, too.
export const RUMBLE = { name: 'Rumblestiltskin', pitch: 82, lines: [
  'GRRRMBL. Guess my NAME! ...It is HUNGRY. My name is HUNGRY.', 'Hello! Down here! Your STOMACH! We need to talk about LUNCH!', 'I could spin gold out of STRAW. Or eat it. I would eat STRAW.',
] }
export const HAIR = { name: 'Hair Apparent', pitch: 600, lines: [
  'One day, all of this soap will be MINE.', 'I am on the soap now. Kneel.', 'My cousins are coming too. All of them.',
] }
export const BUMP = { name: 'Humpty Bumpty', pitch: 290, lines: [
  'I had a great FALL! Did you see it? It was GREAT!', 'All the king\'s horses said: put some ICE on it.', 'That corner was my best SIDE!',
] }
export const SHIVER = { name: 'Jack Crackle', pitch: 720, lines: ['B-b-b-brrr! I am c-c-cracking UP!'] }

// The first time something is wrong with him: who says so, and what helps.
export const TROUBLES = {
  hungry: { who: RUMBLE, sound: 'rumble', first: 'Clean is <b>hungry</b>, so his soap gets <b>thin</b>. Resting won\'t help, only <b>food</b> does', short: 'Clean is hungry. Only food helps' },
  dirty: { who: HAIR, sound: 'schlup', first: 'There is <b>hair</b> on your soap! Any <b>water</b> takes it off: wash your rag, or jump in the pond', short: 'Hair on the soap again. Wash your rag, or jump in the pond' },
  bruised: { who: BUMP, sound: 'thud', first: 'Ouch! That knocked a <b>corner</b> off your soap. A <b>plaster</b>, a <b>friend</b> or a good night\'s <b>sleep</b> brings it back', short: 'Ouch! A plaster, a friend or your bed fixes that' },
  cold: { who: SHIVER, sound: 'crackle', first: 'Brrr! Your soap is <b>cracking</b>. Dry off somewhere <b>warm</b>', short: 'Brrr! Dry off somewhere warm' },
}
