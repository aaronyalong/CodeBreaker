import { describe, expect, it } from 'vitest';
import { EXPERT, MEDIUM } from '../engine/index.ts';
import { COLOR_KEYS, parseDifficulty, parseMode, parseYesNo, splitCode } from './input.ts';

describe('splitCode', () => {
  it('splits on spaces and commas', () => {
    expect(splitCode('  yellow, blue  green,black ')).toEqual(['yellow', 'blue', 'green', 'black']);
  });

  it('expands shortcut keys in any case', () => {
    expect(splitCode('Y b - K')).toEqual(['yellow', 'blue', 'blank', 'black']);
  });

  it('leaves unknown tokens for parseCode to reject', () => {
    expect(splitCode('red x')).toEqual(['red', 'x']);
  });

  it('gives every color a unique key', () => {
    expect(new Set(Object.values(COLOR_KEYS)).size).toBe(Object.keys(COLOR_KEYS).length);
  });
});

describe('parseMode', () => {
  it.each(['1', ' one ', 'PVC'])('reads %j as pvc', (line) => expect(parseMode(line)).toBe('pvc'));
  it.each(['2', 'Two', 'pvp'])('reads %j as pvp', (line) => expect(parseMode(line)).toBe('pvp'));
  it.each(['', '3', 'computer'])('rejects %j', (line) => expect(parseMode(line)).toBeUndefined());
});

describe('parseDifficulty', () => {
  it('accepts names in any case', () => expect(parseDifficulty(' MEDIUM ')).toBe(MEDIUM));
  it('accepts menu numbers', () => expect(parseDifficulty('4')).toBe(EXPERT));
  it.each(['0', '5', '1.5', 'insane', ''])('rejects %j', (line) => expect(parseDifficulty(line)).toBeUndefined());
});

describe('parseYesNo', () => {
  it.each(['y', 'YES', ' yes '])('reads %j as yes', (line) => expect(parseYesNo(line)).toBe(true));
  it.each(['n', 'No'])('reads %j as no', (line) => expect(parseYesNo(line)).toBe(false));
  it.each(['', 'maybe', 'yep'])('rejects %j', (line) => expect(parseYesNo(line)).toBeUndefined());
});
