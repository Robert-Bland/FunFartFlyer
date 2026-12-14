import { describe, expect, it } from 'vitest';
import {
  FIRST_OBSTACLE_DISTANCE,
  GROUND_Y,
  MAX_GAP_SHIFT,
  MIN_GAP,
  OBSTACLE_SPACING,
  PLAYER_X,
  START_GAP,
  TOILET_HEIGHT,
  TOILET_RIM_HEIGHT,
  TOILET_WIDTH,
} from '../config';
import { circleHitsBox } from './collision';
import { difficultyFor } from './difficulty';
import {
  DESPAWN_X,
  SPAWN_AHEAD_X,
  gapCenterLimits,
  moveObstacles,
  obstacleHitboxes,
  pickGapY,
  scorePassed,
  spawnObstacles,
  type Obstacle,
} from './obstacles';
import { createRandom } from './random';

function obstacleAt(x: number): Obstacle {
  return { index: 0, x, prevX: x, gapY: 300, gap: START_GAP, passed: false };
}

describe('spawning', () => {
  it('the first obstacle comes after a warm-up distance', () => {
    const obstacles: Obstacle[] = [];
    spawnObstacles(obstacles, createRandom(1));
    expect(obstacles[0]!.x).toBe(PLAYER_X + FIRST_OBSTACLE_DISTANCE);
  });

  it('keeps obstacles evenly spaced, with one waiting off screen', () => {
    const obstacles: Obstacle[] = [];
    spawnObstacles(obstacles, createRandom(1));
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

  it("each obstacle's gap and spacing come from the difficulty for its number", () => {
    const obstacles: Obstacle[] = [];
    spawnObstacles(obstacles, createRandom(2), 50);
    expect(obstacles[0]!.index).toBe(50);
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i]!;
      expect(o.index).toBe(50 + i);
      expect(o.gap).toBe(difficultyFor(o.index).gap);
      if (i > 0) expect(o.x - obstacles[i - 1]!.x).toBeCloseTo(difficultyFor(o.index).spacing);
    }
  });

  it('the same seed gives the same run', () => {
    const a: Obstacle[] = [];
    const b: Obstacle[] = [];
    spawnObstacles(a, createRandom(7));
    spawnObstacles(b, createRandom(7));
    expect(a.map((o) => o.gapY)).toEqual(b.map((o) => o.gapY));
  });
});

describe('obstacle hitboxes', () => {
  it('empty space beside the narrow tank and pedestal is not a hit', () => {
    const o = obstacleAt(200);
    const boxes = obstacleHitboxes(o);
    const hits = (x: number, y: number): boolean =>
      boxes.some((b) => circleHitsBox({ x, y, radius: 1 }, b));
    const toiletTop = GROUND_Y - TOILET_HEIGHT;
    // Top corner beside the tank: nothing is drawn there.
    expect(hits(200 + TOILET_WIDTH / 2 - 3, toiletTop + 3)).toBe(false);
    // Low down beside the pedestal: also empty.
    expect(hits(200 + TOILET_WIDTH / 2 - 6, GROUND_Y - 5)).toBe(false);
    // The middle of the bowl is solid.
    expect(hits(200, GROUND_Y - TOILET_RIM_HEIGHT + 5)).toBe(true);
  });

  it('every box is inside the drawn obstacle width', () => {
    for (const b of obstacleHitboxes(obstacleAt(200))) {
      expect(b.left).toBeGreaterThan(200 - TOILET_WIDTH / 2);
      expect(b.right).toBeLessThan(200 + TOILET_WIDTH / 2);
    }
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
