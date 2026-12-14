import {
  BOB_HEIGHT,
  BOB_SPEED,
  GROUND_Y,
  PLAYER_START_Y,
  PLAYER_X,
  RESTART_DELAY,
  SPACING_LOOKAHEAD_POINTS,
  START_SPEED,
} from '../config';
import {
  circleHitsBox,
  hitsCeiling,
  hitsGround,
  playerHitbox,
  playerHitboxes,
  type Circle,
} from './collision';
import { difficultyFor } from './difficulty';
import {
  moveObstacles,
  obstacleHitboxes,
  scorePassed,
  spawnObstacles,
  type Obstacle,
} from './obstacles';
import { applyFlap, applyGravity, easeTilt } from './physics';
import { createRandom, randomSeed, type Random } from './random';

/**
 * Which screen the game is on.
 * - title: the "tap to start" screen.
 * - ready: the character bobs in place; gravity waits for the first flap.
 * - playing: gravity is on and crashes end the run.
 * - paused: frozen until the player taps.
 * - gameOver: the character has crashed; a tap (after a short delay) restarts.
 */
export type Phase = 'title' | 'ready' | 'playing' | 'paused' | 'gameOver';

export interface Player {
  y: number;
  vy: number;
  /** Where the player was at the previous physics step, for smooth drawing. */
  prevY: number;
  /** Current lean in radians (eased, see TILT_SPEED). Positive = nose down. */
  tilt: number;
  prevTilt: number;
}

export interface GameState {
  phase: Phase;
  player: Player;
  /** Toilets and toilet paper currently in the world, left to right. */
  obstacles: Obstacle[];
  /** Points this run: +1 per obstacle cleared. */
  score: number;
  /** How far the world has scrolled, in units. Drawing uses it for movement. */
  scrollX: number;
  prevScrollX: number;
  /** Seconds spent in the current phase. */
  phaseTime: number;
  /** Seconds the game has been running (stops while paused). Drives animation. */
  time: number;
  /** Seconds since the last fart. Used for the squeeze pose. */
  sinceFlap: number;
  /** Debug only: crashes are ignored. */
  invincible: boolean;
  /** Random numbers for this run (gap positions). */
  random: Random;
}

/**
 * Makes a new game. Tests pass a seed so the "random" gaps are the same every
 * time; the real game leaves it out and gets a different run every time.
 */
export function createGame(seed: number = randomSeed()): GameState {
  return {
    phase: 'title',
    player: { y: PLAYER_START_Y, vy: 0, prevY: PLAYER_START_Y, tilt: 0, prevTilt: 0 },
    obstacles: [],
    score: 0,
    scrollX: 0,
    prevScrollX: 0,
    phaseTime: 0,
    time: 0,
    sinceFlap: Infinity,
    invincible: false,
    random: createRandom(seed),
  };
}

function enterPhase(state: GameState, phase: Phase): void {
  state.phase = phase;
  state.phaseTime = 0;
}

function flap(state: GameState): void {
  applyFlap(state.player);
  state.sinceFlap = 0;
}

/**
 * The player tapped, clicked, or pressed space. What that means depends on the
 * screen: start, flap, resume, or restart.
 */
export function pressAction(state: GameState): void {
  switch (state.phase) {
    case 'title':
      enterPhase(state, 'ready');
      break;
    case 'ready':
      // The first flap is what switches gravity on.
      enterPhase(state, 'playing');
      flap(state);
      break;
    case 'playing':
      flap(state);
      break;
    case 'paused':
      // Resuming is its own tap and never also flaps, so nobody gets surprised.
      enterPhase(state, 'playing');
      break;
    case 'gameOver':
      if (state.phaseTime >= RESTART_DELAY) restart(state);
      break;
  }
}

/** Pauses a run in progress. Does nothing on other screens. */
export function pause(state: GameState): void {
  if (state.phase === 'playing') enterPhase(state, 'paused');
}

