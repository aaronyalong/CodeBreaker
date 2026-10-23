import { allowsBlank, type GameState, type Mode, type Rules } from '../engine/index.ts';

export function modeLabel(mode: Mode): string {
  return mode === 'pvc' ? 'vs Computer' : '2 Players';
}

export function guessCount(count: number): string {
  return `${count} ${count === 1 ? 'guess' : 'guesses'}`;
}

/** Short facts for a difficulty card, e.g. "no blanks · no repeats · pegs by slot". */
export function traits(rules: Rules): string[] {
  return [
    allowsBlank(rules) ? 'blanks' : 'no blanks',
    rules.secretDuplicates ? 'repeats' : 'no repeats',
    rules.shuffleFeedback ? 'shuffled pegs' : 'pegs by slot',
  ];
}

/** The rules for one difficulty, as short sentences for the menu. */
export function rulesSummary(rules: Rules, mode: Mode): string[] {
  return [
    mode === 'pvc'
      ? `Crack the computer's secret ${rules.codeLength}-color code in ${guessCount(rules.maxGuesses)}.`
      : `Player 1 secretly picks a ${rules.codeLength}-color code. Player 2 has ${guessCount(rules.maxGuesses)} to crack it.`,
    allowsBlank(rules)
      ? 'Slots can also be blank, and blank counts like a color.'
      : `Use the ${rules.colors.length} colors only, no blanks.`,
    rules.secretDuplicates ? 'The code can repeat colors.' : 'The code never repeats a color.',
    rules.shuffleFeedback
      ? 'Pegs are shuffled: you learn how many are right, not which ones.'
      : 'Each peg sits under the slot it describes.',
  ];
}

export function resultMessage(game: GameState): { title: string; detail: string } {
  const guesses = guessCount(game.history.length);
  if (game.phase === 'won') {
    return game.mode === 'pvc'
      ? { title: '🎉 You cracked it!', detail: `You found the computer's code in ${guesses}.` }
      : { title: '🎉 Player 2 wins!', detail: `Cracked Player 1's code in ${guesses}.` };
  }
  return game.mode === 'pvc'
    ? { title: '❌ Out of guesses', detail: "The computer's code was:" }
    : { title: '🔒 Player 1 wins!', detail: "Player 2 didn't crack it. The code was:" };
}
