/**
 * Real fart recordings in public/sounds/. When this list is empty (or a file
 * fails to load), the game uses the sounds it generates in code instead, so
 * it always works. Every file here must be CC0 or public domain and listed in
 * public/sounds/CREDITS.md.
 */
export const FART_FILES: string[] = [];

/** Optional recording for the "big one" (golden bean and game over). */
export const BIG_ONE_FILE: string | null = null;
