// The only thing that helps against holy hiccups is a good fright. Plain numbers, no graphics.

const WORKS = { behind: 0.27, ahead: 0.08 } // how much of the hiccups one BOO scares away
const BACK = 1.15 // radians: this far around is still behind her
const FRONT = 2.5

// from: which way somebody comes at her: 0 is right behind her back, and half a turn is face to face.
const seen = (from) => Math.min(1, Math.max(0, (Math.abs(Math.atan2(Math.sin(from), Math.cos(from))) - BACK) / (FRONT - BACK)))
export const boo = (from) => WORKS.behind + (WORKS.ahead - WORKS.behind) * seen(from)
export const sneaky = (from) => seen(from) < 0.35
// How fast she turns around to somebody she hears, by how fast they move in meters a second.
export const ears = (speed) => 0.12 + 3.4 * (speed / 4.5) ** 3
