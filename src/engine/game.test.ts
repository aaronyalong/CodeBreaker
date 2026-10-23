import { describe, expect, it } from 'vitest';
import { parseCode } from './code.ts';
import { guessesLeft, isOver, newGame, reduce, type Action, type GameState } from './game.ts';
import { DIFFICULTIES, EASY, EXPERT, HARD, type Code, type Rules } from './rules.ts';

const SECRET: Code = ['yellow', 'blue', 'green', 'black'];
const WRONG: Code = ['orange', 'orange', 'orange', 'orange'];

/** A pvp game with a known secret, ready for guesses. */
function started(rules: Rules = EASY, secret: Code = SECRET, seed = 1): GameState {
  return reduce(newGame({ mode: 'pvp', rules, seed }), { type: 'setSecret', code: secret });
}

function play(state: GameState, ...guesses: (readonly string[])[]): GameState {
  return guesses.reduce((s, code) => reduce(s, { type: 'guess', code }), state);
}

describe('newGame', () => {
  it.each(DIFFICULTIES.map((rules) => [rules.name, rules] as const))(
    'pvc on %s starts guessing with a valid random secret',
    (_name, rules) => {
      const state = newGame({ mode: 'pvc', rules, seed: 5 });
      expect(state).toMatchObject({ mode: 'pvc', phase: 'guessing', history: [] });
      expect(parseCode(state.secret!, rules, 'secret').ok).toBe(true);
      expect(guessesLeft(state)).toBe(6);
    },
  );

  it('pvc picks the same secret for the same seed and varies across seeds', () => {
    const secretFor = (seed: number) => newGame({ mode: 'pvc', rules: HARD, seed }).secret;
    expect(secretFor(9)).toEqual(secretFor(9));
    expect(new Set(Array.from({ length: 20 }, (_, seed) => secretFor(seed)!.join())).size).toBeGreaterThan(1);
  });

  it('pvp waits for Player 1 to set the secret', () => {
    expect(newGame({ mode: 'pvp', rules: EASY, seed: 0 })).toMatchObject({ phase: 'setting', secret: null });
  });
});

describe('setSecret (pvp)', () => {
  const setting = newGame({ mode: 'pvp', rules: EASY, seed: 0 });

  it('stores the normalized secret and starts guessing', () => {
    const state = reduce(setting, { type: 'setSecret', code: ['Yellow', 'BLUE', 'green', 'black'] });
    expect(state).toMatchObject({ phase: 'guessing', secret: SECRET });
  });

  it.each<[string, string[]]>([
    ['too short', ['yellow', 'blue', 'green']],
    ['unknown color', ['yellow', 'blue', 'green', 'red']],
    ['blank on Easy', ['yellow', 'blue', 'green', 'blank']],
    ['duplicate on Easy', ['yellow', 'yellow', 'green', 'black']],
  ])('ignores an invalid secret: %s', (_name, code) => {
    expect(reduce(setting, { type: 'setSecret', code })).toBe(setting);
  });

  it('allows duplicates and blanks on Hard', () => {
    const state = started(HARD, ['blank', 'blank', 'yellow', 'yellow']);
    expect(state.phase).toBe('guessing');
  });

  it('cannot change the secret once guessing has started', () => {
    const state = started();
    expect(reduce(state, { type: 'setSecret', code: ['orange', 'purple', 'green', 'black'] })).toBe(state);
  });

  it('cannot be used in pvc', () => {
    const state = newGame({ mode: 'pvc', rules: EASY, seed: 0 });
    expect(reduce(state, { type: 'setSecret', code: SECRET })).toBe(state);
  });
});

