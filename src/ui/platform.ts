/**
 * True when the game was opened from a home-screen icon (installed) rather
 * than in a browser tab. iPhones report this their own way (navigator.standalone).
 */
export function isInstalled(): boolean {
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return iosStandalone || window.matchMedia('(display-mode: standalone)').matches;
}

/** Short how-to for adding the game to the home screen on this kind of phone. */
export function installHowTo(isApple: boolean): string {
  return isApple
    ? 'In Safari, tap the Share button, then "Add to Home Screen".'
    : 'In Chrome, tap the ⋮ menu, then "Add to Home screen" or "Install app".';
}

/**
 * True on iPhones and iPads. iPads say they're a Mac in their user agent, so
 * they're recognised as "a Mac with a touch screen".
 * Used for the iPhone-specific hints (silent switch, installing).
 */
export function isAppleTouchDevice(
  userAgent: string = navigator.userAgent,
  maxTouchPoints: number = navigator.maxTouchPoints,
): boolean {
  if (/iPhone|iPad|iPod/.test(userAgent)) return true;
  return /Macintosh/.test(userAgent) && maxTouchPoints > 1;
}
