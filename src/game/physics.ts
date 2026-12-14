import {
  FLAP_VELOCITY,
  GRAVITY,
  MAX_FALL_SPEED,
  MAX_TILT,
  TILT_PER_SPEED,
  TILT_SPEED,
} from '../config';

/** The parts of the character that physics cares about. */
export interface Body {
  /** Vertical position of the character's center. */
  y: number;
  /** Vertical speed in units per second. Negative is up. */
  vy: number;
}

/** A fart: instantly sets the upward speed (see FLAP_VELOCITY for why "sets"). */
export function applyFlap(body: Body): void {
  body.vy = FLAP_VELOCITY;
}

/** Moves the body forward in time by dt seconds under gravity. */
export function applyGravity(body: Body, dt: number): void {
  body.vy = Math.min(body.vy + GRAVITY * dt, MAX_FALL_SPEED);
  body.y += body.vy * dt;
}

/** The tilt the character leans toward: nose up when rising, nose down when falling. */
export function tiltForSpeed(vy: number): number {
  const tilt = vy * TILT_PER_SPEED;
  return Math.max(-MAX_TILT, Math.min(MAX_TILT, tilt));
}

/** Moves the current tilt toward the target, but by no more than TILT_SPEED allows. */
export function easeTilt(current: number, vy: number, dt: number): number {
  const target = tiltForSpeed(vy);
  const maxChange = TILT_SPEED * dt;
  return current + Math.max(-maxChange, Math.min(maxChange, target - current));
}
