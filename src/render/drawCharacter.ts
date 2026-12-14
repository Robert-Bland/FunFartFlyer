import { PLAYER_RADIUS } from '../config';

/**
 * Draws the flyer: a little body trailing behind a big round head.
 *
 * `squeeze` goes from 1 (just farted) down to 0 (relaxed). While it's above 0
 * the face scrunches up and the head shakes a little.
 */
export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tilt: number,
  squeeze: number,
  time: number,
): void {
  const r = PLAYER_RADIUS;
  ctx.save();
  // A quick side-to-side wobble while squeezing.
  const shake = squeeze > 0 ? Math.sin(time * 90) * 1.6 * squeeze : 0;
  ctx.translate(x + shake, y);
  ctx.rotate(tilt);

  drawBody(ctx, r);
  drawHead(ctx, r);
  drawDefaultFace(ctx, r, squeeze);

  ctx.restore();
}

/** Shirt, shorts and legs, sitting behind and below the head. */
function drawBody(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#2a2a3a';

  // Legs trailing behind.
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#f2c29b';
  ctx.beginPath();
  ctx.moveTo(-r * 1.3, r * 1.05);
  ctx.lineTo(-r * 1.95, r * 1.15);
  ctx.moveTo(-r * 1.15, r * 1.25);
  ctx.lineTo(-r * 1.7, r * 1.6);
  ctx.stroke();

  // Sneakers.
  ctx.fillStyle = '#ff5a5a';
  ctx.beginPath();
  ctx.ellipse(-r * 2.0, r * 1.15, 6, 4.5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-r * 1.75, r * 1.65, 6, 4.5, 0.5, 0, Math.PI * 2);
  ctx.fill();

  // Shorts (the important end).
  ctx.fillStyle = '#3d7be0';
  ctx.strokeStyle = '#2a2a3a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(-r * 1.1, r * 1.05, r * 0.5, r * 0.4, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Shirt.
  ctx.fillStyle = '#ffcc33';
  ctx.beginPath();
  ctx.ellipse(-r * 0.6, r * 0.72, r * 0.6, r * 0.45, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawHead(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.fillStyle = '#ffd9b3';
  ctx.strokeStyle = '#2a2a3a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // A tuft of hair so the head has a "front" and a "top".
  ctx.fillStyle = '#7a4a24';
  ctx.beginPath();
  ctx.arc(0, 0, r, Math.PI * 1.05, Math.PI * 1.75);
  ctx.quadraticCurveTo(r * 0.1, -r * 0.55, -r * 0.95, -r * 0.2);
  ctx.closePath();
  ctx.fill();
}

/**
 * The built-in cartoon face. Kept separate from the head so a player's photo
 * can replace it later while the squeeze overlays stay the same.
 */
export function drawDefaultFace(ctx: CanvasRenderingContext2D, r: number, squeeze: number): void {
  const eyeY = -r * 0.12;
  const leftEyeX = r * 0.08;
  const rightEyeX = r * 0.5;
  ctx.strokeStyle = '#2a2a3a';
  ctx.lineCap = 'round';

  // Cheeks: always a little pink, bright red while squeezing.
  ctx.fillStyle = `rgba(255, 80, 80, ${0.25 + 0.45 * squeeze})`;
  ctx.beginPath();
  ctx.arc(r * 0.0, r * 0.32, r * 0.16, 0, Math.PI * 2);
  ctx.arc(r * 0.72, r * 0.32, r * 0.14, 0, Math.PI * 2);
  ctx.fill();

  if (squeeze > 0) {
    // Scrunched eyes: ">" and "<" shapes.
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 5, eyeY - 5);
    ctx.lineTo(leftEyeX + 4, eyeY);
    ctx.lineTo(leftEyeX - 5, eyeY + 5);
    ctx.moveTo(rightEyeX + 5, eyeY - 5);
    ctx.lineTo(rightEyeX - 4, eyeY);
    ctx.lineTo(rightEyeX + 5, eyeY + 5);
    ctx.stroke();

    // Eyebrows angled down toward the middle.
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 7, eyeY - 12);
    ctx.lineTo(leftEyeX + 6, eyeY - 8);
    ctx.moveTo(rightEyeX + 7, eyeY - 12);
    ctx.lineTo(rightEyeX - 6, eyeY - 8);
    ctx.stroke();

    // Gritted teeth.
    const mouthX = r * 0.1;
    const mouthY = r * 0.38;
    const mouthW = r * 0.5;
    const mouthH = r * 0.22;
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mouthX, mouthY, mouthW, mouthH, 3);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(mouthX, mouthY + mouthH / 2);
    ctx.lineTo(mouthX + mouthW, mouthY + mouthH / 2);
    for (let i = 1; i < 4; i++) {
      ctx.moveTo(mouthX + (mouthW * i) / 4, mouthY);
      ctx.lineTo(mouthX + (mouthW * i) / 4, mouthY + mouthH);
    }
    ctx.stroke();
  } else {
    // Happy open eyes looking forward.
    for (const eyeX of [leftEyeX, rightEyeX]) {
      ctx.fillStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeY, 5, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2a2a3a';
      ctx.beginPath();
      ctx.arc(eyeX + 1.5, eyeY + 0.5, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Relaxed eyebrows.
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 5, eyeY - 11);
    ctx.lineTo(leftEyeX + 5, eyeY - 12);
    ctx.moveTo(rightEyeX - 5, eyeY - 12);
    ctx.lineTo(rightEyeX + 5, eyeY - 11);
    ctx.stroke();

    // Big grin.
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(r * 0.32, r * 0.28, r * 0.26, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
}
