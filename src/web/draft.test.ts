import { describe, expect, it } from 'vitest';
import { EASY, HARD, MEDIUM } from '../engine/index.ts';
import { canPlace, clearAt, emptyDraft, isComplete, place, removeLast } from './draft.ts';

describe('canPlace', () => {
  it('rejects colors not on the palette', () => {
    expect(canPlace(emptyDraft(EASY), 'blank', EASY, 'guess')).toBe(false);
    expect(canPlace(emptyDraft(MEDIUM), 'blank', MEDIUM, 'guess')).toBe(true);
  });

  it('rejects any color when the draft is full', () => {
    expect(canPlace(['yellow', 'blue', 'green', 'black'], 'orange', EASY, 'guess')).toBe(false);
  });

  it('blocks a repeated color only in a secret that forbids duplicates', () => {
    const draft = ['yellow', null, null, null] as const;
    expect(canPlace(draft, 'yellow', EASY, 'secret')).toBe(false);
    expect(canPlace(draft, 'yellow', EASY, 'guess')).toBe(true);
    expect(canPlace(draft, 'yellow', HARD, 'secret')).toBe(true);
  });
});

describe('draft', () => {
  it('starts with one empty slot per code position', () => {
    expect(emptyDraft(EASY)).toEqual([null, null, null, null]);
  });

  it('fills slots left to right', () => {
    expect(place(place(emptyDraft(EASY), 'yellow'), 'blue')).toEqual(['yellow', 'blue', null, null]);
  });

  it('fills a cleared gap before later empty slots', () => {
    expect(place(['yellow', null, 'green', null], 'blue')).toEqual(['yellow', 'blue', 'green', null]);
  });

  it('ignores a pick when every slot is full', () => {
    const full = ['yellow', 'blue', 'green', 'black'] as const;
    expect(place(full, 'orange')).toBe(full);
  });

  it('clears one slot', () => {
    expect(clearAt(['yellow', 'blue', 'green', 'black'], 1)).toEqual(['yellow', null, 'green', 'black']);
  });

  it('backspace clears the last filled slot, even after a gap', () => {
    expect(removeLast(['yellow', null, 'green', null])).toEqual(['yellow', null, null, null]);
    const empty = emptyDraft(EASY);
    expect(removeLast(empty)).toBe(empty);
  });

  it('is complete only when every slot is filled', () => {
    expect(isComplete(['yellow', 'blue', 'green', null])).toBe(false);
    expect(isComplete(['yellow', 'blue', 'green', 'black'])).toBe(true);
  });

  it('never modifies the original', () => {
    const draft = emptyDraft(EASY);
    place(draft, 'yellow');
    expect(draft).toEqual([null, null, null, null]);
  });
});
