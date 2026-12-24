// What Sir Plus has too much of, and how far away the sports car is. Plain data and a bit of arithmetic, no graphics.

// plus: what he throws in for free, because of his name. tool: it cleans. gives: it goes in Clean's pocket, and there's always more of it. home: it goes to his family's house, and stays there.
// The tools come first, in the order he'll need them.
export const WARES = [
  { id: 'power washer', price: 40, tool: 'washer', plus: 'mint' },
  { id: 'long duster', price: 10, tool: 'duster', plus: 'mint' },
  { id: 'mint', price: 2, gives: 'mint' },
  { id: 'fresh rag', price: 3, gives: 'fresh rag' },
  { id: 'plaster', price: 3, gives: 'plaster' },
  { id: 'whoopee cushion', price: 6, home: true, plus: 'mint' },
  { id: 'garden gnome', price: 9, home: true, plus: 'mint' },
  { id: 'lawn flamingo', price: 14, home: true, plus: 'mint' },
  { id: 'magic plant', price: 18, home: true, plus: 'mint' },
  { id: 'toaster', price: 24, home: true, plus: 'mint' },
  { id: 'bubble lamp', price: 30, home: true, plus: 'mint' },
  { id: 'mirror ball', price: 45, home: true, plus: 'mint' },
  { id: 'trampoline', price: 75, home: true, plus: 'mint' },
]

// One level better than Cleaner's.
export const CAR = 100000
// The signs along the way. Each stretch is ten times as long as the one before, so the first ones go by quickly.
export const milestones = [10, 100, 1000, 10000, CAR]
// How far along that road some money gets you, from 0 to 1.
export const howFar = (money) => Math.min(1, Math.log10(1 + Math.max(0, money)) / Math.log10(1 + CAR))
