import { describe, expect, it } from 'vitest';
import { WORLD_WIDTH } from '../config';
import { MUTE_BUTTON, PAUSE_BUTTON, isInside } from './buttons';

describe('buttons', () => {
  it('a tap on the pause button counts', () => {
    const cx = PAUSE_BUTTON.x + PAUSE_BUTTON.width / 2;
    const cy = PAUSE_BUTTON.y + PAUSE_BUTTON.height / 2;
    expect(isInside(PAUSE_BUTTON, cx, cy)).toBe(true);
  });

  it('a tap a few units outside still counts, because fingers are big', () => {
    expect(isInside(PAUSE_BUTTON, PAUSE_BUTTON.x - 4, PAUSE_BUTTON.y)).toBe(true);
  });

  it('the mute and pause buttons never both claim the same tap', () => {
    for (let x = 200; x <= 360; x += 0.5) {
      const y = PAUSE_BUTTON.y + PAUSE_BUTTON.height / 2;
      expect(isInside(MUTE_BUTTON, x, y) && isInside(PAUSE_BUTTON, x, y)).toBe(false);
    }
  });

  it('the mute button stays clear of the score in the middle', () => {
    // The score is drawn at the center, about 40 units either side for 3 digits.
    expect(MUTE_BUTTON.x).toBeGreaterThan(WORLD_WIDTH / 2 + 40);
  });

  it('a tap in the middle of the screen does not', () => {
    expect(isInside(PAUSE_BUTTON, 180, 320)).toBe(false);
  });
});
