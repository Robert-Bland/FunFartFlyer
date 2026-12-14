import {
  BOB_HEIGHT,
  BOB_SPEED,
  GROUND_Y,
  PLAYER_START_Y,
  PLAYER_X,
  RESTART_DELAY,
  SCROLL_SPEED,
} from '../config';
import { hitsCeiling, hitsGround, playerHitbox } from './collision';
import { applyFlap, applyGravity } from './physics';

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
}

export interface GameState {
  phase: Phase;
  player: Player;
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
}

export function createGame(): GameState {
  return {
    phase: 'title',
    player: { y: PLAYER_START_Y, vy: 0, prevY: PLAYER_START_Y },
    scrollX: 0,
    prevScrollX: 0,
    phaseTime: 0,
    time: 0,
    sinceFlap: Infinity,
    invincible: false,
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
  state.sinceFlap = Infinity;
  enterPhase(state, 'ready');
}

/** Where the character sits while bobbing before the first flap. */
export function bobY(time: number): number {
  return PLAYER_START_Y + Math.sin(time * BOB_SPEED * Math.PI * 2) * BOB_HEIGHT;
}

/** Advances the game by one fixed physics step of dt seconds. */
export function step(state: GameState, dt: number): void {
  const player = state.player;
  player.prevY = player.y;
  state.prevScrollX = state.scrollX;

  if (state.phase === 'paused') return;

  state.time += dt;
  state.phaseTime += dt;
  state.sinceFlap += dt;

  switch (state.phase) {
    case 'title':
    case 'ready':
      player.y = bobY(state.time);
      player.vy = 0;
      state.scrollX += SCROLL_SPEED * dt;
      break;

    case 'playing':
      applyGravity(player, dt);
      state.scrollX += SCROLL_SPEED * dt;
      checkCrash(state);
      break;

    case 'gameOver':
      // The world stops and the character tumbles down to rest on the ground.
      fallToGround(player, dt);
      break;
  }
}

function checkCrash(state: GameState): void {
  const player = state.player;
  const box = playerHitbox(PLAYER_X, player.y);
  const hitGround = hitsGround(box);
  const hitCeiling = hitsCeiling(box);
  if (!hitGround && !hitCeiling) return;

  if (state.invincible) {
    // Debug mode: keep the character inside the world instead of crashing.
    if (hitGround) player.y = GROUND_Y - box.radius;
    if (hitCeiling) player.y = box.radius;
    player.vy = 0;
    return;
  }
  enterPhase(state, 'gameOver');
}

function fallToGround(player: Player, dt: number): void {
  // Rest where a ground crash happens (hitbox touching the grass), so the
  // character doesn't pop up on the frame it crashes.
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
