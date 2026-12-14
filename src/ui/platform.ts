/**
 * True on iPhones and iPads. iPads say they're a Mac in their user agent, so
 * they're recognised as "a Mac with a touch screen".
 * Used only for the iPhone-specific silent switch hint.
 */
export function isAppleTouchDevice(
  userAgent: string = navigator.userAgent,
  maxTouchPoints: number = navigator.maxTouchPoints,
): boolean {
  if (/iPhone|iPad|iPod/.test(userAgent)) return true;
  return /Macintosh/.test(userAgent) && maxTouchPoints > 1;
}
