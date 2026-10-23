import { describe, expect, it } from 'vitest';
import { DIFFICULTIES, EASY, EXPERT, HARD, MEDIUM, newGame, reduce, type Code, type GameState } from '../engine/index.ts';
import { board, describeCodeError, difficultyMenu, heading, result, rulesText } from './render.ts';

const SECRET: Code = ['yellow', 'blue', 'green', 'black'];

function pvp(...guesses: Code[]): GameState {
  const start = reduce(newGame({ mode: 'pvp', rules: EASY, seed: 0 }), { type: 'setSecret', code: SECRET });
  return guesses.reduce((s, code) => reduce(s, { type: 'guess', code }), start);
}

describe('heading', () => {
  it('centers the title in an 80-column rule', () => {
    expect(heading('Board')).toHaveLength(80);
    expect(heading('Board')).toMatch(/^-+ BOARD -+$/);
  });
});

describe('difficultyMenu', () => {
  it('lists every difficulty with its number', () => {
    const menu = difficultyMenu();
    DIFFICULTIES.forEach((rules, i) => {
      expect(menu).toContain(`(${i + 1})`);
      expect(menu).toContain(rules.name);
    });
  });

  it('describes each difficulty from its rules', () => {
    expect(difficultyMenu()).toContain('Easy     6 colors, no duplicates, fixed feedback');
    expect(difficultyMenu()).toContain('Expert   6 colors + blank, duplicates, shuffled feedback');
  });
});

describe('rulesText', () => {
  it('lists blank only where it is allowed', () => {
    expect(rulesText(EASY, 'pvc')).not.toContain('blank');
    expect(rulesText(EASY, 'pvc')).toContain('one of these 6 options');
    expect(rulesText(MEDIUM, 'pvc')).toContain('⬜ blank   (-)');
    expect(rulesText(MEDIUM, 'pvc')).toContain('one of these 7 options');
  });

  it('states the duplicate rule', () => {
    expect(rulesText(MEDIUM, 'pvc')).toContain('never repeats a color');
    expect(rulesText(HARD, 'pvc')).toContain('CAN repeat colors');
  });

  it('states the feedback rule', () => {
    expect(rulesText(HARD, 'pvc')).toContain('Feedback is FIXED');
    expect(rulesText(EXPERT, 'pvc')).toContain('Feedback is SHUFFLED');
  });

  it('explains who sets the code in each mode', () => {
    expect(rulesText(EASY, 'pvc')).toContain("crack the computer's 4-color secret code");
    expect(rulesText(EASY, 'pvp')).toContain('Player 1 secretly creates');
  });
});

describe('board', () => {
  it('shows each guess with its pegs', () => {
    const state = pvp(['yellow', 'green', 'purple', 'black'], SECRET);
    expect(board(state.history)).toContain('Guess 1:  🟡 🟢 🟣 ⚫   |   🔴 ⚪ __ 🔴');
    expect(board(state.history)).toContain('Guess 2:  🟡 🔵 🟢 ⚫   |   🔴 🔴 🔴 🔴');
  });
});

describe('describeCodeError', () => {
  it('explains each kind of error', () => {
    expect(describeCodeError({ kind: 'length', expected: 4, actual: 2 }, EASY, 'guess')).toBe(
      'Enter exactly 4 colors (you entered 2).',
    );
    expect(describeCodeError({ kind: 'color', index: 0, value: 'blank' }, EASY, 'guess')).toBe(
      '"blank" in slot 1 isn\'t an option on Easy.',
    );
    expect(describeCodeError({ kind: 'duplicate', color: 'blue' }, MEDIUM, 'secret')).toBe(
      "The secret code can't repeat colors on Medium (blue is used more than once).",
    );
  });
});

describe('result', () => {
  it("credits the right player and doesn't mention the computer in pvp (v1 bug)", () => {
    const won = result(pvp(SECRET));
    expect(won).toContain("PLAYER 2 WINS! You cracked Player 1's secret code in 1 guess.");
    expect(won).not.toContain('computer');
  });

  it('pluralizes guesses', () => {
    expect(result(pvp(['black', 'green', 'blue', 'yellow'], SECRET))).toContain('in 2 guesses');
  });

  it('reveals the solution as emoji on a loss, not a raw list (v1 bug)', () => {
    const lost = result(pvp(...Array<Code>(6).fill(['orange', 'orange', 'orange', 'orange'])));
    expect(lost).toContain('PLAYER 1 WINS!');
    expect(lost).toContain('🟡 🔵 🟢 ⚫');
    expect(lost).not.toContain('[');
  });

  it("names the computer's code in pvc", () => {
    const game = newGame({ mode: 'pvc', rules: EASY, seed: 3 });
    expect(result(reduce(game, { type: 'guess', code: game.secret! }))).toContain(
      "YOU WIN! You cracked the computer's secret code",
    );
  });
});
