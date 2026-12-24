// Auntie Septic, wherever she is: in the street, at home, and with a rattling cap. Plain data, no rules.
import { SEPTIC_TEMPER } from './septicchats.js'
import { RAFFERTY, RUNNER, SEPTIC_AT_HOME, TABLET } from './templelines.js'
import { SEPTIC_DONE, SEPTIC_ROOMS } from './septichome.js'

// The kindest bottle in town. Nothing on her has ever been dirty, and she has forgiven everything that is.
export const AUNTIE_SEPTIC = {
  name: 'Auntie Septic', pitch: 262, poked: ['Oh! A blessing on that little finger. It is FILTHY, dear.', 'Gently, child. I am ninety percent alcohol and ten percent love.', 'Poke away. I forgive you. I forgave you before you did it.'],
  ...SEPTIC_TEMPER,
  ...SEPTIC_AT_HOME,
  ...SEPTIC_ROOMS,
  done: { ...SEPTIC_AT_HOME.done, ...SEPTIC_DONE },
}
export const HALL_LINES = { tablet: TABLET.whileCleaning, mat: RUNNER.whileCleaning, rafters: RAFFERTY.whileCleaning }
