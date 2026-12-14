import { PAPER_WIDTH } from '../config';

const OUTLINE = '#3a2a5a';
const ROLL_WIDTH = PAPER_WIDTH + 12;
const ROLL_HEIGHT = 30;
const SHEET_LENGTH = 26;

/**
 * A roll of toilet paper hanging at the top, unrolled down to the top of the
 * gap. `skyTop` is the top of the visible screen, so the holder reaches it even
 * on phones that show a little extra above the world.
 */
export function drawToiletPaper(
  ctx: CanvasRenderingContext2D,
  x: number,
  bottomY: number,
  skyTop: number,
): void {
  const half = PAPER_WIDTH / 2;
  const rollTop = -4;

  // Holder rod up to the top of the screen.
  ctx.fillStyle = '#b9c4d0';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.rect(x - 3, skyTop - 2, 6, rollTop - skyTop + 10);
  ctx.fill();
  ctx.stroke();

  // The hanging sheet, with a zigzag torn edge at the bottom.
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - half, rollTop + ROLL_HEIGHT / 2);
  ctx.lineTo(x - half, bottomY - 4);
  const teeth = 5;
  for (let i = 0; i < teeth; i++) {
    const left = x - half + (PAPER_WIDTH * i) / teeth;
    ctx.lineTo(left + PAPER_WIDTH / teeth / 2, bottomY);
    ctx.lineTo(left + PAPER_WIDTH / teeth, bottomY - 4);
  }
  ctx.lineTo(x + half, rollTop + ROLL_HEIGHT / 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dotted perforation lines between sheets.
  ctx.strokeStyle = '#c8cfe0';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([3, 4]);
  ctx.beginPath();
  for (let y = rollTop + ROLL_HEIGHT + SHEET_LENGTH; y < bottomY - 10; y += SHEET_LENGTH) {
    ctx.moveTo(x - half + 3, y);
    ctx.lineTo(x + half - 3, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // A little quilted pattern on each sheet, for cartoon charm.
  ctx.fillStyle = '#e8ecf6';
  for (let y = rollTop + ROLL_HEIGHT + SHEET_LENGTH / 2; y < bottomY - 10; y += SHEET_LENGTH) {
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // The roll itself, drawn over the top of the sheet.
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x - ROLL_WIDTH / 2, rollTop, ROLL_WIDTH, ROLL_HEIGHT, 12);
  ctx.fill();
  ctx.stroke();
  // Cardboard tube showing at the end.
  ctx.fillStyle = '#c99a5b';
  ctx.beginPath();
  ctx.ellipse(x + ROLL_WIDTH / 2 - 6, rollTop + ROLL_HEIGHT / 2, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}
