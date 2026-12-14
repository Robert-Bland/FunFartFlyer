import {
  BEAN_BETWEEN_CHANCE,
  BEAN_CHANCE,
  BEAN_EDGE_MARGIN,
  BEAN_PICKUP_RADIUS,
  BEAN_POINTS,
  GOLDEN_BEAN_CHANCE,
  GOLDEN_BEAN_POINTS,
  REGULAR_BEAN_SPREAD,
} from '../config';
import type { Circle } from './collision';
import { DESPAWN_X, type Obstacle } from './obstacles';
import type { Random } from './random';

export type BeanKind = 'regular' | 'golden';

/** A bean floating in the world, waiting to be collected. */
export interface Bean {
  kind: BeanKind;
  x: number;
  /** Where x was at the previous physics step, for smooth drawing. */
  prevX: number;
  y: number;
}

export function beanPoints(kind: BeanKind): number {
  return kind === 'golden' ? GOLDEN_BEAN_POINTS : BEAN_POINTS;
}

/**
 * How far from the gap's center a bean may sit and still leave room to grab it
 * without touching the paper or the water.
 */
export function safeBeanOffset(gap: number): number {
  return Math.max(0, gap / 2 - BEAN_EDGE_MARGIN);
}

/**
 * Maybe makes a bean to go with a new obstacle. `previous` is the obstacle
 * before it (if any), used for beans that sit between two obstacles.
 * Returns null when this obstacle gets no bean.
 */
export function makeBean(obstacle: Obstacle, previous: Obstacle | undefined, random: Random): Bean | null {
  if (random() >= BEAN_CHANCE) return null;

  const kind: BeanKind = random() < GOLDEN_BEAN_CHANCE ? 'golden' : 'regular';
  const safe = safeBeanOffset(obstacle.gap);
  const side = random() < 0.5 ? -1 : 1;
  const amount = random();

  if (kind === 'golden') {
    // Off-center for a bit of risk, but still inside the safe range.
    const offset = side * safe * (REGULAR_BEAN_SPREAD + (1 - REGULAR_BEAN_SPREAD) * amount);
    return { kind, x: obstacle.x, prevX: obstacle.x, y: obstacle.gapY + offset };
  }

  if (previous && random() < BEAN_BETWEEN_CHANCE) {
    // Halfway between two obstacles, at a height between their gaps: a natural
    // stepping stone on the way from one gap to the next.
    const x = (previous.x + obstacle.x) / 2;
    return { kind, x, prevX: x, y: (previous.gapY + obstacle.gapY) / 2 };
  }

  const offset = side * safe * REGULAR_BEAN_SPREAD * amount;
  return { kind, x: obstacle.x, prevX: obstacle.x, y: obstacle.gapY + offset };
}

/** Slides beans left with the world and throws away ones far off screen. */
export function moveBeans(beans: Bean[], distance: number): void {
  for (const bean of beans) {
    bean.prevX = bean.x;
    bean.x -= distance;
  }
  while (beans.length > 0 && beans[0]!.x < DESPAWN_X) beans.shift();
}

/** True when any of the character's hitboxes reaches the bean. */
export function touchesBean(circles: Circle[], bean: Bean): boolean {
  return circles.some((c) => {
    const reach = c.radius + BEAN_PICKUP_RADIUS;
    const dx = c.x - bean.x;
    const dy = c.y - bean.y;
    return dx * dx + dy * dy < reach * reach;
  });
}

/**
 * Removes every bean the character is touching and returns them, so the game
 * can add their points and show a "+2" / "+5".
 */
export function collectBeans(beans: Bean[], circles: Circle[]): Bean[] {
  const collected = beans.filter((bean) => touchesBean(circles, bean));
  if (collected.length > 0) {
    const remaining = beans.filter((bean) => !collected.includes(bean));
    beans.length = 0;
    beans.push(...remaining);
  }
  return collected;
}
