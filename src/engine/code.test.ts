import { describe, expect, it } from 'vitest';
import { parseCode, randomCode } from './code.ts';
import { mulberry32 } from './rng.ts';
import { DIFFICULTIES, EASY, EXPERT, HARD, MEDIUM } from './rules.ts';

describe('parseCode', () => {
  it('accepts a valid code', () => {
    expect(parseCode(['yellow', 'blue', 'green', 'black'], EASY, 'guess')).toEqual({
      ok: true,
      code: ['yellow', 'blue', 'green', 'black'],
    });
  });

  it('accepts any capitalization and surrounding spaces (v1 rejected these)', () => {
    expect(parseCode(['Yellow', ' BLUE ', 'gReEn', 'Black'], EASY, 'guess')).toEqual({
      ok: true,
      code: ['yellow', 'blue', 'green', 'black'],
    });
  });

  it.each([3, 5])('rejects %i slots', (length) => {
    const result = parseCode(Array(length).fill('yellow'), HARD, 'guess');
    expect(result).toEqual({ ok: false, errors: [{ kind: 'length', expected: 4, actual: length }] });
  });

  it('rejects unknown colors and says which slot', () => {
    expect(parseCode(['yellow', 'red', 'green', 'pink'], EASY, 'guess')).toEqual({
      ok: false,
      errors: [
        { kind: 'color', index: 1, value: 'red' },
        { kind: 'color', index: 3, value: 'pink' },
      ],
    });
  });

  describe('blanks', () => {
    it.each(['guess', 'secret'] as const)('are not allowed in an Easy %s', (purpose) => {
      expect(parseCode(['blank', 'blue', 'green', 'black'], EASY, purpose)).toEqual({
        ok: false,
        errors: [{ kind: 'color', index: 0, value: 'blank' }],
      });
    });

    it.each([MEDIUM, HARD, EXPERT])('are allowed on $name', (rules) => {
      expect(parseCode(['BLANK', 'blue', 'green', 'black'], rules, 'secret').ok).toBe(true);
    });

    it('count as a repeated value in a Medium secret, as in v1', () => {
      expect(parseCode(['blank', 'blue', 'blank', 'black'], MEDIUM, 'secret')).toEqual({
        ok: false,
        errors: [{ kind: 'duplicate', color: 'blank' }],
      });
    });
  });

  describe('duplicates', () => {
    it.each([EASY, MEDIUM])('are rejected in a $name secret, once per repeated color', (rules) => {
      expect(parseCode(['yellow', 'blue', 'yellow', 'yellow'], rules, 'secret')).toEqual({
        ok: false,
        errors: [{ kind: 'duplicate', color: 'yellow' }],
      });
    });

    it('are compared after lowercasing', () => {
      expect(parseCode(['yellow', 'YELLOW', 'green', 'black'], EASY, 'secret').ok).toBe(false);
    });

    it.each([EASY, MEDIUM])('are allowed in a $name guess', (rules) => {
      expect(parseCode(['yellow', 'yellow', 'yellow', 'yellow'], rules, 'guess').ok).toBe(true);
    });

    it.each([HARD, EXPERT])('are allowed in a $name secret', (rules) => {
      expect(parseCode(['yellow', 'yellow', 'blank', 'blank'], rules, 'secret').ok).toBe(true);
    });
  });

  it('reports every problem at once', () => {
    const result = parseCode(['red', 'blue', 'blue'], EASY, 'secret');
    expect(result.ok).toBe(false);
    expect(!result.ok && result.errors.map((e) => e.kind)).toEqual(['length', 'color', 'duplicate']);
  });
});

describe('randomCode', () => {
  it.each(DIFFICULTIES.map((rules) => [rules.name, rules] as const))(
    'always produces a valid %s secret',
    (_name, rules) => {
      for (let seed = 0; seed < 500; seed++) {
        expect(parseCode(randomCode(rules, mulberry32(seed)), rules, 'secret').ok).toBe(true);
      }
    },
  );

  it('is deterministic for a given seed', () => {
    expect(randomCode(EXPERT, mulberry32(3))).toEqual(randomCode(EXPERT, mulberry32(3)));
  });

  it('can include blank on Medium', () => {
    const codes = Array.from({ length: 200 }, (_, seed) => randomCode(MEDIUM, mulberry32(seed)));
    expect(codes.some((code) => code.includes('blank'))).toBe(true);
  });

  it('can repeat colors on Hard', () => {
    const codes = Array.from({ length: 200 }, (_, seed) => randomCode(HARD, mulberry32(seed)));
    expect(codes.some((code) => new Set(code).size < code.length)).toBe(true);
  });

  it('uses every color across many Easy games', () => {
    const used = new Set(Array.from({ length: 200 }, (_, seed) => randomCode(EASY, mulberry32(seed))).flat());
    expect(used).toEqual(new Set(EASY.colors));
  });

  it('refuses rules that cannot produce a code without duplicates', () => {
    expect(() => randomCode({ ...EASY, codeLength: 7 }, mulberry32(0))).toThrow(RangeError);
  });
});
