import {
  GAP_PER_POINT,
  MAX_SPEED,
  MIN_GAP,
  SPEED_PER_POINT,
  START_GAP,
  START_SPEED,
} from '../config';

export interface Difficulty {
  /** Scroll speed in units per second. */
  speed: number;
  /** Height of the gap between toilet paper and water. */
  gap: number;
}

/**
 * How hard the game is at a given score. Both values change a little per
 * point and then stop at their caps, so it never becomes impossible.
 */
export function difficultyFor(score: number): Difficulty {
  const points = Math.max(0, score);
  return {
    speed: Math.min(MAX_SPEED, START_SPEED + points * SPEED_PER_POINT),
    gap: Math.max(MIN_GAP, START_GAP - points * GAP_PER_POINT),
  };
}
