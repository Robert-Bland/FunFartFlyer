import { RESTART_DELAY, WORLD_HEIGHT, WORLD_WIDTH } from '../config';
import { FACES_BUTTON, INVINCIBLE_BUTTON, MUTE_BUTTON, PAUSE_BUTTON } from '../ui/buttons';

const FONT = '"Trebuchet MS", "Arial Rounded MT Bold", system-ui, sans-serif';
const CENTER_X = WORLD_WIDTH / 2;

/** Big cartoon text: white fill with a thick dark outline so it reads on any background. */
function outlinedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  fill = '#ffffff',
): void {
  ctx.font = `bold ${size}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.22;
  ctx.strokeStyle = '#3a2a5a';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

function panel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.strokeStyle = '#3a2a5a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 22);
  ctx.fill();
  ctx.stroke();
}

/** Gentle 0..1 pulse, used to make "tap" prompts breathe. */
function pulse(time: number): number {
  return 0.5 + 0.5 * Math.sin(time * Math.PI * 2 * 1.2);
}

export function drawTitleScreen(ctx: CanvasRenderingContext2D, time: number): void {
  outlinedText(ctx, 'Fun Fart', CENTER_X, 120, 52, '#ffe066');
  outlinedText(ctx, 'Flyer', CENTER_X, 175, 52, '#ffe066');
  ctx.globalAlpha = 0.55 + 0.45 * pulse(time);
  outlinedText(ctx, 'Tap to start', CENTER_X, 380, 30);
  ctx.globalAlpha = 1;
}

export function drawReadyHint(ctx: CanvasRenderingContext2D, time: number): void {
  outlinedText(ctx, 'Get ready!', CENTER_X, 140, 38, '#ffe066');
  ctx.globalAlpha = 0.55 + 0.45 * pulse(time);
  outlinedText(ctx, 'Tap to fart and fly up', CENTER_X, 390, 22);
  ctx.globalAlpha = 1;
}

/**
 * The current score, big at the top-center during a run. It gives a quick
 * bounce when it goes up (`sinceScore` is seconds since the last increase).
 */
export function drawScore(ctx: CanvasRenderingContext2D, score: number, sinceScore: number): void {
  const bounce = sinceScore < 0.25 ? Math.sin((sinceScore / 0.25) * Math.PI) * 0.25 : 0;
  ctx.save();
  ctx.translate(CENTER_X, 50);
  ctx.scale(1 + bounce, 1 + bounce);
  outlinedText(ctx, String(score), 0, 0, 44);
  ctx.restore();
}

/** A "+2" or "+5" that floats up from a collected bean and fades away. */
export function drawPopup(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  golden: boolean,
  progress: number,
): void {
  ctx.globalAlpha = Math.max(0, 1 - progress * progress);
  outlinedText(ctx, text, x, y - 40 * progress, golden ? 30 : 22, golden ? '#ffe066' : '#ffffff');
  ctx.globalAlpha = 1;
}

export function drawGameOver(ctx: CanvasRenderingContext2D, phaseTime: number, score: number): void {
  // Pop in: start a bit small and grow to full size quickly.
  const grow = Math.min(1, phaseTime / 0.25);
  const scale = 0.7 + 0.3 * grow;
  ctx.save();
  ctx.translate(CENTER_X, 260);
  ctx.scale(scale, scale);
  ctx.translate(-CENTER_X, -260);
  panel(ctx, 50, 170, WORLD_WIDTH - 100, 190);
  outlinedText(ctx, 'Oops!', CENTER_X, 215, 46, '#ff7a59');
  outlinedText(ctx, `Score: ${score}`, CENTER_X, 270, 30, '#ffe066');
  // Only invite a tap once taps will actually work (see RESTART_DELAY).
  ctx.globalAlpha = phaseTime >= RESTART_DELAY ? 0.55 + 0.45 * pulse(phaseTime) : 0.25;
  outlinedText(ctx, 'Tap to try again', CENTER_X, 325, 24);
  ctx.globalAlpha = 1;
  ctx.restore();
}

export function drawPauseButton(ctx: CanvasRenderingContext2D): void {
  const { x, y, width, height } = PAUSE_BUTTON;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.strokeStyle = '#3a2a5a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3a2a5a';
  const barW = 6;
  const barH = height * 0.45;
  const barY = y + (height - barH) / 2;
  ctx.fillRect(x + width / 2 - barW - 3, barY, barW, barH);
  ctx.fillRect(x + width / 2 + 3, barY, barW, barH);
}

/** A speaker icon: with sound waves when on, with an X when muted. */
export function drawMuteButton(ctx: CanvasRenderingContext2D, muted: boolean): void {
  const { x, y, width, height } = MUTE_BUTTON;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.strokeStyle = '#3a2a5a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 10);
  ctx.fill();
  ctx.stroke();

  const cx = x + width / 2 - 5;
  const cy = y + height / 2;
  // Speaker: a small box and a cone.
  ctx.fillStyle = '#3a2a5a';
  ctx.beginPath();
  ctx.moveTo(cx - 9, cy - 5);
  ctx.lineTo(cx - 3, cy - 5);
  ctx.lineTo(cx + 4, cy - 11);
  ctx.lineTo(cx + 4, cy + 11);
  ctx.lineTo(cx - 3, cy + 5);
  ctx.lineTo(cx - 9, cy + 5);
  ctx.closePath();
  ctx.fill();

  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (muted) {
    ctx.strokeStyle = '#e0453a';
    ctx.moveTo(cx + 9, cy - 6);
    ctx.lineTo(cx + 19, cy + 6);
    ctx.moveTo(cx + 19, cy - 6);
    ctx.lineTo(cx + 9, cy + 6);
  } else {
    ctx.arc(cx + 6, cy, 6, -0.9, 0.9);
    ctx.moveTo(cx + 6 + 11 * Math.cos(-0.9), cy + 11 * Math.sin(-0.9));
    ctx.arc(cx + 6, cy, 11, -0.9, 0.9);
  }
  ctx.stroke();
}

/** One-time hint on iPhones, where the silent switch also mutes web games. */
export function drawSilentHint(ctx: CanvasRenderingContext2D): void {
  const text = 'Sound off? Check your silent switch.';
  ctx.font = `bold 15px ${FONT}`;
  const width = ctx.measureText(text).width + 28;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.roundRect(CENTER_X - width / 2, 505, width, 32, 16);
  ctx.fill();
  ctx.fillStyle = '#3a2a5a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, CENTER_X, 521);
}

/** The title screen's "Faces" button, with who's flying written under it. */
export function drawFacesButton(ctx: CanvasRenderingContext2D, flyerName: string): void {
  const { x, y, width, height } = FACES_BUTTON;
  ctx.fillStyle = '#ffe066';
  ctx.strokeStyle = '#3a2a5a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3a2a5a';
  ctx.font = `bold 20px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('😀 Faces', x + width / 2, y + height / 2 + 1);
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#3a2a5a';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  const label = `Flying: ${flyerName}`;
  ctx.strokeText(label, x + width / 2, y - 12);
  ctx.fillText(label, x + width / 2, y - 12);
}

