import { describe, expect, it } from 'vitest';
import {
  BEAN_CHANCE,
  BEAN_PICKUP_RADIUS,
  BEAN_RADIUS,
  GOLDEN_BEAN_CHANCE,
  GOLDEN_BEAN_POINTS,
  BEAN_POINTS,
  MAX_TILT,
  MIN_GAP,
  PLAYER_X,
  START_GAP,
} from '../config';
import {
  beanPoints,
  collectBeans,
  makeBean,
  moveBeans,
  safeBeanOffset,
  touchesBean,
  type Bean,
} from './beans';
import { circleHitsBox, playerHitboxes } from './collision';
import { DESPAWN_X, gapBottom, gapTop, obstacleHitboxes, type Obstacle } from './obstacles';
import { createRandom } from './random';

function obstacle(x: number, gapY: number, gap = START_GAP): Obstacle {
  return { index: 0, x, prevX: x, gapY, gap, passed: false };
}

function bean(x: number, y: number, kind: Bean['kind'] = 'regular'): Bean {
  return { kind, x, prevX: x, y };
}

describe('bean points', () => {
  it('regular beans are worth 2 and golden beans 5', () => {
    expect(BEAN_POINTS).toBe(2);
    expect(GOLDEN_BEAN_POINTS).toBe(5);
    expect(beanPoints('regular')).toBe(2);
    expect(beanPoints('golden')).toBe(5);
  });
});

describe('placing beans', () => {
  it('beans in a gap always leave room to grab them safely', () => {
    const random = createRandom(11);
    for (const gap of [START_GAP, MIN_GAP]) {
      for (let i = 0; i < 3000; i++) {
        const o = obstacle(400, 300, gap);
        const b = makeBean(o, undefined, random);
        if (!b) continue;
        expect(b.x).toBe(o.x);
        const offset = Math.abs(b.y - o.gapY);
        expect(offset).toBeLessThanOrEqual(safeBeanOffset(gap) + 1e-9);
        // The whole drawn bean is inside the gap with room to spare.
        expect(b.y - BEAN_RADIUS).toBeGreaterThan(gapTop(o) + 20);
        expect(b.y + BEAN_RADIUS).toBeLessThan(gapBottom(o) - 20);
      }
    }
  });

  it('flying right through the riskiest bean spot never touches the obstacle', () => {
    // Worst case: smallest gap, bean as far from the center as allowed, and the
    // character centered on the bean while tilted any way it can tilt.
    const o = obstacle(PLAYER_X, 300, MIN_GAP);
    const boxes = obstacleHitboxes(o);
    for (const side of [-1, 1]) {
      const beanY = o.gapY + side * safeBeanOffset(MIN_GAP);
      for (const tilt of [-MAX_TILT, 0, MAX_TILT]) {
        const circles = playerHitboxes(PLAYER_X, beanY, tilt);
        const hit = circles.some((c) => boxes.some((box) => circleHitsBox(c, box)));
        expect(hit, `side ${side}, tilt ${tilt}`).toBe(false);
      }
    }
  });

  it('beans between obstacles sit halfway, at a height between the two gaps', () => {
    const random = createRandom(5);
    const previous = obstacle(100, 200);
    const next = obstacle(330, 400);
    let found = 0;
    for (let i = 0; i < 2000; i++) {
      const b = makeBean(next, previous, random);
      if (b && b.x !== next.x) {
        found++;
        expect(b.x).toBe(215);
        expect(b.y).toBe(300);
        expect(b.kind).toBe('regular');
      }
    }
    expect(found).toBeGreaterThan(0);
  });

  it('about the right share of obstacles get beans, and about 1 in 10 beans is golden', () => {
    const random = createRandom(99);
    const tries = 20000;
    let beans = 0;
    let golden = 0;
    for (let i = 0; i < tries; i++) {
      const b = makeBean(obstacle(400, 300), obstacle(170, 300), random);
      if (!b) continue;
      beans++;
      if (b.kind === 'golden') golden++;
    }
    expect(beans / tries).toBeCloseTo(BEAN_CHANCE, 1);
    expect(golden / beans).toBeCloseTo(GOLDEN_BEAN_CHANCE, 1);
  });
});

describe('collecting beans', () => {
  const circles = playerHitboxes(PLAYER_X, 300, 0);

  it('touching a bean collects it, once', () => {
    const beans = [bean(PLAYER_X + 10, 300), bean(PLAYER_X + 200, 300)];
    const got = collectBeans(beans, circles);
    expect(got).toHaveLength(1);
    expect(beans).toHaveLength(1); // the far one is still there
    expect(collectBeans(beans, circles)).toHaveLength(0);
  });

  it('just grazing a bean still counts (pickup reach is bigger than the drawing)', () => {
    expect(BEAN_PICKUP_RADIUS).toBeGreaterThan(BEAN_RADIUS);
    const head = circles[0]!;
    // Drawn edges don't touch, but the generous reach does.
    const gapBetweenDrawings = 3;
    const b = bean(head.x + head.radius + BEAN_RADIUS + gapBetweenDrawings, head.y);
    expect(touchesBean(circles, b)).toBe(true);
  });

  it('a bean clearly away from the character is not collected', () => {
    expect(touchesBean(circles, bean(PLAYER_X, 300 - 80))).toBe(false);
  });
});

describe('moving beans', () => {
  it('slides beans left and throws away ones far off screen', () => {
    const beans = [bean(DESPAWN_X + 5, 300), bean(300, 300)];
    moveBeans(beans, 10);
    expect(beans).toHaveLength(1);
    expect(beans[0]!.x).toBe(290);
    expect(beans[0]!.prevX).toBe(300);
  });
});
