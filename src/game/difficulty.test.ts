import { describe, expect, it } from 'vitest';
import {
  MAX_SPEED,
  MIN_GAP,
  MIN_SECONDS_BETWEEN_OBSTACLES,
  OBSTACLE_SPACING,
  START_GAP,
  START_SPEED,
} from '../config';
import { difficultyFor } from './difficulty';

describe('difficulty', () => {
  it('starts at the starting values', () => {
    expect(difficultyFor(0)).toEqual({ speed: START_SPEED, gap: START_GAP, spacing: OBSTACLE_SPACING });
  });

  it('gets a little harder with each point', () => {
    const early = difficultyFor(5);
    expect(early.speed).toBeGreaterThan(START_SPEED);
    expect(early.gap).toBeLessThan(START_GAP);
  });

  it('never goes past the caps, even at huge scores', () => {
    for (const score of [50, 100, 1000, 10000]) {
      const d = difficultyFor(score);
      expect(d.speed).toBeLessThanOrEqual(MAX_SPEED);
      expect(d.gap).toBeGreaterThanOrEqual(MIN_GAP);
    }
    const max = difficultyFor(10000);
    expect(max.speed).toBe(MAX_SPEED);
    expect(max.gap).toBe(MIN_GAP);
  });

  it('never gets easier as the score rises', () => {
    let previous = difficultyFor(0);
    for (let score = 1; score < 200; score++) {
      const d = difficultyFor(score);
      expect(d.speed).toBeGreaterThanOrEqual(previous.speed);
      expect(d.gap).toBeLessThanOrEqual(previous.gap);
      previous = d;
    }
  });

  it('always leaves enough time between obstacles, even at top speed', () => {
    for (const score of [0, 20, 40, 60, 10000]) {
      const d = difficultyFor(score);
      expect(d.spacing / d.speed).toBeGreaterThanOrEqual(MIN_SECONDS_BETWEEN_OBSTACLES - 1e-9);
      expect(d.spacing).toBeGreaterThanOrEqual(OBSTACLE_SPACING);
    }
  });

  it('the smallest gap still leaves plenty of room for the character', () => {
    // Head hitbox is 36 units tall; the gap should be several times that.
    expect(MIN_GAP).toBeGreaterThan(36 * 3);
  });
});
