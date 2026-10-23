import { describe, expect, it } from 'vitest';
import { allowsBlank, DIFFICULTIES, EXPERT, findDifficulty } from './rules.ts';

describe('difficulties', () => {
  it('match the v1 difficulty table', () => {
    expect(
      DIFFICULTIES.map((r) => ({
        id: r.id,
        colors: r.colors.length,
        blank: allowsBlank(r),
        secretDuplicates: r.secretDuplicates,
        shuffleFeedback: r.shuffleFeedback,
        codeLength: r.codeLength,
        maxGuesses: r.maxGuesses,
      })),
    ).toEqual([
      { id: 'easy', colors: 6, blank: false, secretDuplicates: false, shuffleFeedback: false, codeLength: 4, maxGuesses: 6 },
      { id: 'medium', colors: 7, blank: true, secretDuplicates: false, shuffleFeedback: false, codeLength: 4, maxGuesses: 6 },
      { id: 'hard', colors: 7, blank: true, secretDuplicates: true, shuffleFeedback: false, codeLength: 4, maxGuesses: 6 },
      { id: 'expert', colors: 7, blank: true, secretDuplicates: true, shuffleFeedback: true, codeLength: 4, maxGuesses: 6 },
    ]);
  });

  it('have unique ids', () => {
    expect(new Set(DIFFICULTIES.map((r) => r.id)).size).toBe(DIFFICULTIES.length);
  });

  it('are found by id regardless of case', () => {
    expect(findDifficulty(' Expert ')).toBe(EXPERT);
    expect(findDifficulty('impossible')).toBeUndefined();
  });
});
