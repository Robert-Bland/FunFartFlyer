import {
  BODY_HITBOX_OFFSET_X,
  BODY_HITBOX_OFFSET_Y,
  BODY_HITBOX_RADIUS,
  GROUND_Y,
  HITBOX_SCALE,
  PLAYER_RADIUS,
} from '../config';

/** A circle hitbox. The character is round, so circles fit it best. */
export interface Circle {
  x: number;
  y: number;
  radius: number;
}

/** A rectangle hitbox, for obstacles. */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** The character's head hitbox: same center, but smaller than the drawn head. */
export function playerHitbox(x: number, y: number): Circle {
  return { x, y, radius: PLAYER_RADIUS * HITBOX_SCALE };
}

/**
 * All of the character's hitboxes: the head, plus a small circle for the shirt
 * and shorts. The body circle turns with the character's tilt, like the drawing.
 */
export function playerHitboxes(x: number, y: number, tilt: number): Circle[] {
  const dx = BODY_HITBOX_OFFSET_X * PLAYER_RADIUS;
  const dy = BODY_HITBOX_OFFSET_Y * PLAYER_RADIUS;
  const cos = Math.cos(tilt);
  const sin = Math.sin(tilt);
  const body: Circle = {
    x: x + dx * cos - dy * sin,
    y: y + dx * sin + dy * cos,
    radius: BODY_HITBOX_RADIUS * PLAYER_RADIUS,
  };
  return [playerHitbox(x, y), body];
}

/** True when the hitbox reaches the top of the ground. */
export function hitsGround(box: Circle, groundY: number = GROUND_Y): boolean {
  return box.y + box.radius >= groundY;
}

/** True when the hitbox reaches the top of the screen (y = 0). */
export function hitsCeiling(box: Circle): boolean {
  return box.y - box.radius <= 0;
}

/**
 * True when a circle overlaps a rectangle. Finds the point of the rectangle
 * closest to the circle's center and checks whether it's inside the circle.
 */
export function circleHitsBox(circle: Circle, box: Box): boolean {
  const closestX = Math.max(box.left, Math.min(circle.x, box.right));
  const closestY = Math.max(box.top, Math.min(circle.y, box.bottom));
  const dx = circle.x - closestX;
  const dy = circle.y - closestY;
  return dx * dx + dy * dy < circle.radius * circle.radius;
}
