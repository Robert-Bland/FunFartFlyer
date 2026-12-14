import { CROP_MAX_ZOOM } from '../config';

/**
 * Where the photo sits in the square crop view. The view is `viewSize` pixels
 * square, with a circle of `circleSize` pixels in its middle. The photo is
 * drawn at (`x`, `y`), `scale` times its real size.
 */
export interface CropState {
  imageWidth: number;
  imageHeight: number;
  viewSize: number;
  circleSize: number;
  scale: number;
  x: number;
  y: number;
}

/** The part of the original photo that ends up inside the circle. */
export interface SourceSquare {
  x: number;
  y: number;
  size: number;
}

/** Smallest zoom where the photo still fills the whole circle. */
export function minScale(state: Pick<CropState, 'imageWidth' | 'imageHeight' | 'circleSize'>): number {
  return state.circleSize / Math.min(state.imageWidth, state.imageHeight);
}

export function maxScale(state: Pick<CropState, 'imageWidth' | 'imageHeight' | 'circleSize'>): number {
  return minScale(state) * CROP_MAX_ZOOM;
}

/** Starting position: zoomed out as far as allowed, photo centered. */
export function fitCrop(imageWidth: number, imageHeight: number, viewSize: number, circleSize: number): CropState {
  const scale = minScale({ imageWidth, imageHeight, circleSize });
  return clampCrop({
    imageWidth,
    imageHeight,
    viewSize,
    circleSize,
    scale,
    x: (viewSize - imageWidth * scale) / 2,
    y: (viewSize - imageHeight * scale) / 2,
  });
}

/**
 * Keeps the zoom within limits and the photo covering the whole circle, so
 * there's never an empty corner in a saved face.
 */
export function clampCrop(state: CropState): CropState {
  const scale = Math.min(maxScale(state), Math.max(minScale(state), state.scale));
  const circleLeft = (state.viewSize - state.circleSize) / 2;
  const circleRight = circleLeft + state.circleSize;
  const width = state.imageWidth * scale;
  const height = state.imageHeight * scale;
  // The photo's left edge can't be right of the circle's left edge, and its
  // right edge can't be left of the circle's right edge (same for top/bottom).
  const x = Math.min(circleLeft, Math.max(circleRight - width, state.x));
  const y = Math.min(circleLeft, Math.max(circleRight - height, state.y));
  return { ...state, scale, x, y };
}

/** Drags the photo by (dx, dy) view pixels. */
export function panCrop(state: CropState, dx: number, dy: number): CropState {
  return clampCrop({ ...state, x: state.x + dx, y: state.y + dy });
}

/**
 * Zooms to `newScale`, keeping the photo point under (`anchorX`, `anchorY`)
 * in the same place. That's what makes pinch and mouse-wheel zoom feel natural:
 * the spot under your fingers stays under your fingers.
 */
export function zoomCrop(state: CropState, newScale: number, anchorX: number, anchorY: number): CropState {
  const limited = Math.min(maxScale(state), Math.max(minScale(state), newScale));
  const ratio = limited / state.scale;
  return clampCrop({
    ...state,
    scale: limited,
    x: anchorX - (anchorX - state.x) * ratio,
    y: anchorY - (anchorY - state.y) * ratio,
  });
}

/** The square of the original photo (in photo pixels) that's inside the circle. */
export function cropSourceSquare(state: CropState): SourceSquare {
  const circleLeft = (state.viewSize - state.circleSize) / 2;
  const size = state.circleSize / state.scale;
  const x = (circleLeft - state.x) / state.scale;
  const y = (circleLeft - state.y) / state.scale;
  // Tiny rounding errors could poke a fraction of a pixel outside the photo.
  return {
    x: Math.max(0, Math.min(state.imageWidth - size, x)),
    y: Math.max(0, Math.min(state.imageHeight - size, y)),
    size: Math.min(size, state.imageWidth, state.imageHeight),
  };
}

/**
 * Size to shrink a photo to before cropping: longest side at most `maxSide`,
 * never enlarged.
 */
export function workingSize(width: number, height: number, maxSide: number): { width: number; height: number } {
  const shrink = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.round(width * shrink), height: Math.round(height * shrink) };
}
