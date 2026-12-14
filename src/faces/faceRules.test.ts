import { describe, expect, it } from 'vitest';
import { MAX_FACES, MAX_FACE_NAME_LENGTH } from '../config';
import { canAddFace, cleanName, selectionAfterDelete, suggestName, validSelection } from './faceRules';

describe('face rules', () => {
  it('allows up to 8 faces', () => {
    expect(MAX_FACES).toBe(8);
    expect(canAddFace(0)).toBe(true);
    expect(canAddFace(7)).toBe(true);
    expect(canAddFace(8)).toBe(false);
  });

  it('tidies names: trims, squashes spaces, and limits the length', () => {
    expect(cleanName('  Mia  ', 'x')).toBe('Mia');
    expect(cleanName('Big    Bob', 'x')).toBe('Big Bob');
    expect(cleanName('Supercalifragilistic', 'x')).toHaveLength(MAX_FACE_NAME_LENGTH);
  });

  it('an empty name uses the suggestion instead', () => {
    expect(cleanName('   ', 'Flyer 2')).toBe('Flyer 2');
  });

  it('never cuts an emoji in half', () => {
    const name = cleanName('🦄🦄🦄🦄🦄🦄🦄🦄🦄🦄🦄🦄🦄🦄', 'x');
    expect(Array.from(name)).toHaveLength(MAX_FACE_NAME_LENGTH);
    expect(name.endsWith('🦄')).toBe(true);
  });

  it('suggests the next free "Flyer" name', () => {
    expect(suggestName([])).toBe('Flyer 2');
    expect(suggestName(['Flyer 2', 'flyer 3', 'Mia'])).toBe('Flyer 4');
  });

  it('deleting the flying face switches to the cartoon face', () => {
    expect(selectionAfterDelete('a', 'a')).toBeNull();
    expect(selectionAfterDelete('a', 'b')).toBe('a');
    expect(selectionAfterDelete(null, 'b')).toBeNull();
  });

  it('a saved choice that no longer exists means the cartoon face', () => {
    expect(validSelection('gone', ['a', 'b'])).toBeNull();
    expect(validSelection('a', ['a', 'b'])).toBe('a');
    expect(validSelection(null, ['a'])).toBeNull();
  });
});
