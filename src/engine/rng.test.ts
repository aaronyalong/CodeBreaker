import { describe, expect, it } from 'vitest';
import { deriveRng, mulberry32, pick, randomInt, randomSeed, shuffle } from './rng.ts';

describe('mulberry32', () => {
  it('repeats the same sequence for the same seed', () => {
    const a = mulberry32(123);
    const b = mulberry32(123);
    for (let i = 0; i < 100; i++) expect(a()).toBe(b());
  });

  it('gives different sequences for different seeds', () => {
    expect(mulberry32(1)()).not.toBe(mulberry32(2)());
  });

  it('stays in [0, 1)', () => {
    const rng = mulberry32(9);
    for (let i = 0; i < 10_000; i++) {
      const x = rng();
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
});

describe('randomSeed', () => {
  it('returns a 32-bit integer', () => {
    const rng = mulberry32(4);
    for (let i = 0; i < 1000; i++) {
      const seed = randomSeed(rng);
      expect(Number.isInteger(seed)).toBe(true);
      expect(seed | 0).toBe(seed);
    }
  });
});

describe('deriveRng', () => {
  it('is deterministic per seed and stream', () => {
    expect(deriveRng(10, 3)()).toBe(deriveRng(10, 3)());
  });

  it('gives each stream, and the base seed, a different sequence', () => {
    const firsts = [mulberry32(10)(), ...Array.from({ length: 6 }, (_, turn) => deriveRng(10, turn)())];
    expect(new Set(firsts).size).toBe(firsts.length);
  });
});

describe('randomInt', () => {
  it('covers 0..n-1 and nothing else', () => {
    const rng = mulberry32(5);
    const seen = new Set(Array.from({ length: 1000 }, () => randomInt(rng, 6)));
    expect(seen).toEqual(new Set([0, 1, 2, 3, 4, 5]));
  });
});

describe('pick', () => {
  it('throws on an empty list', () => {
    expect(() => pick([], mulberry32(0))).toThrow(RangeError);
  });
});

describe('shuffle', () => {
  it('returns a permutation without modifying the input', () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(input, mulberry32(8));
    expect(input).toEqual([1, 2, 3, 4, 5]);
    expect([...result].sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it('produces every ordering of 3 items, roughly evenly', () => {
    const rng = mulberry32(11);
    const tally = new Map<string, number>();
    const runs = 6000;
    for (let i = 0; i < runs; i++) {
      const key = shuffle(['a', 'b', 'c'], rng).join('');
      tally.set(key, (tally.get(key) ?? 0) + 1);
    }
    expect(tally.size).toBe(6);
    // Each of the 6 orderings should land near 1000; a biased shuffle drifts far outside this band.
    for (const count of tally.values()) {
      expect(count).toBeGreaterThan(850);
      expect(count).toBeLessThan(1150);
    }
  });
});
