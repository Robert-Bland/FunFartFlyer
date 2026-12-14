import {
  PLAYER_RADIUS,
  PUFF_COLORS,
  PUFF_LIFETIME,
  PUFF_SPEED,
  PUFFS_MAX,
  PUFFS_MIN,
} from '../config';
import type { Random } from './random';

/** One soft cloud puff from a fart. */
export interface Puff {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  /** Seconds since it appeared. */
  age: number;
  color: string;
}

/**
 * Where the puffs come out: the shorts, which sit behind and below the head
 * and swing with the tilt (same offsets as drawCharacter's shorts).
 */
export function puffOrigin(x: number, y: number, tilt: number): { x: number; y: number } {
  const dx = -1.1 * PLAYER_RADIUS;
  const dy = 1.05 * PLAYER_RADIUS;
  const cos = Math.cos(tilt);
  const sin = Math.sin(tilt);
  return { x: x + dx * cos - dy * sin, y: y + dx * sin + dy * cos };
}

/** Adds a burst of puffs shooting backward and a little down from the shorts. */
export function spawnPuffs(puffs: Puff[], x: number, y: number, tilt: number, random: Random): void {
  const origin = puffOrigin(x, y, tilt);
  const count = PUFFS_MIN + Math.floor(random() * (PUFFS_MAX - PUFFS_MIN + 1));
  for (let i = 0; i < count; i++) {
    // Spread out in a cone pointing back and down (the fart pushes you up).
    const angle = Math.PI * (0.65 + random() * 0.35);
    const speed = PUFF_SPEED * (0.5 + random() * 0.7);
    const px = origin.x + (random() - 0.5) * 6;
    const py = origin.y + (random() - 0.5) * 6;
    puffs.push({
      x: px,
      y: py,
      prevX: px,
      prevY: py,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed * 0.6,
      age: 0,
      color: PUFF_COLORS[Math.floor(random() * PUFF_COLORS.length)] ?? '#ffffff',
    });
  }
}

/**
 * Moves puffs (they also drift back with the world by `worldDistance`), slows
 * them down, ages them, and removes the ones that have faded out.
 */
export function updatePuffs(puffs: Puff[], dt: number, worldDistance: number): void {
  for (const puff of puffs) {
    puff.prevX = puff.x;
    puff.prevY = puff.y;
    puff.x += puff.vx * dt - worldDistance;
    puff.y += puff.vy * dt;
    // Air slows them down quickly, like real puffs of air.
    puff.vx *= 1 - 3 * dt;
    puff.vy *= 1 - 3 * dt;
    puff.age += dt;
  }
  const alive = puffs.filter((puff) => puff.age < PUFF_LIFETIME);
  puffs.length = 0;
  puffs.push(...alive);
}
