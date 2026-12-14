import {
  GAP_PER_OBSTACLE,
  MAX_SPEED,
  MIN_GAP,
  MIN_SECONDS_BETWEEN_OBSTACLES,
  OBSTACLE_SPACING,
  SPEED_PER_OBSTACLE,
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
 * How hard the game is after clearing a number of obstacles. Beans don't
 * count, so they never make the game harder. Speed and gap change a little per
 * obstacle and then stop at their caps, so it never becomes impossible.
 * Spacing grows at high speed so there's always time to reach the next gap.
 */
export function difficultyFor(obstaclesCleared: number): Difficulty {
  const cleared = Math.max(0, obstaclesCleared);
  const speed = Math.min(MAX_SPEED, START_SPEED + cleared * SPEED_PER_OBSTACLE);
  return {
    speed,
    gap: Math.max(MIN_GAP, START_GAP - cleared * GAP_PER_OBSTACLE),
    spacing: Math.max(OBSTACLE_SPACING, speed * MIN_SECONDS_BETWEEN_OBSTACLES),
  };
}
