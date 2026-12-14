import { GROUND_Y, HITBOX_SCALE, PLAYER_RADIUS } from '../config';

/** A circle hitbox. The character is round, so a circle fits it best. */
export interface Circle {
  x: number;
  y: number;
  radius: number;
}

/** The character's hitbox: same center, but smaller than the drawn head. */
export function playerHitbox(x: number, y: number): Circle {
  return { x, y, radius: PLAYER_RADIUS * HITBOX_SCALE };
}

/** True when the hitbox reaches the top of the ground. */
export function hitsGround(box: Circle, groundY: number = GROUND_Y): boolean {
  return box.y + box.radius >= groundY;
}

/** True when the hitbox reaches the top of the screen (y = 0). */
export function hitsCeiling(box: Circle): boolean {
  return box.y - box.radius <= 0;
}
