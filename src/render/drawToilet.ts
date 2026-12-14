import { GROUND_Y, TOILET_HEIGHT, TOILET_RIM_HEIGHT, TOILET_WIDTH } from '../config';

const OUTLINE = '#3a2a5a';
const PORCELAIN = '#ffffff';
const SHADE = '#dfe8f2';

/**
 * A toilet seen from the front, sitting on the grass with its center at x.
 * Drawn in two parts so the water column can go between them:
 * the tank (behind the water) and the bowl (in front of the water's base).
 * If you change these shapes, update obstacleHitboxes in game/obstacles.ts.
 */
export function drawToiletTank(ctx: CanvasRenderingContext2D, x: number): void {
  const top = GROUND_Y - TOILET_HEIGHT;
  const width = TOILET_WIDTH * 0.72;
  ctx.fillStyle = PORCELAIN;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x - width / 2, top, width, 24, 6);
  ctx.fill();
  ctx.stroke();

  // Flush handle.
  ctx.fillStyle = '#b9c4d0';
  ctx.beginPath();
  ctx.roundRect(x - width / 2 + 5, top + 6, 10, 4, 2);
  ctx.fill();
}

export function drawToiletBowl(ctx: CanvasRenderingContext2D, x: number): void {
  const rimY = GROUND_Y - TOILET_RIM_HEIGHT;
  const half = TOILET_WIDTH / 2;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.5;

  // Pedestal.
  ctx.fillStyle = PORCELAIN;
  ctx.beginPath();
  ctx.moveTo(x - 13, rimY + 20);
  ctx.lineTo(x + 13, rimY + 20);
  ctx.lineTo(x + 17, GROUND_Y + 2);
  ctx.lineTo(x - 17, GROUND_Y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bowl: a half-ellipse under the rim.
  ctx.beginPath();
  ctx.ellipse(x, rimY + 4, half, 22, 0, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // A soft shine so it looks shiny and clean (never gross).
  ctx.fillStyle = SHADE;
  ctx.beginPath();
  ctx.ellipse(x + 10, rimY + 14, 10, 5, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Seat ring with the opening the water comes out of.
  ctx.fillStyle = '#9fd3ff';
  ctx.beginPath();
  ctx.ellipse(x, rimY + 2, half, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = PORCELAIN;
  ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = OUTLINE;
  ctx.beginPath();
  ctx.ellipse(x, rimY + 2, half + 3, 11, 0, 0, Math.PI * 2);
  ctx.stroke();
}
