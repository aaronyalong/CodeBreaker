import { describe, expect, it } from 'vitest';
import v1Cases from './fixtures/v1-scoring.json' with { type: 'json' };
import { randomCode } from './code.ts';
import { mulberry32 } from './rng.ts';
import { EASY, EXPERT, HARD, MEDIUM, type Code, type Color } from './rules.ts';
import { markPegs, score, type Peg } from './score.ts';

const rng = mulberry32(1);

function counts(pegs: readonly Peg[]) {
  return {
    exact: pegs.filter((p) => p === 'exact').length,
    partial: pegs.filter((p) => p === 'partial').length,
  };
}

describe('markPegs', () => {
  it.each<[string, Code, Code, Peg[]]>([
    ['all exact', ['yellow', 'blue', 'green', 'black'], ['yellow', 'blue', 'green', 'black'], ['exact', 'exact', 'exact', 'exact']],
    ['nothing matches', ['yellow', 'yellow', 'orange', 'orange'], ['blue', 'green', 'purple', 'black'], ['none', 'none', 'none', 'none']],
    ['all colors right, all spots wrong', ['blue', 'green', 'black', 'yellow'], ['yellow', 'blue', 'green', 'black'], ['partial', 'partial', 'partial', 'partial']],
    ['mixed', ['yellow', 'green', 'purple', 'black'], ['yellow', 'blue', 'green', 'black'], ['exact', 'partial', 'none', 'exact']],
  ])('%s', (_name, guess, secret, expected) => {
    expect(markPegs(guess, secret)).toEqual(expected);
  });

  describe('duplicates', () => {
    it('a repeated guess color earns no more pegs than the secret has of it', () => {
      expect(markPegs(['yellow', 'yellow', 'orange', 'orange'], ['yellow', 'blue', 'green', 'black'])).toEqual([
        'exact', 'none', 'none', 'none',
      ]);
    });

    it('gives a single partial to the leftmost of repeated wrong-spot colors', () => {
      expect(markPegs(['yellow', 'orange', 'yellow', 'orange'], ['blue', 'yellow', 'green', 'black'])).toEqual([
        'partial', 'none', 'none', 'none',
      ]);
    });

    it('lets an exact match claim its color before an earlier slot can take it as partial', () => {
      // A single left-to-right pass would wrongly mark slot 0 partial and leave slot 2 with nothing.
      expect(markPegs(['yellow', 'orange', 'yellow', 'orange'], ['blue', 'green', 'yellow', 'black'])).toEqual([
        'none', 'none', 'exact', 'none',
      ]);
    });

    it('handles a repeated color in the secret but not in the guess', () => {
      expect(markPegs(['blue', 'green', 'purple', 'yellow'], ['yellow', 'yellow', 'blue', 'blue'])).toEqual([
        'partial', 'none', 'none', 'partial',
      ]);
    });

    it('handles repeated colors on both sides', () => {
      expect(markPegs(['blue', 'yellow', 'yellow', 'orange'], ['yellow', 'yellow', 'blue', 'blue'])).toEqual([
        'partial', 'exact', 'partial', 'none',
      ]);
    });

    it('scores a fully repeated guess against a fully repeated secret', () => {
      expect(markPegs(['yellow', 'yellow', 'blue', 'blue'], ['blue', 'blue', 'yellow', 'yellow'])).toEqual([
        'partial', 'partial', 'partial', 'partial',
      ]);
    });
  });

  describe('blanks', () => {
    it('scores a blank in the right spot as exact', () => {
      expect(markPegs(['blank', 'blue', 'green', 'black'], ['blank', 'yellow', 'orange', 'purple'])).toEqual([
        'exact', 'none', 'none', 'none',
      ]);
    });

    it('scores a blank in the wrong spot as partial', () => {
      expect(markPegs(['blank', 'blue', 'green', 'black'], ['yellow', 'blank', 'orange', 'purple'])).toEqual([
        'partial', 'none', 'none', 'none',
      ]);
    });

    it('scores a blank the secret does not have as none', () => {
      expect(markPegs(['blank', 'blank', 'green', 'black'], ['yellow', 'blue', 'green', 'black'])).toEqual([
        'none', 'none', 'exact', 'exact',
      ]);
    });

    it('applies the duplicate rules to blanks too', () => {
      expect(markPegs(['blank', 'blank', 'blank', 'blank'], ['blank', 'blue', 'blank', 'black'])).toEqual([
        'exact', 'none', 'exact', 'none',
      ]);
    });
  });

  it('rejects codes of different lengths', () => {
    expect(() => markPegs(['yellow', 'blue', 'green'], ['yellow', 'blue', 'green', 'black'])).toThrow(RangeError);
  });

  it('does not modify its inputs', () => {
    const guess: Color[] = ['yellow', 'yellow', 'blue', 'blank'];
    const secret: Color[] = ['blue', 'yellow', 'yellow', 'green'];
    markPegs(guess, secret);
    expect(guess).toEqual(['yellow', 'yellow', 'blue', 'blank']);
    expect(secret).toEqual(['blue', 'yellow', 'yellow', 'green']);
  });

  it(`matches v1's feedback_list() on all ${v1Cases.length} recorded cases`, () => {
    for (const { guess, secret, pegs } of v1Cases) {
      expect(markPegs(guess as Color[], secret as Color[]), `guess ${guess} vs secret ${secret}`).toEqual(pegs);
    }
  });

  describe('properties (random codes with duplicates and blanks)', () => {
    const random = mulberry32(42);
    const pairs = Array.from({ length: 2000 }, () => [randomCode(HARD, random), randomCode(HARD, random)] as const);

    it('exact + partial equals the shared color count, the textbook Mastermind formula', () => {
      for (const [guess, secret] of pairs) {
        const shared = HARD.colors.reduce(
          (sum, color) =>
            sum + Math.min(guess.filter((c) => c === color).length, secret.filter((c) => c === color).length),
          0,
        );
        const { exact, partial } = counts(markPegs(guess, secret));
        expect(exact + partial).toBe(shared);
      }
    });

    it('gives the same counts with guess and secret swapped', () => {
      for (const [guess, secret] of pairs) {
        expect(counts(markPegs(guess, secret))).toEqual(counts(markPegs(secret, guess)));
      }
    });

    it('marks exact exactly where the slots are equal', () => {
      for (const [guess, secret] of pairs) {
        markPegs(guess, secret).forEach((peg, i) => expect(peg === 'exact').toBe(guess[i] === secret[i]));
      }
    });
  });
});

