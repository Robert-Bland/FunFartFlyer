import { describe, expect, it } from 'vitest';
import {
  FIRST_OBSTACLE_DISTANCE,
  MAX_GAP_SHIFT,
  MIN_GAP,
  OBSTACLE_SPACING,
  PLAYER_X,
  START_GAP,
  TOILET_WIDTH,
} from '../config';
import {
  DESPAWN_X,
  SPAWN_AHEAD_X,
  gapCenterLimits,
  moveObstacles,
  pickGapY,
  scorePassed,
  spawnObstacles,
  type Obstacle,
} from './obstacles';
import { createRandom } from './random';

function obstacleAt(x: number): Obstacle {
  return { x, prevX: x, gapY: 300, gap: START_GAP, passed: false };
}

describe('spawning', () => {
  it('the first obstacle comes after a warm-up distance', () => {
    const obstacles: Obstacle[] = [];
    spawnObstacles(obstacles, START_GAP, createRandom(1));
    expect(obstacles[0]!.x).toBe(PLAYER_X + FIRST_OBSTACLE_DISTANCE);
  });

  it('keeps obstacles evenly spaced, with one waiting off screen', () => {
    const obstacles: Obstacle[] = [];
    spawnObstacles(obstacles, START_GAP, createRandom(1));
    for (let i = 1; i < obstacles.length; i++) {
      expect(obstacles[i]!.x - obstacles[i - 1]!.x).toBe(OBSTACLE_SPACING);
    }
    expect(obstacles[obstacles.length - 1]!.x).toBeGreaterThanOrEqual(SPAWN_AHEAD_X);
  });

  it('gaps always leave paper and water showing, and never jump too far', () => {
    const random = createRandom(42);
    for (const gap of [START_GAP, 165, MIN_GAP]) {
      const limits = gapCenterLimits(gap);
      let previous: number | null = null;
      for (let i = 0; i < 2000; i++) {
        const y = pickGapY(previous, gap, random);
        expect(y).toBeGreaterThanOrEqual(limits.min);
        expect(y).toBeLessThanOrEqual(limits.max);
        if (previous !== null) expect(Math.abs(y - previous)).toBeLessThanOrEqual(MAX_GAP_SHIFT);
        previous = y;
      }
    }
  });

  it('a previous gap outside the limits is pulled back inside', () => {
    const limits = gapCenterLimits(MIN_GAP);
    const y = pickGapY(limits.max + 100, MIN_GAP, createRandom(3));
    expect(y).toBeLessThanOrEqual(limits.max);
    expect(y).toBeGreaterThanOrEqual(limits.min);
  });

  it('the same seed gives the same run', () => {
    const a: Obstacle[] = [];
    const b: Obstacle[] = [];
    spawnObstacles(a, START_GAP, createRandom(7));
    spawnObstacles(b, START_GAP, createRandom(7));
    expect(a.map((o) => o.gapY)).toEqual(b.map((o) => o.gapY));
  });
});

describe('moving', () => {
  it('slides obstacles left and throws away ones far off screen', () => {
    const obstacles = [obstacleAt(DESPAWN_X + 5), obstacleAt(300)];
    moveObstacles(obstacles, 10);
    expect(obstacles).toHaveLength(1);
    expect(obstacles[0]!.x).toBe(290);
    expect(obstacles[0]!.prevX).toBe(300);
  });
});

describe('scoring', () => {
  it('gives 1 point once the obstacle is fully behind the character', () => {
    const rearX = PLAYER_X - 30;
    const obstacles = [obstacleAt(rearX - TOILET_WIDTH / 2 + 1)];
    expect(scorePassed(obstacles, rearX)).toBe(0); // still overlapping the rear
    obstacles[0]!.x -= 2;
    expect(scorePassed(obstacles, rearX)).toBe(1);
  });

  it('never scores the same obstacle twice', () => {
    const obstacles = [obstacleAt(0)];
    expect(scorePassed(obstacles, 100)).toBe(1);
    expect(scorePassed(obstacles, 100)).toBe(0);
  });

  it('scores each obstacle passed', () => {
    const obstacles = [obstacleAt(-50), obstacleAt(0), obstacleAt(500)];
    expect(scorePassed(obstacles, 100)).toBe(2);
  });
});
