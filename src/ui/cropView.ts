import { FACE_EYE_X, FACE_EYE_Y, FACE_MOUTH_WIDTH, FACE_MOUTH_Y } from '../config';
import {
  cropSourceSquare,
  fitCrop,
  maxScale,
  minScale,
  panCrop,
  zoomCrop,
  type CropState,
  type SourceSquare,
} from '../faces/cropMath';
import { el } from './dom';

/**
 * The "line up your face" screen. Shows the photo behind a circle; drag to
 * move, pinch (or mouse wheel, or the slider) to zoom. Calls `onUse` with the
 * chosen part of the photo, or `onBack` to give up.
 */
export function createCropView(
  photo: HTMLCanvasElement,
  onUse: (square: SourceSquare) => Promise<void>,
  onBack: () => void,
): HTMLElement {
  const viewSize = Math.min(window.innerWidth - 48, 340);
  const circleSize = Math.round(viewSize * 0.86);
  const dpr = window.devicePixelRatio || 1;

  const canvas = el('canvas', { className: 'crop-canvas', width: Math.round(viewSize * dpr), height: Math.round(viewSize * dpr) });
  canvas.style.width = `${viewSize}px`;
  canvas.style.height = `${viewSize}px`;
  const ctx = canvas.getContext('2d');

  let state: CropState = fitCrop(photo.width, photo.height, viewSize, circleSize);

  // The slider works on a log scale, so each notch zooms by the same amount.
  const slider = el('input', { className: 'zoom-slider', type: 'range', min: '0', max: '1000', value: '0' });
  slider.setAttribute('aria-label', 'Zoom');
  const scaleToSlider = (scale: number): string => {
    const t = Math.log(scale / minScale(state)) / Math.log(maxScale(state) / minScale(state));
    return String(Math.round(t * 1000));
  };
  const sliderToScale = (value: number): number =>
    minScale(state) * Math.pow(maxScale(state) / minScale(state), value / 1000);

  const update = (next: CropState): void => {
    state = next;
    slider.value = scaleToSlider(state.scale);
    draw();
  };

  function draw(): void {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#2b3a55';
    ctx.fillRect(0, 0, viewSize, viewSize);
    ctx.drawImage(photo, state.x, state.y, photo.width * state.scale, photo.height * state.scale);

    // Darken everything outside the circle (a square with a round hole).
    const c = viewSize / 2;
    const r = circleSize / 2;
    ctx.fillStyle = 'rgba(30, 20, 60, 0.6)';
    ctx.beginPath();
    ctx.rect(0, 0, viewSize, viewSize);
    ctx.arc(c, c, r, 0, Math.PI * 2, true);
    ctx.fill('evenodd');
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.stroke();

    // Guide: where the eyes and mouth should go, so the squeeze face lines up.
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(c + side * FACE_EYE_X * r, c + FACE_EYE_Y * r, r * 0.13, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(c - (FACE_MOUTH_WIDTH * r) / 2, c + FACE_MOUTH_Y * r);
    ctx.quadraticCurveTo(c, c + FACE_MOUTH_Y * r + r * 0.12, c + (FACE_MOUTH_WIDTH * r) / 2, c + FACE_MOUTH_Y * r);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // ---- Drag and pinch, with one listener set for mouse, touch and pen ----
  const pointers = new Map<number, { x: number; y: number }>();
  const local = (event: PointerEvent): { x: number; y: number } => {
    const bounds = canvas.getBoundingClientRect();
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  };

  canvas.addEventListener('pointerdown', (event) => {
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, local(event));
  });

  canvas.addEventListener('pointermove', (event) => {
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    const point = local(event);

    if (pointers.size === 1) {
      pointers.set(event.pointerId, point);
      update(panCrop(state, point.x - previous.x, point.y - previous.y));
      return;
    }

    // Two fingers: zoom by how much the gap between them changed, around the
    // point halfway between them, and move with that halfway point.
    const other = [...pointers.entries()].find(([id]) => id !== event.pointerId)?.[1];
    if (!other) return;
    const before = { dist: Math.hypot(previous.x - other.x, previous.y - other.y), midX: (previous.x + other.x) / 2, midY: (previous.y + other.y) / 2 };
    const after = { dist: Math.hypot(point.x - other.x, point.y - other.y), midX: (point.x + other.x) / 2, midY: (point.y + other.y) / 2 };
    pointers.set(event.pointerId, point);
    if (before.dist < 1) return;
    const zoomed = zoomCrop(state, state.scale * (after.dist / before.dist), before.midX, before.midY);
    update(panCrop(zoomed, after.midX - before.midX, after.midY - before.midY));
  });

  const release = (event: PointerEvent): void => {
    pointers.delete(event.pointerId);
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  canvas.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      const bounds = canvas.getBoundingClientRect();
      const factor = Math.exp(-event.deltaY * 0.0015);
      update(zoomCrop(state, state.scale * factor, event.clientX - bounds.left, event.clientY - bounds.top));
    },
    { passive: false },
  );

  slider.addEventListener('input', () => {
    update(zoomCrop(state, sliderToScale(Number(slider.value)), viewSize / 2, viewSize / 2));
  });

  const back = el('button', { className: 'big-button', textContent: 'Back', type: 'button' });
  const use = el('button', { className: 'big-button primary', textContent: 'Use this face', type: 'button' });
  back.addEventListener('click', onBack);
  use.addEventListener('click', () => {
    // Ignore extra taps while this one is being handled, so a double tap
    // can't save the same face twice.
    if (use.disabled) return;
    use.disabled = true;
    void onUse(cropSourceSquare(state)).finally(() => {
      use.disabled = false;
    });
  });

  draw();
  return el('div', { className: 'panel' }, [
    el('h2', { textContent: 'Line up your face' }),
    el('p', {
      className: 'note',
      textContent: 'Drag to move, pinch to zoom. Put your eyes and mouth on the dotted guides.',
    }),
    canvas,
    slider,
    el('div', { className: 'button-row' }, [back, use]),
  ]);
}
