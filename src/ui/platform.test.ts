import { describe, expect, it } from 'vitest';
import { isAppleTouchDevice } from './platform';

describe('iPhone detection (for the silent switch hint)', () => {
  it('spots iPhones', () => {
    expect(isAppleTouchDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 5)).toBe(true);
  });

  it('spots iPads, which pretend to be Macs but have a touch screen', () => {
    expect(isAppleTouchDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe(true);
  });

  it('does not show the hint on real Macs or Android phones', () => {
    expect(isAppleTouchDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe(false);
    expect(isAppleTouchDevice('Mozilla/5.0 (Linux; Android 15; Pixel 9)', 5)).toBe(false);
  });
});
