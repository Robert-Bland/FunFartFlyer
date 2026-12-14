import { POPUP_TIME } from '../config';

/** A floating "+2" or "+5" that drifts up and fades after collecting a bean. */
export interface Popup {
  x: number;
  y: number;
  text: string;
  golden: boolean;
  /** Seconds since it appeared. */
  age: number;
}

/** Ages popups and removes the ones that have finished. */
export function agePopups(popups: Popup[], dt: number): void {
  for (const popup of popups) popup.age += dt;
  const alive = popups.filter((popup) => popup.age < POPUP_TIME);
  popups.length = 0;
  popups.push(...alive);
}
