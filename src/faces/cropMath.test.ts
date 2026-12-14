import { describe, expect, it } from 'vitest';
import { CROP_MAX_ZOOM } from '../config';
import {
  clampCrop,
  cropSourceSquare,
  fitCrop,
  maxScale,
  minScale,
  panCrop,
  workingSize,
  zoomCrop,
  type CropState,
} from './cropMath';

const VIEW = 300;
const CIRCLE = 260;

/** True when the photo covers the whole circle (no empty corners). */
function coversCircle(s: CropState): boolean {
  const left = (s.viewSize - s.circleSize) / 2;
  const right = left + s.circleSize;
  return (
    s.x <= left + 1e-9 &&
    s.y <= left + 1e-9 &&
    s.x + s.imageWidth * s.scale >= right - 1e-9 &&
    s.y + s.imageHeight * s.scale >= right - 1e-9
  );
}

describe('crop: starting fit', () => {
  it('a wide photo starts zoomed so its height just fills the circle, centered', () => {
    const s = fitCrop(1600, 900, VIEW, CIRCLE);
    expect(s.scale).toBeCloseTo(CIRCLE / 900);
    expect(coversCircle(s)).toBe(true);
    const src = cropSourceSquare(s);
    expect(src.size).toBeCloseTo(900);
    expect(src.x).toBeCloseTo((1600 - 900) / 2); // centered
    expect(src.y).toBeCloseTo(0);
  });

  it('a tall photo starts with its width filling the circle', () => {
    const s = fitCrop(900, 1600, VIEW, CIRCLE);
    expect(s.scale).toBeCloseTo(CIRCLE / 900);
    expect(coversCircle(s)).toBe(true);
  });
});

describe('crop: dragging', () => {
  it('moves the photo', () => {
    const s = fitCrop(1600, 900, VIEW, CIRCLE);
    const moved = panCrop(s, 40, 0);
    expect(moved.x).toBeCloseTo(s.x + 40);
  });

  it('never drags so far that the circle shows an empty edge', () => {
    const s = fitCrop(1600, 900, VIEW, CIRCLE);
    for (const [dx, dy] of [[5000, 0], [-5000, 0], [0, 5000], [0, -5000], [3000, -3000]] as const) {
      expect(coversCircle(panCrop(s, dx, dy))).toBe(true);
    }
  });
});

describe('crop: zooming', () => {
  it('cannot zoom out past filling the circle, or in past the max', () => {
    const s = fitCrop(1600, 900, VIEW, CIRCLE);
    expect(zoomCrop(s, 0.0001, 150, 150).scale).toBeCloseTo(minScale(s));
    expect(zoomCrop(s, 1000, 150, 150).scale).toBeCloseTo(maxScale(s));
    expect(maxScale(s) / minScale(s)).toBeCloseTo(CROP_MAX_ZOOM);
  });

  it('keeps the spot under your fingers in place while zooming', () => {
    const s = fitCrop(1600, 900, VIEW, CIRCLE);
    const anchor = { x: 150, y: 150 }; // middle of the view
    const before = { px: (anchor.x - s.x) / s.scale, py: (anchor.y - s.y) / s.scale };
    const zoomed = zoomCrop(s, s.scale * 2, anchor.x, anchor.y);
    const after = { px: (anchor.x - zoomed.x) / zoomed.scale, py: (anchor.y - zoomed.y) / zoomed.scale };
    expect(after.px).toBeCloseTo(before.px);
    expect(after.py).toBeCloseTo(before.py);
  });

  it('still covers the circle after zooming at an edge', () => {
    const s = panCrop(fitCrop(1600, 900, VIEW, CIRCLE), -5000, 0);
    const zoomed = zoomCrop(s, s.scale * 1.01, 0, 0);
    expect(coversCircle(zoomed)).toBe(true);
    expect(coversCircle(zoomCrop(zoomed, minScale(zoomed), 300, 300))).toBe(true);
  });
});

describe('crop: the saved square', () => {
  it('is always inside the photo, whatever the player does', () => {
    let s = fitCrop(1200, 1700, VIEW, CIRCLE);
    const moves: Array<[number, number, number]> = [
      [100, -50, 1.5], [-800, 900, 3], [400, 400, 0.2], [-2000, -2000, 10], [7, 3, 1.1],
    ];
    for (const [dx, dy, zoom] of moves) {
      s = zoomCrop(panCrop(s, dx, dy), s.scale * zoom, 80, 200);
      const src = cropSourceSquare(s);
      expect(src.x).toBeGreaterThanOrEqual(0);
      expect(src.y).toBeGreaterThanOrEqual(0);
      expect(src.x + src.size).toBeLessThanOrEqual(1200 + 1e-6);
      expect(src.y + src.size).toBeLessThanOrEqual(1700 + 1e-6);
      expect(src.size).toBeGreaterThan(0);
    }
  });

  it('zooming in picks a smaller part of the photo', () => {
    const s = fitCrop(1600, 900, VIEW, CIRCLE);
    expect(cropSourceSquare(zoomCrop(s, s.scale * 2, 150, 150)).size).toBeCloseTo(450);
  });

  it('clampCrop leaves a valid position unchanged', () => {
    const s = fitCrop(1600, 900, VIEW, CIRCLE);
    expect(clampCrop(s)).toEqual(s);
  });
});

describe('shrinking big photos before cropping', () => {
  it('shrinks the longest side to the limit and keeps the shape', () => {
    expect(workingSize(4032, 3024, 1600)).toEqual({ width: 1600, height: 1200 });
    expect(workingSize(3024, 4032, 1600)).toEqual({ width: 1200, height: 1600 });
  });

  it('never enlarges small photos', () => {
    expect(workingSize(640, 480, 1600)).toEqual({ width: 640, height: 480 });
  });
});
