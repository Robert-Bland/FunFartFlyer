import {
  GAP_PER_POINT,
  MAX_SPEED,
  MIN_GAP,
  MIN_SECONDS_BETWEEN_OBSTACLES,
  OBSTACLE_SPACING,
  SPEED_PER_POINT,
  START_GAP,
  START_SPEED,
} from '../config';

export interface Difficulty {
  /** Scroll speed in units per second. */
  speed: number;
  /** Height of the gap between toilet paper and water. */
  gap: number;
  /** Distance from one obstacle to the next. */
  spacing: number;
}

/**
 * How hard the game is at a given score. Speed and gap change a little per
 * point and then stop at their caps, so it never becomes impossible. Spacing
 * grows at high speed so there's always time to reach the next gap.
 */
export function difficultyFor(score: number): Difficulty {
  const points = Math.max(0, score);
  const speed = Math.min(MAX_SPEED, START_SPEED + points * SPEED_PER_POINT);
  return {
    speed,
    gap: Math.max(MIN_GAP, START_GAP - points * GAP_PER_POINT),
    spacing: Math.max(OBSTACLE_SPACING, speed * MIN_SECONDS_BETWEEN_OBSTACLES),
  };
}
