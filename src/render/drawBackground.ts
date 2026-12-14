import { CLOUD_SPEED_FACTOR, GROUND_Y, HILL_SPEED_FACTOR } from '../config';
import type { View } from './screen';

// The clouds repeat every CLOUD_PATTERN_WIDTH units, so a short list of clouds
// fills an endless sky.
const CLOUD_PATTERN_WIDTH = 520;
const CLOUDS = [
  { x: 40, y: 90, size: 1 },
  { x: 230, y: 170, size: 0.7 },
  { x: 380, y: 60, size: 0.85 },
  { x: 470, y: 230, size: 0.6 },
];

const HILL_PATTERN_WIDTH = 300;

/** Sky, sun, clouds and hills. Everything behind the character. */
export function drawBackground(ctx: CanvasRenderingContext2D, view: View, scrollX: number): void {
  const sky = ctx.createLinearGradient(0, view.top, 0, GROUND_Y);
  sky.addColorStop(0, '#5ab8f0');
  sky.addColorStop(1, '#c4ecff');
  ctx.fillStyle = sky;
  ctx.fillRect(view.left, view.top, view.right - view.left, GROUND_Y - view.top + 1);

  drawSun(ctx, 300, 70);

  const cloudShift = scrollX * CLOUD_SPEED_FACTOR;
  forEachRepeat(view, CLOUD_PATTERN_WIDTH, cloudShift, (baseX) => {
    for (const cloud of CLOUDS) drawCloud(ctx, baseX + cloud.x, cloud.y, cloud.size);
  });

  const hillShift = scrollX * HILL_SPEED_FACTOR;
  forEachRepeat(view, HILL_PATTERN_WIDTH, hillShift, (baseX) => {
    drawHill(ctx, baseX + 60, 120, '#8fd46a');
    drawHill(ctx, baseX + 210, 80, '#7cc95a');
  });
}

/**
 * Calls draw() once for each copy of a repeating pattern that is visible, with
 * the x where that copy starts. This is what makes the scenery endless.
 */
function forEachRepeat(
  view: View,
  patternWidth: number,
  shift: number,
  draw: (baseX: number) => void,
): void {
  const offset = -(((shift % patternWidth) + patternWidth) % patternWidth);
  // Start one pattern early so shapes that hang over the left edge still show.
  const first = offset + Math.floor((view.left - offset) / patternWidth) * patternWidth - patternWidth;
  for (let x = first; x < view.right + patternWidth; x += patternWidth) draw(x);
}

function drawSun(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = 'rgba(255, 240, 150, 0.45)';
  ctx.beginPath();
  ctx.arc(x, y, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe066';
  ctx.beginPath();
  ctx.arc(x, y, 30, 0, Math.PI * 2);
  ctx.fill();
}

export function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): void {
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x, y, 22 * size, 0, Math.PI * 2);
  ctx.arc(x + 26 * size, y - 10 * size, 28 * size, 0, Math.PI * 2);
  ctx.arc(x + 56 * size, y, 22 * size, 0, Math.PI * 2);
  ctx.rect(x, y - 4 * size, 56 * size, 26 * size);
  ctx.fill();
}

function drawHill(ctx: CanvasRenderingContext2D, centerX: number, width: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(centerX, GROUND_Y + 10, width, width * 0.55, 0, Math.PI, 0);
  ctx.fill();
}
