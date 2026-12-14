import { FLAP_POSE_TIME, PLAYER_X, POPUP_TIME } from '../config';
import type { GameState } from '../game/state';
import { drawBackground } from './drawBackground';
import { drawBean } from './drawBean';
import { drawCharacter } from './drawCharacter';
import { drawDebug } from './drawDebug';
import { drawFartCloud } from './drawFartCloud';
import { drawGround } from './drawGround';
import { drawObstacle } from './drawObstacle';
import {
  drawFacesButton,
  drawGameOver,
  drawMuteButton,
  drawPauseButton,
  drawPausedOverlay,
  drawPopup,
  drawReadyHint,
  drawRotateMessage,
  drawScore,
  drawSilentHint,
  drawTitleScreen,
} from './drawUI';
import type { Layout } from './screen';

export interface RenderOptions {
  debug: boolean;
  fps: number;
  /** Device pixels per CSS pixel. */
  dpr: number;
  muted: boolean;
  /** Show the iPhone "check your silent switch" hint on the title screen. */
  showSilentHint: boolean;
  /** The player's photo face, or null for the cartoon face. */
  face: CanvasImageSource | null;
  /** Name of whoever is flying, shown on the title screen. */
  flyerName: string;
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

  for (const bean of state.beans) {
    // The bean's height doubles as a seed so beans don't all bob in step.
    drawBean(ctx, lerp(bean.prevX, bean.x, alpha), bean.y, bean.kind, state.time, bean.y);
  }

  // Fart clouds go behind the character, as if left in the air behind it.
  for (const puff of state.puffs) {
    drawFartCloud(ctx, lerp(puff.prevX, puff.x, alpha), lerp(puff.prevY, puff.y, alpha), puff.age, puff.color);
  }

  const squeeze = Math.max(0, 1 - state.sinceFlap / FLAP_POSE_TIME);
  // The same eased tilt the hitboxes use, blended like the position.
  const tilt = lerp(state.player.prevTilt, state.player.tilt, alpha);
  drawCharacter(ctx, PLAYER_X, playerY, tilt, squeeze, state.time, options.face);

  for (const popup of state.popups) {
    drawPopup(ctx, popup.x, popup.y, popup.text, popup.golden, popup.age / POPUP_TIME);
  }

  switch (state.phase) {
    case 'title':
      drawTitleScreen(ctx, state.time);
      drawFacesButton(ctx, options.flyerName);
      if (options.showSilentHint) drawSilentHint(ctx);
      break;
    case 'ready':
      drawReadyHint(ctx, state.time);
      break;
    case 'playing':
      drawScore(ctx, state.score, state.sinceScore);
      drawPauseButton(ctx);
      break;
    case 'paused':
      drawScore(ctx, state.score, state.sinceScore);
      drawPausedOverlay(ctx, performance.now() / 1000);
      break;
    case 'gameOver':
      drawGameOver(ctx, state.phaseTime, state.score);
      // Switch who's flying between runs without going back to the start.
      drawFacesButton(ctx, options.flyerName);
      break;
  }

  // Mute is reachable on every screen (drawn last so the pause dimming doesn't cover it).
  drawMuteButton(ctx, options.muted);

  if (options.debug) {
    // Obstacles all move together, so the scroll blend tells us how far their
    // drawn positions are behind their physics positions this frame.
    drawDebug(ctx, state, playerY, tilt, state.scrollX - scrollX, options.fps, layout.view);
  }
}
