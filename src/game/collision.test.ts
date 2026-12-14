import { describe, expect, it } from 'vitest';
import { GROUND_Y, HITBOX_SCALE, PLAYER_RADIUS, PLAYER_X } from '../config';
import { circleHitsBox, hitsCeiling, hitsGround, playerHitbox, playerHitboxes } from './collision';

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

  it('a circle touching a box is a hit, and one just beside it is not', () => {
    const box = { left: 100, top: 100, right: 140, bottom: 300 };
    expect(circleHitsBox({ x: 95, y: 200, radius: 10 }, box)).toBe(true); // overlaps the side
    expect(circleHitsBox({ x: 85, y: 200, radius: 10 }, box)).toBe(false); // 5 units clear
    // Near a corner, the round shape matters: diagonally 10.6 units away is a miss.
    expect(circleHitsBox({ x: 92.5, y: 92.5, radius: 10 }, box)).toBe(false);
    expect(circleHitsBox({ x: 120, y: 200, radius: 5 }, box)).toBe(true); // fully inside
  });

  it('the body has its own hitbox, behind and below the head', () => {
    const [head, body] = playerHitboxes(PLAYER_X, 200, 0);
    expect(head).toBeDefined();
    expect(body!.x).toBeLessThan(head!.x);
    expect(body!.y).toBeGreaterThan(head!.y);
    expect(body!.radius).toBeLessThan(head!.radius);
  });

  it('the body hitbox swings with the tilt', () => {
    const level = playerHitboxes(PLAYER_X, 200, 0)[1]!;
    const noseDown = playerHitboxes(PLAYER_X, 200, 0.5)[1]!;
    expect(noseDown.y).not.toBeCloseTo(level.y);
  });

  it('the top of the screen is a crash, but the drawn edge alone is not', () => {
    expect(hitsCeiling(playerHitbox(PLAYER_X, PLAYER_RADIUS))).toBe(false);
    expect(hitsCeiling(playerHitbox(PLAYER_X, PLAYER_RADIUS * HITBOX_SCALE))).toBe(true);
    expect(hitsCeiling(playerHitbox(PLAYER_X, -10))).toBe(true);
  });
});
