// What somebody in a crew looks like and what they're called: the color of their soap, what they do with their foam, and what they smell of. Plain data.
export const SOAPS = [0xc4f5de, 0xffc9d6, 0xd9ccfb, 0xffe08a, 0xb5e3ff, 0xffb48f]
export const FOAMS = ['curls', 'mohawk', 'bun', 'cloud', 'pigtails']
// The scent is also the name. puff: the color of the little clouds they leave behind.
export const SCENTS = [
  { name: 'Lemony', puff: 0xfff07a }, { name: 'Minty', puff: 0x9ff5cf }, { name: 'Lavender', puff: 0xc9a9ff }, { name: 'Peachy', puff: 0xffb38a },
  { name: 'Rosie', puff: 0xff9cc0 }, { name: 'Piney', puff: 0x8fd48a }, { name: 'Coconut', puff: 0xfff6e6 }, { name: 'Salty', puff: 0x9fd8ff },
]

const whole = (value, list) => (Number.isInteger(value) && value >= 0 && value < list.length ? value : 0)
// [soap, foam, scent]. Whatever another computer says, this always makes sense.
export const readLook = (was) => [SOAPS, FOAMS, SCENTS].map((list, i) => whole(Array.isArray(was) ? was[i] : 0, list))
export const anyLook = (random = Math.random) => [SOAPS, FOAMS, SCENTS].map((list) => Math.floor(random() * list.length))
export const nameOf = (look) => SCENTS[readLook(look)[2]].name

// Two of them can smell the same. taken: the names of everybody else.
export function called(look, taken = []) {
  const name = nameOf(look)
  if (!taken.includes(name)) return name
  return ['Extra', 'Double', 'Triple', 'Ultra'].map((more) => `${more} ${name}`).find((each) => !taken.includes(each)) ?? name
}
