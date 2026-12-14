import { describe, expect, it } from 'vitest';
import { MAX_FRAME_TIME } from '../config';
import { STEP_SECONDS, advanceClock } from './loop';

/** Simulates `seconds` of frames at a given refresh rate; returns total physics steps. */
function stepsAt(refreshRate: number, seconds: number): number {
  let accumulator = 0;
  let steps = 0;
  for (let i = 0; i < refreshRate * seconds; i++) {
    const result = advanceClock(accumulator, 1 / refreshRate);
    accumulator = result.accumulator;
    steps += result.steps;
  }
  return steps;
}

describe('fixed timestep clock', () => {
  it('runs the same amount of physics on 60Hz and 120Hz screens', () => {
    const at60 = stepsAt(60, 2);
    const at120 = stepsAt(120, 2);
    expect(Math.abs(at60 - at120)).toBeLessThanOrEqual(1);
    expect(Math.abs(at60 - 2 / STEP_SECONDS)).toBeLessThanOrEqual(1);
  });

  it('carries leftover time to the next frame', () => {
    const result = advanceClock(0, STEP_SECONDS * 1.5);
    expect(result.steps).toBe(1);
    expect(result.accumulator).toBeCloseTo(STEP_SECONDS * 0.5);
    expect(result.alpha).toBeCloseTo(0.5);
  });

  it('a long hiccup is capped instead of running a burst of physics', () => {
    const result = advanceClock(0, 10);
    expect(result.steps).toBeLessThanOrEqual(Math.ceil(MAX_FRAME_TIME / STEP_SECONDS));
  });
});
