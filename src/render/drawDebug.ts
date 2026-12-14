import { FLAP_VELOCITY, GRAVITY, GROUND_Y, PLAYER_X } from '../config';
import { playerHitboxes } from '../game/collision';
import { difficultyFor } from '../game/difficulty';
import { obstacleHitboxes } from '../game/obstacles';
import { tiltForSpeed } from '../game/physics';
import type { GameState } from '../game/state';
import { drawInvincibleButton } from './drawUI';
import type { View } from './screen';

/** Hitboxes, FPS and live numbers. Only drawn when the URL has ?debug=1. */
export function drawDebug(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  drawnY: number,
  obstacleOffset: number,
  fps: number,
  view: View,
): void {
  ctx.strokeStyle = '#ff00ff';
  ctx.lineWidth = 2;

  // Character hitboxes: what actually counts as a crash.
  for (const circle of playerHitboxes(PLAYER_X, drawnY, tiltForSpeed(state.player.vy))) {
    ctx.beginPath();
    ctx.arc(circle.x, circle.y, circle.radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Obstacle hitboxes, shifted to where the obstacles are drawn this frame.
  for (const obstacle of state.obstacles) {
    for (const box of obstacleHitboxes(obstacle)) {
      const top = Math.max(box.top, view.top);
      ctx.strokeRect(box.left - obstacleOffset, top, box.right - box.left, box.bottom - top);
    }
  }

  // Ground line and ceiling line.
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(view.left, GROUND_Y);
  ctx.lineTo(view.right, GROUND_Y);
  ctx.moveTo(view.left, 0);
  ctx.lineTo(view.right, 0);
  ctx.stroke();
  ctx.setLineDash([]);

  const difficulty = difficultyFor(state.score);
  const lines = [
    `FPS ${fps.toFixed(0)}  phase ${state.phase}`,
    `y ${state.player.y.toFixed(0)}  vy ${state.player.vy.toFixed(0)}`,
    `score ${state.score}  speed ${difficulty.speed.toFixed(0)}  gap ${difficulty.gap.toFixed(0)}`,
    `gravity ${GRAVITY}  flap ${FLAP_VELOCITY}  obstacles ${state.obstacles.length}`,
  ];
  ctx.font = '12px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(8, 52, 270, lines.length * 16 + 8);
  ctx.fillStyle = '#ffffff';
  lines.forEach((line, i) => ctx.fillText(line, 14, 56 + i * 16));

  drawInvincibleButton(ctx, state.invincible);
}
