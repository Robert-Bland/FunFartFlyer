import { createRandom, type Random } from '../game/random';

/**
 * Settings for one generated fart sound. A fart is, roughly, a low buzzy tone
 * whose pitch wobbles, chopped up by a fast flutter ("brrrt"), with a little
 * breathy noise, that fades out.
 */
export interface FartRecipe {
  /** Length in seconds. */
  duration: number;
  /** Starting pitch in Hz (low = rumbly, high = squeaky). */
  pitch: number;
  /** Pitch at the end, as a multiple of the start (below 1 = droops down). */
  pitchEnd: number;
  /** How fast the pitch wobbles (per second) and by how much (0 to 1). */
  wobbleRate: number;
  wobbleDepth: number;
  /** How fast the volume flutters (per second): the "brrrt". */
  flutterRate: number;
  /** How strong the flutter is (0 = smooth, 1 = fully chopped). */
  flutterDepth: number;
  /** Amount of breathy noise mixed in (0 to 1). */
  noise: number;
  /** Seed so each recipe always sounds the same. */
  seed: number;
}

/**
 * Makes `count` different fart recipes. They're spread across short and long,
 * low and squeaky, so the random pick sounds varied.
 */
export function fartRecipes(count: number): FartRecipe[] {
  const random = createRandom(20261214);
  const recipes: FartRecipe[] = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    recipes.push({
      duration: 0.25 + random() * 0.35,
      // Spread pitches from low rumbles to higher squeakers.
      pitch: 55 + t * 110 + random() * 20,
      pitchEnd: 0.6 + random() * 0.5,
      wobbleRate: 4 + random() * 10,
      wobbleDepth: 0.05 + random() * 0.15,
      flutterRate: 18 + random() * 22,
      flutterDepth: 0.3 + random() * 0.6,
      noise: 0.1 + random() * 0.25,
      seed: 1000 + i,
    });
  }
  return recipes;
}

/** The "big one": long, low and rumbly. For golden beans and game over. */
export const BIG_ONE: FartRecipe = {
  duration: 1.1,
  pitch: 48,
  pitchEnd: 0.55,
  wobbleRate: 3,
  wobbleDepth: 0.2,
  flutterRate: 14,
  flutterDepth: 0.7,
  noise: 0.3,
  seed: 42,
};

/** Makes the sound samples (numbers from -1 to 1) for a recipe. */
export function synthFart(recipe: FartRecipe, sampleRate: number): Float32Array {
  const length = Math.round(recipe.duration * sampleRate);
  const samples = new Float32Array(length);
  const random: Random = createRandom(recipe.seed);
  let phase = 0;
  let noiseLow = 0;
  let smooth = 0;

  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    const progress = i / length;

    // Pitch: slides from start to end, with a wobble on top.
    const slide = 1 + (recipe.pitchEnd - 1) * progress;
    const wobble = 1 + recipe.wobbleDepth * Math.sin(2 * Math.PI * recipe.wobbleRate * time);
    phase += (recipe.pitch * slide * wobble) / sampleRate;
    phase -= Math.floor(phase);

    // A buzzy wave: a sawtooth softened a little so it isn't harsh.
    const saw = 2 * phase - 1;
    const tone = Math.tanh(2.2 * saw);

    // Breathy noise, smoothed so it rumbles instead of hissing.
    noiseLow += 0.08 * (random() * 2 - 1 - noiseLow);

    // The "brrrt": volume chopped on and off quickly.
    const flutter = 1 - recipe.flutterDepth * (0.5 + 0.5 * Math.sin(2 * Math.PI * recipe.flutterRate * time));

    // Envelope: a quick start and a fade over the last 40%.
    const attack = Math.min(1, time / 0.012);
    const release = progress > 0.6 ? 1 - (progress - 0.6) / 0.4 : 1;

    const raw = (tone * (1 - recipe.noise) + noiseLow * 4 * recipe.noise) * flutter * attack * release;
    // A gentle low-pass filter so it sounds warm and muffled, not buzzy.
    smooth += 0.25 * (raw - smooth);
    samples[i] = smooth;
  }
  return normalize(samples, 0.9);
}

/** A short, happy "bloop" for collecting a regular bean: a quick upward slide. */
export function synthBloop(sampleRate: number): Float32Array {
  const duration = 0.13;
  const length = Math.round(duration * sampleRate);
  const samples = new Float32Array(length);
  let phase = 0;
  for (let i = 0; i < length; i++) {
    const progress = i / length;
    const pitch = 420 + 680 * progress * progress;
    phase += pitch / sampleRate;
    const envelope = Math.min(1, progress / 0.08) * (1 - progress) * (1 - progress);
    samples[i] = Math.sin(2 * Math.PI * phase) * envelope;
  }
  return normalize(samples, 0.6);
}

/** Scales samples so the loudest one is exactly `peak` (and never clips past 1). */
export function normalize(samples: Float32Array, peak: number): Float32Array {
  let max = 0;
  for (const s of samples) max = Math.max(max, Math.abs(s));
  if (max === 0) return samples;
  const scale = peak / max;
  for (let i = 0; i < samples.length; i++) samples[i] = samples[i]! * scale;
  return samples;
}
