import { GRAVITY, FLAP_VELOCITY, GROUND_Y, PLAYER_X, SCROLL_SPEED } from '../config';
import { playerHitbox } from '../game/collision';
import type { GameState } from '../game/state';
import { drawInvincibleButton } from './drawUI';
import type { View } from './screen';

/** Hitboxes, FPS and live numbers. Only drawn when the URL has ?debug=1. */
export function drawDebug(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  drawnY: number,
  fps: number,
  view: View,
): void {
  // Hitbox: what actually counts as a crash.
  const box = playerHitbox(PLAYER_X, drawnY);
  ctx.strokeStyle = '#ff00ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(box.x, box.y, box.radius, 0, Math.PI * 2);
  ctx.stroke();

  // Ground line and ceiling line.
  ctx.strokeStyle = '#ff00ff';
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(view.left, GROUND_Y);
  ctx.lineTo(view.right, GROUND_Y);
  ctx.moveTo(view.left, 0);
  ctx.lineTo(view.right, 0);
  ctx.stroke();
  ctx.setLineDash([]);

  const lines = [
    `FPS ${fps.toFixed(0)}`,
    `phase ${state.phase}`,
    `y ${state.player.y.toFixed(0)}  vy ${state.player.vy.toFixed(0)}`,
    `speed ${SCROLL_SPEED}  gravity ${GRAVITY}  flap ${FLAP_VELOCITY}`,
  ];
  ctx.font = '12px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(8, 52, 250, lines.length * 16 + 8);
  ctx.fillStyle = '#ffffff';
  lines.forEach((line, i) => ctx.fillText(line, 14, 56 + i * 16));

  drawInvincibleButton(ctx, state.invincible);
}
