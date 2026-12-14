import {
  BOB_HEIGHT,
  BOB_SPEED,
  GROUND_Y,
  PLAYER_START_Y,
  PLAYER_X,
  RESTART_DELAY,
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
import { beanPoints, collectBeans, makeBean, moveBeans, type Bean } from './beans';
import { difficultyFor } from './difficulty';
import {
  moveObstacles,
  obstacleHitboxes,
  scorePassed,
  spawnObstacles,
  type Obstacle,
} from './obstacles';
import { applyFlap, applyGravity, easeTilt } from './physics';
import type { GameEvent } from './events';
import { spawnPuffs, updatePuffs, type Puff } from './particles';
import { agePopups, type Popup } from './popups';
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
  /** Beans waiting to be collected, left to right. */
  beans: Bean[];
  /** Floating "+2" / "+5" labels from collected beans. */
  popups: Popup[];
  /** Fart cloud puffs. */
  puffs: Puff[];
  /**
   * Things that just happened (fart, bean, crash) for the sound code to react
   * to. Whoever plays the sounds empties this list.
   */
  events: GameEvent[];
  /** Points this run: +1 per obstacle cleared, plus bean points. */
  score: number;
  /** Obstacles cleared this run. This (not the score) drives difficulty. */
  cleared: number;
  /** Beans collected this run. */
  beansCollected: number;
  /** Seconds since the score last went up. Used for the score's little bounce. */
  sinceScore: number;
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
  /** Random numbers for this run (gap positions, beans). */
  random: Random;
  /**
   * Separate random numbers for looks only (fart clouds), so effects never
   * change where obstacles and beans go for a given seed.
   */
  fxRandom: Random;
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
    beans: [],
    popups: [],
    puffs: [],
    events: [],
    score: 0,
    cleared: 0,
    beansCollected: 0,
    sinceScore: Infinity,
    scrollX: 0,
    prevScrollX: 0,
    phaseTime: 0,
    time: 0,
    sinceFlap: Infinity,
    invincible: false,
    random: createRandom(seed),
    fxRandom: createRandom(seed + 1),
  };
}

function enterPhase(state: GameState, phase: Phase): void {
  state.phase = phase;
  state.phaseTime = 0;
}

function flap(state: GameState): void {
  applyFlap(state.player);
  state.sinceFlap = 0;
  state.events.push('fart');
  spawnPuffs(state.puffs, PLAYER_X, state.player.y, state.player.tilt, state.fxRandom);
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
  state.beans = [];
  state.popups = [];
  state.puffs = [];
  state.score = 0;
  state.cleared = 0;
  state.beansCollected = 0;
  state.sinceScore = Infinity;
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
  for (const bean of state.beans) bean.prevX = bean.x;
  // Puffs need the same reset while paused (updatePuffs does it otherwise).
  if (state.phase === 'paused') {
    for (const puff of state.puffs) {
      puff.prevX = puff.x;
      puff.prevY = puff.y;
    }
  }

  if (state.phase === 'paused') return;

  state.time += dt;
  state.phaseTime += dt;
  state.sinceFlap += dt;
  state.sinceScore += dt;
  agePopups(state.popups, dt);
  let worldDistance = 0;

  switch (state.phase) {
    case 'title':
    case 'ready':
      player.y = bobY(state.time);
      player.vy = 0;
      player.tilt = 0;
      worldDistance = START_SPEED * dt;
      state.scrollX += worldDistance;
      break;

    case 'playing': {
      const distance = difficultyFor(state.cleared).speed * dt;
      worldDistance = distance;
      applyGravity(player, dt);
      player.tilt = easeTilt(player.tilt, player.vy, dt);
      state.scrollX += distance;
      moveObstacles(state.obstacles, distance);
      moveBeans(state.beans, distance);
      spawnWithBeans(state);
      checkCrash(state);
      if (state.phase === 'playing') {
        collectAndScore(state);
      }
      break;
    }

    case 'gameOver':
      // The world stops and the character tumbles down to rest on the ground.
      fallToGround(player, dt);
      player.tilt = easeTilt(player.tilt, player.vy, dt);
      break;
  }

  updatePuffs(state.puffs, dt, worldDistance);
}

/** Adds obstacles ahead as needed, each with a chance of a bean. */
function spawnWithBeans(state: GameState): void {
  const created = spawnObstacles(state.obstacles, state.random, state.cleared);
  for (const obstacle of created) {
    const previous = state.obstacles[state.obstacles.indexOf(obstacle) - 1];
    const bean = makeBean(obstacle, previous, state.random);
    if (bean) state.beans.push(bean);
  }
}

/** Picks up touched beans and counts obstacles that are now behind the character. */
function collectAndScore(state: GameState): void {
  const circles = currentHitboxes(state);
  const before = state.score;

  for (const bean of collectBeans(state.beans, circles)) {
    const points = beanPoints(bean.kind);
    state.score += points;
    state.beansCollected++;
    state.popups.push({ x: bean.x, y: bean.y, text: `+${points}`, golden: bean.kind === 'golden', age: 0 });
    state.events.push(bean.kind === 'golden' ? 'goldenBean' : 'bean');
  }

  const rearX = Math.min(...circles.map((c) => c.x - c.radius));
  const cleared = scorePassed(state.obstacles, rearX);
  state.cleared += cleared;
  state.score += cleared;

  if (state.score > before) state.sinceScore = 0;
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
  if (crashed) {
    enterPhase(state, 'gameOver');
    state.events.push('crash');
  }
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
