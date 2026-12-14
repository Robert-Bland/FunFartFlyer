import { describe, expect, it } from 'vitest';
import { GROUND_Y, HITBOX_SCALE, PLAYER_RADIUS, PLAYER_X } from '../config';
import { hitsCeiling, hitsGround, playerHitbox } from './collision';

describe('collision', () => {
  it('the hitbox is smaller than the drawing', () => {
    expect(HITBOX_SCALE).toBeLessThan(1);
    expect(playerHitbox(PLAYER_X, 100).radius).toBeLessThan(PLAYER_RADIUS);
  });

  it('touching the ground with the drawn edge only is a lucky near miss', () => {
    // The drawn head just reaches the grass, but the smaller hitbox doesn't.
    const y = GROUND_Y - PLAYER_RADIUS;
    expect(hitsGround(playerHitbox(PLAYER_X, y))).toBe(false);
  });

  it('overlapping the ground with the hitbox is a crash', () => {
    const y = GROUND_Y - PLAYER_RADIUS * HITBOX_SCALE;
    expect(hitsGround(playerHitbox(PLAYER_X, y))).toBe(true);
    expect(hitsGround(playerHitbox(PLAYER_X, GROUND_Y + 50))).toBe(true);
  });

  it('flying in the middle of the sky hits nothing', () => {
    const box = playerHitbox(PLAYER_X, GROUND_Y / 2);
    expect(hitsGround(box)).toBe(false);
    expect(hitsCeiling(box)).toBe(false);
  });

  it('the top of the screen is a crash, but the drawn edge alone is not', () => {
    expect(hitsCeiling(playerHitbox(PLAYER_X, PLAYER_RADIUS))).toBe(false);
    expect(hitsCeiling(playerHitbox(PLAYER_X, PLAYER_RADIUS * HITBOX_SCALE))).toBe(true);
    expect(hitsCeiling(playerHitbox(PLAYER_X, -10))).toBe(true);
  });
});
