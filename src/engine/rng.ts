/** Returns a float in [0, 1), like Math.random (which is itself an Rng). */
export type Rng = () => number;

/** Small, fast seeded PRNG. Same seed, same sequence. */
export function mulberry32(seed: number): Rng {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A 32-bit seed for newGame(). Pass Math.random in the UI. */
export function randomSeed(rng: Rng): number {
  return Math.floor(rng() * 4294967296) | 0;
}

/** Derives an independent stream from a seed, e.g. one per turn. */
export function deriveRng(seed: number, stream: number): Rng {
  return mulberry32(seed ^ Math.imul(stream + 1, 0x9e3779b9));
}

export function randomInt(rng: Rng, maxExclusive: number): number {
  return Math.floor(rng() * maxExclusive);
}

export function pick<T>(items: readonly T[], rng: Rng): T {
  const item = items[randomInt(rng, items.length)];
  if (item === undefined) throw new RangeError('Cannot pick from an empty list');
  return item;
}

/** Fisher-Yates shuffle. Returns a new array; the input is not modified. */
export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(rng, i + 1);
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}
