import { describe, expect, it } from 'vitest';
import { FLAP_VELOCITY, MAX_FALL_SPEED, MAX_TILT } from '../config';
import { applyFlap, applyGravity, tiltForSpeed } from './physics';

describe('physics', () => {
  it('gravity makes a resting body fall', () => {
    const body = { y: 100, vy: 0 };
    applyGravity(body, 0.1);
    expect(body.vy).toBeGreaterThan(0);
    expect(body.y).toBeGreaterThan(100);
  });

  it('falling speed never goes past the cap', () => {
    const body = { y: 0, vy: 0 };
    for (let i = 0; i < 1000; i++) applyGravity(body, 1 / 120);
    expect(body.vy).toBe(MAX_FALL_SPEED);
  });

  it('a flap gives the same hop no matter how fast you were falling', () => {
    const slow = { y: 0, vy: 10 };
    const fast = { y: 0, vy: MAX_FALL_SPEED };
    applyFlap(slow);
    applyFlap(fast);
    expect(slow.vy).toBe(FLAP_VELOCITY);
    expect(fast.vy).toBe(FLAP_VELOCITY);
    expect(FLAP_VELOCITY).toBeLessThan(0); // negative is up
  });

  it('tilt stays within limits', () => {
    expect(tiltForSpeed(100000)).toBe(MAX_TILT);
    expect(tiltForSpeed(-100000)).toBe(-MAX_TILT);
    expect(tiltForSpeed(0)).toBe(0);
  });
});
