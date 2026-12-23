// What a player does with a dirty tool, for tests about something else.
export function freshen(game, tool) {
  if (tool === 'rag') return game.washRag() && game.takeRag()
  if (game.binFullness() === 1) takeOut(game)
  game.empty(tool)
}
export const takeOut = (game) => game.liftBin() && game.emptyBin()
