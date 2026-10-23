import type { Code, Color, Rules } from './rules.ts';
import { pick, shuffle, type Rng } from './rng.ts';

export type CodePurpose = 'secret' | 'guess';

export type CodeError =
  | { readonly kind: 'length'; readonly expected: number; readonly actual: number }
  | { readonly kind: 'color'; readonly index: number; readonly value: string }
  | { readonly kind: 'duplicate'; readonly color: Color };

export type ParseResult =
  | { readonly ok: true; readonly code: Code }
  | { readonly ok: false; readonly errors: readonly CodeError[] };

function isAllowedColor(value: string, rules: Rules): value is Color {
  return (rules.colors as readonly string[]).includes(value);
}

/**
 * Normalizes (trim + lowercase) and validates raw slot values.
 * Reports every problem at once so the UI can show them together.
 */
export function parseCode(input: readonly string[], rules: Rules, purpose: CodePurpose): ParseResult {
  const values = input.map((value) => value.trim().toLowerCase());
  const errors: CodeError[] = [];

  if (values.length !== rules.codeLength) {
    errors.push({ kind: 'length', expected: rules.codeLength, actual: values.length });
  }

  const seen = new Set<Color>();
  const duplicates = new Set<Color>();
  values.forEach((value, index) => {
    if (!isAllowedColor(value, rules)) {
      errors.push({ kind: 'color', index, value });
    } else if (seen.has(value)) {
      duplicates.add(value);
    } else {
      seen.add(value);
    }
  });

  if (purpose === 'secret' && !rules.secretDuplicates) {
    for (const color of duplicates) errors.push({ kind: 'duplicate', color });
  }

  return errors.length > 0 ? { ok: false, errors } : { ok: true, code: values as Color[] };
}

export function randomCode(rules: Rules, rng: Rng): Code {
  if (rules.secretDuplicates) {
    return Array.from({ length: rules.codeLength }, () => pick(rules.colors, rng));
  }
  if (rules.colors.length < rules.codeLength) {
    throw new RangeError(`${rules.name}: not enough colors for a code without duplicates`);
  }
  return shuffle(rules.colors, rng).slice(0, rules.codeLength);
}
