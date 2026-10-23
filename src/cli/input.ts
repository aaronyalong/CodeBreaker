import { DIFFICULTIES, findDifficulty, type Color, type Mode, type Rules } from '../engine/index.ts';

/** One-key shortcuts. Black is k because b is blue. */
export const COLOR_KEYS: Record<Color, string> = {
  yellow: 'y',
  orange: 'o',
  green: 'g',
  blue: 'b',
  purple: 'p',
  black: 'k',
  blank: '-',
};

const COLOR_BY_KEY = new Map(Object.entries(COLOR_KEYS).map(([color, key]) => [key, color]));

/** Splits a line into slot values, expanding shortcut keys. Validation is left to parseCode. */
export function splitCode(line: string): string[] {
  return line
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((token) => COLOR_BY_KEY.get(token.toLowerCase()) ?? token);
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
