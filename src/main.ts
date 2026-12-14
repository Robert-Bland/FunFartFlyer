import './style.css';
import { startLoop } from './game/loop';
import { createGame, pause, pressAction, step } from './game/state';
import { renderGame } from './render/renderGame';
import { applyLayout, computeLayout, cssToWorld, readSafeAreaInsets, type Layout } from './render/screen';
import { INVINCIBLE_BUTTON, PAUSE_BUTTON, isInside } from './ui/buttons';
import { setupInput } from './ui/input';

const foundCanvas = document.querySelector<HTMLCanvasElement>('#game');
const context = foundCanvas?.getContext('2d');
if (!foundCanvas || !context) throw new Error('Could not find the game canvas.');
// Re-declared so TypeScript knows they can't be null inside the functions below.
const canvas = foundCanvas;
const ctx = context;

// Debug mode is opt-in through the address bar: ?debug=1
const debug = new URLSearchParams(window.location.search).get('debug') === '1';

const state = createGame();

let layout: Layout;
let dpr = 1;
function measure(): void {
  // Must be checked each time: a phone can add a mouse, or a laptop has touch.
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  layout = computeLayout(window.innerWidth, window.innerHeight, readSafeAreaInsets(), isTouch);
  dpr = applyLayout(canvas, layout);
}
measure();
window.addEventListener('resize', measure);
// Some phones report the new size a moment after rotating.
window.addEventListener('orientationchange', () => setTimeout(measure, 200));

setupInput(canvas, (x, y) => cssToWorld(layout, x, y), {
  onTap(x, y) {
    if (layout.showRotateMessage) return;
    if (debug && isInside(INVINCIBLE_BUTTON, x, y, 0)) {
      state.invincible = !state.invincible;
      return;
    }
    // The pause button only exists while playing, and pressing it is never a flap.
    if (state.phase === 'playing' && isInside(PAUSE_BUTTON, x, y)) {
      pause(state);
      return;
    }
    pressAction(state);
  },
  onActionKey() {
    if (!layout.showRotateMessage) pressAction(state);
  },
  onPauseKey() {
    if (state.phase === 'playing') pause(state);
    else if (state.phase === 'paused') pressAction(state);
  },
});

// Pause when the app is switched away from (home button, phone call, new tab).
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause(state);
});
// Sideways on a phone also pauses, so a run isn't lost while they turn it back.
window.addEventListener('resize', () => {
  if (layout.showRotateMessage) pause(state);
});

// A smoothed frames-per-second reading for debug mode.
let fps = 60;
let lastFrame = performance.now();

startLoop(
  (dt) => step(state, dt),
  (alpha) => {
    const now = performance.now();
    const frameMs = now - lastFrame;
    lastFrame = now;
    if (frameMs > 0) fps += (1000 / frameMs - fps) * 0.05;
    renderGame(ctx, layout, state, alpha, { debug, fps, dpr });
  },
);
