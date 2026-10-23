import {
  DIFFICULTIES,
  allowsBlank,
  type Code,
  type CodeError,
  type CodePurpose,
  type Color,
  type GameState,
  type Mode,
  type Peg,
  type Rules,
  type Turn,
} from '../engine/index.ts';
import { COLOR_KEYS } from './input.ts';

export const COLOR_EMOJI: Record<Color, string> = {
  yellow: '🟡',
  orange: '🟠',
  green: '🟢',
  blue: '🔵',
  purple: '🟣',
  black: '⚫',
  blank: '⬜',
};

const PEG_EMOJI: Record<Peg, string> = { exact: '🔴', partial: '⚪', none: '__' };

const DIFFICULTY_EMOJI: Record<string, string> = { easy: '👶🏻', medium: '🤖', hard: '👽', expert: '💀' };

const WIDTH = 80;

export function heading(title: string): string {
  const label = ` ${title.toUpperCase()} `;
  const left = Math.floor((WIDTH - label.length) / 2);
  return '-'.repeat(left) + label + '-'.repeat(WIDTH - left - label.length);
}

export function intro(): string {
  return '\n' + ' '.repeat(26) + '🎯 WELCOME TO CODEBREAKER 🎯\n';
}

export function modeMenu(): string {
  return [
    heading('Game mode'),
    '',
    '    (1) Player vs Computer    You crack the computer\'s secret code.',
    '    (2) Player vs Player      Player 1 sets a code, Player 2 cracks it.',
    '',
  ].join('\n');
}

export function describeRules(rules: Rules): string {
  const colors = rules.colors.filter((c) => c !== 'blank').length;
  return [
    `${colors} colors${allowsBlank(rules) ? ' + blank' : ''}`,
    rules.secretDuplicates ? 'duplicates' : 'no duplicates',
    rules.shuffleFeedback ? 'shuffled feedback' : 'fixed feedback',
  ].join(', ');
}

export function difficultyMenu(): string {
  const width = Math.max(...DIFFICULTIES.map((r) => r.name.length));
  return [
    heading('Difficulty'),
    '',
    ...DIFFICULTIES.map(
      (rules, i) =>
        `    (${i + 1}) ${DIFFICULTY_EMOJI[rules.id] ?? '🎯'} ${rules.name.padEnd(width)}   ${describeRules(rules)}`,
    ),
    '',
  ].join('\n');
}

export function rulesText(rules: Rules, mode: Mode): string {
  const n = rules.codeLength;
  const objective =
    mode === 'pvc'
      ? `You have ${rules.maxGuesses} tries to crack the computer's ${n}-color secret code.`
      : `Player 1 secretly creates a ${n}-color code.\n     Player 2 has ${rules.maxGuesses} tries to crack it.`;
  const example = rules.colors.slice(0, n);

  return [
    heading(`${rules.name} rules`),
    '',
    `  1. ${objective}`,
    '',
    `  2. Each slot can be one of these ${rules.colors.length} options (type the name or the letter):`,
    '',
    ...rules.colors.map((c) => `         ${COLOR_EMOJI[c]} ${c.padEnd(7)} (${COLOR_KEYS[c]})`),
    '',
    rules.secretDuplicates
      ? '  3. The secret code CAN repeat colors.'
      : '  3. The secret code never repeats a color.',
    '',
    rules.shuffleFeedback
      ? '  4. Feedback is SHUFFLED: the pegs come in random order, not by slot.'
      : '  4. Feedback is FIXED: each peg lines up with the slot above it.',
    '',
    `         ${PEG_EMOJI.exact}  right color, right spot`,
    `         ${PEG_EMOJI.partial}  right color, wrong spot`,
    `         ${PEG_EMOJI.none}  not in the code`,
    '',
    `  Enter all ${n} at once, separated by spaces: ${example.join(' ')}  or  ${example.map((c) => COLOR_KEYS[c]).join(' ')}`,
    '',
  ].join('\n');
}

export function codeRow(code: Code): string {
  return code.map((c) => COLOR_EMOJI[c]).join(' ');
}

export function pegRow(pegs: readonly Peg[]): string {
  return pegs.map((p) => PEG_EMOJI[p]).join(' ');
}

export function board(history: readonly Turn[]): string {
  const width = String(history.length).length;
  return [
    heading('Board'),
    '',
    ...history.map(
      (turn, i) =>
        `        Guess ${String(i + 1).padStart(width)}:  ${codeRow(turn.guess)}   |   ${pegRow(turn.feedback.pegs)}`,
    ),
    '',
  ].join('\n');
}

export function describeCodeError(error: CodeError, rules: Rules, purpose: CodePurpose): string {
  switch (error.kind) {
    case 'length':
      return `Enter exactly ${rules.codeLength} colors (you entered ${error.actual}).`;
    case 'color':
      return `"${error.value}" in slot ${error.index + 1} isn't an option on ${rules.name}.`;
    case 'duplicate':
      return `The ${purpose === 'secret' ? 'secret code' : 'code'} can't repeat colors on ${rules.name} (${error.color} is used more than once).`;
  }
}

export function optionsLine(rules: Rules): string {
  return `Options: ${rules.colors.map((c) => `${c} (${COLOR_KEYS[c]})`).join(', ')}`;
}

export function result(state: GameState): string {
  const secret = state.secret === null ? '' : codeRow(state.secret);
  const whose = state.mode === 'pvc' ? "the computer's" : "Player 1's";
  const line = '-'.repeat(WIDTH);

  if (state.phase === 'won') {
    const winner = state.mode === 'pvc' ? 'YOU WIN!' : 'PLAYER 2 WINS!';
    const guesses = state.history.length;
    return [
      line,
      `🎉 ${winner} You cracked ${whose} secret code in ${guesses} ${guesses === 1 ? 'guess' : 'guesses'}. 🎉`,
      line,
      '',
    ].join('\n');
  }

  const loser = state.mode === 'pvc' ? 'YOU LOSE!' : 'PLAYER 1 WINS!';
  const who = state.mode === 'pvc' ? 'You' : 'Player 2';
  return [
    line,
    `❌ ${loser} ${who} didn't crack ${whose} secret code. ❌`,
    line,
    '',
    heading('Solution'),
    '',
    `        ${secret}`,
    '',
  ].join('\n');
}
