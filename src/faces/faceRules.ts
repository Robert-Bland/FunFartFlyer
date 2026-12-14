import { MAX_FACES, MAX_FACE_NAME_LENGTH } from '../config';

/** Name shown for the built-in cartoon face (and used for scores later). */
export const DEFAULT_FACE_NAME = 'Player';

export function canAddFace(faceCount: number): boolean {
  return faceCount < MAX_FACES;
}

/**
 * Tidies a typed name: trims spaces, squashes repeated spaces, and cuts it to
 * the maximum length. An empty name becomes the fallback.
 */
export function cleanName(raw: string, fallback: string): string {
  const tidy = raw.replace(/\s+/g, ' ').trim();
  // Array.from counts emoji as one character, so a name never ends in half an emoji.
  const cut = Array.from(tidy).slice(0, MAX_FACE_NAME_LENGTH).join('').trim();
  return cut.length > 0 ? cut : fallback;
}

/** A suggested name for a new face: "Flyer 2", "Flyer 3"... skipping ones in use. */
export function suggestName(existingNames: string[]): string {
  const taken = new Set(existingNames.map((name) => name.toLowerCase()));
  for (let n = 2; ; n++) {
    const name = `Flyer ${n}`;
    if (!taken.has(name.toLowerCase())) return name;
  }
}

/**
 * Which face is flying after one is deleted: if the flying face was deleted,
 * fall back to the cartoon face (null); otherwise nothing changes.
 */
export function selectionAfterDelete(selectedId: string | null, deletedId: string): string | null {
  return selectedId === deletedId ? null : selectedId;
}

/**
 * Makes sure the chosen face still exists (it could have been deleted on
 * another tab, or storage could have been cleared). Unknown ids mean the
 * cartoon face.
 */
export function validSelection(selectedId: string | null, existingIds: string[]): string | null {
  return selectedId !== null && existingIds.includes(selectedId) ? selectedId : null;
}
