import { BEAN_RADIUS } from '../config';
import type { BeanKind } from '../game/beans';

const OUTLINE = '#3a2a5a';

/**
 * A shiny cartoon bean (kidney shape) that bobs gently. Golden beans are gold
 * with a twinkling star. `seed` just offsets the bobbing so beans don't all
 * move in step.
 */
export function drawBean(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: BeanKind,
  time: number,
  seed: number,
): void {
  const bob = Math.sin(time * 3 + seed) * 2.5;
  const r = BEAN_RADIUS;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(-0.35 + Math.sin(time * 2 + seed) * 0.12);

  if (kind === 'golden') {
    // A soft glow behind the golden bean so it stands out from far away.
    const glow = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 2.6);
    glow.addColorStop(0, 'rgba(255, 230, 90, 0.7)');
    glow.addColorStop(1, 'rgba(255, 230, 90, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Kidney shape: a fat ellipse with a dent on one side.
  ctx.fillStyle = kind === 'golden' ? '#ffcc1f' : '#a0522d';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.bezierCurveTo(-r, -r * 0.95, r, -r * 0.95, r, 0);
  ctx.bezierCurveTo(r, r * 0.8, r * 0.25, r * 0.75, 0, r * 0.35);
  ctx.bezierCurveTo(-r * 0.25, r * 0.75, -r, r * 0.8, -r, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shine.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.35, -r * 0.35, r * 0.28, r * 0.15, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (kind === 'golden') drawTwinkle(ctx, x + r * 0.9, y + bob - r * 0.9, time + seed);
}

/** A four-point star that grows and shrinks, for golden beans. */
function drawTwinkle(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const size = 3 + 3 * Math.max(0, Math.sin(time * 5));
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
}
