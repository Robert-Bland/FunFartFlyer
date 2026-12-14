import { describe, expect, it } from 'vitest';
import { PAUSE_BUTTON, isInside } from './buttons';

describe('buttons', () => {
  it('a tap on the pause button counts', () => {
    const cx = PAUSE_BUTTON.x + PAUSE_BUTTON.width / 2;
    const cy = PAUSE_BUTTON.y + PAUSE_BUTTON.height / 2;
    expect(isInside(PAUSE_BUTTON, cx, cy)).toBe(true);
  });

  it('a tap a few units outside still counts, because fingers are big', () => {
    expect(isInside(PAUSE_BUTTON, PAUSE_BUTTON.x - 4, PAUSE_BUTTON.y)).toBe(true);
  });

  it('a tap in the middle of the screen does not', () => {
    expect(isInside(PAUSE_BUTTON, 180, 320)).toBe(false);
  });
});
