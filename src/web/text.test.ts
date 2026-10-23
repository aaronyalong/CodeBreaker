import { describe, expect, it } from 'vitest';
import { DIFFICULTIES, EASY, EXPERT, MEDIUM, newGame, reduce, type Code, type Mode } from '../engine/index.ts';
import { guessCount, resultMessage, rulesSummary, traits } from './text.ts';

const SECRET: Code = ['yellow', 'blue', 'green', 'black'];
const WRONG: Code = ['orange', 'orange', 'orange', 'orange'];

function finished(mode: Mode, guesses: Code[]) {
  let game = newGame({ mode, rules: EASY, seed: 1 });
  if (mode === 'pvp') game = reduce(game, { type: 'setSecret', code: SECRET });
  else game = { ...game, secret: SECRET };
  return guesses.reduce((g, code) => reduce(g, { type: 'guess', code }), game);
}

describe('text', () => {
  it('pluralizes guesses', () => {
    expect(guessCount(1)).toBe('1 guess');
    expect(guessCount(6)).toBe('6 guesses');
  });

  it('describes each difficulty', () => {
    expect(traits(EASY)).toEqual(['no blanks', 'no repeats', 'pegs by slot']);
    expect(traits(EXPERT)).toEqual(['blanks', 'repeats', 'shuffled pegs']);
  });

  it('summarizes rules for every difficulty and mode', () => {
    for (const rules of DIFFICULTIES) {
      for (const mode of ['pvc', 'pvp'] as const) expect(rulesSummary(rules, mode)).toHaveLength(4);
    }
    expect(rulesSummary(MEDIUM, 'pvc').join(' ')).toContain('blank counts like a color');
    expect(rulesSummary(EXPERT, 'pvp').join(' ')).toContain('Player 1 secretly picks');
  });

  it.each([
    ['pvc', [SECRET], '🎉 You cracked it!', "You found the computer's code in 1 guess."],
    ['pvp', [WRONG, SECRET], '🎉 Player 2 wins!', "Cracked Player 1's code in 2 guesses."],
    ['pvc', Array(6).fill(WRONG), '❌ Out of guesses', "The computer's code was:"],
    ['pvp', Array(6).fill(WRONG), '🔒 Player 1 wins!', "Player 2 didn't crack it. The code was:"],
  ] as const)('result for %s', (mode, guesses, title, detail) => {
    expect(resultMessage(finished(mode, [...guesses]))).toEqual({ title, detail });
  });
});
