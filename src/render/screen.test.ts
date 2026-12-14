import { describe, expect, it } from 'vitest';
import { WORLD_HEIGHT, WORLD_WIDTH } from '../config';
import { computeLayout, cssToWorld } from './screen';

const noInsets = { top: 0, right: 0, bottom: 0, left: 0 };

describe('screen layout', () => {
  it('a tall phone fits the world width and pins the world to the top of the safe area', () => {
    const insets = { top: 47, right: 0, bottom: 34, left: 0 };
    const layout = computeLayout(390, 844, insets, true);
    expect(layout.scale).toBeCloseTo(390 / WORLD_WIDTH);
    expect(layout.offsetY).toBe(47);
    expect(layout.showRotateMessage).toBe(false);
    // The whole world fits above the home indicator.
    expect(layout.offsetY + WORLD_HEIGHT * layout.scale).toBeLessThanOrEqual(844 - 34);
  });

  it('every screen sees the whole world width, never more or less of the level ahead', () => {
    for (const [w, h] of [[375, 667], [390, 844], [430, 932], [768, 1024]] as const) {
      const layout = computeLayout(w, h, noInsets, true);
      const topLeft = cssToWorld(layout, layout.offsetX, layout.offsetY);
      expect(topLeft.x).toBeCloseTo(0);
      expect(topLeft.y).toBeCloseTo(0);
      expect(layout.view.left).toBeLessThanOrEqual(0);
      expect(layout.view.right).toBeGreaterThanOrEqual(WORLD_WIDTH);
    }
  });

  it('a phone held sideways shows the rotate message', () => {
    expect(computeLayout(844, 390, noInsets, true).showRotateMessage).toBe(true);
  });

  it('a desktop window gets a centered portrait frame, not the rotate message', () => {
    const layout = computeLayout(1920, 1080, noInsets, false);
    expect(layout.showRotateMessage).toBe(false);
    expect(layout.cssWidth).toBeLessThan(layout.cssHeight);
    expect(layout.cssHeight).toBe(1080);
  });
});
