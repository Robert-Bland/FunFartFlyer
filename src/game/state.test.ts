import { describe, expect, it } from 'vitest';
import {
  BOB_HEIGHT,
  GROUND_Y,
  PAPER_WIDTH,
  HITBOX_SCALE,
  MIN_SECONDS_BETWEEN_OBSTACLES,
  PLAYER_RADIUS,
  PLAYER_START_Y,
  PLAYER_X,
  RESTART_DELAY,
} from '../config';
import { STEP_SECONDS } from './loop';
import {
  bobY,
  createGame,
  currentHitboxes,
  pause,
  pressAction,
  step,
  type GameState,
} from './state';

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

/**
 * A simple robot player: flap whenever we're below the next gap's center and
 * falling. Used to prove the game can actually be played, even at max difficulty.
 * Like a person, it aims for the next gap as soon as its back has cleared the
 * current water column and paper (not the whole toilet).
 */
function autopilot(state: GameState, seconds: number): void {
  const steps = Math.round(seconds / STEP_SECONDS);
  for (let i = 0; i < steps && state.phase === 'playing'; i++) {
    const rearX = Math.min(...currentHitboxes(state).map((c) => c.x - c.radius));
    const next = state.obstacles.find((o) => o.x + PAPER_WIDTH / 2 > rearX);
    const targetY = next ? next.gapY + 15 : 300;
    if (state.player.y > targetY && state.player.vy > 0) pressAction(state);
    step(state, STEP_SECONDS);
  }
}

describe('obstacles in a run', () => {
  it('no obstacles appear before the first flap', () => {
    const state = createGame(1);
    pressAction(state);
    run(state, 5);
    expect(state.obstacles).toHaveLength(0);
  });

  it('flying into a toilet ends the run', () => {
    const state = startPlaying();
    state.invincible = false;
    // Put an obstacle right on the character with its gap far above.
    state.obstacles = [{ index: 0, x: PLAYER_X, prevX: PLAYER_X, gapY: 140, gap: 140, passed: false }];
    state.player.y = 420;
    step(state, STEP_SECONDS);
    expect(state.phase).toBe('gameOver');
  });

  it('flying through gaps scores 1 point per obstacle', () => {
    const state = createGame(123);
    pressAction(state);
    pressAction(state);
    autopilot(state, 20);
    expect(state.phase).toBe('playing');
    expect(state.score).toBeGreaterThan(5);
  });

  it('is still possible at maximum difficulty', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const state = createGame(seed);
      pressAction(state);
      pressAction(state);
      state.cleared = 1000; // past every difficulty cap
      autopilot(state, 30);
      expect(state.phase, `seed ${seed}`).toBe('playing');
      expect(state.cleared).toBeGreaterThan(1020);
    }
  });

  it('while speeding up, obstacles still arrive at least the minimum time apart', () => {
    for (const seed of [1, 2, 3]) {
      const state = createGame(seed);
      pressAction(state);
      pressAction(state);
      state.cleared = 24; // just before spacing starts to grow (speed ~219)
      const arrivals: number[] = [];
      const steps = Math.round(100 / STEP_SECONDS);
      for (let i = 0; i < steps && state.phase === 'playing'; i++) {
        const before = state.obstacles.map((o) => o.x);
        const rearX = Math.min(...currentHitboxes(state).map((c) => c.x - c.radius));
        const next = state.obstacles.find((o) => o.x + PAPER_WIDTH / 2 > rearX);
        if (state.player.y > (next ? next.gapY + 15 : 300) && state.player.vy > 0) pressAction(state);
        step(state, STEP_SECONDS);
        // Record the moment each obstacle's center crosses the character.
        state.obstacles.forEach((o, k) => {
          if (before[k] !== undefined && before[k]! >= PLAYER_X && o.x < PLAYER_X) arrivals.push(state.time);
        });
      }
      expect(state.phase, `seed ${seed}`).toBe('playing');
      expect(state.cleared).toBeGreaterThan(62); // went through the whole speed ramp
      for (let k = 1; k < arrivals.length; k++) {
        expect(arrivals[k]! - arrivals[k - 1]!).toBeGreaterThanOrEqual(MIN_SECONDS_BETWEEN_OBSTACLES - 0.02);
      }
    }
  });

  it('a crash stops scoring, and restarting clears obstacles and score', () => {
    const state = createGame(9);
    pressAction(state);
    pressAction(state);
    autopilot(state, 8);
    run(state, 5); // stop flapping: fall and crash
    expect(state.phase).toBe('gameOver');
    const finalScore = state.score;
    run(state, 3);
    expect(state.score).toBe(finalScore);
    pressAction(state);
    expect(state.phase).toBe('ready');
    expect(state.score).toBe(0);
    expect(state.obstacles).toHaveLength(0);
  });

  it('invincible mode flies through obstacles', () => {
    const state = startPlaying();
    state.invincible = true;
    run(state, 15);
    expect(state.phase).toBe('playing');
    expect(state.score).toBeGreaterThan(0);
  });
});

