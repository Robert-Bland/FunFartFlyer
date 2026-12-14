/** Player settings remembered on this device between visits. */
export interface Settings {
  muted: boolean;
  /** True once the iPhone "check your silent switch" hint has been shown. */
  silentHintShown: boolean;
  /** Which saved face is flying, or null for the cartoon face. */
  selectedFaceId: string | null;
}

export const DEFAULT_SETTINGS: Settings = { muted: false, silentHintShown: false, selectedFaceId: null };

const KEY = 'fun-fart-flyer.settings';

/** The two localStorage methods we use, so tests can pass a fake. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/**
 * Reads settings. Anything missing, broken, or unreadable falls back to the
 * defaults. (Some browsers throw on localStorage in private mode, so a failure
 * here must never stop the game from starting.)
 */
export function loadSettings(store: KeyValueStore): Settings {
  try {
    const raw = store.getItem(KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return { ...DEFAULT_SETTINGS };
    const data = parsed as Partial<Record<keyof Settings, unknown>>;
    return {
      muted: data.muted === true,
      silentHintShown: data.silentHintShown === true,
      selectedFaceId: typeof data.selectedFaceId === 'string' ? data.selectedFaceId : null,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

/** Saves settings. If saving fails (private mode, full storage), the game carries on. */
export function saveSettings(store: KeyValueStore, settings: Settings): void {
  try {
    store.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Not being able to remember mute isn't worth interrupting play over.
  }
}
