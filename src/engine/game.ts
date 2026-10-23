import { parseCode, randomCode } from './code.ts';
import { deriveRng, mulberry32 } from './rng.ts';
import type { Code, Rules } from './rules.ts';
import { score, type Feedback } from './score.ts';

/** pvc: the computer sets the code. pvp: Player 1 sets it, Player 2 guesses. */
export type Mode = 'pvc' | 'pvp';

export type Phase = 'setting' | 'guessing' | 'won' | 'lost';

export interface Turn {
  readonly guess: Code;
  readonly feedback: Feedback;
}

export interface GameState {
  readonly mode: Mode;
  readonly rules: Rules;
  /** Drives the computer's secret and Expert's peg shuffles, so a game can be replayed. */
  readonly seed: number;
  readonly phase: Phase;
  /** null until Player 1 sets it in pvp. */
  readonly secret: Code | null;
  readonly history: readonly Turn[];
}

export type Action =
  | { readonly type: 'setSecret'; readonly code: readonly string[] }
  | { readonly type: 'guess'; readonly code: readonly string[] };

export interface NewGameOptions {
  readonly mode: Mode;
  readonly rules: Rules;
  readonly seed: number;
}

export function newGame({ mode, rules, seed }: NewGameOptions): GameState {
  const base = { mode, rules, seed, history: [] };
  return mode === 'pvc'
    ? { ...base, phase: 'guessing', secret: randomCode(rules, mulberry32(seed)) }
    : { ...base, phase: 'setting', secret: null };
}

/**
 * Pure: returns the next state, or the same state object if the action is not
 * valid right now (wrong phase or a code that fails parseCode).
 */
export function reduce(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'setSecret': {
      if (state.phase !== 'setting') return state;
      const parsed = parseCode(action.code, state.rules, 'secret');
      if (!parsed.ok) return state;
      return { ...state, phase: 'guessing', secret: parsed.code };
    }

    case 'guess': {
      if (state.phase !== 'guessing' || state.secret === null) return state;
      const parsed = parseCode(action.code, state.rules, 'guess');
      if (!parsed.ok) return state;

      const turn = state.history.length;
      const feedback = score(parsed.code, state.secret, state.rules, deriveRng(state.seed, turn));
      const history = [...state.history, { guess: parsed.code, feedback }];

      const phase =
        feedback.exact === state.rules.codeLength
          ? 'won'
          : history.length >= state.rules.maxGuesses
            ? 'lost'
            : 'guessing';
      return { ...state, phase, history };
    }
  }
}

export function guessesLeft(state: GameState): number {
  return state.rules.maxGuesses - state.history.length;
}

export function isOver(state: GameState): boolean {
  return state.phase === 'won' || state.phase === 'lost';
}
