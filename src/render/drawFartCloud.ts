import { PUFF_END_RADIUS, PUFF_LIFETIME, PUFF_START_RADIUS } from '../config';

/**
 * One soft cartoon cloud puff. It grows and fades as it ages
 * (`progress` goes from 0 when it appears to 1 when it's gone).
 */
export function drawFartCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  age: number,
  color: string,
): void {
  const progress = Math.min(1, age / PUFF_LIFETIME);
  // Grows fast at first, then slows (feels puffy).
  const grow = 1 - (1 - progress) * (1 - progress);
  const r = PUFF_START_RADIUS + (PUFF_END_RADIUS - PUFF_START_RADIUS) * grow;

  ctx.globalAlpha = 0.85 * (1 - progress);
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(120, 170, 140, 0.6)';
  ctx.lineWidth = 1.5;
  // Three overlapping circles make a little cloud shape.
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.arc(x - r * 0.7, y + r * 0.25, r * 0.7, 0, Math.PI * 2);
  ctx.arc(x + r * 0.6, y + r * 0.3, r * 0.65, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.globalAlpha = 1;
}
