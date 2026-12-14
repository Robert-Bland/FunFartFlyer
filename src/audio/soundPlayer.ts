import { FART_VARIANT_COUNT, SOUND_VOLUME } from '../config';
import type { GameEvent } from '../game/events';
import { createRandom, randomSeed } from '../game/random';
import { pickNext } from './pool';
import { BIG_ONE_FILE, FART_FILES } from './soundFiles';
import { BIG_ONE, fartRecipes, synthBloop, synthFart } from './synth';

/**
 * Plays the game's sounds with the Web Audio API.
 *
 * Phones (iPhones especially) refuse to play sound until the player has
 * touched the screen, and iOS only accepts the "unlock" from a finger lifting
 * (pointerup / touchend / click), not from a finger going down. So nothing is
 * created until `unlock()` is called from one of those, and sounds before that
 * are simply skipped.
 */
export class SoundPlayer {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private farts: AudioBuffer[] = [];
  private bigOne: AudioBuffer | null = null;
  private bloop: AudioBuffer | null = null;
  private lastFart: number | null = null;
  /** The fart currently playing, so a new tap can cut it off instead of piling up. */
  private currentFart: { source: AudioBufferSourceNode; gain: GainNode } | null = null;
  private muted: boolean;
  private readonly random = createRandom(randomSeed());

  constructor(muted: boolean) {
    this.muted = muted;
  }

  /** Call from a pointerup / touchend / click / keydown handler. Safe to call often. */
  unlock(): void {
    if (!this.context) {
      try {
        this.context = new AudioContext();
      } catch {
        return; // No Web Audio at all: the game just runs silently.
      }
      this.master = this.context.createGain();
      this.master.gain.value = this.muted ? 0 : SOUND_VOLUME;
      this.master.connect(this.context.destination);
      this.makeSounds(this.context);
      void this.loadRecordings(this.context);
    }
    if (this.context.state !== 'running') {
      void this.context.resume().catch(() => undefined);
      // Old iOS trick: playing a tiny silent sound inside the tap finishes the unlock.
      const silent = this.context.createBuffer(1, 1, this.context.sampleRate);
      const source = this.context.createBufferSource();
      source.buffer = silent;
      source.connect(this.context.destination);
      source.start();
    }
  }

  /** True once sound is allowed and running. Used by debug mode and tests in the browser. */
  get isRunning(): boolean {
    return this.context?.state === 'running';
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.master && this.context) {
      // A tiny ramp avoids a click when muting mid-sound.
      this.master.gain.setTargetAtTime(muted ? 0 : SOUND_VOLUME, this.context.currentTime, 0.01);
    }
  }

  /** Stops sound while the app is in the background, and starts it again after. */
  suspend(): void {
    void this.context?.suspend().catch(() => undefined);
  }

  resume(): void {
    if (this.context && this.context.state === 'suspended') void this.context.resume().catch(() => undefined);
  }

  /** Plays the right sound for something that happened in the game. */
  play(event: GameEvent): void {
    switch (event) {
      case 'fart':
        this.playFart();
        break;
      case 'bean':
        this.playBuffer(this.bloop);
        break;
      case 'goldenBean':
      case 'crash':
        this.playBuffer(this.bigOne);
        break;
    }
  }

  private playFart(): void {
    if (this.farts.length === 0) return;
    const index = pickNext(this.farts.length, this.lastFart, this.random);
    this.lastFart = index;
    this.fadeOutCurrentFart();
    const gain = this.context?.createGain();
    if (!gain || !this.master) return;
    gain.connect(this.master);
    const source = this.playBuffer(this.farts[index] ?? null, gain);
    this.currentFart = source ? { source, gain } : null;
  }

  /**
   * Stopping a sound mid-wave makes an audible click, so the old fart fades
   * out over a few milliseconds before it stops.
   */
  private fadeOutCurrentFart(): void {
    if (!this.currentFart || !this.context) return;
    const { source, gain } = this.currentFart;
    const now = this.context.currentTime;
    gain.gain.setTargetAtTime(0, now, 0.004);
    try {
      source.stop(now + 0.03);
    } catch {
      // Already finished on its own: nothing to stop.
    }
    this.currentFart = null;
  }

  /**
   * Plays a sound now. Sounds asked for before audio is unlocked (or while the
   * phone has it paused) are skipped rather than saved up, so nothing blasts
   * out in a burst later.
   */
  private playBuffer(buffer: AudioBuffer | null, output?: AudioNode): AudioBufferSourceNode | null {
    if (!buffer || !this.context || !this.master || this.context.state !== 'running') return null;
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.connect(output ?? this.master);
    source.start();
    return source;
  }

  /** Builds the generated sounds. Takes a few milliseconds, once. */
  private makeSounds(context: AudioContext): void {
    const toBuffer = (samples: Float32Array): AudioBuffer => {
      const buffer = context.createBuffer(1, samples.length, context.sampleRate);
      buffer.getChannelData(0).set(samples);
      return buffer;
    };
    this.farts = fartRecipes(FART_VARIANT_COUNT).map((recipe) => toBuffer(synthFart(recipe, context.sampleRate)));
    this.bigOne = toBuffer(synthFart(BIG_ONE, context.sampleRate));
    this.bloop = toBuffer(synthBloop(context.sampleRate));
  }

  /**
   * Swaps in real recordings if there are any. Files that fail to load are
   * skipped; if none load, the generated sounds stay.
   */
  private async loadRecordings(context: AudioContext): Promise<void> {
    const load = async (name: string): Promise<AudioBuffer | null> => {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}sounds/${name}`);
        if (!response.ok) return null;
        return await context.decodeAudioData(await response.arrayBuffer());
      } catch {
        return null;
      }
    };
    const loaded = (await Promise.all(FART_FILES.map(load))).filter((b): b is AudioBuffer => b !== null);
    if (loaded.length > 0) {
      this.farts = loaded;
      this.lastFart = null;
    }
    if (BIG_ONE_FILE) {
      const big = await load(BIG_ONE_FILE);
      if (big) this.bigOne = big;
    }
  }
}
