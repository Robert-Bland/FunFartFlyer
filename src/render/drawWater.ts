import { GROUND_Y, OBSTACLE_HITBOX_INSET, TOILET_RIM_HEIGHT, WATER_WIDTH } from '../config';

/**
 * The column of clean toilet water shooting up from the bowl to the bottom of
 * the gap. The bubbly top wobbles only a few units, so the drawing always stays
 * close to the (slightly smaller) hitbox and touching it never looks unfair.
 */
export function drawWater(ctx: CanvasRenderingContext2D, x: number, topY: number, time: number): void {
  const bottomY = GROUND_Y - TOILET_RIM_HEIGHT + 2;
  const half = WATER_WIDTH / 2;
  const wobble = OBSTACLE_HITBOX_INSET * 0.75;

  const gradient = ctx.createLinearGradient(x - half, 0, x + half, 0);
  gradient.addColorStop(0, '#4fb3ff');
  gradient.addColorStop(0.5, '#a8deff');
  gradient.addColorStop(1, '#4fb3ff');
  ctx.fillStyle = gradient;
  ctx.strokeStyle = '#2c7fc4';
  ctx.lineWidth = 2;

  // Wavy sides: the column ripples as it flows up.
  const segments = Math.max(2, Math.ceil((bottomY - topY) / 14));
  const sway = (y: number): number => Math.sin(y * 0.12 - time * 9) * 1.5;
  ctx.beginPath();
  ctx.moveTo(x - half + sway(bottomY), bottomY);
  for (let i = segments; i >= 0; i--) {
    const y = topY + ((bottomY - topY) * i) / segments;
    ctx.lineTo(x - half + sway(y), y);
  }
  // Bubbly top: three bumps that bob up and down a little.
  for (let i = 0; i < 3; i++) {
    const bumpX = x - half + (WATER_WIDTH * (i + 0.5)) / 3;
    const bob = (Math.sin(time * 8 + i * 2) + 1) * 0.5 * wobble;
    ctx.arc(bumpX, topY + bob + 4, WATER_WIDTH / 6, Math.PI, 0);
  }
  for (let i = 0; i <= segments; i++) {
    const y = topY + ((bottomY - topY) * i) / segments;
    ctx.lineTo(x + half + sway(y), y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // A white streak down the middle to make it look like moving water.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 12]);
  ctx.lineDashOffset = time * 60;
  ctx.beginPath();
  ctx.moveTo(x - 4, bottomY - 4);
  ctx.lineTo(x - 4, topY + 10);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineDashOffset = 0;
}
