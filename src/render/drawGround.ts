import { GROUND_Y } from '../config';
import type { View } from './screen';

const STRIPE_WIDTH = 28;
const GRASS_HEIGHT = 16;

/** Grass and dirt along the bottom. Stripes scroll so the ground looks like it moves. */
export function drawGround(ctx: CanvasRenderingContext2D, view: View, scrollX: number): void {
  const width = view.right - view.left;
  const bottom = Math.max(view.bottom, GROUND_Y + 1);

  // Dirt, filling all the way to the bottom of the screen on tall phones.
  ctx.fillStyle = '#e0b46c';
  ctx.fillRect(view.left, GROUND_Y, width, bottom - GROUND_Y);

  // Diagonal stripes in the dirt. Clip so they stay below the grass.
  ctx.save();
  ctx.beginPath();
  ctx.rect(view.left, GROUND_Y + GRASS_HEIGHT, width, bottom - GROUND_Y);
  ctx.clip();
  ctx.fillStyle = '#d29f55';
  const offset = -(((scrollX % (STRIPE_WIDTH * 2)) + STRIPE_WIDTH * 2) % (STRIPE_WIDTH * 2));
  const start = view.left + offset - STRIPE_WIDTH * 2 - (bottom - GROUND_Y);
  for (let x = start; x < view.right + STRIPE_WIDTH; x += STRIPE_WIDTH * 2) {
    const height = bottom - GROUND_Y;
    ctx.beginPath();
    ctx.moveTo(x, bottom);
    ctx.lineTo(x + STRIPE_WIDTH, bottom);
    ctx.lineTo(x + STRIPE_WIDTH + height, GROUND_Y);
    ctx.lineTo(x + height, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Grass on top, with a darker edge so the "floor" line is easy to see.
  ctx.fillStyle = '#5cc94a';
  ctx.fillRect(view.left, GROUND_Y, width, GRASS_HEIGHT);
  ctx.fillStyle = '#3fa535';
  ctx.fillRect(view.left, GROUND_Y + GRASS_HEIGHT - 4, width, 4);
  ctx.fillStyle = '#2f8a2a';
  ctx.fillRect(view.left, GROUND_Y, width, 3);
}
