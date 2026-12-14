/** A function that returns a random number from 0 (included) to 1 (not included). */
export type Random = () => number;

/**
 * A small "seeded" random number generator (the well-known mulberry32 recipe).
 * The same seed always gives the same sequence, which lets tests replay an
 * exact run. The game itself picks a fresh seed for every run.
 */
export function createRandom(seed: number): Random {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fresh seed for a new run. */
export function randomSeed(): number {
  return Math.floor(Math.random() * 4294967296);
}
