import { createInterface } from 'node:readline';
import { stdin, stdout } from 'node:process';
import {
  guessesLeft,
  isOver,
  newGame,
  parseCode,
  randomSeed,
  reduce,
  type Code,
  type CodePurpose,
  type GameState,
  type Rules,
} from '../engine/index.ts';
import { parseDifficulty, parseMode, parseYesNo, splitCode } from './input.ts';
import * as text from './render.ts';

const PROMPT = '---> ';
const INVALID = '\n⚠️  INVALID response! Try again ⚠️\n';

/** Thrown when input ends (Ctrl+C, Ctrl+D or end of piped input). */
class Quit extends Error {}

const rl = createInterface({ input: stdin, output: stdout });
rl.on('SIGINT', () => rl.close());
// Iterating (rather than rl.question) buffers lines, so piped input isn't dropped.
const lines = rl[Symbol.asyncIterator]();

function print(...blocks: string[]): void {
  stdout.write(blocks.join('\n') + '\n');
}

async function ask(question: string): Promise<string> {
  stdout.write(`${question}\n${PROMPT}`);
  const next = await lines.next();
  if (next.done) throw new Quit();
  return next.value;
}

/** Asks until `parse` returns a value. */
async function askUntil<T>(question: string, parse: (line: string) => T | undefined): Promise<T> {
  for (;;) {
    const value = parse(await ask(question));
    if (value !== undefined) return value;
    print(INVALID);
  }
}

async function askCode(question: string, rules: Rules, purpose: CodePurpose): Promise<Code> {
  for (;;) {
    const parsed = parseCode(splitCode(await ask(question)), rules, purpose);
    if (parsed.ok) return parsed.code;
    print('', ...parsed.errors.map((e) => `⚠️  ${text.describeCodeError(e, rules, purpose)}`));
    if (parsed.errors.some((e) => e.kind === 'color')) print(text.optionsLine(rules));
    print('');
  }
}

/** Clears the screen and scrollback so Player 2 can't scroll up to the secret. */
function clearScreen(): void {
  if (stdout.isTTY) stdout.write('\x1b[2J\x1b[3J\x1b[H');
  else print('\n' + '-'.repeat(80) + '\n');
}

async function playOnce(): Promise<void> {
  print(text.modeMenu());
  const mode = await askUntil('Choose game mode (1 or 2)', parseMode);

  print('', text.difficultyMenu());
  const rules = await askUntil('Choose difficulty (name or number)', parseDifficulty);

  print('', text.rulesText(rules, mode));
  let state: GameState = newGame({ mode, rules, seed: randomSeed(Math.random) });

  if (state.phase === 'setting') {
    print(text.heading('Player 1'), '', `Create your secret code using ${rules.name} rules.`, '');
    const code = await askCode(`Type all ${rules.codeLength} colors, then press ENTER`, rules, 'secret');
    state = reduce(state, { type: 'setSecret', code });
    clearScreen();
    await ask('Secret code set! Pass to PLAYER 2, then press ENTER');
    clearScreen();
    print(text.rulesText(rules, mode));
  }

  print(text.heading(mode === 'pvc' ? 'Start' : 'Player 2 start'), '');
  while (!isOver(state)) {
    print(`⏳ GUESSES LEFT: ${guessesLeft(state)}`, '');
    const code = await askCode(`Type all ${rules.codeLength} guesses, then press ENTER`, rules, 'guess');
    state = reduce(state, { type: 'guess', code });
    print('', text.board(state.history));
    if (state.phase === 'guessing') print('❌ INCORRECT', '');
  }

  print(text.result(state));
}

async function main(): Promise<void> {
  print(text.intro());
  try {
    do {
      await playOnce();
    } while (await askUntil('PLAY AGAIN? yes (y) or no (n)', parseYesNo));
  } catch (error) {
    if (!(error instanceof Quit)) throw error;
  }
  print('', 'Thank you for playing :)', '');
  rl.close();
}

await main();
