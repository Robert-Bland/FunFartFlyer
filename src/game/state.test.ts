import { describe, expect, it } from 'vitest';
import { BOB_HEIGHT, GROUND_Y, HITBOX_SCALE, PLAYER_RADIUS, PLAYER_START_Y, RESTART_DELAY } from '../config';
import { STEP_SECONDS } from './loop';
import { bobY, createGame, pause, pressAction, step, type GameState } from './state';

/** Runs the game forward by roughly `seconds`. */
function run(state: GameState, seconds: number): void {
  const steps = Math.round(seconds / STEP_SECONDS);
  for (let i = 0; i < steps; i++) step(state, STEP_SECONDS);
}

/** Title screen -> ready -> first flap. */
function startPlaying(): GameState {
  const state = createGame();
  pressAction(state);
  pressAction(state);
  return state;
}

describe('game flow', () => {
  it('starts on the title screen, and a tap goes to ready', () => {
    const state = createGame();
    expect(state.phase).toBe('title');
    pressAction(state);
    expect(state.phase).toBe('ready');
  });

  it('before the first flap the character bobs in place and never falls', () => {
    const state = createGame();
    pressAction(state);
    run(state, 10);
    expect(state.phase).toBe('ready');
    expect(Math.abs(state.player.y - PLAYER_START_Y)).toBeLessThanOrEqual(BOB_HEIGHT + 0.001);
  });

  it('the first flap switches gravity on and moves up', () => {
    const state = startPlaying();
    expect(state.phase).toBe('playing');
    const startY = state.player.y;
    run(state, 0.1);
    expect(state.player.y).toBeLessThan(startY);
  });

  it('doing nothing after starting falls to the ground and ends the run', () => {
    const state = startPlaying();
    run(state, 5);
    expect(state.phase).toBe('gameOver');
    // The character comes to rest on the grass.
    expect(state.player.y).toBeCloseTo(GROUND_Y - PLAYER_RADIUS * HITBOX_SCALE);
  });

  it('flapping too much hits the ceiling and ends the run', () => {
    const state = startPlaying();
    for (let i = 0; i < 40 && state.phase === 'playing'; i++) {
      pressAction(state);
      run(state, 0.05);
    }
    expect(state.phase).toBe('gameOver');
  });

  it('taps right after a crash are ignored, then a tap restarts', () => {
    const state = startPlaying();
    run(state, 5);
    expect(state.phase).toBe('gameOver');
    // run() above already spent time in gameOver, so reset the clock to test the delay.
    state.phaseTime = 0;
    run(state, RESTART_DELAY / 2);
    pressAction(state);
    expect(state.phase).toBe('gameOver');
    run(state, RESTART_DELAY);
    pressAction(state);
    expect(state.phase).toBe('ready');
    // Back in the bobbing spot, with no jump on the next step.
    expect(Math.abs(state.player.y - PLAYER_START_Y)).toBeLessThanOrEqual(BOB_HEIGHT + 0.001);
    expect(state.player.y).toBeCloseTo(bobY(state.time));
  });

  it('the world scrolls while playing and stops after a crash', () => {
    const state = startPlaying();
    const before = state.scrollX;
    run(state, 0.2);
    expect(state.scrollX).toBeGreaterThan(before);
    run(state, 5);
    const crashedAt = state.scrollX;
    run(state, 1);
    expect(state.scrollX).toBe(crashedAt);
  });
});

describe('pause', () => {
  it('freezes the character in place', () => {
    const state = startPlaying();
    run(state, 0.1);
    pause(state);
    const y = state.player.y;
    run(state, 3);
    expect(state.phase).toBe('paused');
    expect(state.player.y).toBe(y);
  });

  it('resuming takes a tap, and that tap is not a flap', () => {
    const state = startPlaying();
    run(state, 0.4); // falling by now
    pause(state);
    const vy = state.player.vy;
    pressAction(state);
    expect(state.phase).toBe('playing');
    expect(state.player.vy).toBe(vy);
  });

  it('does nothing outside of a run', () => {
    const state = createGame();
    pause(state);
    expect(state.phase).toBe('title');
  });
});

describe('debug invincibility', () => {
  it('keeps the run going when hitting the ground', () => {
    const state = startPlaying();
    state.invincible = true;
    run(state, 5);
    expect(state.phase).toBe('playing');
    expect(state.player.y).toBeLessThan(GROUND_Y);
  });
});
