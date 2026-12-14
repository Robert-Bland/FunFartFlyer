import { describe, expect, it } from 'vitest';
import { PLAYER_X, PUFF_LIFETIME, PUFFS_MAX, PUFFS_MIN } from '../config';
import { puffOrigin, spawnPuffs, updatePuffs, type Puff } from './particles';
import { createRandom } from './random';

describe('fart clouds', () => {
  it('each fart makes a handful of puffs at the shorts', () => {
    const random = createRandom(1);
    for (let i = 0; i < 200; i++) {
      const puffs: Puff[] = [];
      spawnPuffs(puffs, PLAYER_X, 300, 0, random);
      expect(puffs.length).toBeGreaterThanOrEqual(PUFFS_MIN);
      expect(puffs.length).toBeLessThanOrEqual(PUFFS_MAX);
      const origin = puffOrigin(PLAYER_X, 300, 0);
      for (const puff of puffs) {
        expect(Math.abs(puff.x - origin.x)).toBeLessThanOrEqual(3);
        expect(Math.abs(puff.y - origin.y)).toBeLessThanOrEqual(3);
      }
    }
  });

  it('puffs shoot backward (left) and downward, away from the flight', () => {
    const puffs: Puff[] = [];
    spawnPuffs(puffs, PLAYER_X, 300, 0, createRandom(2));
    for (const puff of puffs) {
      expect(puff.vx).toBeLessThan(0);
      expect(puff.vy).toBeGreaterThanOrEqual(0);
    }
  });

  it('puffs come out behind and below the head', () => {
    const origin = puffOrigin(PLAYER_X, 300, 0);
    expect(origin.x).toBeLessThan(PLAYER_X);
    expect(origin.y).toBeGreaterThan(300);
  });

  it('puffs drift back with the world and disappear after their lifetime', () => {
    const puffs: Puff[] = [];
    spawnPuffs(puffs, PLAYER_X, 300, 0, createRandom(3));
    const startX = puffs[0]!.x;
    updatePuffs(puffs, 0.1, 20);
    expect(puffs[0]!.x).toBeLessThan(startX - 20);
    for (let t = 0; t < PUFF_LIFETIME + 0.1; t += 0.05) updatePuffs(puffs, 0.05, 0);
    expect(puffs).toHaveLength(0);
  });
});
