import { MAX_FRAME_TIME, PHYSICS_STEPS_PER_SECOND } from '../config';

export const STEP_SECONDS = 1 / PHYSICS_STEPS_PER_SECOND;

export interface ClockResult {
  /** How many fixed physics steps to run this frame (can be 0). */
  steps: number;
  /** Leftover time that didn't fill a whole step, carried to the next frame. */
  accumulator: number;
  /**
   * How far we are between the last step and the next one (0 to 1). Drawing
   * blends positions by this amount so motion looks smooth even though physics
   * only updates in fixed jumps.
   */
  alpha: number;
}

/**
 * The "fixed timestep" idea: the screen may refresh 60 or 120 times a second,
 * but physics always moves in equal small steps. Each frame we add the real
 * time that passed to a bucket and run one step for every full step in it.
 */
export function advanceClock(accumulator: number, frameSeconds: number): ClockResult {
  let bucket = accumulator + Math.min(Math.max(frameSeconds, 0), MAX_FRAME_TIME);
  let steps = 0;
  while (bucket >= STEP_SECONDS) {
    bucket -= STEP_SECONDS;
    steps++;
  }
  return { steps, accumulator: bucket, alpha: bucket / STEP_SECONDS };
}

/**
 * Starts the browser animation loop. `update` runs once per physics step and
 * `render` once per screen refresh with the blend amount.
 */
export function startLoop(update: (dt: number) => void, render: (alpha: number) => void): void {
  let accumulator = 0;
  let last: number | null = null;

  const frame = (now: number): void => {
    // `now` is in milliseconds. The first frame has nothing to compare against.
    const frameSeconds = last === null ? 0 : (now - last) / 1000;
    last = now;
    const clock = advanceClock(accumulator, frameSeconds);
    accumulator = clock.accumulator;
    for (let i = 0; i < clock.steps; i++) update(STEP_SECONDS);
    render(clock.alpha);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