function restart(state: GameState): void {
  // Start exactly where the bobbing will put it, so there's no jump next frame.
  state.player.y = bobY(state.time);
  state.player.prevY = state.player.y;
  state.player.vy = 0;
  state.player.tilt = 0;
  state.player.prevTilt = 0;
  state.sinceFlap = Infinity;
  state.obstacles = [];
  state.score = 0;
  state.random = createRandom(randomSeed());
  enterPhase(state, 'ready');
}

/** Where the character sits while bobbing before the first flap. */
export function bobY(time: number): number {
  return PLAYER_START_Y + Math.sin(time * BOB_SPEED * Math.PI * 2) * BOB_HEIGHT;
}

/** The character's current hitboxes (head and body). */
export function currentHitboxes(state: GameState): Circle[] {
  return playerHitboxes(PLAYER_X, state.player.y, state.player.tilt);
}

/** Advances the game by one fixed physics step of dt seconds. */
export function step(state: GameState, dt: number): void {
  const player = state.player;
  player.prevY = player.y;
  player.prevTilt = player.tilt;
  state.prevScrollX = state.scrollX;
  for (const o of state.obstacles) o.prevX = o.x;

  if (state.phase === 'paused') return;

  state.time += dt;
  state.phaseTime += dt;
  state.sinceFlap += dt;

  switch (state.phase) {
    case 'title':
    case 'ready':
      player.y = bobY(state.time);
      player.vy = 0;
      player.tilt = 0;
      state.scrollX += START_SPEED * dt;
      break;

    case 'playing': {
      const difficulty = difficultyFor(state.score);
      const distance = difficulty.speed * dt;
      applyGravity(player, dt);
      player.tilt = easeTilt(player.tilt, player.vy, dt);
      state.scrollX += distance;
      moveObstacles(state.obstacles, distance);
      // Spacing uses the (faster) speed you'll have by the time you get there.
      const futureSpacing = difficultyFor(state.score + SPACING_LOOKAHEAD_POINTS).spacing;
      spawnObstacles(state.obstacles, difficulty.gap, state.random, futureSpacing);
      checkCrash(state);
      if (state.phase === 'playing') {
        const rearX = Math.min(...currentHitboxes(state).map((c) => c.x - c.radius));
        state.score += scorePassed(state.obstacles, rearX);
      }
      break;
    }

    case 'gameOver':
      // The world stops and the character tumbles down to rest on the ground.
      fallToGround(player, dt);
      player.tilt = easeTilt(player.tilt, player.vy, dt);
      break;
  }
}

function checkCrash(state: GameState): void {
  const player = state.player;
  const circles = currentHitboxes(state);

  if (state.invincible) {
    // Debug mode: keep the character inside the world, and fly through obstacles.
    const sinkIntoGround = Math.max(...circles.map((c) => c.y + c.radius - GROUND_Y));
    const aboveCeiling = Math.max(...circles.map((c) => c.radius - c.y));
    // Push back inside, and only cancel speed that's heading *into* the edge,
    // so a fart from the ground still lifts off.
    if (sinkIntoGround >= 0) {
      player.y -= sinkIntoGround;
      player.vy = Math.min(player.vy, 0);
    } else if (aboveCeiling >= 0) {
      player.y += aboveCeiling;
      player.vy = Math.max(player.vy, 0);
    }
    return;
  }

  const boxes = state.obstacles.flatMap(obstacleHitboxes);
  const crashed = circles.some(
    (c) => hitsGround(c) || hitsCeiling(c) || boxes.some((box) => circleHitsBox(c, box)),
  );
  if (crashed) enterPhase(state, 'gameOver');
}

function fallToGround(player: Player, dt: number): void {
  // Rest where the head hitbox touches the grass. That's never higher than
  // where a crash can happen, so the character never pops upward.
  const restingY = GROUND_Y - playerHitbox(PLAYER_X, 0).radius;
  if (player.y >= restingY) {
    player.y = restingY;
    player.vy = 0;
    return;
  }
  // After hitting the ceiling the character may still be moving up; stop that.
  player.vy = Math.max(player.vy, 0);
  applyGravity(player, dt);
  if (player.y > restingY) player.y = restingY;
}
