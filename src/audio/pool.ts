import type { Random } from '../game/random';

/**
 * Picks which of `count` sounds to play next, at random but never the same one
 * twice in a row (hearing the same fart back to back sounds robotic).
 */
export function pickNext(count: number, last: number | null, random: Random): number {
  if (count <= 1) return 0;
  if (last === null || last < 0 || last >= count) return Math.floor(random() * count);
  // Pick from the other count - 1 sounds, then skip over the last one.
  const pick = Math.floor(random() * (count - 1));
  return pick >= last ? pick + 1 : pick;
}