describe('guess', () => {
  it('is ignored before the secret is set', () => {
    const setting = newGame({ mode: 'pvp', rules: EASY, seed: 0 });
    expect(reduce(setting, { type: 'guess', code: SECRET })).toBe(setting);
  });

  it('records the normalized guess and its feedback', () => {
    const state = play(started(), ['Yellow', 'green', 'PURPLE', 'black']);
    expect(state.history).toEqual([
      {
        guess: ['yellow', 'green', 'purple', 'black'],
        feedback: { pegs: ['exact', 'partial', 'none', 'exact'], exact: 2, partial: 1 },
      },
    ]);
    expect(state.phase).toBe('guessing');
    expect(guessesLeft(state)).toBe(5);
  });

  it.each<[string, string[]]>([
    ['too long', ['yellow', 'blue', 'green', 'black', 'orange']],
    ['unknown color', ['yellow', 'blue', 'green', 'red']],
    ['blank on Easy', ['yellow', 'blue', 'green', 'blank']],
  ])('ignores an invalid guess without using a turn: %s', (_name, code) => {
    const state = started();
    expect(reduce(state, { type: 'guess', code })).toBe(state);
  });

  it('allows repeated colors in a guess on Easy', () => {
    expect(play(started(), WRONG).history).toHaveLength(1);
  });

  it('does not modify the previous state', () => {
    const before = started();
    const snapshot = structuredClone(before);
    play(before, WRONG, SECRET);
    expect(before).toEqual(snapshot);
  });
});

describe('winning and losing', () => {
  it('wins on the first guess', () => {
    const state = play(started(), SECRET);
    expect(state.phase).toBe('won');
    expect(isOver(state)).toBe(true);
    expect(guessesLeft(state)).toBe(5);
  });

  it('wins on the 6th and last guess (not a loss)', () => {
    const state = play(started(), WRONG, WRONG, WRONG, WRONG, WRONG, SECRET);
    expect(state.phase).toBe('won');
    expect(guessesLeft(state)).toBe(0);
  });

  it('is still guessing after 5 wrong guesses', () => {
    const state = play(started(), WRONG, WRONG, WRONG, WRONG, WRONG);
    expect(state.phase).toBe('guessing');
    expect(isOver(state)).toBe(false);
    expect(guessesLeft(state)).toBe(1);
  });

  it('loses after 6 wrong guesses and keeps the secret for the reveal', () => {
    const state = play(started(), WRONG, WRONG, WRONG, WRONG, WRONG, WRONG);
    expect(state.phase).toBe('lost');
    expect(state.secret).toEqual(SECRET);
    expect(state.history).toHaveLength(6);
  });

  it.each(['won', 'lost'] as const)('ignores guesses once the game is %s', (phase) => {
    const over = phase === 'won' ? play(started(), SECRET) : play(started(), ...Array<Code>(6).fill(WRONG));
    expect(over.phase).toBe(phase);
    expect(reduce(over, { type: 'guess', code: SECRET })).toBe(over);
  });

  it('respects maxGuesses from the rules', () => {
    const quick: Rules = { ...EASY, maxGuesses: 2 };
    expect(play(started(quick), WRONG, WRONG).phase).toBe('lost');
  });

  it('wins a pvc game when the secret is guessed', () => {
    const game = newGame({ mode: 'pvc', rules: EXPERT, seed: 77 });
    expect(play(game, game.secret!).phase).toBe('won');
  });
});

describe('Expert', () => {
  const guess: Code = ['yellow', 'green', 'purple', 'black'];

  it('stores shuffled pegs with correct counts', () => {
    for (let seed = 0; seed < 50; seed++) {
      const { feedback } = play(started(EXPERT, SECRET, seed), guess).history[0]!;
      expect([...feedback.pegs].sort()).toEqual(['exact', 'exact', 'none', 'partial']);
      expect(feedback).toMatchObject({ exact: 2, partial: 1 });
    }
  });

  it('shuffles each turn independently', () => {
    const orders = new Set(play(started(EXPERT), guess, guess, guess, guess, guess).history.map((t) => t.feedback.pegs.join()));
    expect(orders.size).toBeGreaterThan(1);
  });

  it('replays identically from the same seed and actions', () => {
    const actions: Action[] = [
      { type: 'setSecret', code: ['blue', 'blue', 'blank', 'yellow'] },
      { type: 'guess', code: ['blue', 'yellow', 'blank', 'green'] },
      { type: 'guess', code: ['yellow', 'blue', 'blue', 'blank'] },
      { type: 'guess', code: ['blue', 'blue', 'blank', 'yellow'] },
    ];
    const run = () => actions.reduce(reduce, newGame({ mode: 'pvp', rules: EXPERT, seed: 2026 }));
    expect(run()).toEqual(run());
    expect(run().phase).toBe('won');
  });

  it('never shuffles on fixed-feedback difficulties', () => {
    const state = play(started(HARD), guess, guess, guess);
    for (const turn of state.history) expect(turn.feedback.pegs).toEqual(['exact', 'partial', 'none', 'exact']);
  });
});
