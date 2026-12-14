import { WORLD_HEIGHT, WORLD_WIDTH } from '../config';

/** Space taken by the notch, rounded corners and home indicator, in CSS pixels. */
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** The part of the world that is visible on screen, in world units. */
export interface View {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Everything needed to draw the fixed-size world onto this particular screen. */
export interface Layout {
  /** Canvas size in CSS pixels. */
  cssWidth: number;
  cssHeight: number;
  /** CSS pixels per world unit. */
  scale: number;
  /** Where world point (0, 0) lands on the canvas, in CSS pixels. */
  offsetX: number;
  offsetY: number;
  /** Visible area in world units. Bigger than the world when the screen has spare room. */
  view: View;
  /** A phone held sideways: show "turn your phone" instead of the game. */
  showRotateMessage: boolean;
}

const WORLD_ASPECT = WORLD_WIDTH / WORLD_HEIGHT;

/**
 * Works out how to fit the fixed world on a screen.
 *
 * - Phones (touch screens) use the whole screen. The world is scaled to fit
 *   inside the safe area and pinned to its top, so the top of the screen is the
 *   ceiling. Any spare room shows more ground below or more sky to the sides.
 * - Desktops get a portrait frame in the middle of the window.
 */
export function computeLayout(
  viewportWidth: number,
  viewportHeight: number,
  insets: Insets,
  isTouch: boolean,
): Layout {
  let cssWidth = viewportWidth;
  const cssHeight = viewportHeight;
  if (!isTouch) cssWidth = Math.min(viewportWidth, Math.round(viewportHeight * WORLD_ASPECT));

  const showRotateMessage = isTouch && viewportWidth > viewportHeight;

  const availableWidth = Math.max(1, cssWidth - insets.left - insets.right);
  const availableHeight = Math.max(1, cssHeight - insets.top - insets.bottom);
  const scale = Math.min(availableWidth / WORLD_WIDTH, availableHeight / WORLD_HEIGHT);

  const offsetX = insets.left + (availableWidth - WORLD_WIDTH * scale) / 2;
  const offsetY = insets.top;

  return {
    cssWidth,
    cssHeight,
    scale,
    offsetX,
    offsetY,
    view: {
      left: -offsetX / scale,
      top: -offsetY / scale,
      right: (cssWidth - offsetX) / scale,
      bottom: (cssHeight - offsetY) / scale,
    },
    showRotateMessage,
  };
}

/** Converts a point on the canvas (CSS pixels) to world units. */
export function cssToWorld(layout: Layout, cssX: number, cssY: number): { x: number; y: number } {
  return {
    x: (cssX - layout.offsetX) / layout.scale,
    y: (cssY - layout.offsetY) / layout.scale,
  };
}

/**
 * Reads the iPhone safe-area sizes. CSS knows them through env(), and JavaScript
 * can only see them by asking an element styled with them.
 */
export function readSafeAreaInsets(): Insets {
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;visibility:hidden;pointer-events:none;' +
    'padding:env(safe-area-inset-top) env(safe-area-inset-right) ' +
    'env(safe-area-inset-bottom) env(safe-area-inset-left);';
  document.body.appendChild(probe);
  const style = getComputedStyle(probe);
  const insets = {
    top: parseFloat(style.paddingTop) || 0,
    right: parseFloat(style.paddingRight) || 0,
    bottom: parseFloat(style.paddingBottom) || 0,
    left: parseFloat(style.paddingLeft) || 0,
  };
  probe.remove();
  return insets;
}

/**
 * Sizes the canvas for this screen. The canvas gets one real pixel per screen
 * pixel (devicePixelRatio), so drawing stays sharp on high-resolution phones.
 */
export function applyLayout(canvas: HTMLCanvasElement, layout: Layout): number {
  const dpr = window.devicePixelRatio || 1;
  canvas.style.width = `${layout.cssWidth}px`;
  canvas.style.height = `${layout.cssHeight}px`;
  canvas.width = Math.round(layout.cssWidth * dpr);
  canvas.height = Math.round(layout.cssHeight * dpr);
  return dpr;
}
