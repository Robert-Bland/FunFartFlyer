import { gapBottom, gapTop, type Obstacle } from '../game/obstacles';
import { drawToiletBowl, drawToiletTank } from './drawToilet';
import { drawToiletPaper } from './drawToiletPaper';
import { drawWater } from './drawWater';

/**
 * Draws one full obstacle at horizontal position x (already blended for smooth
 * motion). Layer order: paper, tank, water, then the bowl in front.
 */
export function drawObstacle(
  ctx: CanvasRenderingContext2D,
  obstacle: Obstacle,
  x: number,
  skyTop: number,
  time: number,
): void {
  drawToiletPaper(ctx, x, gapTop(obstacle), skyTop);
  drawToiletTank(ctx, x);
  drawWater(ctx, x, gapBottom(obstacle), time);
  drawToiletBowl(ctx, x);
}
