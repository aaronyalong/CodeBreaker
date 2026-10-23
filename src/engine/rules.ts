export const COLORS = ['yellow', 'orange', 'green', 'blue', 'purple', 'black'] as const;
export const BLANK = 'blank';

/** A slot value. `blank` is scored like any other color. */
export type Color = (typeof COLORS)[number] | typeof BLANK;
export type Code = readonly Color[];

/** One-key shortcuts shared by the CLI and web keyboard input. Black is k because b is blue. */
export const COLOR_KEYS: Record<Color, string> = {
  yellow: 'y',
  orange: 'o',
  green: 'g',
  blue: 'b',
  purple: 'p',
  black: 'k',
  blank: '-',
};

const COLOR_BY_KEY = new Map(Object.entries(COLOR_KEYS).map(([color, key]) => [key, color as Color]));

export function colorForKey(key: string): Color | undefined {
  return COLOR_BY_KEY.get(key.toLowerCase());
}

export interface Rules {
  readonly id: string;
  readonly name: string;
  readonly icon: string;
  /** Every value a player may put in a slot, in display order. */
  readonly colors: readonly Color[];
  readonly codeLength: number;
  readonly maxGuesses: number;
  /** Whether the secret code may repeat a color. Guesses always may. */
  readonly secretDuplicates: boolean;
  /** Whether feedback pegs are shuffled instead of lining up with their slots. */
  readonly shuffleFeedback: boolean;
}

const CLASSIC = { codeLength: 4, maxGuesses: 6 } as const;

export const EASY: Rules = {
  ...CLASSIC,
  id: 'easy',
  name: 'Easy',
  icon: '👶🏻',
  colors: COLORS,
  secretDuplicates: false,
  shuffleFeedback: false,
};

export const MEDIUM: Rules = {
  ...CLASSIC,
  id: 'medium',
  name: 'Medium',
  icon: '🤖',
  colors: [...COLORS, BLANK],
  secretDuplicates: false,
  shuffleFeedback: false,
};

export const HARD: Rules = {
  ...CLASSIC,
  id: 'hard',
  name: 'Hard',
  icon: '👽',
  colors: [...COLORS, BLANK],
  secretDuplicates: true,
  shuffleFeedback: false,
};

export const EXPERT: Rules = {
  ...CLASSIC,
  id: 'expert',
  name: 'Expert',
  icon: '💀',
  colors: [...COLORS, BLANK],
  secretDuplicates: true,
  shuffleFeedback: true,
};

export const DIFFICULTIES: readonly Rules[] = [EASY, MEDIUM, HARD, EXPERT];

export function findDifficulty(id: string): Rules | undefined {
  return DIFFICULTIES.find((rules) => rules.id === id.trim().toLowerCase());
}

export function allowsBlank(rules: Rules): boolean {
  return rules.colors.includes(BLANK);
}
