import { describe, expect, it } from 'vitest';
import { FART_VARIANT_COUNT } from '../config';
import { createRandom } from '../game/random';
import { pickNext } from './pool';
import { BIG_ONE, fartRecipes, normalize, synthBloop, synthFart } from './synth';

const RATE = 44100;

function peak(samples: Float32Array): number {
  let max = 0;
  for (const s of samples) max = Math.max(max, Math.abs(s));
  return max;
}

describe('picking a fart', () => {
  it('never plays the same fart twice in a row', () => {
    const random = createRandom(1);
    let last: number | null = null;
    for (let i = 0; i < 5000; i++) {
      const next = pickNext(10, last, random);
      expect(next).not.toBe(last);
      last = next;
    }
  });

  it('uses every fart in the pool, and only real ones', () => {
    const random = createRandom(2);
    const seen = new Set<number>();
    let last: number | null = null;
    for (let i = 0; i < 2000; i++) {
      last = pickNext(10, last, random);
      expect(last).toBeGreaterThanOrEqual(0);
      expect(last).toBeLessThan(10);
      seen.add(last);
    }
    expect(seen.size).toBe(10);
  });

  it('copes with a pool of one', () => {
    expect(pickNext(1, 0, createRandom(3))).toBe(0);
  });
});

describe('generated sounds', () => {
  it('makes the right number of different farts', () => {
    const recipes = fartRecipes(FART_VARIANT_COUNT);
    expect(recipes).toHaveLength(FART_VARIANT_COUNT);
    expect(new Set(recipes.map((r) => r.pitch.toFixed(3))).size).toBe(FART_VARIANT_COUNT);
  });

  it('each fart is the right length, loud enough, never clipping, and has no broken samples', () => {
    for (const recipe of [...fartRecipes(FART_VARIANT_COUNT), BIG_ONE]) {
      const samples = synthFart(recipe, RATE);
      expect(samples.length).toBe(Math.round(recipe.duration * RATE));
      expect(samples.every((s) => Number.isFinite(s))).toBe(true);
      expect(peak(samples)).toBeLessThanOrEqual(1);
      expect(peak(samples)).toBeGreaterThan(0.5);
    }
  });

  it('farts are short enough for quick tapping, and the big one is the longest', () => {
    const recipes = fartRecipes(FART_VARIANT_COUNT);
    for (const recipe of recipes) expect(recipe.duration).toBeLessThanOrEqual(0.6);
    expect(BIG_ONE.duration).toBeGreaterThan(Math.max(...recipes.map((r) => r.duration)));
  });

  it('fades out at the end instead of cutting off with a click', () => {
    const samples = synthFart(BIG_ONE, RATE);
    const tail = samples.slice(samples.length - 50);
    expect(peak(tail)).toBeLessThan(0.05);
  });

  it('the bean bloop is short and not too loud', () => {
    const samples = synthBloop(RATE);
    expect(samples.length / RATE).toBeLessThan(0.2);
    expect(peak(samples)).toBeLessThanOrEqual(0.6 + 1e-6);
  });

  it('the same recipe always makes the same sound', () => {
    const [recipe] = fartRecipes(1);
    expect(synthFart(recipe!, RATE)).toEqual(synthFart(recipe!, RATE));
  });

  it('normalize leaves silence alone', () => {
    const silent = new Float32Array(10);
    expect(peak(normalize(silent, 0.9))).toBe(0);
  });
});
