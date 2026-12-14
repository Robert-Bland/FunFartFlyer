export interface InputHandlers {
  /**
   * A tap or click at a point in world units. Returns nothing; the game decides
   * whether it hit a button or counts as a flap.
   */
  onTap(worldX: number, worldY: number): void;
  /** Space or arrow-up on a keyboard. Same as tapping empty space. */
  onActionKey(): void;
  /** P or Escape on a keyboard. */
  onPauseKey(): void;
  /** M on a keyboard. */
  onMuteKey(): void;
  /**
   * A finger lifted, a click finished, or a key was pressed. Browsers (iOS
   * especially) only allow sound to start from one of these, not from a finger
   * going down, so this is where sound gets unlocked.
   */
  onSoundGesture(): void;
}

/**
 * Listens for taps, clicks and keys, and blocks the phone browser habits that
 * get in the way of a tapping game: zooming, scrolling, text selection and
 * long-press menus.
 */
export function setupInput(
  canvas: HTMLCanvasElement,
  toWorld: (cssX: number, cssY: number) => { x: number; y: number },
  handlers: InputHandlers,
): void {
  // Pointer events cover touch, mouse and pen with one listener. Reacting on
  // "down" (not "click") makes flaps feel instant instead of waiting for a lift.
  canvas.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    const bounds = canvas.getBoundingClientRect();
    const point = toWorld(event.clientX - bounds.left, event.clientY - bounds.top);
    handlers.onTap(point.x, point.y);
  });

  canvas.addEventListener('pointerup', () => handlers.onSoundGesture());
  // Older iOS versions only count touchend, so listen to both.
  canvas.addEventListener('touchend', () => handlers.onSoundGesture());

  window.addEventListener('keydown', (event) => {
    // Let typing in text boxes (like naming a face later) work normally.
    const target = event.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
    // Keys pressed on the face screens belong to those screens, not the game.
    if (target instanceof Element && target.closest('[data-ui-overlay]')) return;
    handlers.onSoundGesture();
    if (event.code === 'Space' || event.code === 'ArrowUp') {
      event.preventDefault(); // otherwise space scrolls the page
      if (!event.repeat) handlers.onActionKey();
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      if (!event.repeat) handlers.onPauseKey();
    } else if (event.code === 'KeyM') {
      if (!event.repeat) handlers.onMuteKey();
    }
  });

  const block = (event: Event): void => event.preventDefault();
  // Long-press menu (and right-click menu on desktop).
  canvas.addEventListener('contextmenu', block);
  // Double-tap zoom.
  canvas.addEventListener('dblclick', block);
  // Pinch zoom on iOS Safari, which ignores user-scalable=no.
  document.addEventListener('gesturestart', block);
  // Pull-to-refresh and page bouncing that start on the game. Only on the canvas,
  // so future scrollable menus (face list, scores) still scroll. Must be
  // non-passive to be allowed to block.
  canvas.addEventListener('touchmove', block, { passive: false });
}
