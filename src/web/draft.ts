import type { Color, Rules } from '../engine/index.ts';

/** The row being built before it is submitted. null = empty slot. */
export type Draft = readonly (Color | null)[];

export function emptyDraft(rules: Rules): Draft {
  return Array<null>(rules.codeLength).fill(null);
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