export function drawPausedOverlay(ctx: CanvasRenderingContext2D, time: number): void {
  ctx.fillStyle = 'rgba(30, 20, 60, 0.45)';
  ctx.fillRect(-WORLD_WIDTH, -WORLD_HEIGHT, WORLD_WIDTH * 3, WORLD_HEIGHT * 3);
  outlinedText(ctx, 'Paused', CENTER_X, 250, 48, '#ffe066');
  ctx.globalAlpha = 0.55 + 0.45 * pulse(time);
  outlinedText(ctx, 'Tap to keep flying', CENTER_X, 320, 24);
  ctx.globalAlpha = 1;
}

/** Drawn in CSS pixels (not world units), since the world isn't shown sideways. */
export function drawRotateMessage(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.fillStyle = '#5ab8f0';
  ctx.fillRect(0, 0, width, height);
  const size = Math.min(width, height) * 0.08;
  outlinedText(ctx, 'Turn your phone upright', width / 2, height / 2 - size, size);
  outlinedText(ctx, 'to play!', width / 2, height / 2 + size * 0.6, size, '#ffe066');
}

export function drawInvincibleButton(ctx: CanvasRenderingContext2D, on: boolean): void {
  const { x, y, width, height } = INVINCIBLE_BUTTON;
  ctx.fillStyle = on ? '#2e9e4f' : 'rgba(0, 0, 0, 0.6)';
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 14px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Invincible: ${on ? 'ON' : 'OFF'}`, x + width / 2, y + height / 2);
}
