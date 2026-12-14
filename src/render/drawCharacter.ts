import { FACE_EYE_X, FACE_EYE_Y, FACE_MOUTH_WIDTH, FACE_MOUTH_Y, PLAYER_RADIUS } from '../config';

/**
 * Draws the flyer: a little body trailing behind a big round head.
 *
 * `squeeze` goes from 1 (just farted) down to 0 (relaxed). While it's above 0
 * the face scrunches up and the head shakes a little.
 *
 * `face` is the player's photo, or null for the built-in cartoon face.
 */
export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tilt: number,
  squeeze: number,
  time: number,
  face: CanvasImageSource | null = null,
): void {
  const r = PLAYER_RADIUS;
  ctx.save();
  // A quick side-to-side wobble while squeezing.
  const shake = squeeze > 0 ? Math.sin(time * 90) * 1.6 * squeeze : 0;
  ctx.translate(x + shake, y);
  ctx.rotate(tilt);

  drawBody(ctx, r);
  // Squeezing squashes the head a little, like straining.
  ctx.scale(1 + 0.06 * squeeze, 1 - 0.06 * squeeze);
  if (face) {
    drawPhotoHead(ctx, r, face, squeeze);
  } else {
    drawHead(ctx, r);
    drawDefaultFace(ctx, r, squeeze);
  }

  ctx.restore();
}

/**
 * A round face for menus: the player's photo, or the cartoon face. Uses the
 * same drawing as the game, so the menu shows exactly what will fly.
 */
export function drawFaceThumbnail(
  ctx: CanvasRenderingContext2D,
  size: number,
  face: CanvasImageSource | null,
): void {
  const r = PLAYER_RADIUS;
  const scale = size / (2 * r + 6);
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.scale(scale, scale);
  if (face) {
    drawPhotoHead(ctx, r, face, 0);
  } else {
    drawHead(ctx, r);
    drawDefaultFace(ctx, r, 0);
  }
  ctx.restore();
}

/** The player's photo clipped to the round head, with squeeze stickers on top. */
function drawPhotoHead(ctx: CanvasRenderingContext2D, r: number, face: CanvasImageSource, squeeze: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#ffd9b3';
  ctx.fillRect(-r, -r, 2 * r, 2 * r);
  ctx.drawImage(face, -r, -r, 2 * r, 2 * r);
  ctx.restore();

  ctx.strokeStyle = '#2a2a3a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  if (squeeze > 0) drawSqueezeStickers(ctx, r, squeeze);
}

/**
 * Cartoon "straining" stickers drawn over a photo: angry eyebrows, scrunched
 * eyes, gritted teeth and red cheeks. They sit where the crop guide put the
 * eyes and mouth. Each line gets a white outline so it shows up on any photo.
 */
function drawSqueezeStickers(ctx: CanvasRenderingContext2D, r: number, squeeze: number): void {
  const eyeY = FACE_EYE_Y * r;
  const eyeX = FACE_EYE_X * r;
  const s = r / 24; // line sizes were designed for a radius of 24
  ctx.save();
  // Fade out over the last part of the squeeze instead of vanishing.
  ctx.globalAlpha = Math.min(1, squeeze * 3);

  // Red cheeks.
  ctx.fillStyle = 'rgba(255, 60, 60, 0.45)';
  ctx.beginPath();
  ctx.arc(-eyeX * 1.35, eyeY + r * 0.35, r * 0.17, 0, Math.PI * 2);
  ctx.arc(eyeX * 1.35, eyeY + r * 0.35, r * 0.17, 0, Math.PI * 2);
  ctx.fill();

  const outlined = (draw: () => void, width: number): void => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = width + 2.5 * s;
    ctx.beginPath();
    draw();
    ctx.stroke();
    ctx.strokeStyle = '#2a2a3a';
    ctx.lineWidth = width;
    ctx.beginPath();
    draw();
    ctx.stroke();
  };

  // Scrunched eyes: ">" on the left eye and "<" on the right.
  const e = 4.5 * s;
  outlined(() => {
    ctx.moveTo(-eyeX - e, eyeY - e);
    ctx.lineTo(-eyeX + e, eyeY);
    ctx.lineTo(-eyeX - e, eyeY + e);
    ctx.moveTo(eyeX + e, eyeY - e);
    ctx.lineTo(eyeX - e, eyeY);
    ctx.lineTo(eyeX + e, eyeY + e);
  }, 2.2 * s);

  // Eyebrows angled down toward the middle.
  outlined(() => {
    ctx.moveTo(-eyeX - 7 * s, eyeY - 10 * s);
    ctx.lineTo(-eyeX + 6 * s, eyeY - 6 * s);
    ctx.moveTo(eyeX + 7 * s, eyeY - 10 * s);
    ctx.lineTo(eyeX - 6 * s, eyeY - 6 * s);
  }, 2.6 * s);

  // Gritted teeth.
  const mouthW = FACE_MOUTH_WIDTH * r;
  const mouthH = r * 0.22;
  const mouthX = -mouthW / 2;
  const mouthY = FACE_MOUTH_Y * r - mouthH / 2;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#2a2a3a';
  ctx.lineWidth = 1.8 * s;
  ctx.beginPath();
  ctx.roundRect(mouthX, mouthY, mouthW, mouthH, 3 * s);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 1.1 * s;
  ctx.beginPath();
  ctx.moveTo(mouthX, mouthY + mouthH / 2);
  ctx.lineTo(mouthX + mouthW, mouthY + mouthH / 2);
  for (let i = 1; i < 4; i++) {
    ctx.moveTo(mouthX + (mouthW * i) / 4, mouthY);
    ctx.lineTo(mouthX + (mouthW * i) / 4, mouthY + mouthH);
  }
  ctx.stroke();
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
