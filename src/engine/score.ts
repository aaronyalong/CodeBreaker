import type { Code, Color, Rules } from './rules.ts';
import { shuffle, type Rng } from './rng.ts';

/** exact = right color, right spot (🔴); partial = right color, wrong spot (⚪). */
export type Peg = 'exact' | 'partial' | 'none';

export interface Feedback {
  /** One peg per slot. Lined up with the guess unless the rules shuffle feedback. */
  readonly pegs: readonly Peg[];
  readonly exact: number;
  readonly partial: number;
}

/**
 * Two-pass scoring, matching v1: exact matches claim their colors first, then the
 * remaining guess slots, left to right, take whatever colors the secret has left.
 */
export function markPegs(guess: Code, secret: Code): Peg[] {
  if (guess.length !== secret.length) {
    throw new RangeError(`Guess has ${guess.length} slots but the secret has ${secret.length}`);
  }

  const pegs: Peg[] = guess.map((color, i) => (color === secret[i] ? 'exact' : 'none'));

  const remaining = new Map<Color, number>();
  secret.forEach((color, i) => {
    if (pegs[i] !== 'exact') remaining.set(color, (remaining.get(color) ?? 0) + 1);
  });

  guess.forEach((color, i) => {
    const left = remaining.get(color) ?? 0;
    if (pegs[i] !== 'exact' && left > 0) {
      pegs[i] = 'partial';
      remaining.set(color, left - 1);
    }
  });

  return pegs;
}

export function score(guess: Code, secret: Code, rules: Rules, rng: Rng): Feedback {
  const marked = markPegs(guess, secret);
  return {
    pegs: rules.shuffleFeedback ? shuffle(marked, rng) : marked,
    exact: marked.filter((peg) => peg === 'exact').length,
    partial: marked.filter((peg) => peg === 'partial').length,
  };
}
