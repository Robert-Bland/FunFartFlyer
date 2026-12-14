import {
  FIRST_OBSTACLE_DISTANCE,
  GROUND_Y,
  MAX_GAP_SHIFT,
  MIN_PAPER_LENGTH,
  MIN_WATER_HEIGHT,
  OBSTACLE_HITBOX_INSET,
  PAPER_WIDTH,
  PLAYER_X,
  TOILET_HEIGHT,
  TOILET_RIM_HEIGHT,
  TOILET_WIDTH,
  WATER_WIDTH,
  WORLD_WIDTH,
} from '../config';
import type { Box } from './collision';
import { difficultyFor } from './difficulty';
import type { Random } from './random';

/**
 * One obstacle: toilet paper hanging from the sky and a toilet spouting water
 * from the ground, with a gap between them to fly through.
 */
export interface Obstacle {
  /** Which obstacle of the run this is: 0 for the first, 1 for the next... */
  index: number;
  /** Horizontal center, in world units. */
  x: number;
  /** Where x was at the previous physics step, for smooth drawing. */
  prevX: number;
  /** Vertical center of the gap. */
  gapY: number;
  /** Height of the gap (set from the difficulty when the obstacle was made). */
  gap: number;
  /** True once the character has fully passed it and the point was given. */
  passed: boolean;
}

/**
 * New obstacles are made out of sight at this x and slide in from the right.
 * Far enough that even wide screens (iPads) don't see them pop into existence.
 */
export const SPAWN_AHEAD_X = WORLD_WIDTH + 300;
/** Obstacles are thrown away once they're this far off the left edge. */
export const DESPAWN_X = -200;

/** Half the width of the widest part of an obstacle (the toilet). */
const HALF_WIDTH = TOILET_WIDTH / 2;

export function gapTop(o: Obstacle): number {
  return o.gapY - o.gap / 2;
}

export function gapBottom(o: Obstacle): number {
  return o.gapY + o.gap / 2;
}

/** Highest and lowest the gap's center can be, so paper and water always show. */
export function gapCenterLimits(gap: number): { min: number; max: number } {
  return {
    min: MIN_PAPER_LENGTH + gap / 2,
    max: GROUND_Y - TOILET_HEIGHT - MIN_WATER_HEIGHT - gap / 2,
  };
}

/**
 * Picks where the next gap goes: somewhere random that's allowed, but never more
 * than MAX_GAP_SHIFT away from the previous gap.
 */
export function pickGapY(previousGapY: number | null, gap: number, random: Random): number {
  const limits = gapCenterLimits(gap);
  if (previousGapY === null) return limits.min + random() * (limits.max - limits.min);

  // The previous gap may sit just outside today's limits (limits move a little
  // as gaps shrink), so first pull it inside, then allow a shift either way.
  const from = Math.min(Math.max(previousGapY, limits.min), limits.max);
  const min = Math.max(limits.min, from - MAX_GAP_SHIFT);
  const max = Math.min(limits.max, from + MAX_GAP_SHIFT);
  return min + random() * (max - min);
}

/**
 * Adds obstacles until one is waiting beyond the spawn line, and returns the
 * new ones. The first one of a run goes FIRST_OBSTACLE_DISTANCE ahead of the
 * character for a warm-up.
 *
 * Difficulty follows obstacles cleared, so obstacle number n is reached with
 * about n obstacles cleared. That means its gap size and its distance from the
 * previous one can be set exactly from difficultyFor(n), even though it's
 * created a few obstacles early.
 */
export function spawnObstacles(obstacles: Obstacle[], random: Random, firstIndex = 0): Obstacle[] {
  const created: Obstacle[] = [];
  for (;;) {
    const last = obstacles[obstacles.length - 1];
    if (last && last.x >= SPAWN_AHEAD_X) return created;
    const index = last ? last.index + 1 : firstIndex;
    const { gap, spacing } = difficultyFor(index);
    const x = last ? last.x + spacing : PLAYER_X + FIRST_OBSTACLE_DISTANCE;
    const gapY = pickGapY(last ? last.gapY : null, gap, random);
    const obstacle: Obstacle = { index, x, prevX: x, gapY, gap, passed: false };
    obstacles.push(obstacle);
    created.push(obstacle);
  }
}

/** Slides every obstacle left and throws away the ones far off screen. */
export function moveObstacles(obstacles: Obstacle[], distance: number): void {
  for (const o of obstacles) {
    o.prevX = o.x;
    o.x -= distance;
  }
  while (obstacles.length > 0 && obstacles[0]!.x < DESPAWN_X) obstacles.shift();
}

/**
 * Marks obstacles the character has fully passed and returns how many were
 * cleared (each is worth 1 point and counts toward difficulty). "Fully
 * passed" means the obstacle's right edge is behind the rearmost part of the
 * character's hitboxes, so you can't score and then still bump into the same
 * toilet.
 */
export function scorePassed(obstacles: Obstacle[], playerRearX: number): number {
  let points = 0;
  for (const o of obstacles) {
    if (!o.passed && o.x + HALF_WIDTH < playerRearX) {
      o.passed = true;
      points++;
    }
  }
  return points;
}

/** A box centered on x, shrunk by the hitbox inset on every side except the bottom. */
function insetBox(x: number, halfWidth: number, top: number, bottom: number): Box {
  const inset = OBSTACLE_HITBOX_INSET;
  return { left: x - halfWidth + inset, top: top + inset, right: x + halfWidth - inset, bottom };
}

/**
 * The hitboxes of one obstacle, each a little smaller than the drawing:
 * the hanging paper, the water column, and the toilet in three parts (tank,
 * bowl, pedestal) so empty space beside the narrow parts never counts as a hit.
 * The sizes match the shapes in render/drawToilet.ts.
 */
export function obstacleHitboxes(o: Obstacle): Box[] {
  const toiletTop = GROUND_Y - TOILET_HEIGHT;
  const rimY = GROUND_Y - TOILET_RIM_HEIGHT;
  return [
    // Paper reaches far above the world so nothing can sneak over it.
    insetBox(o.x, PAPER_WIDTH / 2, -1000, gapTop(o) - OBSTACLE_HITBOX_INSET),
    insetBox(o.x, WATER_WIDTH / 2, gapBottom(o), rimY),
    insetBox(o.x, TOILET_WIDTH * 0.36, toiletTop, toiletTop + 24), // tank
    insetBox(o.x, HALF_WIDTH, rimY - 9, rimY + 14), // seat and the wide part of the bowl
    insetBox(o.x, 15, rimY + 14, GROUND_Y), // narrow bottom of the bowl and pedestal
  ];
}
