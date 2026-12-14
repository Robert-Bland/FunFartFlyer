import './style.css';
import { SoundPlayer } from './audio/soundPlayer';
import { startLoop } from './game/loop';
import { createGame, pause, pressAction, step } from './game/state';
import { renderGame } from './render/renderGame';
import { applyLayout, computeLayout, cssToWorld, readSafeAreaInsets, type Layout } from './render/screen';
import { loadSettings, saveSettings } from './storage/settings';
import { DEFAULT_FACE_NAME } from './faces/faceRules';
import { getFace } from './faces/faceStore';
import { blobToImage } from './faces/imageTools';
import { FACES_BUTTON, INVINCIBLE_BUTTON, MUTE_BUTTON, PAUSE_BUTTON, isInside } from './ui/buttons';
import { openFacesScreen } from './ui/facesScreen';
import { setupInput } from './ui/input';
import { isAppleTouchDevice } from './ui/platform';

const foundCanvas = document.querySelector<HTMLCanvasElement>('#game');
const context = foundCanvas?.getContext('2d');
if (!foundCanvas || !context) throw new Error('Could not find the game canvas.');
// Re-declared so TypeScript knows they can't be null inside the functions below.
const canvas = foundCanvas;
const ctx = context;

// Debug mode is opt-in through the address bar: ?debug=1
const debug = new URLSearchParams(window.location.search).get('debug') === '1';

const state = createGame();
const settings = loadSettings(window.localStorage);
const sound = new SoundPlayer(settings.muted);
// The silent-switch hint only matters on iPhones and iPads, and only shows once.
let showSilentHint = isAppleTouchDevice() && !settings.silentHintShown;

// Who's flying: the chosen photo (null = cartoon face) and their name.
let faceImage: HTMLImageElement | null = null;
let flyerName = DEFAULT_FACE_NAME;
// While the face screens are open, the game ignores taps and keys.
let facesOpen = false;

/** Counts loadFlyer calls, so a slow older load never overwrites a newer one. */
let flyerLoadCount = 0;

/** Loads the chosen face from storage. Falls back to the cartoon face on any problem. */
async function loadFlyer(): Promise<void> {
  const thisLoad = ++flyerLoadCount;
  const id = settings.selectedFaceId;
  let image: HTMLImageElement | null = null;
  let name = DEFAULT_FACE_NAME;
  let faceIsGone = false;
  if (id) {
    try {
      const face = await getFace(id);
      if (face) {
        image = await blobToImage(face.image);
        name = face.name;
      } else {
        faceIsGone = true;
      }
    } catch {
      // A storage hiccup: fly as the cartoon face this time, but keep the choice.
      image = null;
    }
  }
  if (thisLoad !== flyerLoadCount) {
    // A newer load started meanwhile and will set the face; throw this one away.
    if (image) URL.revokeObjectURL(image.src);
    return;
  }
  // Free the old picture's memory before swapping in the new one.
  if (faceImage) URL.revokeObjectURL(faceImage.src);
  faceImage = image;
  flyerName = name;
  if (faceIsGone) {
    // The saved face really was deleted (or storage cleared): use the cartoon face.
    settings.selectedFaceId = null;
    saveSettings(window.localStorage, settings);
  }
}
void loadFlyer();

function openFaces(): void {
  facesOpen = true;
  openFacesScreen(settings.selectedFaceId, (selectedId) => {
    facesOpen = false;
    settings.selectedFaceId = selectedId;
    saveSettings(window.localStorage, settings);
    void loadFlyer();
  });
}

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

/** Plays sounds for whatever just happened in the game, and clears the list. */
function playEvents(): void {
  for (const event of state.events.splice(0)) sound.play(event);
}

function toggleMute(): void {
  settings.muted = !settings.muted;
  sound.setMuted(settings.muted);
  saveSettings(window.localStorage, settings);
}

/** Taps, clicks and keys all go through here so the hint and sounds stay in step. */
function doAction(): void {
  const wasTitle = state.phase === 'title';
  pressAction(state);
  if (wasTitle && showSilentHint) {
    // Shown once: leaving the title screen counts as having seen it.
    showSilentHint = false;
    settings.silentHintShown = true;
    saveSettings(window.localStorage, settings);
  }
  playEvents();
}

setupInput(canvas, (x, y) => cssToWorld(layout, x, y), {
  onTap(x, y) {
    if (facesOpen || layout.showRotateMessage) return;
    if (debug && isInside(INVINCIBLE_BUTTON, x, y, 0)) {
      state.invincible = !state.invincible;
      return;
    }
    // Mute works on every screen, and pressing it never starts, flaps or resumes.
    if (isInside(MUTE_BUTTON, x, y)) {
      toggleMute();
      return;
    }
    if ((state.phase === 'title' || state.phase === 'gameOver') && isInside(FACES_BUTTON, x, y)) {
      openFaces();
      return;
    }
    // The pause button only exists while playing, and pressing it is never a flap.
    if (state.phase === 'playing' && isInside(PAUSE_BUTTON, x, y)) {
      pause(state);
      return;
    }
    doAction();
  },
  onActionKey() {
    if (!facesOpen && !layout.showRotateMessage) doAction();
  },
  onPauseKey() {
    if (facesOpen) return;
    if (state.phase === 'playing') pause(state);
    else if (state.phase === 'paused') doAction();
  },
  onMuteKey() {
    if (!facesOpen) toggleMute();
  },
  onSoundGesture() {
    // Safe to call on every lift/click/key: it only does work the first time,
    // or after the phone suspended audio.
    sound.unlock();
  },
});

// Pause when the app is switched away from (home button, phone call, new tab),
// and stop sound until the player comes back.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pause(state);
    sound.suspend();
  } else {
    sound.resume();
  }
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
    playEvents();
    const now = performance.now();
    const frameMs = now - lastFrame;
    lastFrame = now;
    if (frameMs > 0) fps += (1000 / frameMs - fps) * 0.05;
    renderGame(ctx, layout, state, alpha, {
      debug,
      fps,
      dpr,
      muted: settings.muted,
      showSilentHint: showSilentHint && state.phase === 'title',
      face: faceImage,
      flyerName,
    });
  },
);

// Lets debug mode (and testing in a browser) check whether sound is unlocked.
if (debug) Object.assign(window, { fartFlyerSound: sound });
