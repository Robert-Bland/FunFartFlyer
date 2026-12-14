/**
 * Things that happened during a game step that something outside the game
 * logic (for now, sound) wants to react to. The game only records them; it
 * never plays sounds itself, which keeps the logic easy to test.
 */
export type GameEvent = 'fart' | 'bean' | 'goldenBean' | 'crash';
