import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, loadSettings, saveSettings, type KeyValueStore } from './settings';

/** A pretend localStorage that lives in memory. */
function memoryStore(): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

/** A localStorage that throws, like Safari can in private mode. */
const brokenStore: KeyValueStore = {
  getItem: () => {
    throw new Error('no storage');
  },
  setItem: () => {
    throw new Error('no storage');
  },
};

describe('settings', () => {
  it('starts with sound on and the hint not shown yet', () => {
    expect(loadSettings(memoryStore())).toEqual(DEFAULT_SETTINGS);
    expect(DEFAULT_SETTINGS.muted).toBe(false);
  });

  it('remembers mute and the hint between visits', () => {
    const store = memoryStore();
    saveSettings(store, { muted: true, silentHintShown: true, selectedFaceId: 'face-1' });
    expect(loadSettings(store)).toEqual({ muted: true, silentHintShown: true, selectedFaceId: 'face-1' });
  });

  it('falls back to defaults when the saved data is broken', () => {
    const store = memoryStore();
    store.setItem('fun-fart-flyer.settings', '{not json');
    expect(loadSettings(store)).toEqual(DEFAULT_SETTINGS);
    store.setItem('fun-fart-flyer.settings', '"just a string"');
    expect(loadSettings(store)).toEqual(DEFAULT_SETTINGS);
    store.setItem('fun-fart-flyer.settings', '{"muted":"yes","selectedFaceId":42}');
    expect(loadSettings(store).muted).toBe(false);
    expect(loadSettings(store).selectedFaceId).toBeNull();
  });

  it('never crashes the game when storage is unavailable', () => {
    expect(loadSettings(brokenStore)).toEqual(DEFAULT_SETTINGS);
    expect(() => saveSettings(brokenStore, { muted: true, silentHintShown: false, selectedFaceId: null })).not.toThrow();
  });
});