describe('score', () => {
  const guess: Code = ['yellow', 'green', 'purple', 'black'];
  const secret: Code = ['yellow', 'blue', 'green', 'black'];

  it.each([EASY, MEDIUM, HARD])('keeps pegs lined up with their slots on $name', (rules) => {
    for (let seed = 0; seed < 50; seed++) {
      expect(score(guess, secret, rules, mulberry32(seed)).pegs).toEqual(['exact', 'partial', 'none', 'exact']);
    }
  });

  it('reports exact and partial counts', () => {
    expect(score(guess, secret, EASY, rng)).toMatchObject({ exact: 2, partial: 1 });
    expect(score(guess, secret, EXPERT, rng)).toMatchObject({ exact: 2, partial: 1 });
  });

  describe('Expert (shuffled feedback)', () => {
    const marked = markPegs(guess, secret);

    it('only reorders the pegs: same pegs, same counts', () => {
      for (let seed = 0; seed < 200; seed++) {
        const feedback = score(guess, secret, EXPERT, mulberry32(seed));
        expect([...feedback.pegs].sort()).toEqual([...marked].sort());
        expect(feedback).toMatchObject({ exact: 2, partial: 1 });
      }
    });

    it('is deterministic for a given seed', () => {
      expect(score(guess, secret, EXPERT, mulberry32(7))).toEqual(score(guess, secret, EXPERT, mulberry32(7)));
    });

    it('actually hides positions: every peg type shows up in every slot across seeds', () => {
      const seenAt = Array.from({ length: 4 }, () => new Set<Peg>());
      for (let seed = 0; seed < 200; seed++) {
        score(guess, secret, EXPERT, mulberry32(seed)).pegs.forEach((peg, i) => seenAt[i]!.add(peg));
      }
      for (const seen of seenAt) expect(seen).toEqual(new Set(['exact', 'partial', 'none']));
    });

    it('produces all 12 distinct orderings of 2 exact, 1 partial, 1 none', () => {
      const orders = new Set<string>();
      for (let seed = 0; seed < 500; seed++) orders.add(score(guess, secret, EXPERT, mulberry32(seed)).pegs.join());
      expect(orders.size).toBe(12);
    });
  });
});