describe('beans in a run', () => {
  it('collecting beans adds their points, shows a popup, and bounces the score', () => {
    const state = startPlaying();
    state.beans = [
      { kind: 'regular', x: PLAYER_X, prevX: PLAYER_X, y: state.player.y },
      { kind: 'golden', x: PLAYER_X, prevX: PLAYER_X, y: state.player.y },
    ];
    step(state, STEP_SECONDS);
    expect(state.score).toBe(7);
    expect(state.beansCollected).toBe(2);
    // Both are gone. (New beans may already be waiting far ahead.)
    expect(state.beans.filter((b) => b.x < PLAYER_X + 100)).toHaveLength(0);
    expect(state.popups.map((p) => p.text).sort()).toEqual(['+2', '+5']);
    expect(state.sinceScore).toBeLessThan(STEP_SECONDS * 2);
  });

  it('beans make the score go up but never the difficulty', () => {
    const state = startPlaying();
    state.beans = [{ kind: 'golden', x: PLAYER_X, prevX: PLAYER_X, y: state.player.y }];
    step(state, STEP_SECONDS);
    expect(state.score).toBe(5);
    expect(state.cleared).toBe(0);
  });

  it('no beans are collected after a crash', () => {
    const state = startPlaying();
    run(state, 5); // crash into the ground
    expect(state.phase).toBe('gameOver');
    const score = state.score;
    state.beans = [{ kind: 'golden', x: PLAYER_X, prevX: PLAYER_X, y: state.player.y }];
    run(state, 1);
    expect(state.score).toBe(score);
  });

  it('beans show up during a run and are cleared on restart', () => {
    const state = createGame(4);
    pressAction(state);
    pressAction(state);
    autopilot(state, 15);
    expect(state.beansCollected + state.beans.length).toBeGreaterThan(0);
    run(state, 5);
    expect(state.phase).toBe('gameOver');
    run(state, RESTART_DELAY);
    pressAction(state);
    expect(state.beans).toHaveLength(0);
    expect(state.popups).toHaveLength(0);
    expect(state.beansCollected).toBe(0);
    expect(state.cleared).toBe(0);
  });

  it('popups fade out after a moment', () => {
    const state = startPlaying();
    state.beans = [{ kind: 'regular', x: PLAYER_X, prevX: PLAYER_X, y: state.player.y }];
    step(state, STEP_SECONDS);
    expect(state.popups).toHaveLength(1);
    state.invincible = true;
    run(state, 2);
    expect(state.popups).toHaveLength(0);
  });
});

describe('sound events', () => {
  it('leaving the title screen is not a fart', () => {
    const state = createGame(1);
    pressAction(state);
    expect(state.events).toEqual([]);
  });

  it('every fart records a fart event and puffs out clouds', () => {
    const state = startPlaying(); // the first flap is a fart too
    expect(state.events).toEqual(['fart']);
    expect(state.puffs.length).toBeGreaterThan(0);
    pressAction(state);
    expect(state.events).toEqual(['fart', 'fart']);
  });

  it('beans record bean or goldenBean events', () => {
    const state = startPlaying();
    state.events.length = 0;
    state.beans = [
      { kind: 'regular', x: PLAYER_X, prevX: PLAYER_X, y: state.player.y },
      { kind: 'golden', x: PLAYER_X, prevX: PLAYER_X, y: state.player.y },
    ];
    step(state, STEP_SECONDS);
    expect(state.events.sort()).toEqual(['bean', 'goldenBean']);
  });

  it('a crash records exactly one crash event', () => {
    const state = startPlaying();
    state.events.length = 0;
    run(state, 5);
    expect(state.phase).toBe('gameOver');
    expect(state.events).toEqual(['crash']);
  });

  it('resuming from pause makes no fart', () => {
    const state = startPlaying();
    pause(state);
    state.events.length = 0;
    pressAction(state);
    expect(state.phase).toBe('playing');
    expect(state.events).toEqual([]);
  });

  it('fart clouds never change where obstacles and beans go', () => {
    // Same seed, one run farting a lot more: obstacles and beans must match.
    const calm = createGame(77);
    const busy = createGame(77);
    for (const state of [calm, busy]) {
      pressAction(state);
      pressAction(state);
    }
    for (let i = 0; i < 20; i++) pressAction(busy);
    step(calm, STEP_SECONDS);
    step(busy, STEP_SECONDS);
    expect(busy.obstacles.map((o) => o.gapY)).toEqual(calm.obstacles.map((o) => o.gapY));
    expect(busy.beans.map((b) => b.y)).toEqual(calm.beans.map((b) => b.y));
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

  it('can fly back up after landing on the ground', () => {
    const state = startPlaying();
    state.invincible = true;
    run(state, 5); // resting on the ground
    const groundY = state.player.y;
    pressAction(state);
    run(state, 0.15);
    expect(state.player.y).toBeLessThan(groundY - 20);
  });
});

describe('flapping near the ground', () => {
  it('a fart just above the grass escapes instead of crashing', () => {
    const state = startPlaying();
    // Fall until about one step from a crash (falling covers ~5.4 units a
    // step at top speed), then flap.
    for (let i = 0; i < 2000; i++) {
      const lowest = Math.max(...currentHitboxes(state).map((c) => c.y + c.radius));
      if (lowest > GROUND_Y - 8) break;
      step(state, STEP_SECONDS);
    }
    expect(state.phase).toBe('playing');
    pressAction(state);
    run(state, 0.3);
    expect(state.phase).toBe('playing');
  });
});
