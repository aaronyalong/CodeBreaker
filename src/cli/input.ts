import { DIFFICULTIES, colorForKey, findDifficulty, type Mode, type Rules } from '../engine/index.ts';

/** Splits a line into slot values, expanding shortcut keys. Validation is left to parseCode. */
export function splitCode(line: string): string[] {
  return line
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((token) => colorForKey(token) ?? token);
}

export function parseMode(line: string): Mode | undefined {
  const answer = line.trim().toLowerCase();
  if (['1', 'one', 'pvc'].includes(answer)) return 'pvc';
  if (['2', 'two', 'pvp'].includes(answer)) return 'pvp';
  return undefined;
}

/** Accepts a difficulty's name or its 1-based menu number. */
export function parseDifficulty(line: string): Rules | undefined {
  const answer = line.trim();
  return /^\d+$/.test(answer) ? DIFFICULTIES[Number(answer) - 1] : findDifficulty(answer);
}

export function parseYesNo(line: string): boolean | undefined {
  const answer = line.trim().toLowerCase();
  if (answer === 'y' || answer === 'yes') return true;
  if (answer === 'n' || answer === 'no') return false;
  return undefined;
}
