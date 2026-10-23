import type { CodePurpose, Color, Rules } from '../engine/index.ts';

/** The row being built before it is submitted. null = empty slot. */
export type Draft = readonly (Color | null)[];

export function emptyDraft(rules: Rules): Draft {
  return Array<null>(rules.codeLength).fill(null);
}

/**
 * Whether `color` may go in the next slot: it must be on this difficulty's palette,
 * there must be room, and a secret without duplicates can't use it twice.
 */
export function canPlace(draft: Draft, color: Color, rules: Rules, purpose: CodePurpose): boolean {
  return (
    rules.colors.includes(color) &&
    draft.includes(null) &&
    (purpose === 'guess' || rules.secretDuplicates || !draft.includes(color))
  );
}

/** Fills the first empty slot. A full draft is returned unchanged. */
export function place(draft: Draft, color: Color): Draft {
  const index = draft.indexOf(null);
  return index === -1 ? draft : draft.with(index, color);
}

export function clearAt(draft: Draft, index: number): Draft {
  return draft[index] == null ? draft : draft.with(index, null);
}

/** Backspace: clears the last filled slot. */
export function removeLast(draft: Draft): Draft {
  const index = draft.findLastIndex((slot) => slot !== null);
  return index === -1 ? draft : draft.with(index, null);
}

export function isComplete(draft: Draft): draft is readonly Color[] {
  return draft.every((slot) => slot !== null);
}
