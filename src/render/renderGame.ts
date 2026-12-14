import { FLAP_POSE_TIME, PLAYER_X } from '../config';
import { tiltForSpeed } from '../game/physics';
import type { GameState } from '../game/state';
import { drawBackground } from './drawBackground';
import { drawCharacter } from './drawCharacter';
import { drawDebug } from './drawDebug';
import { drawGround } from './drawGround';
import { drawObstacle } from './drawObstacle';
import {
  drawGameOver,
  drawPauseButton,
  drawPausedOverlay,
  drawReadyHint,
  drawRotateMessage,
  drawScore,
  drawTitleScreen,
} from './drawUI';
import type { Layout } from './screen';

export interface RenderOptions {
  debug: boolean;
  fps: number;
  /** Device pixels per CSS pixel. */
  dpr: number;
}

/** Blends between two numbers. alpha 0 = a, alpha 1 = b. */
function lerp(a: number, b: number, alpha: number): number {
  return a + (b - a) * alpha;
}

/** Draws one frame. `alpha` blends between the last two physics steps. */
export function renderGame(
  ctx: CanvasRenderingContext2D,
  layout: Layout,
  state: GameState,
  alpha: number,
  options: RenderOptions,
): void {
  const { dpr } = options;

  if (layout.showRotateMessage) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawRotateMessage(ctx, layout.cssWidth, layout.cssHeight);
    return;
  }

  // From here on, everything is drawn in world units and the transform scales
  // it to the screen.
  const s = layout.scale * dpr;
  ctx.setTransform(s, 0, 0, s, layout.offsetX * dpr, layout.offsetY * dpr);

  const scrollX = lerp(state.prevScrollX, state.scrollX, alpha);
  const playerY = lerp(state.player.prevY, state.player.y, alpha);

  drawBackground(ctx, layout.view, scrollX);
  for (const obstacle of state.obstacles) {
    drawObstacle(ctx, obstacle, lerp(obstacle.prevX, obstacle.x, alpha), layout.view.top, state.time);
  }
  // Ground goes over the toilets' feet so they look planted in the grass.
  drawGround(ctx, layout.view, scrollX);

  const squeeze = Math.max(0, 1 - state.sinceFlap / FLAP_POSE_TIME);
  const tilt = state.phase === 'playing' || state.phase === 'gameOver' || state.phase === 'paused'
    ? tiltForSpeed(state.player.vy)
    : 0;
  drawCharacter(ctx, PLAYER_X, playerY, tilt, squeeze, state.time);

  switch (state.phase) {
    case 'title':
      drawTitleScreen(ctx, state.time);
      break;
    case 'ready':
      drawReadyHint(ctx, state.time);
      break;
    case 'playing':
      drawScore(ctx, state.score);
      drawPauseButton(ctx);
      break;
    case 'paused':
      drawScore(ctx, state.score);
      drawPausedOverlay(ctx, performance.now() / 1000);
      break;
    case 'gameOver':
      drawGameOver(ctx, state.phaseTime, state.score);
      break;
  }

  if (options.debug) {
    // Obstacles all move together, so the scroll blend tells us how far their
    // drawn positions are behind their physics positions this frame.
    drawDebug(ctx, state, playerY, state.scrollX - scrollX, options.fps, layout.view);
  }
}
