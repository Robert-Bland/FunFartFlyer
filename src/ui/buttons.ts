import { WORLD_WIDTH } from '../config';

/** A rectangle in world units. */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The pause button, top-right of the world (already inside the safe area). */
export const PAUSE_BUTTON: Rect = { x: WORLD_WIDTH - 56, y: 12, width: 44, height: 44 };

/** The mute (speaker) button, just left of the pause button. */
// Far enough left that the two buttons' finger slack (6 units each) doesn't overlap.
export const MUTE_BUTTON: Rect = { x: WORLD_WIDTH - 114, y: 12, width: 44, height: 44 };

/** "Faces" button on the title screen, under "Tap to start". */
export const FACES_BUTTON: Rect = { x: WORLD_WIDTH / 2 - 75, y: 440, width: 150, height: 46 };

/** Debug-only invincibility switch, top-left. */
export const INVINCIBLE_BUTTON: Rect = { x: 12, y: 12, width: 132, height: 32 };

/**
 * True when a point is on the button. Touch buttons get a few units of slack
 * around them, because fingers are less precise than the drawing.
 */
export function isInside(rect: Rect, x: number, y: number, slack = 6): boolean {
  return (
    x >= rect.x - slack &&
    x <= rect.x + rect.width + slack &&
    y >= rect.y - slack &&
    y <= rect.y + rect.height + slack
  );
}
